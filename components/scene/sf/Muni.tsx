import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { groundedBox, type Instance, instanced } from "@/lib/scene/geometry";
import { STREET_DISTANCE, STREET_Y, T_H } from "@/lib/scene/heroFrame";
import { between, pick, seeded } from "@/lib/scene/random";
import { sfPalette } from "@/lib/scene/sfPalette";
import { toonMaterial } from "@/lib/scene/toonMaterial";

const PERIOD = 20;
const TRAVEL = 13;
const START_X = 2.2 * T_H * STREET_DISTANCE;
const END_X = -10;

/** A two-section light-rail car, 23 m long, facing +x. */
function buildStreetcar() {
  const { body, band, roof, stripe } = sfPalette.muni;
  const materials = {
    body: toonMaterial({ color: body, rim: 0.45, brush: 0.06, brushScale: 2 }),
    band: toonMaterial({ color: band, rim: 0.2 }),
    roof: toonMaterial({ color: roof }),
    stripe: toonMaterial({ color: stripe }),
  };
  const car = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material, x: number, y: number, z = 0) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    car.add(mesh);
  };
  for (const x of [-5.9, 5.9]) {
    add(groundedBox(11.2, 2.9, 2.65), materials.body, x, 0.45);
    add(groundedBox(10.4, 0.95, 2.7), materials.band, x, 1.75);
    add(groundedBox(11.2, 0.18, 2.7), materials.stripe, x, 0.9);
    add(groundedBox(3, 0.4, 1.6), materials.roof, x * 0.6, 3.35);
    add(groundedBox(2.2, 0.5, 2.3), materials.band, x * 0.75, 0);
  }
  add(groundedBox(0.7, 2.6, 2.5), materials.band, 0, 0.55);
  add(new THREE.BoxGeometry(0.06, 1.6, 0.06).rotateZ(0.5).translate(0, 4.4, 0), materials.band, 2, 0);
  add(new THREE.BoxGeometry(0.06, 1.6, 0.06).rotateZ(-0.5).translate(0, 4.4, 0), materials.band, 3.2, 0);
  add(new THREE.BoxGeometry(2, 0.06, 0.6), materials.band, 2.6, 5.15);
  return car;
}

function buildParkedCars() {
  const random = seeded(29);
  const bodies: Instance[] = [];
  const cabins: Instance[] = [];
  for (const side of [-6.2, 6.2]) {
    let x = 0.1 * T_H * STREET_DISTANCE;
    while (x < START_X) {
      if (random() < 0.8) {
        const color = pick(random, sfPalette.cars);
        const position: [number, number, number] = [x, STREET_Y + 0.1, -STREET_DISTANCE + side];
        bodies.push({ position, color });
        cabins.push({ position: [x - 0.3, STREET_Y + 0.95, -STREET_DISTANCE + side], color });
      }
      x += between(random, 5.2, 7.5);
    }
  }
  const paint = toonMaterial({ rim: 0.35 });
  const group = new THREE.Group();
  group.add(instanced(groundedBox(4.4, 0.9, 1.85), paint, bodies));
  group.add(instanced(groundedBox(2.4, 0.62, 1.65), paint, cabins));
  return group;
}

/** The J-Church streetcar crosses along the far edge of the park every 20 seconds. */
export function Muni({ animate }: { animate: boolean }) {
  const streetcar = useSceneObject(buildStreetcar);
  const parked = useSceneObject(buildParkedCars);
  const elapsed = useRef(PERIOD - 3);

  useFrame((_, delta) => {
    if (!animate) {
      streetcar.visible = false;
      return;
    }
    elapsed.current += Math.min(delta, 0.1);
    const cycle = Math.floor(elapsed.current / PERIOD);
    const t = (elapsed.current % PERIOD) / TRAVEL;
    streetcar.visible = t < 1;
    if (t >= 1) return;
    const eased = THREE.MathUtils.smootherstep(t, 0, 1) * 0.3 + t * 0.7;
    const outbound = cycle % 2 === 0;
    const x = outbound ? THREE.MathUtils.lerp(START_X, END_X, eased) : THREE.MathUtils.lerp(END_X, START_X, eased);
    streetcar.position.set(x, STREET_Y + 0.15, -STREET_DISTANCE + (outbound ? -1.8 : 1.8));
    streetcar.rotation.y = outbound ? Math.PI : 0;
  });

  return (
    <>
      <primitive object={streetcar} />
      <primitive object={parked} />
    </>
  );
}
