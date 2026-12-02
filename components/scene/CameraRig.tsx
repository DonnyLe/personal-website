import { useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";
import * as THREE from "three";

import { HERO_FOV } from "@/lib/scene/heroFrame";
import { sceneUniforms } from "@/lib/scene/toonMaterial";

const LOOK_AT = new THREE.Vector3(0, 0, -9000);
const PARALLAX = { x: 0.6, y: 0.3 };
// On portrait screens, widen just enough to keep downtown in frame.
const MIN_HALF_WIDTH = Math.tan((6 * Math.PI) / 180);

/** Holds the telephoto hero framing, adds subtle pointer parallax and advances shader time. */
export function CameraRig({ animate }: { animate: boolean }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const aspect = useThree((state) => state.size.width / state.size.height);
  const pointer = useRef({ x: 0, y: 0 });
  const offset = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const halfHeight = Math.max(Math.tan((HERO_FOV / 2) * (Math.PI / 180)), MIN_HALF_WIDTH / aspect);
    camera.fov = (2 * Math.atan(halfHeight) * 180) / Math.PI;
    camera.updateProjectionMatrix();
  }, [camera, aspect]);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.1);
    if (animate) {
      sceneUniforms.uTime.value += step;
      offset.current.x += (pointer.current.x - offset.current.x) * Math.min(1, step * 2.5);
      offset.current.y += (pointer.current.y - offset.current.y) * Math.min(1, step * 2.5);
    }
    camera.position.set(offset.current.x * PARALLAX.x, -offset.current.y * PARALLAX.y, 0);
    camera.lookAt(LOOK_AT);
  });

  return null;
}
