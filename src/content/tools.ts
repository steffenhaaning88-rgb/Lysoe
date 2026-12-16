/**
 * Tools that get better: axe, pickaxe and basket. Each upgrade makes a chore faster or gives more,
 * so gathering never turns into a grind. The tools window shows the maths of the upgrade
 * (time per tree, logs per 10 trees), so the upgrade itself is a small lesson in multiplication.
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
export type ToolId = 'axe' | 'pick' | 'basket';
export type Cost = Record<string, number>;
export interface Tool { act: 'chop' | 'mine' | 'pick'; res: string; time: number[]; yield: number[]; cost: (Cost | null)[]; needCh: number[] }

export const TOOLS: Record<ToolId, Tool> = {
  axe: { act: 'chop', res: 'stamme', time: [0.8, 0.55, 0.4], yield: [1, 1, 2], cost: [null, { sten: 3, stamme: 2 }, { sten: 5, braedt: 4 }], needCh: [0, 1, 3] },
  pick: { act: 'mine', res: 'sten', time: [0.7, 0.5, 0.35], yield: [1, 1, 2], cost: [null, { stamme: 3, sten: 2 }, { braedt: 4, sten: 4 }], needCh: [0, 1, 3] },
  basket: { act: 'pick', res: 'baer', time: [0.5, 0.4, 0.3], yield: [3, 4, 6], cost: [null, { stamme: 2, skal: 2 }, { braedt: 3, skal: 5 }], needCh: [0, 1, 3] },
};
export const TOOL_IDS: ToolId[] = ['axe', 'pick', 'basket'];
export const MAX_LEVEL = 2;

const byAct = (act: string) => TOOL_IDS.find((id) => TOOLS[id].act === act);
export const toolLevel = (S: any, id: ToolId): number => Math.max(0, Math.min(MAX_LEVEL, (S && S.tools && S.tools[id]) || 0));
/** Seconds one chop / mine / pick takes with the child's current tool. */
export function actTime(S: any, act: string, base: number): number { const id = byAct(act); return id ? TOOLS[id].time[toolLevel(S, id)] : base; }
/** How much one chop / mine / pick gives. */
export function actYield(S: any, act: string, base: number): number { const id = byAct(act); return id ? TOOLS[id].yield[toolLevel(S, id)] : base; }
/** Tools appear once chapter 1 is done. */
export const toolsOpen = (S: any) => !!S && Array.isArray(S.chDone) && S.chDone.includes(1);

export type UpCheck = { ok: true; cost: Cost } | { ok: false; why: 'max' | 'locked' | 'cost'; cost?: Cost; needCh?: number };
export function canUpgrade(S: any, id: ToolId): UpCheck {
  const lv = toolLevel(S, id), t = TOOLS[id];
  if (lv >= MAX_LEVEL) return { ok: false, why: 'max' };
  const next = lv + 1, cost = t.cost[next]!;
  if (!(S.chDone || []).includes(t.needCh[next])) return { ok: false, why: 'locked', cost, needCh: t.needCh[next] };
  if (!Object.entries(cost).every(([k, n]) => (S.inv[k] || 0) >= n)) return { ok: false, why: 'cost', cost };
  return { ok: true, cost };
}
export function upgrade(S: any, id: ToolId): boolean {
  const c = canUpgrade(S, id);
  if (!c.ok) return false;
  for (const [k, n] of Object.entries(c.cost)) S.inv[k] -= n;
  S.tools = { ...(S.tools || {}), [id]: toolLevel(S, id) + 1 };
  return true;
}

const T = {
  da: {
    title: 'Værktøj', intro: 'Bedre værktøj gør arbejdet hurtigere. Se, hvad det betyder for 10 ture.',
    names: { axe: ['Gammel økse', 'Skarp økse', 'Økse med stålæg'], pick: ['Gammel hakke', 'Skarp hakke', 'Stålhakke'], basket: ['Lille kurv', 'Flettet kurv', 'Stor kurv'] },
    what: { axe: 'træer', pick: 'sten-ture', basket: 'buske' }, res: { stamme: 'stammer', sten: 'sten', baer: 'bær', braedt: 'brædder', skal: 'skaller' },
    now: 'Nu', next: 'Næste', time: 'Tid pr. tur', gives: 'Giver pr. tur', up: 'Forbedr', best: 'Det bedste værktøj på øen!',
    locked: (c: number) => `Kan forbedres, når kapitel ${c} er klaret.`, costs: 'Koster', s: 's',
    ten: (what: string, a: string, b: string) => `10 ${what}: ${a} → ${b}`,
    done: (n: string) => `Flot! Du har nu en ${n.toLowerCase()}.`, missing: 'Du har ikke nok endnu.', close: 'Luk',
  },
  en: {
    title: 'Tools', intro: 'Better tools make the work faster. See what it means for 10 trips.',
    names: { axe: ['Old axe', 'Sharp axe', 'Steel-edged axe'], pick: ['Old pickaxe', 'Sharp pickaxe', 'Steel pickaxe'], basket: ['Small basket', 'Woven basket', 'Big basket'] },
    what: { axe: 'trees', pick: 'stone trips', basket: 'bushes' }, res: { stamme: 'logs', sten: 'stones', baer: 'berries', braedt: 'planks', skal: 'shells' },
    now: 'Now', next: 'Next', time: 'Time per trip', gives: 'Gives per trip', up: 'Upgrade', best: 'The best tool on the island!',
    locked: (c: number) => `Can be upgraded when chapter ${c} is done.`, costs: 'Costs', s: 's',
    ten: (what: string, a: string, b: string) => `10 ${what}: ${a} → ${b}`,
    done: (n: string) => `Great! You now have a ${n.toLowerCase()}.`, missing: 'You don’t have enough yet.', close: 'Close',
  },
};
export const toolText = (lang: string) => T[lang === 'en' ? 'en' : 'da'];
const num = (x: number, lang: string) => (lang === 'en' ? String(+x.toFixed(2)) : String(+x.toFixed(2)).replace('.', ','));

