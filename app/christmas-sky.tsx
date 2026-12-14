import { useEffect, useRef, type CSSProperties } from "react";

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
  const ribbon = useRef<HTMLElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);

  function setPlaying(playing: boolean) {
    const outer = ribbon.current;
    const scroller = viewport.current;
    const row = track.current;
    if (!outer || !scroller || !row) return;

    if (playing) {
      if (outer.dataset.motion === "play") return;
      const position = scroller.scrollLeft;
      scroller.scrollLeft = 0;
      outer.dataset.motion = "play";
      scroller.tabIndex = -1;
      const animation = row.getAnimations()[0];
      const cycleWidth = row.firstElementChild?.getBoundingClientRect().width;
      const duration = animation?.effect?.getComputedTiming().duration;
      if (animation && cycleWidth && typeof duration === "number") {
        animation.currentTime = (position % cycleWidth) / cycleWidth * duration;
      }
    } else {
      if (outer.dataset.motion === "pause") return;
      const transform = getComputedStyle(row).transform;
      const offset = transform === "none" ? 0 : -new DOMMatrixReadOnly(transform).m41;
      outer.dataset.motion = "pause";
      scroller.tabIndex = 0;
      scroller.scrollLeft = offset;
    }
  }

  useEffect(() => {
    const pause = document.querySelector<HTMLInputElement>("#pause-christmas-motion");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPreferences = () => setPlaying(!pause?.checked && !reducedMotion.matches);
    syncPreferences();
    pause?.addEventListener("change", syncPreferences);
    reducedMotion.addEventListener("change", syncPreferences);
    return () => {
      pause?.removeEventListener("change", syncPreferences);
      reducedMotion.removeEventListener("change", syncPreferences);
    };
  }, []);

  const messages = [copy.ribbon1, copy.ribbon2, copy.ribbon3, copy.ribbon4, copy.ribbon5, copy.ribbon6];
  return (
    <aside ref={ribbon} className="christmas-ribbon" aria-label={copy.ribbonLabel}>
      <div ref={viewport} className="ribbon-window" role="group" aria-label={copy.ribbonLabel} tabIndex={-1}>
        <div className="ribbon-track" ref={track}>
          <ul>{messages.map((message, index) => <li key={index}>{message}</li>)}</ul>
          <ul aria-hidden="true">{messages.map((message, index) => <li key={index}>{message}</li>)}</ul>
        </div>
      </div>
      <button className="ribbon-toggle" type="button" onClick={() => {
        if (track.current) setPlaying(getComputedStyle(track.current).animationName === "none");
      }}>
        <span className="ribbon-pause"><span aria-hidden="true">Ⅱ</span><span className="sr-only">{tamil ? "செய்தி நகர்வை நிறுத்து" : "Pause message ribbon"}</span></span>
        <span className="ribbon-play"><span aria-hidden="true">▶</span><span className="sr-only">{tamil ? "செய்தி நகர்வை இயக்கு" : "Play message ribbon"}</span></span>
      </button>
    </aside>
  );
}
