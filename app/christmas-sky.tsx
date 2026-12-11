import type { CSSProperties } from "react";

const messages = [
  "Glory to God in the highest!",
  "Joy to the World!",
  "Peace on Earth!",
  "Come, Let Us Adore Him!",
  "Unto Us a Saviour Is Born!",
  "For unto you is born this day a Saviour · Luke 2:11",
];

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

export function ChristmasRibbon() {
  return (
    <aside className="christmas-ribbon" aria-label="Christmas messages">
      <div className="ribbon-track">
        <ul>{messages.map(message => <li key={message}>{message}</li>)}</ul>
        <ul aria-hidden="true">{messages.map(message => <li key={message}>{message}</li>)}</ul>
      </div>
    </aside>
  );
}
