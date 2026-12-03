import { useEffect, useMemo, useRef } from 'react';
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

    vec3 zenith = vec3(0.039, 0.051, 0.082);   // deep twilight void
    vec3 mid = vec3(0.067, 0.094, 0.149);      // slate indigo
    vec3 horizon = vec3(0.115, 0.165, 0.245);  // cool denim horizon
    vec3 warmGlow = vec3(0.83, 0.635, 0.463);  // subtle warm sand rim

    vec3 col = mix(horizon, mid, smoothstep(0.32, 0.62, h));
    col = mix(col, zenith, smoothstep(0.58, 0.95, h));

    // Subtle moving atmospheric aurora/halo behind the avatar
    float glowDir = max(0.0, dot(dir, normalize(vec3(-0.35, 0.12, -0.9))));
    float pulse = 0.85 + 0.15 * sin(uTime * 0.45 + uScroll * 3.14);
    col += warmGlow * pow(glowDir, 7.0) * 0.16 * pulse;

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PARTICLE_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform vec2 uPointer;
  uniform float uReduced;
  attribute float aScale;
  attribute float aPhase;
  varying float vAlpha;

  void main() {
    vec3 pos = position;
    float motion = 1.0 - uReduced;
    pos.y += sin(uTime * 0.35 + aPhase) * 0.18 * motion;
    pos.x += cos(uTime * 0.22 + aPhase * 1.3) * 0.14 * motion;
    pos.x += uPointer.x * 0.25 * motion;
    pos.y += uPointer.y * 0.18 * motion;

    vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aScale * (180.0 / max(1.0, -mvPosition.z));
    vAlpha = 0.28 + 0.35 * sin(uTime * 0.8 + aPhase);
  }
`;

const PARTICLE_FRAGMENT = /* glsl */ `
  varying float vAlpha;
  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float soft = smoothstep(0.5, 0.05, d);
    vec3 tint = mix(vec3(0.62, 0.76, 0.89), vec3(0.83, 0.64, 0.46), soft * 0.35);
    gl_FragColor = vec4(tint, soft * vAlpha);
  }
`;

/**
 * Unseen-inspired atmospheric GLSL sky dome, subtle programmer coordinate floor ring,
 * and pointer-reactive particle field.
 */
export function Atmosphere({ scrollProgress, reducedMotion }: AtmosphereProps) {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const particleMatRef = useRef<THREE.ShaderMaterial>(null);
  const ringRef = useRef<THREE.Group>(null);

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
    }),
    []
  );

  const particleUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPointer: { value: new THREE.Vector2(0, 0) },
      uReduced: { value: 0 },
    }),
    []
  );

  const particleGeometry = useMemo(() => {
    const count = 240;
    const positions = new Float32Array(count * 3);
    const scales = new Float32Array(count);
    const phases = new Float32Array(count);

    for (let i = 0; i < count; i++) {
      const radius = 1.6 + Math.random() * 9.5;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = Math.random() * 5.2 - 0.4;
      positions[i * 3 + 2] = Math.sin(angle) * radius - 1.2;
      scales[i] = 0.45 + Math.random() * 1.15;
      phases[i] = Math.random() * Math.PI * 2;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
    geo.setAttribute('aPhase', new THREE.BufferAttribute(phases, 1));
    return geo;
  }, []);

  useEffect(() => {
    return () => {
      particleGeometry.dispose();
    };
  }, [particleGeometry]);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
      skyMatRef.current.uniforms.uScroll.value = scrollProgress;
    }
    if (particleMatRef.current) {
      particleMatRef.current.uniforms.uTime.value = t;
      particleMatRef.current.uniforms.uReduced.value = reducedMotion ? 1 : 0;
      particleMatRef.current.uniforms.uPointer.value.lerp(
        state.pointer,
        Math.min(delta * 3, 1)
      );
    }
    if (ringRef.current && !reducedMotion) {
      ringRef.current.rotation.z = t * 0.04;
    }
  });

  return (
    <group>
      {/* Atmospheric Twilight Sky Dome */}
      <mesh scale={[-26, 26, 26]}>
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

      {/* Studio Floor Plane & Subtle Programmer Coordinate Rings */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 0]} receiveShadow>
        <circleGeometry args={[14, 64]} />
        <meshStandardMaterial
          color="#0c1018"
          roughness={0.88}
          metalness={0.12}
        />
      </mesh>

      <gridHelper
        args={[16, 28, '#26384d', '#141d2b']}
        position={[0, 0.002, 0]}
      />

      <group ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.005, 0]}>
        <mesh>
          <ringGeometry args={[0.78, 0.795, 64]} />
          <meshBasicMaterial color="#9ec1e3" transparent opacity={0.32} />
        </mesh>
        <mesh>
          <ringGeometry args={[1.42, 1.43, 64]} />
          <meshBasicMaterial color="#d4a276" transparent opacity={0.2} />
        </mesh>
      </group>

      {/* Drifting Ambient Particles */}
      <points geometry={particleGeometry}>
        <shaderMaterial
          ref={particleMatRef}
          vertexShader={PARTICLE_VERTEX}
          fragmentShader={PARTICLE_FRAGMENT}
          uniforms={particleUniforms}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}
