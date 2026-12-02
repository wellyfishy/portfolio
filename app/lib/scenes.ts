import { sketch, type Idle, type Pen, type Sketch, type Tone } from "./sketch";

/* ---------- shared bits ---------- */

/** a tiny four-entry bracket, drawn inside the box (x, y, w, h) */
function bracket(p: Pen, x: number, y: number, w: number, h: number, step?: number) {
  const o = { tone: "soft" as const, strokeWidth: 1.1, roughness: 0.7, step };
  const c1 = x + w * 0.38;
  const c2 = x + w * 0.72;
  const r = [0.12, 0.34, 0.62, 0.86].map((f) => y + h * f);
  p.line(x, r[0], c1, r[0], o).line(x, r[1], c1, r[1], o).line(c1, r[0], c1, r[1], o);
  p.line(x, r[2], c1, r[2], o).line(x, r[3], c1, r[3], o).line(c1, r[2], c1, r[3], o);
  const m1 = (r[0] + r[1]) / 2;
  const m2 = (r[2] + r[3]) / 2;
  p.line(c1, m1, c2, m1, o).line(c1, m2, c2, m2, o).line(c2, m1, c2, m2, o);
  p.line(c2, (m1 + m2) / 2, x + w, (m1 + m2) / 2, o);
}

/** a wifi mark whose arcs pulse outward; phase offsets one mark from another */
function wifi(p: Pen, cx: number, cy: number, step?: number, phase = 0) {
  const o = { tone: "clay" as const, strokeWidth: 1.6, roughness: 0.6, step };
  [16, 30, 44].forEach((d, i) =>
    p.arc(cx, cy, d, d, -Math.PI * 0.85, -Math.PI * 0.15, { ...o, idle: { kind: "pulse", delay: i * 0.3 - phase, dur: 1.5 } }),
  );
}

/**
 * a karateka in a fighting stance, feet at (x, y), facing right (dir 1) or left (dir -1), k times
 * the base size. The whole figure bounces on its toes; one arm punches or the front leg kicks.
 */
function karateka(p: Pen, x: number, y: number, dir: 1 | -1, belt: Tone, strike: "punch" | "kick", delay: number, step: number, k = 1.45) {
  const at = (dx: number, dy: number): [number, number] => [x + dir * dx * k, y + dy * k];
  const bounce: Idle = { kind: "bob", amp: 8, dur: 0.42, delay };
  const o = { strokeWidth: 2.4, step, idle: bounce };
  const hip = at(-2, -30);
  const shoulder = at(1, -52);
  const head = at(3, -64);
  p.circle(head[0], head[1], 16 * k, o);
  p.line(shoulder[0], shoulder[1] - 3, hip[0], hip[1], o);
  p.line(...at(-10, -33), ...at(6, -30), { tone: belt, strokeWidth: 3.6, roughness: 0.6, step, idle: bounce });
  p.path([hip, at(-14, -14), at(-24, 0)], o);
  // the back arm stays chambered at the hip
  p.path([shoulder, at(-10, -40), at(-2, -36)], o);
  if (strike === "punch") {
    p.path([hip, at(12, -16), at(14, 0)], o);
    // the punching arm hangs down and forward, then snaps up level
    p.path([shoulder, at(10, -38), at(18, -28)], {
      ...o,
      idle: [bounce, { kind: "jab", origin: shoulder, amp: -62 * dir, dur: 1.9, delay: delay - 0.3 }],
    });
  } else {
    p.path([shoulder, at(14, -46), at(22, -54)], o);
    // the front leg swings up into a kick
    p.path([hip, at(10, -15), at(12, 0)], {
      ...o,
      idle: [bounce, { kind: "jab", origin: hip, amp: -78 * dir, dur: 2.6, delay: delay - 1.1 }],
    });
  }
}

/** rough.js drops dash patterns when it hands back paths, so dashed lines are drawn dash by dash */
function dashed(p: Pen, x1: number, y1: number, x2: number, y2: number, dash: number, gap: number, o: Parameters<Pen["line"]>[4] = {}) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const ux = (x2 - x1) / len;
  const uy = (y2 - y1) / len;
  for (let d = 0; d < len; d += dash + gap) {
    const e = Math.min(d + dash, len);
    p.line(x1 + ux * d, y1 + uy * d, x1 + ux * e, y1 + uy * e, { roughness: 0.5, ...o, disableMultiStroke: true });
  }
}

/** a curl of wind that blows through, one dash at a time */
function gust(p: Pen, points: [number, number][], delay: number, dur = 4.2) {
  p.curve(points, { tone: "soft", strokeWidth: 1.7, roughness: 0.7, disableMultiStroke: true, idle: { kind: "gust", delay, dur } });
}

/* ---------- hero: the venue ---------- */

