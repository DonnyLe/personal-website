import * as THREE from "three";

import { type Random, seeded } from "@/lib/scene/random";

/** A tapered, slightly bent blade 1 m tall. Normals point up so blades shade like the lawn beneath. */
export function grassBlade(base: THREE.ColorRepresentation, tip: THREE.ColorRepresentation) {
  const positions = [-0.05, 0, 0, 0.05, 0, 0, -0.032, 0.5, 0.04, 0.032, 0.5, 0.04, 0, 1, 0.12];
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute(
    "normal",
    new THREE.Float32BufferAttribute(
      Array(15)
        .fill(0)
        .map((_, i) => (i % 3 === 1 ? 1 : 0)),
      3,
    ),
  );
  const low = new THREE.Color(base);
  const high = new THREE.Color(tip);
  const mid = low.clone().lerp(high, 0.55);
  const colors = [low, low, mid, mid, high].flatMap((color) => [color.r, color.g, color.b]);
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex([0, 1, 2, 1, 3, 2, 2, 3, 4]);
  return geometry;
}

/**
 * A palm frond 1 m long along +x: an arched rib with leaflets angled down either side, widest in the
 * middle and drooping toward the tip.
 */
export function palmFrond(droop = 0.55, segments = 10) {
  const positions: number[] = [];
  const indices: number[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const width = Math.sin(Math.PI * Math.min(1, t * 1.15)) * 0.24 + 0.01;
    const y = 0.32 * t - droop * t * t;
    positions.push(t, y + 0.015, 0, t + 0.04, y - width * 0.45, width, t + 0.04, y - width * 0.45, -width);
    if (i < segments) {
      const a = i * 3;
      const b = a + 3;
      indices.push(a, a + 1, b + 1, a, b + 1, b, a, b, b + 2, a, b + 2, a + 2);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** A lumpy foliage cluster: an icosphere pushed in and out by value noise. */
export function leafBlob(seed: number, detail = 2) {
  const random = seeded(seed);
  const geometry = new THREE.IcosahedronGeometry(1, detail);
  const position = geometry.getAttribute("position");
  const offsets = Array.from({ length: 6 }, () => {
    const theta = random() * Math.PI * 2;
    const y = random() * 2 - 1;
    const r = Math.sqrt(1 - y * y);
    return new THREE.Vector3(r * Math.cos(theta), y, r * Math.sin(theta));
  });
  const strengths = offsets.map(() => 0.12 + random() * 0.14);
  const vertex = new THREE.Vector3();
  for (let i = 0; i < position.count; i++) {
    vertex.fromBufferAttribute(position, i).normalize();
    let bump = 0;
    offsets.forEach((direction, k) => (bump += Math.max(0, vertex.dot(direction)) ** 3 * strengths[k]));
    bump += (random() - 0.5) * 0.06;
    vertex.multiplyScalar(0.9 + bump);
    vertex.y *= 0.82;
    position.setXYZ(i, vertex.x, vertex.y, vertex.z);
  }
  geometry.computeVertexNormals();
  return geometry;
}

type TowerShape = {
  width: number;
  depth: number;
  height: number;
  /** Footprint scale at the top of the shaft. */
  taper: number;
  /** Superellipse exponent: 2 is round, 4 a rounded square, higher is squarer. */
  roundness: number;
  /** Fraction of the height given to a rounded crown. */
  crown: number;
};

/** A tapering tower with a rounded-square plan and a domed top, after Salesforce Tower. */
export function taperedTower({ width, depth, height, taper, roundness, crown }: TowerShape) {
  const radial = 48;
  const rings = 28;
  const positions: number[] = [];
  const indices: number[] = [];
  const shaftTop = 1 - crown;
  for (let r = 0; r <= rings; r++) {
    const t = r / rings;
    let scale = 1 - ((1 - taper) * Math.min(t, shaftTop)) / shaftTop;
    if (t > shaftTop) scale *= Math.sqrt(Math.max(0, 1 - ((t - shaftTop) / crown) ** 2)) * 0.6 + 0.4;
    if (r === rings) scale = 0;
    for (let i = 0; i < radial; i++) {
      const angle = (i / radial) * Math.PI * 2;
      const c = Math.cos(angle);
      const s = Math.sin(angle);
      const x = Math.sign(c) * Math.abs(c) ** (2 / roundness);
      const z = Math.sign(s) * Math.abs(s) ** (2 / roundness);
      positions.push((x * width * scale) / 2, t * height, (z * depth * scale) / 2);
    }
  }
  for (let r = 0; r < rings; r++) {
    for (let i = 0; i < radial; i++) {
      const a = r * radial + i;
      const b = r * radial + ((i + 1) % radial);
      indices.push(a, a + radial, b, b, a + radial, b + radial);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/** A box with its base at y = 0 and the top sloping down along x by `slant` metres. */
export function slantedBox(width: number, height: number, depth: number, slant: number) {
  const geometry = new THREE.BoxGeometry(width, height, depth).translate(0, height / 2, 0);
  const position = geometry.getAttribute("position");
  for (let i = 0; i < position.count; i++) {
    if (position.getY(i) > height - 0.01) position.setY(i, height - slant * (position.getX(i) / width + 0.5));
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A box with its base at y = 0. */
export const groundedBox = (width: number, height: number, depth: number) =>
  new THREE.BoxGeometry(width, height, depth).translate(0, height / 2, 0);

export type Instance = {
  position: readonly [number, number, number];
  rotation?: readonly [number, number, number];
  scale?: number | readonly [number, number, number];
  color?: THREE.ColorRepresentation;
  matrix?: THREE.Matrix4;
};

const dummy = new THREE.Object3D();

export function instanced(geometry: THREE.BufferGeometry, material: THREE.Material, items: readonly Instance[]) {
  const mesh = new THREE.InstancedMesh(geometry, material, Math.max(1, items.length));
  mesh.count = items.length;
  const color = new THREE.Color();
  items.forEach((item, i) => {
    if (item.matrix) mesh.setMatrixAt(i, item.matrix);
    else {
      dummy.position.set(...item.position);
      dummy.rotation.set(...(item.rotation ?? [0, 0, 0]));
      if (typeof item.scale === "number") dummy.scale.setScalar(item.scale);
      else dummy.scale.set(...(item.scale ?? [1, 1, 1]));
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    if (item.color !== undefined) mesh.setColorAt(i, color.set(item.color));
  });
  mesh.instanceMatrix.needsUpdate = true;
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  mesh.computeBoundingSphere();
  return mesh;
}

export function jitterColor(random: Random, color: THREE.ColorRepresentation, amount = 0.06) {
  const result = new THREE.Color(color);
  const hsl = { h: 0, s: 0, l: 0 };
  result.getHSL(hsl);
  return result.setHSL(hsl.h + (random() - 0.5) * amount * 0.3, hsl.s, hsl.l * (1 + (random() - 0.5) * amount * 2));
}
