import { describe, it, expect } from 'vitest';
import { WHY, whyAnswer, whyHtml } from '../src/content/why.ts';

describe('why questions', () => {
  it('every question has three answers, a valid right answer and the same answer in both languages', () => {
    for (const [id, q] of Object.entries(WHY)) {
      expect(q.da.a.length, id).toBe(3); expect(q.en.a.length, id).toBe(3);
      expect(q.da.ok).toBe(q.en.ok);
      expect(q.da.explain.length).toBeGreaterThan(40); expect(q.en.explain.length).toBeGreaterThan(40);
    }
  });
  it('the right answer is not always in the same place', () => {
    expect(new Set(Object.values(WHY).map((q) => q.da.ok)).size).toBe(3);
  });
  it('records first-try understanding and explains', () => {
    const s: { why?: Record<string, { first: boolean; tries: number; done?: boolean }> } = {};
    expect(whyAnswer(s, 'opdrift', 1, 'da').right).toBe(false);
    const r = whyAnswer(s, 'opdrift', 0, 'da');
    expect(r.right).toBe(true); expect(r.text).toContain('Vand skubber');
    expect(s.why!.opdrift).toEqual({ first: false, tries: 2, done: true });
    whyAnswer(s, 'varmluft', 1, 'en');
    expect(s.why!.varmluft.first).toBe(true);
  });
  it('renders three answer buttons', () => expect(whyHtml('kredslob', 'en').match(/data-act="whyans"/g)!.length).toBe(3));
});