export function heroArena(): Sketch {
  return sketch(2806, "0 0 680 600", (p) => {
    // washes first, under everything
    p.wash(
      [[78, 342], [180, 312], [350, 302], [520, 312], [624, 380], [606, 492], [430, 520], [210, 518], [66, 492], [46, 410], [78, 342]],
      "clay",
      0,
      { kind: "breathe", origin: [340, 412], amp: 3, dur: 3.4 },
    );
    p.wash([[28, 140], [120, 126], [226, 136], [240, 214], [222, 288], [110, 296], [20, 282], [12, 206], [28, 140]], "sage", 0, {
      kind: "breathe",
      origin: [126, 212],
      amp: 4,
      dur: 2.8,
      delay: -1,
    });

    // the tatami, in perspective
    const tatami = p.beat();
    p.poly([[176, 332], [504, 332], [600, 474], [80, 474]], { strokeWidth: 2.1, step: tatami });
    p.poly([[204, 346], [476, 346], [566, 460], [114, 460]], { strokeWidth: 1.3, step: tatami + 0 });
    const seams = p.beat();
    for (const f of [0.25, 0.5, 0.75]) {
      p.line(176 + 328 * f, 332, 80 + 520 * f, 474, { tone: "soft", strokeWidth: 0.9, roughness: 0.6, step: seams });
    }
    for (const f of [0.25, 0.5, 0.75]) {
      const y = 332 + 142 * f;
      const lx = 176 - 96 * f;
      const rx = 504 + 96 * f;
      p.line(lx, y, rx, y, { tone: "soft", strokeWidth: 0.9, roughness: 0.6, step: seams });
    }
    const marks = p.beat();
    p.line(226, 410, 266, 410, { tone: "clay", strokeWidth: 3, step: marks });
    p.line(420, 444, 464, 444, { tone: "ink", strokeWidth: 3, step: marks });

    // two karateka square off on their marks: red punches, blue kicks
    const fighters = p.beat();
    karateka(p, 246, 408, 1, "clay", "punch", 0, fighters);
    karateka(p, 442, 442, -1, "ink", "kick", -0.21, fighters);

    // scoreboard TV on its stand
    const tv = p.beat();
    p.rect(440, 44, 206, 124, { strokeWidth: 2.1, step: tv });
    p.line(543, 58, 543, 152, { tone: "soft", strokeWidth: 1.2, step: tv });
    p.rect(468, 136, 150, 12, { tone: "clay", fill: "#c6613f", fillStyle: "hachure", hachureGap: 4, fillWeight: 1, fillTone: "clay", strokeWidth: 1, step: tv + 0, idle: { kind: "blink", dur: 1.6 } });
    const stand = p.beat();
    p.line(502, 168, 488, 240, { step: stand }).line(586, 168, 600, 240, { step: stand });
    p.line(494, 212, 594, 212, { strokeWidth: 1.2, step: stand });
    p.line(468, 240, 508, 240, { step: stand }).line(580, 240, 618, 240, { step: stand });
    p.note(492, 106, "AKA", { size: 30, anchor: "middle", tone: "clay", step: stand, idle: { kind: "bob", amp: 3, dur: 0.6 } });
    p.note(594, 106, "AO", { size: 30, anchor: "middle", tone: "ink", step: stand, idle: { kind: "bob", amp: 3, dur: 0.6, delay: -0.3 } });
    // a point for red jumps off the board, timed with the punch
    p.note(420, 98, "+1", { size: 34, anchor: "end", tone: "clay", step: stand, idle: { kind: "pop", origin: [404, 88], dur: 1.9, delay: -0.75 } });

    // the venue laptop
    const laptop = p.beat();
    p.rect(44, 150, 160, 102, { strokeWidth: 2.1, step: laptop });
    p.rect(54, 160, 140, 82, { tone: "soft", strokeWidth: 1, roughness: 0.6, step: laptop });
    bracket(p, 66, 168, 112, 66, p.beat());
    const base = p.beat();
    p.poly([[30, 252], [218, 252], [238, 272], [10, 272]], { strokeWidth: 1.9, step: base });
    p.line(104, 262, 144, 262, { tone: "soft", strokeWidth: 1.1, step: base });
    wifi(p, 214, 150, p.beat(), 0);

    // replay camera on a tripod, panning to follow the fight
    const cam = p.beat();
    const pan = { kind: "sway" as const, origin: [327, 214] as [number, number], amp: 11, dur: 3.2 };
    p.rect(296, 174, 64, 40, { strokeWidth: 2, step: cam, idle: pan });
    p.rect(306, 162, 22, 12, { strokeWidth: 1.4, step: cam, idle: pan });
    p.circle(378, 194, 26, { strokeWidth: 1.8, step: cam, idle: pan });
    p.circle(378, 194, 10, { tone: "clay", strokeWidth: 1.6, step: cam, idle: [pan, { kind: "blink", dur: 1.1 }] });
    const tripod = p.beat();
    p.line(326, 214, 300, 306, { step: tripod }).line(328, 214, 330, 316, { step: tripod }).line(330, 214, 362, 306, { step: tripod });

    // jury tablets
    const tabs = p.beat();
    const tap = (delay: number) => ({ kind: "sway" as const, origin: [580, 560] as [number, number], amp: 4, dur: 1.3, delay });
    p.poly([[520, 512], [576, 506], [582, 574], [526, 580]], { strokeWidth: 1.8, step: tabs, idle: tap(0) });
    p.poly([[528, 520], [568, 516], [572, 564], [532, 568]], { tone: "soft", strokeWidth: 1, step: tabs, idle: tap(0) });
    p.poly([[596, 498], [648, 494], [652, 560], [600, 564]], { strokeWidth: 1.8, step: tabs, idle: tap(-0.65) });
    p.poly([[603, 506], [641, 503], [644, 551], [606, 554]], { tone: "soft", strokeWidth: 1, step: tabs, idle: tap(-0.65) });
    wifi(p, 646, 486, tabs, 0.7);

    // a paper plane takes off from the laptop and flies the length of the venue
    const plane = p.beat();
    const fly: Idle = { kind: "fly", origin: [34, 330], dur: 11, delay: 3 };
    p.poly([[12, 320], [58, 330], [18, 340]], { strokeWidth: 1.7, roughness: 0.8, step: plane, idle: fly });
    p.path([[18, 340], [30, 331], [58, 330]], { tone: "soft", strokeWidth: 1.2, roughness: 0.6, step: plane, idle: fly });
    p.poly([[24, 335], [32, 331], [27, 348]], { tone: "clay", strokeWidth: 1.4, roughness: 0.6, step: plane, idle: fly });
    p.line(-2, 324, 8, 325, { tone: "soft", strokeWidth: 1.2, step: plane, idle: fly }).line(-4, 334, 6, 334, { tone: "soft", strokeWidth: 1.2, step: plane, idle: fly });

    // wind blowing through
    gust(p, [[248, 58], [298, 46], [346, 58], [372, 44], [362, 28], [346, 38]], 0);
    gust(p, [[236, 92], [296, 84], [352, 92], [404, 80]], -1.5, 3.6);
    gust(p, [[604, 292], [640, 282], [668, 294], [660, 308], [646, 300]], -2.8);
    gust(p, [[226, 562], [286, 552], [336, 562], [384, 548], [400, 556]], -0.8, 4.8);

    // margin notes
    const drift = (dur: number, delay: number) => ({ kind: "bob" as const, amp: 5, dur, delay });
    const n1 = p.beat();
    p.note(16, 74, "where it all runs", { size: 27, rotate: -4, step: n1, idle: drift(2.4, 0) });
    p.arrow([[94, 88], [104, 112], [112, 142]], { tone: "clay", strokeWidth: 1.6, step: n1, idle: drift(2.4, 0) });
    const n2 = p.beat();
    p.note(452, 30, "a scoreboard per tatami", { size: 22, rotate: -2, step: n2, idle: drift(2.8, -1) });
    const n3 = p.beat();
    p.note(246, 122, "replay from every angle", { size: 21, rotate: -3, step: n3, idle: drift(2.2, -2) });
    p.arrow([[340, 130], [344, 144], [342, 158]], { tone: "clay", strokeWidth: 1.5, step: n3, idle: drift(2.2, -2) });
    const n4 = p.beat();
    p.note(92, 540, "the tatami", { size: 28, rotate: -3, step: n4, idle: drift(2.6, -0.5) });
    p.curve([[92, 552], [140, 548], [190, 555]], { tone: "clay", strokeWidth: 1.8, step: n4, idle: drift(2.6, -0.5) });
    p.note(508, 560, "jury tablets", { size: 22, rotate: -2, anchor: "end", step: n4, idle: drift(3, -3) });
  });
}

