/**
 * The "storybook" look (approved 16 Dec 2026) – the default. ?style=classic shows the v1 drawings. Same drawing API as the legacy art (48×48 units per tile),
 * so the game can switch between the two looks.
 *
 * The look: warm ink outlines with a slight hand-drawn wobble, watercolour washes
 * (lighter top-left, darker bottom-right, darker rim like dried paint), simple hatching for shade,
 * and characters with bigger heads, real faces and hair.
 */
type Ctx = CanvasRenderingContext2D;
type Pt = [number, number];
export interface Sprite { c: HTMLCanvasElement; w: number; h: number; ox: number; oy: number }

export const STORYBOOK = typeof location === 'undefined' || new URLSearchParams(location.search).get('style') !== 'classic';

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
export interface Pose { k: 'idle' | 'walk' | 'chop' | 'mine' | 'pick' | 'cheer' | 'shiver'; t: number; p?: number }
/**
 * Same signature as legacy drawPerson, plus an optional pose:
 * idle (breathes and blinks), walk, chop/mine (swings an axe/pickaxe; p = 0..1 through the swing),
 * pick (reaches down), cheer (jumps with arms up), shiver (crossed arms, little puffs of breath).
 */
let personScale = 1.3;
/** Figures are 1.3× on the island; puzzle pictures were laid out for 1×. */
export function setPersonScale(s: number) { personScale = s; }
export function person(c: Ctx, col: string, hat: string, face: number, walk: number, bob: number, extra?: string, pose?: Pose) {
  c.save(); c.translate(24, 44); c.scale(personScale, personScale); c.translate(-24, -44);
  personBody(c, col, hat, face, walk, bob, extra, pose ?? { k: walk ? 'walk' : 'idle', t: 0 });
  c.restore();
}
const ease = (x: number) => x * x * (3 - 2 * x);
function tool(c: Ctx, kind: 'axe' | 'pick') {
  rr(c, -1.2, 8, 2.4, 17, 1); wash(c, '#9a6a3c', '#c9965f', '#4e3018', [-1.2, 8, 2.4, 17], 1);
  if (kind === 'axe') { poly(c, [[-1, 20], [6, 18], [7, 25], [-1, 24]]); wash(c, '#c8ced4', '#ffffff', '#6a737c', [-1, 18, 8, 7], 1.1); }
  else { c.beginPath(); c.moveTo(-8, 25); c.quadraticCurveTo(0, 19, 8, 25); c.lineTo(8, 23); c.quadraticCurveTo(0, 17.5, -8, 23); c.closePath(); wash(c, '#9aa2aa', '#dfe4e8', '#555d64', [-8, 17, 16, 8], 1.1); }
}
function personBody(c: Ctx, col: string, hat: string, face: number, walk: number, bob: number, extra: string | undefined, pose: Pose) {
  const hair = HAIR[col] ??= ['#5b3a24', '#2e2622', '#a8642a', '#e0b45a'][Object.keys(HAIR).length % 4];
  const t = pose.t, k = pose.k, calm = typeof document !== 'undefined' && document.body.classList.contains('calm');
  let l = Math.sin(walk) * 4, b = calm ? 0 : bob;
  // arm angles (0 = hanging down; the arm on the side the figure faces is the "front" arm)
  let aL = Math.sin(walk) * 0.45, aR = -Math.sin(walk) * 0.45, toolKind: 'axe' | 'pick' | null = null, eyesClosed = false;
  const front = face > 0 ? 'R' : 'L', sgn = face > 0 ? 1 : -1;
  if (k === 'idle') { if (!calm) b += Math.sin(t * 2) * 0.4; eyesClosed = (t % 3.7) < 0.13; }
  if (k === 'chop' || k === 'mine') {
    const th = -2.6 + 2.0 * ease(Math.min(1, (pose.p ?? 0) * 1.15));
    if (front === 'R') aR = th; else aL = -th;
    toolKind = k === 'chop' ? 'axe' : 'pick'; l = 0;
  }
  if (k === 'pick') { const th = -0.9 + 0.3 * Math.sin((pose.p ?? 0) * Math.PI * 4); if (front === 'R') aR = th; else aL = -th; b += 1.5; l = 0; }
  if (k === 'cheer') { aL = 2.6 + (calm ? 0 : Math.sin(t * 14) * 0.2); aR = -aL; if (!calm) b -= Math.abs(Math.sin(t * 8)) * 5; l = 0; }
  let jitter = 0;
  if (k === 'shiver') { jitter = calm ? 0 : Math.sin(t * 45) * 0.6; aL = -1.1; aR = 1.1; l = 0; }
  c.save(); c.translate(jitter, 0);
  shadow(c, 24 - jitter, 44, 11, 3.5);
  for (const [x, d] of [[19, l], [29, -l]] as const) {
    c.beginPath(); c.roundRect(x - 3, 31 + b, 6, 9 + d * 0.35 - (k === 'cheer' ? 1 : 0), 2.5); wash(c, '#46576a', '#6c7f94', '#26313d', [x - 3, 31, 6, 10], 1.3);
    c.beginPath(); c.roundRect(x - 4, 39 + b + d * 0.35, 9, 5, [3, 3, 2, 2]); wash(c, '#5a3a26', '#7d5638', '#2e1e14', [x - 4, 39, 9, 5], 1.3);
  }
  if (extra !== 'nobag') { c.beginPath(); c.roundRect(face > 0 ? 9 : 29, 18 + b, 10, 13, 3); wash(c, '#9a6a3c', '#c49a68', '#5e3c20', [9, 18, 10, 13], 1.3); }
  const arm = (x: number, a: number, withTool: boolean) => {
    c.save(); c.translate(x, 19 + b); c.rotate(a);
    if (withTool && toolKind) { c.save(); c.scale(sgn, 1); tool(c, toolKind); c.restore(); }
    c.beginPath(); c.roundRect(-3, 0, 6, 12, 3); wash(c, tint(col, -0.08), tint(col, 0.35), tint(col, -0.45), [-3, 0, 6, 12], 1.3);
    c.beginPath(); c.arc(0, 12.5, 2.6, 0, 7); wash(c, '#f2c6a0', '#fde3cc', '#c98d68', [-3, 10, 6, 6], 1.1);
    c.restore();
  };
  // the back arm is drawn behind the body, the front arm (with its tool) in front when it is raised
  const crossed = k === 'shiver';
  if (!crossed) arm(front === 'R' ? 13 : 35, front === 'R' ? aL : aR, false);
  c.beginPath(); c.roundRect(13, 15 + b, 22, 19, [9, 9, 6, 6]);
  wash(c, col, tint(col, 0.4), tint(col, -0.5), [13, 15, 22, 19]);
  line(c, [[24, 18 + b], [24, 33 + b]], 0.9);
  c.beginPath(); c.roundRect(face > 0 ? 26 : 16, 25 + b, 6, 5, 1.5); c.strokeStyle = INK; c.lineWidth = 0.8; c.stroke();
  if (crossed) { arm(13, aL, false); arm(35, aR, false); }
  else arm(front === 'R' ? 35 : 13, front === 'R' ? aR : aL, true);
  c.beginPath(); c.roundRect(15, 14 + b, 18, 5, 2.5); wash(c, hat, tint(hat, 0.35), tint(hat, -0.45), [15, 14, 18, 5], 1.2);
  c.beginPath(); c.ellipse(24, 7 + b, 11, 10.5, 0, 0, 7);
  wash(c, '#f2c6a0', '#fde3cc', '#c98d68', [13, -3, 22, 21]);
  c.beginPath(); c.moveTo(14, 6 + b); c.quadraticCurveTo(13, 13 + b, 16, 14 + b); c.quadraticCurveTo(15, 9 + b, 17, 6 + b); c.closePath();
  c.moveTo(34, 6 + b); c.quadraticCurveTo(35, 13 + b, 32, 14 + b); c.quadraticCurveTo(33, 9 + b, 31, 6 + b); c.closePath();
  wash(c, hair, tint(hair, 0.3), tint(hair, -0.4), [13, 5, 22, 10], 1.1);
  const fx = face * 2.2;
  for (const ex of [19.5 + fx, 28.5 + fx]) {
    if (eyesClosed || k === 'cheer') { c.beginPath(); c.moveTo(ex - 2, 8 + b); c.quadraticCurveTo(ex, k === 'cheer' ? 5.8 + b : 9.2 + b, ex + 2, 8 + b); c.strokeStyle = INK; c.lineWidth = 1.2; c.stroke(); continue; }
    c.beginPath(); c.ellipse(ex, 8 + b, 1.9, 2.3, 0, 0, 7); c.fillStyle = INK; c.fill();
    c.beginPath(); c.arc(ex + 0.6, 7.2 + b, 0.7, 0, 7); c.fillStyle = '#fff'; c.fill();
  }
  c.fillStyle = k === 'shiver' ? 'rgba(120,160,220,.45)' : 'rgba(232,110,100,.45)';
  c.beginPath(); c.ellipse(17 + fx, 11.5 + b, 2.4, 1.6, 0, 0, 7); c.fill();
  c.beginPath(); c.ellipse(31 + fx, 11.5 + b, 2.4, 1.6, 0, 0, 7); c.fill();
  if (k === 'cheer') { c.beginPath(); c.ellipse(24 + fx, 13 + b, 2.6, 2, 0, 0, Math.PI); c.fillStyle = INK; c.fill(); }
  else if (k === 'shiver') line(c, [[21.5 + fx, 13 + b], [23 + fx, 12.4 + b], [24.5 + fx, 13 + b], [26 + fx, 12.4 + b]], 1);
  else line(c, [[22 + fx, 12.5 + b], [24 + fx, 13.6 + b], [26 + fx, 12.5 + b]], 1.1);
  c.beginPath(); c.moveTo(12.5, 5 + b); c.quadraticCurveTo(13, -6 + b, 24, -6.5 + b); c.quadraticCurveTo(35, -6 + b, 35.5, 5 + b); c.closePath();
  wash(c, hat, tint(hat, 0.4), tint(hat, -0.45), [12, -7, 24, 12]);
  c.beginPath(); c.roundRect(12, 2.5 + b, 24, 4, 2); wash(c, tint(hat, -0.15), tint(hat, 0.2), tint(hat, -0.5), [12, 2, 24, 5], 1.2);
  c.beginPath(); c.arc(24, -8 + b, 3.2, 0, 7); wash(c, '#fbf3e2', '#ffffff', '#c9bba0', [20, -12, 8, 8], 1.1);
  // little extras: breath puffs when cold, sparkles when cheering
  if (k === 'shiver') { const ph = (t * 0.8) % 1; c.save(); c.globalAlpha = 0.5 * (1 - ph); c.beginPath(); c.arc(24 + face * (12 + ph * 6), 12 + b - ph * 4, 2 + ph * 3, 0, 7); c.fillStyle = '#fff'; c.fill(); c.restore(); }
  if (k === 'cheer') for (let i = 0; i < 3; i++) { const a = t * 3 + i * 2.1, x = 24 + Math.cos(a) * 18, y = -6 + b + Math.sin(a) * 8; star(c, x, y, 2.6); }
  c.restore();
}
function star(c: Ctx, x: number, y: number, r: number) {
  c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2, rad = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rad, y + Math.sin(a) * rad); } c.closePath();
  c.fillStyle = '#ffd84a'; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.7; c.stroke();
}

