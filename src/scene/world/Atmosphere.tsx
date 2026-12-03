import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AtmosphereProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vWorldPosition;

  void main() {
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    // Smooth shift from Unseen's sunlit pastel courtyard (Index) to luminous silver-alabaster gallery hall (/projects/)
    float hallMix = smoothstep(0.05, 0.38, uScroll);

    vec3 indexHorizon = vec3(0.95, 0.90, 0.90); // warm blush mist
    vec3 indexZenith  = vec3(0.84, 0.86, 0.95); // sunlit pastel periwinkle sky
    vec3 hallHorizon  = vec3(0.96, 0.96, 0.97); // bright alabaster haze
    vec3 hallZenith   = vec3(0.89, 0.90, 0.93); // cool silver gallery ceiling

    vec3 horizon = mix(indexHorizon, hallHorizon, hallMix);
    vec3 zenith  = mix(indexZenith, hallZenith, hallMix);

    vec3 col = mix(horizon, zenith, smoothstep(0.42, 0.88, h));

    // Soft warm sunlight shaft glow in the upper-right sky
    float sunGlow = max(0.0, dot(dir, normalize(vec3(0.45, 0.42, -0.78))));
    col += vec3(1.0, 0.96, 0.92) * pow(sunGlow, 5.0) * (0.22 * (1.0 - hallMix * 0.5));

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Luminous Unseen Studio sky dome transitioning smoothly between sunlit pastel
 * plaster haze (Index) and bright silver-alabaster gallery mist (Selected Projects).
 */
export function Atmosphere({ scrollProgress, reducedMotion }: AtmosphereProps) {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
    }),
    []
  );

  useFrame((state) => {
    if (!skyMatRef.current) return;
    skyMatRef.current.uniforms.uTime.value = reducedMotion
      ? 0
      : state.clock.elapsedTime;
    skyMatRef.current.uniforms.uScroll.value = scrollProgress;
  });

  return (
    <mesh scale={[-32, 32, 32]}>
      <sphereGeometry args={[1, 32, 24]} />
      <shaderMaterial
        ref={skyMatRef}
        vertexShader={SKY_VERTEX}
        fragmentShader={SKY_FRAGMENT}
        uniforms={skyUniforms}
        side={THREE.BackSide}
        depthWrite={false}
      />
    </mesh>
  );
}
