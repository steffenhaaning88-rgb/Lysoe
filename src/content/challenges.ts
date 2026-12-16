/**
 * Challenges: one harder version of a puzzle per chapter, opened from the field journal once that chapter is done.
 * Each has a clear target ("hold the double load with as little material as possible") and gives a star.
 * The targets are computed from the same rules as the puzzles (src/puzzles/rules.ts), so they always have an answer.
 */
import { bridgeHolds, bridgeCost, bridgeSpans, spanCapacity, leverLifts, powerBudget, raftCapacity, PUMICE_KG, MAX_PUMICE, fishYears, BRIDGE_WIDTH } from '../puzzles/rules.ts';
import { GRADES, type Grade, type GradeData } from './grades.ts';
/* eslint-disable @typescript-eslint/no-explicit-any */

export type ChalId = 'bro' | 'sten' | 'strom' | 'flaade' | 'fisk' | 'storm' | 'dyk';
export const CHAL_IDS: ChalId[] = ['bro', 'sten', 'strom', 'flaade', 'fisk', 'storm', 'dyk'];
export const CHAL_CH: Record<ChalId, number> = { bro: 1, sten: 2, strom: 3, flaade: 4, fisk: 5, storm: 6, dyk: 7 };
const G = (grade: number): GradeData => GRADES[Math.max(2, Math.min(5, grade)) as Grade];
const r10 = (x: number) => Math.round(x / 10) * 10, r5 = (x: number) => Math.round(x / 5) * 5;

/* ---------- the numbers and the best answers ---------- */
export const bridgeLoad = (g: number) => G(g).W * 2;
/** The fewest pillars + braces that carry the double load (material = 6 + 2 per pillar or brace). */
export function bridgeBest(g: number): { pillars: number[]; braces: string[]; pieces: number } {
  let best = { pillars: [] as number[], braces: [] as string[], pieces: 1e9 };
  for (let m = 0; m < 32; m++) {
    const pillars = [1, 2, 3, 4, 5].filter((_, i) => m & (1 << i)), spans = bridgeSpans(pillars);
    for (let bm = 0; bm < 1 << spans.length; bm++) {
      const braces = spans.filter((_, i) => bm & (1 << i)).map((s) => s.join('-'));
      const pieces = pieces_(pillars, braces);
      if (pieces < best.pieces && bridgeHolds(bridgeLoad(g), G(g).base, pillars, braces).ok) best = { pillars, braces, pieces };
    }
  }
  return best;
}
const pieces_ = (pillars: number[], braces: string[]) => { const c = bridgeCost(pillars, braces); return c.braedt + c.sten; };

/** A stone so heavy that only one pivot position on the 10 m pole moves it. */
export const leverStone = (g: number) => r10(G(g).F * 6.5);
export const leverAnswers = (g: number) => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((p) => leverLifts(leverStone(g), G(g).F, p));

export const powerNeed = (g: number) => G(g).need * 2;
export const POWER_MAX = { s: 10, w: 6, b: 8 };
export function powerBest(g: number): number {
  let best = 1e9;
  for (let s = 0; s <= POWER_MAX.s; s++) for (let w = 0; w <= POWER_MAX.w; w++) for (let b = 0; b <= POWER_MAX.b; b++)
    if (powerBudget(s, w, b, G(g)).night >= powerNeed(g)) best = Math.min(best, s + w + b);
  return best;
}

export const raftLoad = (g: number) => r5(G(g).raft.load * 1.5);
export const raftLogs = (g: number) => Math.max(1, Math.floor(raftLoad(g) / G(g).raft.cap) - 1);
export const raftBest = (g: number) => Math.max(0, Math.ceil((raftLoad(g) - raftLogs(g) * G(g).raft.cap) / PUMICE_KG));

export const FISH_YEARS = 10;
export const fishOk = (g: number, c: number) => fishYears(G(g).fish, c, FISH_YEARS).every((v) => v >= G(g).fish.start);
export function fishBest(g: number): number { let c = 0; while (fishOk(g, c + 1) && c < 1000) c++; return c; }