/** A small drawing of each tool; better tools get a lighter, shinier head. */
export function toolSvg(id: ToolId, lv: number): string {
  const metal = ['#8a8f96', '#b8c2cc', '#dfe9f2'][lv], wood = '#9b6a3c', ink = '#1f2a2e';
  if (id === 'axe') return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M30 6l4 2-16 36-4-2z" fill="${wood}" stroke="${ink}" stroke-width="2"/><path d="M24 10c6-6 16-4 18 4-6 0-11 2-14 6z" fill="${metal}" stroke="${ink}" stroke-width="2"/>${lv === 2 ? '<path d="M41 14c-5 0-9 2-12 5" stroke="#fff" stroke-width="2" fill="none"/>' : ''}</svg>`;
  if (id === 'pick') return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M23 12h4l-1 32h-3z" fill="${wood}" stroke="${ink}" stroke-width="2"/><path d="M6 16c8-8 28-8 36 0-10-3-26-3-36 0z" fill="${metal}" stroke="${ink}" stroke-width="2"/></svg>`;
  const w = [26, 32, 38][lv];
  return `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><path d="M${24 - w / 2} 22h${w}l-4 20h-${w - 8}z" fill="#d9a86a" stroke="${ink}" stroke-width="2"/><path d="M${24 - w / 2 + 3} 30h${w - 6}M${24 - w / 2 + 5} 36h${w - 10}" stroke="${ink}" stroke-width="1.5"/><path d="M${24 - w / 2 + 2} 22c0-12 ${w - 4} -12 ${w - 4} 0" fill="none" stroke="${ink}" stroke-width="2.5"/>${lv ? '<circle cx="20" cy="20" r="3" fill="#e24a6b"/><circle cx="27" cy="19" r="3" fill="#e24a6b"/>' : ''}</svg>`;
}

/** The tools window. `grade` decides whether the 10-trip line is shown as a sum or a product. */
export function toolsHtml(S: any, lang: string, note = ''): string {
  const t = toolText(lang), grade = S.grade || 3;
  const cards = TOOL_IDS.map((id) => {
    const tool = TOOLS[id], lv = toolLevel(S, id), c = canUpgrade(S, id), nx = Math.min(MAX_LEVEL, lv + 1);
    const res = (t.res as any)[tool.res], what = (t.what as any)[id];
    const rows = [`<div>${t.time}: <b>${num(tool.time[lv], lang)} ${t.s}</b>${lv < MAX_LEVEL ? ` → ${num(tool.time[nx], lang)} ${t.s}` : ''}</div>`,
      `<div>${t.gives}: <b>${tool.yield[lv]} ${res}</b>${lv < MAX_LEVEL && tool.yield[nx] !== tool.yield[lv] ? ` → ${tool.yield[nx]} ${res}` : ''}</div>`];
    if (lv < MAX_LEVEL) {
      const tA = `${num(tool.time[lv] * 10, lang)} ${t.s}`, tB = `${num(tool.time[nx] * 10, lang)} ${t.s}`;
      rows.push(`<div class="calc">${t.ten(what, tA, tB)}</div>`);
      if (tool.yield[nx] !== tool.yield[lv]) {
        const y = tool.yield[nx];
        rows.push(`<div class="calc">${grade <= 2 ? `${Array(5).fill(y).join(' + ')} = ${5 * y} ${res} (5 ${what})` : `10 × ${y} = ${10 * y} ${res}`}</div>`);
      }
    }
    const costTxt = c.ok || c.why !== 'max' ? Object.entries((c as any).cost).map(([k, n]) => `${n} ${(t.res as any)[k]}`).join(' + ') : '';
    const foot = !c.ok && c.why === 'max' ? `<div class="ok">${t.best}</div>`
      : !c.ok && c.why === 'locked' ? `<div class="bad">${t.locked(c.needCh!)}</div>`
      : `<div class="${c.ok ? 'ok' : 'bad'}">${t.costs}: ${costTxt}</div><button class="${c.ok ? 'pri' : ''}" data-act="toolup" data-id="${id}" ${c.ok ? '' : 'disabled'}>${t.up}: ${t.names[id][nx]}</button>`;
    return `<div class="toolcard"><div class="row">${toolSvg(id, lv)}<div><b>${t.names[id][lv]}</b></div></div>${rows.join('')}${foot}</div>`;
  }).join('');
  return `<h2>${t.title}</h2><p>${t.intro}</p>${note ? `<p class="ok" id="toolmsg">${note}</p>` : ''}<div class="tools">${cards}</div><div class="acts"><button class="pri" data-act="close">${t.close}</button></div>`;
}
