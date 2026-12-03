import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getScrollVelocity } from '../motionStore';

interface BackgroundSculpturesProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

const IRIDESCENT_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uDisplace;
  uniform float uFreq;
  uniform float uVelocity;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying float vDisplacement;

  // Compact 3D gradient-like value noise
  float hash3(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x),
        mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
        mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  float field(vec3 p) {
    float t = uTime * 0.38;
    float n1 = noise3(p * uFreq + vec3(t, -t * 0.7, t * 0.45));
    float n2 = noise3(p * (uFreq * 2.1) - vec3(t * 0.5, t * 0.8, -t * 0.3));
    return (n1 * 0.68 + n2 * 0.32 - 0.5) * 2.0;
  }

  void main() {
    float amp = uDisplace * (1.0 + abs(uVelocity) * 0.85);
    float d = field(position);
    vec3 displaced = position + normal * (d * amp);

    // Finite-difference normal perturbation for liquid specular highlights
    float eps = 0.04;
    vec3 tangent = normalize(cross(normal, vec3(0.0, 1.0, 0.001)));
    vec3 bitangent = normalize(cross(normal, tangent));
    vec3 p1 = (position + tangent * eps) + normal * (field(position + tangent * eps) * amp);
    vec3 p2 = (position + bitangent * eps) + normal * (field(position + bitangent * eps) * amp);
    vec3 perturbedNormal = normalize(cross(p2 - displaced, p1 - displaced));

    vec4 worldPos = modelMatrix * vec4(displaced, 1.0);
    vWorldPos = worldPos.xyz;
    vNormalW = normalize(mat3(modelMatrix) * mix(normal, perturbedNormal, 0.75));
    vDisplacement = d;

    gl_Position = projectionMatrix * viewMatrix * worldPos;
  }
