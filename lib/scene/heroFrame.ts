/**
 * The hero is composed in "photo space": the reference photo is 2000×1500 px, and an element's
 * position in that photo plus a chosen distance gives its world position from a level camera at
 * the origin looking down −z. Sizing distant things from the photo keeps the real skyline's
 * relative heights and spacing; nearby things use real-world sizes, which produces the telephoto
 * compression the brief asks for.
 */

import { fbm } from "@/lib/scene/noise";

export type Vec3 = [number, number, number];

export const HERO_FOV = 18;
export const T_V = Math.tan(((HERO_FOV / 2) * Math.PI) / 180);
export const T_H = (T_V * 4) / 3;

/** World metres per photo pixel, per metre of distance. */
const PX = T_H / 1000;

export const photoU = (px: number) => (px - 1000) / 1000;
export const photoV = (py: number) => (750 - py) / 750;

export function place(px: number, py: number, distance: number): Vec3 {
  return [photoU(px) * T_H * distance, photoV(py) * T_V * distance, -distance];
}

export const span = (pixels: number, distance: number) => pixels * PX * distance;

// Distance to the lawn for each screen row. The near slope runs to a crest (v ≈ −0.465); beyond it the
// ground drops out of sight into the hollow where the palms stand, then rises toward the far street.
const LAWN: [v: number, distance: number][] = [
  [-1.15, 35],
  [-1.0, 40],
  [-0.767, 52],
  [-0.6, 72],
  [-0.53, 95],
  [-0.465, 135],
  [-0.445, 400],
  [-0.4, 480],
  [-0.36, 520],
  [-0.3, 560],
  [-0.24, 600],
  [-0.2, 680],
  [-0.16, 790],
  [-0.12, 900],
];

export function lawnDistanceAtV(v: number): number {
  if (v <= LAWN[0][0]) return LAWN[0][1];
  for (let i = 1; i < LAWN.length; i++) {
    const [v1, d1] = LAWN[i];
    if (v <= v1) {
      const [v0, d0] = LAWN[i - 1];
      const t = (v - v0) / (v1 - v0);
      return Math.exp(Math.log(d0) + (Math.log(d1) - Math.log(d0)) * t);
    }
  }
  return LAWN[LAWN.length - 1][1];
}

export const lawnDistance = (py: number) => lawnDistanceAtV(photoV(py));

/**
 * Undulation: soft swells on the near slope (the photo's rolling light and shade) and larger ones in the
 * mid-park; flat at the street so things sit level.
 */
function lawnBump(x: number, distance: number) {
  const near = (1 - smoothstep(110, 140, distance)) * (fbm(x * 0.06 + 11, distance * 0.09) - 0.5) * 0.8;
  const mid = smoothstep(150, 420, distance) * (1 - smoothstep(520, 590, distance));
  return near + (fbm(x * 0.025, distance * 0.025) - 0.5) * 2.4 * mid;
}

/** Lawn surface point for normalized screen coordinates (u across, v up). */
export function lawnPointUV(u: number, v: number): Vec3 {
  const d = lawnDistanceAtV(v);
  const x = u * T_H * d;
  return [x, v * T_V * d + lawnBump(x, d), -d];
}

export const lawnPoint = (px: number, py: number): Vec3 => lawnPointUV(photoU(px), photoV(py));

/** Far edge of the park lawn: it reaches further back on the left than behind the street on the right. */
export const lawnFarV = (u: number) => -0.15 - 0.085 * smoothstep(-0.05, 0.25, u);

export const STREET_DISTANCE = 600;
export const STREET_Y = -0.24 * T_V * STREET_DISTANCE;

/** Ground under the neighborhoods, falling toward downtown. */
export function cityGroundY(distance: number) {
  return -23 - 5 * smoothstep(600, 1200, distance) - 24 * smoothstep(1200, 9000, distance);
}

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}
