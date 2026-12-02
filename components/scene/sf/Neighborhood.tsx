import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { groundedBox, type Instance, instanced, jitterColor, leafBlob } from "@/lib/scene/geometry";
import { cityGroundY, lawnDistanceAtV, lawnFarV, smoothstep, T_H } from "@/lib/scene/heroFrame";
import { between, pick, seeded } from "@/lib/scene/random";
import { sfPalette } from "@/lib/scene/sfPalette";
import { toonMaterial } from "@/lib/scene/toonMaterial";

const NEAREST = 580;
const FARTHEST = 7800;

/** Mission and SoMa rooftops between the park and downtown, row by row away from the camera. */
function buildRooftops() {
  const random = seeded(5);
  const houses: Instance[] = [];
  const trees: Instance[] = [];
  for (let d = NEAREST; d < FARTHEST; d *= 1.028) {
    const halfWidth = 1.65 * T_H * d;
    const ground = cityGroundY(d);
    let x = -halfWidth + between(random, 0, 8);
    while (x < halfWidth) {
      const apartment = random() < 0.06;
      const width = apartment ? between(random, 14, 26) : between(random, 6, 9.5);
      const u = x / (T_H * d);
      if (d > lawnDistanceAtV(lawnFarV(u)) + 25) {
        houses.push({
          position: [x + width / 2, ground, -d + between(random, -4, 4)],
          scale: [width, apartment ? between(random, 11, 17) : between(random, 6.5, 11), between(random, 11, 16)],
          rotation: [0, between(random, -0.04, 0.04), 0],
          color: jitterColor(random, pick(random, sfPalette.house), 0.09),
        });
        if (random() < (d < 2000 ? 0.2 : 0.08) && d < 4500) {
          const size = between(random, 4, 7.5);
          trees.push({
            position: [x, ground + size * 0.9, -d + 6],
            scale: [size, size * 1.1, size],
            rotation: [0, random() * 6, 0],
            color: jitterColor(random, pick(random, sfPalette.foliage), 0.1),
          });
        }
      }
      x += width + (random() < 0.15 ? between(random, 2, 6) : 0.2);
    }
  }
  return { houses, trees };
}

function buildGround() {
  const columns = 40;
  const rows = 60;
  const positions: number[] = [];
  const indices: number[] = [];
  for (let r = 0; r <= rows; r++) {
    const d = NEAREST * Math.pow(12000 / NEAREST, r / rows);
    for (let c = 0; c <= columns; c++) {
      const x = (c / columns - 0.5) * 2 * 1.8 * T_H * d;
      // Sits a little lower where it runs under the far edge of the lawn, to avoid z-fighting.
      positions.push(x, cityGroundY(d) - 1.5 * (1 - smoothstep(700, 1000, d)), -d);
    }
  }
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < columns; c++) {
      const a = r * (columns + 1) + c;
      indices.push(a, a + 1, a + columns + 1, a + 1, a + columns + 2, a + columns + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

export function Neighborhood() {
  const group = useSceneObject(() => {
    const { houses, trees } = buildRooftops();
    const result = new THREE.Group();
    result.add(
      new THREE.Mesh(buildGround(), toonMaterial({ color: sfPalette.cityGround, brush: 0.2, brushScale: 0.02 })),
    );
    result.add(
      instanced(
        groundedBox(1, 1, 1),
        toonMaterial({
          facade: {
            bay: 2.3,
            floor: 3.2,
            margin: [0.27, 0.3],
            glassLow: sfPalette.houseGlass.low,
            glassHigh: sfPalette.houseGlass.high,
          },
          rim: 0.18,
          brush: 0.1,
          brushScale: 0.15,
        }),
        houses,
      ),
    );
    result.add(instanced(leafBlob(31, 1), toonMaterial({ rim: 0.25, brush: 0.15, brushScale: 0.3 }), trees));
    return result;
  });
  return <primitive object={group} />;
}
