/**
 * Puts tools and island events into the running game: the Tools button and window,
 * the supply boat, the whale and the storm (rain, wind and warning).
 */
import * as SB from '../render/storybook.ts';
import { toolsHtml, toolsOpen, upgrade, toolText, type ToolId } from './tools.ts';
import { startEvent, activeEvent, seaSpot, evText, boatHtml, trade, offers, eventsOpen } from './events.ts';
import { DUSK } from '../engine/time.ts';
import { done as D } from '../i18n/done.ts';
import { chalListHtml, chalHtml, chalSet, chalTest, anyChalOpen, chalText, CHAL_STARS, type ChalId } from './challenges.ts';
/* eslint-disable @typescript-eslint/no-explicit-any */

export interface LifeApi {
  S: () => any; ACT: Record<string, (b: any) => void>; HOOKS: { morning: any[]; tick: any[]; overlay: any[]; bookActs: any[] };
  openModal: (k: string, html: string) => void; modal: () => string | null; say: (who: string, text: string) => void;
  sfx: (k: string) => void; stars: (id: string, txt: string) => void; unlock: (id: string, data?: any) => void; CON: any[];
  at: (x: number, y: number, fn: (c: CanvasRenderingContext2D) => void) => void; tNow: () => number; isOpen: (x: number, y: number) => boolean;
  camp: { x: number; y: number }; save: () => void;
}

const WHALE_PAGE = {
  da: { t: 'Hvalen', txt: 'Hvaler lever i havet, men de er ikke fisk. De er pattedyr ligesom os: de føder levende unger og trækker vejret med lunger. Derfor skal hvalen op til overfladen for at få luft. Når den puster ud gennem blåsthullet, ser man en sky af damp og vanddråber.' },
  en: { t: 'The whale', txt: 'Whales live in the sea, but they are not fish. They are mammals like us: they give birth to live young and breathe with lungs. That is why a whale has to come up to the surface for air. When it breathes out through its blowhole, you see a cloud of mist and water droplets.' },
};

