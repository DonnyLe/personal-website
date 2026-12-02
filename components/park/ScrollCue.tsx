export function ScrollCue() {
  return (
    <div className="scroll-cue" aria-hidden="true">
      <svg
        className="shutter-icon"
        width="22"
        height="22"
        viewBox="-12 -12 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.2"
      >
        <circle r="10.5" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i} d="M0 -10.5 L4.2 -2.4" transform={`rotate(${i * 60})`} />
        ))}
        <circle className="shutter-core" r="3.2" />
      </svg>
      <span>scroll</span>
    </div>
  );
}
