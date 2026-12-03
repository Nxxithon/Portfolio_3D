import { useMemo } from 'react';
import {
  Bloom,
  ChromaticAberration,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';

interface PostEffectsProps {
  reducedMotion: boolean;
}

/**
 * Unseen Studio optical lens stack:
 * - Radial edge ChromaticAberration creates the signature RGB prism fringe near
 *   the side colonnade arches while keeping the center avatar & code panel sharp
 * - Fine monochrome film grain across the alabaster hall
 * - Subtle gallery corner vignette + high-threshold specular bloom
 */
export function PostEffects({ reducedMotion }: PostEffectsProps) {
  const aberrationOffset = useMemo(
    () =>
      reducedMotion
        ? new THREE.Vector2(0, 0)
        : new THREE.Vector2(0.0024, 0.0014),
    [reducedMotion]
  );

  return (
    <EffectComposer multisampling={0}>
      <Bloom
        intensity={0.28}
        luminanceThreshold={0.92}
        luminanceSmoothing={0.22}
        mipmapBlur
      />
      <ChromaticAberration
        offset={aberrationOffset}
        radialModulation
        modulationOffset={0.34}
      />
      <Noise
        premultiply
        blendFunction={BlendFunction.MULTIPLY}
        opacity={0.14}
      />
      <Vignette eskil={false} offset={0.28} darkness={0.24} />
    </EffectComposer>
  );
}