/* ---------- pen marks ---------- */

export function underlineMark(seed: number): Sketch {
  return sketch(seed, "0 0 300 30", (p) => {
    p.curve([[4, 19], [70, 13], [150, 18], [296, 11]], { tone: "clay", strokeWidth: 3.2, roughness: 1.4, step: 0 });
    p.curve([[30, 25], [130, 22], [274, 18]], { tone: "clay", strokeWidth: 1.8, roughness: 1.2, step: 1 });
  });
}

export function circleMark(seed: number, tone: "clay" | "ink" = "clay"): Sketch {
  return sketch(seed, "0 0 220 120", (p) => {
    p.curve(
      [[150, 14], [60, 12], [10, 52], [40, 102], [130, 110], [208, 74], [196, 26], [120, 8], [70, 18]],
      { tone, strokeWidth: 2.4, roughness: 1.1, disableMultiStroke: true, step: 0 },
    );
  });
}

export function swooshMark(seed: number): Sketch {
  return sketch(seed, "0 0 600 40", (p) => {
    p.curve([[6, 28], [160, 18], [330, 26], [594, 10]], { tone: "clay", strokeWidth: 3, roughness: 1.3, step: 0 });
  });
}

export function navMark(seed: number): Sketch {
  return sketch(seed, "0 0 100 14", (p) => {
    p.curve([[3, 9], [36, 5], [64, 9], [97, 5]], { tone: "clay", strokeWidth: 2.4, roughness: 1, disableMultiStroke: true, step: 0 });
  });
}

/** a long, slightly wandering pencil line, stretched to fit its box */
export function pencilLine(seed: number): Sketch {
  return sketch(seed, "0 0 20 1000", (p) => {
    p.curve([[10, 2], [7, 180], [13, 360], [8, 560], [12, 760], [9, 998]], {
      tone: "clay",
      strokeWidth: 2.2,
      roughness: 0.8,
      disableMultiStroke: true,
      step: 0,
    });
  });
}

/** a horizontal rule that looks drawn against a ruler, but not quite */
export function ruleLine(seed: number): Sketch {
  return sketch(seed, "0 0 1200 12", (p) => {
    p.line(2, 6, 1198, 7, { tone: "ink", strokeWidth: 1.4, roughness: 1.4, bowing: 3, step: 0 });
  });
}

/** a pencil frame drawn around a screenshot, with registration ticks at two corners */
export function frameMark(seed: number): Sketch {
  return sketch(seed, "0 0 1000 640", (p) => {
    p.rect(8, 10, 984, 620, { tone: "ink", strokeWidth: 1.5, roughness: 1.4, bowing: 2, step: 0 });
    const t = { tone: "clay" as const, strokeWidth: 1.8, roughness: 0.8, step: 1 };
    p.line(-18, 10, 30, 10, t).line(8, -16, 8, 36, t);
    p.line(970, 630, 1018, 630, t).line(992, 604, 992, 656, t);
  });
}

