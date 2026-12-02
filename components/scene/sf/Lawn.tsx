import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { grassBlade, type Instance, instanced } from "@/lib/scene/geometry";
import { lawnFarV, lawnPoint, lawnPointUV, STREET_DISTANCE, STREET_Y, T_H } from "@/lib/scene/heroFrame";
import { fbm } from "@/lib/scene/noise";
import { between, seeded } from "@/lib/scene/random";
import { pathPoints, sunDirection } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";
import { toonMaterial } from "@/lib/scene/toonMaterial";

const U_RANGE = 1.75;
const NEAR_V = -1.14;

function buildTerrain() {
  const columns = 200;
  const rows = 150;
  const positions: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];
  const { shadow, base, sage, olive, light } = sfPalette.grass;
  const [cShadow, cBase, cSage, cOlive, cLight] = [shadow, base, sage, olive, light].map((c) => new THREE.Color(c));
  const color = new THREE.Color();

  for (let r = 0; r <= rows; r++) {
    // More rows near the camera, where the lawn fills more of the frame.
    const s = Math.pow(r / rows, 0.75);
    for (let c = 0; c <= columns; c++) {
      const u = (c / columns - 0.5) * 2 * U_RANGE;
      const v = NEAR_V + (lawnFarV(u) - NEAR_V) * s;
      const [x, y, z] = lawnPointUV(u, v);
      positions.push(x, y, z);

      // Painterly patches: broad sage and olive washes with lighter sunlit swathes.
      const patches = fbm(x * 0.03, z * 0.03);
      const mottling = fbm(x * 0.12 + 40, z * 0.12);
      color.copy(cBase).lerp(cSage, THREE.MathUtils.smoothstep(patches, 0.3, 0.62));
      color.lerp(cOlive, THREE.MathUtils.smoothstep(mottling, 0.5, 0.75) * 0.75);
      color.lerp(cLight, THREE.MathUtils.smoothstep(patches, 0.62, 0.85) * 0.7);
      color.lerp(cShadow, THREE.MathUtils.smoothstep(mottling, 0.3, 0.12) * 0.45);
      // The hollow at the foot of the slope sits a little darker.
      color.lerp(
        cShadow,
        THREE.MathUtils.smoothstep(-z, 200, 320) * (1 - THREE.MathUtils.smoothstep(-z, 380, 520)) * 0.35,
      );
      colors.push(color.r, color.g, color.b);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const a = r * (columns + 1) + c;
      const b = a + columns + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("color", new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  paintSlopeLight(geometry);
  return geometry;
}

// The low sun barely changes the toon bands across gentle swells, so slope light is painted into the
// vertex colours: faces turned toward the sun lighten, faces turned away sink into cool shade.
function paintSlopeLight(geometry: THREE.BufferGeometry) {
  const sun = new THREE.Vector3(...sunDirection).setY(0.45).normalize();
  const normals = geometry.getAttribute("normal");
  const colors = geometry.getAttribute("color");
  const normal = new THREE.Vector3();
  for (let i = 0; i < normals.count; i++) {
    normal.fromBufferAttribute(normals, i);
    const light = THREE.MathUtils.clamp(1 + (normal.dot(sun) - sun.y) * 2.6, 0.72, 1.3);
    colors.setXYZ(i, colors.getX(i) * light, colors.getY(i) * light, colors.getZ(i) * light * 0.97);
  }
}

// Blades are scattered evenly in screen space, so the lawn reads as uniformly textured on screen.
function buildGrass() {
  const random = seeded(3);
  const blades: Instance[] = [];
  const scatter = (count: number, vRange: [number, number], heightRange: [number, number]) => {
    for (let i = 0; i < count; i++) {
      const u = between(random, -U_RANGE, U_RANGE);
      // Denser toward the camera, thinning out so the blades blend into the painted terrain.
      const v = vRange[0] + (vRange[1] - vRange[0]) * random() ** 1.8;
      const [x, y, z] = lawnPointUV(u, v);
      const height = between(random, ...heightRange);
      const shade = between(random, 0.92, 1.06);
      const warm = random() < 0.1 ? 1.05 : 1;
      blades.push({
        position: [x, y - 0.02, z],
        rotation: [between(random, -0.15, 0.15), random() * Math.PI * 2, between(random, -0.2, 0.2)],
        scale: [between(random, 0.5, 0.9), height, 1],
        color: new THREE.Color(shade * warm, shade, shade * (warm > 1 ? 0.88 : 1)),
      });
    }
  };
  // Mown lawn: only the nearest rows show blades; further back the painted terrain carries the texture.
  scatter(60000, [NEAR_V, -0.6], [0.06, 0.12]);
  return instanced(
    grassBlade(sfPalette.grass.light, sfPalette.grass.tip),
    toonMaterial({ vertexColors: true, side: THREE.DoubleSide, wind: 0.14, sheen: true, rim: 0 }),
    blades,
  );
}

function ribbon(points: THREE.Vector3[], width: number, lift: number) {
  const positions: number[] = [];
  const indices: number[] = [];
  points.forEach((point, i) => {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const side = new THREE.Vector3(-(next.z - prev.z), 0, next.x - prev.x).normalize().multiplyScalar(width / 2);
    positions.push(
      point.x - side.x,
      point.y + lift,
      point.z - side.z,
      point.x + side.x,
      point.y + lift,
      point.z + side.z,
    );
    if (i < points.length - 1) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  if (geometry.getAttribute("normal").getY(0) < 0) {
    geometry.setIndex(indices.map((_, i) => indices[i - (i % 3) + [0, 2, 1][i % 3]]));
    geometry.computeVertexNormals();
  }
  return geometry;
}

function buildPath() {
  const curve = new THREE.CatmullRomCurve3(pathPoints.map(([px, py]) => new THREE.Vector3(px, py, 0)));
  const points = curve.getPoints(160).map((p) => new THREE.Vector3(...lawnPoint(p.x, p.y)));
  return new THREE.Mesh(
    ribbon(points, 3.4, 0.1),
    toonMaterial({ color: sfPalette.path, brush: 0.18, brushScale: 0.6, rim: 0.1 }),
  );
}

function buildStreet() {
  const from = 0.06 * T_H * STREET_DISTANCE;
  const to = 2.2 * T_H * STREET_DISTANCE;
  const geometry = new THREE.BoxGeometry(to - from, 0.4, 16).translate(
    (from + to) / 2,
    STREET_Y - 0.1,
    -STREET_DISTANCE,
  );
  return new THREE.Mesh(geometry, toonMaterial({ color: sfPalette.street, brush: 0.12, brushScale: 0.3 }));
}

export function Lawn() {
  const group = useSceneObject(() => {
    const result = new THREE.Group();
    result.add(
      new THREE.Mesh(
        buildTerrain(),
        toonMaterial({ vertexColors: true, brush: 0.3, brushScale: 1.4, sheen: true, rim: 0.08 }),
      ),
    );
    result.add(buildGrass());
    result.add(buildPath());
    result.add(buildStreet());
    return result;
  });
  return <primitive object={group} />;
}
