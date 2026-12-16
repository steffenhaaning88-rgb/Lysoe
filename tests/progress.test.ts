import { describe, it, expect, vi } from 'vitest';
import { recordSkill, skillLevel, checkMission, completeChapter, awardStar, unlockConcept, type Mission, type ProgressState } from '../src/engine/progress.ts';

const state = (): ProgressState => ({ mission: 0, missionShown: -1, day: 1, skill: {}, stars: [], concepts: {}, chDone: [], open: [1] });
const events = () => ({ say: vi.fn(), toast: vi.fn(), sfx: vi.fn(), save: vi.fn(), cheer: vi.fn(), chapterDone: vi.fn() });

describe('adaptive help', () => {
  it('gets a little harder after three right in a row, never above +1', () => {
    const st = state();
    expect([recordSkill(st, 'areal', true), recordSkill(st, 'areal', true), recordSkill(st, 'areal', true)]).toEqual([null, null, 'up']);
    for (let i = 0; i < 9; i++) recordSkill(st, 'areal', true);
    expect(skillLevel(st, 'areal')).toBe(1);
  });
  it('gets easier and asks for a hint after two wrong in a row, never below −1', () => {
    const st = state();
    expect(recordSkill(st, 'bro', false)).toBeNull();
    expect(recordSkill(st, 'bro', false)).toBe('down');
    for (let i = 0; i < 10; i++) recordSkill(st, 'bro', false);
    expect(skillLevel(st, 'bro')).toBe(-1);
  });
  it('a right answer resets the run of wrong ones', () => {
    const st = state();
    recordSkill(st, 'x', false); recordSkill(st, 'x', true);
    expect(recordSkill(st, 'x', false)).toBeNull();
  });
  it('unknown skills are at level 0', () => expect(skillLevel(state(), 'nope')).toBe(0));
});

describe('missions', () => {
  const make = (flags: Record<string, boolean>, ok = vi.fn()): Mission[] => [
    { ch: 1, id: 'a', who: 'Ingrid', intro: () => 'A', done: () => flags.a, ok },
    { ch: 1, id: 'b', who: 'Malik', intro: () => 'B', done: () => flags.b },
    { ch: 2, id: 'c', who: 'Sora', intro: () => 'C', done: () => flags.c },
  ];
  it('introduces a mission once and waits until it is done', () => {
    const st = state(), ev = events(), flags = { a: false, b: false, c: false };
    const ms = make(flags);
    checkMission(st, ms, ev); checkMission(st, ms, ev);
    expect(ev.say).toHaveBeenCalledTimes(1);
    expect(ev.say).toHaveBeenCalledWith('Ingrid', 'A');
    expect(st.mission).toBe(0);
  });
  it('moves on, rewards and introduces the next one', () => {
    const st = state(), ev = events(), flags = { a: true, b: false, c: false }, ok = vi.fn();
    checkMission(st, make(flags, ok), ev);
    expect(ok).toHaveBeenCalledOnce();
    expect(ev.cheer).toHaveBeenCalledWith('Ingrid');
    expect(st.mission).toBe(1);
    expect(ev.say).toHaveBeenLastCalledWith('Malik', 'B');
    expect(ev.chapterDone).not.toHaveBeenCalled();
  });
  it('can finish several missions at once and stops at the chapter end', () => {
    const st = state(), ev = events(), flags = { a: true, b: true, c: true };
    checkMission(st, make(flags), ev);
    expect(st.mission).toBe(2);
    expect(ev.chapterDone).toHaveBeenCalledWith(1);
  });
});

describe('chapters and rewards', () => {
  const chapters = { 1: { title: 'Stranden', region: 1, doneText: '' }, 2: { title: 'Skovdalen', region: 2, doneText: '' } };
  it('opens the next region once', () => {
    const st = state();
    expect(completeChapter(st, 1, chapters)).toEqual({ first: true, opened: 2 });
    expect(completeChapter(st, 1, chapters)).toEqual({ first: false, opened: null });
    expect(st.open).toEqual([1, 2]);
  });
  it('the last chapter opens nothing', () => expect(completeChapter(state(), 2, chapters).opened).toBeNull());
  it('gives each star and journal page only once', () => {
    const st = state();
    expect(awardStar(st, 'bridge', 'Broen holdt')).toBe(true);
    expect(awardStar(st, 'bridge', 'Broen holdt')).toBe(false);
    st.day = 3;
    expect(unlockConcept(st, 'areal', { a: 12 })).toBe(true);
    expect(unlockConcept(st, 'areal', {})).toBe(false);
    expect(st.concepts.areal).toEqual({ day: 3, a: 12 });
  });
});
