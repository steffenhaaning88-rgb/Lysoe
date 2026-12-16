/**
 * The numbers each grade (2nd–5th class) uses in every chapter.
 * Moved here from the chapter files so they can be checked by tests (see tests/puzzles.test.ts):
 * every puzzle must be solvable with the controls the child has, at every grade.
 */
export type Grade = 2 | 3 | 4 | 5;
export interface Recipe { base: number; to: number; ing: [string, number][]; unit: string; step: number }
export interface GradeData {
  // chapter 1 – the beach
  k: number; hutMin: number; shells: number; P: number; foldMin: number; por: number; out: number; W: number; base: number;
  // chapter 2 – the forest valley
  Wb: number; F: number; rain: 'max' | 'avg' | [number, number]; rcp: Recipe;
  // chapter 3 – the lava field
  need: number; sol: number; wind: number; cap: number; lamps: number; par: boolean; chipMax: number; counts: boolean;
  // chapter 4 – the glacier
  pOut: number; pMax: number; raft: { cap: number; load: number; pumice: number; maxLogs?: number }; temps: 'cold' | 'below' | 'diff';
  // chapter 5 – the sea and the balloon probe
  chain: number; fq: number; fish: { start: number; grow: number; pct: number; need: number };
  bal: 'hak' | 'vol'; balW: number; balStep?: number; tOut?: number; hq: 'dir' | 'read' | 'pred' | 'zero';
}

export const GRADES: Record<Grade, GradeData> = {
  2: {
    k: 2, hutMin: 6, shells: 6, P: 12, foldMin: 8, por: 2, out: 4, W: 40, base: 180,
    Wb: 60, F: 30, rain: 'max', rcp: { base: 2, to: 4, ing: [['baer', 3], ['groent', 1], ['vand', 2]], unit: 'kopper', step: 1 },
    need: 6, sol: 2, wind: 1, cap: 4, lamps: 1, par: false, chipMax: 0, counts: false,
    pOut: -2, pMax: 2, raft: { cap: 10, load: 40, pumice: 0 }, temps: 'cold',
    chain: 4, fq: 0, fish: { start: 50, grow: 10, pct: 0, need: 6 }, bal: 'hak', balW: 4, balStep: 1, hq: 'dir',
  },
  3: {
    k: 4, hutMin: 12, shells: 10, P: 16, foldMin: 15, por: 3, out: 3, W: 60, base: 240,
    Wb: 120, F: 30, rain: [20, 30], rcp: { base: 2, to: 6, ing: [['baer', 3], ['groent', 1], ['vand', 2]], unit: 'kopper', step: 1 },
    need: 12, sol: 3, wind: 2, cap: 6, lamps: 1, par: false, chipMax: 0, counts: false,
    pOut: -5, pMax: 3, raft: { cap: 15, load: 80, pumice: 0 }, temps: 'cold',
    chain: 5, fq: 0, fish: { start: 80, grow: 20, pct: 0, need: 12 }, bal: 'hak', balW: 12, balStep: 3, hq: 'read',
  },
  4: {
    k: 6, hutMin: 20, shells: 12, P: 20, foldMin: 24, por: 3, out: 2, W: 80, base: 240,
    Wb: 150, F: 40, rain: [25, 35], rcp: { base: 4, to: 6, ing: [['baer', 6], ['groent', 2], ['vand', 0.5]], unit: 'liter', step: 0.25 },
    need: 18, sol: 3, wind: 2, cap: 6, lamps: 2, par: false, chipMax: 6, counts: true,
    pOut: -8, pMax: 3, raft: { cap: 25, load: 120, pumice: 0 }, temps: 'below',
    chain: 5, fq: 1, fish: { start: 200, grow: 0, pct: 10, need: 15 }, bal: 'vol', balW: 2400, tOut: 10, hq: 'pred',
  },
  5: {
    k: 8, hutMin: 30, shells: 15, P: 24, foldMin: 35, por: 4, out: -3, W: 120, base: 240,
    Wb: 240, F: 40, rain: 'avg', rcp: { base: 4, to: 10, ing: [['baer', 8], ['groent', 2], ['vand', 1]], unit: 'liter', step: 0.5 },
    need: 24, sol: 4, wind: 3, cap: 8, lamps: 2, par: true, chipMax: 5, counts: true,
    pOut: -10, pMax: 3, raft: { cap: 20, load: 150, pumice: 8, maxLogs: 6 }, temps: 'diff',
    chain: 5, fq: 2, fish: { start: 150, grow: 0, pct: 20, need: 25 }, bal: 'vol', balW: 3000, tOut: -10, hq: 'zero',
  },
};
