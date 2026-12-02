// The view graph. Pure data, safe to import from server components.

export const PARK_VIEWS = [
  "hero",
  "blanket",
  "notebook",
  "photos",
  "passport",
  "book",
  "film",
  "tennis",
  "cube",
  "music",
  "contact",
] as const;

export type ParkView = (typeof PARK_VIEWS)[number];
export type View = ParkView | "work";
export type City = "day" | "night";

/** Stable frame numbers shown in the upper-left counter. */
export const frames: Record<View, string> = {
  hero: "01",
  blanket: "02",
  notebook: "03",
  photos: "04",
  passport: "05",
  book: "06",
  film: "07",
  tennis: "08",
  cube: "09",
  music: "10",
  contact: "11",
  work: "12",
};

/**
 * Views that exist so far. A URL naming an unbuilt view resolves to its nearest
 * built ancestor. Add views here as each phase lands.
 */
export const BUILT_VIEWS: ReadonlySet<ParkView> = new Set<ParkView>(["hero"]);

/** Where Back goes when there is no in-tab history to return to (direct links). */
export function fallbackOf(view: View): ParkView | null {
  if (view === "hero") return null;
  if (view === "blanket" || view === "work") return "hero";
  return "blanket";
}

export function isParkView(value: string): value is ParkView {
  return (PARK_VIEWS as readonly string[]).includes(value);
}

export function resolveBuilt(view: ParkView): ParkView {
  let current: ParkView = view;
  while (!BUILT_VIEWS.has(current)) current = fallbackOf(current) ?? "hero";
  return current;
}
