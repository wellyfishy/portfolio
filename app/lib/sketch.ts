import rough from "roughjs";
import type { Options } from "roughjs/bin/core";

/**
 * Hand-drawn shapes, generated at build/render time on the server.
 *
 * rough.js falls back to Math.random() when a shape's seed is 0, so every shape
 * here gets a fixed, non-zero seed derived from the scene seed and its position
 * in the scene. Same input, same drawing, on every render.
 */

export type Tone = "ink" | "clay" | "soft" | "paper" | "sage";

/**
 * A small looping motion for a finished drawing, so it never sits fully still.
 * Rendered as a <g> around the shape; the CSS lives in app/sketch.css.
 *   sway, wave, bob, tick, breathe: the shape moves about its origin
 *   pulse, blink, pop: it fades (pop also jumps up and grows)
 *   jab: rests, then snaps out by amp degrees and back, like a punch or a kick
 *   fly: the hero's paper plane route
 *   gust: the stroke itself travels along its path, like a gust of wind
 *   flow: dots run along the stroke, like data along an arrow (drawn as an extra path on top)
 * A list nests the motions, outermost first.
 */
export interface Idle {
  kind: "sway" | "wave" | "pulse" | "blink" | "bob" | "tick" | "jab" | "fly" | "gust" | "pop" | "breathe" | "flow";
  /** pivot, in viewBox units */
  origin?: [number, number];
  /** seconds before the loop starts; negative starts it part way through */
  delay?: number;
  /** degrees for sway and wave, viewBox units for bob */
  amp?: number;
  /** seconds per cycle */
  dur?: number;
}

export interface SketchPath {
  d: string;
  /** stroke = drawn with the pen; fill = a wash laid down under the lines */
  kind: "stroke" | "fill";
  tone: Tone;
  width: number;
  /** order in which the path is drawn, used for staggering */
  step: number;
  idle?: Idle | Idle[];
}

export interface SketchNote {
  x: number;
  y: number;
  text: string;
  rotate?: number;
  size?: number;
  anchor?: "start" | "middle" | "end";
  tone?: Tone;
  step: number;
  idle?: Idle | Idle[];
}

export interface Sketch {
  viewBox: string;
  paths: SketchPath[];
  notes: SketchNote[];
}

type ShapeOpts = Options & { tone?: Tone; fillTone?: Tone; step?: number; idle?: Idle | Idle[] };

const generator = rough.generator();
const MAX_SEED = 2147483646;

export class Pen {
  private count = 0;
  private stepCursor = 0;
  readonly paths: SketchPath[] = [];
  readonly notes: SketchNote[] = [];

  constructor(private readonly seed: number) {
    if (!Number.isInteger(seed) || seed <= 0) throw new Error("Pen needs a positive integer seed");
  }

  private nextSeed() {
    this.count += 1;
    return ((this.seed * 1009 + this.count * 7919) % MAX_SEED) + 1;
  }

  private options(o: ShapeOpts = {}): Options {
    const { tone: _tone, fillTone: _fillTone, step: _step, idle: _idle, ...rest } = o;
    return {
      roughness: 1.15,
      bowing: 1.1,
      strokeWidth: 1.7,
      preserveVertices: false,
      ...rest,
      seed: this.nextSeed(),
    };
  }

  private push(drawable: ReturnType<typeof generator.line>, o: ShapeOpts) {
    const step = o.step ?? this.stepCursor++;
    const fillColour = drawable.options.fill;
    for (const info of generator.toPaths(drawable)) {
      const solidFill = info.fill && info.fill !== "none" && (!info.stroke || info.stroke === "none");
      // hachure fills come back as strokes in the fill colour
      const hatch = !solidFill && fillColour && info.stroke === fillColour;
      if (!solidFill && (!info.stroke || info.stroke === "none")) continue;
      this.paths.push({
        d: info.d,
        kind: solidFill ? "fill" : "stroke",
        tone: solidFill || hatch ? o.fillTone ?? "clay" : o.tone ?? "ink",
        width: info.strokeWidth || 1.7,
        step,
        idle: o.idle,
      });
    }
    return this;
  }

  /** advance the drawing order without drawing (groups shapes into one beat) */
  beat() {
    return this.stepCursor++;
  }

  line(x1: number, y1: number, x2: number, y2: number, o: ShapeOpts = {}) {
    return this.push(generator.line(x1, y1, x2, y2, this.options(o)), o);
  }
  rect(x: number, y: number, w: number, h: number, o: ShapeOpts = {}) {
    return this.push(generator.rectangle(x, y, w, h, this.options(o)), o);
  }
  ellipse(cx: number, cy: number, w: number, h: number, o: ShapeOpts = {}) {
    return this.push(generator.ellipse(cx, cy, w, h, this.options(o)), o);
  }
  circle(cx: number, cy: number, d: number, o: ShapeOpts = {}) {
    return this.push(generator.circle(cx, cy, d, this.options(o)), o);
  }
  poly(points: [number, number][], o: ShapeOpts = {}) {
    return this.push(generator.polygon(points, this.options(o)), o);
  }
  path(points: [number, number][], o: ShapeOpts = {}) {
    return this.push(generator.linearPath(points, this.options(o)), o);
  }
  curve(points: [number, number][], o: ShapeOpts = {}) {
    return this.push(generator.curve(points, this.options(o)), o);
  }
  arc(cx: number, cy: number, w: number, h: number, start: number, stop: number, o: ShapeOpts = {}) {
    return this.push(generator.arc(cx, cy, w, h, start, stop, false, this.options(o)), o);
  }
  svgPath(d: string, o: ShapeOpts = {}) {
    return this.push(generator.path(d, this.options(o)), o);
  }
  /** a soft clay wash laid under the line work */
  wash(points: [number, number][], tone: Tone = "clay", step?: number, idle?: Idle | Idle[]) {
    return this.push(
      generator.curve(points, this.options({ fill: "#000", fillStyle: "solid", stroke: "none", roughness: 1.6 })),
      { fillTone: tone, step: step ?? 0, idle },
    );
  }
  /** an arrow along a curve, with a two-stroke head at the last point */
  arrow(points: [number, number][], o: ShapeOpts = {}) {
    const step = o.step ?? this.stepCursor++;
    this.curve(points, { ...o, step });
    const [x2, y2] = points[points.length - 1];
    const [x1, y1] = points[points.length - 2];
    const angle = Math.atan2(y2 - y1, x2 - x1);
    const len = o.strokeWidth && o.strokeWidth > 2 ? 14 : 11;
    for (const side of [-1, 1]) {
      const a = angle + Math.PI - side * 0.5;
      // dots flow along the shaft only, not the head
      const idle = !o.idle || Array.isArray(o.idle) || o.idle.kind !== "flow" ? o.idle : undefined;
      this.line(x2, y2, x2 + Math.cos(a) * len, y2 + Math.sin(a) * len, { ...o, step, roughness: 0.8, idle });
    }
    return this;
  }
  note(x: number, y: number, text: string, o: Omit<SketchNote, "x" | "y" | "text" | "step"> & { step?: number } = {}) {
    this.notes.push({ x, y, text, ...o, step: o.step ?? this.stepCursor++ });
    return this;
  }
}

export function sketch(seed: number, viewBox: string, draw: (pen: Pen) => void): Sketch {
  const pen = new Pen(seed);
  draw(pen);
  return { viewBox, paths: pen.paths, notes: pen.notes };
}