/** a section divider: a long ruled line with a small tatami square and a loop in the middle */
export function dividerMark(seed: number): Sketch {
  return sketch(seed, "0 0 1200 40", (p) => {
    p.line(4, 21, 540, 20, { tone: "soft", strokeWidth: 1.3, roughness: 1.3, bowing: 3, step: 0 });
    p.poly([[574, 8], [606, 10], [604, 34], [572, 32]], { tone: "clay", strokeWidth: 1.8, step: 1 });
    p.curve([[620, 22], [640, 8], [652, 26], [636, 32], [632, 18], [662, 20]], { tone: "ink", strokeWidth: 1.4, roughness: 0.8, step: 1 });
    p.line(664, 20, 1196, 21, { tone: "soft", strokeWidth: 1.3, roughness: 1.3, bowing: 3, step: 2 });
  });
}

export type MarginDoodle = "flags" | "belt" | "medal" | "stopwatch" | "trophy" | "loop";

/** small karate doodles for the margins */
export function marginDoodle(kind: MarginDoodle, seed: number): Sketch {
  return sketch(seed, "0 0 140 140", (p) => {
    const o = { strokeWidth: 1.8 };
    switch (kind) {
      case "flags": // the judges' red and blue flags
        p.line(40, 30, 52, 122, o).line(96, 30, 86, 122, o);
        p.poly([[40, 30], [8, 40], [44, 62]], {
          tone: "clay", fill: "#c6613f", fillStyle: "hachure", hachureGap: 4, fillTone: "clay", strokeWidth: 1.6,
          idle: { kind: "wave", origin: [42, 46], amp: 16, dur: 0.9 },
        });
        p.poly([[96, 30], [132, 38], [92, 60]], { tone: "ink", strokeWidth: 1.6, idle: { kind: "wave", origin: [94, 45], amp: 16, dur: 1, delay: -0.4 } });
        break;
      case "belt": // a tied obi
        p.rect(14, 54, 112, 22, o);
        p.poly([[58, 50], [82, 50], [84, 80], [56, 80]], o);
        p.path([[62, 80], [48, 124], [62, 126], [72, 82]], { ...o, idle: { kind: "sway", origin: [67, 80], amp: 14, dur: 1.4 } });
        p.path([[78, 80], [96, 122], [108, 116], [84, 80]], { ...o, idle: { kind: "sway", origin: [81, 80], amp: 14, dur: 1.6, delay: -0.6 } });
        p.line(16, 65, 54, 65, { tone: "clay", strokeWidth: 1.2 });
        break;
      case "medal": {
        const swing = { kind: "sway" as const, origin: [70, 12] as [number, number], amp: 13, dur: 1.8 };
        p.path([[46, 12], [64, 70]], { ...o, idle: swing }).path([[94, 12], [76, 70]], { ...o, idle: swing });
        p.path([[56, 12], [70, 54], [84, 12]], { tone: "clay", strokeWidth: 1.5, idle: swing });
        p.circle(70, 94, 52, { ...o, idle: swing }).circle(70, 94, 30, { tone: "clay", strokeWidth: 1.5, idle: swing });
        break;
      }
      case "stopwatch":
        p.circle(70, 80, 84, o);
        p.rect(62, 20, 16, 12, { strokeWidth: 1.6 });
        p.line(70, 80, 70, 52, { tone: "clay", strokeWidth: 2, idle: { kind: "tick", origin: [70, 80], dur: 6 } });
        p.line(70, 80, 90, 92, { strokeWidth: 1.6 });
        p.line(106, 38, 114, 30, { strokeWidth: 1.6 });
        break;
      case "trophy": {
        // lifted up and down in celebration, with a glint
        const lift: Idle = { kind: "bob", amp: 8, dur: 0.9 };
        p.path([[38, 22], [102, 22], [96, 64], [70, 80], [44, 64], [38, 22]], { ...o, idle: lift });
        p.curve([[38, 32], [18, 34], [24, 56], [44, 58]], { strokeWidth: 1.5, idle: lift });
        p.curve([[102, 32], [122, 34], [116, 56], [96, 58]], { strokeWidth: 1.5, idle: lift });
        p.line(70, 80, 70, 100, { ...o, idle: lift });
        p.rect(48, 100, 44, 18, { tone: "clay", strokeWidth: 1.6, idle: lift });
        const glint = (delay: number): Idle[] => [lift, { kind: "pulse", dur: 0.6, delay }];
        p.line(118, 10, 126, 2, { tone: "clay", strokeWidth: 1.6, idle: glint(0) });
        p.line(124, 18, 136, 16, { tone: "clay", strokeWidth: 1.6, idle: glint(-0.2) });
        p.line(110, 4, 110, -6, { tone: "clay", strokeWidth: 1.6, idle: glint(-0.4) });
        break;
      }
      case "loop": // an arrow that loops once before pointing down
        p.arrow([[20, 24], [70, 18], [96, 50], [62, 70], [52, 48], [84, 46], [104, 84], [96, 120]], {
          tone: "clay", strokeWidth: 1.8, idle: { kind: "bob", amp: 9, dur: 1.2 },
        });
        break;
    }
  });
}

/* ---------- the system map ---------- */

export interface MapNode {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines: string[];
  href?: string;
  hub?: boolean;
  /** drawing step, where the map sets it per node (the tall map draws top to bottom) */
  step?: number;
}

export const mapNodes: MapNode[] = [
  { x: 0, y: 160, w: 280, h: 140, title: "ambrilindo.com", lines: ["Registration, live brackets", "and rankings"], href: "/products/ambrilindo-web" },
  { x: 0, y: 430, w: 280, h: 100, title: "Spectators", lines: ["Follow on their phones"] },
  { x: 460, y: 160, w: 280, h: 140, title: "Arena Desktop", lines: ["Runs the tournament: draws,", "schedules, scoring, results"], href: "/products/ambrilindo", hub: true },
  { x: 460, y: 440, w: 280, h: 100, title: "Ambrilindo VR", lines: ["Video review for the referees"], href: "/products/ambrilindo-vr" },
  { x: 860, y: 36, w: 452, h: 88, title: "Scoreboard TV", lines: ["For the athletes and the crowd"] },
  { x: 860, y: 140, w: 452, h: 88, title: "Operator console", lines: ["Controls the match"] },
  { x: 860, y: 244, w: 452, h: 88, title: "Jury tablets", lines: ["Judges enter their scores"] },
  { x: 860, y: 348, w: 452, h: 88, title: "Coach and review tablets", lines: ["Video review requests and decisions"] },
];

