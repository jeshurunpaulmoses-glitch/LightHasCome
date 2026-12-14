"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { SchoolLogo } from "./school-logo";
import type { ContentImage, SiteCopy } from "./site-copy";

const introDuration = 5400;

export default function OpeningIntro({ copy, logo }: { copy: SiteCopy; logo: ContentImage }) {
  const intro = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = intro.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    const isReload = navigation?.type === "reload";
    if (!dialog) return;

    let timer: number;
    const frame = window.requestAnimationFrame(() => {
      if (isReload) {
        history.replaceState(history.state, "", window.location.pathname + window.location.search);
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      if (motion.matches || window.location.hash) return;
      dialog.showModal();
      timer = window.setTimeout(() => dialog.close(), introDuration);
    });

    function stopForReducedMotion(event: MediaQueryListEvent) {
      if (event.matches && dialog?.open) dialog.close();
    }

    motion.addEventListener("change", stopForReducedMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer);
      motion.removeEventListener("change", stopForReducedMotion);
    };
  }, []);

  function revealPage() {
    const home = document.getElementById("home");
    home?.focus({ preventScroll: true });
    home?.scrollIntoView({ behavior: "instant" });
  }

  return (
    <dialog
      ref={intro}
      className="opening-intro"
      aria-label={copy.introLabel}
      onClose={revealPage}
    >
      <div className="opening-stars" aria-hidden="true" />
      <div className="opening-horizon" aria-hidden="true" />
      <div className="opening-content">
        <SchoolLogo image={logo} className="opening-emblem" onClick={() => intro.current?.close()} />
        <div className="opening-bells" aria-hidden="true">
          <Image src="/christmas-bells.webp" alt="" width={560} height={560} unoptimized />
        </div>
        <div className="opening-copy">
          <p className="opening-line" aria-hidden="true">{copy.introOpening}</p>
          <div className="opening-title">
            <p>{copy.introReveal}</p>
            <strong>{copy.title}</strong>
          </div>
        </div>
      </div>
      <button type="button" className="opening-skip" onClick={() => intro.current?.close()}>
        {copy.skipIntro} <span aria-hidden="true">→</span>
      </button>
    </dialog>
  );
}
