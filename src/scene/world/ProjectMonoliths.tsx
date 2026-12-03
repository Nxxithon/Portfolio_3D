import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ProjectCategory, ProjectItem } from '../../data/portfolio';
import { getScrollVelocity } from '../motionStore';

/**
 * Colonnade gallery coordinates for the 4 interactive 3D project frames.
 */
export const MONOLITH_POSITIONS: ReadonlyArray<[number, number, number]> = [
  [-1.65, 1.85, -3.4],
  [1.65, 1.85, -3.4],
  [-1.65, 1.05, -5.4],
  [1.65, 1.05, -5.4],
];

const MONOLITH_ROTATIONS: ReadonlyArray<[number, number, number]> = [
  [0, 0.14, 0],
  [0, -0.14, 0],
  [0, 0.1, 0],
  [0, -0.1, 0],
];

const CARD_VERTEX = /* glsl */ `
  uniform float uVelocity;
  uniform float uHover;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    // Unseen-style cylindrical scroll bend & subtle hover lift
    float wave = sin(uv.y * 3.14159) * uVelocity * 0.16;
    pos.z += wave + sin(uv.x * 3.14159) * uHover * 0.04;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
  }
`;

const CARD_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uHover;
  uniform float uVelocity;
  uniform float uDim;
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
      // Glowing monolithic cube horizon (inspired by Unseen Hubtown frame)
      vec2 boxUv = abs(uv - vec2(0.5, 0.56));
      float cube = smoothstep(0.2, 0.18, max(boxUv.x * 1.1, boxUv.y * 1.3));
      float water = sin(uv.y * 38.0 - t * 2.5 + noise(uv * 6.0) * 3.0) * 0.5 + 0.5;
      float refl = smoothstep(0.42, 0.05, uv.y) * water * 0.45;
      return clamp(cube * 0.92 + refl, 0.0, 1.0);
    } else if (uVariant < 1.5) {
      vec2 grid = abs(fract(uv * 7.0 - 0.5) - 0.5) / 0.055;
      float lines = 1.0 - min(min(grid.x, grid.y), 1.0);
      float ring = smoothstep(0.2, 0.0, abs(length(uv - 0.5) - (0.24 + 0.05 * sin(t))));
      return clamp(lines * 0.35 + ring * 0.9, 0.0, 1.0);
    } else if (uVariant < 2.5) {
      float n = noise(uv * 4.5 + t * 0.25);
      float contour = abs(fract(n * 6.5) - 0.5);
      return smoothstep(0.14, 0.02, contour);
    } else {
      float band = sin((uv.x * 4.5 + uv.y * 3.2) - t * 1.1) * 0.5 + 0.5;
      return pow(band, 1.9);
    }
  }

  void main() {
    vec2 uv = vUv;
    float t = uTime * (0.42 + uHover * 0.48);

    float shift = (uHover * 0.012 + abs(uVelocity) * 0.016);
    float pR = evalPattern(uv + vec2(shift, 0.0), t);
    float pG = evalPattern(uv, t);
    float pB = evalPattern(uv - vec2(shift, 0.0), t);

    vec3 base = mix(vec3(0.06, 0.08, 0.13), uSecondary, 0.78);
    vec3 patVec = vec3(pR, pG, pB);
    vec3 col = mix(base, uAccent * 1.2, patVec * (0.76 + uHover * 0.28));

    // Fade gently into alabaster mist when filtered out
    col = mix(col, vec3(0.92, 0.92, 0.94), uDim * 0.78);

    gl_FragColor = vec4(col, 1.0 - uDim * 0.65);
  }
`;

interface MonolithCardProps {
  project: ProjectItem;
  position: [number, number, number];
  rotation: [number, number, number];
  isActive: boolean;
  isHovered: boolean;
  isFilteredOut: boolean;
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
  isFilteredOut,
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
      uDim: { value: 0 },
      uVariant: { value: project.shaderVariant },
      uAccent: { value: new THREE.Color(project.accentColor) },
      uSecondary: { value: new THREE.Color(project.secondaryColor) },
    }),
    [project.accentColor, project.secondaryColor, project.shaderVariant]
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const emphasized = !isFilteredOut && (isHovered || isActive) ? 1 : 0;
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
      shaderRef.current.uniforms.uDim.value = THREE.MathUtils.lerp(
        shaderRef.current.uniforms.uDim.value,
        isFilteredOut ? 1 : 0,
        dt * 6
      );
    }

    if (groupRef.current) {
      const floatY = reducedMotion
        ? 0
        : Math.sin(t * 1.05 + project.shaderVariant * 1.4) * 0.04;
      const filterDropY = isFilteredOut ? -0.35 : 0;
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        position[1] + floatY + emphasized * 0.06 + filterDropY,
        dt * 5
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        -vel * 0.09,
        dt * 5
      );
      const targetScale = isFilteredOut ? 0.84 : emphasized ? 1.045 : 1.0;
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
        if (isFilteredOut) return;
        e.stopPropagation();
        onHover(project.id);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = '';
      }}
      onClick={(e) => {
        if (isFilteredOut) return;
        e.stopPropagation();
        onSelect(project.id);
      }}
    >
      {/* Crisp gallery frame backing */}
      <mesh position={[0, 0, -0.025]} castShadow>
        <boxGeometry args={[1.82, 1.12, 0.035]} />
        <meshStandardMaterial
          color="#ffffff"
          roughness={0.5}
          metalness={0.05}
        />
      </mesh>

      {/* Wide 16:10 WebGL showcase plane (Unseen /projects/ proportion) */}
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[1.74, 1.04, 24, 16]} />
        <shaderMaterial
          ref={shaderRef}
          vertexShader={CARD_VERTEX}
          fragmentShader={CARD_FRAGMENT}
          uniforms={uniforms}
          transparent
        />
      </mesh>
    </group>
  );
}

interface ProjectMonolithsProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  activeProjectId: string | null;
  hoveredProjectId: string | null;
  onHoverProject: (id: string | null) => void;
  onSelectProject: (id: string) => void;
  reducedMotion: boolean;
}

export function ProjectMonoliths({
  projects,
  activeCategory,
  activeProjectId,
  hoveredProjectId,
  onHoverProject,
  onSelectProject,
  reducedMotion,
}: ProjectMonolithsProps) {
  return (
    <group>
      {projects.slice(0, MONOLITH_POSITIONS.length).map((project, idx) => {
        const isFilteredOut =
          activeCategory !== 'All' && project.category !== activeCategory;
        return (
          <MonolithCard
            key={project.id}
            project={project}
            position={MONOLITH_POSITIONS[idx]}
            rotation={MONOLITH_ROTATIONS[idx]}
            isActive={activeProjectId === project.id}
            isHovered={hoveredProjectId === project.id}
            isFilteredOut={isFilteredOut}
            reducedMotion={reducedMotion}
            onHover={onHoverProject}
            onSelect={onSelectProject}
          />
        );
      })}
    </group>
  );
}
