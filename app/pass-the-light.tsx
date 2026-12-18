"use client";

import Image from "next/image";
import { useRef, useState } from "react";

import type { SiteCopy } from "./site-copy";

function greetingUrl() {
  return new URL("/", window.location.origin).href;
}

export default function PassTheLight({ copy, tamil }: { copy: SiteCopy; tamil: boolean }) {
  const [phase, setPhase] = useState<"unlit" | "lit" | "extinguished">("unlit");
  const lit = phase === "lit";
  const [status, setStatus] = useState("");
  const [manualLink, setManualLink] = useState("");
  const primaryButton = useRef<HTMLButtonElement>(null);

  async function copyLink() {
    const url = greetingUrl();
    try {
      await navigator.clipboard.writeText(url);
      setManualLink("");
      setStatus(copy.copiedStatus);
    } catch {
      setManualLink(url);
      setStatus(copy.manualStatus);
    }
  }

  async function shareGreeting() {
    setStatus("");
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: copy.title, text: copy.sharedMessage, url: greetingUrl() });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    await copyLink();
  }

  function resetCandle() {
    setPhase("extinguished");
    setStatus("");
    setManualLink("");
    primaryButton.current?.focus();
  }

  return (
    <div className="chapter-inner candle-panel" data-lit={lit} data-phase={phase}>
      <h2 id="finale-heading">{copy.finaleTitle}</h2>
      <div className="candle-scene">
        <div className="candle" aria-hidden="true">
          <span className="candle-flame"><i /></span>
          <span className="candle-smoke" />
          <span className="candle-wick" />
        </div>
        <div className="candle-artwork" aria-hidden={!lit}>
          <Image
            src={tamil ? "/compact/light-ta.webp" : "/compact/light-shines-in-darkness.webp"}
            alt={tamil ? "ஒளி இருளிலே பிரகாசிக்கிறது. யோவான் 1:5." : "The light shines in the darkness. John 1:5."}
            fetchPriority="low"
            width={400}
            height={200}
            unoptimized
          />
          <span className="candle-glint candle-glint-left" aria-hidden="true" />
          <span className="candle-glint candle-glint-center" aria-hidden="true" />
          <span className="candle-glint candle-glint-right" aria-hidden="true" />
        </div>
      </div>
      <div aria-live="polite">
        <p className="candle-message">
          {lit ? copy.candleLit : copy.candleUnlit}
        </p>
        <p className="candle-caption">
          {lit ? copy.candleLitCaption : copy.candleUnlitCaption}
        </p>
      </div>
      <button
        ref={primaryButton}
        className="candle-primary"
        type="button"
        onClick={lit ? shareGreeting : () => setPhase("lit")}
      >
        {lit ? copy.candleShare : copy.candleLight}
      </button>
      <div className="candle-actions">
        {!lit && <button type="button" onClick={shareGreeting}>{copy.shareGreeting}</button>}
        <button
          type="button"
          onClick={() => {
            const text = encodeURIComponent(`${copy.sharedMessage} ${greetingUrl()}`);
            window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
          }}
        >
          {copy.shareWhatsApp}
        </button>
        <button type="button" onClick={copyLink}>{copy.shareCopy}</button>
        {lit && <button type="button" onClick={resetCandle}>{copy.candleReset}</button>}
      </div>
      <p className="candle-status" role="status">{status}</p>
      {manualLink && (
        <label className="candle-manual-link">
          {copy.manualLink}
          <input readOnly value={manualLink} onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}
