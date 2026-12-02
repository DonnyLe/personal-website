import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { sfPalette } from "@/lib/scene/sfPalette";

const vertexShader = /* glsl */ `
varying vec3 vDirection;
void main() {
  vDirection = position;
  vec4 clip = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = clip.xyww;
}
`;

// A hand-painted golden-hour gradient: peach and coral at the horizon, cream, then pale blue, with
// coral cirrus streaks.
// The hero frame only spans about 9° above the horizon, so the gradient is compressed into that band.
const fragmentShader = /* glsl */ `
uniform vec3 uHorizon;
uniform vec3 uGlow;
uniform vec3 uMid;
uniform vec3 uTop;
uniform vec3 uZenith;
uniform vec3 uCloud;
uniform vec3 uWisp;
uniform vec3 uHaze;
varying vec3 vDirection;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 5; i++) {
    value += amplitude * noise(p);
    p = p * 2.03 + 17.0;
    amplitude *= 0.5;
  }
  return value;
}

void main() {
  vec3 d = normalize(vDirection);
  float e = d.y;
  float azimuth = atan(d.x, -d.z);

  vec3 color = mix(uHorizon, uMid, smoothstep(0.004, 0.03, e));
  color = mix(color, uTop, smoothstep(0.035, 0.085, e));
  color = mix(color, uZenith, smoothstep(0.09, 0.3, e));

  // The coral band sits a little above the skyline and is strongest just right of centre, as in the photo.
  float band = smoothstep(0.003, 0.018, e) * (1.0 - smoothstep(0.03, 0.07, e));
  float glow = band * (0.45 + 0.55 * fbm(vec2(azimuth * 4.0, 1.0))) * (0.75 + 0.25 * cos(azimuth * 3.0 - 0.2));
  color = mix(color, uGlow, glow * 0.75);

  // Diagonal cirrus, rising to the right like the reference photo.
  vec2 streakSpace = vec2(azimuth * 7.0 - e * 22.0, e * 95.0 + azimuth * 9.0);
  float cirrus = fbm(streakSpace * vec2(0.55, 1.6));
  float streaks = smoothstep(0.5, 0.78, cirrus) * smoothstep(0.012, 0.05, e) * (1.0 - smoothstep(0.16, 0.35, e));
  color = mix(color, uCloud, streaks * 0.65);
  float wisps = smoothstep(0.62, 0.85, fbm(streakSpace * vec2(1.4, 3.2) + 4.0)) * smoothstep(0.03, 0.09, e);
  color = mix(color, uWisp, wisps * 0.45);

  color = mix(color, uHaze, 1.0 - smoothstep(-0.01, 0.003, e));
  color *= 0.992 + 0.016 * noise(gl_FragCoord.xy * 0.7);

  gl_FragColor = vec4(color, 1.0);
  #include <colorspace_fragment>
}
`;

export function Sky() {
  const mesh = useSceneObject(() => {
    const { sky, haze } = sfPalette;
    const color = (value: string) => ({ value: new THREE.Color(value) });
    const material = new THREE.ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        uHorizon: color(sky.horizon),
        uGlow: color(sky.glow),
        uMid: color(sky.mid),
        uTop: color(sky.top),
        uZenith: color(sky.zenith),
        uCloud: color(sky.cloud),
        uWisp: color(sky.wisp),
        uHaze: color(haze),
      },
      side: THREE.BackSide,
      depthWrite: false,
    });
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(1000, 64, 32), material);
    sphere.renderOrder = -10;
    sphere.frustumCulled = false;
    return sphere;
  });
  return <primitive object={mesh} />;
}
