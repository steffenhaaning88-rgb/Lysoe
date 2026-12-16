/**
 * The maths and science rules inside Lysø's puzzles, as plain functions.
 * The puzzle screens (still in src/legacy) call these; tests/puzzles.test.ts checks them.
 */

/* ---------- chapter 1: hut, bridge ---------- */
/** The cheapest hut (floor + walls) with at least `min` squares of floor – used for hints. */
export function hutExample(min: number) {
  let best: { w: number; h: number; c: number } | null = null;
  for (let w = 1; w <= 8; w++) for (let h = w; h <= 8; h++) if (w * h >= min && (!best || w * h + 2 * (w + h) < best.c)) best = { w, h, c: w * h + 2 * (w + h) };
  return best;
}
export const BRIDGE_WIDTH = 6;
/** The pieces of bridge between the banks and the pillars, e.g. pillars [2,4] → [[0,2],[2,4],[4,6]]. */
export function bridgeSpans(pillars: number[], width = BRIDGE_WIDTH): [number, number][] {
  const s = [0, ...pillars.slice().sort((a, b) => a - b), width];
  const r: [number, number][] = [];
  for (let i = 0; i < s.length - 1; i++) r.push([s[i], s[i + 1]]);
  return r;
}
/** What one piece of bridge carries: base ÷ length, doubled by a diagonal brace. */
export const spanCapacity = (base: number, a: number, b: number, braced: boolean) => (base / (b - a)) * (braced ? 2 : 1);
export const bridgeCost = (pillars: number[], braces: string[]) => ({ braedt: 6 + 2 * braces.length, sten: 2 * pillars.length });
/** Does the whole bridge hold `weight`? Returns the first piece that breaks, if any. */
export function bridgeHolds(weight: number, base: number, pillars: number[], braces: string[]) {
  const spans = bridgeSpans(pillars);
  const fail = spans.findIndex(([a, b]) => spanCapacity(base, a, b, braces.includes(`${a}-${b}`)) < weight);
  return { ok: fail < 0, fail };
}

/* ---------- chapter 2: lever, garden, recipe ---------- */
/** A 10 m pole with the pivot at p m from the stone: it lifts if stone × p ≤ push × (10 − p). */
export const leverLifts = (stone: number, push: number, p: number, length = 10) => stone * p <= push * (length - p);
export const LIGHT = [1, 0.4], WATER = [0.4, 1, 0.5], SOIL = [0.5, 1];
/** Plant height (0–10) for a tray: light × water × soil, as in the greenhouse. */
export const plantGrowth = (light: number, water: number, soil: number) => Math.round(10 * LIGHT[light] * WATER[water] * SOIL[soil]);
/** A fair test: two trays that differ in exactly one thing. */
export const isFairTest = (trays: number[][]) => trays.some((a, i) => trays.some((b, j) => j > i && a.filter((v, k) => v !== b[k]).length === 1));
/** Amounts needed when a recipe for `base` people is made for `to` people. */
export const recipeFor = (ing: [string, number][], base: number, to: number) => ing.map(([, v]) => (v * to) / base);

/* ---------- chapter 3: energy ---------- */
/** Power at night: what the batteries stored from the solar panels (up to their size) plus the wind. */
export function powerBudget(solar: number, wind: number, batteries: number, g: { sol: number; wind: number; cap: number }) {
  const day = solar * g.sol, capT = batteries * g.cap, stored = Math.min(day, capT), night = stored + wind * g.wind;
  return { s: solar, w: wind, b: batteries, day, capT, stored, night };
}

/* ---------- chapter 4: raft ---------- */
export const PUMICE_KG = 8, MAX_PUMICE = 6;
export const raftCapacity = (logs: number, pumice: number, capPerLog: number) => logs * capPerLog + pumice * PUMICE_KG;

/* ---------- chapter 5: fishing, balloon ---------- */
/** Fish in the bay over 5 years: growth (fixed number or % of the stock) minus the catch. */
export function fishYears(f: { start: number; grow: number; pct: number }, catchPerYear: number, years = 5): number[] {
  const ys = [f.start]; let s = f.start;
  for (let y = 0; y < years; y++) {
    const grow = f.pct ? Math.round((s * f.pct) / 100) : f.grow;
    s = Math.max(0, s + grow - Math.min(s, catchPerYear));
    ys.push(s);
  }
  return ys;
}
/** The largest catch that keeps the stock from shrinking. */
export const bestCatch = (f: { start: number; grow: number; pct: number }) => (f.pct ? Math.round((f.start * f.pct) / 100) : f.grow);
/** Balloon lift: burner notches × kg per notch, or (younger/older grades) volume × every 10 °C warmer than outside × 100 g. */
export function balloonLift(g: { bal: 'hak' | 'vol'; balStep?: number; tOut?: number }, s: { hak: number; v: number; t: number }) {
  return g.bal === 'hak' ? s.hak * (g.balStep ?? 1) : Math.max(0, s.v * Math.floor((s.t - (g.tOut ?? 0)) / 10) * 100);
}
export const MAX_HAK = 12, BALLOON_SIZES = [2, 4, 6], MAX_AIR_TEMP = 100;

/* ---------- chapter 4: balance on the raft ---------- */
/** The box of gear is a quarter of the load. Where it stands: −1 left edge, 0 middle, 1 right edge. */
export const RAFT_CRATE_SHARE = 0.25;
/**
 * Off-centre, the box tilts the raft. With little spare buoyancy (capacity − load) the raft tips over;
 * with plenty to spare it only leans. In the middle it always floats level.
 */
export function raftTilt(capacity: number, load: number, pos: number): { deg: number; tips: boolean } {
  if (!pos || capacity < load) return { deg: 0, tips: false };
  const crate = load * RAFT_CRATE_SHARE, spare = capacity - load;
  const tips = spare < crate;
  return { deg: Math.sign(pos) * (tips ? 70 : Math.max(4, Math.min(18, (crate / (spare + crate)) * 24))), tips };
}