/** Ch. 6: how many turns in 10 s the anemometer makes in a storm. */
export const stormData = (g: number) => (g >= 4 ? { m: 2, speed: 25 } : { m: 1, speed: 10 });
export const stormTurns = (g: number) => (stormData(g).speed * 10) / stormData(g).m;
/** Ch. 7: the bell can stand a pressure of `max`; how deep can it go? (pressure = 1 + depth ÷ 10) */
export const diveMax = (g: number) => (g >= 4 ? 4.5 : 4);
export const diveDepth = (g: number) => (diveMax(g) - 1) * 10;

/* ---------- state ---------- */
export interface ChalState { done?: boolean; tries?: number; pillars?: number[]; braces?: string[]; p?: number; s?: number; w?: number; b?: number; pumice?: number; c?: number; msg?: string; ok?: boolean; tested?: boolean }
export const chalOpen = (S: any, id: ChalId) => !!S && Array.isArray(S.chDone) && S.chDone.includes(CHAL_CH[id]);
export const anyChalOpen = (S: any) => CHAL_IDS.some((id) => chalOpen(S, id));
const st = (S: any, id: ChalId): ChalState => ((S.chal ||= {})[id] ||= {});

/* ---------- words ---------- */
const TX = {
  da: {
    title: 'Udfordringer', intro: 'Sværere udgaver af øens opgaver. Hver udfordring giver en opdagelsesstjerne.', done: 'Klaret', try: 'Prøv', back: 'Tilbage', close: 'Luk', test: 'Test',
    locked: (c: number) => `Åbner, når kapitel ${c} er klaret.`, right: 'Udfordringen er klaret!',
    names: { bro: 'Den billigste bro', sten: 'Den tunge kampesten', strom: 'Strøm til dobbelt så mange lamper', flaade: 'Flåden med den tunge last', fisk: 'Fisk i 10 år', storm: 'Vindmåleren i stormen', dyk: 'Det dybeste dyk' },
    storm: (sp: number, m: number) => `Stormen blæser ${sp} meter i sekundet. Hver omgang på vindmåleren er ${m} meter. Hvor mange omgange drejer kopperne på 10 sekunder?`, turns: 'Omgange på 10 sekunder', stormFew: 'For få – så blæser det mindre end stormen.', stormMany: 'For mange – så blæser det mere end stormen.',
    dyk: (mx: string) => `Dykkerklokken kan tåle et tryk på højst ${mx}. Trykket er 1 ved overfladen og bliver 1 større for hver 10 meter. Hvor dybt kan den dykke?`, metres: 'Meter', dykFew: 'Klokken kan komme dybere endnu.', dykMany: 'For dybt – så bliver trykket for stort.',
    bro: (w: number, n: number) => `Trillebøren er fyldt dobbelt op og vejer nu ${w} kg. Byg en bro, der holder – med højst ${n} stykker materiale (brædder + sten).`,
    pillars: 'Støttepiller (meter fra bredden)', braces: 'Skråstag på stykket', pieces: (b: number, s: number) => `Materiale: ${b} brædder + ${s} sten = ${b + s} stykker`,
    broFail: 'Plask! Et stykke af broen var for svagt.', broMany: (n: number, m: number) => `Broen holdt, men den brugte ${n} stykker. Kan du klare det med ${m}?`,
    sten: (w: number, f: number) => `En endnu større sten vejer ${w} kg. Du kan stadig trykke med ${f} kg, og stangen er 10 meter. Der er kun én plads til omdrejningspunktet, hvor stenen flytter sig. Hvor?`,
    pivot: 'Omdrejningspunkt (meter fra stenen)', stenFail: 'Den rokker sig ikke.', stenSide: (a: string, b: string) => `Stenen: ${a}. Dig: ${b}.`,
    strom: (n: number, m: number) => `Om natten skal der bruges ${n} enheder strøm. Byg det med færrest mulige dele – højst ${m} i alt.`,
    powerHow: (a: number, c: number, w: number) => `Et solpanel giver ${a} om dagen, men strømmen skal gemmes i batterier – hvert batteri kan rumme ${c}. En vindmølle giver ${w} om natten.`,
    solar: 'Solpaneler', wind: 'Vindmøller', bat: 'Batterier', night: (n: number) => `Strøm om natten: ${n} enheder`,
    stromFew: (n: number) => `Det er ikke nok strøm. Der mangler ${n} enheder.`, stromMany: (n: number, m: number) => `Nok strøm! Men du brugte ${n} dele. Kan du klare det med ${m}?`,
    flaade: (l: number, n: number) => `Flåden skal bære ${l} kg, men der er kun ${n} stammer. Pimpsten er sjældne – brug så få som muligt.`,
    pumice: 'Pimpsten', cap: (c: number) => `Flåden kan bære ${c} kg`, sink: 'Flåden synker for dybt. Den skal kunne bære mere.', flaadeMany: (n: number) => `Flåden flyder! Men kan du klare dig med færre pimpsten end ${n}?`,
    fisk: (s: number) => `Der er ${s} sild i bugten. Hvor mange kan I fange hvert år i 10 år, uden at der til sidst er færre sild end i dag? Find det største tal.`,
    catch: 'Fangst pr. år', fiskFew: 'Bestanden holder! Men kan I fange endnu flere?', fiskMany: 'For mange. Til sidst er der færre sild end i dag.', years: 'år',
  },
  en: {
    title: 'Challenges', intro: 'Harder versions of the island’s tasks. Each challenge gives a discovery star.', done: 'Done', try: 'Try', back: 'Back', close: 'Close', test: 'Test',
    locked: (c: number) => `Opens when chapter ${c} is done.`, right: 'Challenge complete!',
    names: { bro: 'The cheapest bridge', sten: 'The heavy boulder', strom: 'Power for twice as many lamps', flaade: 'The raft with the heavy load', fisk: 'Fish for 10 years', storm: 'The anemometer in the storm', dyk: 'The deepest dive' },
    storm: (sp: number, m: number) => `The storm blows ${sp} metres per second. Each turn of the anemometer is ${m} metres. How many turns do the cups make in 10 seconds?`, turns: 'Turns in 10 seconds', stormFew: 'Too few – then the wind is weaker than the storm.', stormMany: 'Too many – then the wind is stronger than the storm.',
    dyk: (mx: string) => `The diving bell can stand a pressure of at most ${mx}. The pressure is 1 at the surface and grows by 1 for every 10 metres. How deep can it dive?`, metres: 'Metres', dykFew: 'The bell can go deeper still.', dykMany: 'Too deep – then the pressure is too big.',
    bro: (w: number, n: number) => `The wheelbarrow is twice as full and now weighs ${w} kg. Build a bridge that holds – with at most ${n} pieces of material (planks + stones).`,
    pillars: 'Pillars (metres from the bank)', braces: 'Brace on the piece', pieces: (b: number, s: number) => `Material: ${b} planks + ${s} stones = ${b + s} pieces`,
    broFail: 'Splash! A piece of the bridge was too weak.', broMany: (n: number, m: number) => `The bridge held, but it used ${n} pieces. Can you do it with ${m}?`,
    sten: (w: number, f: number) => `An even bigger stone weighs ${w} kg. You can still push with ${f} kg, and the pole is 10 metres. There is only one place for the pivot where the stone moves. Where?`,
    pivot: 'Pivot (metres from the stone)', stenFail: 'It doesn’t budge.', stenSide: (a: string, b: string) => `The stone: ${a}. You: ${b}.`,
    strom: (n: number, m: number) => `At night ${n} units of power are needed. Build it with as few parts as possible – at most ${m} in all.`,
    powerHow: (a: number, c: number, w: number) => `A solar panel gives ${a} during the day, but the power has to be stored in batteries – each battery holds ${c}. A wind turbine gives ${w} at night.`,
    solar: 'Solar panels', wind: 'Wind turbines', bat: 'Batteries', night: (n: number) => `Power at night: ${n} units`,
    stromFew: (n: number) => `That isn’t enough power. ${n} units are missing.`, stromMany: (n: number, m: number) => `Enough power! But you used ${n} parts. Can you do it with ${m}?`,
    flaade: (l: number, n: number) => `The raft must carry ${l} kg, but there are only ${n} logs. Pumice is rare – use as few as you can.`,
    pumice: 'Pumice', cap: (c: number) => `The raft can carry ${c} kg`, sink: 'The raft sinks too deep. It must carry more.', flaadeMany: (n: number) => `The raft floats! But can you manage with fewer pumice stones than ${n}?`,
    fisk: (s: number) => `There are ${s} herring in the bay. How many can you catch each year for 10 years without ending up with fewer herring than today? Find the biggest number.`,
    catch: 'Catch per year', fiskFew: 'The stock holds! But can you catch even more?', fiskMany: 'Too many. In the end there are fewer herring than today.', years: 'years',
  },
};
export const chalText = (lang: string) => TX[lang === 'en' ? 'en' : 'da'];
export const CHAL_STARS: Record<ChalId, string> = { bro: 'Udfordring: den billigste bro', sten: 'Udfordring: den tunge kampesten', strom: 'Udfordring: strøm til dobbelt så mange lamper', flaade: 'Udfordring: flåden med den tunge last', fisk: 'Udfordring: fisk i 10 år', storm: 'Udfordring: vindmåleren i stormen', dyk: 'Udfordring: det dybeste dyk' };

