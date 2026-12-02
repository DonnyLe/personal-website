"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useRef } from "react";

import { CameraRig } from "@/components/scene/CameraRig";
import { PostEffects } from "@/components/scene/PostEffects";
import { DoloresPark } from "@/components/scene/sf/DoloresPark";
import { HERO_FOV } from "@/lib/scene/heroFrame";

export type SceneStage = "compiled" | "rendered";

/** Reports when shaders are compiled and the first frames are on screen. Mount it last. */
function ReadyProbe({ onStage }: { onStage: (stage: SceneStage) => void }) {
  const { gl, scene, camera } = useThree();
  const frames = useRef(0);
  const reported = useRef(false);

  useEffect(() => {
    let cancelled = false;
    gl.compileAsync(scene, camera).then(() => {
      if (!cancelled) onStage("compiled");
    });
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onStage]);

  useFrame(() => {
    if (reported.current) return;
    frames.current += 1;
    if (frames.current === 3) {
      reported.current = true;
      onStage("rendered");
    }
  });
  return null;
}

export function ParkCanvas({
  active,
  animate,
  onStage,
}: {
  /** False pauses rendering entirely (the night photo is showing). */
  active: boolean;
  animate: boolean;
  onStage: (stage: SceneStage) => void;
}) {
  return (
    <Canvas
      flat
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ fov: HERO_FOV, near: 2, far: 60000, position: [0, 0, 0] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}
      aria-hidden
    >
      <CameraRig animate={animate} />
      <DoloresPark animate={animate} />
      <PostEffects />
      <ReadyProbe onStage={onStage} />
    </Canvas>
  );
}