/** the same map, stacked for phones: online on top, the venue below */
export const mapNodesTall: MapNode[] = [
  { x: 0, y: 34, w: 244, h: 96, title: "ambrilindo.com", lines: ["Registration, live", "brackets and rankings"], href: "/products/ambrilindo-web", step: 1 },
  { x: 0, y: 300, w: 360, h: 96, title: "Arena Desktop", lines: ["Runs the tournament: draws,", "schedules, scoring, results"], href: "/products/ambrilindo", hub: true, step: 5 },
  { x: 56, y: 432, w: 304, h: 70, title: "Scoreboard TV", lines: ["For the athletes and the crowd"], step: 7 },
  { x: 56, y: 516, w: 304, h: 70, title: "Operator console", lines: ["Controls the match"], step: 8 },
  { x: 56, y: 600, w: 304, h: 70, title: "Jury tablets", lines: ["Judges enter their scores"], step: 9 },
  { x: 56, y: 684, w: 304, h: 70, title: "Coach and review tablets", lines: ["Video review requests, decisions"], step: 10 },
  { x: 56, y: 790, w: 304, h: 76, title: "Ambrilindo VR", lines: ["Video review for the referees"], href: "/products/ambrilindo-vr", step: 12 },
];

const flow = (delay = 0, dur = 1.5): Idle => ({ kind: "flow", delay, dur });

/** a phone showing a live bracket, its live dot blinking */
function livePhone(p: Pen, x: number, y: number, w: number, h: number, step: number) {
  const hop: Idle = { kind: "bob", amp: 4, dur: 1.4 };
  p.rect(x, y, w, h, { strokeWidth: 1.8, step, idle: hop });
  p.rect(x + 6, y + 12, w - 12, h - 26, { tone: "soft", strokeWidth: 1, roughness: 0.6, step, idle: hop });
  p.line(x + w / 2 - 6, y + h - 7, x + w / 2 + 6, y + h - 7, { strokeWidth: 1.2, step, idle: hop });
  p.circle(x + 12, y + 20, 6, { tone: "clay", strokeWidth: 2.8, step, idle: [hop, { kind: "blink", dur: 1.2 }] });
  bracket(p, x + 10, y + 28, w - 20, h - 46, step);
}

/** a replay camera on its tripod, panning */
function camera(p: Pen, x: number, y: number, step: number) {
  const pan: Idle = { kind: "sway", origin: [x + 17, y + 22], amp: 12, dur: 2.8 };
  p.rect(x, y, 34, 22, { strokeWidth: 1.7, step, idle: pan });
  p.circle(x + 42, y + 11, 15, { strokeWidth: 1.6, step, idle: pan });
  p.circle(x + 42, y + 11, 5, { tone: "clay", strokeWidth: 1.6, step, idle: [pan, { kind: "blink", dur: 1.1 }] });
  p.line(x + 16, y + 22, x + 4, y + 66, { step }).line(x + 17, y + 22, x + 18, y + 70, { step }).line(x + 18, y + 22, x + 32, y + 66, { step });
}

export function systemMap(): Sketch {
  return sketch(1312, "0 0 1312 570", (p) => {
    // a wash under the hub, breathing
    p.wash([[440, 150], [600, 132], [764, 150], [776, 240], [756, 318], [600, 330], [446, 314], [430, 230], [440, 150]], "clay", 0, {
      kind: "breathe",
      origin: [603, 231],
      amp: 4,
      dur: 2.4,
    });

    dashed(p, 389, 4, 389, 566, 10, 9, { tone: "soft", strokeWidth: 1.3, step: 1 });

    let beat = 2;
    for (const n of mapNodes) {
      p.rect(n.x + 2, n.y + 2, n.w - 4, n.h - 4, { strokeWidth: n.hub ? 2.6 : 1.7, step: beat });
      beat += 1;
    }

    const edges = { tone: "clay" as const, strokeWidth: 2, roughness: 0.9 };
    p.arrow([[282, 205], [370, 200], [456, 205]], { ...edges, step: beat++, idle: flow(0) });
    p.arrow([[458, 262], [370, 268], [286, 262]], { ...edges, step: beat++, idle: flow(-0.7) });
    p.arrow([[140, 302], [146, 364], [140, 426]], { ...edges, step: beat++, idle: flow(-0.3) });
    p.line(742, 230, 800, 230, { ...edges, step: beat, idle: flow(-0.2, 0.9) });
    p.line(800, 80, 800, 392, { ...edges, step: beat++, idle: flow(-0.5, 2.2) });
    for (const [i, y] of [80, 184, 288, 392].entries()) p.arrow([[800, y], [828, y + 1], [856, y]], { ...edges, step: beat, idle: flow(-i * 0.35, 0.8) });
    beat++;
    p.arrow([[742, 490], [920, 494], [1086, 490], [1086, 440]], { ...edges, step: beat++, idle: flow(-1.1, 2.4) });

    // the spectators' phone, and the replay camera beside video review
    livePhone(p, 312, 436, 54, 92, beat++);
    camera(p, 398, 462, beat++);
  });
}

