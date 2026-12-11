"use client";

import { useEffect, useRef, useState } from "react";

const source = process.env.NEXT_PUBLIC_CHRISTMAS_AUDIO_URL;

export function MusicControl() {
  const audio = useRef<HTMLAudioElement>(null);
  const [muted, setMuted] = useState(false);
  const [blocked, setBlocked] = useState(false);

  useEffect(() => {
    audio.current?.play().catch(() => setBlocked(true));
  }, []);

  function toggleMusic() {
    const player = audio.current;
    if (blocked && player) {
      player.play().then(() => setBlocked(false), () => setBlocked(true));
      return;
    }
    setMuted(!muted);
    if (player) player.muted = !muted;
  }

  const label = blocked ? "Play music" : muted ? "Unmute music" : "Mute music";

  return (
    <>
      {source && <audio ref={audio} src={source} loop preload="none" />}
      <button className="winter-control" type="button" onClick={toggleMusic} disabled={!source}>
        {source ? label : "Music coming soon"}
      </button>
    </>
  );
}

export function GreetingCard() {
  const [open, setOpen] = useState(false);

  return (
    <div className="greeting-envelope" data-open={open}>
      <div className="envelope-back" aria-hidden="true" />
      <div className="envelope-flap" aria-hidden="true" />
      <div id="christmas-card" className="envelope-card" aria-hidden={!open}>
        <p>Merry Christmas</p>
        <span>From our school family to yours.</span>
      </div>
      <div className="envelope-front" aria-hidden="true" />
      <button className="envelope-seal" aria-expanded={open} aria-controls="christmas-card" type="button" onClick={() => setOpen(!open)}>
        {open ? "Close card" : "Open card"}
      </button>
    </div>
  );
}
