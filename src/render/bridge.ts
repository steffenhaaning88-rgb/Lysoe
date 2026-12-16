/**
 * The meeting point between the legacy game loop and the new TypeScript renderer.
 * main.ts fills `terrainGL.renderer` before the legacy code starts.
 */
import type { TerrainRenderer, DrawArgs } from './terrain.ts';

export const terrainGL = {
  renderer: null as TerrainRenderer | null,
  get ready() { return !!this.renderer; },
  draw(a: DrawArgs) { this.renderer?.draw(a); },
  updateMap() { this.renderer?.updateMap(); },
  setResolution(r: number) { this.renderer?.setResolution(r); },
};
