/**
 * GPU terrain: the whole island drawn by one shader on a full-screen quad.
 * Replaces v1's pre-baked canvas chunks: smooth organic borders between all land types,
 * animated sea and rivers, and a waterline that moves with the tide.
 */
import { Application, BufferImageSource, Geometry, Mesh, Shader, GlProgram, Texture } from 'pixi.js';
import { vertex, fragment } from './terrain.glsl.ts';
import { W, H, T, VO, ter, elev, depth, I } from '../world/island.ts';

export interface DrawArgs { camX: number; camY: number; TS: number; vw: number; vh: number; time: number; tide: number }

export class TerrainRenderer {
  readonly app: Application;
  private mesh!: Mesh<Geometry, Shader>;
  private typeSrc!: BufferImageSource;
  private fieldSrc!: BufferImageSource;
  private solidSrc!: BufferImageSource;
  private size = { w: 0, h: 0 };

  private constructor(app: Application) { this.app = app; }

  /** Returns null when WebGL is unavailable – the game then falls back to the v1 canvas terrain. */
  static async create(canvas: HTMLCanvasElement): Promise<TerrainRenderer | null> {
    try {
      const app = new Application();
      await app.init({
        canvas, preference: 'webgl', antialias: false, autoStart: false, background: '#1d5c88',
        resolution: Math.min(2, devicePixelRatio || 1), autoDensity: true, width: innerWidth, height: innerHeight,
      });
      if (app.renderer.type !== 1 /* RendererType.WEBGL */) { app.destroy(); return null; }
      const r = new TerrainRenderer(app);
      r.build();
      return r;
    } catch (e) {
      console.warn('Lysø: WebGL terrain unavailable, using canvas terrain', e);
      return null;
    }
  }

  private build(): void {
    this.typeSrc = new BufferImageSource({ resource: new Uint8Array(W * H * 4), width: W, height: H, format: 'rgba8unorm', alphaMode: 'no-premultiply-alpha', scaleMode: 'nearest' });
    this.fieldSrc = new BufferImageSource({ resource: new Uint8Array(W * H * 4), width: W, height: H, format: 'rgba8unorm', alphaMode: 'no-premultiply-alpha', scaleMode: 'linear', addressMode: 'clamp-to-edge' });
    this.solidSrc = new BufferImageSource({ resource: new Uint8Array(W * H * 4), width: W, height: H, format: 'rgba8unorm', alphaMode: 'no-premultiply-alpha', scaleMode: 'linear', addressMode: 'clamp-to-edge' });
    this.updateMap();
    const geometry = new Geometry({
      attributes: { aPosition: [0, 0, 1, 0, 1, 1, 0, 1], aUV: [0, 0, 1, 0, 1, 1, 0, 1] },
      indexBuffer: [0, 1, 2, 0, 2, 3],
    });
    const shader = new Shader({
      glProgram: GlProgram.from({ vertex, fragment, name: 'lysoe-terrain' }),
      resources: {
        uType: this.typeSrc, uField: this.fieldSrc, uSolid: this.solidSrc,
        terrain: {
          uCam: { value: [0, 0], type: 'vec2<f32>' },
          uView: { value: [1, 1], type: 'vec2<f32>' },
          uTS: { value: 48, type: 'f32' },
          uTime: { value: 0, type: 'f32' },
          uTide: { value: 0.5, type: 'f32' },
          uMapSize: { value: [W, H], type: 'vec2<f32>' },
          uVolcano: { value: [VO.x, VO.y], type: 'vec2<f32>' },
          uStyle: { value: 0, type: 'f32' },
        },
      },
    });
    this.mesh = new Mesh({ geometry, shader });
    this.app.stage.addChild(this.mesh);
  }

  /** Re-uploads the terrain (call if a chapter changes tiles). */
  updateMap(): void {
    const tp = this.typeSrc.resource as Uint8Array, fp = this.fieldSrc.resource as Uint8Array, sp = this.solidSrc.resource as Uint8Array;
    const solid = (t: number) => t === T.LAVA || t === T.CRATER || t === T.ICE || t === T.CLIFF;
    const isWater = (t: number) => t === T.SEA || t === T.LAKE || t === T.RIVER;
    // distance (in tiles, max 4) from each sea tile to the nearest land
    const dist = new Float32Array(W * H).fill(4);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (ter[I(x, y)] !== T.SEA) { dist[I(x, y)] = 0; continue; }
      let best = 4;
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
        const X = x + dx, Y = y + dy; if (X < 0 || Y < 0 || X >= W || Y >= H) continue;
        const t = ter[I(X, Y)]; if (t === T.SEA) continue;
        best = Math.min(best, Math.hypot(dx, dy));
      }
      dist[I(x, y)] = best;
    }
    for (let i = 0; i < W * H; i++) {
      const t = ter[i], o = i * 4;
      tp[o] = t; tp[o + 3] = 255;
      sp[o] = solid(t) ? 255 : 0; sp[o + 3] = 255;
      fp[o] = t === T.LAKE || t === T.RIVER ? 255 : 0;
      const sea = t === T.SEA ? 1 : t === T.TIDAL ? depth[i] : -1.5;   // matches flooded(): depth > 1 - tide*1.1
      fp[o + 1] = Math.round(((sea + 1.5) / 3) * 255);
      fp[o + 2] = Math.round(Math.min(1, elev[i] / 8) * 255);
      fp[o + 3] = Math.round((isWater(t) ? dist[i] / 4 : 0) * 255);
    }
    this.typeSrc.update();
    this.fieldSrc.update();
    this.solidSrc.update();
  }

  /** 0 = classic look, 1 = storybook style sample. */
  setStyle(style: number): void { this.mesh.shader!.resources.terrain.uniforms.uStyle = style; }

  /** Lower the drawing resolution (slow devices). */
  setResolution(r: number): void {
    this.app.renderer.resolution = r;
    this.size = { w: 0, h: 0 }; // forces a resize on the next draw
  }

  draw(a: DrawArgs): void {
    const { w, h } = this.size;
    if (w !== a.vw || h !== a.vh) {
      this.size = { w: a.vw, h: a.vh };
      this.app.renderer.resize(a.vw, a.vh);
      this.mesh.scale.set(a.vw, a.vh);
    }
    const group = this.mesh.shader!.resources.terrain, u = group.uniforms;
    u.uCam[0] = a.camX; u.uCam[1] = a.camY;
    u.uView[0] = a.vw; u.uView[1] = a.vh;
    u.uTS = a.TS; u.uTime = a.time; u.uTide = a.tide;
    group.update();
    this.app.renderer.render(this.app.stage);
  }
}
