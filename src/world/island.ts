/**
 * Lysø – the island: terrain, regions and fixed places.
 * Ported 1:1 from legacy/world.js; the generated map is identical to v1.
 */
import { $, clamp, hash, vnoise } from '../util.ts';
export { $, clamp, hash, vnoise };

export const W = 72, H = 56;
export const I = (x: number, y: number) => y * W + x;
export const inMap = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H;

/** Terrain types. Numbers are stored in saves and the GPU map texture – never renumber. */
export const T = { SEA: 0, SAND: 1, GRASS: 2, LAVA: 3, RIVER: 4, TIDAL: 5, CRATER: 6, BASALT: 7, SNOW: 8, ICE: 9, LAKE: 10, CLIFF: 11, FOREST: 12 } as const;
export const WATER = new Set<number>([T.SEA, T.RIVER, T.LAKE]);

export const ter = new Uint8Array(W * H);
export const depth = new Float32Array(W * H);
export const elev = new Float32Array(W * H);
export const reg = new Uint8Array(W * H);

export const GL = { x: 27, y: 10 }, VO = { x: 56, y: 12 }, LK = { x: 18.5, y: 13.5 };
export const riverX = (y: number) => 33.5 + (y - 12) * 0.33 + Math.sin(y * 0.4) * 1.3;
export const isEast = (x: number, y: number) => y >= 11 && x > Math.floor(riverX(y)) + 1;

/** Regions: 1 beach, 2 forest valley, 3 lava field, 4 glacier, 5 west coast/sea. */
export function regionOf(x: number, y: number): number {
  if (Math.hypot(x + 0.5 - GL.x, y + 0.5 - GL.y) < 13) return 4;
  if (x < 14 && y >= 29) return 5;
  if (y >= 31 + Math.round((vnoise(x, 0, 3, 12) - 0.5) * 5)) return 1;
  if (isEast(x, y)) return 3;
  return 2;
}

export function generateIsland(): void {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = I(x, y), nx = (x + 0.5 - 36) / 32, ny = (y + 0.5 - 29) / 24.5;
    const d = nx * nx + ny * ny + (vnoise(x, y, 5, 1) - 0.5) * 0.26 + (vnoise(x, y, 2, 9) - 0.5) * 0.06;
    const rg = Math.hypot(x + 0.5 - GL.x, y + 0.5 - GL.y), rv = Math.hypot(x + 0.5 - VO.x, y + 0.5 - VO.y);
    reg[i] = regionOf(x, y);
    let t: number;
    if (d > 1) { t = T.SEA; if (d < 1.24 && y >= 38 && x >= 16 && x <= 40) { t = T.TIDAL; depth[i] = (d - 1) / 0.24; } }
    else if (d > 0.84) t = (y < 20 && rg > 9) || (x < 8 && y < 30) ? T.CLIFF : T.SAND;
    else t = reg[i] === 2 ? T.FOREST : T.GRASS;
    // the volcano
    if (rv < 11.5 && d < 1.08 && reg[i] === 3) { t = T.BASALT; if (vnoise(x, y, 3, 4) > 0.68) t = T.GRASS; }
    if (rv < 5.2 && d < 1.12) t = rv < 1.9 ? T.CRATER : T.LAVA;
    // the glacier
    if (rg < 10.5 && d < 1.02) { t = T.SNOW; if (rg < 5.2) t = T.ICE; }
    if (Math.hypot(x + 0.5 - LK.x, (y + 0.5 - LK.y) * 1.25) < 3 && d < 1) t = T.LAKE;
    // the stream from the glacier to the sea
    if (y >= 12 && d <= 1.03 && t !== T.ICE && t !== T.LAVA && t !== T.CRATER) {
      const sx = Math.floor(riverX(y)); if (x === sx || x === sx + 1) t = T.RIVER;
    }
    ter[i] = t;
    elev[i] = d > 1 ? 0 : (1 - d) * 1.4 + 3.2 * Math.exp(-(rg * rg) / 70) + 3 * Math.exp(-(rv * rv) / 30) + (t === T.CLIFF ? 0.8 : 0);
  }
}

/* fixed places (chapter 1) */
export const CAMP = { x: 30, y: 42 };
export const BY = 44, BX = Math.floor(riverX(44));
export const POS: Record<string, { x: number; y: number } | null> = {
  tent: { x: 28, y: 40 }, saw: { x: 32, y: 40 }, sign: { x: BX - 1, y: 43 }, fire0: null,
  Ingrid: { x: 26.5, y: 42.5 }, Malik: { x: 34.5, y: 42.5 }, Sora: { x: 30.5, y: 46.5 }, goats: { x: 50.5, y: 44.5 },
};

