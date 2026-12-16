/** Day, night and tide on Lysø. All times are game seconds (S.gt / S.dayT). */
import { ter, depth, T } from '../world/island.ts';

/** A day lasts DAY seconds; dusk starts at DUSK. One tide cycle (low → high → low) takes TIDE_P. */
export const DAY = 300, DUSK = 240, TIDE_P = 150;

/** Water level: 0 = lowest tide, 1 = highest. Low tide at gt = TIDE_P/4, high tide at 3·TIDE_P/4. */
export const tideAt = (gt: number) => 0.5 + 0.5 * Math.sin((2 * Math.PI * gt) / TIDE_P + Math.PI);
export const tideRisingAt = (gt: number) => Math.cos((2 * Math.PI * gt) / TIDE_P + Math.PI) > 0;

/** Is tile i under water at this tide? Only the tidal flats flood. The GPU terrain uses the same rule. */
export const floodedAt = (i: number, tide: number) => ter[i] === T.TIDAL && depth[i] > 1 - tide * 1.1;

export type DayPart = 'morning' | 'day' | 'evening' | 'night';
export const dayPart = (dayT: number): DayPart => (dayT < 50 ? 'morning' : dayT < DUSK ? 'day' : dayT < DAY ? 'evening' : 'night');
