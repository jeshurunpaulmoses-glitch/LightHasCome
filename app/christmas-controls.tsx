"use client";

import { type RefObject, useEffect, useRef, useState } from "react";
import type { SiteCopy } from "./site-copy";

const source = process.env.NEXT_PUBLIC_CHRISTMAS_AUDIO_URL || "/site-music.wav";

function animateMenuIcon(summary: HTMLElement, peak: string, duration: number) {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector<HTMLInputElement>("#pause-christmas-motion")?.checked) return;

  const icon = summary.firstElementChild;
  if (!icon) return;
  icon.getAnimations().forEach(animation => animation.cancel());
  icon.animate([
    { transform: "none" },
    { transform: peak, offset: 0.45 },
    { transform: "none" },
  ], { duration, easing: "ease-in-out" });
}

export function FloatingControls({ audio, finished, copy, sections, tamil, toggleLanguage }: {
  audio: RefObject<HTMLAudioElement | null>;
  finished: RefObject<boolean>;
  copy: SiteCopy;
  sections: { id: string; label: string }[];
  tamil: boolean;
  toggleLanguage: () => void;
}) {
  const explore = useRef<HTMLDetailsElement>(null);
  const settings = useRef<HTMLDetailsElement>(null);
  const pausedByUser = useRef(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    const events = ["touchend", "pointerup", "click", "keydown"] as const;
    let primed = false;

    function retry(event: Event) {
      if (!event.isTrusted || pausedByUser.current || !player?.paused) return;
      if (event.target instanceof Element && event.target.closest(".opening-skip, [data-music-toggle]")) return;
      if (!finished.current) {
        // Let an intro gesture authorize this same element without playing over the intro.
        if (primed) return;
        primed = true;
        void player.play().catch(() => {});
        player.pause();
        return;
      }
      void player.play().catch(() => {});
    }

    function resume() {
      if (finished.current && !pausedByUser.current && !document.hidden && player?.paused) {
        void player.play().catch(() => {});
      }
    }

    for (const event of events) window.addEventListener(event, retry, true);
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    return () => {
      for (const event of events) window.removeEventListener(event, retry, true);
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
    };
  }, [audio, finished]);

  function toggleMusic() {
    const player = audio.current;
    if (!player) return;
    pausedByUser.current = !player.paused;
    if (player.paused) void player.play().catch(() => {});
    else player.pause();
  }

  return (
    <div className="floating-controls" onKeyDown={event => {
      if (event.key !== "Escape") return;
      const menu = [explore.current, settings.current].find(item => item?.open);
      if (menu) {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    }}>
      <audio ref={audio} src={source} playsInline loop preload="auto"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <nav aria-label={copy.navigation}>
        <details ref={explore} name="christmas-tools" className="chapter-menu floating-menu">
          <summary aria-label={copy.explore} title={copy.explore}
            onClick={event => animateMenuIcon(event.currentTarget, "scale(1.12)", 225)}>
            <i className="search-symbol" aria-hidden="true" />
          </summary>
          <ul className="section-nav">
            {sections.map(({ id, label }) => (
              <li key={id}><a href={`#${id}`} onClick={() => { if (explore.current) explore.current.open = false; }}>{label}</a></li>
            ))}
          </ul>
        </details>
      </nav>
      <details ref={settings} name="christmas-tools" className="chapter-menu floating-menu">
        <summary aria-label={tamil ? "அமைப்புகள்" : "Settings"} title={tamil ? "அமைப்புகள்" : "Settings"}
          onClick={event => animateMenuIcon(event.currentTarget, "rotate(52deg)", 300)}>
          <i className="settings-symbol" aria-hidden="true" />
        </summary>
        <ul className="section-nav settings-list">
          <li><label className="winter-control"><input type="checkbox" id="pause-christmas-motion" />{copy.pauseEffects}</label></li>
          <li><button className="winter-control" type="button" data-music-toggle onClick={toggleMusic}>
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 16 16" fill="currentColor"><path d={playing ? "M3 2h4v12H3zm6 0h4v12H9z" : "M4 2v12l10-6z"} /></svg>
            {playing ? copy.musicMute : copy.musicPlay}</button></li>
          <li><button className="winter-control" type="button" onClick={toggleLanguage}>{tamil ? "Translate page – English" : "Translate page – Tamil"}</button></li>
        </ul>
      </details>
    </div>
  );
}

