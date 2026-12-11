"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import schoolLogo from "../public/anita-methodist-logo.png";

const introDuration = 5400;

export default function OpeningIntro() {
  const intro = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = intro.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!dialog || window.location.hash || motion.matches) return;

    let timer: number;
    const frame = window.requestAnimationFrame(() => {
      if (window.location.hash || motion.matches) return;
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

  function revealHero() {
    const hero = document.getElementById("home");
    hero?.focus({ preventScroll: true });
    hero?.scrollIntoView({ behavior: "instant" });
  }

  return (
    <dialog
      ref={intro}
      className="opening-intro"
      aria-label="Christmas introduction"
      onClose={revealHero}
    >
      <div className="opening-stars" aria-hidden="true" />
      <div className="opening-horizon" aria-hidden="true" />
      <div className="opening-content">
        <div className="opening-emblem">
          <Image src={schoolLogo} alt="Anita Methodist School · Lead Kindly Light" sizes="136px" loading="eager" />
        </div>
        <div className="opening-star" aria-hidden="true"><span /></div>
        <div className="opening-copy">
          <p className="opening-line" aria-hidden="true">A world waiting for hope.</p>
          <div className="opening-title">
            <p>Heaven came near.</p>
            <strong>The Light Has Come</strong>
          </div>
        </div>
      </div>
      <button type="button" className="opening-skip" onClick={() => intro.current?.close()}>
        Skip intro <span aria-hidden="true">→</span>
      </button>
    </dialog>
  );
}
