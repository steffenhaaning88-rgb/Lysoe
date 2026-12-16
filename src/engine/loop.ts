/**
 * The game clock.
 *
 * v1 advanced the game by one frame's time, capped at 1/20 s – so on a device drawing
 * 10 frames a second the whole game (walking, day, tide) ran at half speed.
 * Now the game is simulated in fixed 1/60 s steps that follow real time: a slow device
 * shows fewer frames, but a day still lasts as long as it should.
 */
export const STEP = 1 / 60;
/** Never simulate more than this per frame (e.g. after the tab was hidden for a while). */
export const MAX_FRAME = 1;

export class FixedClock {
  private acc = 0;
  /** Seconds of real time per frame, smoothed – used to pick the drawing quality. */
  frameTime = 1 / 60;
  /** Longest gap between two frames since the last resetStats() – for tests and diagnostics. */
  maxGap = 0;
  resetStats(): void { this.maxGap = 0; }

  /** Runs `update(STEP)` as many times as real time requires; returns the number of steps. */
  advance(realDt: number, update: (dt: number) => void): number {
    this.maxGap = Math.max(this.maxGap, realDt);
    const dt = Math.max(0, Math.min(MAX_FRAME, realDt));
    this.frameTime += (dt - this.frameTime) * 0.05;
    this.acc += dt;
    let n = 0;
    while (this.acc >= STEP) { update(STEP); this.acc -= STEP; n++; }
    return n;
  }
}

/**
 * Chooses the canvas resolution: full (up to 2×) when the device keeps up,
 * 1× when frames take longer than ~1/30 s for a while. Never goes back up within a session
 * (avoids flickering between the two).
 */
export class QualityGovernor {
  private slowFor = 0;
  lowered = false;
  constructor(private readonly onLower: () => void) {}
  sample(frameTime: number, realDt: number): void {
    if (this.lowered) return;
    this.slowFor = frameTime > 1 / 30 ? this.slowFor + realDt : 0;
    if (this.slowFor > 3) { this.lowered = true; this.onLower(); }
  }
}
