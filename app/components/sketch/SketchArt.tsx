import { Fragment, type CSSProperties, type ReactNode } from "react";
import type { Idle, Sketch } from "../../lib/sketch";

type Mode = "load" | "scroll" | "static";

type Props = {
  sketch: Sketch;
  className?: string;
  /** load: draws once on page load. scroll: drawn by the scroll position. static: never draws in. */
  mode?: Mode;
  /** when set, the drawing is announced as an image with this description; otherwise it is decorative */
  label?: string;
  /** seconds between drawing steps, for mode="load" */
  pace?: number;
  preserveAspectRatio?: string;
  /** extra SVG content drawn on top, such as real text labels */
  children?: ReactNode;
};

type Vars = CSSProperties & Record<`--${string}`, string | number>;

function idleVars(idle: Idle): Vars {
  const style: Vars = {};
  if (idle.origin) style["--o"] = `${idle.origin[0]}px ${idle.origin[1]}px`;
  if (idle.delay !== undefined) style["--d"] = `${idle.delay}s`;
  if (idle.amp !== undefined) style["--a"] = idle.amp;
  if (idle.dur !== undefined) style["--t"] = `${idle.dur}s`;
  return style;
}

const listOf = (idle: Idle | Idle[] | undefined) => (Array.isArray(idle) ? idle : idle ? [idle] : []);

/** wraps a shape in the groups that carry its idle loops, outermost first; flow is drawn separately */
function withIdle(idle: Idle | Idle[] | undefined, key: string, node: ReactNode) {
  return listOf(idle)
    .filter((motion) => motion.kind !== "flow")
    .reduceRight<ReactNode>(
      (inner, motion) => (
        <g key={key} className={`sk__idle sk__idle--${motion.kind}`} style={idleVars(motion)}>
          {inner}
        </g>
      ),
      node,
    );
}

/**
 * Renders a server-generated rough.js sketch. All animation is CSS:
 * strokes use pathLength=1 so a dash offset of 1 hides them and 0 draws them.
 */
export default function SketchArt({ sketch, className, mode = "scroll", label, pace = 0.11, preserveAspectRatio, children }: Props) {
  const steps = Math.max(0, ...sketch.paths.map((p) => p.step), ...sketch.notes.map((n) => n.step)) + 1;
  const style: Vars = { "--n": steps, "--pace": `${pace}s` };
  const a11y = label ? { role: "img", "aria-label": label } : { "aria-hidden": true as const };

  return (
    <svg
      viewBox={sketch.viewBox}
      className={["sk", `sk--${mode}`, className].filter(Boolean).join(" ")}
      style={style}
      preserveAspectRatio={preserveAspectRatio}
      focusable="false"
      {...a11y}
    >
      {sketch.paths.map((p, i) => {
        const shape = withIdle(
          p.idle,
          `p${i}`,
          p.kind === "fill" ? (
            <path key={`p${i}`} d={p.d} className={`sk__wash sk__wash--${p.tone}`} style={{ "--i": p.step } as Vars} />
          ) : (
            <path
              key={`p${i}`}
              d={p.d}
              className={`sk__line sk__line--${p.tone}`}
              strokeWidth={p.width}
              pathLength={1}
              style={{ "--i": p.step } as Vars}
            />
          ),
        );
        const flow = listOf(p.idle).find((motion) => motion.kind === "flow");
        if (!flow || p.kind === "fill") return shape;
        // dots that run along the stroke once it is drawn
        return (
          <Fragment key={`p${i}`}>
            {shape}
            <path d={p.d} className="sk__flow" pathLength={1} style={{ "--i": p.step, ...idleVars(flow) } as Vars} />
          </Fragment>
        );
      })}
      {sketch.notes.map((n, i) =>
        withIdle(
          n.idle,
          `n${i}`,
          <text
            key={`n${i}`}
            x={n.x}
            y={n.y}
            fontSize={n.size ?? 26}
            textAnchor={n.anchor ?? "start"}
            transform={n.rotate ? `rotate(${n.rotate} ${n.x} ${n.y})` : undefined}
            className={`sk__note sk__note--${n.tone ?? "clay"}`}
            style={{ "--i": n.step } as Vars}
          >
            {n.text}
          </text>,
        ),
      )}
      {children}
    </svg>
  );
}
