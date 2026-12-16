import { describe, it, expect } from 'vitest';
import { TEACHER, teacherHtml } from '../src/content/teacher.ts';
describe('teacher guide', () => {
  it('has all seven chapters, each with goals, two questions and an activity, in both languages', () => {
    for (const lang of ['da', 'en'] as const) {
      expect(TEACHER[lang].chapters.length).toBe(7);
      for (const c of TEACHER[lang].chapters) { expect(c.talk.length).toBe(2); expect(c.offline.length).toBeGreaterThan(60); }
    }
    expect(TEACHER.da.how.length).toBe(TEACHER.en.how.length);
  });
  it('renders a printable page', () => expect(teacherHtml('da')).toContain('data-act="printguide"'));
});