export function GreetingCard({ copy }: { copy: SiteCopy }) {
  const [open, setOpen] = useState(false);
  const envelope = useRef<HTMLDivElement>(null);
  const pocket = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const paper = useRef<HTMLElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const opening = useRef<Animation | null>(null);
  const closing = useRef(false);

  function prefersReducedMotion() {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }

  async function wobble() {
    if (prefersReducedMotion()) return;
    await envelope.current?.animate([
      { transform: "rotate(0)" },
      { transform: "rotate(-2deg) translateY(-3px)" },
      { transform: "rotate(1.5deg)" },
      { transform: "rotate(0)" },
    ], { duration: 280, easing: "ease-in-out" }).finished.catch(() => {});
  }

  function pocketTransform(sheet: HTMLElement, target: HTMLElement) {
    const card = sheet.getBoundingClientRect();
    const slot = target.getBoundingClientRect();
    const x = slot.left + slot.width / 2 - (card.left + card.width / 2);
    const y = slot.top + slot.height * 0.52 - (card.top + card.height / 2);
    const width = slot.width * 0.82 / card.width;
    const height = slot.height * 0.44 / card.height;
    return `translate(${x}px, ${y}px) scale(${width}, ${height})`;
  }

  async function openCard() {
    if (open) return;
    setOpen(true);
    await wobble();
    const reader = dialog.current;
    const sheet = paper.current;
    const target = pocket.current;
    if (!reader || !sheet || !target) return;
    reader.showModal();
    reader.querySelector("button")?.focus({ preventScroll: true });
    if (prefersReducedMotion()) {
      opening.current = sheet.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 140 });
      return;
    }
    const tucked = pocketTransform(sheet, target);
    reader.dataset.phase = "opening";
    opening.current = sheet.animate([
      { transform: tucked, opacity: 0 },
      { transform: `${tucked} translateY(-32px)`, opacity: 1, offset: 0.19 },
      { transform: "translateY(-0.6rem) scale(1.018)", offset: 0.82 },
      { transform: "none", opacity: 1 },
    ], { duration: 750, easing: "cubic-bezier(.2,.72,.28,1)" });
    await opening.current.finished.catch(() => {});
  }

  async function closeCard() {
    const reader = dialog.current;
    const sheet = paper.current;
    const target = pocket.current;
    if (!reader?.open || closing.current) return;
    closing.current = true;
    if (sheet && target) {
      await opening.current?.finished.catch(() => {});
      if (prefersReducedMotion()) {
        const fade = sheet.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 140, fill: "forwards" });
        await fade.finished.catch(() => {});
        reader.close();
        fade.cancel();
        return;
      }
      const tucked = pocketTransform(sheet, target);
      reader.dataset.phase = "closing";
      const fold = sheet.animate([
        { transform: "none", opacity: 1 },
        { transform: "scale(.86,.87) rotateX(9deg)", opacity: 1, offset: 0.32 },
        { transform: tucked, opacity: 1, offset: 0.87 },
        { transform: tucked, opacity: 0 },
      ], { duration: 680, easing: "cubic-bezier(.42,0,.5,1)", fill: "forwards" });
      await fold.finished.catch(() => {});
      reader.close();
      fold.cancel();
    } else {
      reader.close();
    }
  }

  function restoreEnvelope() {
    closing.current = false;
    opening.current = null;
    dialog.current?.removeAttribute("data-phase");
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
    void wobble();
  }

  return (
    <>
      <div className="greeting-envelope" ref={envelope} data-open={open}>
        <div className="envelope-back" aria-hidden="true" />
        <div className="envelope-flap" aria-hidden="true" />
        <div className="envelope-front" ref={pocket} aria-hidden="true" />
        <button ref={opener} className="envelope-seal" aria-haspopup="dialog" aria-expanded={open} aria-controls="christmas-card" type="button" onClick={openCard}>
          {copy.cardOpen}
        </button>
      </div>
      <dialog id="christmas-card" ref={dialog} className="greeting-reader" aria-labelledby="card-title" onClose={restoreEnvelope} onCancel={event => {
        event.preventDefault();
        void closeCard();
      }}>
        <article ref={paper} className="greeting-paper">
          <div className="greeting-paper-fold" aria-hidden="true" />
          <div className="greeting-paper-copy" tabIndex={0}>
            <h2 id="card-title">{copy.cardTitle}</h2>
            <div className="greeting-letter">
              {copy.cardCopy.trim().split(/\n\s*\n/).map((paragraph, index) => {
                const quotation = paragraph.match(/^(["“].*["”])\s+(– .+)$/);
                return quotation ? (
                  <blockquote key={index}>
                    <p>{quotation[1]}</p>
                    <cite>{quotation[2]}</cite>
                  </blockquote>
                ) : <p key={index}>{paragraph}</p>;
              })}
            </div>
          </div>
          <button type="button" className="greeting-reader-close" onClick={closeCard}>{copy.cardClose}</button>
        </article>
      </dialog>
    </>
  );
}