/* ---------- actions: change a control, or test ---------- */
/** Change one control. Returns false if nothing changed. */
export function chalSet(S: any, id: ChalId, key: string, val: number): boolean {
  const s = st(S, id); s.tested = false; s.msg = '';
  if (id === 'bro' && key === 'pillar') { const p = (s.pillars ||= []); const i = p.indexOf(val); if (i >= 0) p.splice(i, 1); else p.push(val); p.sort((a, b) => a - b); const ok = bridgeSpans(p).map((x) => x.join('-')); s.braces = (s.braces || []).filter((b) => ok.includes(b)); return true; }
  if (id === 'bro' && key === 'brace') { const sp = bridgeSpans(s.pillars || [])[val]; if (!sp) return false; const k = sp.join('-'), b = (s.braces ||= []); const i = b.indexOf(k); if (i >= 0) b.splice(i, 1); else b.push(k); return true; }
  if (id === 'sten' && key === 'p') { s.p = Math.max(1, Math.min(9, val)); return true; }
  const lim: Record<string, [number, number]> = { s: [0, POWER_MAX.s], w: [0, POWER_MAX.w], b: [0, POWER_MAX.b], pumice: [0, MAX_PUMICE], c: [0, 999] };
  if (id === 'dyk' && key === 'c') { s.c = Math.max(0, Math.min(100, (s.c || 0) + val)); return true; }
  if (key in lim) { (s as any)[key] = Math.max(lim[key][0], Math.min(lim[key][1], ((s as any)[key] || 0) + val)); return true; }
  return false;
}
/** Test the child's answer. Returns true when the challenge is solved (for the first time or again). */
export function chalTest(S: any, id: ChalId, lang = 'da'): boolean {
  const s = st(S, id), t = chalText(lang), g = S.grade || 3;
  s.tries = (s.tries || 0) + 1; s.tested = true;
  let ok = false;
  if (id === 'bro') {
    const p = s.pillars || [], b = s.braces || [], n = pieces_(p, b), best = bridgeBest(g).pieces;
    const holds = bridgeHolds(bridgeLoad(g), G(g).base, p, b).ok;
    ok = holds && n <= best; s.msg = !holds ? t.broFail : ok ? t.right : t.broMany(n, best);
  } else if (id === 'sten') {
    const p = s.p || 5; ok = leverLifts(leverStone(g), G(g).F, p);
    s.msg = ok ? t.right : `${t.stenFail} ${g >= 4 ? t.stenSide(`${leverStone(g)} × ${p} = ${leverStone(g) * p}`, `${G(g).F} × ${10 - p} = ${G(g).F * (10 - p)}`) : ''}`.trim();
  } else if (id === 'strom') {
    const pb = powerBudget(s.s || 0, s.w || 0, s.b || 0, G(g)), n = (s.s || 0) + (s.w || 0) + (s.b || 0), best = powerBest(g);
    ok = pb.night >= powerNeed(g) && n <= best; s.msg = pb.night < powerNeed(g) ? t.stromFew(powerNeed(g) - pb.night) : ok ? t.right : t.stromMany(n, best);
  } else if (id === 'flaade') {
    const cap = raftCapacity(raftLogs(g), s.pumice || 0, G(g).raft.cap), best = raftBest(g);
    ok = cap >= raftLoad(g) && (s.pumice || 0) <= best; s.msg = cap < raftLoad(g) ? t.sink : ok ? t.right : t.flaadeMany(s.pumice || 0);
  } else if (id === 'storm' || id === 'dyk') {
    const c = s.c || 0, want = id === 'storm' ? stormTurns(g) : diveDepth(g); ok = c === want;
    s.msg = ok ? t.right : c < want ? (id === 'storm' ? t.stormFew : t.dykFew) : (id === 'storm' ? t.stormMany : t.dykMany);
  } else if (id === 'fisk') {
    const c = s.c || 0, best = fishBest(g); ok = c === best;
    s.msg = ok ? t.right : fishOk(g, c) ? t.fiskFew : t.fiskMany;
  }
  s.ok = ok;
  const first = ok && !s.done;
  if (ok) s.done = true;
  return first;
}

