import "server-only";
import { AsyncLocalStorage } from "node:async_hooks";
import { setTimeout as delay } from "node:timers/promises";
import { get, put, BlobPreconditionFailedError } from "@vercel/blob";
import { z } from "zod";
import { greetingRecord } from "./validation";

export const blobDirectory = "private-blob";
const key = "wall/state.json";
const schema = z.strictObject({
  greetings: z.array(greetingRecord).max(2000),
  removed: z.array(greetingRecord).default([]),
  rates: z.record(z.string(), z.unknown()),
  backupDay: z.number().int(),
});
type State = z.infer<typeof schema>;
const transaction = new AsyncLocalStorage<State>();
export const currentWall = () => transaction.getStore();

async function snapshot() {
  const result = await get(key, { access: "private", useCache: false });
  if (!result) return { state: { greetings: [], removed: [], rates: { attempts: {}, fingerprints: [] }, backupDay: -1 } as State };
  if (result.statusCode !== 200 || !result.blob.etag) throw new Error("Missing wall version");
  // Compressed GET responses can prefix the stored version with W/.
  // Keep the quoted version from this exact read for Blob's conditional PUT.
  const etag = result.blob.etag.replace(/^W\/(?=")/, "");
  return { state: schema.parse(await new Response(result.stream).json()), etag };
}

export async function blobGreetings() {
  return (currentWall() ?? (await snapshot()).state).greetings;
}

// Commit the rate records and approved message together. Recheck all rules on conflict.
export async function updateWall<T>(action: () => Promise<T>): Promise<T> {
  for (let attempt = 0; attempt < 8; attempt++) {
    const { state, etag } = await snapshot();
    const before = JSON.stringify(state);
    const result = await transaction.run(state, action);
    if (before === JSON.stringify(state)) return result;
    const day = Math.floor(Date.now() / 86400000);
    if (state.backupDay !== day && state.greetings.length) {
      await put("wall/day-" + day % 7 + ".json", JSON.stringify(state.greetings), {
        access: "private", allowOverwrite: true, addRandomSuffix: false,
      });
      state.backupDay = day;
    }
    try {
      await put(key, JSON.stringify(state), {
        access: "private", addRandomSuffix: false, allowOverwrite: !!etag, ifMatch: etag,
      });
      return result;
    } catch (error) {
      if (!(error instanceof BlobPreconditionFailedError) && (etag || !(error instanceof Error && /already exists/i.test(error.message)))) throw error;
      await delay(Math.random() * 40 * (attempt + 1));
    }
  }
  throw new Error("Wall busy");
}

export async function moderationRows() {
  const { greetings, removed } = (await snapshot()).state;
  return { greetings, removed };
}

export async function moveGreeting(id: string, restore: boolean) {
  return updateWall(async () => {
    const state = currentWall()!;
    const source = restore ? state.removed : state.greetings;
    const target = restore ? state.greetings : state.removed;
    const index = source.findIndex(item => item.id === id);
    if (index < 0) return "Already moved. Refresh the list.";
    if (restore && target.length >= 2000) return "The wall is full.";
    const [record] = source.splice(index, 1);
    target.unshift(record);
    if (restore) target.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    return restore ? "Restored to the moderation list. Public filters still apply." : "Removed from the public wall.";
  });
}
