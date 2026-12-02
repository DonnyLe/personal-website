import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { place } from "@/lib/scene/heroFrame";
import { hills } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";

// Already hazed to the sky colour, so these skip scene fog (which would wash them out completely).
function silhouette(distance: number, lift: number, top: string, bottom: string) {
  const positions: number[] = [];
  const colors: number[] = [];
  const high = new THREE.Color(top);
  const low = new THREE.Color(bottom);
  hills.forEach(([px, py]) => {
    const [x, y, z] = place(px, py - lift, distance);
    const [, baseY] = place(px, 790, distance);
    positions.push(x, y, z, x, baseY, z);
    colors.push(high.r, high.g, high.b, low.r, low.g, low.b);
  });
  const indices: number[] = [];
  for (let i = 0; i < hills.length - 1; i++) {
    const a = i * 2;
    indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  return new THREE.Mesh(
    geometry,
    new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, side: THREE.DoubleSide }),
  );
}

export function Hills() {
  const group = useSceneObject(() => {
    const result = new THREE.Group();
    result.add(silhouette(19000, 6, sfPalette.hills.far, sfPalette.sky.horizon));
    result.add(silhouette(16000, 0, sfPalette.hills.near, sfPalette.hills.far));
    return result;
  });
  return <primitive object={group} />;
}