/** Pip: a round, friendly drone with one big eye and spinning rotors. */
export function pip(c: Ctx, glow: boolean, t: number) {
  c.save(); c.translate(24, 30); c.scale(1.2, 1.2); c.translate(-24, -30); pipBody(c, glow, t); c.restore();
}
function pipBody(c: Ctx, glow: boolean, t: number) {
  const b = typeof document !== 'undefined' && document.body.classList.contains('calm') ? 0 : Math.sin(t * 3) * 3;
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

/* =====================================================================
 * Buildings and things on the island (all chapters).
 * Each function draws in the 48-unit tile space of the object's top-left tile.
 * ===================================================================== */
const WOOD = ['#a8743f', '#d4a46a', '#5e3a1c'] as const;
const STONE = ['#a7a39c', '#dcd8cf', '#5f5a54'] as const;
const poly = (c: Ctx, pts: Pt[]) => { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (const q of pts.slice(1)) c.lineTo(q[0], q[1]); c.closePath(); };
const rr = (c: Ctx, x: number, y: number, w: number, h: number, r: number | number[] = 3) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function plank(c: Ctx, x: number, y: number, w: number, h: number, i = 0) {
  rr(c, x, y, w, h, 2); wash(c, i % 2 ? '#c08a52' : WOOD[0], WOOD[1], WOOD[2], [x, y, w, h], 1.3);
  line(c, [[x + w * 0.2, y + h * 0.5], [x + w * 0.45, y + h * 0.45]], 0.6, 'rgba(46,38,34,.5)');
}
function stone(c: Ctx, x: number, y: number, r: number, seed: number) {
  blobPath(c, ellipsePts(x, y, r, r * 0.8, 8, 0.25, seed), 0.6, seed + 1); wash(c, STONE[0], STONE[1], STONE[2], [x - r, y - r, 2 * r, 2 * r], 1.3);
}

export function saw(c: Ctx) {
  shadow(c, 24, 43, 19, 4.5);
  for (const [a, b] of [[[8, 42], [22, 17]], [[22, 42], [8, 17]], [[28, 42], [42, 17]], [[42, 42], [28, 17]]] as [Pt, Pt][]) line(c, [a, b], 4.2, WOOD[2]);
  for (const [a, b] of [[[8, 42], [22, 17]], [[22, 42], [8, 17]], [[28, 42], [42, 17]], [[42, 42], [28, 17]]] as [Pt, Pt][]) line(c, [a, b], 2.2, WOOD[0]);
  rr(c, 3, 15, 41, 11, 5); wash(c, '#9a6a3c', '#c9965f', '#4e3018', [3, 15, 41, 11]);
  c.beginPath(); c.ellipse(44.5, 20.5, 3.2, 5.5, 0, 0, 7); wash(c, '#e8c590', '#fbe7c4', '#b08550', [41, 15, 7, 11], 1.4);
  c.beginPath(); c.ellipse(44.5, 20.5, 1.2, 2.2, 0, 0, 7); c.strokeStyle = '#b08550'; c.lineWidth = 0.8; c.stroke();
  // the saw stuck in the log
  poly(c, [[15, 15], [23, 15], [21, -3], [16, -3]]); wash(c, '#d5dade', '#ffffff', '#8a949c', [15, -3, 8, 18], 1.3);
  for (let y = 0; y < 14; y += 3) line(c, [[15.3 + y * 0.05, y], [14, y + 1.5]], 0.7);
  rr(c, 13.5, -8, 11, 6, 2.5); wash(c, '#e0533d', '#ff9a85', '#8e2012', [13, -8, 12, 6], 1.3);
}
export function sign(c: Ctx, text: string) {
  shadow(c, 24, 42, 8, 2.5);
  rr(c, 22, 16, 4.5, 26, 1.5); wash(c, WOOD[0], WOOD[1], WOOD[2], [22, 16, 5, 26], 1.3);
  blobPath(c, [[4, 4], [44, 3], [45, 23], [5, 24]], 0.6, 120); wash(c, '#e8c590', '#fbe7c4', '#a8743f', [4, 3, 41, 21]);
  c.fillStyle = INK; c.font = 'bold 12px Georgia, "Palatino Linotype", serif'; c.textAlign = 'center'; c.fillText(text, 24.5, 18);
  for (const x of [8, 41]) { c.beginPath(); c.arc(x, 7, 1, 0, 7); c.fill(); }
}
export function bridge(c: Ctx, tiles: number) {
  const w = tiles * 48;
  c.save(); c.fillStyle = 'rgba(46,38,34,.25)'; c.fillRect(-4, 12, w + 8, 38); c.restore();
  for (let i = 0, x = -6; x < w + 6; x += 12, i++) plank(c, x, 6, 12, 38, i);
  for (const y of [1, 41]) { rr(c, -9, y, w + 18, 7, 3); wash(c, '#7a4e2c', '#a87446', '#3e2512', [-9, y, w + 18, 7], 1.5); }
  for (const x of [-9, w / 2 - 3, w + 3]) for (const y of [-5, 37]) { rr(c, x, y, 6, 13, 2); wash(c, '#6a4224', '#93633a', '#36200e', [x, y, 6, 13], 1.3); }
}
export function fire(c: Ctx, lit: boolean, t: number) {
  for (let a = 0; a < 8; a++) stone(c, 24 + Math.cos(a * 0.785) * 13, 33 + Math.sin(a * 0.785) * 7, 4.4, 200 + a);
  c.save(); c.translate(24, 31);
  for (const r of [0.5, -0.5]) { c.save(); c.rotate(r); rr(c, -11, -2.5, 22, 5, 2.5); wash(c, '#7a4e2c', '#a87446', '#3e2512', [-11, -3, 22, 5], 1.2); c.restore(); }
  c.restore();
  if (!lit) return;
  const f = Math.sin(t * 12) * 2, g = Math.sin(t * 9 + 1) * 1.5;
  c.save(); c.globalAlpha = 0.35; const gl = c.createRadialGradient(24, 26, 2, 24, 26, 26); gl.addColorStop(0, '#ffd36b'); gl.addColorStop(1, 'rgba(255,180,80,0)'); c.fillStyle = gl; c.beginPath(); c.arc(24, 26, 26, 0, 7); c.fill(); c.restore();
  c.beginPath(); c.moveTo(14, 32); c.quadraticCurveTo(12 + g, 18, 20, 12 + f); c.quadraticCurveTo(22, 20, 24, 3 + f); c.quadraticCurveTo(28, 16, 30, 10 - g); c.quadraticCurveTo(37, 20, 34, 32); c.closePath();
  wash(c, '#f07a2a', '#ffd06a', '#b83a12', [12, 3, 25, 29], 1.4);
  c.beginPath(); c.moveTo(19, 32); c.quadraticCurveTo(19, 22, 24, 14 - f); c.quadraticCurveTo(29, 22, 29, 32); c.closePath(); c.fillStyle = '#ffe9a0'; c.fill();
}
export function fold(c: Ctx, wT: number, hT: number) {
  const w = wT * 48, h = hT * 48;
  c.save(); c.fillStyle = 'rgba(214,232,150,.28)'; c.fillRect(0, 0, w, h); c.restore();
  for (const y of [6, 16]) { line(c, [[2, y], [w - 2, y]], 3.2, WOOD[2]); line(c, [[2, y], [w - 2, y]], 1.6, WOOD[1]); }
  for (const y of [h - 12, h - 2]) { line(c, [[2, y], [w - 2, y]], 3.2, WOOD[2]); line(c, [[2, y], [w - 2, y]], 1.6, WOOD[1]); }
  for (const x of [2, w - 2]) { line(c, [[x, 6], [x, h - 2]], 3.2, WOOD[2]); line(c, [[x, 6], [x, h - 2]], 1.6, WOOD[1]); }
  for (let x = 0; x <= wT; x++) for (const y of [-4, h - 12]) { rr(c, x * 48 - 3, y, 6, 15, 2); wash(c, '#6a4224', '#93633a', '#36200e', [x * 48 - 3, y, 6, 15], 1.2); }
  for (let y = 1; y < hT; y++) for (const x of [-3, w - 3]) { rr(c, x, y * 48 - 6, 6, 15, 2); wash(c, '#6a4224', '#93633a', '#36200e', [x, y * 48 - 6, 6, 15], 1.2); }
}
export interface HutState { w: number; h: number; built?: boolean; got: number; need: number }
/** The research hut, or its outline with planks delivered so far. */
export function hut(c: Ctx, h: HutState, night: boolean, lamp: boolean) {
  const w = h.w * 48, hh = h.h * 48;
  if (!h.built) {
    c.save(); c.fillStyle = 'rgba(120,170,210,.18)'; c.fillRect(2, 2, w - 4, hh - 4);
    c.setLineDash([7, 6]); c.strokeStyle = INK; c.globalAlpha = 0.7; c.lineWidth = 2; c.strokeRect(3, 3, w - 6, hh - 6); c.restore();
    const piles = Math.ceil((h.got / h.need) * h.w * h.h);
    for (let i = 0; i < piles; i++) { const x = (i % h.w) * 48, y = ((i / h.w) | 0) * 48; for (let k = 0; k < 3; k++) plank(c, x + 8, y + 14 + k * 7, 32, 6, k); }
    return;
  }
  c.save(); c.fillStyle = 'rgba(46,38,34,.22)'; c.fillRect(8, 14, w, hh); c.restore();
  // log walls
  rr(c, 0, 14, w, hh - 14, 3); wash(c, '#a8743f', '#d4a46a', '#5e3a1c', [0, 14, w, hh - 14]);
  c.save(); rr(c, 0, 14, w, hh - 14, 3); c.clip();
  for (let y = 24; y < hh; y += 10) line(c, [[0, y], [w, y + 0.8]], 1, 'rgba(46,38,34,.55)');
  for (let y = 19; y < hh; y += 10) { c.beginPath(); c.arc(3, y, 3.2, 0, 7); c.arc(w - 3, y, 3.2, 0, 7); c.fillStyle = '#e3bf8a'; c.fill(); }
  c.restore();
  // turf roof with flowers
  // turf roof: straight eaves and ridge with a slightly ragged, grassy edge
  c.beginPath(); c.moveTo(-9, hh * 0.55);
  for (let x = -9; x <= w + 9; x += 6) c.lineTo(x, hh * 0.55 + ((x * 7) % 3) - 1);
  c.lineTo(w * 0.86, -16); c.lineTo(w * 0.14, -16); c.closePath();
  wash(c, '#7dae52', '#bfe28e', '#3c6e2c', [-9, -16, w + 18, hh * 0.55 + 16]);
  line(c, [[w * 0.14, -16], [w * 0.86, -16]], 2.2);
  for (let x = 8; x < w; x += 9) line(c, [[x, hh * 0.5], [x + 2, hh * 0.5 - 6]], 0.9, 'rgba(46,38,34,.5)');
  for (let x = 10; x < w - 8; x += 22) { c.beginPath(); c.arc(x + ((x * 7) % 9), -4 + ((x * 13) % (hh * 0.35)), 2.2, 0, 7); c.fillStyle = x % 44 ? '#f3d34a' : '#fff6e0'; c.fill(); }
  // door + windows
  rr(c, w / 2 - 11, hh - 30, 22, 30, [10, 10, 0, 0]); wash(c, '#5a3a22', '#7d5638', '#2a180c', [w / 2 - 11, hh - 30, 22, 30]);
  c.beginPath(); c.arc(w / 2 + 6, hh - 14, 1.4, 0, 7); c.fillStyle = '#e8c590'; c.fill();
  [[12, hh - 33], [w - 30, hh - 33]].forEach(([x, y], i) => {
    if (i && w < 110) return;
    rr(c, x, y, 18, 15, 2); wash(c, night ? '#ffd36b' : '#cfe6f2', night ? '#fff2c0' : '#ffffff', night ? '#e8a030' : '#8fb6cc', [x, y, 18, 15], 1.5);
    line(c, [[x + 9, y], [x + 9, y + 15]], 1.2); line(c, [[x, y + 7.5], [x + 18, y + 7.5]], 1.2);
  });
  if (lamp && night) { const g = c.createRadialGradient(w / 2, hh, 4, w / 2, hh, 80); g.addColorStop(0, 'rgba(255,220,120,.35)'); g.addColorStop(1, 'rgba(255,220,120,0)'); c.fillStyle = g; c.fillRect(w / 2 - 80, hh - 80, 160, 160); }
}
export function spring(c: Ctx, free: boolean, t: number) {
  for (let a = 0; a < 7; a++) stone(c, 24 + Math.cos(a * 0.9) * 15, 26 + Math.sin(a * 0.9) * 11, 5, 310 + a);
  c.beginPath(); c.ellipse(24, 26, 12, 8, 0, 0, 7); wash(c, free ? '#58b8d8' : '#5d8a9a', free ? '#d6f6ff' : '#9cc0cc', free ? '#1e6c8c' : '#3a5a66', [12, 18, 24, 16], 1.4);
  if (free) { const r = (t * 8) % 10; c.save(); c.globalAlpha = 1 - r / 10; c.beginPath(); c.ellipse(24, 26, r, r * 0.6, 0, 0, 7); c.strokeStyle = '#fff'; c.lineWidth = 1.2; c.stroke(); c.restore(); }
}
export function boulder(c: Ctx) {
  shadow(c, 24, 42, 22, 6);
  c.beginPath(); c.moveTo(2, 40); c.bezierCurveTo(-2, 10, 18, -4, 32, 2); c.bezierCurveTo(50, 8, 52, 34, 44, 42); c.closePath();
  wash(c, STONE[0], STONE[1], STONE[2], [0, -2, 50, 44], 2);
  c.save(); c.beginPath(); c.moveTo(2, 40); c.bezierCurveTo(-2, 10, 18, -4, 32, 2); c.bezierCurveTo(50, 8, 52, 34, 44, 42); c.closePath(); hatch(c, 26, 10, 26, 34, 3.2, 0.22); c.restore();
  blobPath(c, ellipsePts(19, 6, 10, 4, 8, 0.2, 330), 0.5); c.fillStyle = 'rgba(96,140,70,.75)'; c.fill();
  line(c, [[20, 18], [26, 28], [24, 36]], 1.1);
}
export function greenhouse(c: Ctx, wT: number, hT: number, grown: boolean) {
  const w = wT * 48, h = hT * 48;
  c.save(); c.fillStyle = 'rgba(46,38,34,.2)'; c.fillRect(6, 10, w, h); c.restore();
  rr(c, 0, h * 0.62, w, h * 0.38, 2); wash(c, '#7a4e2c', '#a87446', '#3e2512', [0, h * 0.62, w, h * 0.38]);
  poly(c, [[0, h * 0.35], [w * 0.5, -h * 0.25], [w, h * 0.35], [w, h * 0.64], [0, h * 0.64]]);
  wash(c, 'rgba(205,236,246,.85)', 'rgba(255,255,255,.9)', 'rgba(120,180,205,.8)', [0, -h * 0.25, w, h * 0.9], 2);
  for (let x = w / 6; x < w; x += w / 6) line(c, [[x, h * 0.64], [x, x < w / 2 ? h * 0.35 - (x / (w / 2)) * h * 0.6 : h * 0.35 - ((w - x) / (w / 2)) * h * 0.6]], 1.3);
  line(c, [[0, h * 0.35], [w, h * 0.35]], 1.3);
  if (grown) for (let i = 0; i < 6; i++) {
    const x = 12 + (i * (w - 24)) / 5;
    blobPath(c, ellipsePts(x, h * 0.6, 7, 6, 8, 0.25, 340 + i), 0.6); wash(c, '#4f9a4a', '#a3d67e', '#245c2c', [x - 7, h * 0.6 - 6, 14, 12], 1.2);
    c.beginPath(); c.arc(x + 3, h * 0.55, 2.6, 0, 7); wash(c, '#e8833a', '#ffc08a', '#9c4a1a', [x, h * 0.52, 6, 6], 1);
  }
  c.save(); c.globalAlpha = 0.5; poly(c, [[w * 0.15, h * 0.3], [w * 0.35, h * 0.05], [w * 0.4, h * 0.12], [w * 0.2, h * 0.38]]); c.fillStyle = '#fff'; c.fill(); c.restore();
}
export function wstation(c: Ctx, t: number) {
  shadow(c, 24, 43, 10, 3);
  rr(c, 22, 4, 4, 39, 1.5); wash(c, '#e9ecef', '#ffffff', '#9aa4ac', [22, 4, 4, 39], 1.3);
  const r = t * 6;
  for (let k = 0; k < 3; k++) { const a = r + k * 2.09, x = 24 + Math.cos(a) * 11, y = 4 + Math.sin(a) * 4; line(c, [[24, 4], [x, y]], 1.4); c.beginPath(); c.arc(x, y, 3, 0, 7); wash(c, '#e0533d', '#ff9a85', '#8e2012', [x - 3, y - 3, 6, 6], 1.1); }
  rr(c, 30, 21, 11, 17, 2); wash(c, '#ffffff', '#ffffff', '#b8c8d4', [30, 21, 11, 17], 1.4);
  c.fillStyle = '#4aa8d8'; c.fillRect(31.5, 30, 8, 6.5);
  for (let y = 24; y < 37; y += 3) line(c, [[38, y], [40, y]], 0.6);
}
export function pot(c: Ctx, t: number) {
  shadow(c, 24, 42, 14, 4);
  line(c, [[8, 42], [24, 5], [40, 42]], 3, INK); line(c, [[8, 42], [24, 5], [40, 42]], 1.4, '#7a7f86');
  c.beginPath(); c.ellipse(24, 30, 14, 11, 0, 0, Math.PI); c.lineTo(10, 24); c.lineTo(38, 24); c.closePath(); wash(c, '#4a4f56', '#8a9098', '#1a1e22', [10, 24, 28, 17]);
  c.beginPath(); c.ellipse(24, 24, 14, 4, 0, 0, 7); wash(c, '#d0682c', '#ffae6a', '#7c2e0c', [10, 20, 28, 8], 1.4);
  for (let k = 0; k < 2; k++) { const y = 16 - ((t * 10 + k * 8) % 14); c.save(); c.globalAlpha = 0.6; c.beginPath(); c.moveTo(20 + k * 8, y + 6); c.quadraticCurveTo(16 + k * 8, y + 2, 20 + k * 8, y - 2); c.strokeStyle = INK; c.lineWidth = 1; c.stroke(); c.restore(); }
}
export function sample(c: Ctx, id: string, t: number) {
  const col: Record<string, [string, string, string]> = { basalt: ['#3a3438', '#7a7078', '#151214'], pimpsten: ['#b0a898', '#ece4d6', '#6e665a'], obsidian: ['#1a1a2c', '#6a6aa0', '#05050c'] };
  const [b, l, d] = col[id] ?? col.basalt;
  shadow(c, 24, 40, 14, 4.5);
  for (let i = 0; i < 3; i++) { const a = i * 2.1; const x = 24 + Math.cos(a) * 6, y = 28 + Math.sin(a) * 4; blobPath(c, ellipsePts(x, y, 8 - i, 6 - i * 0.6, 7, 0.3, 360 + i), 0.6); wash(c, b, l, d, [x - 8, y - 6, 16, 12], 1.3); }
  const p = 0.5 + 0.5 * Math.sin(t * 3); c.save(); c.globalAlpha = 0.35 + 0.5 * p; c.setLineDash([3, 3]); c.beginPath(); c.arc(24, 28, 17, 0, 7); c.strokeStyle = '#e8a020'; c.lineWidth = 2.2; c.stroke(); c.restore();
}
export function shop(c: Ctx) {
  shadow(c, 24, 43, 20, 4.5);
  for (const x of [6, 38]) { rr(c, x, 25, 4.5, 18, 1.5); wash(c, WOOD[0], WOOD[1], WOOD[2], [x, 25, 5, 18], 1.2); }
  rr(c, 3, 17, 42, 9, 2.5); wash(c, '#9a6a3c', '#c9965f', '#4e3018', [3, 17, 42, 9]);
  rr(c, 9, 7, 13, 10, 2); wash(c, '#2f9a4e', '#8ae0a0', '#145a28', [9, 7, 13, 10], 1.3);
  c.beginPath(); c.arc(33, 11, 6, 0, 7); wash(c, '#f2c230', '#fff0a0', '#a87a10', [27, 5, 12, 12], 1.3);
  c.beginPath(); c.moveTo(16, 7); c.quadraticCurveTo(24, -1, 32, 5); c.strokeStyle = '#d0402a'; c.lineWidth = 1.8; c.stroke();
}
export function solar(c: Ctx, day: boolean, t: number, seed: number) {
  shadow(c, 24, 42, 18, 4.5);
  rr(c, 22, 26, 4, 16, 1.5); wash(c, '#6a6f76', '#9aa0a8', '#33373c', [22, 26, 4, 16], 1.2);
  c.save(); c.translate(24, 22); c.transform(1, 0, -0.35, 0.7, 0, 0);
  rr(c, -20, -14, 40, 28, 2); wash(c, '#3268b8', '#8fb8ee', '#122a5c', [-20, -14, 40, 28], 1.8);
  for (let i = 1; i < 4; i++) line(c, [[-20 + i * 10, -14], [-20 + i * 10, 14]], 0.8, '#d8e2ee');
  line(c, [[-20, 0], [20, 0]], 0.8, '#d8e2ee');
  if (day) { c.fillStyle = `rgba(255,255,255,${0.2 + 0.2 * Math.sin(t * 2 + seed)})`; c.fillRect(-14, -12, 8, 24); }
  c.restore();
}
export function wind(c: Ctx, t: number, seed: number) {
  shadow(c, 24, 43, 8, 2.5);
  poly(c, [[21, 43], [23, -20], [25, -20], [27, 43]]); wash(c, '#eef0f2', '#ffffff', '#a8b0b8', [21, -20, 6, 63], 1.4);
  const a = t * 3 + seed;
  for (let k = 0; k < 3; k++) { c.save(); c.translate(24, -22); c.rotate(a + k * 2.094); c.beginPath(); c.ellipse(0, -12, 3.6, 13, 0, 0, 7); wash(c, '#ffffff', '#ffffff', '#b8c0c8', [-4, -25, 8, 26], 1.3); c.restore(); }
  c.beginPath(); c.arc(24, -22, 3, 0, 7); wash(c, '#6a6f76', '#9aa0a8', '#33373c', [21, -25, 6, 6], 1.2);
}
export function battery(c: Ctx, lvl: number) {
  shadow(c, 24, 43, 16, 4.5);
  rr(c, 17, 3, 14, 8, 2); wash(c, '#f2c230', '#fff0a0', '#a87a10', [17, 3, 14, 8], 1.3);
  rr(c, 8, 9, 32, 33, 6); wash(c, '#4a4f56', '#8a9098', '#1a1e22', [8, 9, 32, 33]);
  rr(c, 14, 15, 20, 21, 2); c.fillStyle = '#252a2e'; c.fill();
  rr(c, 14, 36 - 21 * lvl, 20, 21 * lvl, 2); c.fillStyle = lvl > 0.5 ? '#4fb868' : '#f2c230'; c.fill();
  poly(c, [[26, 17], [19, 27], [24, 27], [21, 35], [29, 24], [24, 24]]); c.fillStyle = '#fff'; c.fill(); c.strokeStyle = INK; c.lineWidth = 0.8; c.stroke();
}
export function fyr(c: Ctx, lit: boolean, t: number) {
  shadow(c, 24, 44, 16, 4.5);
  poly(c, [[12, 44], [17, -34], [31, -34], [36, 44]]); wash(c, '#f6f2ea', '#ffffff', '#b8b0a2', [12, -34, 24, 78], 1.8);
  for (const [y, h] of [[-14, 9], [14, 9]] as const) { c.save(); poly(c, [[12, 44], [17, -34], [31, -34], [36, 44]]); c.clip(); c.fillStyle = '#d23040'; c.fillRect(10, y, 28, h); c.restore(); line(c, [[13.5, y], [34.5, y]], 0.9); line(c, [[13, y + h], [35, y + h]], 0.9); }
  rr(c, 13, -42, 22, 8, 1.5); wash(c, '#3a3f44', '#6a7078', '#15181a', [13, -42, 22, 8], 1.3);
  rr(c, 16, -56, 16, 14, 2); wash(c, lit ? '#ffe36b' : '#8a96a0', lit ? '#fff8c8' : '#c0cad2', lit ? '#e8a020' : '#4e5860', [16, -56, 16, 14], 1.5);
  line(c, [[24, -56], [24, -42]], 1);
  poly(c, [[12, -56], [24, -67], [36, -56]]); wash(c, '#d23040', '#ff8a8a', '#7a1018', [12, -67, 24, 11], 1.5);
  if (lit) {
    c.save(); c.translate(24, -49); c.rotate(t * 1.5);
    const g = c.createLinearGradient(0, 0, 140, 0); g.addColorStop(0, 'rgba(255,240,150,.75)'); g.addColorStop(1, 'rgba(255,240,150,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(0, 0); c.lineTo(140, -18); c.lineTo(140, 18); c.closePath(); c.fill(); c.restore();
  }
}
export function varde(c: Ctx) {
  shadow(c, 24, 43, 13, 3.5);
  ([[24, 38, 12], [24, 26, 10], [24, 15, 8], [24, 6, 6]] as const).forEach(([x, y, r], i) => stone(c, x + (i % 2 ? 1 : -1), y, r, 400 + i));
}
export function stake(c: Ctx) {
  shadow(c, 24, 43, 6, 2);
  rr(c, 22, 6, 4, 37, 1); wash(c, '#e0533d', '#ff9a85', '#8e2012', [22, 6, 4, 37], 1.2);
  c.fillStyle = '#fff'; c.fillRect(22.6, 14, 2.8, 6); c.fillRect(22.6, 28, 2.8, 6);
  blobPath(c, [[27, 6], [38, 8], [37, 17], [27, 16]], 0.4, 410); wash(c, '#ffffff', '#ffffff', '#c8c0b0', [27, 6, 11, 11], 1.2);
}
/** Polar hut on the glacier: an igloo-like dome of snow blocks. */
export function phut(c: Ctx, built: boolean, night: boolean) {
  const w = 96, h = 96;
  if (!built) { c.save(); c.setLineDash([7, 6]); c.strokeStyle = INK; c.globalAlpha = 0.7; c.lineWidth = 2; c.strokeRect(3, 3, w - 6, h - 6); c.restore(); return; }
  c.save(); c.fillStyle = 'rgba(46,60,80,.2)'; c.beginPath(); c.ellipse(w / 2 + 6, h - 8, w / 2, 16, 0, 0, 7); c.fill(); c.restore();
  c.beginPath(); c.moveTo(0, h - 6); c.quadraticCurveTo(0, 6, w / 2, 6); c.quadraticCurveTo(w, 6, w, h - 6); c.closePath();
  wash(c, '#f4f9fc', '#ffffff', '#a8c4d6', [0, 6, w, h - 12], 2);
  c.save(); c.beginPath(); c.moveTo(0, h - 6); c.quadraticCurveTo(0, 6, w / 2, 6); c.quadraticCurveTo(w, 6, w, h - 6); c.closePath(); c.clip();
  for (let y = 26, r = 0; y < h - 6; y += 16, r++) { line(c, [[0, y], [w, y]], 0.9, 'rgba(46,38,34,.4)'); for (let x = (r % 2) * 12; x < w; x += 24) line(c, [[x, y - 16], [x, y]], 0.9, 'rgba(46,38,34,.35)'); }
  c.restore();
  rr(c, w / 2 - 12, h - 34, 24, 28, [12, 12, 0, 0]); wash(c, '#5a3a22', '#7d5638', '#2a180c', [w / 2 - 12, h - 34, 24, 28]);
  for (const x of [14, w - 28]) { rr(c, x, h - 47, 14, 12, 2); wash(c, night ? '#ffd36b' : '#cfe6f2', night ? '#fff2c0' : '#ffffff', night ? '#e8a030' : '#8fb6cc', [x, h - 47, 14, 12], 1.3); }
  rr(c, w - 26, -2, 8, 17, 1.5); wash(c, '#6a6f76', '#9aa0a8', '#33373c', [w - 26, -2, 8, 17], 1.3);
}
export function raftsite(c: Ctx, built: boolean, signText: string) {
  shadow(c, 24, 41, 16, 4);
  if (built) {
    for (let i = 0; i < 5; i++) plank(c, 4, 14 + i * 6, 40, 6, i);
    line(c, [[10, 13], [10, 45]], 2.2, '#e3bf8a'); line(c, [[38, 13], [38, 45]], 2.2, '#e3bf8a');
    return;
  }
  sign(c, signText);
}
export function dock(c: Ctx, t: number) {
  shadow(c, 0, 40, 40, 5);
  for (let i = 0; i < 7; i++) for (const x of [-i * 44 + 4, -i * 44 + 36]) { rr(c, x, 33, 6, 15, 1.5); wash(c, '#5e3a1c', '#86582e', '#2e1a0a', [x, 33, 6, 15], 1.2); }
  for (let i = 0; i < 15; i++) plank(c, -260 + i * 20, 18, 19, 18, i);
  c.strokeStyle = INK; c.lineWidth = 1.6; c.strokeRect(-260, 18, 300, 18);
  const b = Math.sin(t * 1.6) * 2;
  c.save(); c.translate(-250, 44 + b);
  poly(c, [[0, 0], [46, 0], [38, 12], [8, 12]]); wash(c, '#e0533d', '#ff9a85', '#8e2012', [0, 0, 46, 12], 1.6);
  c.fillStyle = '#fff'; c.fillRect(4, 0.8, 38, 2.6);
  c.restore();
}
export function balloonBase(c: Ctx, up: boolean, t: number) {
  shadow(c, 24, 44, 12, 3);
  rr(c, 14, 30, 20, 14, 3); wash(c, '#9a6a3c', '#c9965f', '#4e3018', [14, 30, 20, 14]);
  for (let y = 34; y < 44; y += 4) line(c, [[15, y], [33, y]], 0.6, 'rgba(46,38,34,.5)');
  if (!up) {
    c.beginPath(); c.ellipse(24, 24, 18, 7, 0, 0, 7); wash(c, '#e0533d', '#ff9a85', '#8e2012', [6, 17, 36, 14]);
    c.beginPath(); c.ellipse(24, 22, 10, 4, 0, 0, 7); wash(c, '#f2c230', '#fff0a0', '#a87a10', [14, 18, 20, 8], 1.2);
  } else {
    c.beginPath(); c.moveTo(24, 30); c.quadraticCurveTo(30 + Math.sin(t) * 8, -60, 24, -150); c.strokeStyle = 'rgba(46,38,34,.6)'; c.lineWidth = 1; c.stroke();
  }
}
export function balloon(c: Ctx, s: number) {
  c.save(); c.translate(24, 0); c.scale(s, s);
  const env = () => { c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-34, 0, -26, -36, 0, -36); c.bezierCurveTo(26, -36, 34, 0, 0, 26); };
  env(); wash(c, '#e0533d', '#ffb08a', '#8e2012', [-30, -36, 60, 62], 1.8);
  c.beginPath(); c.moveTo(0, 26); c.bezierCurveTo(-10, 0, -10, -36, 0, -36); c.bezierCurveTo(10, -36, 10, 0, 0, 26); wash(c, '#f2c230', '#fff0a0', '#a87a10', [-9, -36, 18, 62], 1.3);
  line(c, [[-4, 26], [-6, 36]], 1); line(c, [[4, 26], [6, 36]], 1);
  rr(c, -7, 36, 14, 10, 2); wash(c, '#6a6f76', '#9aa0a8', '#33373c', [-7, 36, 14, 10], 1.3);
  c.restore();
}

/* =====================================================================
 * Puzzle windows and journal pages in the storybook style.
 * Instead of rewriting each puzzle, three shared layers are applied:
 *  1. canvas puzzles: every filled shape gets an ink outline (inkContext),
 *  2. canvas puzzles: paper grain and a warm tone multiplied on top after each frame (paperPass),
 *  3. SVG puzzles and journal pictures: a hand-drawn wobble filter and paper backgrounds.
 * ===================================================================== */
const alphaOf = (style: unknown): number => {
  if (typeof style !== 'string') return 1;
  const m = style.match(/rgba?\([^)]*,\s*([\d.]+)\s*\)$/);
  return m && style.startsWith('rgba') ? parseFloat(m[1]) : 1;
};
type Drawn = HTMLCanvasElement & { __sbDrawn?: boolean };

