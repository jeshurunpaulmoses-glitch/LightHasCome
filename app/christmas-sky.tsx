import { useRef, useState, type CSSProperties } from "react";

import type { SiteCopy } from "./site-copy";

export function ChristmasSky() {
  return (
    <>
      <div className="christmas-sky" aria-hidden="true">
        <div className="sky-clouds" />
        <div className="sky-stars" />
        <div className="winter-tree winter-tree-left" />
        <div className="winter-tree winter-tree-right" />
        <div className="sleigh-flight"><div className="sleigh-art" /></div>
        <div className="snowfall">
          {Array.from({ length: 26 }, (_, index) => (
            <i key={index} style={{
              "--x": `${(index * 43 + 11) % 100}%`,
              "--size": `${2 + index % 5}px`,
              "--duration": `${9 + index * 7 % 14}s`,
              "--delay": `-${index * 11 % 23}s`,
              "--drift": `${index % 2 ? 44 : -34}px`,
            } as CSSProperties} />
          ))}
        </div>
      </div>
      <div className="festive-lights" aria-hidden="true">
          {Array.from({ length: 18 }, (_, index) => (
            <i key={index} style={{
              "--hang": `${Math.round(Math.sin(index * Math.PI / 17) * 15)}px`,
              "--duration": `${4 + index * 7 % 9}s`,
              "--delay": `-${index * 3 % 11}s`,
            } as CSSProperties} />
          ))}
          <span className="hanging-ornament ornament-burgundy" />
          <span className="hanging-ornament ornament-gold" />
      </div>
    </>
  );
}

export function ChristmasRibbon({ copy, tamil }: { copy: SiteCopy; tamil: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const [motion, setMotion] = useState<"auto" | "play" | "pause">("auto");
  const messages = [copy.ribbon1, copy.ribbon2, copy.ribbon3, copy.ribbon4, copy.ribbon5, copy.ribbon6];
  return (
    <aside className="christmas-ribbon" aria-label={copy.ribbonLabel} data-motion={motion}>
      <div className="ribbon-window">
        <div className="ribbon-track" ref={track}>
          <ul>{messages.map((message, index) => <li key={index}>{message}</li>)}</ul>
          <ul aria-hidden="true">{messages.map((message, index) => <li key={index}>{message}</li>)}</ul>
        </div>
      </div>
      <button className="ribbon-toggle" type="button" onClick={() => {
        if (track.current) setMotion(getComputedStyle(track.current).animationName === "none" ? "play" : "pause");
      }}>
        <span className="ribbon-pause"><span aria-hidden="true">Ⅱ</span><span className="sr-only">{tamil ? "செய்தி நகர்வை நிறுத்து" : "Pause message ribbon"}</span></span>
        <span className="ribbon-play"><span aria-hidden="true">▶</span><span className="sr-only">{tamil ? "செய்தி நகர்வை இயக்கு" : "Play message ribbon"}</span></span>
      </button>
    </aside>
  );
}
