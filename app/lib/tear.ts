/** a small seeded random generator (mulberry32), so a page tears the same way on every render */
function random(seed: number) {
  let t = seed >>> 0 || 1;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * The ragged top edge of a torn page, as a CSS clip-path polygon.
 * x runs in percent so it stretches with the page; y stays in px so the tear keeps its depth.
 */
export function tearPolygon(seed: number, depth = 16, points = 80): string {
  const rand = random(seed);
  const pts: string[] = [];
  let y = depth * 0.5;
  for (let i = 0; i <= points; i++) {
    const x = (i / points) * 100;
    y = Math.min(depth, Math.max(1, y + (rand() - 0.5) * depth * 0.8));
    // now and then a fibre pulls out a little deeper
    const notch = rand() < 0.1 ? depth * 0.35 : 0;
    pts.push(`${x.toFixed(2)}% ${Math.min(depth, y + notch).toFixed(1)}px`);
  }
  return `polygon(${pts.join(", ")}, 100% 100%, 0% 100%)`;
}

/**
 * A bookmark tab cut from the same paper: clipped top corners, a lightly torn top edge and sides
 * that are not quite straight. Corners are in px so narrow and wide tabs tear alike.
 */
export function tabTear(seed: number, depth = 6, points = 16): string {
  const rand = random(seed);
  const n = (max: number, min = 0) => (min + rand() * (max - min)).toFixed(1);
  const pts: string[] = ["0px 100%"];
  for (const y of [76, 50, 26]) pts.push(`${n(2)}px ${y}%`);
  pts.push(`${n(3, 1.5)}px ${n(9, 6)}px`, `${n(10, 7)}px ${n(1.5)}px`);
  // the torn top runs between the corners: x = 10px + (100% - 20px) * f
  for (let i = 1; i < points; i++) {
    const f = i / points;
    pts.push(`calc(${(f * 100).toFixed(2)}% + ${(10 - 20 * f).toFixed(2)}px) ${n(depth)}px`);
  }
  pts.push(`calc(100% - ${n(10, 7)}px) ${n(1.5)}px`, `calc(100% - ${n(3, 1.5)}px) ${n(9, 6)}px`);
  for (const y of [26, 50, 76]) pts.push(`calc(100% - ${n(2)}px) ${y}%`);
  pts.push("100% 100%");
  return `polygon(${pts.join(", ")})`;
}

/**
 * The edge of a clipping cut out of a newspaper with scissors: a few long, nearly straight cuts on
 * each side, each a little off the line. Offsets are in px, so the cut looks the same at any size.
 */
export function cutPolygon(seed: number, depth = 7, cuts = 6): string {
  const rand = random(seed);
  const d = () => (rand() * depth).toFixed(1);
  // where the cuts meet along a side, in percent, spread out but not evenly
  const along = () => Array.from({ length: cuts }, (_, i) => (((i + 0.3 + rand() * 0.4) / cuts) * 100).toFixed(1));
  const pts: string[] = [`${d()}px ${d()}px`];
  for (const x of along()) pts.push(`${x}% ${d()}px`);
  pts.push(`calc(100% - ${d()}px) ${d()}px`);
  for (const y of along()) pts.push(`calc(100% - ${d()}px) ${y}%`);
  pts.push(`calc(100% - ${d()}px) calc(100% - ${d()}px)`);
  for (const x of along().reverse()) pts.push(`${x}% calc(100% - ${d()}px)`);
  pts.push(`${d()}px calc(100% - ${d()}px)`);
  for (const y of along().reverse()) pts.push(`${d()}px ${y}%`);
  return `polygon(${pts.join(", ")})`;
}
