import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { groundedBox, instanced, jitterColor, slantedBox, taperedTower } from "@/lib/scene/geometry";
import { place, span } from "@/lib/scene/heroFrame";
import { between, seeded } from "@/lib/scene/random";
import { type FacadeKind, SKYLINE_BASE_PY, skyline, type SkylineBuilding } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";
import { type FacadeStyle, toonMaterial } from "@/lib/scene/toonMaterial";

const facades: Record<FacadeKind, FacadeStyle> = {
  stone: { bay: 3.4, floor: 4, margin: [0.24, 0.27], ...glass(sfPalette.houseGlass) },
  glass: { bay: 1.6, floor: 4, margin: [0.05, 0.14], ...glass(sfPalette.glass) },
  gold: { bay: 1.7, floor: 4, margin: [0.05, 0.12], ...glass(sfPalette.goldGlass) },
  dark: { bay: 2.2, floor: 4, margin: [0.3, 0.1], ...glass(sfPalette.darkGlass) },
};

function glass({ low, high }: { low: string; high: string }) {
  return { glassLow: low, glassHigh: high };
}

const baseColor = (facade: FacadeKind, index: number) =>
  facade === "dark"
    ? sfPalette.darkStone
    : facade === "glass"
      ? sfPalette.glassBase
      : facade === "gold"
        ? sfPalette.goldBase
        : sfPalette.stone[index % sfPalette.stone.length];

function buildingMeshes(building: SkylineBuilding, material: THREE.Material): THREE.Object3D {
  const [x, baseY, z] = place(building.px, SKYLINE_BASE_PY, building.distance);
  const [, topY] = place(building.px, building.top, building.distance);
  const width = span(building.width, building.distance);
  const height = topY - baseY;
  const depth = width * 0.85;
  const group = new THREE.Group();
  group.position.set(x, baseY, z);
  const add = (geometry: THREE.BufferGeometry, y = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.y = y;
    group.add(mesh);
  };

  switch (building.kind) {
    case "salesforce":
      add(taperedTower({ width, depth: width, height, taper: 0.8, roundness: 4.5, crown: 0.09 }));
      break;
    case "pyramid":
      add(new THREE.ConeGeometry(width * 0.72, height, 4).rotateY(Math.PI / 4).translate(0, height / 2, 0));
      add(groundedBox(width * 1.25, height * 0.05, width * 0.25), height * 0.42);
      add(new THREE.CylinderGeometry(0.4, 1.2, height * 0.12, 6).translate(0, height * 0.06, 0), height * 0.9);
      break;
    case "slant":
      add(slantedBox(width, height, depth, height * 0.1));
      break;
    case "setback":
      add(groundedBox(width, height * 0.68, depth));
      add(groundedBox(width * 0.72, height * 0.32, depth * 0.8), height * 0.68);
      break;
    case "crowned":
      add(groundedBox(width, height * 0.92, depth));
      add(groundedBox(width * 0.8, height * 0.05, depth * 0.8), height * 0.92);
      add(groundedBox(width * 0.45, height * 0.03, depth * 0.45), height * 0.97);
      break;
    default:
      add(groundedBox(width, height, depth));
  }
  if (building.kind === "box" || building.kind === "ribbed") {
    add(groundedBox(width * 0.3, height * 0.025, depth * 0.35), height);
  }
  return group;
}

export function Skyline() {
  const group = useSceneObject(() => {
    const result = new THREE.Group();
    const materials = new Map<string, THREE.Material>();
    skyline.forEach((building, index) => {
      const key = building.facade + (building.facade === "stone" ? index % sfPalette.stone.length : "");
      let material = materials.get(key);
      if (!material) {
        material = toonMaterial({
          color: building.kind === "salesforce" ? sfPalette.salesforce : baseColor(building.facade, index),
          facade: facades[building.facade],
          rim: 0.2,
          brush: 0.08,
          brushScale: 0.05,
        });
        materials.set(key, material);
      }
      result.add(buildingMeshes(building, material));
    });

    // Low-rise downtown and SoMa that fill in between the named towers.
    const random = seeded(11);
    const filler: Parameters<typeof instanced>[2][number][] = [];
    const addFiller = (
      count: number,
      pxRange: [number, number],
      topRange: [number, number],
      dRange: [number, number],
    ) => {
      for (let i = 0; i < count; i++) {
        const distance = between(random, ...dRange);
        const px = between(random, ...pxRange);
        const [x, baseY, z] = place(px, SKYLINE_BASE_PY, distance);
        const [, topY] = place(px, between(random, ...topRange), distance);
        const width = span(between(random, 8, 26), distance);
        filler.push({
          position: [x, baseY, z],
          scale: [width, topY - baseY, width * between(random, 0.7, 1.2)],
          rotation: [0, between(random, -0.2, 0.2), 0],
          color: jitterColor(random, sfPalette.stone[i % sfPalette.stone.length], 0.08),
        });
      }
    };
    addFiller(150, [380, 1320], [742, 768], [9000, 10800]);
    addFiller(70, [-400, 380], [736, 762], [7800, 8800]);
    addFiller(90, [1300, 2500], [758, 774], [6800, 8200]);
    const fillerMaterial = toonMaterial({ facade: facades.stone, rim: 0.15, brush: 0.08, brushScale: 0.05 });
    result.add(instanced(groundedBox(1, 1, 1), fillerMaterial, filler));
    return result;
  });
  return <primitive object={group} />;
}
