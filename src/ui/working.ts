/**
 * Pictures of the working: small drawings that show *how* a calculation goes,
 * next to the numbers. A number line for temperatures (also below zero) and equal groups for multiplication.
 */
const INK = '#1f2a2e';
const fmt = (n: number) => String(n).replace('-', '−');

export interface Hop { v: number; label: string; col?: string }
/** A number line from `start`, hopping by each step. Negative numbers are left of the red zero. */
export function numberLine(start: number, hops: Hop[], unit = '°'): string {
  const pts = [start]; for (const h of hops) pts.push(pts[pts.length - 1] + h.v);
  let lo = Math.min(0, ...pts), hi = Math.max(0, ...pts);
  lo = Math.floor(lo / 2) * 2 - 2; hi = Math.ceil(hi / 2) * 2 + 2;
  const W = 340, x0 = 14, sx = (W - 2 * x0) / (hi - lo), X = (v: number) => x0 + (v - lo) * sx, base = 78;
  const every = hi - lo > 40 ? 10 : hi - lo > 20 ? 5 : 2;
  let o = `<line x1="${x0}" y1="${base}" x2="${W - x0}" y2="${base}" stroke="${INK}" stroke-width="2"/>`;
  for (let v = lo; v <= hi; v++) {
    const big = v % every === 0;
    o += `<line x1="${X(v)}" y1="${base - (big ? 6 : 3)}" x2="${X(v)}" y2="${base + (big ? 6 : 3)}" stroke="${v === 0 ? '#e5533d' : INK}" stroke-width="${v === 0 ? 2.5 : 1}"/>`;
    if (big) o += `<text x="${X(v)}" y="${base + 20}" font-size="11" text-anchor="middle" fill="${v === 0 ? '#e5533d' : INK}">${fmt(v)}</text>`;
  }
  const cols = ['#2a6f97', '#e8833a', '#e5533d', '#7cc36e', '#8a5ad6'];
  hops.forEach((h, i) => {
    const a = X(pts[i]), b = X(pts[i + 1]), lift = 14 + (i % 2) * 14, mid = (a + b) / 2, col = h.col || cols[i % cols.length];
    o += `<path d="M${a} ${base - 4}Q${mid} ${base - 4 - lift * 2} ${b} ${base - 4}" fill="none" stroke="${col}" stroke-width="2.5"/>`;
    o += `<path d="M${b} ${base - 4}l${h.v >= 0 ? -6 : 6} -5" stroke="${col}" stroke-width="2.5" fill="none"/>`;
    o += `<text x="${mid}" y="${base - 8 - lift}" font-size="12" font-weight="700" text-anchor="middle" fill="${col}">${h.label}</text>`;
  });
  o += `<circle cx="${X(start)}" cy="${base}" r="5" fill="#fff" stroke="${INK}" stroke-width="2"/><circle cx="${X(pts[pts.length - 1])}" cy="${base}" r="6" fill="${INK}"/>`;
  o += `<text x="${X(pts[pts.length - 1])}" y="${base + 36}" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}">${fmt(pts[pts.length - 1])}${unit}</text>`;
  return `<svg class="working" viewBox="0 0 ${W} 120" role="img" aria-label="${fmt(start)}${hops.map((h) => ` ${h.v < 0 ? '−' : '+'} ${Math.abs(h.v)}`).join('')} = ${fmt(pts[pts.length - 1])}">${o}</svg>`;
}

/** `n` equal groups of `k`: each group is a box holding k dots (or just the number when k is big). */
export function groups(n: number, k: number, opts: { label?: string; col?: string; unit?: string } = {}): string {
  const col = opts.col || '#d9a86a', perRow = Math.min(n, 6), rows = Math.ceil(n / perRow), bw = 52, bh = 40, gap = 8;
  const W = perRow * (bw + gap) + gap, H = rows * (bh + gap) + gap + 22;
  let o = '';
  for (let i = 0; i < n; i++) {
    const x = gap + (i % perRow) * (bw + gap), y = gap + Math.floor(i / perRow) * (bh + gap);
    o += `<rect x="${x}" y="${y}" width="${bw}" height="${bh}" rx="7" fill="${col}" fill-opacity=".25" stroke="${INK}" stroke-width="1.5"/>`;
    if (k <= 12) {
      const c = Math.min(k, 4);
      for (let j = 0; j < k; j++) o += `<circle cx="${x + 9 + (j % c) * ((bw - 18) / Math.max(1, c - 1) || 0)}" cy="${y + 9 + Math.floor(j / c) * 11}" r="4" fill="${col}" stroke="${INK}" stroke-width="1"/>`;
    } else o += `<text x="${x + bw / 2}" y="${y + bh / 2 + 5}" font-size="14" font-weight="700" text-anchor="middle" fill="${INK}">${k}${opts.unit ? ' ' + opts.unit : ''}</text>`;
  }
  o += `<text x="${W / 2}" y="${H - 6}" font-size="13" font-weight="700" text-anchor="middle" fill="${INK}">${opts.label ?? `${n} × ${k} = ${n * k}`}</text>`;
  return `<svg class="working" viewBox="0 0 ${W} ${H}" style="max-width:${Math.min(360, W * 1.4)}px" role="img" aria-label="${n} × ${k} = ${n * k}">${o}</svg>`;
}
