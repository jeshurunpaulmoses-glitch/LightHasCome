import "server-only";

import { currentWall } from "./blob-wall";
import { createHmac, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { join } from "node:path";
import { z } from "zod";
import { comparisonText } from "./moderation";
import { atomicWrite, readPrivateJson, StorageUnavailable, withStorageLock } from "./storage";

export const visitorCookie = "christmas-greeting-visitor";
const minute = 60_000;
const hour = 60 * minute;
const day = 24 * hour;
const policies = {
  visitor: [[minute, 2], [hour, 5], [day, 10]],
  network: [[minute, 30], [hour, 150], [day, 600]],
  wall: [[minute, 100], [hour, 450], [day, 1500]],
} as const;
const privateDigest = z.string().regex(/^[a-f0-9]{32}$/);
const rates = z.strictObject({
  attempts: z.record(z.string().regex(/^(?:wall|[vi]:[a-f0-9]{32})$/), z.array(z.number().int().nonnegative()).max(1500)),
  fingerprints: z.array(z.strictObject({
    visitor: privateDigest, hash: privateDigest, shingles: z.array(privateDigest).max(96), time: z.number().int().nonnegative(),
  })).max(1500),
});

function digest(secret: string, purpose: string, value: string) {
  return createHmac("sha256", secret).update(`${purpose}\0${value}`).digest("hex").slice(0, 32);
}

const rateFile = (directory: string) => join(directory, "rate-limits.json");

async function saveRates(directory: string, state: z.infer<typeof rates>) {
  const wall = currentWall();
  if (wall) wall.rates = state;
  else await atomicWrite(rateFile(directory), state);
}

async function readRates(directory: string, now: number) {
  const wall = currentWall();
  const state = wall ? rates.parse(wall.rates) : await readPrivateJson(rateFile(directory), rates, { attempts: {}, fingerprints: [] });
  for (const [key, timestamps] of Object.entries(state.attempts)) {
    const retained = timestamps.filter(time => time > now - day);
    if (retained.length) state.attempts[key] = retained;
    else delete state.attempts[key];
  }
  state.fingerprints = state.fingerprints.filter(entry => entry.time > now - day);
  return state;
}

// Read or initialize the signing key while holding the storage lock.
async function getSecret(directory: string) {
  const configured = process.env.GREETINGS_SECRET;
  if (configured && Buffer.byteLength(configured) >= 32) return configured;
  if (process.env.NODE_ENV === "production") throw new StorageUnavailable("Configure a greeting signing secret.");
  const file = join(directory, "visitor-key.json");
  const saved = await readPrivateJson(file, z.string().regex(/^[a-f0-9]{64}$/).nullable(), null);
  if (saved) return saved;
  const created = randomBytes(32).toString("hex");
  await atomicWrite(file, created);
  return created;
}

function getIdentity(cookie: string | undefined, secret: string) {
  const match = cookie?.match(/^([a-f0-9-]{36})\.([a-f0-9]{32})$/);
  if (match) {
    const expected = digest(secret, "cookie", match[1]);
    if (timingSafeEqual(Buffer.from(expected), Buffer.from(match[2]))) {
      return { cookie, visitor: digest(secret, "visitor", match[1]) };
    }
  }
  const id = randomUUID();
  return { cookie: `${id}.${digest(secret, "cookie", id)}`, visitor: digest(secret, "visitor", id) };
}

function trustedAddress(request: Request) {
  // Only a private ingress that overwrites a configured header may supply an address.
  const header = process.env.GREETINGS_TRUST_PROXY_HEADER;
  if (!header || !/^[a-z0-9-]+$/i.test(header)) return undefined;
  const address = request.headers.get(header)?.trim().toLowerCase();
  if (!address || !isIP(address)) return undefined;
  // Canonicalize IPv6 and group privacy-address rotation into the same /64.
  if (isIP(address) === 4) return address;
  const canonical = new URL(`http://[${address}]/`).hostname.slice(1, -1);
  const [left, right] = canonical.split("::");
  const head = left ? left.split(":") : [];
  const tail = right ? right.split(":") : [];
  const expanded = right === undefined ? head : [...head, ...Array(8 - head.length - tail.length).fill("0"), ...tail];
  if (expanded.slice(0, 5).every(part => part === "0") && expanded[5] === "ffff") {
    return expanded.slice(6).flatMap(part => {
      const value = parseInt(part, 16);
      return [value >> 8, value & 255];
    }).join(".");
  }
  return expanded.slice(0, 4).join(":");
}

export async function reserveAttempt(directory: string, request: Request, cookie: string | undefined) {
  return withStorageLock(directory, async () => {
    const secret = await getSecret(directory);
    const identity = getIdentity(cookie, secret);
    const now = Date.now();
    const state = await readRates(directory, now);
    const address = trustedAddress(request);
    const buckets: Array<[string, (typeof policies)[keyof typeof policies]]> = [
      [`v:${identity.visitor}`, policies.visitor], ["wall", policies.wall],
    ];
    if (address) buckets.push([`i:${digest(secret, "ip", address)}`, policies.network]);
    let retryAfter = 0;
    for (const [key, policy] of buckets) {
      const retained = state.attempts[key] ?? [];
      for (const [windowMs, count] of policy) {
        const recent = retained.filter(time => time > now - windowMs);
        if (recent.length >= count) {
          retryAfter = Math.max(retryAfter, Math.ceil((recent[recent.length - count] + windowMs - now) / 1000));
        }
      }
    }
    if (!retryAfter) {
      for (const [key] of buckets) (state.attempts[key] ??= []).push(now);
      await saveRates(directory, state);
    }
    return { ...identity, secret, retryAfter };
  });
}

function privateShingles(text: string, secret: string) {
  const points = Array.from(text);
  const hashes = new Set<string>();
  for (let index = 0; index <= points.length - 3; index++) {
    hashes.add(digest(secret, "greeting-shingle", points.slice(index, index + 3).join("")));
  }
  return [...hashes].sort().slice(0, 96);
}

export async function publishIfDistinct(
  directory: string, identity: { secret: string; visitor: string }, message: string, publish: () => Promise<void>,
) {
  return withStorageLock(directory, async () => {
    const now = Date.now();
    const state = await readRates(directory, now);
    const normalized = comparisonText(message);
    const hash = digest(identity.secret, "greeting", normalized);
    const shingles = privateShingles(normalized, identity.secret);
    const tooSimilar = state.fingerprints.some(previous => {
      if (previous.visitor !== identity.visitor) return false;
      if (previous.hash === hash) return true;
      if (previous.time <= now - 30 * minute || shingles.length < 12) return false;
      const overlap = previous.shingles.filter(shingle => shingles.includes(shingle)).length;
      return 2 * overlap / (previous.shingles.length + shingles.length) >= 0.86;
    });
    if (tooSimilar) return false;

    const previous = [...state.fingerprints];
    state.fingerprints.push({ visitor: identity.visitor, hash, shingles, time: now });
    await saveRates(directory, state);
    try {
      await publish();
      return true;
    } catch (error) {
      state.fingerprints = previous;
      await saveRates(directory, state).catch(() => {});
      throw error;
    }
  });
}
