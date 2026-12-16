/**
 * Lysø's music is composed while you play – no audio files, nothing downloaded.
 * This file is the pure "composer": it decides which notes to play. music.ts plays them.
 */
export interface Theme {
  name: string;
  /** MIDI note of the key's root (60 = middle C). */
  root: number;
  /** Notes of the scale the melody uses, in semitones above the root. */
  scale: number[];
  /** Chords (semitones above root), one per bar, repeating. */
  chords: number[][];
  bpm: number;
  /** How likely a melody note is on each beat (0–1). */
  busy: number;
  lead: OscillatorType;
  bells?: boolean;
}

/** One theme per region (1 beach, 2 forest valley, 3 lava field, 4 glacier, 5 sea). */
export const THEMES: Record<number, Theme> = {
  1: { name: 'beach', root: 60, scale: [0, 2, 4, 7, 9, 12, 14, 16], chords: [[0, 4, 7], [-3, 0, 4], [-7, -3, 0], [-5, -1, 2]], bpm: 76, busy: 0.55, lead: 'triangle' },
  2: { name: 'forest', root: 62, scale: [0, 2, 3, 5, 7, 9, 10, 12, 14], chords: [[0, 3, 7], [5, 9, 12], [-2, 2, 5], [0, 3, 7]], bpm: 70, busy: 0.5, lead: 'triangle' },
  3: { name: 'lava', root: 57, scale: [0, 3, 5, 7, 10, 12], chords: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], bpm: 62, busy: 0.35, lead: 'sawtooth' },
  4: { name: 'glacier', root: 64, scale: [0, 2, 4, 6, 7, 11, 12, 14, 16], chords: [[0, 4, 7, 11], [2, 6, 9], [-1, 2, 6], [0, 4, 7]], bpm: 60, busy: 0.4, lead: 'sine', bells: true },
  5: { name: 'sea', root: 65, scale: [0, 2, 4, 5, 7, 9, 12, 14], chords: [[0, 4, 7], [5, 9, 12], [2, 5, 9], [-5, -1, 2]], bpm: 66, busy: 0.45, lead: 'triangle' },
};

export interface NoteEvent { kind: 'pad' | 'bass' | 'lead' | 'bell'; midi: number; beat: number; beats: number; vel: number }

/** Small deterministic random generator, so the same bar always sounds the same. */
export function rng(seed: number) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return (s >>> 0) / 4294967296; };
}

/** The notes of one bar (4 beats). `night` makes it slower in feel: fewer, lower, softer notes. */
export function composeBar(theme: Theme, bar: number, night: boolean, prevLead = 2): { events: NoteEvent[]; lastLead: number } {
  const r = rng(bar * 7919 + theme.root * 31 + (night ? 17 : 0));
  const chord = theme.chords[bar % theme.chords.length];
  const shift = night ? -12 : 0;
  const events: NoteEvent[] = [];
  for (const n of chord) events.push({ kind: 'pad', midi: theme.root + n + shift, beat: 0, beats: 4, vel: night ? 0.5 : 0.7 });
  events.push({ kind: 'bass', midi: theme.root + chord[0] - 12 + (night ? -12 : 0) + (chord[0] < -6 ? 12 : 0), beat: 0, beats: 2, vel: 0.8 });
  if (!night && r() < 0.5) events.push({ kind: 'bass', midi: theme.root + chord[0] - 12 + (chord[0] < -6 ? 12 : 0), beat: 2, beats: 2, vel: 0.6 });
  // melody: a gentle random walk through the scale, resting now and then
  let idx = Math.min(prevLead, theme.scale.length - 1);
  const busy = theme.busy * (night ? 0.5 : 1);
  for (let beat = 0; beat < 4; beat++) {
    if (r() > busy) continue;
    idx = Math.max(0, Math.min(theme.scale.length - 1, idx + Math.round((r() - 0.5) * 3)));
    const half = r() < 0.25 && beat < 3;
    events.push({ kind: 'lead', midi: theme.root + theme.scale[idx] + 12 + shift, beat: beat + (half ? 0.5 : 0), beats: half ? 0.5 : 1, vel: 0.5 + r() * 0.3 });
  }
  if (theme.bells && r() < 0.6) events.push({ kind: 'bell', midi: theme.root + theme.scale[Math.floor(r() * theme.scale.length)] + 24, beat: Math.floor(r() * 4), beats: 2, vel: 0.4 });
  return { events, lastLead: idx };
}

export const midiToHz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
