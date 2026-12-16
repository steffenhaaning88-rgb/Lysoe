/**
 * STYLE SAMPLE – "storybook" look, for approval before every drawing is redone.
 * Turned on with ?style=storybook. Same drawing API as the legacy art (48×48 units per tile),
 * so the game can switch between the two looks.
 *
 * The look: warm ink outlines with a slight hand-drawn wobble, watercolour washes
 * (lighter top-left, darker bottom-right, darker rim like dried paint), simple hatching for shade,
 * and characters with bigger heads, real faces and hair.
 */
type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];
export interface Sprite { c: HTMLCanvasElement; w: number; h: number; ox: number; oy: number }

export const STORYBOOK = typeof location !== 'undefined' && new URLSearchParams(location.search).get('style') === 'storybook';

const INK = '#2e2622';
const PAPER = '#fbf3e2';

/* ---------- helpers ---------- */
function rnd(seed: number) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

/** A closed, smooth, slightly wobbly path through points (hand-drawn feel). */
function blobPath(c: Ctx, pts: Pt[], wob = 0.8, seed = 1) {
  const r = rnd(seed), p = pts.map(([x, y]) => [x + (r() - 0.5) * wob, y + (r() - 0.5) * wob] as Pt);
  c.beginPath();
  const n = p.length, mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  let m = mid(p[n - 1], p[0]); c.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) { const q = mid(p[i], p[(i + 1) % n]); c.quadraticCurveTo(p[i][0], p[i][1], q[0], q[1]); }
  c.closePath();
}
const ellipsePts = (cx: number, cy: number, rx: number, ry: number, n = 10, jitter = 0, seed = 3): Pt[] => {
  const r = rnd(seed);
  return [...Array(n)].map((_, i) => { const a = (i / n) * Math.PI * 2, k = 1 + (r() - 0.5) * jitter; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });
};

