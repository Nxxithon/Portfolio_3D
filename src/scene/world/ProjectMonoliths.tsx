import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectItem } from '../../data/portfolio';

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
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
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

  void main() {
    vec2 uv = vUv;
    float t = uTime * (0.4 + uHover * 0.45);
    float pattern = 0.0;

    if (uVariant < 0.5) {
      // Variant 0: Smooth fluid interference waves
      float n = noise(uv * 3.8 + vec2(t * 0.4, -t * 0.25));
      pattern = smoothstep(0.25, 0.85, sin((uv.y * 8.0 + n * 4.0) - t) * 0.5 + 0.5);
    } else if (uVariant < 1.5) {
      // Variant 1: Architectural spatial grid & radial pulse
      vec2 grid = abs(fract(uv * 8.0 - 0.5) - 0.5) / 0.06;
      float lines = 1.0 - min(min(grid.x, grid.y), 1.0);
      float ring = smoothstep(0.18, 0.0, abs(length(uv - 0.5) - (0.22 + 0.06 * sin(t))));
      pattern = clamp(lines * 0.35 + ring * 0.85, 0.0, 1.0);
    } else if (uVariant < 2.5) {
      // Variant 2: Telemetry topographic contours
      float n = noise(uv * 4.5 + t * 0.2);
      float contour = abs(fract(n * 6.0) - 0.5);
      pattern = smoothstep(0.12, 0.02, contour);
    } else {
      // Variant 3: Sculptural diagonal light bands
      float band = sin((uv.x * 5.0 + uv.y * 3.5) - t * 1.1) * 0.5 + 0.5;
      pattern = pow(band, 2.2);
    }

    vec3 base = mix(vec3(0.055, 0.072, 0.11), uSecondary, 0.72);
    vec3 col = mix(base, uAccent, pattern * (0.62 + uHover * 0.32));

    // Crisp inner vignette & hover sheen
    float edge = smoothstep(0.0, 0.08, uv.x) * smoothstep(1.0, 0.92, uv.x)
               * smoothstep(0.0, 0.08, uv.y) * smoothstep(1.0, 0.92, uv.y);
    col *= 0.82 + 0.18 * edge;
    col += uAccent * uHover * 0.12;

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

    if (shaderRef.current) {
      shaderRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
      shaderRef.current.uniforms.uHover.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uHover.value,
        emphasized,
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
      const targetScale = emphasized ? 1.05 : 1.0;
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
      {/* Sleek dark obsidian monolith slab */}
      <mesh position={[0, 0, -0.04]} castShadow>
        <boxGeometry args={[1.18, 1.56, 0.07]} />
        <meshStandardMaterial
          color="#101521"
          roughness={0.35}
          metalness={0.55}
        />
      </mesh>

      {/* Subtle accent rim frame */}
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[1.14, 1.52]} />
        <meshBasicMaterial
          color={isHovered || isActive ? project.accentColor : '#2a3c52'}
          transparent
          opacity={isHovered || isActive ? 0.75 : 0.35}
        />
      </mesh>

      {/* Procedural GLSL artwork screen */}
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[1.08, 1.46]} />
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
