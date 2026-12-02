import Link from "next/link";
import type { CSSProperties } from "react";
import SketchArt from "./sketch/SketchArt";
import { Doodle } from "./sketch/Doodle";
import { mapNodes, mapNodesTall, systemMap, systemMapTall, type MapNode } from "../lib/scenes";

type Vars = CSSProperties & Record<`--${string}`, number>;

/** where a node's text sits in its box, for the wide map and the tall one */
const wideText = { pad: 22, title: 42, line: 72, gap: 24 };
const tallText = { pad: 16, title: 32, line: 55, gap: 20 };

function NodeLabel({ n, step, at = wideText }: { n: MapNode; step: number; at?: typeof wideText }) {
  const body = (
    <g className="sk__note map__node" style={{ "--i": step } as Vars}>
      <text x={n.x + at.pad} y={n.y + at.title} className="map__title">
        {n.title}
      </text>
      {n.lines.map((line, i) => (
        <text key={line} x={n.x + at.pad} y={n.y + at.line + i * at.gap} className="map__line">
          {line}
        </text>
      ))}
    </g>
  );
  if (!n.href) return body;
  return (
    <a href={n.href} tabIndex={-1} className="map__link">
      {body}
    </a>
  );
}

/** labels for the arrows, placed to match systemMap() in lib/scenes */
const edgeLabels = [
  { x: 292, y: 190, text: "athletes in", step: 10 },
  { x: 292, y: 292, text: "results out", step: 11 },
  { x: 152, y: 372, text: "live brackets", step: 12 },
  { x: 770, y: 478, text: "video review", step: 15 },
];

const edgeLabelsTall = [
  { x: 300, y: 158, text: "live brackets", step: 2, anchor: "middle" },
  { x: 300, y: 178, text: "on their phones", step: 2, anchor: "middle" },
  { x: 76, y: 206, text: "athletes in", step: 3 },
  { x: 204, y: 238, text: "results out", step: 3 },
  { x: 222, y: 780, text: "video review", step: 11 },
];

const mapLabel =
  "How the Ambrilindo products connect: ambrilindo.com sends registered athletes to Arena Desktop and receives the results back for spectators. At the venue, Arena Desktop runs the tournament and feeds the scoreboards, the operator console, the jury tablets and the coach and review tablets, and Ambrilindo VR handles video review.";

/** Ambrilindo, drawn as one system: the web portal, the tournament app and video review. */
export default function SystemMap() {
  return (
    <section className="sec map-sec" aria-labelledby="map-title">
      <div className="container">
        <div className="sec__head">
          <div>
            <p className="eyebrow eyebrow-row">
              <Doodle kind="stopwatch" seed={421} />
              Magnum opus
            </p>
            <h2 id="map-title" className="reveal">
              My magnum opus, <em>the Ambrilindo combo</em>
            </h2>
          </div>
          <p className="lead reveal">
            Three products that work as one: a web portal for registration and live results, an app that runs the
            tournament, and video review for the referees.
          </p>
        </div>

        <figure className="map">
          <div className="map__art map__art--wide">
            <SketchArt sketch={systemMap()} label={mapLabel}>
              <text x={0} y={22} className="map__zone">Online</text>
              <text x={460} y={22} className="map__zone">At the venue</text>
              {mapNodes.map((n, i) => (
                <NodeLabel key={n.title} n={n} step={2 + i} />
              ))}
              {edgeLabels.map((l) => (
                <text key={l.text} x={l.x} y={l.y} className="sk__note sk__note--clay map__label" style={{ "--i": l.step } as Vars}>
                  {l.text}
                </text>
              ))}
            </SketchArt>
          </div>

          {/* phones get the same map stacked top to bottom */}
          <div className="map__art map__art--tall">
            <SketchArt sketch={systemMapTall()} label={mapLabel} className="map--tall">
              <text x={0} y={20} className="map__zone">Online</text>
              <text x={360} y={290} textAnchor="end" className="map__zone">At the venue</text>
              {mapNodesTall.map((n) => (
                <NodeLabel key={n.title} n={n} step={n.step ?? 0} at={tallText} />
              ))}
              {edgeLabelsTall.map((l) => (
                <text
                  key={l.text}
                  x={l.x}
                  y={l.y}
                  textAnchor={l.anchor as "middle" | undefined}
                  className="sk__note sk__note--clay map__label"
                  style={{ "--i": l.step } as Vars}
                >
                  {l.text}
                </text>
              ))}
            </SketchArt>
          </div>

          <ol className="map__legend">
            <li>
              <strong>
                <Link href="/products/ambrilindo-web" className="text-link">
                  ambrilindo.com
                </Link>
              </strong>{" "}
              handles registration and shows brackets and results as they happen.
            </li>
            <li>
              <strong>
                <Link href="/products/ambrilindo" className="text-link">
                  Arena Desktop
                </Link>
              </strong>{" "}
              runs the tournament itself: draws, schedules, scoring and medals, with a screen for everyone who needs
              one.
            </li>
            <li>
              <strong>
                <Link href="/products/ambrilindo-vr" className="text-link">
                  Ambrilindo VR
                </Link>
              </strong>{" "}
              gives the referees video review.
            </li>
            <li>Results flow back to the web for everyone following along.</li>
          </ol>
        </figure>
      </div>
    </section>
  );
}
