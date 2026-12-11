import "server-only";

import { cookies } from "next/headers";
import { copyKeys, defaultCopy, imageFields, imageKeys, mediaBucket, type ContentImage, type ImageKey } from "./site-copy";

export const sessionCookie = "christmas_editor";
export const contentTag = "christmas-published-content";
export const mediaPathPattern = /^[0-9a-f-]{36}\.(jpg|png|webp)$/;

export function cmsConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_PUBLISHABLE_KEY);
}

export function cmsRequest(path: string, init: RequestInit = {}, token?: string) {
  const headers = new Headers(init.headers);
  headers.set("apikey", process.env.SUPABASE_PUBLISHABLE_KEY!);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  return fetch(new URL(path, process.env.SUPABASE_URL), {
    ...init,
    headers,
    signal: AbortSignal.timeout(8000),
  });
}

export async function isEditor(token: string) {
  try {
    const result = await cmsRequest("/rest/v1/rpc/is_christmas_editor", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: "{}",
      cache: "no-store",
    }, token);
    return result.ok && (await result.json()) === true;
  } catch {
    return false;
  }
}

export async function editorToken() {
  const token = (await cookies()).get(sessionCookie)?.value;
  return token && await isEditor(token) ? token : null;
}

type StoredImage = { path?: string; alt?: string };
type ContentRow = {
  version: number;
  copy: Partial<typeof defaultCopy>;
  images: Partial<Record<ImageKey, StoredImage>>;
};

export const contentRowPath = "/rest/v1/christmas_content?id=eq.1";

async function readContent(forEditor: boolean): Promise<ContentRow | undefined> {
  if (!cmsConfigured()) return;
  try {
    const key = process.env.SUPABASE_PUBLISHABLE_KEY!;
    const init = forEditor ? { cache: "no-store" as const } : { next: { revalidate: 120, tags: [contentTag] } };
    const response = await fetch(
      new URL(`${contentRowPath}&select=version,copy,images`, process.env.SUPABASE_URL),
      { ...init, headers: { apikey: key } },
    );
    if (!response.ok) return;
    const [row] = await response.json();
    return row;
  } catch {
    return;
  }
}

export function mediaUrl(path: string) {
  return new URL(`/storage/v1/object/public/${mediaBucket}/${path}`, process.env.SUPABASE_URL).href;
}

export async function siteContent(forEditor = false) {
  const row = await readContent(forEditor);
  const copy = { ...defaultCopy };
  for (const key of copyKeys) {
    const value = row?.copy?.[key];
    if (typeof value === "string" && value.trim()) copy[key] = value;
  }

  const images = { ...imageFields } as Record<ImageKey, ContentImage>;
  for (const key of imageKeys) {
    const image = row?.images?.[key];
    const path = typeof image?.path === "string" && mediaPathPattern.test(image.path) ? image.path : "";
    images[key] = {
      src: path ? mediaUrl(path) : imageFields[key].src,
      alt: typeof image?.alt === "string" && image.alt.trim() ? image.alt : imageFields[key].alt,
    };
  }
  return { copy, images, row };
}
