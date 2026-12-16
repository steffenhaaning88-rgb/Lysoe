import { describe, it, expect } from 'vitest';
import { CHAL_IDS, bridgeBest, bridgeLoad, leverAnswers, leverStone, powerBest, powerNeed, raftBest, raftLoad, raftLogs, fishBest, fishOk, stormTurns, diveDepth, chalSet, chalTest, chalHtml, chalListHtml, chalOpen, anyChalOpen } from '../src/content/challenges.ts';
import { MAX_PUMICE } from '../src/puzzles/rules.ts';
import { GRADES } from '../src/content/grades.ts';

const state = (grade: number, chDone = [1, 2, 3, 4, 5, 6, 7]) => ({ grade, lang: 'da', chDone }) as any;

describe('challenges', () => {
  for (const g of [2, 3, 4, 5]) {
    it(`have exactly the right kind of answer in grade ${g}`, () => {
      const b = bridgeBest(g);
      expect(b.pieces).toBeLessThan(1e9);
      expect(bridgeLoad(g)).toBe(GRADES[g as 2].W * 2);
      expect(leverAnswers(g)).toHaveLength(1); // only one pivot works
      expect(leverStone(g)).toBeGreaterThan(GRADES[g as 2].Wb);
      expect(powerBest(g)).toBeLessThan(1e9);
      expect(powerNeed(g)).toBeGreaterThan(0);
      expect(raftBest(g)).toBeGreaterThan(0);
      expect(raftBest(g)).toBeLessThanOrEqual(MAX_PUMICE);
      expect(raftLogs(g) * GRADES[g as 2].raft.cap).toBeLessThan(raftLoad(g));
      const f = fishBest(g);
      expect(f).toBeGreaterThan(0);
      expect(fishOk(g, f)).toBe(true);
      expect(fishOk(g, f + 1)).toBe(false);
    });
    it(`can be solved through the controls in grade ${g}`, () => {
      const S = state(g);
      const b = bridgeBest(g);
      for (const p of b.pillars) chalSet(S, 'bro', 'pillar', p);
      const spans = [0, ...b.pillars, 6].slice(0, -1).map((a, i, arr) => `${a}-${[...arr.slice(1), 6][i]}`);
      spans.forEach((k, i) => { if (b.braces.includes(k)) chalSet(S, 'bro', 'brace', i); });
      expect(chalTest(S, 'bro')).toBe(true);
      chalSet(S, 'sten', 'p', leverAnswers(g)[0]); expect(chalTest(S, 'sten')).toBe(true);
      chalSet(S, 'flaade', 'pumice', raftBest(g)); expect(chalTest(S, 'flaade')).toBe(true);
      chalSet(S, 'fisk', 'c', fishBest(g)); expect(chalTest(S, 'fisk')).toBe(true);
      chalSet(S, 'storm', 'c', stormTurns(g)); expect(chalTest(S, 'storm')).toBe(true);
      chalSet(S, 'dyk', 'c', diveDepth(g)); expect(chalTest(S, 'dyk')).toBe(true);
      // power: find the best mix through the controls
      let solved = false;
      for (let s = 0; s <= 10 && !solved; s++) for (let w = 0; w <= 6 && !solved; w++) for (let bb = 0; bb <= 8 && !solved; bb++) {
        S.chal.strom = { s, w, b: bb };
        if (s + w + bb === powerBest(g) && chalTest(S, 'strom')) solved = true;
      }
      expect(solved).toBe(true);
      expect(Object.values(S.chal).every((c: any) => c.done)).toBe(true);
    });
  }
  it('says why a wrong answer is wrong, and gives no second star', () => {
    const S = state(4);
    chalSet(S, 'fisk', 'c', fishBest(4) + 3); expect(chalTest(S, 'fisk')).toBe(false); expect(S.chal.fisk.msg).toContain('For mange');
    chalSet(S, 'fisk', 'c', -4); expect(chalTest(S, 'fisk')).toBe(false); expect(S.chal.fisk.msg).toContain('endnu flere');
    chalSet(S, 'fisk', 'c', 1); expect(chalTest(S, 'fisk')).toBe(true); expect(chalTest(S, 'fisk')).toBe(false);
    for (let i = 0; i < 5; i++) chalSet(S, 'bro', 'pillar', i + 1);
    for (let i = 0; i < 6; i++) chalSet(S, 'bro', 'brace', i);
    expect(chalTest(S, 'bro')).toBe(false); expect(S.chal.bro.msg).toMatch(/Kan du klare det med \d+/);
  });
  it('open one chapter at a time and render in both languages', () => {
    expect(anyChalOpen(state(3, []))).toBe(false);
    const S = state(3, [1, 2]);
    expect(chalOpen(S, 'bro')).toBe(true); expect(chalOpen(S, 'strom')).toBe(false);
    expect(chalListHtml(S, 'en')).toContain('Opens when chapter 3 is done');
    for (const id of CHAL_IDS) for (const l of ['da', 'en']) expect(chalHtml(state(3), id, l)).toContain(['storm', 'dyk'].includes(id) ? 'data-act="chtest"' : '<svg');
  });
});
