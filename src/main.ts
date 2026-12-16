/**
 * Lysø v2 entry point.
 * 1. Start the GPU terrain renderer (falls back to v1's canvas terrain without WebGL).
 * 2. Start the game code. Parts already ported to TypeScript live in src/world, src/engine
 *    and src/render; the rest still runs from src/legacy (joined by vite.config.ts).
 */
import './style.css';
import { TerrainRenderer } from './render/terrain.ts';
import { terrainGL } from './render/bridge.ts';
import { STORYBOOK } from './render/storybook.ts';

async function boot() {
  const canvas = document.getElementById('gl') as HTMLCanvasElement;
  const params = new URLSearchParams(location.search);
  if (!params.has('canvas')) terrainGL.renderer = await TerrainRenderer.create(canvas);
  if (!terrainGL.ready) canvas.remove();
  else if (STORYBOOK) terrainGL.renderer!.setStyle(1);
  await import('virtual:lysoe-legacy');
}
boot();

// Offline play and "add to home screen": register the service worker (production builds only).
if (import.meta.env.PROD && 'serviceWorker' in navigator && !new URLSearchParams(location.search).has('nosw')) {
  addEventListener('load', () => navigator.serviceWorker.register('./sw.js').catch(() => { /* offline support is optional */ }));
}
