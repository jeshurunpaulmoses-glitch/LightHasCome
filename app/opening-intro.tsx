"use client";

import { useCallback, useEffect, useRef } from "react";
import { SchoolLogo } from "./school-logo";
import type { ContentImage, SiteCopy } from "./site-copy";
import "./opening-intro.css";

const idleDuration = 3150;
const transitionDuration = 2300;

export default function OpeningIntro({ copy, logo }: { copy: SiteCopy; logo: ContentImage }) {
  const intro = useRef<HTMLDialogElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const beginTransition = useCallback(() => {
    const dialog = intro.current;
    if (!dialog?.open || dialog.dataset.transition === "active") return;
    window.clearTimeout(timer.current);

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      dialog.close();
      return;
    }

    dialog.dataset.transition = "active";
    document.getElementById("home")?.scrollIntoView({ behavior: "instant" });
    timer.current = window.setTimeout(() => dialog.close(), transitionDuration);
  }, []);

  useEffect(() => {
    const dialog = intro.current;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const [navigation] = performance.getEntriesByType("navigation") as PerformanceNavigationTiming[];
    if (!dialog) return;

    const frame = window.requestAnimationFrame(() => {
      if (navigation?.type === "reload") {
        history.replaceState(history.state, "", window.location.pathname + window.location.search);
        window.scrollTo({ top: 0, behavior: "instant" });
      }
      if (motion.matches || window.location.hash) return;
      dialog.showModal();
      timer.current = window.setTimeout(beginTransition, idleDuration);
    });

    function stopForReducedMotion(event: MediaQueryListEvent) {
      if (event.matches && dialog?.open) dialog.close();
    }

    motion.addEventListener("change", stopForReducedMotion);
    return () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(timer.current);
      motion.removeEventListener("change", stopForReducedMotion);
    };
  }, [beginTransition]);

  function revealPage() {
    window.clearTimeout(timer.current);
    intro.current?.removeAttribute("data-transition");
    const home = document.getElementById("home");
    home?.focus({ preventScroll: true });
    home?.scrollIntoView({ behavior: "instant" });
  }

  return (
    <dialog ref={intro} className="opening-intro" aria-label={copy.introLabel} onClose={revealPage}>
      <div className="opening-scene" aria-hidden="true">
        <div className="opening-nebula" />
        <div className="opening-dust" />
        <div className="opening-light" />
        <div className="opening-star-plate" />
        <div className="opening-afterglow" />
      </div>
      <SchoolLogo image={logo} className="opening-emblem" onClick={() => intro.current?.close()} />
      <button type="button" className="opening-star-trigger" aria-labelledby="opening-skip-label" onClick={beginTransition} />
      <div className="opening-content">
        <div className="opening-copy">
          <p className="opening-line" aria-hidden="true">{copy.introOpening}</p>
          <div className="opening-title">
            <p>{copy.introReveal}</p>
            <strong>{copy.title}</strong>
          </div>
        </div>
        <button type="button" className="opening-skip" onClick={beginTransition}>
          <span className="opening-sparkle" aria-hidden="true">✦</span>
          <span id="opening-skip-label">{copy.skipIntro}</span>
        </button>
      </div>
    </dialog>
  );
}
