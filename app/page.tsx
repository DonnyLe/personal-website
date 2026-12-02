import { site } from "@/content/site";
import { ParkLink } from "@/components/ParkLink";
import { FrameCounter } from "@/components/FrameCounter";
import { ParkControls } from "@/components/ParkControls";

// Phase 1: a static photographic hero. It becomes the loading fallback once the 3D scene lands.
export default function ParkPage() {
  const { day, night } = site.parks;
  return <main className="park" id="hero">
    <ParkLink skip />
    <div className="scene" aria-hidden="true">
      <img className="scene-day" src={day.image} alt="" fetchPriority="high" />
      <img className="scene-night" src={night.image} alt="" />
    </div>
    <div className="park-header"><FrameCounter view="hero" /></div>
    <ParkControls />
    <div className="identity">
      <h1>{site.name}</h1>
      <p>{site.tagline}</p>
      <ParkLink />
    </div>
    <footer className="park-caption">
      <svg aria-hidden="true" width="16" height="19" viewBox="0 0 16 20" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M14 7.5c0 4-6 10.5-6 10.5S2 11.5 2 7.5a6 6 0 1 1 12 0Z"/><circle cx="8" cy="7.5" r="2"/></svg>
      <span className="day-caption">{day.name} <i>/</i> {day.city}, {day.region}</span>
      <span className="night-caption">{night.name} <i>/</i> {night.city}, {night.region}</span>
    </footer>
  </main>;
}
