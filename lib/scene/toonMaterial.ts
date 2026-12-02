import * as THREE from "three";

/**
 * Shared by every scene material. uTime advances once per frame (frozen for reduced motion). Direct sun
 * fades in with distance from uNearSun to full over uSunReach (metres), so a scene can sit in shade while
 * the far city still catches the low sun.
 */
export const sceneUniforms = {
  uTime: { value: 0 },
  uNearSun: { value: 1 },
  uSunReach: { value: new THREE.Vector2(0, 1) },
};

export type FacadeStyle = {
  /** Window bay width and floor height, in metres. */
  bay: number;
  floor: number;
  /** Wall margin around each window as a fraction of the cell (across, up). */
  margin: [number, number];
  glassLow: string;
  glassHigh: string;
};

export type ToonOptions = {
  color?: THREE.ColorRepresentation;
  vertexColors?: boolean;
  rim?: number;
  rimColor?: THREE.ColorRepresentation;
  /** Painterly value noise amplitude and scale (1/m). */
  brush?: number;
  brushScale?: number;
  /** Sway in metres per m² of height above the pivot. */
  wind?: number;
  windMode?: "height" | "radial";
  sheen?: boolean;
  facade?: FacadeStyle;
  stripes?: { color: THREE.ColorRepresentation; count: number };
  side?: THREE.Side;
  fog?: boolean;
};

let gradient: THREE.DataTexture | undefined;

// Four soft bands: shadow, two mid-tones and full light, with short blends so edges read as painted.
function toonGradient() {
  if (gradient) return gradient;
  const size = 256;
  const data = new Uint8Array(size);
  const bands: [start: number, level: number][] = [
    [0, 0.4],
    [0.47, 0.62],
    [0.6, 0.83],
    [0.76, 1],
  ];
  for (let i = 0; i < size; i++) {
    const x = i / (size - 1);
    let level = bands[0][1];
    for (const [start, value] of bands.slice(1)) {
      const t = Math.min(1, Math.max(0, (x - (start - 0.03)) / 0.06));
      level += (value - level) * t * t * (3 - 2 * t);
    }
    data[i] = Math.round(level * 255);
  }
  gradient = new THREE.DataTexture(data, size, 1, THREE.RedFormat);
  gradient.minFilter = THREE.LinearFilter;
  gradient.magFilter = THREE.LinearFilter;
  gradient.generateMipmaps = false;
  gradient.needsUpdate = true;
  return gradient;
}

const NOISE = /* glsl */ `
float toonHash(vec3 p) {
  p = fract(p * 0.3183099 + 0.1);
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}
float toonNoise(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(toonHash(i), toonHash(i + vec3(1.0, 0.0, 0.0)), f.x),
        mix(toonHash(i + vec3(0.0, 1.0, 0.0)), toonHash(i + vec3(1.0, 1.0, 0.0)), f.x), f.y),
    mix(mix(toonHash(i + vec3(0.0, 0.0, 1.0)), toonHash(i + vec3(1.0, 0.0, 1.0)), f.x),
        mix(toonHash(i + vec3(0.0, 1.0, 1.0)), toonHash(i + vec3(1.0, 1.0, 1.0)), f.x), f.y),
    f.z);
}
float toonGust(vec2 p, float t) {
  return toonNoise(vec3(p * 0.045 + vec2(t * 0.35, t * 0.12), 0.0));
}
`;

const VERTEX_HEADER = /* glsl */ `
uniform float uTime;
uniform float uWind;
varying vec3 vToonWorld;
varying vec3 vToonNormalW;
varying vec3 vToonLocal;
${NOISE}
`;

const VERTEX_WIND = /* glsl */ `
#ifdef TOON_WIND
{
  vec3 pivot = vec3(0.0);
  #ifdef USE_INSTANCING
    pivot = instanceMatrix[3].xyz;
  #endif
  pivot = (modelMatrix * vec4(pivot, 1.0)).xyz;
  float gust = 0.35 + 0.9 * toonGust(pivot.xz, uTime);
  float sway = sin(uTime * 1.6 + pivot.x * 0.31 + pivot.z * 0.17) + 0.45 * sin(uTime * 2.7 + pivot.z * 0.6);
  #ifdef TOON_WIND_RADIAL
    float reach = length(position.xz);
  #else
    float reach = max(position.y, 0.0);
  #endif
  float bend = sway * gust * uWind * reach * reach;
  transformed.x += bend;
  transformed.z += 0.45 * bend;
  #ifdef TOON_WIND_RADIAL
    transformed.y -= 0.25 * abs(bend);
  #endif
}
#endif
`;

const VERTEX_WORLD = /* glsl */ `
{
  vec4 toonW = vec4(transformed, 1.0);
  vec3 toonN = objectNormal;
  #ifdef USE_INSTANCING
    toonW = instanceMatrix * toonW;
    toonN = mat3(instanceMatrix) * toonN;
  #endif
  vToonWorld = (modelMatrix * toonW).xyz;
  vToonNormalW = normalize(mat3(modelMatrix) * toonN);
  vToonLocal = position;
}
`;

