import { describe, it, expect } from 'vitest';
import { THEMES, composeBar, midiToHz } from '../src/audio/composer.ts';

describe('music composer', () => {
  it('has a theme for every region', () => { for (const r of [1, 2, 3, 4, 5]) expect(THEMES[r]).toBeDefined(); });
  it('writes the same bar every time (deterministic)', () => {
    expect(composeBar(THEMES[1], 5, false)).toEqual(composeBar(THEMES[1], 5, false));
  });
  it('only uses notes from the scale or the chord', () => {
    for (const r of [1, 2, 3, 4, 5]) {
      const t = THEMES[r];
      for (let bar = 0; bar < 40; bar++) {
        for (const e of composeBar(t, bar, false).events) {
          const pc = (((e.midi - t.root) % 12) + 12) % 12;
          const ok = t.scale.some((s) => ((s % 12) + 12) % 12 === pc) || t.chords.flat().some((c) => ((c % 12) + 12) % 12 === pc);
          expect(ok).toBe(true);
        }
      }
    }
  });
  it('stays in a pleasant range and plays quieter, lower and sparser at night', () => {
    let day = 0, night = 0, dayLow = 0, nightLow = 0;
    for (let bar = 0; bar < 60; bar++) {
      const d = composeBar(THEMES[2], bar, false).events, n = composeBar(THEMES[2], bar, true).events;
      for (const e of d) { expect(e.midi).toBeGreaterThan(24); expect(e.midi).toBeLessThan(100); }
      day += d.filter((e) => e.kind === 'lead').length; night += n.filter((e) => e.kind === 'lead').length;
      dayLow += Math.min(...d.map((e) => e.midi)); nightLow += Math.min(...n.map((e) => e.midi));
    }
    expect(night).toBeLessThan(day);
    expect(nightLow).toBeLessThan(dayLow);
  });
  it('converts notes to frequencies', () => expect(midiToHz(69)).toBe(440));
});
