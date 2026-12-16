/**
 * Missions, chapters, discoveries and adaptive help – the rules, without any drawing.
 * The game code passes in the state (S) and a few callbacks for what the player sees.
 */
export interface Mission {
  ch: number; id: string; who: string;
  intro(): string; done(): boolean;
  start?(): void; ok?(): void; hints?(): string[];
}
export interface Chapter { title: string; region: number; doneText: string; teaser?: string }
export interface SkillRecord { ok: number; bad: number; lvl: number }
export interface ProgressState {
  mission: number; missionShown: number; day: number;
  skill: Record<string, SkillRecord>;
  stars: { id: string; txt: string }[];
  concepts: Record<string, Record<string, unknown> & { day: number }>;
  chDone: number[]; open: number[];
}
export interface ProgressEvents {
  say(who: string, text: string): void;
  toast(text: string): void;
  sfx(name: string): void;
  save(): void;
  /** the player and the mission's scientist cheer */
  cheer?(who: string): void;
  /** a chapter's last mission is done (the game shows the chapter screen) */
  chapterDone?(ch: number): void;
}

/* ---------- adaptive help ---------- */
/**
 * Records one attempt at a skill. Three right in a row → a little harder (max +1);
 * two wrong in a row → a little easier (min −1) and the game offers a hint.
 * Returns 'up' or 'down' when the level changed.
 */
export function recordSkill(st: Pick<ProgressState, 'skill'>, id: string, ok: boolean): 'up' | 'down' | null {
  const s = (st.skill[id] ??= { ok: 0, bad: 0, lvl: 0 });
  if (ok) {
    s.ok++; s.bad = 0;
    if (s.ok >= 3) { s.ok = 0; const before = s.lvl; s.lvl = Math.min(1, s.lvl + 1); return s.lvl > before ? 'up' : null; }
    return null;
  }
  s.bad++; s.ok = 0;
  if (s.bad >= 2) { s.bad = 0; s.lvl = Math.max(-1, s.lvl - 1); return 'down'; }
  return null;
}
export const skillLevel = (st: Pick<ProgressState, 'skill'>, id: string) => st.skill[id]?.lvl ?? 0;

/* ---------- missions ---------- */
/**
 * Shows the current mission's introduction once, and moves on when it is done.
 * Several missions can finish at once (e.g. building something solves the next mission too).
 */
export function checkMission(st: ProgressState, missions: Mission[], ev: ProgressEvents): void {
  for (let guard = 0; guard < missions.length + 1; guard++) {
    const m = missions[st.mission];
    if (!m) return;
    if (st.missionShown !== st.mission) { st.missionShown = st.mission; m.start?.(); ev.say(m.who, m.intro()); }
    if (!m.done()) return;
    m.ok?.();
    ev.sfx('win'); ev.cheer?.(m.who); ev.toast('Opgave klaret!');
    st.mission++;
    const next = missions[st.mission];
    if (!next || next.ch !== m.ch) { ev.chapterDone?.(m.ch); ev.save(); return; }
    ev.save();
  }
}

/** Marks a chapter done and opens the next chapter's region. Returns the opened region, if any. */
export function completeChapter(st: ProgressState, ch: number, chapters: Record<number, Chapter>): { first: boolean; opened: number | null } {
  if (st.chDone.includes(ch)) return { first: false, opened: null };
  st.chDone.push(ch);
  const next = chapters[ch + 1];
  if (next && !st.open.includes(next.region)) { st.open.push(next.region); return { first: true, opened: next.region }; }
  return { first: true, opened: null };
}

/* ---------- rewards ---------- */
/** A discovery star (once per id). Returns true if it was new. */
export function awardStar(st: ProgressState, id: string, txt: string): boolean {
  if (st.stars.some((s) => s.id === id)) return false;
  st.stars.push({ id, txt });
  return true;
}
/** A new page in the field journal (once per id), remembering the day it was found. */
export function unlockConcept(st: ProgressState, id: string, data: Record<string, unknown> | undefined): boolean {
  if (st.concepts[id]) return false;
  st.concepts[id] = Object.assign({ day: st.day }, data ?? {});
  return true;
}
