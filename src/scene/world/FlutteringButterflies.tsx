import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createButterflySeeds,
  evaluateButterflyFlight,
} from './butterflyMath';

interface FlutteringButterfliesProps {
  reducedMotion: boolean;
}

const BUTTERFLY_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uReduced;
  attribute float aPhase;
  attribute float aFlapSpeed;
  varying vec2 vWingUv;
  varying float vShade;

  void main() {
    vec3 pos = position;
    // Wing-flap hinge around the body centerline (x = 0)
    float flap = sin(uTime * aFlapSpeed + aPhase) * (1.0 - uReduced * 0.85);
    float wingSpan = abs(pos.x);
    pos.y += wingSpan * flap * 0.78;
    pos.x *= 1.0 - abs(flap) * 0.24;

    vWingUv = uv;
    vShade = 0.82 + 0.18 * flap;

    vec4 mvPosition = modelViewMatrix * instanceMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
  }
`;

const BUTTERFLY_FRAGMENT = /* glsl */ `
  varying vec2 vWingUv;
  varying float vShade;

  void main() {
    // Sculpted butterfly silhouette mask from wing UV
    vec2 centered = vec2(abs(vWingUv.x - 0.5) * 2.0, vWingUv.y);
    float upperWing = 1.0 - length((centered - vec2(0.45, 0.66)) * vec2(1.15, 1.55));
    float lowerWing = 1.0 - length((centered - vec2(0.32, 0.28)) * vec2(1.55, 1.85));
    float mask = smoothstep(0.18, 0.34, max(upperWing, lowerWing));
    if (mask < 0.05) discard;

    // Translucent cool silver-grey & warm ivory butterfly wings (like unseen.co/projects/)
    vec3 inner = vec3(0.76, 0.75, 0.78);
    vec3 outer = vec3(0.58, 0.58, 0.62);
    vec3 col = mix(inner, outer, centered.x * 0.75) * vShade;

    gl_FragColor = vec4(col, mask * 0.58);
  }
`;

/**
 * 38 translucent 3D fluttering butterflies drifting upward through the
 * alabaster colonnade hall with individualized wing-beat phases and banking angles.
 */
export function FlutteringButterflies({
  reducedMotion,
}: FlutteringButterfliesProps) {
  const count = 38;
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const seeds = useMemo(() => createButterflySeeds(count), []);

  const geometry = useMemo(() => {
    // Subdivided along X so x = 0 acts as a clean center body hinge
    const geo = new THREE.PlaneGeometry(2.2, 1.8, 4, 2);
    geo.rotateX(-Math.PI / 2);

    const phases = new Float32Array(count);
    const speeds = new Float32Array(count);
    seeds.forEach((s, i) => {
      phases[i] = s.phase;
      speeds[i] = s.flapSpeed;
    });
    geo.setAttribute('aPhase', new THREE.InstancedBufferAttribute(phases, 1));
    geo.setAttribute('aFlapSpeed', new THREE.InstancedBufferAttribute(speeds, 1));
    return geo;
  }, [seeds]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uReduced: { value: 0 },
    }),
    []
  );

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    seeds.forEach((s, i) => {
      const tr = evaluateButterflyFlight(s, 0);
      dummy.position.set(tr.x, tr.y, tr.z);
      dummy.rotation.set(tr.rotX, tr.rotY, tr.rotZ);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy, seeds]);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (matRef.current) {
      matRef.current.uniforms.uTime.value = t;
      matRef.current.uniforms.uReduced.value = reducedMotion ? 1 : 0;
    }

    if (reducedMotion || !meshRef.current) return;
    const mesh = meshRef.current;
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const tr = evaluateButterflyFlight(s, t);
      dummy.position.set(tr.x, tr.y, tr.z);
      dummy.rotation.set(tr.rotX, tr.rotY, tr.rotZ);
      dummy.scale.setScalar(s.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[geometry, undefined, count]}>
      <shaderMaterial
        ref={matRef}
        vertexShader={BUTTERFLY_VERTEX}
        fragmentShader={BUTTERFLY_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  );
}
