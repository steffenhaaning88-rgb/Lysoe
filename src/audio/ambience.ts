/**
 * Ambient sound, made in the browser from noise (no files): waves near the sea, wind up on the
 * glacier and cliffs, bubbling and rumbling near the lava, birdsong in the forest by day, and the
 * crackle of the campfire at night. Each layer's volume follows where the player is (ambienceMix).
 */
import { W, H, I, T, ter, reg } from '../world/island.ts';

export interface Mix { waves: number; wind: number; lava: number; birds: number; fire: number }

/** How loud each layer should be at (px, py): 0–1, from the terrain within a few tiles. */
export function ambienceMix(px: number, py: number, o: { night: boolean; fireDist?: number } = { night: false }): Mix {
  const cx = Math.floor(px), cy = Math.floor(py);
  let sea = 99, lava = 99, cold = 0, trees = 0, n = 0;
  for (let y = cy - 6; y <= cy + 6; y++) for (let x = cx - 6; x <= cx + 6; x++) {
    if (x < 0 || y < 0 || x >= W || y >= H) { sea = Math.min(sea, Math.hypot(x - cx, y - cy)); continue; }
    const t = ter[I(x, y)], d = Math.hypot(x - cx, y - cy);
    if (d > 6) continue;
    n++;
    if (t === T.SEA || t === T.TIDAL) sea = Math.min(sea, d);
    if (t === T.LAVA || t === T.CRATER) lava = Math.min(lava, d);
    if (t === T.SNOW || t === T.ICE || t === T.CLIFF) cold++;
    if (t === T.FOREST) trees++;
  }
  const near = (d: number, r: number) => Math.max(0, 1 - d / r);
  const region = reg[I(Math.max(0, Math.min(W - 1, cx)), Math.max(0, Math.min(H - 1, cy)))];
  return {
    waves: near(sea, 7),
    lava: near(lava, 6),
    wind: Math.min(1, 0.15 + (cold / Math.max(1, n)) * 1.4 + (region === 4 ? 0.3 : 0)),
    birds: o.night ? 0 : Math.min(1, (trees / Math.max(1, n)) * 2.2 + (region === 2 ? 0.2 : 0)),
    fire: o.night && o.fireDist !== undefined ? near(o.fireDist, 6) : 0,
  };
}

export class Ambience {
  private ac: AudioContext | null = null;
  private gains: Partial<Record<keyof Mix, GainNode>> = {};
  private master!: GainNode;
  private nextBird = 0;
  private nextPop = 0;
  private nextCrackle = 0;
  private mix: Mix = { waves: 0, wind: 0, lava: 0, birds: 0, fire: 0 };

  constructor() {
    const start = () => { this.ensure(); removeEventListener('pointerdown', start); removeEventListener('keydown', start); };
    addEventListener('pointerdown', start);
    addEventListener('keydown', start);
  }

  private noise(seconds = 4): AudioBufferSourceNode {
    const ac = this.ac!, b = ac.createBuffer(1, ac.sampleRate * seconds, ac.sampleRate), d = b.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.random() * 2 - 1; last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } // soft "brown" noise
    const s = ac.createBufferSource(); s.buffer = b; s.loop = true; return s;
  }

  private ensure(): void {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try { this.ac = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)(); } catch { return; }
    const ac = this.ac;
    this.master = ac.createGain(); this.master.gain.value = 0; this.master.connect(ac.destination);
    // waves: low noise that swells and falls every ~7 s
    { const src = this.noise(), lp = ac.createBiquadFilter(), g = ac.createGain(), swell = ac.createGain(), lfo = ac.createOscillator(), lfoG = ac.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 600; lfo.frequency.value = 0.14; lfoG.gain.value = 0.5; swell.gain.value = 0.55;
      lfo.connect(lfoG); lfoG.connect(swell.gain); src.connect(lp); lp.connect(swell); swell.connect(g); g.connect(this.master); g.gain.value = 0; src.start(); lfo.start(); this.gains.waves = g; }
    // wind: band-passed noise whose pitch wanders
    { const src = this.noise(), bp = ac.createBiquadFilter(), g = ac.createGain(), lfo = ac.createOscillator(), lfoG = ac.createGain();
      bp.type = 'bandpass'; bp.frequency.value = 500; bp.Q.value = 0.8; lfo.frequency.value = 0.07; lfoG.gain.value = 250;
      lfo.connect(lfoG); lfoG.connect(bp.frequency); src.connect(bp); bp.connect(g); g.connect(this.master); g.gain.value = 0; src.start(); lfo.start(); this.gains.wind = g; }
    // lava: deep rumble (pops are added in update)
    { const src = this.noise(), lp = ac.createBiquadFilter(), g = ac.createGain();
      lp.type = 'lowpass'; lp.frequency.value = 120; src.connect(lp); lp.connect(g); g.connect(this.master); g.gain.value = 0; src.start(); this.gains.lava = g; }
    for (const k of ['birds', 'fire'] as const) { const g = ac.createGain(); g.gain.value = 0; g.connect(this.master); this.gains[k] = g; }
  }

  private chirp(t: number) {
    const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain(), base = 2200 + Math.random() * 1600, n = 2 + Math.floor(Math.random() * 3);
    o.type = 'sine';
    for (let i = 0; i < n; i++) { const s = t + i * 0.12; o.frequency.setValueAtTime(base, s); o.frequency.exponentialRampToValueAtTime(base * (1.3 + Math.random() * 0.3), s + 0.07); }
    g.gain.setValueAtTime(0, t);
    for (let i = 0; i < n; i++) { const s = t + i * 0.12; g.gain.linearRampToValueAtTime(0.05, s + 0.01); g.gain.linearRampToValueAtTime(0, s + 0.09); }
    o.connect(g); g.connect(this.gains.birds!); o.start(t); o.stop(t + n * 0.12 + 0.1);
  }
  private pop(t: number, target: GainNode, freq: number, len: number, vol: number) {
    const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 0.4, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(target); o.start(t); o.stop(t + len + 0.02);
  }

  /** Call every frame. `mix` from ambienceMix; `enabled` follows the game's sound setting. */
  update(mix: Mix, enabled: boolean): void {
    this.mix = mix;
    if (!this.ac || this.ac.state !== 'running') return;
    const ac = this.ac, now = ac.currentTime, ramp = (g: GainNode | undefined, v: number) => g?.gain.setTargetAtTime(v, now, 0.6);
    ramp(this.master, enabled ? 1 : 0);
    ramp(this.gains.waves, mix.waves * 0.16);
    ramp(this.gains.wind, mix.wind * 0.07);
    ramp(this.gains.lava, mix.lava * 0.18);
    ramp(this.gains.birds, mix.birds);
    ramp(this.gains.fire, mix.fire);
    if (!enabled) return;
    if (mix.birds > 0.05 && now > this.nextBird) { this.chirp(now + 0.05); this.nextBird = now + 1.5 + Math.random() * 5 / (0.3 + mix.birds); }
    if (mix.lava > 0.05 && now > this.nextPop) { this.pop(now + 0.02, this.gains.lava!, 180 + Math.random() * 120, 0.12, 0.25); this.nextPop = now + 0.3 + Math.random() * 1.2; }
    if (mix.fire > 0.05 && now > this.nextCrackle) { this.pop(now + 0.01, this.gains.fire!, 900 + Math.random() * 1500, 0.03, 0.06); this.nextCrackle = now + 0.05 + Math.random() * 0.35; }
  }

  get status() { return { state: this.ac?.state ?? 'not started', mix: this.mix }; }
}
