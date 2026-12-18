import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:net";
import { mkdtemp, mkdir, readFile, rename, rmdir, writeFile } from "node:fs/promises";
import { join, resolve } from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import test from "node:test";

async function availablePort() {
  const socket = createServer();
  socket.listen(0, "127.0.0.1");
  await once(socket, "listening");
  const { port } = socket.address();
  await new Promise((done, fail) => socket.close(error => error ? fail(error) : done()));
  return port;
}

test("the greeting wall enforces approval and persists on a local production volume", { timeout: 45_000 }, async t => {
  const persistentRoot = resolve("data");
  await mkdir(persistentRoot, { recursive: true });
  const directory = await mkdtemp(join(persistentRoot, "greeting-test-"));
  const port = await availablePort();
  const origin = `http://127.0.0.1:${port}`;
  const endpoint = origin + "/api/greetings";
  const primary = join(directory, "greetings.json");
  const privateRates = join(directory, "rate-limits.json");
  let app;

  async function stop() {
    if (!app || app.exitCode !== null) return;
    const ended = once(app, "exit");
    app.kill();
    await ended;
  }

  async function start(configured = true) {
    const env = {
      ...process.env,
      VERCEL: "",
      GREETINGS_DATA_DIR: configured ? directory : "",
      GREETINGS_SECRET: configured ? "fixture-only-secret-longer-than-32-bytes" : "",
      GREETINGS_ORIGIN: origin,
      GREETINGS_TRUST_PROXY_HEADER: "x-test-ingress-address",
    };
    app = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "-H", "127.0.0.1", "-p", String(port)], { env, stdio: "ignore", windowsHide: true });
    for (let index = 0; index < 60; index++) {
      try { await fetch(endpoint); return; } catch { await delay(160); }
    }
    assert.fail("Production test server did not start. Run npm run build first.");
  }

  function send(input, { cookie = "", from = origin, type = "application/json", ip = "192.0.2.10" } = {}) {
    return fetch(endpoint, {
      method: "POST",
      headers: { Origin: from, "Content-Type": type, Cookie: cookie, "x-test-ingress-address": ip },
      body: JSON.stringify(input),
    });
  }

  const greeting = (name, message) => ({ name, message, website: "" });
  function visitor(response) {
    const cookie = response.headers.get("set-cookie");
    assert.match(cookie, /HttpOnly/i);
    assert.match(cookie, /SameSite=Strict/i);
    return cookie.split(";")[0];
  }

  async function changeVisitorAttempts(timestamps) {
    const state = JSON.parse(await readFile(privateRates, "utf8"));
    const key = Object.keys(state.attempts).find(key => key.startsWith("v:"));
    state.attempts[key] = timestamps;
    await writeFile(privateRates, JSON.stringify(state));
  }

  t.after(async () => { await stop(); });
  await start();
  assert.deepEqual(await (await fetch(endpoint)).json(), { greetings: [], nextCursor: null });

  const first = await send(greeting("J. Paul", "Merry Christmas! May God bless our school with peace and joy. 🎄"));
  assert.equal(first.status, 201);
  const cookie = visitor(first);
  assert.equal((await send(greeting("J. Paul", "Joy to the world!"), { cookie })).status, 201);
  const rate = await send(greeting("J. Paul", "Merry Christmas once again!"), { cookie });
  assert.equal(rate.status, 429);
  assert(Number(rate.headers.get("retry-after")) > 0);
  const now = Date.now();
  await changeVisitorAttempts([now - 65_000]);
  assert.equal((await send(greeting("J. Paul", "Merry Christmas! May God bless our school with peace and joy. 🎄"), { cookie })).status, 409);
  await changeVisitorAttempts([now - 65_000]);
  assert.equal((await send(greeting("J. Paul", "Merry Christmas! May God bless our school with peace and joys."), { cookie })).status, 409);
  await changeVisitorAttempts([now - 65_000, now - 130_000, now - 195_000, now - 260_000, now - 325_000]);
  assert.equal((await send(greeting("J. Paul", "Wishing you peace this Christmas."), { cookie })).status, 429);
  await changeVisitorAttempts(Array.from({ length: 10 }, (_, index) => now - (index + 1) * 4_000_000));
  assert.equal((await send(greeting("J. Paul", "Wishing you peace this Christmas."), { cookie })).status, 429);

  const allowed = [
    greeting("மு. யோசேப்பு", "இனிய கிறிஸ்துமஸ் வாழ்த்துகள்! உங்கள் குடும்பத்திற்கு சமாதானம் கிடைக்கட்டும்."),
    greeting("Preethi", "Iniya Christmas nalvazhthukkal! Yesu ungal kudumbathai bless pannattum."),
    greeting("Anne-Marie", "For unto us a child is born. Isaiah 9:6."),
    greeting("O’Neil", "The light shines in the darkness, and the darkness has not overcome it. John 1:5."),
    greeting("Christopher", "I will build my church, and the gates of hell shall not prevail against it. Matthew 16:18."),
    greeting("J. Paul", "Merry Christmas! May God bless our school with peace and joy. 🎄"),
  ];
  const simultaneous = await Promise.all(allowed.map(input => send(input)));
  for (const [index, response] of simultaneous.entries()) assert.equal(response.status, 201, allowed[index].name);

  const blocked = [
    greeting("Dan", "This is a website"),
    greeting("Admin", "Merry Christmas to everyone!"),
    greeting("Official School Account", "God bless our school."),
    greeting("Mary", "Merry Christmas, f.u.c.k you."),
    greeting("Mary", "Merry Christmas, f4ggot."),
    greeting("Mary", "இனிய கிறிஸ்துமஸ் வாழ்த்துகள் புண்டை"),
    greeting("Mary", "Merry Christmas pundai"),
    greeting("Mary", "Happy Christmas <script>alert(1)</script>"),
    greeting("Mary", "Merry Christmas www.example.org"),
    greeting("Mary", "Merry Christmas email me at user@example.com"),
    greeting("Mary", "Merry Christmas call +91 99999 12345"),
    greeting("Mary", "Joy to the world! 🖕"),
    greeting("Mary", "Buy now. Merry Christmas!"),
    greeting("Mary", "I will hurt you this Christmas."),
    greeting("Mary", "aaaaaaaaaaaaaaaaaaaa Christmas"),
    greeting("Mary", "The shipment arrives during lunch."),
    { ...greeting("Mary", "Merry Christmas"), website: "bot" },
    { ...greeting("Mary", "Merry Christmas"), role: "trusted" },
    greeting("Mary", "Christmas ".repeat(500)),
  ];
  for (const input of blocked) {
    const response = await send(input, { ip: "192.0.2.11" });
    assert([400, 422].includes(response.status), JSON.stringify({ input, status: response.status }));
  }
  assert.equal((await send(greeting("Mary", "Merry Christmas"), { from: "https://elsewhere.invalid" })).status, 403);
  assert.equal((await send(greeting("Mary", "Merry Christmas"), { type: "text/plain" })).status, 415);

  const page = await (await fetch(endpoint)).json();
  const rest = await (await fetch(`${endpoint}?before=${page.nextCursor}`)).json();
  assert.equal(page.greetings.length, 6);
  assert.equal(rest.greetings.length, 2);
  assert.equal(rest.nextCursor, null);
  const all = [...page.greetings, ...rest.greetings];
  assert.equal(new Set(all.map(item => item.id)).size, 8);
  for (const item of all) assert.deepEqual(Object.keys(item).sort(), ["createdAt", "id", "message", "name"]);
  assert.deepEqual(all.map(item => item.createdAt), all.map(item => item.createdAt).sort().reverse());
  assert.equal((await fetch(origin + "/data/greetings.json")).status, 404);
  assert.equal((await fetch(origin + "/filters/tanglish-profanity.json")).status, 404);
  assert((await readFile(privateRates, "utf8")).includes("fingerprints"));
  assert(!(await readFile(privateRates, "utf8")).includes("192.0.2.10"));

  await stop();
  await start();
  assert.deepEqual(await (await fetch(endpoint)).json(), page);
  const good = await readFile(primary, "utf8");
  await writeFile(primary, "{broken");
  assert.equal((await fetch(endpoint)).status, 503);
  assert.equal((await send(greeting("Mary", "May your Christmas be joyful!"), { ip: "192.0.2.12" })).status, 503);
  assert.equal(await readFile(primary, "utf8"), "{broken");
  assert(Array.isArray(JSON.parse(await readFile(join(directory, "greetings.previous.json"), "utf8"))));
  await writeFile(primary, good);

  const rateBackup = privateRates + ".test-hold";
  await rename(privateRates, rateBackup);
  await mkdir(privateRates);
  assert.equal((await send(greeting("Julia", "Wishing the school a peaceful Christmas."), { ip: "192.0.2.13" })).status, 503);
  assert.deepEqual(await (await fetch(endpoint)).json(), page);
  await rmdir(privateRates);
  await rename(rateBackup, privateRates);

  await stop();
  await start(false);
  assert.equal((await fetch(endpoint)).status, 503);
  assert.equal((await send(greeting("Mary", "Merry Christmas"))).status, 503);
});
