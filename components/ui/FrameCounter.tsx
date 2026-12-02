import { frames, type View } from "@/lib/views";

export function FrameCounter({ view }: { view: View }) {
  return (
    <span className="frame-counter" aria-label={`Frame ${frames[view]} of 24`}>
      <span className="frame-mark" aria-hidden="true" />
      {frames[view]}
      <span className="frame-total">/24</span>
    </span>
  );
}
