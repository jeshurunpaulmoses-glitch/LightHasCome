"use client";

import Image from "next/image";
import Gallery from "./gallery";
import { useCallback, useEffect, useRef, useState } from "react";
import { type ContentImage, type ImageKey, type SiteCopy } from "./site-copy";
import { tamilCopy } from "./tamil-copy";
import { SchoolLogo } from "./school-logo";
import { GreetingCard, FloatingControls } from "./christmas-controls";
import { ChristmasRibbon, ChristmasSky } from "./christmas-sky";
import OpeningIntro from "./opening-intro";
import PassTheLight from "./pass-the-light";
import { GospelAccordion } from "./gospel-accordion";
import GreetingWall from "../components/GreetingWall";

export default function Microsite({ english, images }: {
  english: SiteCopy;
  images: Record<ImageKey, ContentImage>;
}) {
  const audio = useRef<HTMLAudioElement>(null);
  const finished = useRef(false);
  const finishIntro = useCallback(() => {
    if (finished.current) return;
    finished.current = true;
    const player = audio.current;
    if (player?.paused) void player.play().catch(() => {});
  }, []);
  const [tamil, setTamil] = useState(false);
  const copy = tamil ? tamilCopy : english;
  useEffect(() => { document.documentElement.lang = tamil ? "ta" : "en"; }, [tamil]);
  const sections = [
    { id: "home", label: copy.navHome },
    { id: "good-news", label: copy.navGoodNews },
    { id: "greetings", label: copy.navGreetings },
    { id: "moments", label: copy.navMoments },
    { id: "pass-the-light", label: copy.navFinale },
  ];
  const hero = tamil ? "/hero-ta.webp" : images.nativity.src;
  const photos = [
    images.gallery1,
    images.gallery2,
    images.gallery3,
    images.gallery4,
    images.gallery5,
    images.gallery6,
  ];
  return (
    <>
      <OpeningIntro onComplete={finishIntro} copy={copy} />
      <ChristmasSky />
      <a className="skip-link" href="#main-content">{copy.skipContent}</a>
      <FloatingControls audio={audio} finished={finished} copy={copy} sections={sections} tamil={tamil} toggleLanguage={() => setTamil(value => !value)} />

      <main id="main-content" tabIndex={-1}>
        <section id="home" className="chapter hero" aria-labelledby="hero-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <span id="intro" className="legacy-anchor" aria-hidden="true" />
            <span id="christmas" className="legacy-anchor" aria-hidden="true" />
            <SchoolLogo image={images.logo} className="hero-school-logo" />
            <h1 id="hero-heading">{copy.title}</h1>
            <cite>{copy.heroScripture}</cite>
            <p>{copy.tagline}</p>
            <figure className="nativity-scene">
              <picture>
                {(tamil || hero === "/christmas-hero-isaiah-9-6.webp") && (
                  <source media="(max-width: 540px) and (max-resolution: 2dppx)" srcSet={"/compact" + hero} />
                )}
                <Image
                  src={hero}
                  alt={tamil ? "தீவனத் தொட்டியின் மேல் ஒளிரும் நட்சத்திரம். நமக்கு ஒரு பாலகன் பிறந்தார்; நமக்கு ஒரு குமாரன் கொடுக்கப்பட்டார். ஏசாயா 9:6." : images.nativity.alt}
                  width={900}
                  height={600}
                  sizes="(max-width: 700px) 94vw, 880px"
                  fetchPriority="high"
                  loading="eager"
                  unoptimized
                />
              </picture>
            </figure>
            <a className="chapter-link" href="#good-news">
              {copy.heroLink} <span aria-hidden="true">↓</span>
            </a>

          </div>
        </section>

        <ChristmasRibbon copy={copy} tamil={tamil} />

        <section id="good-news" className="chapter good-news" aria-labelledby="good-news-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <h2 id="good-news-heading">{copy.gospelTitle}</h2>
            <GospelAccordion copy={copy} />
            <p>{copy.gospelClosing}</p>
            <cite>{copy.gospelScripture}</cite>
          </div>
        </section>

        <section id="greetings" className="chapter chapter-light" aria-labelledby="greetings-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <div className="greeting-garland" aria-hidden="true"><i /><i /><i /></div>
            <h2 id="greetings-heading">{copy.greetingTitle}</h2>
            <p>{copy.greetingCopy}</p>
            <GreetingCard copy={copy} />
          </div>
        </section>

        <section id="moments" className="chapter chapter-light gallery" aria-labelledby="gallery-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <span id="moments-of-joy" className="legacy-anchor" aria-hidden="true" />
            <h2 id="gallery-heading">{copy.galleryTitle}</h2>
            <p>{copy.galleryCopy}</p>
            <Gallery photos={photos} tamil={tamil} title={copy.galleryTitle} />
          </div>
        </section>

        <section id="pass-the-light" className="chapter finale" aria-labelledby="finale-heading" tabIndex={-1}>
          <PassTheLight copy={copy} tamil={tamil} />
        </section>
        <GreetingWall useTamil={tamil} />
      </main>

      <footer className="site-footer">
        <SchoolLogo image={images.logo} className="school-logo" />
        <a className="school-identity" href="https://www.anitamethodist.com/">
          <strong>{copy.schoolName}</strong><br />{copy.motto}
        </a>
        <a href="#home">{copy.backHome}</a>
      </footer>
    </>
  );
}