/** steps run top to bottom, so the page can draw each part as it comes up the screen (home.css) */
export function systemMapTall(): Sketch {
  return sketch(1360, "0 0 360 872", (p) => {
    p.wash([[-6, 296], [120, 286], [250, 292], [366, 300], [368, 360], [360, 404], [200, 410], [40, 406], [-8, 380], [-6, 296]], "clay", 5, {
      kind: "breathe",
      origin: [180, 348],
      amp: 3,
      dur: 2.4,
    });
    for (const n of mapNodesTall) {
      p.rect(n.x + 2, n.y + 2, n.w - 4, n.h - 4, { strokeWidth: n.hub ? 2.6 : 1.7, step: n.step });
    }

    const edges = { tone: "clay" as const, strokeWidth: 2, roughness: 0.9 };
    // online: the phone, and athletes in, results out
    p.arrow([[246, 84], [256, 82], [264, 84]], { ...edges, strokeWidth: 1.8, step: 2 });
    livePhone(p, 268, 30, 64, 104, 2);
    p.arrow([[64, 132], [56, 212], [64, 296]], { ...edges, step: 3, idle: flow(0) });
    p.arrow([[190, 296], [198, 214], [188, 132]], { ...edges, step: 3, idle: flow(-0.7) });
    dashed(p, 0, 263, 360, 263, 10, 9, { tone: "soft", strokeWidth: 1.3, step: 4 });

    // the venue: the hub feeds every screen down the spine
    p.line(28, 398, 28, 720, { ...edges, step: 6, idle: flow(-0.4, 2.2) });
    for (const [i, n] of mapNodesTall.slice(2, 6).entries()) {
      const y = n.y + n.h / 2;
      p.arrow([[28, y], [42, y + 1], [54, y]], { ...edges, step: n.step, idle: flow(-i * 0.3, 0.7) });
    }
    p.arrow([[208, 788], [214, 772], [208, 758]], { ...edges, step: 11, idle: flow(-0.2, 0.9) });
    camera(p, 0, 796, 12);
  });
}

/* ---------- small props around the page ---------- */

/** scissors snipping along a dashed cut line, for the newspaper clipping */
export function scissors(): Sketch {
  return sketch(4417, "0 0 260 90", (p) => {
    dashed(p, 124, 46, 256, 48, 8, 7, { tone: "ink", strokeWidth: 1.8, step: 0 });
    const pivot: [number, number] = [80, 46];
    const hop: Idle = { kind: "bob", amp: 3, dur: 0.5 };
    const top: Idle[] = [hop, { kind: "sway", origin: pivot, amp: 9, dur: 0.25 }];
    const bottom: Idle[] = [hop, { kind: "sway", origin: pivot, amp: -9, dur: 0.25 }];
    // as in real scissors, each blade is one piece with the opposite handle
    p.poly([[80, 46], [120, 38], [84, 40]], { strokeWidth: 1.9, roughness: 0.7, step: 1, idle: top });
    p.line(80, 46, 56, 58, { strokeWidth: 2, step: 1, idle: top });
    p.ellipse(36, 66, 40, 26, { tone: "clay", strokeWidth: 2.2, step: 1, idle: top });
    p.poly([[80, 46], [120, 54], [84, 52]], { strokeWidth: 1.9, roughness: 0.7, step: 1, idle: bottom });
    p.line(80, 46, 56, 34, { strokeWidth: 2, step: 1, idle: bottom });
    p.ellipse(36, 26, 40, 26, { tone: "clay", strokeWidth: 2.2, step: 1, idle: bottom });
    p.circle(80, 46, 6, { strokeWidth: 1.6, step: 1, idle: hop });
  });
}

/** the pencil that draws the line down the side of the last page; its tip is at the bottom centre */
export function pencilNib(): Sketch {
  return sketch(5150, "0 0 40 130", (p) => {
    p.rect(12, 4, 16, 16, { tone: "clay", strokeWidth: 1.6, step: 0 });
    p.line(12, 24, 28, 24, { strokeWidth: 1.2, step: 0 }).line(12, 28, 28, 28, { strokeWidth: 1.2, step: 0 });
    p.rect(12, 20, 16, 74, { strokeWidth: 1.8, step: 0 });
    p.line(20, 30, 20, 90, { tone: "soft", strokeWidth: 1, step: 0 });
    p.poly([[12, 94], [28, 94], [20, 126]], { strokeWidth: 1.7, step: 0 });
    p.poly([[17, 114], [23, 114], [20, 126]], { tone: "ink", fill: "#2a2420", fillStyle: "hachure", hachureGap: 1.6, fillTone: "ink", strokeWidth: 1, step: 0 });
  });
}

/* ---------- the projects pages ---------- */

/** a sticky note pinned at (x, y), w wide, swinging from its pin */
function sticky(p: Pen, x: number, y: number, w: number, text: string, tone: "clay" | "sage", step: number, swing: Idle) {
  p.wash([[x, y + 4], [x + w * 0.5, y], [x + w, y + 3], [x + w + 2, y + w * 0.55], [x + w - 1, y + w], [x + w * 0.4, y + w + 3], [x - 2, y + w - 1], [x, y + 4]], tone, step, swing);
  p.poly([[x, y + 4], [x + w, y + 2], [x + w + 1, y + w], [x - 1, y + w + 1]], { strokeWidth: 1.5, roughness: 0.9, step, idle: swing });
  p.circle(x + w / 2, y + 7, 7, { tone: "clay", strokeWidth: 1.8, fill: "#c6613f", fillStyle: "solid", step, idle: swing });
  p.note(x + w / 2, y + w * 0.66, text, { size: 23, anchor: "middle", tone: tone === "clay" ? "clay" : "ink", rotate: -4, step, idle: swing });
}