const FRAGMENT_HEADER = /* glsl */ `
uniform float uTime;
uniform float uNearSun;
uniform vec2 uSunReach;
uniform float uRim;
uniform vec3 uRimColor;
uniform float uBrush;
uniform float uBrushScale;
uniform vec2 uFacadeCell;
uniform vec2 uFacadeMargin;
uniform vec3 uGlassLow;
uniform vec3 uGlassHigh;
uniform vec3 uStripeColor;
uniform float uStripeCount;
varying vec3 vToonWorld;
varying vec3 vToonNormalW;
varying vec3 vToonLocal;
${NOISE}
vec3 toonFacade(vec3 base) {
  vec3 n = normalize(vToonNormalW);
  if (abs(n.y) > 0.6) return base * 0.84;
  float across = abs(n.x) > abs(n.z) ? vToonWorld.z : vToonWorld.x;
  vec2 cell = vec2(across, vToonWorld.y) / uFacadeCell;
  vec2 f = fract(cell);
  vec2 w = fwidth(cell);
  vec2 lo = smoothstep(uFacadeMargin - w, uFacadeMargin + w, f);
  vec2 hi = 1.0 - smoothstep(1.0 - uFacadeMargin - w, 1.0 - uFacadeMargin + w, f);
  float blur = smoothstep(0.3, 0.8, max(w.x, w.y));
  float area = (1.0 - 2.0 * uFacadeMargin.x) * (1.0 - 2.0 * uFacadeMargin.y);
  float window = mix(lo.x * hi.x * lo.y * hi.y, area, blur);
  float r = toonHash(vec3(floor(cell), 3.0));
  vec3 glass = mix(uGlassLow, uGlassHigh, mix(0.3 + 0.7 * r * r, 0.55, blur));
  return mix(base, glass, window);
}
`;

const FRAGMENT_COLOR = /* glsl */ `
#ifdef TOON_BRUSH
  {
    vec3 p = vToonWorld * uBrushScale;
    float strokes = toonNoise(p * vec3(1.0, 2.6, 1.0)) * 0.65 + toonNoise(p * 2.3 + 7.1) * 0.35;
    diffuseColor.rgb *= 1.0 + (strokes - 0.5) * uBrush;
  }
#endif
#ifdef TOON_SHEEN
  diffuseColor.rgb *= 0.9 + 0.24 * smoothstep(0.42, 0.82, toonGust(vToonWorld.xz, uTime));
#endif
#ifdef TOON_FACADE
  diffuseColor.rgb = toonFacade(diffuseColor.rgb);
#endif
#ifdef TOON_STRIPES
  diffuseColor.rgb = mix(diffuseColor.rgb, uStripeColor, step(0.5, fract(vToonLocal.x * uStripeCount)) * 0.9);
#endif
`;

const FRAGMENT_SUN_REACH = /* glsl */ `
reflectedLight.directDiffuse *= mix(uNearSun, 1.0, smoothstep(uSunReach.x, uSunReach.y, length(vToonWorld - cameraPosition)));
`;

const FRAGMENT_RIM = /* glsl */ `
{
  float facing = clamp(dot(normal, normalize(vViewPosition)), 0.0, 1.0);
  outgoingLight += uRimColor * pow(1.0 - facing, 3.0) * uRim;
}
`;

export function toonMaterial(options: ToonOptions = {}) {
  const material = new THREE.MeshToonMaterial({
    color: options.color ?? 0xffffff,
    gradientMap: toonGradient(),
    vertexColors: options.vertexColors ?? false,
    side: options.side ?? THREE.FrontSide,
    fog: options.fog ?? true,
  });

  const defines: Record<string, string> = {};
  if (options.brush) defines.TOON_BRUSH = "";
  if (options.wind) defines.TOON_WIND = "";
  if (options.windMode === "radial") defines.TOON_WIND_RADIAL = "";
  if (options.sheen) defines.TOON_SHEEN = "";
  if (options.facade) defines.TOON_FACADE = "";
  if (options.stripes) defines.TOON_STRIPES = "";
  material.defines = defines;

  const facade = options.facade;
  const uniforms = {
    ...sceneUniforms,
    uWind: { value: options.wind ?? 0 },
    uRim: { value: options.rim ?? 0.3 },
    uRimColor: { value: new THREE.Color(options.rimColor ?? "#fff4d8") },
    uBrush: { value: options.brush ?? 0 },
    uBrushScale: { value: options.brushScale ?? 0.5 },
    uFacadeCell: { value: new THREE.Vector2(facade?.bay ?? 3, facade?.floor ?? 4) },
    uFacadeMargin: { value: new THREE.Vector2(...(facade?.margin ?? [0.2, 0.2])) },
    uGlassLow: { value: new THREE.Color(facade?.glassLow ?? "#000000") },
    uGlassHigh: { value: new THREE.Color(facade?.glassHigh ?? "#000000") },
    uStripeColor: { value: new THREE.Color(options.stripes?.color ?? "#ffffff") },
    uStripeCount: { value: options.stripes?.count ?? 1 },
  };

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\n" + VERTEX_HEADER)
      .replace("#include <begin_vertex>", "#include <begin_vertex>\n" + VERTEX_WIND)
      .replace("#include <project_vertex>", "#include <project_vertex>\n" + VERTEX_WORLD);
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\n" + FRAGMENT_HEADER)
      .replace("#include <color_fragment>", "#include <color_fragment>\n" + FRAGMENT_COLOR)
      .replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + FRAGMENT_SUN_REACH)
      .replace("#include <opaque_fragment>", FRAGMENT_RIM + "\n#include <opaque_fragment>");
  };
  material.customProgramCacheKey = () => "toon:" + Object.keys(defines).sort().join(",");
  return material;
}
