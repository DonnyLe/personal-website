import Image from "next/image";

import { ExperienceLink } from "@/components/park/ExperienceLink";
import { ParkControls } from "@/components/park/ParkControls";
import { ParkStage } from "@/components/park/ParkStage";
import { ScrollCue } from "@/components/park/ScrollCue";
import { FrameCounter } from "@/components/ui/FrameCounter";
import { site } from "@/content/site";

export default function ParkPage() {
  const { day, night } = site.parks;
  return (
    <main className="park" id="hero">
      <ExperienceLink variant="skip" />
      <noscript>
        <style>{".aperture{display:none}"}</style>
      </noscript>
      <ParkStage>
        <Image className="scene-day" src={day.image} alt="" fill priority sizes="100vw" />
        <Image className="scene-night" src={night.image} alt="" fill loading="eager" sizes="100vw" />
      </ParkStage>
      <div className="park-header">
        <FrameCounter view="hero" />
      </div>
      <ParkControls />
      <div className="identity">
        <h1>{site.name}</h1>
        <p>{site.tagline}</p>
        <ExperienceLink />
      </div>
      <ScrollCue />
      <footer className="park-caption">
        <svg
          aria-hidden="true"
          width="16"
          height="19"
          viewBox="0 0 16 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <path d="M14 7.5c0 4-6 10.5-6 10.5S2 11.5 2 7.5a6 6 0 1 1 12 0Z" />
          <circle cx="8" cy="7.5" r="2" />
        </svg>
        <span className="day-caption">
          {day.name} <i>/</i> {day.city}, {day.region}
        </span>
        <span className="night-caption">
          {night.name} <i>/</i> {night.city}, {night.region}
        </span>
      </footer>
    </main>
  );
}