/** the header of /products: a desk with a lamp, the laptop, a steaming mug and notes pinned above */
export function workbench(): Sketch {
  return sketch(6301, "0 0 620 470", (p) => {
    // the lamp's pool of light, breathing
    p.wash([[144, 234], [190, 196], [300, 290], [352, 356], [200, 366], [72, 362], [144, 234]], "clay", 0, {
      kind: "breathe", origin: [166, 214], amp: 3, dur: 2.8,
    });

    // the desk
    const desk = p.beat();
    p.line(8, 364, 612, 360, { strokeWidth: 2.2, step: desk });
    p.line(20, 378, 600, 375, { tone: "soft", strokeWidth: 1.3, step: desk });
    p.line(40, 378, 34, 456, { strokeWidth: 1.8, step: desk }).line(580, 375, 588, 456, { strokeWidth: 1.8, step: desk });

    // a desk lamp that nods over the laptop
    const lamp = p.beat();
    const nod: Idle = { kind: "sway", origin: [62, 252], amp: 5, dur: 2.6 };
    p.ellipse(84, 362, 70, 14, { strokeWidth: 1.9, step: lamp });
    p.line(84, 356, 62, 252, { strokeWidth: 2.2, step: lamp });
    p.circle(62, 252, 9, { tone: "clay", strokeWidth: 1.8, step: lamp });
    p.line(62, 252, 134, 176, { strokeWidth: 2.2, step: lamp, idle: nod });
    // a cone of a shade, its open end and bulb facing the laptop
    p.poly([[140, 170], [190, 195], [143, 234], [127, 181]], { strokeWidth: 2, step: lamp, idle: nod });
    p.arc(166, 214, 26, 26, -Math.PI * 0.22, Math.PI * 0.78, { tone: "clay", strokeWidth: 2.4, step: lamp, idle: [nod, { kind: "pulse", dur: 1.4 }] });

    // the laptop, a line of code being typed
    const laptop = p.beat();
    p.rect(206, 206, 208, 134, { strokeWidth: 2.2, step: laptop });
    p.rect(218, 218, 184, 110, { tone: "soft", strokeWidth: 1, roughness: 0.6, step: laptop });
    p.poly([[186, 340], [434, 340], [462, 364], [158, 364]], { strokeWidth: 2, step: laptop });
    p.line(282, 352, 338, 352, { tone: "soft", strokeWidth: 1.2, step: laptop });
    const code = p.beat();
    p.note(232, 252, "</>", { size: 30, tone: "clay", step: code });
    const ink = { tone: "soft" as const, strokeWidth: 1.4, roughness: 0.5, step: code };
    p.line(232, 272, 330, 272, ink).line(248, 288, 368, 288, ink).line(248, 304, 312, 304, ink);
    p.line(232, 320, 280, 320, ink);
    p.line(288, 312, 288, 326, { tone: "clay", strokeWidth: 2.2, step: code, idle: { kind: "blink", dur: 1.1 } });

    // a mug, still steaming
    const mug = p.beat();
    p.path([[472, 292], [476, 356], [524, 356], [528, 292]], { strokeWidth: 2, step: mug });
    p.ellipse(500, 292, 56, 12, { strokeWidth: 1.7, step: mug });
    p.arc(530, 322, 30, 34, -Math.PI / 2, Math.PI / 2, { strokeWidth: 1.8, step: mug });
    p.line(480, 322, 520, 322, { tone: "clay", strokeWidth: 2.4, step: mug });
    const steam = (x: number, delay: number) =>
      p.curve([[x, 280], [x - 10, 260], [x + 6, 240], [x - 8, 218], [x + 4, 196]], {
        tone: "soft", strokeWidth: 1.8, roughness: 0.6, disableMultiStroke: true, idle: { kind: "gust", delay, dur: 2.6 },
      });
    steam(490, 0);
    steam(510, -1.3);

    // a pot of pencils, rattling
    const pot = p.beat();
    p.rect(552, 300, 40, 58, { strokeWidth: 1.9, step: pot });
    const rattle = (delay: number): Idle => ({ kind: "sway", origin: [572, 340], amp: 6, dur: 0.9, delay });
    p.line(560, 300, 548, 250, { strokeWidth: 1.8, step: pot, idle: rattle(0) });
    p.line(574, 300, 578, 240, { tone: "clay", strokeWidth: 2.2, step: pot, idle: rattle(-0.3) });
    p.line(586, 300, 604, 258, { strokeWidth: 1.8, step: pot, idle: rattle(-0.6) });

    // notes pinned to the wall
    sticky(p, 246, 42, 84, "ship it!", "clay", p.beat(), { kind: "sway", origin: [288, 49], amp: 6, dur: 2.2 });
    sticky(p, 356, 22, 78, "v2?", "sage", p.beat(), { kind: "sway", origin: [395, 29], amp: 7, dur: 1.9, delay: -0.8 });
    sticky(p, 462, 58, 82, "osu!", "clay", p.beat(), { kind: "sway", origin: [503, 65], amp: 5, dur: 2.5, delay: -1.6 });

    // a margin note
    const n1 = p.beat();
    const drift: Idle = { kind: "bob", amp: 5, dur: 2.4 };
    p.note(18, 66, "where it all gets built", { size: 27, rotate: -5, step: n1, idle: drift });
    p.arrow([[150, 84], [196, 120], [222, 196]], { tone: "clay", strokeWidth: 1.6, step: n1, idle: drift });
  });
}

