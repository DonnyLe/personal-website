import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { type Instance, instanced, jitterColor } from "@/lib/scene/geometry";
import { lawnPoint, type Vec3 } from "@/lib/scene/heroFrame";
import { between, pick, type Random, seeded } from "@/lib/scene/random";
import { groups, type Pose } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";
import { type ShadowBlob, shadowBlobs } from "@/lib/scene/shadows";
import { toonMaterial } from "@/lib/scene/toonMaterial";

type Part = "torso" | "leg" | "arm" | "head" | "hair";
type Placement = { position: Vec3; rotation?: Vec3 };

// Local space: +y up, the person faces −z (toward the skyline when facing is 0).
const poses: Record<Pose, Record<Exclude<Part, "hair">, Placement[]>> = {
  stand: {
    leg: [{ position: [-0.09, 0.43, 0] }, { position: [0.09, 0.43, 0] }],
    torso: [{ position: [0, 1.12, 0] }],
    arm: [
      { position: [-0.24, 1.06, 0], rotation: [0, 0, -0.1] },
      { position: [0.24, 1.06, 0], rotation: [0, 0, 0.1] },
    ],
    head: [{ position: [0, 1.56, 0] }],
  },
  sit: {
    leg: [
      { position: [-0.1, 0.12, -0.34], rotation: [Math.PI / 2, 0, 0] },
      { position: [0.1, 0.12, -0.34], rotation: [Math.PI / 2, 0, 0] },
    ],
    torso: [{ position: [0, 0.42, 0.02], rotation: [-0.12, 0, 0] }],
    arm: [
      { position: [-0.24, 0.36, 0.06], rotation: [-0.5, 0, -0.2] },
      { position: [0.24, 0.36, 0.06], rotation: [-0.5, 0, 0.2] },
    ],
    head: [{ position: [0, 0.86, 0.06] }],
  },
  lie: {
    leg: [
      { position: [-0.1, 0.1, -0.62], rotation: [Math.PI / 2, 0, 0] },
      { position: [0.1, 0.1, -0.62], rotation: [Math.PI / 2, 0, 0] },
    ],
    torso: [{ position: [0, 0.17, 0.02], rotation: [Math.PI / 2, 0, 0] }],
    arm: [
      { position: [-0.27, 0.1, 0.05], rotation: [Math.PI / 2, 0, 0] },
      { position: [0.27, 0.1, 0.05], rotation: [Math.PI / 2, 0, 0] },
    ],
    head: [{ position: [0, 0.14, 0.42] }],
  },
};

function addPerson(
  parts: Record<Part, Instance[]>,
  random: Random,
  origin: Vec3,
  pose: Pose,
  facing: number,
  root: THREE.Object3D,
  part: THREE.Object3D,
) {
  root.position.set(...origin);
  root.rotation.set(0, facing, 0);
  root.scale.setScalar(between(random, 0.92, 1.08));
  const top = jitterColor(random, pick(random, sfPalette.clothes), 0.08);
  const bottom = jitterColor(random, pick(random, sfPalette.bottoms), 0.06);
  const skin = pick(random, sfPalette.skin);
  const hair = pick(random, sfPalette.hair);
  const colors: Record<Part, THREE.ColorRepresentation> = { torso: top, arm: top, leg: bottom, head: skin, hair };
  const layout = poses[pose];
  const place = (kind: Part, { position, rotation = [0, 0, 0] }: Placement) => {
    part.position.set(...position);
    part.rotation.set(...rotation);
    root.updateMatrixWorld(true);
    parts[kind].push({ position: [0, 0, 0], matrix: part.matrixWorld.clone(), color: colors[kind] });
  };
  (Object.keys(layout) as (keyof typeof layout)[]).forEach((kind) => layout[kind].forEach((p) => place(kind, p)));
  const head = layout.head[0].position;
  place("hair", {
    position: pose === "lie" ? [head[0], head[1], head[2] + 0.03] : [head[0], head[1] + 0.03, head[2] + 0.02],
  });
}

function randomCrowd(random: Random) {
  const crowd: { px: number; py: number; pose: Pose; facing: number; blanket?: boolean }[] = [];
  for (let i = 0; i < 46; i++) {
    const px = between(random, -250, 2250);
    const py = between(random, 880, 1070);
    const size = 1 + Math.floor(random() * 3);
    const blanket = random() < 0.45;
    for (let k = 0; k < size; k++) {
      crowd.push({
        px: px + k * between(random, 6, 10),
        py: py + between(random, -2, 2),
        pose: random() < 0.15 ? "lie" : random() < 0.12 ? "stand" : "sit",
        facing: between(random, -0.8, 0.8),
        blanket: blanket && k === 0,
      });
    }
  }
  return crowd;
}