/* ---------- drawings ---------- */
const INK = '#1f2a2e';
function bridgeSvg(S: any): string {
  const s = st(S, 'bro'), g = S.grade || 3, p = s.pillars || [], b = s.braces || [], u = 50, x0 = 30, deck = 56, load = bridgeLoad(g);
  const spans = bridgeSpans(p);
  let o = `<rect x="0" y="0" width="360" height="150" fill="#dff1f8"/><rect x="${x0}" y="96" width="${BRIDGE_WIDTH * u}" height="54" fill="#4f9cc4"/><rect x="0" y="${deck}" width="${x0}" height="94" fill="#8a6a44"/><rect x="${x0 + BRIDGE_WIDTH * u}" y="${deck}" width="${x0}" height="94" fill="#8a6a44"/>`;
  spans.forEach(([a, c], i) => {
    const cap = spanCapacity(G(g).base, a, c, b.includes(`${a}-${c}`)), weak = s.tested && cap < load, X = x0 + a * u, Wd = (c - a) * u;
    o += `<rect x="${X + 1}" y="${deck}" width="${Wd - 2}" height="10" rx="2" fill="${weak ? '#e5533d' : '#b07c4a'}" stroke="${INK}" stroke-width="1.5"/>`;
    if (b.includes(`${a}-${c}`)) o += `<path d="M${X + 4} ${deck + 10}L${X + Wd / 2} ${deck + 34}L${X + Wd - 4} ${deck + 10}" stroke="${INK}" stroke-width="3" fill="none"/>`;
    if (g >= 4) o += `<text x="${X + Wd / 2}" y="${deck - 6}" font-size="11" text-anchor="middle" fill="${INK}">${Math.round(cap)} kg</text>`;
  });
  for (const q of p) o += `<rect x="${x0 + q * u - 5}" y="${deck + 10}" width="10" height="84" fill="#8a8f96" stroke="${INK}" stroke-width="1.5"/>`;
  for (let m = 0; m <= BRIDGE_WIDTH; m++) o += `<text x="${x0 + m * u}" y="146" font-size="10" text-anchor="middle" fill="#fff">${m}</text>`;
  return `<svg class="chsvg" viewBox="0 0 360 150" role="img">${o}</svg>`;
}
function leverSvg(S: any): string {
  const s = st(S, 'sten'), p = s.p || 5, L = 280, x0 = 40, fx = x0 + (L * p) / 10, ok = s.tested && s.ok;
  const ang = ok ? 10 : 0;
  return `<svg class="chsvg" viewBox="0 0 360 140" role="img"><rect width="360" height="140" fill="#eef6e6"/><rect y="112" width="360" height="28" fill="#5b8f45"/>
  <path d="M${fx} 92l14 20h-28z" fill="#7d838a" stroke="${INK}" stroke-width="1.5"/>
  <g transform="rotate(${ang} ${fx} 92)"><rect x="${x0}" y="86" width="${L}" height="10" fill="#a8733f" stroke="${INK}" stroke-width="1.5"/>
  ${Array.from({ length: 11 }, (_, i) => `<rect x="${x0 + (L * i) / 10 - 1}" y="86" width="2" height="10" fill="${INK}"/>`).join('')}
  <circle cx="${x0 + 18}" cy="${62}" r="26" fill="#6d737a" stroke="${INK}" stroke-width="2"/></g>
  <text x="${(x0 + fx) / 2}" y="130" font-size="12" text-anchor="middle" fill="#fff">${p} m</text><text x="${(fx + x0 + L) / 2}" y="130" font-size="12" text-anchor="middle" fill="#fff">${10 - p} m</text></svg>`;
}
function powerSvg(S: any, lang: string): string {
  const s = st(S, 'strom'), g = S.grade || 3, pb = powerBudget(s.s || 0, s.w || 0, s.b || 0, G(g)), need = powerNeed(g), mx = Math.max(need, pb.night, 1) * 1.15;
  const bar = (y: number, v: number, col: string, lbl: string) => `<rect x="110" y="${y}" width="${(220 * v) / mx}" height="22" rx="4" fill="${col}" stroke="${INK}" stroke-width="1.5"/><text x="104" y="${y + 16}" font-size="12" text-anchor="end" fill="${INK}">${lbl}</text><text x="${116 + (220 * v) / mx}" y="${y + 16}" font-size="12" fill="${INK}">${v}</text>`;
  return `<svg class="chsvg" viewBox="0 0 360 96" role="img"><rect width="360" height="96" fill="#f6f1e2"/>${bar(14, pb.night, pb.night >= need ? '#7cc36e' : '#f2c230', lang === 'en' ? 'Power' : 'Strøm')}${bar(54, need, '#cfd6dc', lang === 'en' ? 'Needed' : 'Behov')}<path d="M${110 + (220 * need) / mx} 8v80" stroke="#e5533d" stroke-dasharray="4 3" stroke-width="2"/></svg>`;
}
function raftSvg(S: any): string {
  const s = st(S, 'flaade'), g = S.grade || 3, cap = raftCapacity(raftLogs(g), s.pumice || 0, G(g).raft.cap), load = raftLoad(g);
  const sink = Math.max(-6, Math.min(26, (load / Math.max(1, cap)) * 18 - 4)), logs = raftLogs(g), w = Math.min(28, 260 / logs);
  let o = `<rect width="360" height="130" fill="#dff1f8"/><rect y="70" width="360" height="60" fill="#4f9cc4"/><g transform="translate(0 ${sink})">`;
  for (let i = 0; i < logs; i++) o += `<rect x="${180 - (logs * w) / 2 + i * w}" y="58" width="${w - 2}" height="16" rx="7" fill="#9b6a3c" stroke="${INK}" stroke-width="1.5"/>`;
  for (let i = 0; i < (s.pumice || 0); i++) o += `<circle cx="${180 - ((s.pumice || 0) * 16) / 2 + i * 16 + 8}" cy="80" r="7" fill="#e8e2d0" stroke="${INK}" stroke-width="1.5"/>`;
  o += `<rect x="150" y="30" width="60" height="28" rx="3" fill="#c9a063" stroke="${INK}" stroke-width="1.5"/><text x="180" y="49" font-size="12" text-anchor="middle" fill="${INK}">${load} kg</text></g>`;
  return `<svg class="chsvg" viewBox="0 0 360 130" role="img">${o}</svg>`;
}
function fishSvg(S: any, lang: string): string {
  const s = st(S, 'fisk'), g = S.grade || 3, f = G(g).fish, ys = fishYears(f, s.c || 0, FISH_YEARS), mx = Math.max(...ys, f.start) * 1.1;
  const bw = 300 / ys.length;
  let o = `<rect width="360" height="140" fill="#eaf4f8"/><path d="M40 ${120 - (100 * f.start) / mx}H350" stroke="#e5533d" stroke-dasharray="4 3" stroke-width="2"/>`;
  ys.forEach((v, i) => { const h = (100 * v) / mx; o += `<rect x="${44 + i * bw}" y="${120 - h}" width="${bw - 4}" height="${h}" fill="${v >= f.start ? '#5aa1c9' : '#f2a33a'}" stroke="${INK}" stroke-width="1"/><text x="${44 + i * bw + bw / 2 - 2}" y="134" font-size="9" text-anchor="middle" fill="${INK}">${i}</text>`; });
  o += `<text x="36" y="${124 - (100 * f.start) / mx}" font-size="10" text-anchor="end" fill="${INK}">${f.start}</text><text x="350" y="12" font-size="10" text-anchor="end" fill="${INK}">${chalText(lang).years} →</text>`;
  return `<svg class="chsvg" viewBox="0 0 360 140" role="img">${o}</svg>`;
}

