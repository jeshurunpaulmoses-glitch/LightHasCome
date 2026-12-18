"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import type { ContentImage } from "./site-copy";
import "./gallery.css";

export default function Gallery({ photos, tamil, title }: {
  photos: ContentImage[];
  tamil: boolean;
  title: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const start = useRef<[number, number] | null>(null);
  const [index, setIndex] = useState<number | null>(null);
  const available = photos.filter(photo => photo.src);
  const current = index === null ? null : available[index];

  function step(delta: number) {
    setIndex(i => i === null ? null : (i + delta + available.length) % available.length);
  }

  async function close() {
    const viewer = dialog.current;
    if (!viewer?.open || viewer.dataset.closing) return;
    viewer.dataset.closing = "true";
    await Promise.allSettled(viewer.getAnimations().map(animation => animation.finished));
    viewer.close();
    delete viewer.dataset.closing;
  }

  return (
    <>
      <div className="gallery-photos">
        {photos.map((photo, i) => (
          <figure className="gallery-photo" key={i}>
            {photo.src ? (
              <button type="button" aria-haspopup="dialog" onClick={() => {
                setIndex(available.indexOf(photo));
                dialog.current?.showModal();
              }}>
                <Image src={/^\/gallery\/gallery-0[1-6]\.webp$/.test(photo.src) ? "/compact" + photo.src : photo.src} fetchPriority="low" alt={photo.alt} width={480} height={360} unoptimized />
              </button>
            ) : <span className="gallery-placeholder-art" aria-hidden="true" />}
          </figure>
        ))}
      </div>
      <dialog className="photo-viewer" ref={dialog} aria-label={title}
        onClose={() => setIndex(null)}
        onCancel={event => { event.preventDefault(); void close(); }}
        onClick={event => { if (event.target === event.currentTarget) void close(); }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft") step(-1);
          if (event.key === "ArrowRight") step(1);
        }}
        onTouchStart={event => {
          const touch = event.touches[0];
          start.current = event.touches.length === 1 ? [touch.clientX, touch.clientY] : null;
        }}
        onTouchEnd={event => {
          if (!start.current) return;
          const [x, y] = start.current;
          start.current = null;
          const touch = event.changedTouches[0];
          const dx = touch.clientX - x;
          if (Math.abs(dx) > Math.max(45, Math.abs(touch.clientY - y) * 1.5)) step(dx < 0 ? 1 : -1);
        }}>
        <button type="button" className="viewer-close" aria-label={tamil ? "மூடு" : "Close gallery"} onClick={close}>×</button>
        <div aria-live="polite">
          {current && <Image key={index} src={current.src} alt={current.alt} width={1200} height={900} loading="eager" unoptimized />}
        </div>
        {available.length > 1 && <>
          <button type="button" className="viewer-prev" aria-label={tamil ? "முந்தைய படம்" : "Previous photo"} onClick={() => step(-1)}>‹</button>
          <button type="button" className="viewer-next" aria-label={tamil ? "அடுத்த படம்" : "Next photo"} onClick={() => step(1)}>›</button>
        </>}
      </dialog>
    </>
  );
}
