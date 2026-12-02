import { useLayoutEffect } from "react";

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
import { sunDirection } from "@/lib/scene/sfLayout";
import { sfPalette } from "@/lib/scene/sfPalette";
import { sceneUniforms } from "@/lib/scene/toonMaterial";

// Toon materials divide by π, so these intensities read as roughly 0.9 sun and 0.45 sky fill.
const SUN = 2.9;
const SKY_FILL = 1.45;

// Twin Peaks already shades the park and the Mission, while downtown still catches the sun.
const NEAR_SUN = 0.6;
const SUN_REACH: [number, number] = [900, 3200];

export function DoloresPark({ animate }: { animate: boolean }) {
  const { light, haze } = sfPalette;
  useLayoutEffect(() => {
    sceneUniforms.uNearSun.value = NEAR_SUN;
    sceneUniforms.uSunReach.value.set(...SUN_REACH);
  }, []);
  return (
    <>
      <fogExp2 attach="fog" args={[haze, 0.000058]} />
      <hemisphereLight args={[light.sky, light.ground, SKY_FILL]} />
      <directionalLight color={light.sun} intensity={SUN} position={sunDirection} />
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
