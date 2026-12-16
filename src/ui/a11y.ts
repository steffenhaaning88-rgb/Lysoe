/**
 * Accessibility settings, kept per device (not per island) so they also apply on the start screen:
 * text size, high contrast, an easier-to-read font, and less motion.
 */
export interface A11y { text: 0 | 1 | 2; contrast: boolean; easyFont: boolean; calm: boolean }
const KEY = 'lyso-v3:a11y';
const DEFAULTS: A11y = { text: 0, contrast: false, easyFont: false, calm: false };

export function loadA11y(store: Pick<Storage, 'getItem'> | null = safeStore()): A11y {
  try { return { ...DEFAULTS, ...JSON.parse(store?.getItem(KEY) ?? '{}') }; } catch { return { ...DEFAULTS }; }
}
export function saveA11y(a: A11y, store: Pick<Storage, 'setItem'> | null = safeStore()): void {
  try { store?.setItem(KEY, JSON.stringify(a)); } catch { /* ignore */ }
}
function safeStore(): Storage | null { try { return globalThis.localStorage ?? null; } catch { return null; } }

/** Puts the settings on <body> as classes; the CSS in style.css does the rest. */
export function applyA11y(a: A11y, body: HTMLElement = document.body): void {
  body.classList.toggle('txt-l', a.text === 1);
  body.classList.toggle('txt-xl', a.text === 2);
  body.classList.toggle('hc', a.contrast);
  body.classList.toggle('easyfont', a.easyFont);
  body.classList.toggle('calm', a.calm || matchMedia?.('(prefers-reduced-motion: reduce)').matches);
}
/** True when the game should keep things still (no bobbing, jumping or wobbly lines). */
export const isCalm = () => document.body.classList.contains('calm');

const T = {
  da: { head: 'Tilgængelighed', text: 'Tekststørrelse', sizes: ['Normal', 'Stor', 'Meget stor'], contrast: 'Høj kontrast', font: 'Lettere skrift', calm: 'Mindre bevægelse', on: 'til', off: 'fra' },
  en: { head: 'Accessibility', text: 'Text size', sizes: ['Normal', 'Large', 'Extra large'], contrast: 'High contrast', font: 'Easier font', calm: 'Less motion', on: 'on', off: 'off' },
};
/** The settings block shown in the game menu. Buttons use data-act="a11y" with data-k / data-v. */
export function a11yHtml(a: A11y, lang: 'da' | 'en', heading = true): string {
  const t = T[lang];
  const tog = (k: keyof A11y, label: string) => `<button class="sm${a[k] ? ' on' : ''}" data-act="a11y" data-k="${k}" aria-pressed="${!!a[k]}">${label}: ${a[k] ? t.on : t.off}</button>`;
  return `${heading ? `<label class="f">${t.head}</label>` : ''}
<div class="seg" role="group" aria-label="${t.text}">${t.sizes.map((n, i) => `<button class="sm${a.text === i ? ' on' : ''}" data-act="a11y" data-k="text" data-v="${i}" aria-pressed="${a.text === i}">${n}</button>`).join('')}</div>
<div class="tog">${tog('contrast', t.contrast)}${tog('easyFont', t.font)}${tog('calm', t.calm)}</div>`;
}
/** Handles a click on one of the a11y buttons; returns the new settings. */
export function a11yClick(a: A11y, k: string, v?: string): A11y {
  const n = { ...a };
  if (k === 'text') n.text = Math.max(0, Math.min(2, Number(v))) as A11y['text'];
  else if (k === 'contrast' || k === 'easyFont' || k === 'calm') n[k] = !n[k];
  saveA11y(n); applyA11y(n);
  return n;
}
