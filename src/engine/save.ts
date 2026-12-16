/**
 * Lysø saves – versioned, migratable, and small.
 *
 * Stored format (schema 3):  { schema: 3, savedAt, state }
 *  - `state` is the runtime game state EXCEPT the map objects (trees, rocks, bushes, shells).
 *  - Map objects are stored as a diff against the deterministic island (`genObjs()`):
 *      changed: [x, y, st, u?]   objects whose regrow timer / uses differ from fresh
 *      gone:    [x, y]           fresh objects that no longer exist
 *      extra:   full objects     objects that are not part of the fresh island (shells)
 *
 * Old saves are upgraded step by step through MIGRATIONS, so an update never wipes progress.
 * v1's save (key `lyso-gem-v2`) is imported, but left in place so v1 keeps working.
 */
import { genObjs, type MapObj } from '../world/island.ts';

export const SCHEMA = 3;
export const KEY_V1 = 'lyso-gem-v2';
const DECLINED = 'lyso-v3:v1-import-declined';
export const keyFor = (slot = 'slot1') => `lyso-v3:${slot}`;

/** Minimal storage interface (localStorage in the browser, a Map in tests). */
export interface Store { getItem(k: string): string | null; setItem(k: string, v: string): void; removeItem(k: string): void }
const defaultStore = (): Store | null => { try { return globalThis.localStorage ?? null; } catch { return null; } };

type Obj = MapObj;
export interface ObjDiff { changed: (number[])[]; gone: number[][]; extra: Obj[] }
export interface Stored { schema: number; savedAt?: number; state: Record<string, unknown> & { objs?: unknown } }

const pos = (o: { x: number; y: number }) => o.x + ',' + o.y;

export function diffObjs(objs: Obj[], base: Obj[] = genObjs()): ObjDiff {
  const now = new Map(objs.map((o) => [pos(o) + o.k, o]));
  const baseMap = new Map(base.map((o) => [pos(o) + o.k, o]));
  const changed: number[][] = [], gone: number[][] = [], extra: Obj[] = [];
  for (const [k, b] of baseMap) {
    const o = now.get(k);
    if (!o) { gone.push([b.x, b.y]); continue; }
    if (o.st !== b.st || (o.u ?? null) !== (b.u ?? null)) changed.push(o.u === undefined ? [o.x, o.y, o.st] : [o.x, o.y, o.st, o.u]);
  }
  for (const [k, o] of now) if (!baseMap.has(k)) extra.push(o);
  return { changed, gone, extra };
}

export function applyObjDiff(d: ObjDiff, base: Obj[] = genObjs()): Obj[] {
  const gone = new Set(d.gone.map(([x, y]) => x + ',' + y));
  const ch = new Map(d.changed.map((c) => [c[0] + ',' + c[1], c]));
  const out: Obj[] = [];
  for (const b of base) {
    const p = pos(b);
    if (gone.has(p)) continue;
    const c = ch.get(p);
    out.push(c ? { ...b, st: c[2], ...(c.length > 3 ? { u: c[3] } : {}) } : { ...b });
  }
  return out.concat(d.extra.map((o) => ({ ...o })));
}

/**
 * Each entry upgrades a stored save FROM that schema to the next one.
 * Add a new entry whenever the shape of the state changes – never edit old ones.
 */
export const MIGRATIONS: Record<number, (s: Stored) => Stored> = {
  // v1 (runtime state v:2, every object stored in full) → schema 3 (object diff)
  2: (s) => {
    const { objs, ...rest } = s.state as { objs?: Obj[] };
    return { schema: 3, savedAt: s.savedAt, state: { ...rest, objs: diffObjs(objs ?? []) } };
  },
};

export function migrate(s: Stored): Stored {
  let cur = s;
  while (cur.schema < SCHEMA) {
    const m = MIGRATIONS[cur.schema];
    if (!m) throw new Error(`No migration from save schema ${cur.schema}`);
    cur = m(cur);
  }
  return cur;
}

/** Runtime state → stored JSON string. */
export function serialize(state: Record<string, unknown>): string {
  const { objs, ...rest } = state as { objs?: Obj[] };
  const out: Stored = { schema: SCHEMA, savedAt: Date.now(), state: { ...rest, objs: diffObjs(objs ?? []) } };
  return JSON.stringify(out);
}

