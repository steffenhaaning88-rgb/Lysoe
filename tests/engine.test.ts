import { describe, it, expect } from 'vitest';
import { W, H, I, T, ter, depth, CAMP, hash } from '../src/world/island.ts';
import { tideAt, tideRisingAt, floodedAt, TIDE_P, dayPart } from '../src/engine/time.ts';
import { findPath } from '../src/engine/path.ts';

describe('tide', () => {
  it('is lowest at a quarter cycle and highest at three quarters', () => {
    expect(tideAt(TIDE_P / 4)).toBeCloseTo(0, 5);
    expect(tideAt((3 * TIDE_P) / 4)).toBeCloseTo(1, 5);
    expect(tideRisingAt(TIDE_P / 2)).toBe(true);
    expect(tideRisingAt(0.9 * TIDE_P)).toBe(false);
  });
  it('floods more of the tidal flats at high tide than at low tide', () => {
    let low = 0, high = 0;
    for (let i = 0; i < W * H; i++) { if (floodedAt(i, 0)) low++; if (floodedAt(i, 1)) high++; }
    expect(high).toBeGreaterThan(low);
    for (let i = 0; i < W * H; i++) if (floodedAt(i, 1)) expect(ter[i]).toBe(T.TIDAL);
    expect(depth.some((d) => d > 0)).toBe(true);
  });
  it('names the parts of the day', () => {
    expect([dayPart(10), dayPart(100), dayPart(260), dayPart(320)]).toEqual(['morning', 'day', 'evening', 'night']);
  });
});

/** v1's bfs, copied verbatim (minus globals), as the reference. */
function v1bfs(st: number, goal: Set<number>, walkable: (x: number, y: number) => boolean) {
  if (goal.has(st)) return [];
  const prev = new Int32Array(W * H).fill(-2); prev[st] = -1; const q = [st]; let qi = 0;
  while (qi < q.length) { const c = q[qi++]; const cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = cx + dx, ny = cy + dy; if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue; const n = I(nx, ny); if (prev[n] !== -2 || !walkable(nx, ny)) continue;
      prev[n] = c; if (goal.has(n)) { const p = []; let k = n; while (k !== st) { p.unshift(k); k = prev[k]; } return p; } q.push(n); } }
  return null;
}

describe('path finding', () => {
  const land = (x: number, y: number) => ![T.SEA, T.RIVER, T.LAKE, T.LAVA, T.CRATER, T.ICE, T.CLIFF].includes(ter[I(x, y)] as never);
  const start = I(CAMP.x, CAMP.y);
  it('finds the same routes as v1', () => {
    for (let k = 0; k < 60; k++) {
      const g = I(Math.floor(hash(k, 1, 9) * W), Math.floor(hash(k, 2, 9) * H));
      expect(findPath(start, new Set([g]), land)).toEqual(v1bfs(start, new Set([g]), land));
    }
  });
  it('returns [] when already at the goal and null when the goal is unreachable', () => {
    expect(findPath(start, new Set([start]), land)).toEqual([]);
    expect(findPath(start, new Set([I(0, 0)]), land)).toBeNull();
  });
  it('walks around obstacles one tile at a time', () => {
    const p = findPath(start, new Set([I(CAMP.x + 4, CAMP.y)]), (x, y) => land(x, y) && !(x === CAMP.x + 2 && Math.abs(y - CAMP.y) < 2))!;
    expect(p.length).toBeGreaterThan(4);
    let prev = start;
    for (const n of p) { expect(Math.abs((n % W) - (prev % W)) + Math.abs(((n / W) | 0) - ((prev / W) | 0))).toBe(1); prev = n; }
  });
});
