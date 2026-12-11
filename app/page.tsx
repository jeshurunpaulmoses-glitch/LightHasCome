import Image from "next/image";
import type { Metadata } from "next";
import { siteContent } from "./site-content";
import { SchoolLogo } from "./school-logo";
import { GreetingCard, MusicControl } from "./christmas-controls";
import { ChristmasRibbon, ChristmasSky } from "./christmas-sky";
import OpeningIntro from "./opening-intro";
import PassTheLight from "./pass-the-light";

export async function generateMetadata(): Promise<Metadata> {
  const { copy } = await siteContent();
  return { title: `${copy.title} | ${copy.schoolName}`, description: copy.description };
}

export default async function Home() {
  const { copy, images } = await siteContent();
  const sections = [
    { id: "home", label: copy.navHome },
    { id: "good-news", label: copy.navGoodNews },
    { id: "greetings", label: copy.navGreetings },
    { id: "moments", label: copy.navMoments },
    { id: "pass-the-light", label: copy.navFinale },
  ];
  const photos = [images.gallery1, images.gallery2, images.gallery3].filter(photo => photo.src);
  return (
    <>
      <OpeningIntro copy={copy} logo={images.logo} />
      <ChristmasSky />
      <a className="skip-link" href="#main-content">{copy.skipContent}</a>
      <header className="site-header">
        <div className="school-brand">
          <SchoolLogo image={images.logo} className="school-logo" />
          <a className="school-name" href="#home">{copy.schoolName}</a>
        </div>
        <div className="header-controls">
          <MusicControl copy={copy} />
          <label className="winter-control motion-control"><input type="checkbox" id="pause-christmas-motion" /> {copy.pauseEffects}</label>
          <nav aria-label={copy.navigation}>
            <details className="chapter-menu">
              <summary>{copy.explore}</summary>
              <ul className="section-nav">
                {sections.map(({ id, label }) => (
                  <li key={id}><a href={`#${id}`}>{label}</a></li>
                ))}
              </ul>
            </details>
          </nav>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section id="home" className="chapter hero" aria-labelledby="hero-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <span id="intro" className="legacy-anchor" aria-hidden="true" />
            <span id="christmas" className="legacy-anchor" aria-hidden="true" />
            <p className="school-identity">{copy.schoolName}</p>
            <h1 id="hero-heading">{copy.title}</h1>
            <p>{copy.tagline}</p>
            <cite>{copy.heroScripture}</cite>
            <figure className="nativity-scene">
              <Image
                src={images.nativity.src}
                alt={images.nativity.alt}
                width={1200}
                height={800}
                sizes="(max-width: 700px) 94vw, 880px"
                loading="eager"
                unoptimized
              />
            </figure>
            <a className="chapter-link" href="#good-news">
              {copy.heroLink} <span aria-hidden="true">↓</span>
            </a>

          </div>
        </section>

        <ChristmasRibbon copy={copy} />

        <section id="good-news" className="chapter good-news" aria-labelledby="good-news-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <h2 id="good-news-heading">{copy.gospelTitle}</h2>
            <ol className="gospel-story">
              <li><figure className="story-art story-manger" aria-hidden="true" /><h3>{copy.mangerTitle}</h3><p>{copy.mangerCopy}</p></li>
              <li><figure className="story-art story-cross" aria-hidden="true" /><h3>{copy.crossTitle}</h3><p>{copy.crossCopy}</p></li>
              <li><figure className="story-art story-tomb" aria-hidden="true" /><h3>{copy.tombTitle}</h3><p>{copy.tombCopy}</p></li>
            </ol>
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
            {photos.length ? (
              <div className="gallery-photos">
                {photos.map((photo, index) => (
                  <figure key={index}><Image src={photo.src} alt={photo.alt} width={480} height={360} unoptimized /></figure>
                ))}
              </div>
            ) : <figure className="gallery-frames" aria-hidden="true"><span /><span /><span /></figure>}
            <h2 id="gallery-heading">{copy.galleryTitle}</h2>
            <p>{copy.galleryCopy}</p>
          </div>
        </section>

        <section id="pass-the-light" className="chapter finale" aria-labelledby="finale-heading" tabIndex={-1}>
          <PassTheLight copy={copy} />
        </section>
      </main>

      <footer className="site-footer">
        <SchoolLogo image={images.logo} className="school-logo" />
        <p className="school-identity"><strong>{copy.schoolName}</strong><br />{copy.motto}</p>
        <a href="#home">{copy.backHome}</a>
      </footer>
    </>
  );
}
