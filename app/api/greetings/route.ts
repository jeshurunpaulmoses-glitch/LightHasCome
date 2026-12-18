import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { greetingLimits, type Greeting, type GreetingPage } from "../../../lib/greeting-types";
import { moderateGreeting } from "../../../lib/moderation";
import { publishIfDistinct, reserveAttempt, visitorCookie } from "../../../lib/rate-limit";
import { ensureGreetings, readGreetings, saveGreeting, storageDirectory } from "../../../lib/storage";
import { greetingSubmission } from "../../../lib/validation";


class InvalidRequest extends Error {}

function reply(body: object, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
  });
}

async function readBody(request: Request) {
  const size = request.headers.get("content-length");
  if ((size !== null && (!/^\d+$/.test(size) || Number(size) > greetingLimits.requestBytes)) || !request.body) {
    throw new InvalidRequest();
  }

  const reader = request.body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  let content = "";
  let timedOut = false;
  const timeout = setTimeout(() => {
    timedOut = true;
    void reader.cancel().catch(() => {});
  }, 3000);
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      bytes += chunk.value.byteLength;
      if (bytes > greetingLimits.requestBytes) throw new InvalidRequest();
      content += decoder.decode(chunk.value, { stream: true });
    }
    if (timedOut) throw new InvalidRequest();
    content += decoder.decode();
    return JSON.parse(content) as unknown;
  } catch {
    throw new InvalidRequest();
  } finally {
    clearTimeout(timeout);
    void reader.cancel().catch(() => {});
  }
}

export async function GET(request: NextRequest) {
  const cursor = request.nextUrl.searchParams.get("before");
  if (cursor && !z.uuid().safeParse(cursor).success) return reply({ error: "invalid" }, 400);
  try {
    const directory = await storageDirectory();
    await ensureGreetings(directory);
    const records = await readGreetings(directory);
    const previous = cursor ? records.findIndex(greeting => greeting.id === cursor) : -1;
    if (cursor && previous < 0) return reply({ error: "invalid" }, 400);

    const start = previous + 1;
    // Recheck older submissions against current rules without rewriting private records.
    const greetings: Greeting[] = [];
    let nextCursor: string | null = null;
    for (let i = start; i < records.length; i++) {
      const record = records[i];
      if (moderateGreeting(record.name, record.message) !== "approved") continue;
      if (greetings.length === greetingLimits.pageSize) {
        nextCursor = greetings.at(-1)!.id;
        break;
      }
      greetings.push(record);
    }
    return reply({ greetings, nextCursor } satisfies GreetingPage);
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const mediaType = request.headers.get("content-type")?.split(";")[0].trim().toLowerCase();
  if (mediaType !== "application/json") return reply({ error: "rejected" }, 415);

  try {
    const configuredOrigin = process.env.GREETINGS_ORIGIN;
    if (!configuredOrigin && process.env.NODE_ENV === "production") return reply({ error: "unavailable" }, 503);
    const legacy = "https://lighthascome1020.vercel.app";
    const expectedOrigin = configuredOrigin === "https://amsgreets.vercel.app" && origin === legacy
      ? legacy : configuredOrigin ? new URL(configuredOrigin).origin : request.nextUrl.origin;
    const site = request.headers.get("sec-fetch-site");
    if (origin !== expectedOrigin || (site && site !== "same-origin")) return reply({ error: "rejected" }, 403);

    const directory = await storageDirectory();
    const identity = await reserveAttempt(directory, request, request.cookies.get(visitorCookie)?.value);
    function visitorReply(body: object, status: number) {
      const response = reply(body, status);
      response.cookies.set(visitorCookie, identity.cookie!, {
        httpOnly: true, sameSite: "strict", secure: new URL(expectedOrigin).protocol === "https:",
        path: "/api/greetings", maxAge: 86_400,
      });
      return response;
    }

    if (identity.retryAfter) {
      const response = visitorReply({ error: "rate-limited" }, 429);
      response.headers.set("Retry-After", String(identity.retryAfter));
      return response;
    }

    let input: unknown;
    try {
      input = await readBody(request);
    } catch (error) {
      if (error instanceof InvalidRequest) return visitorReply({ error: "rejected" }, 400);
      throw error;
    }

    const parsed = greetingSubmission.safeParse(input);
    if (!parsed.success) return visitorReply({ error: "rejected" }, 400);
    const { name, message } = parsed.data;
    if (moderateGreeting(name, message) !== "approved") return visitorReply({ error: "rejected" }, 422);

    const greeting: Greeting = { id: randomUUID(), name, message, createdAt: "" };
    try {
      const approved = await publishIfDistinct(directory, identity, message, async () => {
        greeting.createdAt = new Date().toISOString();
        await saveGreeting(directory, greeting);
      });
      if (!approved) return visitorReply({ error: "rejected" }, 409);
      return visitorReply({ greeting }, 201);
    } catch {
      return visitorReply({ error: "unavailable" }, 503);
    }
  } catch {
    return reply({ error: "unavailable" }, 503);
  }
}
