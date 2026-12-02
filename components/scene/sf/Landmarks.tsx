import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { groundedBox } from "@/lib/scene/geometry";
import { cityGroundY, lawnPoint, place, type Vec3 } from "@/lib/scene/heroFrame";
import { basilica, footbridge, missionHigh } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";
import { toonMaterial } from "@/lib/scene/toonMaterial";

type Materials = Record<"stone" | "trim" | "dome" | "opening" | "roof", THREE.Material>;

function part(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  at: Vec3,
  rotationY = 0,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(...at);
  mesh.rotation.y = rotationY;
  parent.add(mesh);
  return mesh;
}

/** Arched belfry openings, two per face. */
function belfryOpenings(tower: THREE.Object3D, materials: Materials, width: number, y: number, height: number) {
  const arch = new THREE.CylinderGeometry(width * 0.13, width * 0.13, 0.4, 12, 1, false, -Math.PI / 2, Math.PI).rotateX(
    -Math.PI / 2,
  );
  for (let face = 0; face < 4; face++) {
    const angle = (face * Math.PI) / 2;
    for (const offset of [-0.22, 0.22]) {
      const local = new THREE.Vector3(offset * width, 0, width / 2 + 0.05).applyAxisAngle(
        new THREE.Vector3(0, 1, 0),
        angle,
      );
      part(tower, groundedBox(width * 0.26, height * 0.6, 0.4), materials.opening, [local.x, y, local.z], angle);
      part(tower, arch, materials.opening, [local.x, y + height * 0.6, local.z], angle);
    }
  }
}

/** Mission High School's bell tower: pilastered shaft, arcaded belfry, octagonal drum and tiled dome. */
function buildMissionHigh(materials: Materials) {
  const { px, top, distance } = missionHigh;
  const [x, , z] = place(px, top, distance);
  const ground = cityGroundY(distance);
  const height = place(px, top, distance)[1] - ground;
  const w = height * 0.15;
  const tower = new THREE.Group();
  tower.position.set(x, ground, z);

  const shaft = height * 0.58;
  part(tower, groundedBox(w, shaft, w), materials.stone, [0, 0, 0]);
  for (const [cx, cz] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ]) {
    part(tower, groundedBox(w * 0.16, shaft, w * 0.16), materials.trim, [(cx * w) / 2, 0, (cz * w) / 2]);
  }
  part(tower, groundedBox(w * 1.14, height * 0.018, w * 1.14), materials.trim, [0, shaft, 0]);
  const belfry = height * 0.16;
  part(tower, groundedBox(w * 0.92, belfry, w * 0.92), materials.stone, [0, shaft + height * 0.018, 0]);
  belfryOpenings(tower, materials, w * 0.92, shaft + height * 0.03, belfry);
  const cornice = shaft + height * 0.018 + belfry;
  part(tower, groundedBox(w * 1.06, height * 0.02, w * 1.06), materials.trim, [0, cornice, 0]);
  const drum = height * 0.07;
  part(tower, new THREE.CylinderGeometry(w * 0.36, w * 0.4, drum, 8).translate(0, drum / 2, 0), materials.stone, [
    0,
    cornice + height * 0.02,
    0,
  ]);
  const domeBase = cornice + height * 0.02 + drum;
  const dome = new THREE.SphereGeometry(w * 0.4, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.25, 1);
  part(tower, dome, materials.dome, [0, domeBase, 0]);
  part(
    tower,
    new THREE.CylinderGeometry(w * 0.07, w * 0.09, height * 0.05, 8).translate(0, height * 0.025, 0),
    materials.trim,
    [0, domeBase + w * 0.48, 0],
  );

  // The school buildings to the right of the tower.
  const wing = new THREE.Group();
  wing.position.set(x + 30, ground, z - 6);
  part(wing, groundedBox(48, 15, 22), materials.stone, [0, 0, 0]);
  part(
    wing,
    new THREE.ConeGeometry(1, 1, 4)
      .rotateY(Math.PI / 4)
      .scale(34, 6, 16)
      .translate(0, 3, 0),
    materials.roof,
    [0, 15, 0],
  );
  part(wing, groundedBox(18, 11, 18), materials.stone, [-36, 0, 4]);
  part(
    wing,
    new THREE.ConeGeometry(1, 1, 4)
      .rotateY(Math.PI / 4)
      .scale(13, 5, 13)
      .translate(0, 2.5, 0),
    materials.roof,
    [-36, 11, 4],
  );

  const group = new THREE.Group();
  group.add(tower, wing);
  return group;
}

