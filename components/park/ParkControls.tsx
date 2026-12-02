"use client";

import { site } from "@/content/site";
import { useNavigation } from "@/state/navigation";

/** Upper-right persistent controls: city mode dial and sound toggle (starts muted). */
export function ParkControls() {
  const city = useNavigation((state) => state.city);
  const sound = useNavigation((state) => state.sound);
  const { setCity, toggleSound } = useNavigation.getState();
  const { day, night } = site.parks;
  return (
    <div className="park-controls">
      <div role="radiogroup" aria-label="City" className="mode-dial">
        {(["day", "night"] as const).map((value) => {
          const park = value === "day" ? day : night;
          const checked = city === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={checked}
              aria-label={`${park.city}, ${value}`}
              tabIndex={checked ? 0 : -1}
              onClick={() => setCity(value)}
              onKeyDown={(event) => {
                if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
                event.preventDefault();
                const next = value === "day" ? "night" : "day";
                setCity(next);
                (
                  event.currentTarget.parentElement?.querySelector(`[data-city-option="${next}"]`) as HTMLElement | null
                )?.focus();
              }}
              data-city-option={value}
            >
              {park.short} <span aria-hidden="true">{value === "day" ? "☀" : "☾"}</span>
            </button>
          );
        })}
      </div>
      <button
        type="button"
        className="sound-toggle"
        aria-pressed={sound}
        onClick={toggleSound}
        aria-label={sound ? "Sound on" : "Sound off"}
      >
        <svg
          aria-hidden="true"
          width="18"
          height="16"
          viewBox="0 0 18 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinejoin="round"
        >
          <path d="M2 5.5h3L9 2v12l-4-3.5H2z" />
          {sound ? (
            <path d="M12 5c1.2 1.6 1.2 4.4 0 6M14.5 3c2.2 2.8 2.2 7.2 0 10" strokeLinecap="round" />
          ) : (
            <path d="m12 5.5 5 5m0-5-5 5" strokeLinecap="round" />
          )}
        </svg>
      </button>
    </div>
  );
}
