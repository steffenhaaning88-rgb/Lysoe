/** Small shared helpers (ported from legacy/world.js). */
export const $ = <E extends Element = HTMLElement>(s: string) => document.querySelector(s) as unknown as E;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);

/** Deterministic hash → [0,1). Same numbers as v1, so the island looks identical. */
export function hash(x: number, y: number, s?: number): number {
  let h = (x * 374761393 + y * 668265263 + (s! | 0) * 1442695041) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  h ^= h >>> 16;
  return (h >>> 0) / 4294967296;
}

/** Smooth value noise. */
export function vnoise(x: number, y: number, sc: number, s: number): number {
  const fx = x / sc, fy = y / sc, ix = Math.floor(fx), iy = Math.floor(fy), tx = fx - ix, ty = fy - iy;
  const a = hash(ix, iy, s), b = hash(ix + 1, iy, s), c = hash(ix, iy + 1, s), d = hash(ix + 1, iy + 1, s);
  const sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
  return a + (b - a) * sx + (c - a) * sy + (a - b - c + d) * sx * sy;
}