export function installIslandLife(api: LifeApi): { stormK: () => number } {
  const S = api.S, L = () => (S()?.lang === 'en' ? 'en' : 'da');
  const say0 = api.say; api = { ...api, say: (w: string, x: string) => say0(w, D(x)) };

  /* ---------- tools ---------- */
  const btn = document.getElementById('toolsBtn');
  api.ACT.tools = () => api.openModal('tools', toolsHtml(S(), L()));
  api.ACT.toolup = (b) => {
    const id = b.dataset.id as ToolId;
    if (!upgrade(S(), id)) return;
    api.sfx('win');
    const lv = S().tools[id], name = toolText(L()).names[id][lv];
    if (lv === 2 && (['axe', 'pick', 'basket'] as ToolId[]).every((k) => S().tools[k] === 2)) api.stars('alt-vaerktoej', 'Det bedste værktøj');
    api.openModal('tools', toolsHtml(S(), L(), toolText(L()).done(name)));
    api.save();
  };
  // the button follows the game state even while a window is open (the game clock is paused then)
  const syncBtn = () => { const s = S(); const open = !!s && toolsOpen(s); if (btn && btn.hidden === open) btn.hidden = !open; };
  setInterval(syncBtn, 400);
  api.HOOKS.tick.push(() => {
    const s = S(); if (!s) return;
    const open = toolsOpen(s);
    syncBtn();
    if (open && !s.toolHello && !api.modal()) {
      s.toolHello = true;
      api.say('Pip', L() === 'en' ? 'New: the Tools button! With planks, stones and shells you can make your axe, pickaxe and basket better, so gathering goes faster.'
        : 'Nyt: Værktøj-knappen! Med brædder, sten og skaller kan du gøre øksen, hakken og kurven bedre, så det går hurtigere at samle.');
    }
  });

  /* ---------- the whale's page in the field journal ---------- */
  api.CON.push({ ch: 1, id: 'hval', get t() { return D(WHALE_PAGE[L()].t); }, txt: () => WHALE_PAGE[L()].txt,
    svg: '<path d="M30 70c20-30 110-34 140-8-10 4-14 10-12 18-30 14-100 14-128-10z" fill="#3d5568" stroke="#1f2a2e" stroke-width="3"/><circle cx="52" cy="62" r="3" fill="#1f2a2e"/><path d="M60 46c-2-14-8-22-16-26M60 46c2-14 8-22 16-26M60 46v-30" stroke="#6aaed6" stroke-width="3" fill="none"/><path d="M10 92q20-8 40 0t40 0 40 0 40 0" stroke="#2f7fb0" stroke-width="3" fill="none"/>' });

  /* ---------- events start in the morning ---------- */
  api.HOOKS.morning.push(() => {
    const s = S(), ev = startEvent(s, s.day), t = evText(L());
    if (!ev) return '';
    return D(ev.id === 'storm' ? t.stormWarn : ev.id === 'boat' ? t.boatHello : t.whaleHello);
  });

  let boatSpot: ReturnType<typeof seaSpot> | undefined, whaleSpot: ReturnType<typeof seaSpot> | undefined;
  const boatAt = () => (boatSpot === undefined ? (boatSpot = seaSpot(api.camp, 0)) : boatSpot);
  const whaleAt = () => (whaleSpot === undefined ? (whaleSpot = seaSpot(api.camp, 2)) : whaleSpot);
  const boatHere = () => { const s = S(); return !!activeEvent(s, 'boat') && s.dayT < DUSK && !!boatAt(); };
  const whaleHere = () => { const s = S(); return !!activeEvent(s, 'whale') && s.dayT < DUSK && !!whaleAt(); };

  /* ---------- supply boat ---------- */
  let pick = [0, 0, 0];
  const openBoat = (note = '') => api.openModal('boat', boatHtml(S(), L(), pick, note));
  api.ACT.boatn = (b) => { const i = +b.dataset.i; pick[i] = Math.max(0, (pick[i] || 0) + +b.dataset.d); openBoat(); };
  api.ACT.boatgo = (b) => {
    const i = +b.dataset.i;
    if (!trade(S(), i, pick[i])) return;
    api.sfx('pick'); pick = [0, 0, 0];
    api.stars('baad', 'Handlede med båden');
    api.save(); openBoat(evText(L()).traded);
  };
  const useBoat = () => { pick = [0, 0, 0]; openBoat(); };

  /* ---------- whale ---------- */
  const seeWhale = () => {
    const s = S(), ev = activeEvent(s, 'whale');
    if (!ev || ev.seen) return;
    ev.seen = true; s.whales = (s.whales || 0) + 1;
    api.say('Pip', evText(L()).whaleSeen); api.sfx('win');
    api.stars('hval', 'Så en hval');
    api.unlock('hval');
  };

  const tick: any = () => {
    const s = S(); if (!s) return;
    if (whaleHere()) { const w = whaleAt()!; if (Math.hypot(s.px - (w.shore.x + 0.5), s.py - (w.shore.y + 0.5)) < 4.5 && api.isOpen(w.sea.x, w.sea.y)) seeWhale(); }
    const st = activeEvent(s, 'storm');
    if (st && !(st as any).told && s.dayT >= DUSK - 90 && !api.modal()) { (st as any).told = true; api.say('Pip', evText(L()).stormNow); }
  };
  tick.draw = (list: any[]) => {
    const t = api.tNow();
    if (boatHere()) { const b = boatAt()!; list.push({ y: b.sea.y + 0.9, f: () => api.at(b.sea.x - 0.5, b.sea.y - 0.2, (c) => SB.boat(c, t)) }); }
    if (whaleHere()) { const w = whaleAt()!; list.push({ y: w.sea.y, f: () => api.at(w.sea.x - 1.1, w.sea.y - 0.85, (c) => { c.scale(1.6, 1.6); SB.whale(c, t); }) }); }
  };
  tick.at = (x: number, y: number) => {
    if (boatHere()) { const b = boatAt()!; if ((x === b.sea.x || x === b.sea.x + 1) && Math.abs(y - b.sea.y) <= 1 || (x === b.shore.x && y === b.shore.y)) return { k: 'boat', tiles: [[b.shore.x, b.shore.y]], use: useBoat }; }
    if (whaleHere()) { const w = whaleAt()!; if (Math.abs(x - w.sea.x) <= 1 && Math.abs(y - w.sea.y) <= 1) return { k: 'whale', tiles: [[w.shore.x, w.shore.y]], use: seeWhale }; }
    return null;
  };
  api.HOOKS.tick.push(tick);

  /* ---------- storm on screen ---------- */
  const stormK = () => {
    const s = S(); if (!s || !activeEvent(s, 'storm')) return 0;
    return Math.max(0, Math.min(1, (s.dayT - (DUSK - 90)) / 60));
  };
  api.HOOKS.overlay.push((c: CanvasRenderingContext2D, vw: number, vh: number) => {
    const k = stormK(); if (k > 0) SB.storm(c, vw, vh, api.tNow(), k, document.body.classList.contains('calm'));
  });
  /* ---------- challenges (from the field journal) ---------- */
  api.HOOKS.bookActs.push(() => (anyChalOpen(S()) ? `<button data-act="challenges">${chalText(L()).title}</button>` : ''));
  api.ACT.challenges = () => api.openModal('challenges', chalListHtml(S(), L()));
  api.ACT.chal = (b) => api.openModal('challenge', chalHtml(S(), b.dataset.id as ChalId, L()));
  api.ACT.chset = (b) => { if (chalSet(S(), b.dataset.id as ChalId, b.dataset.k, +b.dataset.v)) { api.sfx('pick'); api.openModal('challenge', chalHtml(S(), b.dataset.id as ChalId, L())); } };
  api.ACT.chtest = (b) => {
    const id = b.dataset.id as ChalId, first = chalTest(S(), id, L());
    api.sfx(S().chal[id].ok ? 'win' : 'creak');
    if (first) api.stars('udf-' + id, CHAL_STARS[id]);
    api.save(); api.openModal('challenge', chalHtml(S(), id, L()));
  };
  // keep `offers`/`eventsOpen` reachable for the debug hook and tests
  (api as any).offers = offers; (api as any).eventsOpen = eventsOpen;
  return { stormK };
}
