"use client";

import { type ComponentType, type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { ApertureLoader } from "@/components/park/ApertureLoader";
import type { SceneStage } from "@/components/scene/ParkCanvas";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useNavigation } from "@/state/navigation";

type CanvasProps = { active: boolean; animate: boolean; onStage: (stage: SceneStage) => void };

// Weights of each real loading milestone in the iris progress.
const WEIGHTS = { module: 0.35, photo: 0.15, compiled: 0.3, rendered: 0.2 } as const;
type Milestone = keyof typeof WEIGHTS;

/** Past this, the static photo is revealed and the live scene fades in whenever it is ready. */
const REVEAL_DEADLINE = 3000;

// The iris plays once per visit, not every time the visitor comes back from /work.
let introPlayed = false;

/**
 * The hero backdrop: the static photo (children) underneath, the live 3D park fading in over it,
 * and the aperture loader on first visit.
 */
export function ParkStage({ children }: { children: ReactNode }) {
  const city = useNavigation((state) => state.city);
  const reducedMotion = useReducedMotion();
  const [Scene, setScene] = useState<ComponentType<CanvasProps> | null>(null);
  const [milestones, setMilestones] = useState<ReadonlySet<Milestone>>(new Set());
  const [deadlinePassed, setDeadlinePassed] = useState(false);
  const [showLoader, setShowLoader] = useState(!introPlayed);
  const [visible, setVisible] = useState(true);
  const stage = useRef<HTMLDivElement>(null);

  const reach = useCallback((milestone: Milestone) => {
    setMilestones((current) => (current.has(milestone) ? current : new Set(current).add(milestone)));
  }, []);

  useEffect(() => {
    let cancelled = false;
    import("@/components/scene/ParkCanvas").then((module) => {
      if (cancelled) return;
      setScene(() => module.ParkCanvas);
      reach("module");
    });
    const timer = setTimeout(() => setDeadlinePassed(true), REVEAL_DEADLINE);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [reach]);

  useEffect(() => {
    const photo = stage.current?.querySelector<HTMLImageElement>(`img.scene-${city}`);
    if (!photo) return reach("photo");
    photo
      .decode()
      .catch(() => undefined)
      .then(() => reach("photo"));
  }, [city, reach]);

  useEffect(() => {
    const update = () => setVisible(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  const onStage = useCallback((milestone: SceneStage) => reach(milestone), [reach]);

  // Night has no live scene yet (Phase 3), so the photo alone completes the load.
  const needed: Milestone[] = city === "day" ? ["module", "photo", "compiled", "rendered"] : ["module", "photo"];
  const progress =
    needed.reduce((sum, m) => sum + (milestones.has(m) ? WEIGHTS[m] : 0), 0) /
    needed.reduce((sum, m) => sum + WEIGHTS[m], 0);
  const liveReady = city === "day" && milestones.has("rendered");
  const loadDone = progress >= 1 || deadlinePassed;

  return (
    <>
      <div className="scene" ref={stage} aria-hidden="true">
        {children}
        <div className="live-scene" data-ready={liveReady || undefined}>
          {Scene && <Scene active={city === "day" && visible} animate={!reducedMotion} onStage={onStage} />}
        </div>
      </div>
      {showLoader && (
        <ApertureLoader
          progress={progress}
          done={loadDone}
          reducedMotion={reducedMotion}
          onFinished={() => {
            introPlayed = true;
            setShowLoader(false);
          }}
        />
      )}
    </>
  );
}