/** Wraps a 2D context so filled shapes are outlined in ink. */
export function inkContext(real: CanvasRenderingContext2D): CanvasRenderingContext2D {
  const cv = real.canvas as Drawn;
  const outline = (strokeFn: () => void) => {
    if (real.globalAlpha < 0.6 || alphaOf(real.fillStyle) < 0.6) return;
    real.save(); real.setLineDash([]); real.strokeStyle = INK; real.lineWidth = 1.7; real.lineJoin = 'round'; real.globalAlpha = Math.min(1, real.globalAlpha);
    strokeFn(); real.restore();
  };
  return new Proxy(real, {
    get(t, prop) {
      if (prop === 'fill') return (...a: unknown[]) => {
        cv.__sbDrawn = true;
        (t.fill as (...x: unknown[]) => void)(...a);
        outline(() => (a[0] instanceof Path2D ? t.stroke(a[0]) : t.stroke()));
      };
      if (prop === 'fillRect') return (x: number, y: number, w: number, h: number) => {
        cv.__sbDrawn = true;
        t.fillRect(x, y, w, h);
        const tr = t.getTransform(), area = Math.abs(w * h * tr.a * tr.d);
        if (area < cv.width * cv.height * 0.2 && Math.abs(w * tr.a) > 3 && Math.abs(h * tr.d) > 3) outline(() => t.strokeRect(x, y, w, h));
      };
      const v = Reflect.get(t, prop, t);
      if (typeof v === 'function') { if (prop === 'clearRect' || prop === 'drawImage') cv.__sbDrawn = true; return v.bind(t); }
      return v;
    },
    set(t, prop, value) { return Reflect.set(t, prop, value, t); },
  });
}

