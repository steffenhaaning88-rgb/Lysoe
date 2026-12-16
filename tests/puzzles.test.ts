import { describe, it, expect } from 'vitest';
import { GRADES, type Grade } from '../src/content/grades.ts';
import * as R from '../src/puzzles/rules.ts';

const grades = [2, 3, 4, 5] as Grade[];
const subsets = <T>(xs: T[]): T[][] => xs.reduce<T[][]>((acc, x) => acc.concat(acc.map((s) => [...s, x])), [[]]);

describe.each(grades)('grade %i: every puzzle can be solved', (gr) => {
  const g = GRADES[gr];
  it('hut: there is a cheapest hut with enough floor', () => {
    const h = R.hutExample(g.hutMin)!;
    expect(h.w * h.h).toBeGreaterThanOrEqual(g.hutMin);
  });
  it('bridge: some pillars and braces hold the wheelbarrow, and no pillars at all does not', () => {
    expect(R.bridgeHolds(g.W, g.base, [], []).ok).toBe(false);
    const ok = subsets([1, 2, 3, 4, 5]).some((p) => R.bridgeHolds(g.W, g.base, p, R.bridgeSpans(p).map(([a, b]) => `${a}-${b}`)).ok);
    expect(ok).toBe(true);
  });
  it('lever: some pivot lifts the stone, the middle does not', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 8, 9].some((p) => R.leverLifts(g.Wb, g.F, p))).toBe(true);
    expect(R.leverLifts(g.Wb, g.F, 5)).toBe(false);
  });
  it('recipe: every amount fits the measuring step', () => {
    const need = R.recipeFor(g.rcp.ing, g.rcp.base, g.rcp.to);
    need.forEach((v, i) => {
      const step = g.rcp.ing[i][0] === 'vand' ? g.rcp.step : 1;
      expect(Math.abs(v / step - Math.round(v / step))).toBeLessThan(1e-9);
    });
  });
  it('energy: a few panels, mills and batteries give enough power at night', () => {
    let ok = false;
    for (let s = 0; s <= 6; s++) for (let w = 0; w <= 6; w++) for (let b = 0; b <= 6; b++) if (R.powerBudget(s, w, b, g).night >= g.need) ok = true;
    expect(ok).toBe(true);
  });
  it('raft: enough logs (and pumice) carry the load within the limits', () => {
    const maxLogs = g.raft.maxLogs ?? 99, maxPum = g.raft.pumice ? R.MAX_PUMICE : 0;
    let ok = false;
    for (let l = 0; l <= maxLogs; l++) for (let p = 0; p <= maxPum; p++) if (R.raftCapacity(l, p, g.raft.cap) >= g.raft.load) ok = true;
    expect(ok).toBe(true);
  });
  it('fishing: the team’s need is sustainable, and the star marks the largest catch that lasts', () => {
    const step = g.fish.pct ? 5 : 1, best = R.bestCatch(g.fish);
    expect(g.fish.need).toBeLessThanOrEqual(best);
    expect((best - g.fish.need) % step).toBe(0);                 // reachable with the + button
    expect(R.fishYears(g.fish, best).at(-1)).toBeGreaterThanOrEqual(g.fish.start);
    expect(R.fishYears(g.fish, best + step).at(-1)).toBeLessThan(g.fish.start);
  });
  it('balloon: the controls can lift the probe', () => {
    let ok = false;
    if (g.bal === 'hak') { for (let hak = 0; hak <= R.MAX_HAK; hak++) if (R.balloonLift(g, { hak, v: 0, t: 0 }) >= g.balW) ok = true; }
    else for (const v of R.BALLOON_SIZES) for (let t = g.tOut!; t <= R.MAX_AIR_TEMP; t += 10) if (R.balloonLift(g, { hak: 0, v, t }) >= g.balW) ok = true;
    expect(ok).toBe(true);
  });
});

describe('rules', () => {
  it('splits the stream into pieces at the pillars', () => expect(R.bridgeSpans([4, 2])).toEqual([[0, 2], [2, 4], [4, 6]]));
  it('a brace doubles what a piece carries', () => expect(R.spanCapacity(240, 0, 3, true)).toBe(2 * R.spanCapacity(240, 0, 3, false)));
  it('the bridge reports which piece breaks', () => expect(R.bridgeHolds(100, 240, [2], [])).toEqual({ ok: false, fail: 1 }));
  it('the best tray grows to 10, a fair test changes one thing', () => {
    expect(R.plantGrowth(0, 1, 1)).toBe(10);
    expect(R.isFairTest([[0, 1, 1], [1, 1, 1]])).toBe(true);
    expect(R.isFairTest([[0, 1, 1], [1, 0, 1]])).toBe(false);
  });
  it('batteries can only store what the sun gave', () => expect(R.powerBudget(1, 0, 5, { sol: 3, wind: 2, cap: 6 }).stored).toBe(3));
  it('balloon lift in grams for the older grades', () => expect(R.balloonLift({ bal: 'vol', tOut: -10 }, { hak: 0, v: 6, t: 40 })).toBe(3000));
});

import { raftTilt, raftCapacity as rc2 } from '../src/puzzles/rules.ts';
import { GRADES as GR2 } from '../src/content/grades.ts';
describe('raft balance', () => {
  it('floats level with the box in the middle, at every grade', () => {
    for (const g of [2, 3, 4, 5] as const) { const r = GR2[g].raft, logs = Math.ceil(r.load / r.cap); expect(raftTilt(rc2(logs, 0, r.cap), r.load, 0)).toEqual({ deg: 0, tips: false }); }
  });
  it('tips with the box at the edge and just enough logs, but only leans with plenty to spare', () => {
    for (const g of [2, 3, 4] as const) {
      const r = GR2[g].raft, logs = Math.ceil(r.load / r.cap);
      expect(raftTilt(rc2(logs, 0, r.cap), r.load, -1).tips).toBe(true);
      const t = raftTilt(rc2(logs + 3, 0, r.cap), r.load, 1);
      expect(t.tips).toBe(false); expect(t.deg).toBeGreaterThan(0);
    }
  });
});