`;

const IRIDESCENT_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uPhase;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  varying float vDisplacement;

  // Cosine thin-film interference spectrum tuned to Nxxithon's twilight palette
  vec3 thinFilm(float t) {
    vec3 a = vec3(0.42, 0.48, 0.62);
    vec3 b = vec3(0.38, 0.36, 0.42);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.08, 0.22, 0.42);
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 2.6);

    // Key & rim studio light directions
    vec3 L1 = normalize(vec3(0.55, 0.75, 0.45));
    vec3 L2 = normalize(vec3(-0.65, 0.35, -0.55));
    float diff1 = max(0.0, dot(N, L1));
    float diff2 = max(0.0, dot(N, L2));

    vec3 H1 = normalize(L1 + V);
    float spec = pow(max(0.0, dot(N, H1)), 42.0);

    float filmCoord = fresnel * 1.15 + vDisplacement * 0.28 + uPhase + uTime * 0.035;
    vec3 irid = thinFilm(filmCoord);

    // Deep obsidian-indigo core melting into pearlescent sky-blue & warm rose-amber rim
    vec3 darkCore = vec3(0.045, 0.065, 0.115);
    vec3 warmRim = vec3(0.88, 0.66, 0.48);
    vec3 skyFill = vec3(0.62, 0.78, 0.94);

    vec3 col = mix(darkCore, irid, fresnel * 0.88 + 0.12);
    col += skyFill * diff1 * 0.22;
    col += warmRim * diff2 * 0.26;
    // HDR specular highlight (>1.0 triggers soft Bloom!)
    col += mix(skyFill, vec3(1.0, 0.95, 0.9), 0.6) * spec * 1.35;
    col += irid * pow(fresnel, 4.0) * 0.75;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface SculptureSpec {
  position: [number, number, number];
  scale: number;
  freq: number;
  displace: number;
  phase: number;
  speed: number;
  kind: 'blob' | 'ribbon';
}

const SCULPTURES: ReadonlyArray<SculptureSpec> = [
  // Hero backdrop sculptural liquid orb (left-deep)
  {
    position: [-3.8, 2.35, -6.2],
    scale: 1.55,
    freq: 1.35,
    displace: 0.26,
    phase: 0.08,
    speed: 0.22,
    kind: 'blob',
  },
  // Sweeping Unseen-style twisted iridescent glass ribbon (upper-center deep)
  {
    position: [0.85, 2.85, -7.8],
    scale: 1.35,
    freq: 1.1,
    displace: 0.12,
    phase: 0.36,
    speed: 0.16,
    kind: 'ribbon',
  },
  // Right-side organic mercury droplet balancing the composition
  {
    position: [4.2, 1.45, -5.6],
    scale: 1.25,
    freq: 1.65,
    displace: 0.24,
    phase: 0.62,
    speed: 0.26,
    kind: 'blob',
  },
  // Lower-left drifting satellite droplet
  {
    position: [-2.4, 0.45, -4.9],
    scale: 0.68,
    freq: 1.9,
    displace: 0.2,
    phase: 0.84,
    speed: 0.34,
    kind: 'blob',
  },
  // Far upper-right ambient sculpture visible in Works & Contact chapters
  {
    position: [3.4, 3.6, -8.8],
    scale: 1.05,
    freq: 1.45,
    displace: 0.22,
    phase: 0.48,
    speed: 0.19,
    kind: 'blob',
  },
];

function IridescentSculpture({
  spec,
  scrollProgress,
  reducedMotion,
}: {
  spec: SculptureSpec;
  scrollProgress: number;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDisplace: { value: spec.displace },
      uFreq: { value: spec.freq },
      uPhase: { value: spec.phase },
      uVelocity: { value: 0 },
    }),
    [spec.displace, spec.freq, spec.phase]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const vel = reducedMotion ? 0 : getScrollVelocity();

    if (matRef.current) {
      matRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
      matRef.current.uniforms.uVelocity.value = THREE.MathUtils.lerp(
        matRef.current.uniforms.uVelocity.value,
        vel,
        dt * 5
      );
    }

    if (meshRef.current) {
      const floatY = reducedMotion
        ? 0
        : Math.sin(t * spec.speed + spec.phase * 6.28) * 0.22;
      const scrollDriftY = (scrollProgress - 0.5) * -0.85;
      const pointerX = reducedMotion ? 0 : state.pointer.x * 0.35;
      const pointerY = reducedMotion ? 0 : state.pointer.y * 0.22;

      meshRef.current.position.x = THREE.MathUtils.lerp(
        meshRef.current.position.x,
        spec.position[0] + pointerX,
        dt * 2.2
      );
      meshRef.current.position.y = THREE.MathUtils.lerp(
        meshRef.current.position.y,
        spec.position[1] + floatY + scrollDriftY + pointerY,
        dt * 2.2
      );

      if (!reducedMotion) {
        meshRef.current.rotation.x += dt * spec.speed * (0.45 + Math.abs(vel));
        meshRef.current.rotation.y += dt * spec.speed * (0.65 + Math.abs(vel));
      }
    }
  });

  return (
    <mesh ref={meshRef} position={spec.position} scale={spec.scale}>
      {spec.kind === 'ribbon' ? (
        <torusKnotGeometry args={[1, 0.24, 160, 28, 2, 3]} />
      ) : (
        <icosahedronGeometry args={[1, 36]} />
      )}
      <shaderMaterial
        ref={matRef}
        vertexShader={IRIDESCENT_VERTEX}
        fragmentShader={IRIDESCENT_FRAGMENT}
        uniforms={uniforms}
      />
    </mesh>
  );
}

/**
 * Unseen Studio-inspired organic liquid-iridescent 3D sculptures floating in
 * deep space with thin-film spectral shaders, pointer parallax, and scroll-velocity morphing.
 */
export function BackgroundSculptures({
  scrollProgress,
  reducedMotion,
}: BackgroundSculpturesProps) {
  return (
    <group>
      {SCULPTURES.map((spec, idx) => (
        <IridescentSculpture
          key={idx}
          spec={spec}
          scrollProgress={scrollProgress}
          reducedMotion={reducedMotion}
        />
      ))}
    </group>
  );
}
