"use client";

import { useActionState, useState } from "react";
import Image from "next/image";
import { contentGroups, imageFields, imageKeys, type ContentImage, type CopyKey, type ImageKey, type SiteCopy } from "../site-copy";
import { publish, signIn } from "./actions";

export function SignInForm() {
  const [message, action, pending] = useActionState(signIn, "");
  return (
    <form action={action} className="admin-form">
      <label>Email <input name="email" type="email" autoComplete="username" required /></label>
      <label>Password <input name="password" type="password" autoComplete="current-password" required /></label>
      <button disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <p role="status">{message}</p>
    </form>
  );
}

export function EditorForm({ copy, images, version }: {
  copy: SiteCopy;
  images: Record<ImageKey, ContentImage>;
  version: number;
}) {
  const [message, action, pending] = useActionState(publish, "");
  const [text, setText] = useState(copy);
  const [alt, setAlt] = useState(() => Object.fromEntries(imageKeys.map(key => [key, images[key].alt])));

  return (
    <form action={action} className="admin-form">
      <input name="version" type="hidden" value={version} />
      {Object.entries(contentGroups).map(([title, fields]) => (
        <details className="admin-fields" key={title}>
          <summary>{title}</summary>
          {Object.keys(fields).map(key => (
            <label key={key}>
              {key.replace(/([A-Z]|[0-9]+)/g, " $1").replace(/^./, value => value.toUpperCase())}
              <textarea name={key} value={text[key as CopyKey]} maxLength={1000}
                onChange={event => setText({ ...text, [key]: event.target.value })} />
            </label>
          ))}
        </details>
      ))}
      <details className="admin-fields">
        <summary>Logo, Nativity, and gallery images</summary>
        <p>Choose JPEG, PNG, or WebP files. Upload up to 3 MB total per publish. Use photos cleared for publication.</p>
        {imageKeys.map(key => (
          <fieldset key={key} className="admin-image">
            <legend>{imageFields[key].label}</legend>
            {images[key].src && <Image src={images[key].src} alt={images[key].alt} width={120} height={90} unoptimized />}
            <label>Replace image <input type="file" accept="image/jpeg,image/png,image/webp" name={`file-${key}`} /></label>
            <label>Alt text <input name={`alt-${key}`} value={alt[key]} maxLength={300}
              onChange={event => setAlt({ ...alt, [key]: event.target.value })} /></label>
            {images[key].src !== imageFields[key].src && (
              <label className="admin-checkbox"><input type="checkbox" name={`reset-${key}`} /> {imageFields[key].src ? "Restore default image" : "Remove photo"}</label>
            )}
          </fieldset>
        ))}
      </details>
      <button disabled={pending}>{pending ? "Publishing…" : "Publish changes"}</button>
      <p role="status">{message}</p>
    </form>
  );
}
