import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { type Instance, instanced, jitterColor, palmFrond } from "@/lib/scene/geometry";
import { lawnPoint } from "@/lib/scene/heroFrame";
import { between, pick, seeded } from "@/lib/scene/random";
import { palms, type PalmSpec } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";
import { shadowBlobs } from "@/lib/scene/shadows";
import { toonMaterial } from "@/lib/scene/toonMaterial";

type Crown = { fronds: number; length: [number, number]; pitch: [number, number]; tiers: number };

// Canary Island date palms have big spreading crowns; Mexican fan palms are tall and thin with a
// compact head and a skirt of dead fronds.
const crowns: Record<PalmSpec["kind"], Crown> = {
  canary: { fronds: 40, length: [5, 6.6], pitch: [-0.35, 0.8], tiers: 4 },
  fan: { fronds: 26, length: [1.9, 2.6], pitch: [-0.8, 1.2], tiers: 4 },
};

export function Palms() {
  const group = useSceneObject(() => {
    const random = seeded(17);
    const trunks: Instance[] = [];
    const fronds: Instance[] = [];
    const hearts: Instance[] = [];
    const skirts: Instance[] = [];
    const shadows: Parameters<typeof shadowBlobs>[0] = [];
    const root = new THREE.Object3D();
    const leaf = new THREE.Object3D();
    leaf.rotation.order = "YZX";
    root.add(leaf);

    for (const palm of palms) {
      const base = lawnPoint(palm.px, palm.py);
      const fan = palm.kind === "fan";
      const radius = fan ? between(random, 0.22, 0.28) : between(random, 0.42, 0.55);
      const lean: [number, number, number] = [between(random, -0.05, 0.05), 0, between(random, -0.07, 0.07)];
      trunks.push({ position: base, rotation: lean, scale: [radius, palm.height, radius] });

      root.position.set(...base);
      root.rotation.set(...lean);
      root.translateY(palm.height);
      const crown = crowns[palm.kind];
      const top = root.position.clone();
      hearts.push({ position: [top.x, top.y, top.z], scale: fan ? 0.9 : 1.3, color: pick(random, sfPalette.frond) });
      if (fan)
        skirts.push({ position: [top.x, top.y - 0.6, top.z], rotation: lean, scale: [1, between(random, 2.6, 4), 1] });

      for (let i = 0; i < crown.fronds; i++) {
        const tier = i % crown.tiers;
        const pitch = crown.pitch[0] + ((crown.pitch[1] - crown.pitch[0]) * (tier + random() * 0.8)) / crown.tiers;
        leaf.rotation.set(between(random, -0.4, 0.4), (i / crown.fronds) * Math.PI * 2 + random() * 0.4, pitch);
        const length = between(random, ...crown.length);
        leaf.scale.set(length, length, length * (fan ? 1.4 : 1));
        root.updateMatrixWorld(true);
        fronds.push({
          position: [0, 0, 0],
          matrix: leaf.matrixWorld.clone(),
          color: jitterColor(random, pick(random, sfPalette.frond), 0.12),
        });
      }
      root.rotation.set(0, 0, 0);
      shadows.push({ position: base, radius: fan ? 2.2 : 4.2, stretch: 1.3, angle: 0.4 });
    }

    const result = new THREE.Group();
    const trunkGeometry = new THREE.CylinderGeometry(0.75, 1, 1, 10, 8).translate(0, 0.5, 0);
    result.add(
      instanced(
        trunkGeometry,
        toonMaterial({ color: sfPalette.palmTrunk, brush: 0.4, brushScale: 3, rim: 0.3 }),
        trunks,
      ),
    );
    result.add(
      instanced(
        palmFrond(),
        toonMaterial({ side: THREE.DoubleSide, wind: 0.05, windMode: "radial", rim: 0.45, brush: 0.12, brushScale: 2 }),
        fronds,
      ),
    );
    result.add(instanced(new THREE.IcosahedronGeometry(1, 1), toonMaterial({ rim: 0.3 }), hearts));
    result.add(
      instanced(
        new THREE.CylinderGeometry(0.75, 1.1, 1, 9, 3, true).translate(0, -0.5, 0),
        toonMaterial({ color: sfPalette.deadFrond, brush: 0.35, brushScale: 4, side: THREE.DoubleSide }),
        skirts,
      ),
    );
    result.add(shadowBlobs(shadows));
    return result;
  });
  return <primitive object={group} />;
}
