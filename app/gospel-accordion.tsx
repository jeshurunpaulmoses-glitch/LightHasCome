"use client";

import { useEffect, useState } from "react";
import type { SiteCopy } from "./site-copy";

type CardId = "manger" | "cross" | "tomb";

type AccordionState = {
  active: CardId | null;
  closing: CardId | null;
  pending: CardId | null;
};

const cardIds = ["manger", "cross", "tomb"] as const;
const collapseDuration = 460;

export function GospelAccordion({ copy }: { copy: SiteCopy }) {
  const [state, setState] = useState<AccordionState>({ active: null, closing: null, pending: null });

  useEffect(() => {
    if (!state.closing) return;
    const timer = window.setTimeout(() => {
      setState(current => ({ active: current.pending, closing: null, pending: null }));
    }, collapseDuration);
    return () => window.clearTimeout(timer);
  }, [state.closing]);

  function selectCard(id: CardId) {
    const motionPaused = window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
      document.querySelector<HTMLInputElement>("#pause-christmas-motion")?.checked;

    setState(current => {
      if (motionPaused) {
        return { active: current.active === id ? null : id, closing: null, pending: null };
      }
      if (current.closing) {
        return { ...current, pending: current.pending === id ? null : id };
      }
      if (current.active) {
        return { active: null, closing: current.active, pending: current.active === id ? null : id };
      }
      return { active: id, closing: null, pending: null };
    });
  }

  return (
    <ol className="gospel-story">
      {cardIds.map(id => {
        const expanded = state.active === id;
        const titleId = `gospel-${id}-title`;
        const panelId = `gospel-${id}-details`;
        return (
          <li key={id} data-expanded={expanded}>
            <figure className={`story-art story-${id}`} aria-hidden="true" />
            <h3 id={titleId}>{copy[`${id}Title`]}</h3>
            <div className="gospel-summary" aria-hidden={expanded}>
              <div><p>{copy[`${id}Copy`]}</p></div>
            </div>
            <div className="gospel-details" id={panelId} aria-hidden={!expanded}>
              <div>
                <p>{copy[`${id}Detail`]}</p>
                <cite>{copy[`${id}Scripture`]}</cite>
              </div>
            </div>
            <span className="gospel-chevron" aria-hidden="true" />
            <button className="gospel-toggle" type="button" aria-labelledby={titleId}
              aria-expanded={expanded} aria-controls={panelId} onClick={() => selectCard(id)} />
          </li>
        );
      })}
    </ol>
  );
}