let paper: HTMLCanvasElement | null = null;
function paperTile(): HTMLCanvasElement {
  if (paper) return paper;
  paper = document.createElement('canvas'); paper.width = paper.height = 128;
  const c = paper.getContext('2d')!, img = c.createImageData(128, 128), r = rnd(77);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = 0.955 + r() * 0.045;
    img.data[i] = 255 * n; img.data[i + 1] = 251 * n; img.data[i + 2] = 240 * n; img.data[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
  return paper;
}
/** Multiplies paper grain over puzzle canvases that were redrawn this frame. */
export function paperPass(): void {
  document.querySelectorAll<Drawn>('#modal canvas.pz').forEach((cv) => {
    if (!cv.__sbDrawn) return;
    cv.__sbDrawn = false;
    const c = cv.getContext('2d') as CanvasRenderingContext2D & { __real?: CanvasRenderingContext2D };
    const real = c.__real ?? c;
    real.save(); real.setTransform(1, 0, 0, 1, 0, 0); real.globalCompositeOperation = 'multiply';
    real.fillStyle = real.createPattern(paperTile(), 'repeat')!; real.fillRect(0, 0, cv.width, cv.height); real.restore();
  });
}

const FILTER_ID = 'sb-ink';
/** Installs the SVG filter and watches the windows for puzzle canvases and pictures to restyle. */
export function installPuzzleStyle(): void {
  const defs = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  defs.setAttribute('width', '0'); defs.setAttribute('height', '0'); defs.setAttribute('aria-hidden', 'true');
  defs.style.position = 'absolute';
  defs.innerHTML = `<filter id="${FILTER_ID}" x="-3%" y="-3%" width="106%" height="106%"><feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  document.body.appendChild(defs);
  const restyle = (root: ParentNode) => {
    root.querySelectorAll<HTMLCanvasElement & { __sb?: boolean }>('canvas.pz').forEach((cv) => {
      if (cv.__sb) return; cv.__sb = true;
      const orig = cv.getContext.bind(cv) as (t: string, o?: unknown) => RenderingContext | null;
      let wrapped: CanvasRenderingContext2D | null = null;
      (cv as unknown as { getContext: unknown }).getContext = (type: string, o?: unknown) => {
        if (type !== '2d') return orig(type, o);
        if (!wrapped) { const real = orig('2d', o) as CanvasRenderingContext2D; wrapped = inkContext(real); (wrapped as unknown as { __real: CanvasRenderingContext2D }).__real = real; }
        return wrapped;
      };
    });
    root.querySelectorAll<SVGSVGElement>('svg:not(.i)').forEach((svg) => {
      const box = svg.viewBox?.baseVal;
      if (!box || box.width < 100) return;                 // leave icons alone
      const only = svg.firstElementChild;
      if (svg.children.length === 1 && only?.getAttribute('data-sb') === '1') return;
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      g.setAttribute('data-sb', '1'); g.setAttribute('filter', `url(#${FILTER_ID})`);
      while (svg.firstChild) g.appendChild(svg.firstChild);
      svg.appendChild(g);
    });
  };
  const modal = document.getElementById('modal');
  if (!modal) return;
  new MutationObserver((muts) => { for (const m of muts) restyle(m.target as ParentNode); }).observe(modal, { childList: true, subtree: true });
}

