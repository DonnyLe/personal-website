import { type DependencyList, useEffect, useMemo } from "react";
import type * as THREE from "three";

/** Builds a three object once and disposes its geometries and materials on unmount. */
export function useSceneObject<T extends THREE.Object3D>(build: () => T, deps: DependencyList = []): T {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const object = useMemo(build, deps);
  useEffect(
    () => () => {
      object.traverse((child) => {
        const mesh = child as THREE.Mesh;
        mesh.geometry?.dispose();
        const materials = Array.isArray(mesh.material) ? mesh.material : mesh.material ? [mesh.material] : [];
        materials.forEach((material) => material.dispose());
      });
    },
    [object],
  );
  return object;
}
