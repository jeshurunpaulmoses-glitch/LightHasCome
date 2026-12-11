"use client";

import { useRef, useState } from "react";

const title = "The Light Has Come";
const greeting = "Merry Christmas from Anita Methodist School. Heaven came near. Hope was born.";

function greetingUrl() {
  return new URL("/", window.location.origin).href;
}

export default function PassTheLight() {
  const [lit, setLit] = useState(false);
  const [status, setStatus] = useState("");
  const [manualLink, setManualLink] = useState("");
  const primaryButton = useRef<HTMLButtonElement>(null);

  async function copyLink() {
    const url = greetingUrl();
    try {
      await navigator.clipboard.writeText(url);
      setManualLink("");
      setStatus("Greeting link copied.");
    } catch {
      setManualLink(url);
      setStatus("Select and copy the greeting link below.");
    }
  }

  async function shareGreeting() {
    setStatus("");
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title, text: greeting, url: greetingUrl() });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    await copyLink();
  }

  function resetCandle() {
    setLit(false);
    setStatus("");
    setManualLink("");
    primaryButton.current?.focus();
  }

  return (
    <div className="chapter-inner candle-panel" data-lit={lit}>
      <h2 id="finale-heading">Pass the Light</h2>
      <div className="candle-scene" aria-hidden="true">
        <div className="candle">
          <span className="candle-flame" />
          <span className="candle-wick" />
        </div>
      </div>
      <div aria-live="polite">
        <p className="candle-message">
          {lit ? "Let His light shine through you." : "The light was never meant to stop with you."}
        </p>
        <p className="candle-caption">
          {lit ? "One light can illuminate another." : "Tap to light the candle."}
        </p>
      </div>
      <button
        ref={primaryButton}
        className="candle-primary"
        type="button"
        onClick={lit ? shareGreeting : () => setLit(true)}
      >
        {lit ? "Pass the Light" : "Light the Candle"}
      </button>
      <div className="candle-actions">
        {!lit && <button type="button" onClick={shareGreeting}>Share the greeting</button>}
        <button
          type="button"
          onClick={() => {
            const text = encodeURIComponent(`${greeting} ${greetingUrl()}`);
            window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer");
          }}
        >
          Share on WhatsApp
        </button>
        <button type="button" onClick={copyLink}>Copy link</button>
        {lit && <button type="button" onClick={resetCandle}>Experience again</button>}
      </div>
      <p className="candle-status" role="status">{status}</p>
      {manualLink && (
        <label className="candle-manual-link">
          Greeting link
          <input readOnly value={manualLink} onFocus={(event) => event.currentTarget.select()} />
        </label>
      )}
    </div>
  );
}