/** Mission Dolores Basilica's tower, smaller and further back. */
function buildBasilica(materials: Materials) {
  const { px, top, distance } = basilica;
  const [x, topY, z] = place(px, top, distance);
  const ground = cityGroundY(distance);
  const height = topY - ground;
  const w = height * 0.14;
  const tower = new THREE.Group();
  tower.position.set(x, ground, z);
  part(tower, groundedBox(w, height * 0.62, w), materials.stone, [0, 0, 0]);
  part(tower, groundedBox(w * 1.1, height * 0.02, w * 1.1), materials.trim, [0, height * 0.62, 0]);
  part(tower, groundedBox(w * 0.85, height * 0.16, w * 0.85), materials.stone, [0, height * 0.64, 0]);
  belfryOpenings(tower, materials, w * 0.85, height * 0.65, height * 0.14);
  const dome = new THREE.SphereGeometry(w * 0.42, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2).scale(1, 1.5, 1);
  part(tower, dome, materials.dome, [0, height * 0.8, 0]);
  part(tower, groundedBox(16, height * 0.45, 30), materials.stone, [w / 2 + 9, 0, -6]);
  return tower;
}

/** The coral footbridge over the J-Church cut: a Warren truss sloping down toward the viewer. */
function buildFootbridge() {
  const coral = toonMaterial({ color: sfPalette.coral, rim: 0.45, brush: 0.1, brushScale: 1 });
  const concrete = toonMaterial({ color: sfPalette.concrete, brush: 0.15, brushScale: 0.8 });
  const from = new THREE.Vector3(...lawnPoint(...footbridge.from));
  const to = new THREE.Vector3(...lawnPoint(...footbridge.to));
  const center = from.clone().lerp(to, 0.5);
  const length = 24;
  const direction = new THREE.Vector3(to.x - from.x, 0, to.z - from.z).normalize();
  const bridge = new THREE.Group();
  bridge.position.set(center.x, center.y + 3.2, center.z);
  bridge.rotation.y = -Math.atan2(direction.z, direction.x);
  bridge.rotation.z = -0.09;

  const chord = (y: number, z: number) => part(bridge, new THREE.BoxGeometry(length, 0.34, 0.3), coral, [0, y, z]);
  part(bridge, new THREE.BoxGeometry(length, 0.5, 2.9), coral, [0, 0, 0]);
  const panels = 12;
  for (const side of [-1.3, 1.3]) {
    chord(0.2, side);
    chord(1.7, side);
    for (let i = 0; i <= panels; i++) {
      const x = -length / 2 + (i * length) / panels;
      part(bridge, new THREE.BoxGeometry(0.22, 1.5, 0.22), coral, [x, 0.95, side]);
      if (i < panels) {
        const diagonal = part(bridge, new THREE.BoxGeometry(Math.hypot(length / panels, 1.5), 0.2, 0.2), coral, [
          x + length / panels / 2,
          0.95,
          side,
        ]);
        diagonal.rotation.z = (i % 2 ? 1 : -1) * Math.atan2(1.5, length / panels);
      }
    }
  }
  for (const x of [-length / 2 + 1, 0, length / 2 - 1]) {
    part(bridge, new THREE.BoxGeometry(0.9, 6, 0.9), concrete, [x, -3.1, 0]);
  }
  return bridge;
}

export function Landmarks() {
  const group = useSceneObject(() => {
    const brush = { brush: 0.14, brushScale: 0.5 };
    const materials: Materials = {
      stone: toonMaterial({ color: sfPalette.tower.stone, rim: 0.3, ...brush }),
      trim: toonMaterial({ color: sfPalette.tower.trim, rim: 0.3, ...brush }),
      dome: toonMaterial({ color: sfPalette.tower.dome, rim: 0.4, ...brush }),
      opening: toonMaterial({ color: sfPalette.tower.shadow }),
      roof: toonMaterial({ color: sfPalette.roofTile, rim: 0.25, ...brush }),
    };
    const result = new THREE.Group();
    result.add(buildMissionHigh(materials), buildBasilica(materials), buildFootbridge());
    return result;
  });
  return <primitive object={group} />;
}
