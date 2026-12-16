/* GLSL for the island terrain. Pixi adds `#version 300 es` and precision. */
export const vertex = /* glsl */ `
in vec2 aPosition;
in vec2 aUV;
out vec2 vUV;
uniform mat3 uProjectionMatrix;
uniform mat3 uWorldTransformMatrix;
uniform mat3 uTransformMatrix;
void main() {
  mat3 mvp = uProjectionMatrix * uWorldTransformMatrix * uTransformMatrix;
  gl_Position = vec4((mvp * vec3(aPosition, 1.0)).xy, 0.0, 1.0);
  vUV = aUV;
}`;

export const fragment = /* glsl */ `
in vec2 vUV;
out vec4 finalColor;

uniform sampler2D uType;   // nearest: R = terrain type
uniform sampler2D uField;  // linear:  R = lake/river, G = sea level field, B = elevation, A = distance from land
uniform sampler2D uSolid;  // linear:  R = 1 where you cannot walk (lava, crater, ice, cliff)

uniform vec2  uCam;        // camera top-left in CSS px
uniform vec2  uView;       // viewport size in CSS px
uniform float uTS;         // CSS px per tile
uniform float uTime;
uniform float uTide;       // 0 = low, 1 = high (same as tideVal())
uniform vec2  uMapSize;    // tiles
uniform vec2  uVolcano;    // tiles
uniform float uStyle;      // 0 = classic, 1 = storybook sample (paper + ink)

// terrain numbers – must match T in world/island.ts
const int SEA=0, SAND=1, GRASS=2, LAVA=3, RIVER=4, TIDAL=5, CRATER=6, BASALT=7, SNOW=8, ICE=9, LAKE=10, CLIFF=11, FOREST=12;

float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vn(vec2 p){
  vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1,0)), u.x), mix(h21(i + vec2(0,1)), h21(i + vec2(1,1)), u.x), u.y);
}
float fbm(vec2 p){ return vn(p) * 0.6 + vn(p * 2.1 + 7.3) * 0.3 + vn(p * 4.3 + 2.1) * 0.1; }

// two octaves of domain warp: large lazy bends + small wiggles hide the tile grid
vec2 warpOf(vec2 q){
  return (vec2(vn(q * 0.55 + 3.1), vn(q * 0.55 + 41.7)) - 0.5) * 1.3
       + (vec2(vn(q * 2.2), vn(q * 2.2 + 17.0)) - 0.5) * 0.45;
}
int typeAt(vec2 p){
  vec2 c = clamp(floor(p), vec2(0.0), uMapSize - 1.0);
  return int(texture(uType, (c + 0.5) / uMapSize).r * 255.0 + 0.5);
}
// tiles you cannot walk on; their borders must stay where the game's rules put them
bool solid(int t){ return t == LAVA || t == CRATER || t == ICE || t == CLIFF; }
// land type at q: freely warped between walkable types, only lightly warped across a walk/no-walk border
int landAt(vec2 q){
  vec2 w = warpOf(q);
  int t = typeAt(q + w);
  // the smooth mask's 0.5 contour runs along the real tile edges, with rounded corners and a little wobble
  bool want = texture(uSolid, q / uMapSize).r + (vn(q * 3.1) - 0.5) * 0.3 > 0.5;
  if (solid(t) == want) return t;
  int t0 = typeAt(q);
  if (solid(t0) == want) return t0;
  for (int k = 0; k < 4; k++) {
    float a = float(k) * 1.5708;
    int t1 = typeAt(q + vec2(cos(a), sin(a)) * 0.6);
    if (solid(t1) == want) return t1;
  }
  return t0;
}
vec4 fieldAt(vec2 p){ return texture(uField, p / uMapSize); }
float seaLevel(vec4 f){ return f.g * 3.0 - 1.5; }

vec3 rgb(float r, float g, float b){ return vec3(r, g, b) / 255.0; }

vec3 landColor(int t, vec2 p){
  float n = fbm(p * 0.62);
  float k = clamp((n - 0.3) / 0.4, 0.0, 1.0);
  if (t == GRASS)  return mix(rgb(115.,169.,77.), rgb(134.,186.,90.), k);
  if (t == FOREST) return mix(rgb(74.,123.,55.),  rgb(85.,137.,63.),  k);
  if (t == SNOW)   return mix(rgb(217.,230.,239.), rgb(238.,244.,248.), k);
  if (t == BASALT) return mix(rgb(58.,54.,56.), rgb(111.,142.,78.), clamp((n - 0.55) / 0.15, 0.0, 1.0));
  if (t == LAVA)   return rgb(44.,40.,44.);
  if (t == ICE)    return mix(rgb(159.,211.,234.), rgb(191.,228.,244.), k);
  if (t == CLIFF)  return rgb(110.,104.,99.) * (0.9 + 0.2 * vn(vec2(p.x * 0.7, p.y * 5.0)));
  if (t == CRATER) return rgb(122.,44.,22.);
  if (t == TIDAL)  return rgb(101.,90.,82.);
  if (t == SAND)   return rgb(71.,66.,63.);
  return rgb(71.,66.,63.); // water tiles show sand under the shoreline
}

// small painted details: grass tufts, flowers, sand grains, lava veins, ice cracks, snow glitter
vec3 details(int t, vec2 p, vec3 c){
  vec2 g = p * 4.0, cell = floor(g), f = fract(g) - 0.5;
  float r = h21(cell), r2 = h21(cell + 31.7);
  vec2 o = vec2(r - 0.5, r2 - 0.5) * 0.5;
  float d = length((f - o) * vec2(1.0, 0.55));
  if (uStyle > 0.5) {                               // storybook: a few sketched ink strokes instead of painted tufts
    if ((t == GRASS || t == FOREST) && r > 0.8) {
      vec2 q = f - o;
      float v = min(abs(q.x - q.y * 0.35) , abs(q.x + 0.12 - q.y * -0.3));
      if (v < 0.035 && q.y > -0.14 && q.y < 0.1) c = mix(c, rgb(46.,38.,34.), 0.45);
    }
    if (t == GRASS && r > 0.975 && length(f - o) < 0.1) c = r2 > 0.5 ? rgb(255.,250.,235.) : rgb(240.,190.,60.);
    if ((t == SAND || t == TIDAL) && r > 0.7 && length(f - o) < 0.05) c *= 0.75;
    if (t == LAVA) { float v = abs(vn(p * 0.9 + 33.0) - 0.5); c = mix(c, rgb(240.,120.,40.) * (0.8 + 0.2 * sin(uTime * 2.0 + p.x)), smoothstep(0.035, 0.012, v)); }
    return c;
  }
  if (t == GRASS || t == FOREST) {
    if (r > 0.55 && d < 0.16) c = mix(c, r2 > 0.5 ? rgb(190.,230.,140.) : rgb(40.,80.,30.), 0.35);
    if (t == GRASS && r > 0.965 && length(f - o) < 0.12) c = r2 > 0.5 ? rgb(255.,246.,201.) : rgb(243.,211.,74.);
  } else if (t == SAND || t == TIDAL) {
    if (r > 0.6 && length(f - o) < 0.08) c *= r2 > 0.5 ? 1.18 : 0.78;
  } else if (t == BASALT || t == CLIFF) {
    if (abs(vn(p * 2.3) - 0.5) < 0.025) c *= 0.7;
  } else if (t == LAVA) {
    float v = abs(vn(p * 0.9 + 33.0) - 0.5);
    float pulse = 0.75 + 0.25 * sin(uTime * 2.0 + p.x * 0.8 + p.y * 0.5);
    c = mix(c, rgb(240.,120.,40.) * pulse + rgb(40.,10.,0.), smoothstep(0.035, 0.012, v));
  } else if (t == ICE) {
    if (abs(vn(p * 2.0 + 44.0) - 0.5) < 0.02) c = rgb(150.,200.,225.);
  } else if (t == SNOW) {
    if (r > 0.97 && length(f - o) < 0.05) c += vec3(0.25) * (0.5 + 0.5 * sin(uTime * 3.0 + r * 40.0));
  }
  return c;
}

void main(){
  vec2 p = (uCam + vUV * uView) / uTS;              // tile coordinates
  float px = 1.0 / uTS;                              // one CSS pixel in tiles

  if (p.x < -0.5 || p.y < -0.5 || p.x > uMapSize.x + 0.5 || p.y > uMapSize.y + 0.5) {
    finalColor = vec4(rgb(29.,92.,136.), 1.0); return;
  }

  // organic boundaries between land types: look the type up at a noise-warped position
  vec3 land = vec3(0.0);
  int tc = landAt(p);
  for (int i = 0; i < 4; i++) {                      // 2x2 supersampling = smooth edges
    float fi = float(i);
    vec2 o = (vec2(mod(fi, 2.0), floor(fi / 2.0)) - 0.5) * 0.5 * px;
    vec2 q = p + o;
    int t = landAt(q);
    land += details(t, q, landColor(t, q));
  }
  land *= 0.25;

  // hill shading from the smooth height field (light from the north-west)
  float e1 = fieldAt(p - 0.6).b, e2 = fieldAt(p + 0.6).b;
  float shade = clamp((e1 - e2) * 8.0 * 0.09, -0.18, 0.2) + (fbm(p * 4.0) - 0.5) * 0.06;
  land *= 1.0 + shade;
  if (tc == CRATER) land += rgb(200.,110.,20.) * clamp(1.0 - length(p - uVolcano) / 2.2, 0.0, 1.0) * (0.85 + 0.15 * sin(uTime * 3.0));

  // ---- water ----
  vec2 sw = (vec2(vn(p * 2.7 + 5.0), vn(p * 2.7 + 9.0)) - 0.5) * 0.22;
  vec4 f = fieldAt(p + sw);
  float L = 1.0 - uTide * 1.1;                       // same rule as flooded() in the game
  float sea = seaLevel(f) - L;
  float aa = 3.0 * px;                               // ~1 px soft edge (field changes ~2.5 per tile)
  float seaA = smoothstep(-aa, aa, sea);
  float inland = f.r - 0.5;
  float aai = 1.2 * px;
  float lakeA = smoothstep(-aai, aai, inland);

  vec3 col = land;
  // wet sand just above the waterline
  col = mix(col, col * 0.78, smoothstep(-0.35, 0.0, sea) * (1.0 - seaA) * (tc == SAND || tc == TIDAL ? 1.0 : 0.0));

  if (seaA > 0.0) {
    float shore = clamp(f.a * 4.0, 0.0, 1.0);        // distance from land, tiles/4
    vec3 deep = rgb(29.,92.,136.), shal = rgb(58.,166.,194.);
    vec3 w = mix(shal, deep, smoothstep(0.0, 1.0, shore));
    bool tidal = tc == TIDAL || shore < 0.2;
    if (tidal) w = mix(w, rgb(58.,150.,190.), 0.5);
    float rip = sin(dot(p, vec2(0.8, 0.35)) * 5.0 - uTime * 1.3 + fbm(p * 0.7) * 6.0);
    w += vec3(0.07) * smoothstep(0.85, 1.0, rip) * (0.4 + 0.6 * (1.0 - shore));
    float foam = 1.0 - smoothstep(0.0, 0.10 + 0.05 * sin(uTime * 1.6 + p.x * 1.7 + p.y), sea);
    w = mix(w, vec3(1.0), foam * 0.75);
    // shallow tidal water lets the sand show through
    float through = tc == TIDAL ? clamp(1.0 - sea * 3.0, 0.0, 0.45) : 0.0;
    col = mix(col, mix(w, land, through), seaA);
  }
  if (lakeA > 0.0) {
    vec3 w = mix(rgb(79.,176.,220.), rgb(63.,159.,200.), smoothstep(0.5, 0.9, f.r));
    float flow = sin((p.y - uTime * 1.4) * 5.0 + fbm(p * 1.8) * 5.0);
    w += vec3(0.08) * smoothstep(0.8, 1.0, flow);
    float foam = 1.0 - smoothstep(0.0, 0.08, inland);
    w = mix(w, vec3(0.92, 0.97, 1.0), foam * 0.6);
    col = mix(col, w, lakeA);
  }
  if (uStyle > 0.5) {
    // storybook: watercolour blotches, warm paper, ink where the land changes, inked coast with ripple lines
    vec3 ink = rgb(46.,38.,34.);
    float lum = dot(col, vec3(0.3, 0.59, 0.11));
    col = mix(col, vec3(lum), 0.08) * mix(vec3(1.06, 1.02, 0.9), vec3(0.99, 1.0, 1.02), smoothstep(0.72, 0.92, lum)); // warm, but snow stays white                 // warmer, softer colours
    col *= 0.92 + 0.18 * fbm(p * 0.33 + 4.0);                                  // pigment blotches
    col = mix(col, rgb(251.,243.,226.), (0.07 + 0.08 * vn(p * 0.8)) * (1.0 - smoothstep(0.72, 0.92, lum)));             // paper showing through
    int tr = landAt(p + vec2(2.2 * px, 0.0)), td = landAt(p + vec2(0.0, 2.2 * px));
    float edge = (tr != tc || td != tc) ? 1.0 : 0.0;
    bool soft = (tc == GRASS || tc == FOREST) && (tr == GRASS || tr == FOREST) && (td == GRASS || td == FOREST);
    col = mix(col, ink, edge * (soft ? 0.25 : 0.85) * (1.0 - seaA) * (1.0 - lakeA));
    col = mix(col, ink, (1.0 - smoothstep(aa * 0.4, aa * 2.4, abs(sea))) * 0.85);   // coastline
    col = mix(col, ink, (1.0 - smoothstep(aai * 0.5, aai * 3.0, abs(inland))) * 0.75);
    // ripple lines that follow the coast, like an old map
    if (seaA > 0.5) {
      float shoreD = f.a * 4.0;
      float rip = abs(fract(shoreD * 2.2 - uTime * 0.08) - 0.5);
      col = mix(col, ink, (1.0 - smoothstep(0.02, 0.05, rip)) * 0.35 * (1.0 - smoothstep(0.4, 1.6, shoreD)) * step(0.15, shoreD));
    }
    col *= 0.95 + 0.07 * vn(p * 41.0) + 0.04 * vn(p * 9.0);                    // paper grain
  }
  finalColor = vec4(col, 1.0);
}`;
