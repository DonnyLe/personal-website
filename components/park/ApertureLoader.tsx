"use client";

import { useEffect, useRef, useState } from "react";

import { ExperienceLink } from "@/components/park/ExperienceLink";

const BLADES = 8;
const CLOSED = 2;
const LOADING_OPEN = 34;
const FULLY_OPEN = 150;
const OPEN_DURATION = 750;
const STOPS = [
  "22",
  "20",
  "18",
  "16",
  "14",
  "13",
  "11",
  "10",
  "9",
  "8",
  "7.1",
  "6.3",
  "5.6",
  "5",
  "4.5",
  "4",
  "3.5",
  "3.2",
  "2.8",
];

/** Each blade's straight edge forms one side of the opening; it extends far past it so blades overlap. */
function bladePaths(radius: number, twist: number) {
  const vertices = Array.from({ length: BLADES }, (_, i) => {
    const angle = twist + (i / BLADES) * Math.PI * 2;
    return [radius * Math.cos(angle), radius * Math.sin(angle)] as const;
  });
  return vertices.map(([x, y], i) => {
    const [nx, ny] = vertices[(i + 1) % BLADES];
    const length = Math.hypot(nx - x, ny - y) || 1;
    const [ex, ey] = [(nx - x) / length, (ny - y) / length];
    const [ox, oy] = [ey, -ex];
    const far = 420;
    const points = [
      [x, y],
      [x + ex * far, y + ey * far],
      [x + ex * far + ox * far, y + ey * far + oy * far],
      [x - ex * 40 + ox * far, y - ey * 40 + oy * far],
    ];
    return "M" + points.map(([px, py]) => `${px.toFixed(2)} ${py.toFixed(2)}`).join("L") + "Z";
  });
}

const fStop = (progress: number) => STOPS[Math.round(Math.min(1, Math.max(0, progress)) * (STOPS.length - 1))];

/**
 * A photographic iris over the hero. While loading it opens a little with real progress (f/22 → f/2.8);
 * when `done` it opens fully and calls `onFinished`.
 */
export function ApertureLoader({
  progress,
  done,
  reducedMotion,
  onFinished,
}: {
  progress: number;
  done: boolean;
  reducedMotion: boolean;
  onFinished: () => void;
}) {
  const [shown, setShown] = useState({ progress: 0, open: 0 });
  const [leaving, setLeaving] = useState(false);
  const target = useRef({ progress, done });
  target.current = { progress, done };
  const finished = useRef(onFinished);
  finished.current = onFinished;

  useEffect(() => {
    if (reducedMotion) return;
    let frame = 0;
    let last = performance.now();
    let openedAt = 0;
    let state = { progress: 0, open: 0 };
    // Time-based, so a throttled or slow tab still opens on schedule.
    const tick = (now: number) => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      const goal = target.current.done ? 1 : target.current.progress;
      const nextProgress = state.progress + (goal - state.progress) * Math.min(1, dt * 6);
      if (target.current.done && !openedAt) openedAt = now;
      const nextOpen = openedAt ? Math.min(1, (now - openedAt) / OPEN_DURATION) : 0;
      state = { progress: nextProgress, open: nextOpen };
      setShown(state);
      if (state.open >= 1) {
        finished.current();
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  // Reduced motion: no iris movement; the whole overlay fades out instead.
  useEffect(() => {
    if (!reducedMotion || !done) return;
    setLeaving(true);
    const timer = setTimeout(() => finished.current(), 350);
    return () => clearTimeout(timer);
  }, [reducedMotion, done]);

  const loading = reducedMotion ? progress : shown.progress;
  const ease = shown.open * shown.open * (3 - 2 * shown.open);
  const radius = CLOSED + loading * (LOADING_OPEN - CLOSED) + ease * (FULLY_OPEN - LOADING_OPEN);
  const twist = -0.35 + loading * 0.25 + ease * 0.45;
  const readout = done ? "2.8" : fStop(loading);

  return (
    <div className="aperture" data-leaving={leaving || shown.open > 0 || undefined}>
      <svg
        className="aperture-blades"
        viewBox="-100 -100 200 200"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
      >
        {bladePaths(radius, twist).map((d, i) => (
          <path key={i} d={d} className={i % 2 ? "blade blade-alt" : "blade"} />
        ))}
      </svg>
      <div
        className="aperture-readout"
        role="progressbar"
        aria-label="Loading the park"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(loading * 100)}
      >
        <span className="aperture-fstop">f/{readout}</span>
        <span className="aperture-meta">1/250 · ISO 200</span>
      </div>
      <div className="aperture-skip">
        <ExperienceLink variant="loader" />
      </div>
    </div>
  );
}
