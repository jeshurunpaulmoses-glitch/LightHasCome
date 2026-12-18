import "server-only";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";

const name = "__Secure-wall-admin";
const passwordKey = process.env.WALL_ADMIN_KEY;
const secret = process.env.WALL_SESSION_SECRET;
const options = { path: "/admin/wall", secure: true, httpOnly: true, sameSite: "strict" } as const;

function matches(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function sign(expiry: string) {
  return createHmac("sha256", secret!).update("wall-session:" + expiry + ":" + passwordKey).digest("base64url");
}

export async function authorized() {
  const token = (await cookies()).get(name)?.value;
  if (!passwordKey || !secret || secret.length < 32 || !token) return false;
  const [expiry, signature] = token.split(".");
  return Number(expiry) > Date.now() && !!signature && matches(signature, sign(expiry));
}

export async function login(form: FormData) {
  "use server";
  const password = form.get("password");
  const jar = await cookies();
  if (!passwordKey || !secret || secret.length < 32 || typeof password !== "string" || !matches(password, passwordKey)) {
    jar.set(name, "", { ...options, maxAge: 0 });
    return;
  }
  const expiry = String(Date.now() + 3600000);
  jar.set(name, expiry + "." + sign(expiry), { ...options, maxAge: 3600 });
}

export async function logout() {
  "use server";
  (await cookies()).set(name, "", { ...options, maxAge: 0 });
}