/* ---------- windows ---------- */
export function chalListHtml(S: any, lang: string): string {
  const t = chalText(lang);
  const rows = CHAL_IDS.map((id) => {
    const open = chalOpen(S, id), done = !!S.chal?.[id]?.done;
    return `<div class="chrow"><div><b>${CHAL_CH[id]}. ${t.names[id]}</b>${!open ? `<div class="small">${t.locked(CHAL_CH[id])}</div>` : ''}</div>${done ? `<span class="ok">★ ${t.done}</span>` : ''}${open ? `<button class="${done ? '' : 'pri'}" data-act="chal" data-id="${id}">${t.try}</button>` : ''}</div>`;
  }).join('');
  return `<h2>${t.title}</h2><p>${t.intro}</p>${rows}<div class="acts"><button data-act="book">${t.back}</button><button class="pri" data-act="close">${t.close}</button></div>`;
}
const step = (id: ChalId, key: string, d: number, label: string, v: number, min: number, max: number) =>
  `<div class="row chstep"><span>${label}:</span><button class="sm" data-act="chset" data-id="${id}" data-k="${key}" data-v="${-d}" ${v <= min ? 'disabled' : ''} aria-label="−">−</button><b class="cnt">${v}</b><button class="sm" data-act="chset" data-id="${id}" data-k="${key}" data-v="${d}" ${v >= max ? 'disabled' : ''} aria-label="+">+</button></div>`;

