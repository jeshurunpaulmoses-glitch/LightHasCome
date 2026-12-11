"use server";

import { updateTag } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { cmsConfigured, cmsRequest, contentRowPath, contentTag, editorToken, isEditor, mediaPathPattern, sessionCookie, siteContent } from "../site-content";
import { copyKeys, imageFields, imageKeys, mediaBucket, type ImageKey, type SiteCopy } from "../site-copy";

const denied = "Sign in with an approved editor account.";
const jsonHeaders = { "Content-Type": "application/json" };

export async function signIn(_message: string, form: FormData) {
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!cmsConfigured() || email.length > 254 || !password || password.length > 1024) return denied;
  try {
    const response = await cmsRequest("/auth/v1/token?grant_type=password", {
      method: "POST", headers: jsonHeaders, body: JSON.stringify({ email, password }), cache: "no-store",
    });
    if (!response.ok) return denied;
    const { access_token: token, expires_in: expiresIn } = await response.json();
    if (typeof token !== "string" || !(await isEditor(token))) return denied;
    (await cookies()).set(sessionCookie, token, {
      path: "/admin", maxAge: Math.min(expiresIn || 3600, 3600), httpOnly: true,
      secure: process.env.NODE_ENV === "production", sameSite: "strict",
    });
  } catch {
    return "The sign-in service is unavailable. Try again shortly.";
  }
  redirect("/admin");
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(sessionCookie)?.value;
  jar.set(sessionCookie, "", {
    path: "/admin", maxAge: 0, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict",
  });
  if (token && cmsConfigured()) {
    await cmsRequest("/auth/v1/logout?scope=local", { method: "POST" }, token).catch(() => undefined);
  }
  redirect("/admin");
}

async function imageExtension(file: File) {
  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const signature = (start: number, expected: number[]) => expected.every((byte, index) => bytes[start + index] === byte);
  if (file.type === "image/jpeg" && signature(0, [255, 216, 255])) return "jpg";
  if (file.type === "image/png" && signature(0, [137, 80, 78, 71, 13, 10, 26, 10])) return "png";
  if (file.type === "image/webp" && signature(0, [82, 73, 70, 70]) && signature(8, [87, 69, 66, 80])) return "webp";
}

export async function publish(_message: string, form: FormData) {
  if (!cmsConfigured()) return denied;
  const token = await editorToken();
  if (!token) return denied;

  const { row } = await siteContent(true);
  if (!row) return "Published content could not be loaded. Try again shortly.";
  if (form.get("version") !== String(row.version)) return "Another editor published changes. Open the latest version before publishing.";

  const copy = {} as SiteCopy;
  for (const key of copyKeys) {
    const text = String(form.get(key) ?? "").trim();
    if (!text || text.length > 1000) return "Enter text in every field, up to 1,000 characters per field.";
    copy[key] = text;
  }

  const images: Partial<Record<ImageKey, { alt: string; path: string }>> = {};
  const uploads: { path: string; file: File }[] = [];
  for (const key of imageKeys) {
    let path = row.images?.[key]?.path ?? "";
    if (!mediaPathPattern.test(path) || form.get(`reset-${key}`) === "on") path = "";
    const file = form.get(`file-${key}`);
    if (file instanceof File && file.size > 0) {
      if (file.size > 3_000_000) return "Each image must be 3 MB or smaller.";
      const extension = await imageExtension(file);
      if (!extension) return "Upload a JPEG, PNG, or WebP image.";
      path = `${crypto.randomUUID()}.${extension}`;
      uploads.push({ path, file });
    }
    const alt = String(form.get(`alt-${key}`) ?? "").trim();
    if ((path || imageFields[key].src) && !alt) return `Add alt text for ${imageFields[key].label}.`;
    if (alt.length > 300) return "Image alt text must be 300 characters or fewer.";
    images[key] = { path, alt };
  }

  if (uploads.reduce((total, upload) => total + upload.file.size, 0) > 3_000_000) {
    return "Select up to 3 MB of images per publish.";
  }

  try {
    for (const { path, file } of uploads) {
      const uploaded = await cmsRequest(`/storage/v1/object/${mediaBucket}/${path}`, {
        method: "POST",
        headers: { "Content-Type": file.type, "Cache-Control": "max-age=31536000", "x-upsert": "false" },
        body: file,
      }, token);
      if (!uploaded.ok) return "An image could not be uploaded. No content was published.";
    }

    const result = await cmsRequest(`${contentRowPath}&version=eq.${row.version}&select=version`, {
      method: "PATCH",
      headers: { ...jsonHeaders, Prefer: "return=representation" },
      body: JSON.stringify({ version: row.version + 1, copy, images }),
    }, token);
    if (!result.ok) return "Publishing failed. Check that your editor access is still active.";
    if (!(await result.json()).length) return "Another editor published first. Open the latest version and try again.";
  } catch {
    return "Publishing could not be confirmed. Open the latest version before retrying.";
  }

  updateTag(contentTag);
  redirect("/admin?published=1");
}