/** the arrow that leads from one project down to the next, across the page */
export function trailMark(seed: number, toRight: boolean): Sketch {
  return sketch(seed, "0 0 1000 150", (p) => {
    const pts: [number, number][] = [[250, 4], [276, 64], [380, 108], [500, 104], [546, 66], [512, 42], [482, 72], [548, 116], [690, 128], [760, 144]];
    const route = toRight ? pts : pts.map(([x, y]) => [1000 - x, y] as [number, number]);
    p.arrow(route, { tone: "clay", strokeWidth: 2.2, roughness: 0.9, step: 0 });
  });
}

/** a short arrow pointing left, for the way back */
export function backArrow(seed: number): Sketch {
  return sketch(seed, "0 0 60 24", (p) => {
    p.arrow([[56, 14], [30, 10], [4, 12]], { tone: "clay", strokeWidth: 2.2, roughness: 0.7, step: 0 });
  });
}

/** a quick pen loop around a chosen print: a rounded box that overshoots where it closes */
export function selectMark(seed: number): Sketch {
  return sketch(seed, "0 0 220 160", (p) => {
    p.curve([[168, 7], [60, 5], [12, 28], [8, 120], [52, 154], [168, 152], [213, 118], [212, 34], [176, 6], [118, 13]], {
      tone: "clay", strokeWidth: 2.6, roughness: 0.9, disableMultiStroke: true, step: 0,
    });
  });
}

/** the long arrow that points on to the next project */
export function nextArrow(seed: number): Sketch {
  return sketch(seed, "0 0 320 130", (p) => {
    p.arrow([[8, 104], [70, 118], [150, 88], [176, 52], [150, 40], [136, 70], [204, 96], [268, 74], [312, 46]], {
      tone: "clay", strokeWidth: 2.6, roughness: 0.9, step: 0,
    });
  });
}

/* ---------- project doodles ---------- */

export function projectDoodle(slug: string): Sketch {
  const seed = [...slug].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 100000, 7) + 11;
  return sketch(seed, "0 0 120 120", (p) => {
    const o = { strokeWidth: 1.8 };
    switch (slug) {
      case "ambrilindo":
        p.rect(18, 22, 84, 50, o);
        p.line(60, 28, 60, 66, { tone: "soft", strokeWidth: 1 });
        p.line(30, 72, 24, 100, o).line(90, 72, 96, 100, o).line(26, 88, 94, 88, { strokeWidth: 1.2 });
        p.circle(40, 46, 10, { tone: "clay", strokeWidth: 1.6 });
        break;
      case "ambrilindo-vr":
        p.rect(24, 30, 50, 32, o);
        p.circle(86, 46, 22, o).circle(86, 46, 8, { tone: "clay", strokeWidth: 1.6 });
        p.line(48, 62, 30, 104, o).line(50, 62, 52, 108, o).line(52, 62, 72, 104, o);
        break;
      case "ambrilindo-web":
        p.rect(14, 22, 92, 72, o);
        p.line(14, 36, 106, 36, { strokeWidth: 1.2 });
        p.circle(22, 29, 4, { tone: "clay", strokeWidth: 1.2, idle: { kind: "blink", dur: 1.2 } }).circle(31, 29, 4, { strokeWidth: 1.2 });
        bracket(p, 26, 44, 70, 42);
        break;
      case "ajs":
      {
        const float = { kind: "sway" as const, origin: [60, 86] as [number, number], amp: 8, dur: 1.8 };
        p.path([[16, 62], [104, 62], [90, 86], [28, 86], [16, 62]], { ...o, idle: float });
        p.rect(44, 40, 34, 22, { strokeWidth: 1.6, idle: float });
        p.line(60, 40, 60, 22, { ...o, idle: float }).poly([[60, 22], [80, 30], [60, 34]], { tone: "clay", strokeWidth: 1.4, idle: float });
      }
        p.curve([[10, 98], [30, 92], [50, 100], [70, 92], [90, 100], [110, 94]], { tone: "clay", strokeWidth: 1.5 });
        break;
      case "magerpol":
        p.rect(18, 40, 84, 58, o);
        p.path([[44, 40], [46, 26], [74, 26], [76, 40]], o);
        p.line(18, 62, 102, 62, { strokeWidth: 1.2 });
        p.rect(54, 56, 12, 12, { tone: "clay", strokeWidth: 1.5 });
        break;
      case "campusconnect":
        p.poly([[60, 22], [108, 44], [60, 66], [12, 44]], o);
        p.path([[32, 54], [32, 80], [60, 92], [88, 80], [88, 54]], o);
        {
          const tassel = { kind: "sway" as const, origin: [104, 46] as [number, number], amp: 18, dur: 1.3 };
          p.line(104, 46, 104, 80, { tone: "clay", strokeWidth: 1.6, idle: tassel }).circle(104, 84, 7, { tone: "clay", strokeWidth: 1.4, idle: tassel });
        }
        break;
      case "piggypoggo":
        p.ellipse(56, 66, 70, 48, o);
        p.circle(92, 56, 32, o);
        p.ellipse(104, 60, 12, 10, { tone: "clay", strokeWidth: 1.4 });
        p.poly([[82, 42], [86, 30], [94, 42]], { strokeWidth: 1.4 });
        p.line(34, 86, 32, 102, o).line(48, 89, 47, 104, o).line(64, 89, 65, 104, o).line(78, 86, 80, 100, o);
        p.curve([[22, 60], [14, 54], [18, 48], [12, 44]], { strokeWidth: 1.4, idle: { kind: "sway", origin: [22, 60], amp: 26, dur: 0.5 } });
        break;
      default:
        p.rect(20, 20, 80, 80, o);
    }
  });
}
