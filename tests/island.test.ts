import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import * as island from '../src/world/island.ts';

/** Runs the original v1 world.js and returns its globals, to prove the port is identical. */
function runV1() {
  const src = readFileSync(new URL('../reference/world.v1.js', import.meta.url), 'utf8');
  const ctx: Record<string, unknown> = { document: { querySelector: () => null }, Math };
  vm.createContext(ctx);
  vm.runInContext(src + '\n;globalThis.__out={ter,elev,depth,reg,genObjs,CAMP,BX,BY,POS};', ctx);
  return ctx.__out as { ter: Uint8Array; elev: Float32Array; depth: Float32Array; reg: Uint8Array; genObjs: () => unknown[]; BX: number; BY: number };
}

describe('island port', () => {
  const v1 = runV1();
  it('generates exactly the same terrain as v1', () => {
    expect(Array.from(island.ter)).toEqual(Array.from(v1.ter));
    expect(Array.from(island.reg)).toEqual(Array.from(v1.reg));
    expect(Array.from(island.elev)).toEqual(Array.from(v1.elev));
    expect(Array.from(island.depth)).toEqual(Array.from(v1.depth));
  });
  it('places the same trees, rocks and bushes as v1', () => {
    expect(JSON.parse(JSON.stringify(island.genObjs()))).toEqual(JSON.parse(JSON.stringify(v1.genObjs())));
  });
  it('keeps the bridge site and camp fixed', () => {
    expect([island.BX, island.BY]).toEqual([v1.BX, v1.BY]);
    expect(island.ter[island.I(island.CAMP.x, island.CAMP.y)]).toBe(island.T.GRASS);
  });
  it('has a tidal beach in the south', () => {
    let tidal = 0;
    for (let i = 0; i < island.W * island.H; i++) if (island.ter[i] === island.T.TIDAL) tidal++;
    expect(tidal).toBeGreaterThan(20);
  });
});