export function People() {
  const group = useSceneObject(() => {
    const random = seeded(41);
    const parts: Record<Part, Instance[]> = { torso: [], leg: [], arm: [], head: [], hair: [] };
    const blankets: Instance[] = [];
    const shadows: ShadowBlob[] = [];
    const root = new THREE.Object3D();
    const part = new THREE.Object3D();
    root.add(part);
    const result = new THREE.Group();

    const addBlanket = (position: Vec3, color: THREE.ColorRepresentation, size = 1) => {
      blankets.push({ position, rotation: [0, between(random, -0.35, 0.35), 0], scale: size, color });
      shadows.push({ position, radius: 1.3 * size, stretch: 1.25 });
    };

    for (const spec of groups) {
      if (spec.blanket) addBlanket(lawnPoint(spec.blanket.px, spec.blanket.py), sfPalette.blanket[spec.blanket.color]);
      for (const person of spec.people) {
        const origin = lawnPoint(person.px, person.py);
        const facing = person.facing ?? between(random, -0.25, 0.25);
        addPerson(parts, random, [origin[0], origin[1] + 0.02, origin[2]], person.pose, facing, root, part);
        shadows.push({ position: origin, radius: person.pose === "stand" ? 0.45 : 0.6 });
      }
      if (spec.dog) result.add(buildDog(lawnPoint(...spec.dog)));
    }
    for (const person of randomCrowd(random)) {
      const origin = lawnPoint(person.px, person.py);
      if (person.blanket)
        addBlanket([origin[0] + 0.6, origin[1], origin[2] + 0.3], pick(random, sfPalette.blanket), 0.9);
      addPerson(parts, random, origin, person.pose, person.facing, root, part);
      shadows.push({ position: origin, radius: 0.55 });
    }

    const clothes = toonMaterial({ rim: 0.35, brush: 0.08, brushScale: 4 });
    const geometry: Record<Part, THREE.BufferGeometry> = {
      torso: new THREE.CapsuleGeometry(0.17, 0.36, 4, 10),
      leg: new THREE.CapsuleGeometry(0.075, 0.62, 3, 6),
      arm: new THREE.CapsuleGeometry(0.055, 0.46, 3, 6),
      head: new THREE.SphereGeometry(0.115, 12, 10),
      hair: new THREE.SphereGeometry(0.122, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.55),
    };
    (Object.keys(parts) as Part[]).forEach((kind) => result.add(instanced(geometry[kind], clothes, parts[kind])));
    result.add(
      instanced(
        new THREE.BoxGeometry(2, 0.03, 1.6),
        toonMaterial({ stripes: { color: sfPalette.blanketStripe, count: 3.5 }, rim: 0.15, brush: 0.1, brushScale: 3 }),
        blankets,
      ),
    );
    result.add(shadowBlobs(shadows, 0.3));
    return result;
  });
  return <primitive object={group} />;
}

function buildDog(position: Vec3) {
  const dog = new THREE.Group();
  const coat = toonMaterial({ color: sfPalette.hair[3], rim: 0.4 });
  const add = (geometry: THREE.BufferGeometry, at: Vec3, rotation: Vec3 = [0, 0, 0]) => {
    const mesh = new THREE.Mesh(geometry, coat);
    mesh.position.set(...at);
    mesh.rotation.set(...rotation);
    dog.add(mesh);
  };
  add(new THREE.CapsuleGeometry(0.15, 0.42, 4, 8), [0, 0.42, 0], [0, 0, Math.PI / 2]);
  add(new THREE.SphereGeometry(0.12, 10, 8), [0.36, 0.58, 0]);
  add(new THREE.CapsuleGeometry(0.05, 0.1, 2, 6), [0.47, 0.55, 0], [0, 0, Math.PI / 2]);
  for (const [x, z] of [
    [-0.18, -0.08],
    [-0.18, 0.08],
    [0.18, -0.08],
    [0.18, 0.08],
  ]) {
    add(new THREE.CapsuleGeometry(0.04, 0.24, 2, 5), [x, 0.17, z]);
  }
  add(new THREE.CapsuleGeometry(0.03, 0.22, 2, 5), [-0.38, 0.55, 0], [0, 0, 0.9]);
  dog.position.set(...position);
  dog.rotation.y = 0.5;
  return dog;
}
