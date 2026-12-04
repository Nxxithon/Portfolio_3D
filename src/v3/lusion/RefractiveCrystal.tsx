import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { MeshTransmissionMaterial } from '@react-three/drei';
import * as THREE from 'three';
import { getScrollVelocity } from '../../scene/motionStore';
import type { StudioLightingTheme } from '../desk/deskState';

interface RefractiveCrystalProps {
  scrollProgress: number;
  lightingTheme: StudioLightingTheme;
  reducedMotion: boolean;
}

/**
 * Stage 2: Igloo Inc. / Lusion-inspired Refractive Crystal Gyroscope.
 * Uses a single resolution-capped (512px, 6-sample) MeshTransmissionMaterial
 * so it physically bends background particles and studio light at 60fps.
 */
export function RefractiveCrystal({
  scrollProgress,
  lightingTheme,
  reducedMotion,
}: RefractiveCrystalProps) {
  const groupRef = useRef<THREE.Group>(null);
  const crystalRef = useRef<THREE.Mesh>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const vel = reducedMotion ? 0 : getScrollVelocity();

    if (groupRef.current) {
      const floatY = reducedMotion ? 0 : Math.sin(t * 0.85) * 0.08;
      groupRef.current.position.y =
        2.15 + scrollProgress * 0.45 + floatY;
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        reducedMotion ? 0 : state.pointer.x * 0.25,
        dt * 3
      );
    }

    if (!reducedMotion) {
      const spinBoost = 1 + Math.abs(vel) * 2.5;
      if (crystalRef.current) {
        crystalRef.current.rotation.x += dt * 0.22 * spinBoost;
        crystalRef.current.rotation.y += dt * 0.34 * spinBoost;
      }
      if (outerRingRef.current) {
        outerRingRef.current.rotation.z += dt * 0.28 * spinBoost;
        outerRingRef.current.rotation.x = 0.65 + Math.sin(t * 0.5) * 0.2;
      }
      if (innerRingRef.current) {
        innerRingRef.current.rotation.y -= dt * 0.42 * spinBoost;
        innerRingRef.current.rotation.z = -0.45 + Math.cos(t * 0.6) * 0.2;
      }
    }
  });

  const tint = lightingTheme === 'warmSunset' ? '#f7dcc4' : '#d6e8fc';

  return (
    <group ref={groupRef} position={[0, 2.15, -2.35]}>
      {/* Igloo-Style Faceted Refractive Crystal Polyhedron */}
      <mesh ref={crystalRef} scale={0.62}>
        <icosahedronGeometry args={[1, 1]} />
        <MeshTransmissionMaterial
          samples={6}
          resolution={512}
          transmission={1}
          thickness={1.25}
          roughness={0.11}
          ior={1.44}
          chromaticAberration={0.07}
          anisotropicBlur={0.14}
          color={tint}
        />
      </mesh>

      {/* Luminous Inner Shader Seed Core visible refracted inside the crystal */}
      <mesh scale={0.18}>
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial
          color={lightingTheme === 'warmSunset' ? '#ffb980' : '#9ec1e3'}
        />
      </mesh>

      {/* Counter-Rotating Brushed Titanium & Sky-Blue Gyroscopic Rings */}
      <mesh ref={outerRingRef}>
        <torusGeometry args={[0.96, 0.011, 16, 96]} />
        <meshStandardMaterial
          color="#9ec1e3"
          emissive="#9ec1e3"
          emissiveIntensity={0.45}
          roughness={0.25}
          metalness={0.85}
        />
      </mesh>

      <mesh ref={innerRingRef}>
        <torusGeometry args={[0.78, 0.009, 14, 80]} />
        <meshStandardMaterial
          color="#d4a276"
          emissive="#d4a276"
          emissiveIntensity={0.4}
          roughness={0.25}
          metalness={0.85}
        />
      </mesh>
    </group>
  );
}
