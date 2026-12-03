import {
  Bloom,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';

interface PostEffectsProps {
  reducedMotion: boolean;
}

/**
 * Cinematic Unseen-caliber post-processing lens stack:
 * - Mipmap Bloom makes iridescent highlights, monolith shaders, and code glow bleed softly
 * - Subtle optical film grain eliminates 8-bit gradient banding in the twilight sky
 * - Soft optical vignette anchors focus on the center stage
 */
export function PostEffects({ reducedMotion }: PostEffectsProps) {
  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={reducedMotion ? 0.35 : 0.62}
        luminanceThreshold={0.72}
        luminanceSmoothing={0.28}
        mipmapBlur
      />
      <Noise
        premultiply
        blendFunction={BlendFunction.SOFT_LIGHT}
        opacity={0.22}
      />
      <Vignette eskil={false} offset={0.2} darkness={0.55} />
    </EffectComposer>
  );
}
