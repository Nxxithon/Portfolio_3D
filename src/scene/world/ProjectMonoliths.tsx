import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectItem } from '../../data/portfolio';
import { getScrollVelocity } from '../motionStore';

/**
 * Curved gallery arc coordinates for the 4 interactive 3D project monoliths.
 */
export const MONOLITH_POSITIONS: ReadonlyArray<[number, number, number]> = [
  [-2.65, 1.38, -2.15],
  [-0.95, 1.52, -3.1],
  [0.95, 1.52, -3.1],
  [2.65, 1.38, -2.15],
];

const MONOLITH_ROTATIONS: ReadonlyArray<[number, number, number]> = [
  [0, 0.42, 0],
  [0, 0.14, 0],
  [0, -0.14, 0],
  [0, -0.42, 0],
];

const CARD_VERTEX = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Unseen-style subtle liquid cloth bend driven by scroll momentum
    float wave = sin(uv.y * 3.14159) * uVelocity * 0.14;
    pos.z += wave + sin(uv.x * 3.14159) * uHover * 0.035;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uVariant;
  uniform vec3 uAccent;
  uniform vec3 uSecondary;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  float evalPattern(vec2 uv, float t) {
    if (uVariant < 0.5) {
      float n = noise(uv * 3.8 + vec2(t * 0.4, -t * 0.25));
      return smoothstep(0.22, 0.86, sin((uv.y * 8.0 + n * 4.5) - t) * 0.5 + 0.5);
    } else if (uVariant < 1.5) {
      vec2 grid = abs(fract(uv * 8.0 - 0.5) - 0.5) / 0.055;
      float lines = 1.0 - min(min(grid.x, grid.y), 1.0);
      float ring = smoothstep(0.18, 0.0, abs(length(uv - 0.5) - (0.22 + 0.06 * sin(t))));
      return clamp(lines * 0.35 + ring * 0.9, 0.0, 1.0);
    } else if (uVariant < 2.5) {
      float n = noise(uv * 4.5 + t * 0.22);
      float contour = abs(fract(n * 6.5) - 0.5);
      return smoothstep(0.13, 0.018, contour);
    } else {
      float band = sin((uv.x * 5.0 + uv.y * 3.5) - t * 1.1) * 0.5 + 0.5;
      return pow(band, 2.1);
    }
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * (0.42 + uHover * 0.48);

    // Subtle RGB dispersion on hover or fast scroll
    float shift = (uHover * 0.012 + abs(uVelocity) * 0.015);
    float pR = evalPattern(uv + vec2(shift, 0.0), t);
    float pG = evalPattern(uv, t);
    float pB = evalPattern(uv - vec2(shift, 0.0), t);

    vec3 base = mix(vec3(0.05, 0.068, 0.11), uSecondary, 0.72);
    vec3 patVec = vec3(pR, pG, pB);
    vec3 col = mix(base, uAccent * 1.15, patVec * (0.68 + uHover * 0.38));

    float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x)
               * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);
    col *= 0.82 + 0.18 * edge;
    // Slight HDR lift on hover so Bloom catches the monolith face
    col += uAccent * uHover * 0.24;

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface MonolithCardProps {
  project: ProjectItem;
  position: [number, number, number];
  rotation: [number, number, number];
  isActive: boolean;
  isHovered: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

function MonolithCard({
  project,
  position,
  rotation,
  isActive,
  isHovered,
  reducedMotion,
  onHover,
  onSelect,
}: MonolithCardProps) {
  const groupRef = useRef<THREE.Group>(null);
  const shaderRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uHover: { value: 0 },
      uVelocity: { value: 0 },
      uVariant: { value: project.shaderVariant },
      uAccent: { value: new THREE.Color(project.accentColor) },
      uSecondary: { value: new THREE.Color(project.secondaryColor) },
    }),
    [project.accentColor, project.secondaryColor, project.shaderVariant]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const emphasized = isHovered || isActive ? 1 : 0;
    const vel = reducedMotion ? 0 : getScrollVelocity();

    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
      shaderRef.current.uniforms.uHover.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uHover.value,
        emphasized,
        dt * 6
      );
      shaderRef.current.uniforms.uVelocity.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uVelocity.value,
        vel,
        dt * 6
      );
    }

    if (groupRef.current) {
      const floatY = reducedMotion
        ? 0
        : Math.sin(t * 1.15 + project.shaderVariant * 1.4) * 0.055;
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        position[1] + floatY + emphasized * 0.08,
        dt * 5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -vel * 0.09,
        dt * 5
      );
      const targetScale = emphasized ? 1.055 : 1.0;
      groupRef.current.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        dt * 6
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(project.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project.id);
      }}
    >
      {/* Sleek obsidian monolith slab */}
      <mesh position={[0, 0, -0.045]} castShadow>
        <boxGeometry args={[1.2, 1.58, 0.08]} />
        <meshStandardMaterial
          color="#111827"
          roughness={0.26}
          metalness={0.72}
        />
      </mesh>

      {/* Luminous accent rim frame */}
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[1.15, 1.53]} />
        <meshBasicMaterial
          color={isHovered || isActive ? project.accentColor : '#3c5574'}
          transparent
          opacity={isHovered || isActive ? 0.95 : 0.48}
        />
      </mesh>

      {/* Subdivided procedural GLSL artwork screen (supports vertex wave bend) */}
      <mesh position={[0, 0, 0.006]}>
        <planeGeometry args={[1.08, 1.46, 20, 24]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={CARD_VERTEX}
          fragmentShader={CARD_FRAGMENT}
          uniforms={uniforms}
        />
      </mesh>
    </group>
  );
}

interface ProjectMonolithsProps {
  projects: ProjectItem[];
  activeProjectId: string | null;
  hoveredProjectId: string | null;
  onHoverProject: (id: string | null) => void;
  onSelectProject: (id: string) => void;
  reducedMotion: boolean;
}

export function ProjectMonoliths({
  projects,
  activeProjectId,
  hoveredProjectId,
  onHoverProject,
  onSelectProject,
  reducedMotion,
}: ProjectMonolithsProps) {
  return (
    <group>
      {projects.slice(0, MONOLITH_POSITIONS.length).map((project, idx) => (
        <MonolithCard
          key={project.id}
          project={project}
          position={MONOLITH_POSITIONS[idx]}
          rotation={MONOLITH_ROTATIONS[idx]}
          isActive={activeProjectId === project.id}
          isHovered={hoveredProjectId === project.id}
          reducedMotion={reducedMotion}
          onHover={onHoverProject}
          onSelect={onSelectProject}
        />
      ))}
    </group>
  );
}