export function chalHtml(S: any, id: ChalId, lang: string): string {
  const t = chalText(lang), g = S.grade || 3, s = st(S, id);
  let intro = '', svg = '', ctl = '';
  if (id === 'bro') {
    intro = t.bro(bridgeLoad(g), bridgeBest(g).pieces); svg = bridgeSvg(S);
    const p = s.pillars || [], c = bridgeCost(p, s.braces || []);
    ctl = `<div class="row chstep"><span>${t.pillars}:</span>${[1, 2, 3, 4, 5].map((m) => `<button class="sm ${p.includes(m) ? 'on' : ''}" data-act="chset" data-id="bro" data-k="pillar" data-v="${m}" aria-pressed="${p.includes(m)}">${m}</button>`).join('')}</div>
      <div class="row chstep"><span>${t.braces}:</span>${bridgeSpans(p).map(([a, b], i) => `<button class="sm ${(s.braces || []).includes(`${a}-${b}`) ? 'on' : ''}" data-act="chset" data-id="bro" data-k="brace" data-v="${i}">${a}–${b}</button>`).join('')}</div>
      <div class="calc">${t.pieces(c.braedt, c.sten)}</div>`;
  } else if (id === 'sten') {
    intro = t.sten(leverStone(g), G(g).F); svg = leverSvg(S);
    ctl = `<div class="row chstep"><span>${t.pivot}:</span>${[1, 2, 3, 4, 5, 6, 7, 8, 9].map((m) => `<button class="sm ${(s.p || 5) === m ? 'on' : ''}" data-act="chset" data-id="sten" data-k="p" data-v="${m}">${m}</button>`).join('')}</div>`;
  } else if (id === 'strom') {
    intro = `${t.strom(powerNeed(g), powerBest(g))} ${t.powerHow(G(g).sol, G(g).cap, G(g).wind)}`; svg = powerSvg(S, lang);
    const pb = powerBudget(s.s || 0, s.w || 0, s.b || 0, G(g));
    ctl = step('strom', 's', 1, t.solar, s.s || 0, 0, POWER_MAX.s) + step('strom', 'w', 1, t.wind, s.w || 0, 0, POWER_MAX.w) + step('strom', 'b', 1, t.bat, s.b || 0, 0, POWER_MAX.b) + `<div class="calc">${t.night(pb.night)}</div>`;
  } else if (id === 'flaade') {
    intro = t.flaade(raftLoad(g), raftLogs(g)); svg = raftSvg(S);
    const cap = raftCapacity(raftLogs(g), s.pumice || 0, G(g).raft.cap);
    ctl = step('flaade', 'pumice', 1, t.pumice, s.pumice || 0, 0, MAX_PUMICE) + `<div class="calc">${g >= 3 ? `${raftLogs(g)} × ${G(g).raft.cap} + ${s.pumice || 0} × ${PUMICE_KG} = ${cap} kg. ` : ''}${t.cap(cap)}</div>`;
  } else if (id === 'storm' || id === 'dyk') {
    const c = s.c || 0, d = stormData(g), big = 10;
    intro = id === 'storm' ? t.storm(d.speed, d.m) : t.dyk(lang === 'en' ? String(diveMax(g)) : String(diveMax(g)).replace('.', ','));
    svg = '';
    ctl = `<div class="row chstep"><span>${id === 'storm' ? t.turns : t.metres}:</span><button class="sm" data-act="chset" data-id="${id}" data-k="c" data-v="${-big}" ${c <= 0 ? 'disabled' : ''}>−${big}</button><button class="sm" data-act="chset" data-id="${id}" data-k="c" data-v="${id === 'dyk' ? -5 : -1}" ${c <= 0 ? 'disabled' : ''}>−${id === 'dyk' ? 5 : 1}</button><b class="cnt">${c}</b><button class="sm" data-act="chset" data-id="${id}" data-k="c" data-v="${id === 'dyk' ? 5 : 1}">+${id === 'dyk' ? 5 : 1}</button><button class="sm" data-act="chset" data-id="${id}" data-k="c" data-v="${big}">+${big}</button></div>`;
  } else {
    intro = t.fisk(G(g).fish.start); svg = fishSvg(S, lang);
    const c = s.c || 0, big = Math.max(5, Math.round(fishBest(g) / 3 / 5) * 5);
    ctl = `<div class="row chstep"><span>${t.catch}:</span><button class="sm" data-act="chset" data-id="fisk" data-k="c" data-v="${-big}" ${c <= 0 ? 'disabled' : ''}>−${big}</button><button class="sm" data-act="chset" data-id="fisk" data-k="c" data-v="-1" ${c <= 0 ? 'disabled' : ''} aria-label="−">−</button><b class="cnt">${c}</b><button class="sm" data-act="chset" data-id="fisk" data-k="c" data-v="1" aria-label="+">+</button><button class="sm" data-act="chset" data-id="fisk" data-k="c" data-v="${big}">+${big}</button></div>`;
  }
  const msg = s.msg ? `<p id="chmsg" class="${s.ok ? 'ok' : 'bad'}">${s.msg}</p>` : '<p id="chmsg"></p>';
  return `<h2>${t.names[id]}${s.done ? ' ★' : ''}</h2><p>${intro}</p>${svg}${ctl}${msg}<div class="acts"><button data-act="challenges">${t.back}</button><button class="pri" data-act="chtest" data-id="${id}">${t.test}</button></div>`;
}
