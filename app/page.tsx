import Image from "next/image";
import { GreetingCard, MusicControl } from "./christmas-controls";
import { ChristmasRibbon, ChristmasSky } from "./christmas-sky";
import OpeningIntro from "./opening-intro";
import PassTheLight from "./pass-the-light";

const sections = [
  { id: "home", label: "Christmas" },
  { id: "good-news", label: "Good News" },
  { id: "greetings", label: "Greetings" },
  { id: "moments", label: "Moments of Joy" },
  { id: "pass-the-light", label: "Pass the Light" },
];

export default function Home() {
  return (
    <>
      <OpeningIntro />
      <ChristmasSky />
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <a className="school-name" href="#home">Anita Methodist School</a>
        <div className="header-controls">
          <MusicControl />
          <label className="winter-control motion-control"><input type="checkbox" id="pause-christmas-motion" /> Pause effects</label>
          <nav aria-label="Christmas microsite">
            <details className="chapter-menu">
              <summary>Explore</summary>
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
            <p className="school-identity">Anita Methodist School</p>
            <h1 id="hero-heading">The Light Has Come</h1>
            <p>Heaven came near. Hope was born.</p>
            <cite>John 1:5</cite>
            <figure className="nativity-scene">
              <Image
                src="/nativity.webp"
                alt="Mary and Joseph beside the infant Jesus in a manger, with sheep outside the lantern-lit stable and the Star of Bethlehem overhead."
                width={1200}
                height={800}
                sizes="(max-width: 700px) 94vw, 880px"
                loading="eager"
                unoptimized
              />
            </figure>
            <a className="chapter-link" href="#good-news">
              Read the Good News <span aria-hidden="true">↓</span>
            </a>

          </div>
        </section>

        <ChristmasRibbon />

        <section id="good-news" className="chapter good-news" aria-labelledby="good-news-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <h2 id="good-news-heading">Good News</h2>
            <ol className="gospel-story">
              <li><figure className="story-art story-manger" aria-hidden="true" /><h3>The Manger</h3><p>Jesus was born. He came for us.</p></li>
              <li><figure className="story-art story-cross" aria-hidden="true" /><h3>The Cross</h3><p>He died for us.</p></li>
              <li><figure className="story-art story-tomb" aria-hidden="true" /><h3>The Empty Tomb</h3><p>He rose for us.</p></li>
            </ol>
            <p>Because He lives, we have hope.</p>
            <cite>John 3:16 · 1 Corinthians 15:3–4</cite>
          </div>
        </section>

        <section id="greetings" className="chapter chapter-light" aria-labelledby="greetings-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <div className="greeting-garland" aria-hidden="true"><i /><i /><i /></div>
            <h2 id="greetings-heading">Because He came, we celebrate.</h2>
            <p>Merry Christmas from our school family to yours.</p>
            <GreetingCard />
          </div>
        </section>

        <section id="moments" className="chapter chapter-light gallery" aria-labelledby="gallery-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <span id="moments-of-joy" className="legacy-anchor" aria-hidden="true" />
            <figure className="gallery-frames" aria-hidden="true"><span /><span /><span /></figure>
            <h2 id="gallery-heading">Moments of Joy</h2>
            <p>Celebrating His goodness together.</p>
          </div>
        </section>

        <section id="pass-the-light" className="chapter finale" aria-labelledby="finale-heading" tabIndex={-1}>
          <PassTheLight />
        </section>
      </main>

      <footer className="site-footer">
        <p className="school-identity"><strong>Anita Methodist School</strong><br />Lead Kindly Light</p>
        <a href="#home">Back to the beginning</a>
      </footer>
    </>
  );
}
