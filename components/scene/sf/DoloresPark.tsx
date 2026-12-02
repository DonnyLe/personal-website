import { Hills } from "@/components/scene/sf/Hills";
import { Landmarks } from "@/components/scene/sf/Landmarks";
import { Lawn } from "@/components/scene/sf/Lawn";
import { Muni } from "@/components/scene/sf/Muni";
import { Neighborhood } from "@/components/scene/sf/Neighborhood";
import { Palms } from "@/components/scene/sf/Palms";
import { People } from "@/components/scene/sf/People";
import { Sky } from "@/components/scene/sf/Sky";
import { Skyline } from "@/components/scene/sf/Skyline";
import { Trees } from "@/components/scene/sf/Trees";
import { sfPalette } from "@/lib/scene/sfPalette";

// Toon materials divide by π, so these intensities read as roughly 0.8 sun and 0.45 sky fill.
const SUN = 2.5;
const SKY_FILL = 1.45;

export function DoloresPark({ animate }: { animate: boolean }) {
  const { light, haze } = sfPalette;
  return (
    <>
      <fogExp2 attach="fog" args={[haze, 0.00008]} />
      <hemisphereLight args={[light.sky, light.ground, SKY_FILL]} />
      <directionalLight color={light.sun} intensity={SUN} position={[-0.55, 0.62, 0.56]} />
      <Sky />
      <Hills />
      <Skyline />
      <Neighborhood />
      <Landmarks />
      <Lawn />
      <Trees />
      <Palms />
      <People />
      <Muni animate={animate} />
    </>
  );
}
