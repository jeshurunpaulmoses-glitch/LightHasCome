"use client";

import { useEffect, useRef, useState } from "react";
import type { SiteCopy } from "./site-copy";

const source = process.env.NEXT_PUBLIC_CHRISTMAS_AUDIO_URL || "/site-music.wav";

export function FloatingControls({ copy, sections, tamil, toggleLanguage }: {
  copy: SiteCopy;
  sections: { id: string; label: string }[];
  tamil: boolean;
  toggleLanguage: () => void;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const explore = useRef<HTMLDetailsElement>(null);
  const settings = useRef<HTMLDetailsElement>(null);
  const [muted, setMuted] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const player = audio.current;
    if (!player) return;
    const start = () => {
      if (player.paused) void player.play().catch(() => {});
    };
    start();
    window.addEventListener("pointerdown", start, { once: true });
    window.addEventListener("keydown", start, { once: true });
    return () => {
      window.removeEventListener("pointerdown", start);
      window.removeEventListener("keydown", start);
    };
  }, []);

  function toggleMusic() {
    const player = audio.current;
    if (!player) return;
    if (player.paused && !playing) {
      void player.play().catch(() => {});
      return;
    }
    player.muted = !player.muted;
    setMuted(player.muted);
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
      <audio ref={audio} src={source} loop preload="none" onPlaying={() => setPlaying(true)} />
      <nav aria-label={copy.navigation}>
        <details ref={explore} name="christmas-tools" className="chapter-menu floating-menu">
          <summary aria-label={copy.explore} title={copy.explore}><i className="search-symbol" aria-hidden="true" /></summary>
          <ul className="section-nav">
            {sections.map(({ id, label }) => (
              <li key={id}><a href={`#${id}`} onClick={() => { if (explore.current) explore.current.open = false; }}>{label}</a></li>
            ))}
          </ul>
        </details>
      </nav>
      <details ref={settings} name="christmas-tools" className="chapter-menu floating-menu">
        <summary aria-label={tamil ? "அமைப்புகள்" : "Settings"} title={tamil ? "அமைப்புகள்" : "Settings"}>
          <i className="settings-symbol" aria-hidden="true" />
        </summary>
        <ul className="section-nav settings-list">
          <li><label className="winter-control"><input type="checkbox" id="pause-christmas-motion" />{copy.pauseEffects}</label></li>
          <li><button className="winter-control" type="button" onClick={toggleMusic}>{!playing ? copy.musicPlay : muted ? copy.musicUnmute : copy.musicMute}</button></li>
          <li><button className="winter-control" type="button" onClick={toggleLanguage}>{tamil ? "Translate page – English" : "Translate page – Tamil"}</button></li>
        </ul>
      </details>
    </div>
  );
}

export function GreetingCard({ copy }: { copy: SiteCopy }) {
  const [open, setOpen] = useState(false);
  const envelope = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);

  async function wobble() {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
        document.querySelector<HTMLInputElement>("#pause-christmas-motion")?.checked) return;
    await envelope.current?.animate([
      { transform: "rotate(0)" },
      { transform: "rotate(-2deg) translateY(-3px)" },
      { transform: "rotate(1.5deg)" },
      { transform: "rotate(0)" },
    ], { duration: 280, easing: "ease-in-out" }).finished.catch(() => {});
  }

  async function openCard() {
    if (open) return;
    setOpen(true);
    await wobble();
    dialog.current?.showModal();
  }

  function restoreEnvelope() {
    setOpen(false);
    opener.current?.focus({ preventScroll: true });
    void wobble();
  }

  return (
    <>
      <div className="greeting-envelope" ref={envelope} data-open={open}>
        <div className="envelope-back" aria-hidden="true" />
        <div className="envelope-flap" aria-hidden="true" />
        <div className="envelope-front" aria-hidden="true" />
        <button ref={opener} className="envelope-seal" aria-haspopup="dialog" aria-expanded={open} aria-controls="christmas-card" type="button" onClick={openCard}>
          {copy.cardOpen}
        </button>
      </div>
      <dialog id="christmas-card" ref={dialog} className="greeting-reader" aria-labelledby="card-title" onClose={restoreEnvelope}>
        <article className="greeting-paper">
          <div className="greeting-paper-fold" aria-hidden="true" />
          <div className="greeting-paper-copy">
            <h2 id="card-title">{copy.cardTitle}</h2>
            <p>{copy.cardCopy}</p>
          </div>
          <button type="button" className="greeting-reader-close" onClick={() => dialog.current?.close()}>{copy.cardClose}</button>
        </article>
      </dialog>
    </>
  );
}
