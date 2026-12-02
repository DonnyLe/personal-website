import { Bloom, BrightnessContrast, EffectComposer, HueSaturation, Vignette } from "@react-three/postprocessing";

/** The final grade: a soft glow on sunlit glass and bright sky, a little extra richness, and a gentle vignette. */
export function PostEffects() {
  return (
    <EffectComposer multisampling={4}>
      <Bloom mipmapBlur intensity={0.45} luminanceThreshold={0.84} luminanceSmoothing={0.12} radius={0.7} />
      <HueSaturation saturation={0.08} />
      <BrightnessContrast contrast={0.06} />
      <Vignette offset={0.32} darkness={0.38} />
    </EffectComposer>
  );
}
