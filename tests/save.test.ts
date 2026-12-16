import { describe, it, expect } from 'vitest';
import { genObjs } from '../src/world/island.ts';
import { saveGame, loadGame, wipeGame, serialize, deserialize, diffObjs, applyObjDiff, migrate, KEY_V1, keyFor, type Store } from '../src/engine/save.ts';

const memStore = (): Store & { data: Map<string, string> } => {
  const data = new Map<string, string>();
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) };
};

/** A v1-style runtime state (as newState() makes it) with some play applied. */
function playedState() {
  const objs = genObjs();
  objs[0].st = 150;                 // a chopped tree, regrowing
  const rock = objs.find((o) => o.k === 'rock')!; rock.u = 1;
  objs.splice(5, 1);                // something removed
  objs.push({ k: 'shell', x: 30, y: 50, st: 0 });
  return { v: 2, grade: 4, name: 'Alma', day: 3, inv: { stamme: 5, braedt: 2 }, mission: 4, ents: [{ k: 'tent', x: 28, y: 40 }], objs };
}
const sortObjs = (a: { x: number; y: number; k: string }[]) => [...a].sort((p, q) => p.y - q.y || p.x - q.x || p.k.localeCompare(q.k));

describe('object diff', () => {
  it('round-trips map objects exactly', () => {
    const s = playedState();
    expect(sortObjs(applyObjDiff(diffObjs(s.objs)))).toEqual(sortObjs(s.objs));
  });
  it('stores far less than the full list', () => {
    const s = playedState();
    expect(JSON.stringify(diffObjs(s.objs)).length).toBeLessThan(JSON.stringify(s.objs).length / 20);
  });
});

describe('saves', () => {
  it('saves and loads a game', () => {
    const st = memStore(), s = playedState();
    expect(saveGame(s, 'slot1', st)).toBe(true);
    const back = loadGame('slot1', st)!;
    expect(back.name).toBe('Alma');
    expect(back.inv).toEqual(s.inv);
    expect(sortObjs(back.objs as never)).toEqual(sortObjs(s.objs));
    expect(back.v).toBe(2);
  });
  it('imports a v1 save without changing it', () => {
    const st = memStore(), s = playedState(), raw = JSON.stringify(s);
    st.setItem(KEY_V1, raw);
    const back = loadGame('slot1', st)!;
    expect(back.day).toBe(3);
    expect(sortObjs(back.objs as never)).toEqual(sortObjs(s.objs));
    expect(st.getItem(KEY_V1)).toBe(raw);           // v1 keeps working
  });
  it('prefers the v2 save over the v1 save', () => {
    const st = memStore();
    st.setItem(KEY_V1, JSON.stringify({ ...playedState(), day: 1 }));
    saveGame({ ...playedState(), day: 9 }, 'slot1', st);
    expect(loadGame('slot1', st)!.day).toBe(9);
  });
  it('does not re-import v1 after the island is deleted', () => {
    const st = memStore();
    st.setItem(KEY_V1, JSON.stringify(playedState()));
    saveGame(playedState(), 'slot1', st);
    wipeGame('slot1', st);
    expect(st.getItem(keyFor('slot1'))).toBeNull();
    expect(loadGame('slot1', st)).toBeNull();
  });
  it('returns null for broken data instead of crashing', () => {
    expect(deserialize('{not json')).toBeNull();
    expect(deserialize(JSON.stringify({ hello: 1 }))).toBeNull();
  });
  it('refuses to guess a missing migration', () => {
    expect(() => migrate({ schema: 1, state: {} })).toThrow(/migration/);
  });
  it('writes the current schema number', () => {
    expect(JSON.parse(serialize(playedState())).schema).toBe(3);
  });
});

import { listSlots, freeSlot, exportIsland, importIsland } from '../src/engine/save.ts';
describe('several islands and island files', () => {
  it('lists the islands on the device and finds a free slot', () => {
    const st = memStore();
    expect(listSlots(st)).toEqual([]);
    saveGame({ ...playedState(), name: 'Alma' }, 'slot1', st);
    saveGame({ ...playedState(), name: 'Bo', day: 7 }, 'slot3', st);
    const l = listSlots(st);
    expect(l.map((s) => [s.slot, s.name, s.day])).toEqual([['slot1', 'Alma', 3], ['slot3', 'Bo', 7]]);
    expect(freeSlot(st)).toBe('slot2');
  });
  it('says when all four slots are used', () => {
    const st = memStore();
    for (const s of ['slot1', 'slot2', 'slot3', 'slot4']) saveGame(playedState(), s, st);
    expect(freeSlot(st)).toBeNull();
  });
  it('round-trips an island through a file', () => {
    const s = { ...playedState(), ents: [{ k: 'tent', x: 28, y: 40 }] };
    const f = exportIsland(s);
    expect(f.filename).toBe('Alma - dag 3.lysoe.json');
    const back = importIsland(f.text)!;
    expect(back.name).toBe('Alma');
    expect(back.inv).toEqual(s.inv);
  });
  it('rejects files that are not islands', () => {
    expect(importIsland('hello')).toBeNull();
    expect(importIsland(JSON.stringify({ type: 'something-else' }))).toBeNull();
    expect(importIsland(JSON.stringify({ a: 1 }))).toBeNull();
  });
});
