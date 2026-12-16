import { describe, it, expect } from 'vitest';
import { loadA11y, saveA11y, a11yHtml } from '../src/ui/a11y.ts';

const mem = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
describe('accessibility settings', () => {
  it('start at normal and are remembered per device', () => {
    const st = mem();
    expect(loadA11y(st)).toEqual({ text: 0, contrast: false, easyFont: false, calm: false });
    saveA11y({ text: 2, contrast: true, easyFont: true, calm: false }, st);
    expect(loadA11y(st)).toEqual({ text: 2, contrast: true, easyFont: true, calm: false });
  });
  it('survive broken data', () => expect(loadA11y({ getItem: () => '{oops' }).text).toBe(0));
  it('show the current choices, in both languages', () => {
    const da = a11yHtml({ text: 1, contrast: true, easyFont: false, calm: false }, 'da');
    expect(da).toContain('Tekststørrelse'); expect(da).toContain('Høj kontrast: til');
    expect(a11yHtml({ text: 0, contrast: false, easyFont: false, calm: true }, 'en')).toContain('Less motion: on');
  });
});
