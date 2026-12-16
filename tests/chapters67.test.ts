import { describe, it, expect } from 'vitest';
import * as K from '../src/content/tasks67.ts';

const grades = [2, 3, 4, 5];
const checkChoice = (c: K.Choice) => {
  expect(c.answer).toBeGreaterThanOrEqual(0); expect(c.answer).toBeLessThan(c.choices.length);
  for (const l of ['da', 'en'] as const) { const t = c.choices.map((x) => x[l]); expect(new Set(t).size).toBe(t.length); expect(c.q[l].length).toBeGreaterThan(5); }
};
describe('chapter 6 and 7 tasks', () => {
  for (const g of grades) it(`have one right answer each in grade ${g}`, () => {
    for (const c of [...K.baroTask(g), ...K.windTask(g), ...K.pressureTask(g), ...K.reefTask(g), K.wreckTask(g), ...(g >= 4 ? K.spinTask(g) : [])]) checkChoice(c);
  });
  it('the barometer falls by the same amount each day and the answers match the graph', () => {
    for (const g of grades) { const v = K.baroDays(g); v.slice(1).forEach((p, i) => expect(v[i] - p).toBe(K.baroFall(g))); }
    expect(K.baroTask(3)[0].choices[0].da).toBe(String(K.baroDays(3)[3]));
    expect(K.baroTask(5)[0].choices[K.baroTask(5)[0].answer].da).toBe(String(K.baroDays(5)[5] - 2 * K.baroFall(5)));
  });
  it('wind speed is turns × metres ÷ seconds', () => {
    for (const g of [4, 5]) { const w = K.windData(g), c = K.windTask(g)[0]; expect(c.choices[c.answer].en).toBe(String((w.turns * w.m) / w.secs)); }
  });
  it('only triangles and braced squares keep their shape', () => {
    expect(K.wallHolds(['trekant', 'skraa'])).toBe(true); expect(K.wallHolds(['trekant', 'firkant'])).toBe(false);
    expect(K.wallPlanks(['trekant', 'skraa', 'firkant'])).toBe(12);
  });
  it('the chance words fit the events, with "maybe" in grade 2', () => {
    for (const g of grades) for (const e of K.CHANCE_EVENTS) expect(K.chanceWords(g)).toContain(K.chanceAnswer(g, e.w));
    const [a, b] = K.spinners(5); expect(a[0] / a[1]).toBeCloseTo(b[0] / b[1]);
    const sp4 = K.spinners(4); expect(sp4.map(([r, n]) => r / n).indexOf(Math.max(...sp4.map(([r, n]) => r / n)))).toBe(K.spinTask(4)[0].answer);
  });
  it('pressure grows by 1 for every 10 metres, and the answers follow it', () => {
    expect(K.pressureAt(0)).toBe(1); expect(K.pressureAt(30)).toBe(4); expect(K.pressureAt(35)).toBe(4.5);
    expect(K.pressureTask(3)[0].choices[0].da).toBe(String(K.pressureAt(60)));
    expect(K.pressureAt(Number(K.pressureTask(5)[0].choices[0].da))).toBe(6);
  });
  it('every bell volume can be built with the sizes allowed', () => {
    for (const g of grades) { let ok = false; const m = K.bellMax(g); for (let w = 1; w <= m; w++) for (let d = 1; d <= m; d++) for (let h = 1; h <= m; h++) if (K.volumeOk(g, w, d, h)) ok = true; expect(ok).toBe(true); }
    expect(K.volumeOk(4, 2, 3, 4)).toBe(true); expect(K.volumeOk(4, 6, 2, 2)).toBe(false);
  });
  it('red goes first and blue last', () => {
    for (const g of grades) { const o = K.colourOrder(g); expect(o[0]).toBe('roed'); expect(o[o.length - 1]).toBe('blaa'); expect(o).toHaveLength(K.colourSet(g).length); }
  });
  it('the map finds are on the grid, different, and named the right way', () => {
    for (const g of grades) { const f = K.reefFinds(g); expect(new Set(f.map(String)).size).toBe(3); for (const [x, y] of f) { expect(x).toBeGreaterThanOrEqual(1); expect(y).toBeLessThanOrEqual(K.GRID); } }
    expect(K.coordName(2, 2, 3)).toBe('B3'); expect(K.coordName(5, 4, 2)).toBe('(4, 2)');
  });
});
