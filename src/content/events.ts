/**
 * Island events: a storm to prepare for, a supply boat that trades, and a whale to spot.
 * The day an event happens is decided by the day number alone, so it is the same on every device
 * and easy to test. Events start after chapter 1, when the child knows the basics.
 */
import { ter, T, W, H, I } from '../world/island.ts';
/* eslint-disable @typescript-eslint/no-explicit-any */
export type EventId = 'storm' | 'boat' | 'whale';
export interface Ev { id: EventId; day: number; trades?: number; seen?: boolean }

export const STORM_COLD = 4; // the storm wind makes the night 4 degrees colder
export const STORM_LOGS = 4; // a fire that lasts a stormy night needs 4 logs instead of 2
export const BOAT_TRADES = 5; // the boat has goods for 5 trades

export const eventsOpen = (S: any) => !!S && Array.isArray(S.chDone) && S.chDone.includes(1);

/** Which event (if any) happens on `day`. Storm wins over boat, boat wins over whale. */
export function eventFor(S: any, day: number): EventId | null {
  if (!eventsOpen(S) || day < 3) return null;
  if (day % 6 === 0) return 'storm';
  if (day % 4 === 2) return 'boat';
  if (day % 5 === 3) return 'whale';
  return null;
}
export function startEvent(S: any, day: number): Ev | null {
  const id = eventFor(S, day);
  S.ev = id ? { id, day, ...(id === 'boat' ? { trades: BOAT_TRADES } : {}) } : null;
  return S.ev;
}
export const activeEvent = (S: any, id: EventId): Ev | null => (S && S.ev && S.ev.id === id && S.ev.day === S.day ? S.ev : null);

/** The fire on a stormy night: enough logs keep it burning all night; too few and it goes out halfway. */
export function stormFire(logs: number): { use: number; heat: number; full: boolean } {
  if (logs >= STORM_LOGS) return { use: STORM_LOGS, heat: 6, full: true };
  if (logs >= 2) return { use: logs, heat: 3, full: false };
  return { use: 0, heat: 0, full: false };
}

/* ---------- supply boat ---------- */
export interface Offer { give: string; gn: number; get: string; nn: number }
const RATES: Record<number, [number, number][]> = {
  // [give, get] for: shells→planks, stones→berries, logs→shells
  2: [[2, 1], [1, 2], [2, 1]],
  3: [[3, 2], [2, 5], [3, 2]],
  4: [[4, 3], [3, 7], [5, 3]],
  5: [[5, 4], [4, 9], [5, 3]],
};
export function offers(grade: number): Offer[] {
  const r = RATES[Math.max(2, Math.min(5, grade))];
  return [
    { give: 'skal', gn: r[0][0], get: 'braedt', nn: r[0][1] },
    { give: 'sten', gn: r[1][0], get: 'baer', nn: r[1][1] },
    { give: 'stamme', gn: r[2][0], get: 'skal', nn: r[2][1] },
  ];
}
/** How many times the child can make this trade right now. */
export const maxTrades = (S: any, o: Offer) => Math.min(activeEvent(S, 'boat')?.trades ?? 0, Math.floor((S.inv[o.give] || 0) / o.gn));
export function trade(S: any, i: number, times: number): boolean {
  const ev = activeEvent(S, 'boat'), o = offers(S.grade)[i];
  if (!ev || !o || times < 1 || times > maxTrades(S, o)) return false;
  S.inv[o.give] -= o.gn * times;
  S.inv[o.get] = (S.inv[o.get] || 0) + o.nn * times;
  ev.trades! -= times;
  return true;
}

/* ---------- places on the map ---------- */
const isSea = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && ter[I(x, y)] === T.SEA;
const isLand = (x: number, y: number) => x >= 0 && y >= 0 && x < W && y < H && ![T.SEA, T.LAKE, T.RIVER, T.LAVA, T.CRATER, T.CLIFF].includes(ter[I(x, y)] as any);
/** The sea tile nearest `from` that has at least `open` tiles of sea around it in every direction, plus the land tile to stand on. */
export function seaSpot(from: { x: number; y: number }, open: number): { sea: { x: number; y: number }; shore: { x: number; y: number } } | null {
  let best: { x: number; y: number } | null = null, bd = 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isSea(x, y)) continue;
    let ok = true;
    for (let dy = -open; dy <= open && ok; dy++) for (let dx = -open; dx <= open; dx++) if (Math.hypot(dx, dy) <= open && !isSea(x + dx, y + dy)) { ok = false; break; }
    if (!ok) continue;
    const d = Math.hypot(x - from.x, y - from.y);
    if (d < bd) { bd = d; best = { x, y }; }
  }
  if (!best) return null;
  let shore: { x: number; y: number } | null = null, sd = 1e9;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!isLand(x, y)) continue;
    const d = Math.hypot(x - best.x, y - best.y);
    if (d < sd) { sd = d; shore = { x, y }; }
  }
  return shore ? { sea: best, shore } : null;
}