/* ---------- free-build decorations (after chapter 5) ---------- */
export function bench(c: Ctx) {
  shadow(c, 24, 42, 17, 3.5);
  for (const x of [9, 35]) { rr(c, x, 28, 4, 14, 1.5); wash(c, '#6a4224', '#93633a', '#36200e', [x, 28, 4, 14], 1.2); }
  plank(c, 5, 15, 38, 6, 0); plank(c, 5, 24, 38, 6, 1);
}
export function lantern(c: Ctx, lit: boolean, t: number) {
  shadow(c, 24, 43, 6, 2);
  rr(c, 22.5, 12, 3, 31, 1); wash(c, '#3a3f44', '#6a7078', '#15181a', [22, 12, 4, 31], 1.2);
  if (lit) { c.save(); c.globalAlpha = 0.35 + 0.05 * Math.sin(t * 7); const g = c.createRadialGradient(24, 6, 1, 24, 6, 20); g.addColorStop(0, '#ffe08a'); g.addColorStop(1, 'rgba(255,224,138,0)'); c.fillStyle = g; c.beginPath(); c.arc(24, 6, 20, 0, 7); c.fill(); c.restore(); }
  rr(c, 18, -1, 12, 14, 2); wash(c, lit ? '#ffd36b' : '#cfe6f2', lit ? '#fff2c0' : '#ffffff', lit ? '#e8a030' : '#8fb6cc', [18, -1, 12, 14], 1.4);
  poly(c, [[16, -1], [24, -7], [32, -1]]); wash(c, '#3a3f44', '#6a7078', '#15181a', [16, -7, 16, 6], 1.2);
}
export function flag(c: Ctx, color: string, t: number) {
  shadow(c, 24, 43, 5, 2);
  rr(c, 22.5, -8, 3, 51, 1); wash(c, '#e8c590', '#fbe7c4', '#a8743f', [22, -8, 4, 51], 1.2);
  const w = (k: number) => Math.sin(t * 4 + k) * 2.2;
  c.beginPath(); c.moveTo(25, -6); c.quadraticCurveTo(33, -8 + w(0), 41, -5 + w(1)); c.lineTo(41, 7 + w(1)); c.quadraticCurveTo(33, 4 + w(0), 25, 6); c.closePath();
  wash(c, color, tint(color, 0.4), tint(color, -0.45), [25, -8, 16, 16], 1.4);
  star(c, 33, 0 + w(0.5) * 0.5, 2.6);
}
export function flowerbed(c: Ctx, wT: number, hT: number, seed: number) {
  const w = wT * 48, h = hT * 48;
  rr(c, 3, 3, w - 6, h - 6, 10); wash(c, '#6b4a2e', '#8f6a46', '#3c2614', [3, 3, w - 6, h - 6], 1.6);
  const r = rnd(seed), cols = ['#e0533d', '#f2c230', '#ffffff', '#c86ad8', '#ff9a85'];
  for (let y = 14; y < h - 8; y += 14) for (let x = 14; x < w - 8; x += 14) {
    const fx = x + (r() - 0.5) * 6, fy = y + (r() - 0.5) * 6, col = cols[Math.floor(r() * cols.length)];
    line(c, [[fx, fy + 2], [fx, fy + 7]], 1.2, '#2f6a35');
    for (let k = 0; k < 5; k++) { const a = (k / 5) * Math.PI * 2; c.beginPath(); c.arc(fx + Math.cos(a) * 2.6, fy + Math.sin(a) * 2.6, 2, 0, 7); c.fillStyle = col; c.fill(); }
    c.beginPath(); c.arc(fx, fy, 1.5, 0, 7); c.fillStyle = '#f2c230'; c.fill();
  }
}
export function path(c: Ctx, wT: number, hT: number, seed: number) {
  const r = rnd(seed);
  for (let y = 0; y < hT * 48; y += 16) for (let x = (y / 16) % 2 ? 8 : 0; x < wT * 48; x += 16) {
    blobPath(c, ellipsePts(x + 8, y + 8, 7 + r() * 1.5, 6 + r(), 7, 0.2, Math.floor(r() * 1000)), 0.5);
    wash(c, '#c9c2b4', '#ece6da', '#8a8274', [x, y, 16, 16], 1.1);
  }
}

