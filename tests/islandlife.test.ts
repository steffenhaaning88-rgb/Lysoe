import { describe, it, expect, beforeAll } from 'vitest';
import { TOOLS, TOOL_IDS, toolLevel, actTime, actYield, canUpgrade, upgrade, toolsHtml, toolsOpen } from '../src/content/tools.ts';
import { eventFor, startEvent, activeEvent, stormFire, offers, maxTrades, trade, seaSpot, boatHtml, STORM_LOGS, BOAT_TRADES } from '../src/content/events.ts';
import { generateIsland as genWorld, ter, T, I } from '../src/world/island.ts';

const state = (o: Record<string, unknown> = {}) => ({ grade: 3, lang: 'da', day: 1, dayT: 0, chDone: [] as number[], inv: { stamme: 0, braedt: 0, sten: 0, baer: 0, skal: 0 }, ...o }) as any;

describe('tools', () => {
  it('every upgrade is faster or gives more, never worse', () => {
    for (const id of TOOL_IDS) {
      const t = TOOLS[id];
      for (let lv = 1; lv < t.time.length; lv++) {
        expect(t.time[lv]).toBeLessThanOrEqual(t.time[lv - 1]);
        expect(t.yield[lv]).toBeGreaterThanOrEqual(t.yield[lv - 1]);
        expect(t.time[lv] < t.time[lv - 1] || t.yield[lv] > t.yield[lv - 1]).toBe(true);
      }
    }
  });
  it('the old tools behave exactly like v1', () => {
    const s = state();
    expect(actTime(s, 'chop', 0.8)).toBe(0.8); expect(actYield(s, 'chop', 1)).toBe(1);
    expect(actTime(s, 'mine', 0.7)).toBe(0.7); expect(actYield(s, 'pick', 3)).toBe(3);
    expect(actTime(s, 'shell', 0.3)).toBe(0.3);
  });
  it('opens after chapter 1 and level 2 waits for chapter 3', () => {
    const s = state({ inv: { stamme: 20, braedt: 20, sten: 20, baer: 0, skal: 20 } });
    expect(toolsOpen(s)).toBe(false);
    expect(canUpgrade(s, 'axe')).toMatchObject({ ok: false, why: 'locked' });
    s.chDone = [1];
    expect(upgrade(s, 'axe')).toBe(true);
    expect(toolLevel(s, 'axe')).toBe(1);
    expect(s.inv.sten).toBe(17); expect(s.inv.stamme).toBe(18);
    expect(canUpgrade(s, 'axe')).toMatchObject({ ok: false, why: 'locked', needCh: 3 });
    s.chDone = [1, 2, 3];
    expect(upgrade(s, 'axe')).toBe(true);
    expect(actYield(s, 'chop', 1)).toBe(2);
    expect(canUpgrade(s, 'axe')).toMatchObject({ ok: false, why: 'max' });
    expect(upgrade(s, 'axe')).toBe(false);
  });
  it('refuses when the child cannot pay', () => {
    const s = state({ chDone: [1] });
    expect(canUpgrade(s, 'basket')).toMatchObject({ ok: false, why: 'cost' });
    expect(upgrade(s, 'basket')).toBe(false);
  });
  it('the window shows the maths, as a sum in grade 2 and a product later', () => {
    const s = state({ chDone: [1, 2, 3], tools: { axe: 1 } });
    expect(toolsHtml(s, 'da')).toContain('10 × 2 = 20 stammer');
    expect(toolsHtml({ ...s, grade: 2 }, 'da')).toContain('2 + 2 + 2 + 2 + 2 = 10 stammer');
    expect(toolsHtml(s, 'en')).toContain('10 trees: 5.5 s → 4 s');
    expect(toolsHtml(s, 'da')).toContain('10 træer: 5,5 s → 4 s');
  });
});

describe('island events', () => {
  beforeAll(() => genWorld());
  it('nothing happens before chapter 1 is done', () => {
    for (let d = 1; d < 40; d++) expect(eventFor(state(), d)).toBeNull();
  });
  it('storms, boats and whales all come round, and never on the same day', () => {
    const s = state({ chDone: [1] }), seen = new Set<string>();
    for (let d = 3; d < 30; d++) { const e = eventFor(s, d); if (e) seen.add(e); }
    expect([...seen].sort()).toEqual(['boat', 'storm', 'whale']);
    expect(eventFor(s, 6)).toBe('storm'); expect(eventFor(s, 10)).toBe('boat'); expect(eventFor(s, 8)).toBe('whale');
  });
  it('an event only lasts its own day', () => {
    const s = state({ chDone: [1], day: 6 });
    startEvent(s, 6);
    expect(activeEvent(s, 'storm')).toBeTruthy();
    s.day = 7; expect(activeEvent(s, 'storm')).toBeNull();
  });
  it('a stormy night needs more firewood', () => {
    expect(stormFire(STORM_LOGS)).toEqual({ use: STORM_LOGS, heat: 6, full: true });
    expect(stormFire(9).use).toBe(STORM_LOGS);
    expect(stormFire(2)).toEqual({ use: 2, heat: 3, full: false });
    expect(stormFire(1)).toEqual({ use: 0, heat: 0, full: false });
  });
  it('the boat trades at fair, grade-scaled rates and runs out', () => {
    for (const g of [2, 3, 4, 5]) for (const o of offers(g)) { expect(o.gn).toBeGreaterThan(0); expect(o.nn).toBeGreaterThan(0); }
    const s = state({ chDone: [1], day: 10, inv: { stamme: 0, braedt: 0, sten: 0, baer: 0, skal: 30 } });
    expect(trade(s, 0, 1)).toBe(false); // no boat today
    startEvent(s, 10);
    const o = offers(3)[0];
    expect(maxTrades(s, o)).toBe(BOAT_TRADES);
    expect(trade(s, 0, 3)).toBe(true);
    expect(s.inv.skal).toBe(30 - 3 * o.gn); expect(s.inv.braedt).toBe(3 * o.nn);
    expect(trade(s, 0, 3)).toBe(false); // only 2 trades left
    expect(trade(s, 0, 2)).toBe(true);
    expect(maxTrades(s, o)).toBe(0);
    expect(boatHtml(s, 'da', [0, 0, 0])).toContain('Båden er tom');
  });
  it('the boat window shows the multiplication', () => {
    const s = state({ chDone: [1], day: 10, inv: { stamme: 0, braedt: 0, sten: 0, baer: 0, skal: 30 } });
    startEvent(s, 10);
    expect(boatHtml(s, 'da', [2, 0, 0])).toContain('2 × 3 = 6 skaller → 2 × 2 = 4 brædder');
    expect(boatHtml({ ...s, grade: 2 }, 'en', [2, 0, 0])).toContain('2 + 2 = 4 shells → 1 + 1 = 2 planks');
  });
  it('finds open sea near camp for the boat and the whale, with land to stand on', () => {
    const camp = { x: 28, y: 41 };
    for (const r of [0, 2]) {
      const p = seaSpot(camp, r)!;
      expect(p).toBeTruthy();
      expect(ter[I(p.sea.x, p.sea.y)]).toBe(T.SEA);
      expect(ter[I(p.shore.x, p.shore.y)]).not.toBe(T.SEA);
      expect(Math.hypot(p.sea.x - p.shore.x, p.sea.y - p.shore.y)).toBeLessThan(r + 2.5);
      expect(Math.hypot(p.sea.x - camp.x, p.sea.y - camp.y)).toBeLessThan(20);
    }
  });
});
