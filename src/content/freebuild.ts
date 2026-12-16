/**
 * Free building after the last chapter: benches, lanterns, flags, flowerbeds and stone paths.
 * Flowerbeds and paths are drawn as rectangles and show their area – the maths keeps going.
 */
import * as SB from '../render/storybook.ts';

type Rect = { x: number; y: number; w: number; h: number };
type Ent = { k: string; x: number; y: number; w?: number; h?: number; seed?: number };
/* eslint-disable @typescript-eslint/no-explicit-any */
export interface FreeApi {
  BUILDS: Record<string, any>; KINDS: Record<string, any>; HOOKS: { tick: any[] };
  S: () => any; at: (x: number, y: number, fn: (c: CanvasRenderingContext2D) => void) => void;
  addEnt: (e: Ent) => void; say: (who: string, text: string) => void; aTxt: (r: Rect) => string;
  isNight: () => boolean; tNow: () => number;
}

const T = {
  da: { bench: 'Bænk', lantern: 'Lygte', flag: 'Flag', flowerbed: 'Blomsterbed', path: 'Sti', costBench: 'En bænk koster 2 brædder.', costLantern: 'En lygte koster 1 bræt og 1 sten.', costFlag: 'Et flag koster 1 bræt.',
    bed: (a: string, n: number) => `Blomsterbedet: ${a}. Der er plads til ${n} blomster – én pr. felt.`, pathInfo: (a: string, n: number, have: number) => `Stien: ${a}. Den koster ${n} sten – én pr. felt. Du har ${have} sten.`,
    tooFew: 'Du har ikke nok.', taken: 'Feltet er optaget.', hello: 'Nu er Lysø jeres! I Byg-menuen kan du nu bygge bænke, lygter, flag, blomsterbede og stier, lige hvor du vil.',
    benchUse: 'En god bænk. Herfra kan man se hele lejren.' },
  en: { bench: 'Bench', lantern: 'Lantern', flag: 'Flag', flowerbed: 'Flowerbed', path: 'Path', costBench: 'A bench costs 2 planks.', costLantern: 'A lantern costs 1 plank and 1 stone.', costFlag: 'A flag costs 1 plank.',
    bed: (a: string, n: number) => `Flowerbed: ${a}. Room for ${n} flowers – one per square.`, pathInfo: (a: string, n: number, have: number) => `Path: ${a}. It costs ${n} stones – one per square. You have ${have} stones.`,
    tooFew: 'You don’t have enough.', taken: 'That square is taken.', hello: 'Lysø is yours now! In the Build menu you can build benches, lanterns, flags, flowerbeds and paths wherever you like.',
    benchUse: 'A good bench. From here you can see the whole camp.' },
};
export const freeBuildOpen = (S: any) => !!S && Array.isArray(S.chDone) && S.chDone.includes(5);

export function installFreeBuild(api: FreeApi): void {
  const t = () => T[api.S()?.lang === 'en' ? 'en' : 'da'];
  const inv = () => api.S().inv;
  const shown = () => freeBuildOpen(api.S());
  const single = (k: string, costTxt: () => string, cost: Record<string, number>) => ({
    get label() { return (t() as any)[k]; }, show: shown, avail: shown, cost: costTxt,
    info: (_r: Rect, ri: { bad: number }) => {
      const ok = Object.entries(cost).every(([res, n]) => (inv()[res] || 0) >= n);
      return { html: ri.bad ? `<div class="bad">${t().taken}</div>` : ok ? `<div class="ok">${costTxt()}</div>` : `<div class="bad">${t().tooFew} ${costTxt()}</div>`, can: !ri.bad && ok };
    },
    place: (r: Rect) => { for (const [res, n] of Object.entries(cost)) inv()[res] -= n; api.addEnt({ k, x: r.x, y: r.y }); },
  });
  api.BUILDS.bench = single('bench', () => t().costBench, { braedt: 2 });
  api.BUILDS.lantern = single('lantern', () => t().costLantern, { braedt: 1, sten: 1 });
  api.BUILDS.flag = single('flag', () => t().costFlag, { braedt: 1 });
  api.BUILDS.flowerbed = {
    get label() { return t().flowerbed; }, size: true, max: 6, show: shown, avail: shown,
    info: (r: Rect, ri: { bad: number; a: number }) => ({ html: ri.bad ? `<div class="bad">${t().taken}</div>` : `<div class="ok">${t().bed(api.aTxt(r), ri.a)}</div>`, can: !ri.bad }),
    place: (r: Rect) => api.addEnt({ k: 'flowerbed', x: r.x, y: r.y, w: r.w, h: r.h, seed: r.x * 31 + r.y }),
  };
  api.BUILDS.path = {
    get label() { return t().path; }, size: true, max: 8, show: shown, avail: shown,
    info: (r: Rect, ri: { bad: number; a: number }) => {
      const ok = (inv().sten || 0) >= ri.a;
      return { html: ri.bad ? `<div class="bad">${t().taken}</div>` : `<div class="${ok ? 'ok' : 'bad'}">${t().pathInfo(api.aTxt(r), ri.a, inv().sten || 0)}</div>`, can: !ri.bad && ok };
    },
    place: (r: Rect, ri: { a: number }) => { inv().sten -= ri.a; api.addEnt({ k: 'path', x: r.x, y: r.y, w: r.w, h: r.h, seed: r.x * 17 + r.y }); },
  };
  const A = api.at;
  api.KINDS.bench = { use: () => api.say('Pip', t().benchUse), draw: (e: Ent) => A(e.x, e.y, (c) => SB.bench(c)) };
  api.KINDS.lantern = { light: () => (api.isNight() ? 2.6 : 0), draw: (e: Ent) => A(e.x, e.y, (c) => SB.lantern(c, api.isNight(), api.tNow())) };
  api.KINDS.flag = { draw: (e: Ent) => A(e.x, e.y, (c) => SB.flag(c, api.S().color || '#e8833a', api.tNow() + e.x)) };
  api.KINDS.flowerbed = { flat: true, block: () => false, draw: (e: Ent) => A(e.x, e.y, (c) => SB.flowerbed(c, e.w!, e.h!, e.seed!)) };
  api.KINDS.path = { flat: true, walk: true, block: () => false, draw: (e: Ent) => A(e.x, e.y, (c) => SB.path(c, e.w!, e.h!, e.seed!)) };
  // say hello once when free building opens
  api.HOOKS.tick.push(() => { const S = api.S(); if (freeBuildOpen(S) && !S.freeHello) { S.freeHello = true; setTimeout(() => api.say('Pip', t().hello), 4000); } });
}
