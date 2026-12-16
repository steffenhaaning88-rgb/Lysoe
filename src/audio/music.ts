/**
 * Plays the composer's notes with the Web Audio API: soft pads, a bass, a gentle lead and,
 * on the glacier, bells – through a low-pass filter and a small echo. Changes mood with the
 * region the player is in and goes quiet and low at night. Starts after the first tap or key
 * press (browsers forbid sound before that).
 */
import { THEMES, composeBar, midiToHz, type NoteEvent } from './composer.ts';

const LOOKAHEAD = 1.2; // seconds of music scheduled in advance

export class Music {
  private ac: AudioContext | null = null;
  private out!: GainNode;
  private region = 1;
  private night = false;
  private enabled = true;
  private bar = 0;
  private nextBarAt = 0;
  private lastLead = 2;
  private volume = 0.5;

  constructor() {
    const start = () => { this.ensure(); removeEventListener('pointerdown', start); removeEventListener('keydown', start); };
    addEventListener('pointerdown', start);
    addEventListener('keydown', start);
  }

  private ensure(): void {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ac = new AC();
    } catch { return; }
    const ac = this.ac;
    this.out = ac.createGain();
    this.out.gain.value = 0;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400; lp.Q.value = 0.3;
    const delay = ac.createDelay(1); delay.delayTime.value = 0.38;
    const fb = ac.createGain(); fb.gain.value = 0.28;
    const wet = ac.createGain(); wet.gain.value = 0.25;
    this.out.connect(lp); lp.connect(ac.destination);
    lp.connect(delay); delay.connect(fb); fb.connect(delay); delay.connect(wet); wet.connect(ac.destination);
    this.nextBarAt = ac.currentTime + 0.3;
    this.fadeTo(this.target(), 3);
  }

  private target() { return this.enabled ? this.volume * (this.night ? 0.55 : 1) * 0.22 : 0; }
  private fadeTo(v: number, secs: number) {
    if (!this.ac) return;
    const g = this.out.gain, t = this.ac.currentTime;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v, t + secs);
  }

  /** Call often (e.g. every frame). Schedules the next bars and follows region / night / on-off. */
  update(region: number, night: boolean, enabled: boolean): void {
    const changed = enabled !== this.enabled || night !== this.night;
    if (THEMES[region] && region !== this.region) { this.region = region; this.bar = 0; }
    this.enabled = enabled; this.night = night;
    if (!this.ac) return;
    if (changed) this.fadeTo(this.target(), 2);
    if (!enabled || this.ac.state !== 'running') return;
    const now = this.ac.currentTime;
    if (this.nextBarAt < now - 1) this.nextBarAt = now + 0.1; // after a pause, start fresh
    while (this.nextBarAt < now + LOOKAHEAD) {
      const theme = THEMES[this.region];
      const beat = 60 / (theme.bpm * (this.night ? 0.8 : 1));
      const { events, lastLead } = composeBar(theme, this.bar, this.night, this.lastLead);
      this.lastLead = lastLead;
      for (const e of events) this.play(e, this.nextBarAt + e.beat * beat, e.beats * beat, theme.lead);
      this.nextBarAt += 4 * beat;
      this.bar++;
    }
  }

  private play(e: NoteEvent, t: number, dur: number, lead: OscillatorType): void {
    const ac = this.ac!, o = ac.createOscillator(), g = ac.createGain();
    const f = midiToHz(e.midi);
    let peak = 0.1 * e.vel, attack = 0.02, release = Math.min(1.2, dur * 0.9);
    if (e.kind === 'pad') { o.type = 'sine'; peak = 0.05 * e.vel; attack = dur * 0.35; release = dur * 0.6; }
    if (e.kind === 'bass') { o.type = 'triangle'; peak = 0.09 * e.vel; release = dur * 0.8; }
    if (e.kind === 'lead') { o.type = lead; peak = (lead === 'sawtooth' ? 0.025 : 0.07) * e.vel; attack = 0.015; release = dur * 1.4; }
    if (e.kind === 'bell') { o.type = 'sine'; peak = 0.05 * e.vel; attack = 0.005; release = 2.5; }
    o.frequency.setValueAtTime(f, t);
    if (e.kind === 'pad') o.detune.setValueAtTime((Math.random() - 0.5) * 8, t);
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.setValueAtTime(peak, t + Math.max(attack, dur - release * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + release);
    o.connect(g); g.connect(this.out);
    o.start(t); o.stop(t + dur + release + 0.05);
  }

  /** For tests: whether audio is running and which theme is playing. */
  get status() { return { state: this.ac?.state ?? 'not started', theme: THEMES[this.region].name, night: this.night, enabled: this.enabled, bar: this.bar }; }
}
