import * as THREE from "three";

import { useSceneObject } from "@/hooks/useSceneObject";
import { type Instance, instanced, jitterColor, leafBlob } from "@/lib/scene/geometry";
import { lawnPoint } from "@/lib/scene/heroFrame";
import { between, seeded } from "@/lib/scene/random";
import { trees } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";
import { shadowBlobs } from "@/lib/scene/shadows";
import { toonMaterial } from "@/lib/scene/toonMaterial";

const VARIANTS = 3;

/** Broadleaf trees as clusters of lumpy foliage blobs, lighter toward the sunlit crown. */
export function Trees() {
  const group = useSceneObject(() => {
    const random = seeded(23);
    const trunks: Instance[] = [];
    const blobs: Instance[][] = Array.from({ length: VARIANTS }, () => []);
    const shadows: Parameters<typeof shadowBlobs>[0] = [];
    const foliage = sfPalette.foliage;

    for (const tree of trees) {
      const [x, y, z] = lawnPoint(tree.px, tree.py);
      const radius = tree.spread / 2;
      trunks.push({ position: [x, y, z], scale: [radius * 0.06, tree.height * 0.55, radius * 0.06] });
      const count = 16 + Math.round(tree.spread / 2);
      for (let i = 0; i < count; i++) {
        const angle = random() * Math.PI * 2;
        const reach = Math.sqrt(random()) * radius * 0.78;
        const height = between(random, 0.45, 0.95);
        const size = radius * between(random, 0.26, 0.42) * (1.1 - height * 0.3);
        const tone = Math.min(foliage.length - 1, Math.floor(height * foliage.length + random() * 1.2));
        blobs[i % VARIANTS].push({
          position: [x + Math.cos(angle) * reach, y + tree.height * height, z + Math.sin(angle) * reach],
          rotation: [0, random() * Math.PI * 2, 0],
          scale: size,
          color: jitterColor(random, foliage[tone], 0.1),
        });
      }
      shadows.push({ position: [x, y, z], radius: radius * 1.1, stretch: 1.25, angle: 0.4 });
    }

    const result = new THREE.Group();
    const trunk = new THREE.CylinderGeometry(0.7, 1, 1, 8).translate(0, 0.5, 0);
    result.add(instanced(trunk, toonMaterial({ color: sfPalette.trunk, brush: 0.3, brushScale: 2 }), trunks));
    const material = toonMaterial({ rim: 0.15, brush: 0.3, brushScale: 0.9, wind: 0.03 });
    blobs.forEach((items, i) => result.add(instanced(leafBlob(100 + i), material, items)));
    result.add(shadowBlobs(shadows, 0.38));
    return result;
  });
  return <primitive object={group} />;
}
