import { describe, it, expect } from 'vitest';
import { ambienceMix } from '../src/audio/ambience.ts';
import { CAMP, GL, VO } from '../src/world/island.ts';

describe('ambient sound mix', () => {
  it('hears the sea on the beach but not inland', () => {
    expect(ambienceMix(27, 50).waves).toBeGreaterThan(0.4);
    expect(ambienceMix(CAMP.x, CAMP.y - 8).waves).toBeLessThan(0.2);
  });
  it('hears lava next to the volcano and wind on the glacier', () => {
    expect(ambienceMix(VO.x, VO.y + 6).lava).toBeGreaterThan(0.3);
    expect(ambienceMix(CAMP.x, CAMP.y).lava).toBe(0);
    expect(ambienceMix(GL.x, GL.y).wind).toBeGreaterThan(ambienceMix(CAMP.x, CAMP.y).wind);
  });
  it('birds sing in the forest by day, not at night', () => {
    expect(ambienceMix(20, 25, { night: false }).birds).toBeGreaterThan(0.3);
    expect(ambienceMix(20, 25, { night: true }).birds).toBe(0);
  });
  it('the campfire crackles only at night and close by', () => {
    expect(ambienceMix(CAMP.x, CAMP.y, { night: true, fireDist: 1 }).fire).toBeGreaterThan(0.5);
    expect(ambienceMix(CAMP.x, CAMP.y, { night: false, fireDist: 1 }).fire).toBe(0);
    expect(ambienceMix(CAMP.x, CAMP.y, { night: true, fireDist: 12 }).fire).toBe(0);
  });
});
