/** Path finding on the tile grid (4 directions, shortest path). */
import { W, H } from '../world/island.ts';

/**
 * Breadth-first search from `start` (tile index) to the nearest tile in `goal`.
 * Returns the tiles to walk through (excluding start), [] if already there, or null if unreachable.
 * Neighbour order is the same as v1, so children see the same routes as before.
 */
export function findPath(start: number, goal: Set<number>, walkable: (x: number, y: number) => boolean): number[] | null {
  if (goal.has(start)) return [];
  const prev = new Int32Array(W * H).fill(-2);
  prev[start] = -1;
  const q = [start];
  for (let qi = 0; qi < q.length; qi++) {
    const c = q[qi], cx = c % W, cy = (c / W) | 0;
    for (const [dx, dy] of DIRS) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
      const n = ny * W + nx;
      if (prev[n] !== -2 || !walkable(nx, ny)) continue;
      prev[n] = c;
      if (goal.has(n)) {
        const p: number[] = [];
        for (let k = n; k !== start; k = prev[k]) p.unshift(k);
        return p;
      }
      q.push(n);
    }
  }
  return null;
}
const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1]] as const;