/* ---------- words ---------- */
const TX = {
  da: {
    stormWarn: `Pas på! Jeg kan mærke, at lufttrykket falder. I aften kommer der storm, og så bliver natten ${STORM_COLD} grader koldere. Et bål skal have ${STORM_LOGS} stammer for at brænde hele natten. Saml brænde, før det bliver mørkt.`,
    stormNow: 'Stormen er her! Gå hjem i ly.',
    stormNight: (n: number) => `Storm: −${n}`,
    fireFull: `Bålet havde ${STORM_LOGS} stammer og brændte hele natten: +6.`, fireHalf: 'Bålet havde for lidt brænde og gik ud midt om natten: kun +3.', fireNone: 'Der var ikke brænde nok til bålet i stormen.',
    boatHello: 'Se! Forsyningsbåden ligger ved kysten i dag. Kaptajnen vil gerne bytte. Gå ned til båden.',
    boat: 'Forsyningsbåden', boatIntro: (n: number) => `Kaptajn Ruth bytter, indtil båden sejler i aften. Hun har varer til ${n} bytter mere.`,
    give: 'Du giver', get: 'Du får', times: 'Antal gange', doTrade: 'Byt', none: 'Båden er tom. Den kommer igen en anden dag.',
    have: (n: number, w: string) => `Du har ${n} ${w}.`, traded: 'Byttet!', close: 'Farvel', boatGone: 'Båden sejlede videre. Den kommer igen om nogle dage.',
    whaleHello: 'Jeg hørte en lyd ude fra havet! Gå ned til kysten og kig efter noget stort.', whaleSeen: 'Se! En hval! Den kommer op for at trække vejret.',
    captain: 'Kaptajn Ruth',
    res: { skal: 'skaller', braedt: 'brædder', sten: 'sten', baer: 'bær', stamme: 'stammer' } as Record<string, string>,
  },
  en: {
    stormWarn: `Watch out! I can feel the air pressure dropping. A storm is coming tonight, and the night will be ${STORM_COLD} degrees colder. A fire needs ${STORM_LOGS} logs to burn all night. Gather firewood before dark.`,
    stormNow: 'The storm is here! Go home to shelter.',
    stormNight: (n: number) => `Storm: −${n}`,
    fireFull: `The fire had ${STORM_LOGS} logs and burned all night: +6.`, fireHalf: 'The fire had too little wood and went out in the middle of the night: only +3.', fireNone: 'There wasn’t enough wood for the fire in the storm.',
    boatHello: 'Look! The supply boat is at the coast today. The captain wants to trade. Walk down to the boat.',
    boat: 'The supply boat', boatIntro: (n: number) => `Captain Ruth trades until the boat leaves tonight. She has goods for ${n} more trades.`,
    give: 'You give', get: 'You get', times: 'Number of times', doTrade: 'Trade', none: 'The boat is empty. It will come back another day.',
    have: (n: number, w: string) => `You have ${n} ${w}.`, traded: 'Traded!', close: 'Goodbye', boatGone: 'The boat sailed on. It will come back in a few days.',
    whaleHello: 'I heard a sound out at sea! Go down to the coast and look for something big.', whaleSeen: 'Look! A whale! It comes up to breathe.',
    captain: 'Captain Ruth',
    res: { skal: 'shells', braedt: 'planks', sten: 'stones', baer: 'berries', stamme: 'logs' } as Record<string, string>,
  },
};
export const evText = (lang: string) => TX[lang === 'en' ? 'en' : 'da'];

/** The trading window. `pick[i]` is how many times the child has chosen for offer i. */
export function boatHtml(S: any, lang: string, pick: number[], note = ''): string {
  const t = evText(lang), ev = activeEvent(S, 'boat'), left = ev?.trades ?? 0;
  if (!ev || left <= 0) return `<h2>${t.boat}</h2><p>${t.none}</p><div class="acts"><button class="pri" data-act="close">${t.close}</button></div>`;
  const rows = offers(S.grade).map((o, i) => {
    const mx = maxTrades(S, o), n = Math.min(pick[i] || 0, mx), R = (k: string) => t.res[k];
    const calc = n ? (S.grade <= 2 ? `${Array(n).fill(o.gn).join(' + ')} = ${n * o.gn} ${R(o.give)} → ${Array(n).fill(o.nn).join(' + ')} = ${n * o.nn} ${R(o.get)}`
      : `${n} × ${o.gn} = ${n * o.gn} ${R(o.give)} → ${n} × ${o.nn} = ${n * o.nn} ${R(o.get)}`) : t.have(S.inv[o.give] || 0, R(o.give));
    return `<div class="trade"><div class="deal"><b>${o.gn} ${R(o.give)}</b> → <b>${o.nn} ${R(o.get)}</b></div>
      <div class="row"><span>${t.times}:</span><button class="sm" data-act="boatn" data-i="${i}" data-d="-1" ${n > 0 ? '' : 'disabled'} aria-label="−">−</button><b class="cnt">${n}</b><button class="sm" data-act="boatn" data-i="${i}" data-d="1" ${n < mx ? '' : 'disabled'} aria-label="+">+</button>
      <button class="${n ? 'pri' : ''}" data-act="boatgo" data-i="${i}" ${n ? '' : 'disabled'}>${t.doTrade}</button></div><div class="calc">${calc}</div></div>`;
  }).join('');
  return `<h2>${t.boat}</h2><p>${t.boatIntro(left)}</p>${note ? `<p class="ok">${note}</p>` : ''}${rows}<div class="acts"><button data-act="close">${t.close}</button></div>`;
}