/** Watercolour wash inside the current path, then an ink outline. */
function wash(c: Ctx, base: string, light: string, dark: string, box: [number, number, number, number], ink = 1.9) {
  const [x, y, w, h] = box;
  c.save();
  c.fillStyle = base; c.fill();
  c.clip();
  let g = c.createRadialGradient(x + w * 0.3, y + h * 0.25, 0, x + w * 0.3, y + h * 0.25, Math.max(w, h) * 0.7);
  g.addColorStop(0, light); g.addColorStop(1, 'rgba(255,255,255,0)');
  c.fillStyle = g; c.fillRect(x - 4, y - 4, w + 8, h + 8);
  g = c.createRadialGradient(x + w * 0.85, y + h * 0.95, 0, x + w * 0.85, y + h * 0.95, Math.max(w, h) * 0.75);
  g.addColorStop(0, dark); g.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = g; c.fillRect(x - 4, y - 4, w + 8, h + 8);
  // dried-paint rim
  c.globalAlpha = 0.28; c.strokeStyle = dark; c.lineWidth = 3.2; c.stroke();
  c.restore();
  if (ink) { c.strokeStyle = INK; c.lineWidth = ink; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); }
}
function hatch(c: Ctx, x: number, y: number, w: number, h: number, step = 3.2, alpha = 0.3) {
  c.save(); c.clip(); c.strokeStyle = INK; c.globalAlpha = alpha; c.lineWidth = 0.8;
  for (let k = -h; k < w; k += step) { c.beginPath(); c.moveTo(x + k, y + h); c.lineTo(x + k + h * 0.6, y); c.stroke(); }
  c.restore();
}
function shadow(c: Ctx, x: number, y: number, rx: number, ry: number) {
  c.save(); c.fillStyle = 'rgba(46,38,34,.22)'; blobPath(c, ellipsePts(x, y, rx, ry, 9, 0.12, 7), 0.6); c.fill(); c.restore();
}
function line(c: Ctx, pts: Pt[], w = 1.4, col = INK) {
  c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const p of pts.slice(1)) c.lineTo(p[0], p[1]);
  c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
}
function tint(hex: string, k: number) {
  const n = parseInt(hex.slice(1), 16), f = (v: number) => Math.max(0, Math.min(255, Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))));
  return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`;
}

const cache = new Map<string, Sprite>();
function sprite(key: string, w: number, h: number, ox: number, oy: number, fn: (c: Ctx) => void): Sprite {
  let s = cache.get(key);
  if (!s) {
    const cv = document.createElement('canvas'), sc = 2; cv.width = w * sc; cv.height = h * sc;
    const c = cv.getContext('2d')!; c.scale(sc, sc); c.translate(ox, oy); fn(c);
    s = { c: cv, w, h, ox, oy }; cache.set(key, s);
  }
  return s;
}

/* ---------- people ---------- */
const HAIR: Record<string, string> = {};
/** Same signature as legacy drawPerson. Bigger head, hair, eyes with highlights, boots, scarf. */
export function person(c: Ctx, col: string, hat: string, face: number, walk: number, bob: number, extra?: string) {
  c.save(); c.translate(24, 44); c.scale(1.3, 1.3); c.translate(-24, -44);
  personBody(c, col, hat, face, walk, bob, extra);
  c.restore();
}
function personBody(c: Ctx, col: string, hat: string, face: number, walk: number, bob: number, extra?: string) {
  const hair = HAIR[col] ??= ['#5b3a24', '#2e2622', '#a8642a', '#e0b45a'][Object.keys(HAIR).length % 4];
  const l = Math.sin(walk) * 4, a = Math.sin(walk) * 0.45, b = bob;
  shadow(c, 24, 44, 11, 3.5);
  // legs + boots
  for (const [x, d] of [[19, l], [29, -l]] as const) {
    c.beginPath(); c.roundRect(x - 3, 31 + b, 6, 9 + d * 0.35, 2.5); wash(c, '#46576a', '#6c7f94', '#26313d', [x - 3, 31, 6, 10], 1.3);
    c.beginPath(); c.roundRect(x - 4, 39 + b + d * 0.35, 9, 5, [3, 3, 2, 2]); wash(c, '#5a3a26', '#7d5638', '#2e1e14', [x - 4, 39, 9, 5], 1.3);
  }
  // backpack
  if (extra !== 'nobag') { c.beginPath(); c.roundRect(face > 0 ? 9 : 29, 18 + b, 10, 13, 3); wash(c, '#9a6a3c', '#c49a68', '#5e3c20', [9, 18, 10, 13], 1.3); }
  // arms
  for (const [x, s] of [[13, a], [35, -a]] as const) {
    c.save(); c.translate(x, 19 + b); c.rotate(s);
    c.beginPath(); c.roundRect(-3, 0, 6, 12, 3); wash(c, tint(col, -0.08), tint(col, 0.35), tint(col, -0.45), [-3, 0, 6, 12], 1.3);
    c.beginPath(); c.arc(0, 12.5, 2.6, 0, 7); wash(c, '#f2c6a0', '#fde3cc', '#c98d68', [-3, 10, 6, 6], 1.1);
    c.restore();
  }
  // body (jacket) with zip + pocket
  c.beginPath(); c.roundRect(13, 15 + b, 22, 19, [9, 9, 6, 6]);
  wash(c, col, tint(col, 0.4), tint(col, -0.5), [13, 15, 22, 19]);
  line(c, [[24, 18 + b], [24, 33 + b]], 0.9);
  c.beginPath(); c.roundRect(face > 0 ? 26 : 16, 25 + b, 6, 5, 1.5); c.strokeStyle = INK; c.lineWidth = 0.8; c.stroke();
  // scarf
  c.beginPath(); c.roundRect(15, 14 + b, 18, 5, 2.5); wash(c, hat, tint(hat, 0.35), tint(hat, -0.45), [15, 14, 18, 5], 1.2);
  // head
  c.beginPath(); c.ellipse(24, 7 + b, 11, 10.5, 0, 0, 7);
  wash(c, '#f2c6a0', '#fde3cc', '#c98d68', [13, -3, 22, 21]);
  // hair peeking out
  c.beginPath(); c.moveTo(14, 6 + b); c.quadraticCurveTo(13, 13 + b, 16, 14 + b); c.quadraticCurveTo(15, 9 + b, 17, 6 + b); c.closePath();
  c.moveTo(34, 6 + b); c.quadraticCurveTo(35, 13 + b, 32, 14 + b); c.quadraticCurveTo(33, 9 + b, 31, 6 + b); c.closePath();
  wash(c, hair, tint(hair, 0.3), tint(hair, -0.4), [13, 5, 22, 10], 1.1);
  // face: eyes with highlight, cheeks, smile
  const fx = face * 2.2;
  for (const ex of [19.5 + fx, 28.5 + fx]) {
    c.beginPath(); c.ellipse(ex, 8 + b, 1.9, 2.3, 0, 0, 7); c.fillStyle = INK; c.fill();
    c.beginPath(); c.arc(ex + 0.6, 7.2 + b, 0.7, 0, 7); c.fillStyle = '#fff'; c.fill();
  }
  c.fillStyle = 'rgba(232,110,100,.45)';
  c.beginPath(); c.ellipse(17 + fx, 11.5 + b, 2.4, 1.6, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(31 + fx, 11.5 + b, 2.4, 1.6, 0, 0, 7); c.fill();
  line(c, [[22 + fx, 12.5 + b], [24 + fx, 13.6 + b], [26 + fx, 12.5 + b]], 1.1);
  // knitted hat with bobble
  c.beginPath(); c.moveTo(12.5, 5 + b); c.quadraticCurveTo(13, -6 + b, 24, -6.5 + b); c.quadraticCurveTo(35, -6 + b, 35.5, 5 + b); c.closePath();
  wash(c, hat, tint(hat, 0.4), tint(hat, -0.45), [12, -7, 24, 12]);
  c.beginPath(); c.roundRect(12, 2.5 + b, 24, 4, 2); wash(c, tint(hat, -0.15), tint(hat, 0.2), tint(hat, -0.5), [12, 2, 24, 5], 1.2);
  c.beginPath(); c.arc(24, -8 + b, 3.2, 0, 7); wash(c, '#fbf3e2', '#ffffff', '#c9bba0', [20, -12, 8, 8], 1.1);
}

/** Pip: a round, friendly drone with one big eye and spinning rotors. */
export function pip(c: Ctx, glow: boolean, t: number) {
  c.save(); c.translate(24, 30); c.scale(1.2, 1.2); c.translate(-24, -30); pipBody(c, glow, t); c.restore();
}
function pipBody(c: Ctx, glow: boolean, t: number) {
  const b = Math.sin(t * 3) * 3;
  shadow(c, 24, 44, 7, 2.5);
  if (glow) { const g = c.createRadialGradient(24, 14 + b, 2, 24, 14 + b, 26); g.addColorStop(0, 'rgba(255,230,150,.6)'); g.addColorStop(1, 'rgba(255,230,150,0)'); c.fillStyle = g; c.beginPath(); c.arc(24, 14 + b, 26, 0, 7); c.fill(); }
  for (const x of [8, 40]) {
    line(c, [[x < 24 ? 14 : 34, 12 + b], [x, 7 + b]], 1.4);
    c.save(); c.globalAlpha = 0.5; c.beginPath(); c.ellipse(x, 6 + b, 7 * Math.abs(Math.cos(t * 25)) + 1, 1.6, 0, 0, 7); c.fillStyle = '#9fb2bf'; c.fill(); c.restore();
  }
  c.beginPath(); c.ellipse(24, 14 + b, 11.5, 9, 0, 0, 7); wash(c, '#e9eef0', '#ffffff', '#8a9aa4', [12, 5, 24, 18]);
  c.beginPath(); c.roundRect(14, 4 + b, 20, 5, 2); wash(c, '#3d6fb8', '#7aa6e6', '#1f3d70', [14, 4, 20, 5], 1.2);
  c.beginPath(); c.arc(24, 15 + b, 5, 0, 7); wash(c, '#58d6e8', '#c8fbff', '#1d8aa0', [19, 10, 10, 10], 1.3);
  c.beginPath(); c.arc(25.3, 13.6 + b, 1.6, 0, 7); c.fillStyle = '#fff'; c.fill();
}

/* ---------- nature ---------- */
export function tree(v: number, kind: string): Sprite {
  const pine = kind === 'pine' || v > 0.5;
  return sprite('sb-tree' + kind + (pine ? 1 : 0), 72, 100, 12, 56, (c) => {
    shadow(c, 26, 41, 17, 5);
    if (pine) {
      c.beginPath(); c.roundRect(21, 22, 6, 20, 2); wash(c, '#7a4e2c', '#a87446', '#4a2c18', [21, 22, 6, 20], 1.3);
      const layers: [number, string][] = [[-36, '#3f7d4f'], [-20, '#3a7448'], [-4, '#356b42']];
      layers.forEach(([y, col], i) => {
        const w = 15 + i * 4;
        blobPath(c, [[24, y - 12], [24 + w * 0.55, y + 4], [24 + w, y + 20], [24, y + 25], [24 - w, y + 20], [24 - w * 0.55, y + 4]], 1.4, 10 + i);
        wash(c, col, tint(col, 0.35), tint(col, -0.45), [24 - w, y - 12, w * 2, 37]);
        if (kind === 'pine') { c.save(); c.globalAlpha = 0.85; blobPath(c, [[24, y - 11], [24 + w * 0.45, y + 3], [24 - w * 0.45, y + 3]], 0.8, 20 + i); c.fillStyle = PAPER; c.fill(); c.restore(); }
      });
    } else {
      c.beginPath(); c.moveTo(21, 42); c.lineTo(22, 6); c.lineTo(26, 6); c.lineTo(27, 42); c.closePath();
      wash(c, '#f3eee3', '#ffffff', '#c9c0ae', [21, 6, 6, 36], 1.3);
      for (const y of [14, 22, 31]) line(c, [[22, y], [25, y + 0.6]], 1.6);
      const clumps: [number, number, number][] = [[24, -4, 16], [12, 5, 11], [36, 4, 11], [23, -15, 11], [30, 10, 9]];
      clumps.forEach(([x, y, r], i) => {
        blobPath(c, ellipsePts(x, y, r, r * 0.92, 11, 0.18, 30 + i), 0.9, 40 + i);
        wash(c, '#6aa84f', '#b5df8a', '#2f6a35', [x - r, y - r, r * 2, r * 2]);
      });
      c.save(); blobPath(c, ellipsePts(30, 6, 12, 8, 10, 0.15, 51), 0.6); hatch(c, 18, -2, 24, 16, 3, 0.18); c.restore();
    }
  });
}
export function rock(v: number): Sprite {
  return sprite('sb-rock' + (v > 0.5 ? 1 : 0), 56, 56, 4, 8, (c) => {
    shadow(c, 24, 41, 17, 5);
    const pts: Pt[] = v > 0.5 ? [[6, 38], [9, 22], [20, 11], [34, 13], [43, 28], [38, 41], [18, 43]] : [[8, 40], [12, 26], [26, 17], [40, 24], [42, 38], [26, 44]];
    blobPath(c, pts, 1.2, v > 0.5 ? 61 : 62); wash(c, '#a7a39c', '#dcd8cf', '#5f5a54', [6, 11, 38, 33], 1.7);
    c.save(); blobPath(c, pts, 0, 1); hatch(c, 26, 26, 20, 18, 3, 0.25); c.restore();
    line(c, [[20, 22], [25, 30], [23, 36]], 1);
  });
}
export function bush(full: number): Sprite {
  return sprite('sb-bush' + full, 56, 56, 4, 8, (c) => {
    shadow(c, 24, 41, 16, 4.5);
    ([[15, 29, 11], [33, 29, 11], [24, 20, 13]] as const).forEach(([x, y, r], i) => {
      blobPath(c, ellipsePts(x, y, r, r * 0.9, 10, 0.2, 70 + i), 0.8, 80 + i);
      wash(c, '#4f9a4a', '#a3d67e', '#245c2c', [x - r, y - r, r * 2, r * 2]);
    });
    if (full) ([[14, 25], [22, 15], [31, 23], [26, 31], [17, 33], [35, 31], [28, 18]] as const).forEach(([x, y]) => {
      c.beginPath(); c.arc(x, y, 3.3, 0, 7); wash(c, '#d23a5a', '#ff9db0', '#7d1029', [x - 3, y - 3, 6, 6], 1.1);
      c.beginPath(); c.arc(x - 1, y - 1.2, 0.9, 0, 7); c.fillStyle = '#fff'; c.fill();
    });
  });
}
export function stump(): Sprite {
  return sprite('sb-stump', 48, 48, 0, 0, (c) => {
    shadow(c, 24, 38, 12, 3.5);
    c.beginPath(); c.moveTo(15, 31); c.lineTo(16, 37); c.quadraticCurveTo(24, 41, 32, 37); c.lineTo(33, 31); c.closePath();
    wash(c, '#7a4e2c', '#a87446', '#4a2c18', [15, 31, 18, 10], 1.3);
    c.beginPath(); c.ellipse(24, 31, 9, 4.2, 0, 0, 7); wash(c, '#e3bf8a', '#f7e0b8', '#b08550', [15, 27, 18, 8], 1.3);
    c.beginPath(); c.ellipse(24, 31, 4.5, 2, 0, 0, 7); c.strokeStyle = '#b08550'; c.lineWidth = 0.8; c.stroke();
  });
}

/** The tent, as a sample building. Drawn in tile units at the tent's tile. */
export function tent(c: Ctx) {
  shadow(c, 24, 44, 25, 5);
  const tri = (pts: Pt[]) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) c.lineTo(q[0], q[1]); c.closePath(); };
  tri([[-2, 44], [23, -2], [25, -2], [50, 44]]);
  wash(c, '#e88a3f', '#ffc58a', '#9c4a1a', [-2, -2, 52, 46], 2);
  c.save(); tri([[24, -2], [50, 44], [31, 44]]); hatch(c, 24, -2, 26, 46, 3.4, 0.25); c.restore();
  tri([[16, 44], [24, 18], [32, 44]]); wash(c, '#5e2c12', '#8a4a26', '#2e1408', [16, 18, 16, 26], 1.5);
  line(c, [[24, 18], [21, 44]], 1);
  line(c, [[24, 1], [24, -4]], 1.8);
  line(c, [[0, 43], [-5, 46]], 1); line(c, [[48, 43], [53, 46]], 1);
}

/** A goat (same signature as legacy drawGoat). */
export function goat(c: Ctx, t: number) {
  c.save(); c.translate(24, 42); c.scale(1.15, 1.15); c.translate(-24, -42); goatBody(c, t); c.restore();
}
function goatBody(c: Ctx, t: number) {
  const st = Math.sin(t) * 2;
  shadow(c, 24, 42, 13, 3.5);
  for (const [x, d] of [[15, st], [31, -st]] as const) { c.beginPath(); c.roundRect(x - 2, 31, 4, 10 + d * 0.3, 1.5); wash(c, '#d8cfbe', '#fff', '#9a8f7c', [x - 2, 31, 4, 11], 1.1); }
  c.beginPath(); c.ellipse(24, 28, 13, 8.5, 0, 0, 7); wash(c, '#f1ebdf', '#ffffff', '#b5aa96', [11, 19, 26, 17]);
  c.beginPath(); c.ellipse(37, 19, 6.5, 5.5, -0.2, 0, 7); wash(c, '#f6f2ea', '#ffffff', '#b5aa96', [30, 13, 14, 12], 1.4);
  line(c, [[36, 14], [31, 7], [28, 11]], 2, '#7a6a53');
  c.beginPath(); c.arc(39.5, 18.5, 1.4, 0, 7); c.fillStyle = INK; c.fill();
  c.beginPath(); c.moveTo(41, 23); c.lineTo(40, 28); c.lineTo(38, 23); c.closePath(); c.fillStyle = '#b9ae9a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.8; c.stroke();
}
