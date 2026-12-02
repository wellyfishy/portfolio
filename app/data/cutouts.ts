/** a newsprint cut-out for each project that has one; the rest get a pen doodle (projectDoodle) */
export const cutouts: Record<string, { src: string; width: number; height: number; tilt: number }> = {
  ambrilindo: { src: "/images/clippings/karate-cutout.webp", width: 586, height: 932, tilt: 4 },
  "ambrilindo-vr": { src: "/images/clippings/camera-cutout.webp", width: 792, height: 786, tilt: -6 },
  ajs: { src: "/images/clippings/ship-cutout.webp", width: 574, height: 568, tilt: 5 },
  magerpol: { src: "/images/clippings/laptop-cutout.webp", width: 657, height: 714, tilt: -4 },
  piggypoggo: { src: "/images/clippings/piglet-cutout.webp", width: 553, height: 693, tilt: 3 },
};
