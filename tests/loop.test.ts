import { describe, it, expect } from 'vitest';
import { FixedClock, QualityGovernor, STEP } from '../src/engine/loop.ts';

describe('fixed clock', () => {
  const simulate = (fps: number, seconds: number) => {
    const c = new FixedClock(); let game = 0;
    for (let i = 0; i < fps * seconds; i++) c.advance(1 / fps, (dt) => { game += dt; });
    return game;
  };
  it('runs at real speed at 60 fps', () => expect(simulate(60, 10)).toBeCloseTo(10, 1));
  it('runs at real speed at 10 fps (v1 ran at half speed here)', () => expect(simulate(10, 10)).toBeCloseTo(10, 1));
  it('runs at real speed at 7 fps', () => expect(simulate(7, 10)).toBeCloseTo(10, 1));
  it('runs at real speed with uneven frames up to 1 s apart', () => {
    const c = new FixedClock(); let game = 0, real = 0;
    for (let i = 0; i < 200; i++) { const dt = i % 10 === 0 ? 0.9 : 0.02; real += dt; c.advance(dt, (d) => { game += d; }); }
    expect(game / real).toBeGreaterThan(0.99);
    expect(c.maxGap).toBeCloseTo(0.9);
  });
  it('does not jump ahead after a long pause', () => {
    const c = new FixedClock(); let n = 0;
    c.advance(30, () => n++);
    expect(n * STEP).toBeLessThanOrEqual(1 + 1e-9);
  });
});

describe('quality governor', () => {
  it('lowers resolution after 3 s of slow frames, once', () => {
    let calls = 0; const q = new QualityGovernor(() => calls++);
    for (let i = 0; i < 40; i++) q.sample(1 / 10, 1 / 10);
    for (let i = 0; i < 40; i++) q.sample(1 / 10, 1 / 10);
    expect(calls).toBe(1);
  });
  it('leaves fast devices alone', () => {
    let calls = 0; const q = new QualityGovernor(() => calls++);
    for (let i = 0; i < 600; i++) q.sample(1 / 60, 1 / 60);
    expect(calls).toBe(0);
  });
});