export function clearArea(cx: number, cy: number, r: number, to?: number): void {
  for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
    if (!inMap(x, y)) continue;
    const t = ter[I(x, y)];
    if (Math.hypot(x - cx, y - cy) <= r && (t === T.SAND || t === T.GRASS || t === T.FOREST || t === T.CLIFF || t === T.BASALT)) ter[I(x, y)] = to || T.GRASS;
  }
}

export interface MapObj { k: string; x: number; y: number; st: number; u?: number; v?: number }
/**
 * The goats' meadow east of the stream: kept free of trees and bushes so even the biggest pen
 * (6×6 in 5th grade) always fits. (v1 could leave no room at all once the hut was built.)
 */
export const MEADOW = { x: 50.5, y: 44.5, r: 5.5 };
/** Places that chapters keep free of trees and rocks. */
export const NOOBJ: { x: number; y: number; r: number }[] = [MEADOW];

/** Trees, rocks and bushes. Deterministic: the same list every time for the same terrain. */
export function genObjs(): MapObj[] {
  const o: MapObj[] = [], near = (x: number, y: number, p: { x: number; y: number }, r: number) => Math.hypot(x - p.x, y - p.y) < r;
  const sign = POS.sign!;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = I(x, y), t = ter[i], r = hash(x, y, 7), rgn = reg[i], east = isEast(x, y), v = hash(x, y, 3);
    if (near(x, y, CAMP, 5.5) || near(x, y, sign, 2) || NOOBJ.some((q) => near(x, y, q, q.r))) continue;
    if (t === T.SAND) { if (r > 0.955) o.push({ k: 'rock', x, y, st: 0, u: 2 }); continue; }
    if (t === T.BASALT) { if (r > 0.9) o.push({ k: 'rock', x, y, st: 0, u: 2 }); continue; }
    if (t === T.SNOW) { if (r > 0.93) o.push({ k: 'rock', x, y, st: 0, u: 2 }); else if (r < 0.05 && Math.hypot(x - GL.x, y - GL.y) > 8) o.push({ k: 'pine', x, y, st: 0, v }); continue; }
    if (t === T.FOREST) { if (r < 0.5) o.push({ k: 'tree', x, y, st: 0, v }); else if (r < 0.56) o.push({ k: 'bush', x, y, st: 0 }); else if (r > 0.96) o.push({ k: 'rock', x, y, st: 0, u: 2 }); continue; }
    if (t !== T.GRASS) continue;
    if (rgn === 1) {
      if (!east && y < 37 && r < 0.34) o.push({ k: 'tree', x, y, st: 0, v });
      else if (east && r < 0.2) o.push({ k: 'tree', x, y, st: 0, v });
      else if (east && r < 0.32) o.push({ k: 'bush', x, y, st: 0 });
      else if (!east && r < 0.035) o.push({ k: 'tree', x, y, st: 0, v });
      else if (!east && x < 24 && r > 0.86) o.push({ k: 'rock', x, y, st: 0, u: 2 });
      else if (!east && r > 0.975) o.push({ k: 'bush', x, y, st: 0 });
    } else if (rgn === 3) { if (r < 0.08) o.push({ k: 'bush', x, y, st: 0 }); else if (r > 0.9) o.push({ k: 'rock', x, y, st: 0, u: 2 }); }
    else if (rgn === 5) { if (r < 0.12) o.push({ k: 'tree', x, y, st: 0, v }); else if (r > 0.9) o.push({ k: 'rock', x, y, st: 0, u: 2 }); }
    else if (r < 0.06) o.push({ k: 'tree', x, y, st: 0, v });
  }
  ([[24, 38, 'bush'], [36, 37, 'bush'], [23, 44, 'bush'], [21, 40, 'rock'], [22, 36, 'rock'], [37, 46, 'rock'], [25, 47, 'rock'], [20, 43, 'rock']] as const).forEach(([x, y, k]) => {
    const t = ter[I(x, y)];
    if ((t === T.GRASS || t === T.SAND) && !o.some((q) => q.x === x && q.y === y)) o.push(k === 'rock' ? { k, x, y, st: 0, u: 2 } : { k, x, y, st: 0 });
  });
  return o;
}

generateIsland();
clearArea(CAMP.x, CAMP.y, 5);
