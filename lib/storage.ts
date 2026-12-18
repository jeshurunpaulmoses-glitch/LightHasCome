import "server-only";

import { blobDirectory, blobGreetings, currentWall, updateWall } from "./blob-wall";
import { randomUUID } from "node:crypto";
import { mkdir, open, readFile, realpath, rename, rm, rmdir, stat } from "node:fs/promises";
import { isAbsolute, join, relative, resolve, sep } from "node:path";
import { tmpdir } from "node:os";
import { setTimeout as delay } from "node:timers/promises";
import { z } from "zod";
import { greetingRecord } from "./validation";
import type { Greeting } from "./greeting-types";

export class StorageUnavailable extends Error {}
const limit = 2000;
const storedGreetings = z.array(greetingRecord).max(limit);

function within(parent: string, path: string) {
  const child = relative(parent, path);
  return child === "" || (!isAbsolute(child) && child !== ".." && !child.startsWith(".." + sep));
}

export async function storageDirectory() {
  if (process.env.VERCEL && process.env.BLOB_READ_WRITE_TOKEN) return blobDirectory;
  const configured = process.env.GREETINGS_DATA_DIR;
  if (process.env.VERCEL || (process.env.NODE_ENV === "production" && !configured)) {
    throw new StorageUnavailable("A persistent greeting volume is required.");
  }
  if (configured && !isAbsolute(configured)) throw new StorageUnavailable("Use an absolute volume path.");
  // The mutable volume is provided at runtime and must never be bundled.
  const directory = resolve(/* turbopackIgnore: true */ configured || join(process.cwd(), "data"));
  const publicDirectory = resolve("public");
  if (within(publicDirectory, directory)) throw new StorageUnavailable("The greeting directory must be private.");
  if (process.env.NODE_ENV === "production" && within(resolve(tmpdir()), directory)) {
    throw new StorageUnavailable("The greeting directory must be persistent.");
  }
  await mkdir(directory, { recursive: true, mode: 0o700 });
  const physicalDirectory = await realpath(/* turbopackIgnore: true */ directory);
  if (within(await realpath(publicDirectory), physicalDirectory)) {
    throw new StorageUnavailable("The greeting directory must be private.");
  }
  if (process.env.NODE_ENV === "production" && within(await realpath(tmpdir()), physicalDirectory)) {
    throw new StorageUnavailable("The greeting directory must be persistent.");
  }
  return physicalDirectory;
}

export function isMissing(error: unknown) {
  return typeof error === "object" && error !== null && "code" in error && error.code === "ENOENT";
}

export async function readPrivateJson<T>(path: string, schema: z.ZodType<T>, fallback: T): Promise<T> {
  let raw: string;
  try {
    raw = await readFile(path, "utf8");
  } catch (error) {
    if (isMissing(error)) return fallback;
    throw error;
  }
  return schema.parse(JSON.parse(raw));
}

export async function atomicWrite(path: string, value: unknown) {
  const temporary = `${path}.${randomUUID()}.pending`;
  const file = await open(temporary, "wx", 0o600);
  try {
    try {
      await file.writeFile(JSON.stringify(value));
      await file.sync();
    } finally {
      await file.close();
    }
    await rename(temporary, path);
  } catch (error) {
    await rm(temporary, { force: true }).catch(() => {});
    throw error;
  }
}

// Serialize writers across requests and Node processes on the same local volume.
export async function withStorageLock<T>(directory: string, action: () => Promise<T>): Promise<T> {
  if (directory === blobDirectory) return updateWall(action);
  const path = join(directory, ".greetings.lock");
  const deadline = Date.now() + 2500;
  while (true) {
    try {
      await mkdir(path, { mode: 0o700 });
      break;
    } catch (error) {
      if (!(typeof error === "object" && error && "code" in error && error.code === "EEXIST") || Date.now() >= deadline) throw error;
      await delay(20 + Math.floor(Math.random() * 25));
    }
  }
  try {
    return await action();
  } finally {
    // A cleanup failure must not turn an already committed write into a false failure.
    await rmdir(path).catch(() => {});
  }
}

const primaryName = "greetings.json";
const previousName = "greetings.previous.json";

export async function readGreetings(directory: string): Promise<Greeting[]> {
  if (directory === blobDirectory) return blobGreetings();
  const path = join(directory, primaryName);
  try {
    return storedGreetings.parse(JSON.parse(await readFile(path, "utf8")));
  } catch (error) {
    if (!isMissing(error)) throw error;
    // During recovery, preserve the previous snapshot and fail closed if the primary is missing.
    const latestBackup = await stat(join(directory, previousName)).catch(cause => {
      if (!isMissing(cause)) throw cause;
      return null;
    });
    if (latestBackup) throw new StorageUnavailable("The greeting file requires recovery.");
    return [];
  }
}

export async function ensureGreetings(directory: string) {
  if (directory === blobDirectory) return;
  const path = join(directory, primaryName);
  try {
    await stat(path);
    return;
  } catch (error) {
    if (!isMissing(error)) throw error;
  }
  await withStorageLock(directory, async () => {
    try {
      await stat(path);
    } catch (error) {
      if (!isMissing(error)) throw error;
      await atomicWrite(path, await readGreetings(directory));
    }
  });
}

export async function saveGreeting(directory: string, greeting: Greeting) {
  // Called within withStorageLock, so each write backs up precisely the set it replaces.
  const existing = await readGreetings(directory);
  if (existing.length >= limit) throw new StorageUnavailable("The greeting wall is at capacity.");

  if (directory === blobDirectory) {
    const wall = currentWall();
    if (!wall) throw new StorageUnavailable("Missing transaction");
    wall.greetings.unshift(greeting);
    return;
  }
  if (existing.length) {
    await atomicWrite(join(directory, previousName), existing);
    const day = Math.floor(Date.now() / 86_400_000);
    const daily = join(directory, `greetings.daily-${day % 7}.json`);
    const modified = await stat(daily).then(file => file.mtimeMs).catch(error => {
      if (!isMissing(error)) throw error;
      return 0;
    });
    if (Math.floor(modified / 86_400_000) !== day) await atomicWrite(daily, existing);
  }

  await atomicWrite(join(directory, primaryName), [greeting, ...existing]);
}
