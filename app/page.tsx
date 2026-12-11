import PassTheLight from "./pass-the-light";

const sections = [
  { id: "christmas", label: "Christmas" },
  { id: "good-news", label: "Good News" },
  { id: "greetings", label: "Greetings" },
  { id: "moments-of-joy", label: "Moments of Joy" },
  { id: "pass-the-light", label: "Pass the Light" },
];

export default function Home() {
  return (
    <>
      <a className="skip-link" href="#main-content">Skip to main content</a>
      <header className="site-header">
        <a className="school-name" href="#intro">Anita Methodist School</a>
        <nav aria-label="Christmas microsite">
          <ul className="section-nav">
            {sections.map(({ id, label }) => (
              <li key={id}><a href={`#${id}`}>{label}</a></li>
            ))}
          </ul>
        </nav>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section id="intro" className="chapter intro" aria-labelledby="intro-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <div className="star" aria-hidden="true">✦</div>
            <h2 id="intro-heading">A world waiting for hope.</h2>
            <a className="chapter-link" href="#christmas">Continue to the greeting</a>
          </div>
        </section>

        <section id="christmas" className="chapter hero" aria-labelledby="hero-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <div className="hero-illustration" aria-hidden="true"><span className="star">✦</span></div>
            <h1 id="hero-heading">The Light Has Come</h1>
            <p>Heaven came near. Hope was born.</p>
            <cite>John 1:5</cite>
            <a className="chapter-link" href="#good-news">Read the Good News</a>
          </div>
        </section>

        <section id="good-news" className="chapter good-news" aria-labelledby="good-news-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <h2 id="good-news-heading">Good News</h2>
            <ol className="gospel-story">
              <li><h3>The Manger</h3><p>He came for us.</p></li>
              <li><span className="story-cross" aria-hidden="true" /><h3>The Cross</h3><p>He died for us.</p></li>
              <li><h3>The Empty Tomb</h3><p>He rose for us.</p></li>
            </ol>
            <p>Because He lives, we have hope.</p>
            <cite>John 3:16 · 1 Corinthians 15:3–4</cite>
          </div>
        </section>

        <section id="greetings" className="chapter chapter-light" aria-labelledby="greetings-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <div className="greeting-garland" aria-hidden="true"><i /><i /><i /></div>
            <h2 id="greetings-heading">Christmas Greetings</h2>
            <p>Because He came, we celebrate.</p>
            <p>Merry Christmas from our school family to yours.</p>
          </div>
        </section>

        <section id="moments-of-joy" className="chapter chapter-light gallery" aria-labelledby="gallery-heading" tabIndex={-1}>
          <div className="chapter-inner">
            <div className="gallery-frames" aria-hidden="true"><span /><span /><span /></div>
            <h2 id="gallery-heading">Moments of Joy</h2>
            <p>Celebrating His goodness together.</p>
          </div>
        </section>

        <section id="pass-the-light" className="chapter finale" aria-labelledby="finale-heading" tabIndex={-1}>
          <PassTheLight />
        </section>
      </main>

      <footer className="site-footer">
        <p><strong>Anita Methodist School</strong><br />Lead Kindly Light</p>
        <a href="#intro">Back to the beginning</a>
      </footer>
    </>
  );
}
