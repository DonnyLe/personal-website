import * as THREE from "three";

import { instanced } from "@/lib/scene/geometry";
import type { Vec3 } from "@/lib/scene/heroFrame";
import { sfPalette } from "@/lib/scene/sfPalette";

let falloff: THREE.DataTexture | undefined;

function radialFalloff() {
  if (falloff) return falloff;
  const size = 64;
  const data = new Uint8Array(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const r = Math.hypot(x / (size - 1) - 0.5, y / (size - 1) - 0.5) * 2;
      const alpha = Math.max(0, 1 - r) ** 1.6;
      data.set([255, Math.round(alpha * 255), 255, 255], (y * size + x) * 4);
    }
  }
  falloff = new THREE.DataTexture(data, size, size);
  falloff.needsUpdate = true;
  return falloff;
}

export type ShadowBlob = { position: Vec3; radius: number; stretch?: number; angle?: number };

/** Soft contact shadows that ground objects on the lawn without a shadow-map pass. */
export function shadowBlobs(blobs: ShadowBlob[], opacity = 0.32) {
  const material = new THREE.MeshBasicMaterial({
    color: sfPalette.shadow,
    alphaMap: radialFalloff(),
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  const geometry = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const mesh = instanced(
    geometry,
    material,
    blobs.map(({ position, radius, stretch = 1, angle = 0 }) => ({
      position: [position[0], position[1] + 0.04, position[2]],
      rotation: [0, angle, 0],
      scale: [radius * stretch, 1, radius],
    })),
  );
  mesh.renderOrder = 1;
  return mesh;
}