/** Stored JSON string (any schema) → runtime state, or null if unreadable. */
export function deserialize(json: string | null): Record<string, unknown> | null {
  if (!json) return null;
  try {
    const raw = JSON.parse(json);
    if (!raw || typeof raw !== 'object') return null;
    // v1 stored the bare runtime state with v:2
    const stored: Stored = typeof raw.schema === 'number' ? raw : raw.v === 2 ? { schema: 2, state: raw } : null!;
    if (!stored) return null;
    const s = migrate(stored);
    const state = { ...s.state } as Record<string, unknown>;
    state.objs = applyObjDiff(state.objs as ObjDiff);
    state.v = 2; // runtime shape used by the game code
    return state;
  } catch (e) {
    console.warn('Lysø: could not read save', e);
    return null;
  }
}

export function saveGame(state: Record<string, unknown>, slot = 'slot1', store = defaultStore()): boolean {
  if (!store) return false;
  try { store.setItem(keyFor(slot), serialize(state)); return true; } catch { return false; }
}

/** Loads the slot; if it is empty, imports the v1 save (read-only). */
export function loadGame(slot = 'slot1', store = defaultStore()): Record<string, unknown> | null {
  if (!store) return null;
  const own = deserialize(store.getItem(keyFor(slot)));
  if (own || slot !== 'slot1' || store.getItem(DECLINED)) return own;
  return deserialize(store.getItem(KEY_V1));
}

export function wipeGame(slot = 'slot1', store = defaultStore()): void {
  if (!store) return;
  try { store.removeItem(keyFor(slot)); if (slot === 'slot1') store.setItem(DECLINED, '1'); } catch { /* ignore */ }
}

/* ---------- several islands on one device, and islands as files ---------- */
export const SLOTS = ['slot1', 'slot2', 'slot3', 'slot4'] as const;
export interface SlotInfo { slot: string; name: string; grade: number; day: number; chapters: number; savedAt: number | null }

/** The islands saved on this device (slot1 includes an imported v1 island). */
export function listSlots(store = defaultStore()): SlotInfo[] {
  const out: SlotInfo[] = [];
  for (const slot of SLOTS) {
    const s = loadGame(slot, store) as (Record<string, unknown> & { name?: string; grade?: number; day?: number; chDone?: number[] }) | null;
    if (!s) continue;
    let savedAt: number | null = null;
    try { savedAt = JSON.parse(store?.getItem(keyFor(slot)) ?? 'null')?.savedAt ?? null; } catch { /* v1 import has no date */ }
    out.push({ slot, name: s.name || '', grade: s.grade ?? 3, day: s.day ?? 1, chapters: s.chDone?.length ?? 0, savedAt });
  }
  return out;
}
/** The first empty slot, or null when all four are used. */
export function freeSlot(store = defaultStore()): string | null {
  const used = new Set(listSlots(store).map((s) => s.slot));
  return SLOTS.find((s) => !used.has(s)) ?? null;
}

const FILE_MAGIC = 'lysoe-island';
/** An island as a file the family can keep or move to another device. */
export function exportIsland(state: Record<string, unknown>): { filename: string; text: string } {
  const body = JSON.parse(serialize(state));
  const name = String(state.name || 'Lysoe').replace(/[^A-Za-z0-9ÆØÅæøå _-]/g, '').trim() || 'Lysoe';
  return { filename: `${name} - dag ${state.day ?? 1}.lysoe.json`, text: JSON.stringify({ type: FILE_MAGIC, ...body }) };
}
/** Reads an island file (or a raw save). Returns the game state, or null if the file is not an island. */
export function importIsland(text: string): Record<string, unknown> | null {
  try {
    const raw = JSON.parse(text);
    if (!raw || typeof raw !== 'object') return null;
    if (raw.type !== undefined && raw.type !== FILE_MAGIC) return null;
    const { type: _t, ...rest } = raw;
    const s = deserialize(JSON.stringify(rest));
    if (!s || typeof s.grade !== 'number' || !Array.isArray(s.ents)) return null;
    return s;
  } catch { return null; }
}