/* ---------- island events: supply boat, whale, storm ---------- */
/** The supply boat, drawn on a 2×1-tile box with the captain aboard; it rocks on the waves. */
export function boat(c: Ctx, t: number) {
  const rock = Math.sin(t * 1.6) * 0.04, bob = Math.sin(t * 2.1) * 1.5;
  c.save(); c.translate(48, 34 + bob); c.rotate(rock); c.translate(-48, -34);
  c.save(); c.globalAlpha = 0.25; c.fillStyle = '#0d3550'; c.beginPath(); c.ellipse(48, 44, 40, 5, 0, 0, 7); c.fill(); c.restore();
  rr(c, 45, -26, 3, 50, 1); wash(c, '#6a4224', '#93633a', '#36200e', [45, -26, 3, 50], 1.2);
  poly(c, [[49, -24], [78, 14], [49, 16]]); wash(c, '#f3ead2', '#ffffff', '#cbbf9e', [49, -24, 29, 40], 1.4);
  poly(c, [[44, -20], [20, 12], [44, 14]]); wash(c, '#e5533d', '#f78a6e', '#9e2f20', [20, -20, 24, 34], 1.4);
  c.save(); c.translate(52, -14); personBody(c, '#2d5fa8', '#1f2a2e', -1, 0, 0, undefined, { k: 'idle', t }); c.restore();
  c.beginPath(); c.moveTo(6, 22); c.lineTo(90, 22); c.quadraticCurveTo(84, 42, 70, 44); c.lineTo(24, 44); c.quadraticCurveTo(10, 40, 6, 22); c.closePath();
  wash(c, '#8a5a32', '#b07c4a', '#4a2c14', [6, 22, 84, 22], 1.8);
  line(c, [[10, 30], [86, 30]], 1, 'rgba(31,42,46,.5)'); line(c, [[16, 37], [80, 37]], 1, 'rgba(31,42,46,.5)');
  c.restore();
  c.save(); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2; for (let i = 0; i < 3; i++) { const x = 6 + ((t * 10 + i * 30) % 84); c.beginPath(); c.moveTo(x, 46); c.quadraticCurveTo(x + 5, 43, x + 10, 46); c.stroke(); } c.restore();
}
/** A whale surfacing: the back rolls over the water, then it blows a spout. `p` runs 0..1 over a 9 s cycle. */
export function whale(c: Ctx, t: number) {
  const p = (t % 9) / 9, up = p < 0.45 ? Math.sin((p / 0.45) * Math.PI) : 0;
  c.save();
  if (up > 0.02) {
    c.beginPath(); c.ellipse(48, 34 - up * 9, 36, 10 * up + 1, 0, Math.PI, 0); c.closePath();
    wash(c, '#3d5568', '#6a8aa0', '#1c2a36', [12, 24 - up * 9, 72, 12], 1.8);
    c.fillStyle = '#1f2a2e'; c.beginPath(); c.arc(30, 30 - up * 8, 1.6, 0, 7); c.fill();
    if (p > 0.15 && p < 0.4) { const s = (p - 0.15) / 0.25; c.globalAlpha = 1 - s; c.strokeStyle = '#ffffff'; c.lineWidth = 2.5;
      for (const dx of [-6, 0, 6]) { c.beginPath(); c.moveTo(40, 26 - up * 9); c.quadraticCurveTo(40 + dx, 6 - s * 14, 40 + dx * 2.2, 2 - s * 10); c.stroke(); } c.globalAlpha = 1; }
  }
  if (p > 0.5 && p < 0.8) { const s = (p - 0.5) / 0.3; c.save(); c.translate(70, 34); c.rotate(-0.2); c.globalAlpha = Math.sin(s * Math.PI);
    poly(c, [[0, 0], [-10, -16 * Math.sin(s * Math.PI)], [0, -9], [10, -16 * Math.sin(s * Math.PI)]]); wash(c, '#3d5568', '#6a8aa0', '#1c2a36', [-10, -16, 20, 16], 1.4); c.restore(); }
  c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.ellipse(48, 35, 40 * (0.6 + up * 0.4), 4, 0, 0, 7); c.stroke();
  c.restore();
}
/** Storm on top of the whole view: a dark sky and slanting rain. `k` is the strength 0..1. */
export function storm(c: Ctx, vw: number, vh: number, t: number, k: number, calm = false) {
  if (k <= 0) return;
  c.save();
  c.fillStyle = `rgba(30,40,60,${0.28 * k})`; c.fillRect(0, 0, vw, vh);
  c.strokeStyle = `rgba(210,225,240,${0.45 * k})`; c.lineWidth = 1.3; c.beginPath();
  const n = Math.round((calm ? 60 : 160) * k), sp = calm ? 0.25 : 1;
  for (let i = 0; i < n; i++) {
    const h1 = ((i * 7919) % 1000) / 1000, h2 = ((i * 104729) % 1000) / 1000;
    const x = ((h1 * vw + t * 260 * sp) % (vw + 60)) - 30, y = ((h2 * vh + t * 700 * sp) % (vh + 40)) - 20;
    c.moveTo(x, y); c.lineTo(x - 7, y + 16);
  }
  c.stroke(); c.restore();
}
