import { type ComponentRef, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import {
  MeshPortalMaterial,
  RoundedBox,
} from '@react-three/drei';
import * as THREE from 'three';

type PortalMaterialHandle = ComponentRef<typeof MeshPortalMaterial>;
import type { ProjectCategory, ProjectItem } from '../../data/portfolio';
import { PORTAL_PLACEMENTS } from './portalMath';
import { PortalWorldContent } from './PortalWorlds';

interface PortalMonolithProps {
  project: ProjectItem;
  position: [number, number, number];
  rotationY: number;
  isActive: boolean;
  isHovered: boolean;
  isFilteredOut: boolean;
  reducedMotion: boolean;
  onHover: (id: string | null) => void;
  onSelect: (id: string) => void;
}

function PortalMonolith({
  project,
  position,
  rotationY,
  isActive,
  isHovered,
  isFilteredOut,
  reducedMotion,
  onHover,
  onSelect,
}: PortalMonolithProps) {
  const groupRef = useRef<THREE.Group>(null);
  const portalMatRef = useRef<PortalMaterialHandle>(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Smoothly transition MeshPortalMaterial blend 0 <-> 1 when flying inside
    if (portalMatRef.current) {
      const targetBlend = isActive ? 1 : 0;
      portalMatRef.current.blend = reducedMotion
        ? targetBlend
        : THREE.MathUtils.lerp(portalMatRef.current.blend, targetBlend, dt * 5.5);
    }

    if (groupRef.current) {
      const floatY = reducedMotion
        ? 0
        : Math.sin(t * 1.1 + project.shaderVariant * 1.5) * 0.045;
      const hoverLift = isHovered && !isFilteredOut ? 0.07 : 0;
      const dimDrop = isFilteredOut ? -0.25 : 0;

      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        position[1] + floatY + hoverLift + dimDrop,
        dt * 5
      );

      const s = isFilteredOut ? 0.85 : isHovered ? 1.045 : 1.0;
      groupRef.current.scale.lerp(new THREE.Vector3(s, s, s), dt * 6);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={[0, rotationY, 0]}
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
      {/* Chamfered Obsidian Monolith Outer Frame */}
      <RoundedBox
        args={[1.42, 1.88, 0.07]}
        radius={0.035}
        position={[0, 0, -0.04]}
        castShadow
      >
        <meshStandardMaterial
          color="#101521"
          roughness={0.26}
          metalness={0.78}
        />
      </RoundedBox>

      {/* Luminous Bezel Rim */}
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[1.34, 1.8]} />
        <meshBasicMaterial
          color={isHovered || isActive ? project.accentColor : '#3a5270'}
          transparent
          opacity={isFilteredOut ? 0.15 : isHovered || isActive ? 0.95 : 0.48}
        />
      </mesh>

      {/* Dimensional 3D Portal Window (FBO resolution=512 prevents B3.1 stencil conflict) */}
      <mesh position={[0, 0, 0.002]}>
        <planeGeometry args={[1.28, 1.74]} />
        <MeshPortalMaterial
          ref={portalMatRef}
          resolution={512}
          blur={0.12}
        >
          <PortalWorldContent
            variant={project.shaderVariant}
            isActive={isActive}
            reducedMotion={reducedMotion}
          />
        </MeshPortalMaterial>
      </mesh>
    </group>
  );
}

interface ProjectPortalGalleryProps {
  projects: ProjectItem[];
  activeCategory: ProjectCategory;
  activePortalId: string | null;
  hoveredProjectId: string | null;
  reducedMotion: boolean;
  onHoverProject: (id: string | null) => void;
  onSelectPortal: (id: string) => void;
}

/**
 * Stage 3: Curved upper-studio arc of 4 `MeshPortalMaterial` monoliths.
 * Each frame opens a real 3D perspective window into its own miniature universe.
 */
export function ProjectPortalGallery({
  projects,
  activeCategory,
  activePortalId,
  hoveredProjectId,
  reducedMotion,
  onHoverProject,
  onSelectPortal,
}: ProjectPortalGalleryProps) {
  return (
    <group>
      {projects.slice(0, PORTAL_PLACEMENTS.length).map((project, idx) => {
        const placement = PORTAL_PLACEMENTS[idx];
        const isFilteredOut =
          activeCategory !== 'All' && project.category !== activeCategory;
        return (
          <PortalMonolith
            key={project.id}
            project={project}
            position={placement.position}
            rotationY={placement.rotationY}
            isActive={activePortalId === project.id}
            isHovered={hoveredProjectId === project.id}
            isFilteredOut={isFilteredOut}
            reducedMotion={reducedMotion}
            onHover={onHoverProject}
            onSelect={onSelectPortal}
          />
        );
      })}
    </group>
  );
}
