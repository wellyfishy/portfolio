import Link from "next/link";

type Node = {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines: string[];
  href?: string;
  hub?: boolean;
};

const nodes: Node[] = [
  { x: 0, y: 160, w: 280, h: 140, title: "ambrilindo.com", lines: ["Registration, live brackets", "and rankings"], href: "/products/ambrilindo-web" },
  { x: 0, y: 430, w: 280, h: 100, title: "Spectators", lines: ["Follow on their phones"] },
  { x: 460, y: 160, w: 280, h: 140, title: "Arena Desktop", lines: ["Venue laptop with the database,", "serves every screen"], href: "/products/ambrilindo", hub: true },
  { x: 460, y: 440, w: 280, h: 100, title: "Ambrilindo VR", lines: ["Replay laptop by the tatami"], href: "/products/ambrilindo-vr" },
  { x: 860, y: 36, w: 452, h: 88, title: "Scoreboard TV", lines: ["One per tatami"] },
  { x: 860, y: 140, w: 452, h: 88, title: "Operator console", lines: ["Controls the match"] },
  { x: 860, y: 244, w: 452, h: 88, title: "Jury tablets", lines: ["Judges enter their scores"] },
  { x: 860, y: 348, w: 452, h: 88, title: "Coach and review tablets", lines: ["Video review requests and decisions"] },
];

function MapNode({ n }: { n: Node }) {
  const body = (
    <>
      <rect x={n.x} y={n.y} width={n.w} height={n.h} rx={4} className={n.hub ? "map__box map__box--hub" : "map__box"} />
      <text x={n.x + 20} y={n.y + 40} className="map__title">
        {n.title}
      </text>
      {n.lines.map((line, i) => (
        <text key={line} x={n.x + 20} y={n.y + 70 + i * 24} className="map__line">
          {line}
        </text>
      ))}
    </>
  );

  if (!n.href) return <g>{body}</g>;
  return (
    <a href={n.href} tabIndex={-1} className="map__link">
      {body}
    </a>
  );
}

export default function SystemMap() {
  return (
    <section className="map-section" aria-labelledby="map-title">
      <div className="container">
        <div className="head-split">
          <h2 id="map-title">One laptop runs the whole venue</h2>
          <p className="lead">
            Arena Desktop serves every screen over the venue Wi-Fi, then syncs results to the web when it can.
          </p>
        </div>

        <figure className="map">
          <svg
            className="map__svg"
            viewBox="0 0 1312 570"
            role="img"
            aria-label="How the Ambrilindo projects connect: ambrilindo.com sends registered athletes to Arena Desktop and receives results back for spectators. At the venue, Arena Desktop serves the scoreboard TV, the operator console, the jury tablets and the coach and review tablets over Wi-Fi, and Ambrilindo VR replays the challenged moment for the review."
          >
            <defs>
              <marker id="map-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse">
                <path d="M0,0 L10,5 L0,10 z" className="map__arrow" />
              </marker>
            </defs>

            <text x={0} y={20} className="map__zone">Online</text>
            <text x={460} y={20} className="map__zone">At the venue, works offline</text>
            <line x1={370} y1={0} x2={370} y2={570} className="map__divider" />

            <line x1={280} y1={205} x2={456} y2={205} className="map__edge" markerEnd="url(#map-arrow)" />
            <text x={292} y={194} className="map__label">Athletes in</text>
            <line x1={460} y1={262} x2={284} y2={262} className="map__edge" markerEnd="url(#map-arrow)" />
            <text x={292} y={288} className="map__label">Results out</text>

            <line x1={140} y1={300} x2={140} y2={426} className="map__edge" markerEnd="url(#map-arrow)" />
            <text x={152} y={372} className="map__label">Live brackets</text>

            <line x1={740} y1={230} x2={800} y2={230} className="map__edge" />
            <text x={746} y={218} className="map__label">Wi-Fi</text>
            <line x1={800} y1={80} x2={800} y2={392} className="map__edge" />
            {[80, 184, 288, 392].map((y) => (
              <line key={y} x1={800} y1={y} x2={856} y2={y} className="map__edge" markerEnd="url(#map-arrow)" />
            ))}

            <polyline points="740,490 1086,490 1086,440" className="map__edge map__edge--open" markerEnd="url(#map-arrow)" />
            <text x={770} y={478} className="map__label">Replays the challenged moment</text>

            {nodes.map((n) => (
              <MapNode key={n.title} n={n} />
            ))}
          </svg>

          <ol className="map__legend">
            <li>
              <strong><Link href="/products/ambrilindo-web" className="text-link">ambrilindo.com</Link></strong> takes registrations and sends the athletes to the venue.
            </li>
            <li>
              <strong><Link href="/products/ambrilindo" className="text-link">Arena Desktop</Link></strong> holds the database and serves the scoreboard TV, operator console, jury tablets and the coach and review tablets over Wi-Fi.
            </li>
            <li>
              <strong><Link href="/products/ambrilindo-vr" className="text-link">Ambrilindo VR</Link></strong> replays the challenged moment for the video review.
            </li>
            <li>Results go back to ambrilindo.com, where spectators follow the brackets.</li>
          </ol>
        </figure>
      </div>
    </section>
  );
}
