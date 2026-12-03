import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarExpression } from '../../data/portfolio';
import { createFaceCanvasTexture } from './faceTexture';
import {
  buildVoxelCharacter,
  VOXEL_SIZE,
  type VoxelCell,
} from './voxelBuilder';

interface StylizedAvatarProps {
  expression: AvatarExpression;
  scrollProgress: number;
  onCycleExpression: () => void;
  reducedMotion: boolean;
}

function VoxelPart({
  cells,
  geometry,
  material,
}: {
  cells: VoxelCell[];
  geometry: THREE.BoxGeometry;
  material: THREE.MeshStandardMaterial;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    cells.forEach((cell, i) => {
      dummy.position.set(
        cell.x * VOXEL_SIZE,
        cell.y * VOXEL_SIZE,
        cell.z * VOXEL_SIZE
      );
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(cell.color);
      mesh.setColorAt(i, color);
    });

    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cells]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, cells.length]}
      castShadow
      receiveShadow
    />
  );
}

/**
 * 3D Pixel (Voxel) Character built procedurally from Nxxithon's turnaround sheet.
 * Renders crisp MagicaVoxel-style instanced blocks with a razor-sharp pixel-art
 * dynamic face supporting Neutral, Warm Smile, Amused Smirk, and natural blinking.
 */
export function StylizedAvatar({
  expression,
  scrollProgress,
  onCycleExpression,
  reducedMotion,
}: StylizedAvatarProps) {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);

  const blinkStateRef = useRef({
    nextBlinkAt: 2.4,
    blinking: false,
    blinkProgress: 0,
  });

  const parts = useMemo(() => buildVoxelCharacter(), []);
  const faceController = useMemo(
    () => createFaceCanvasTexture(expression),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Slightly inset cube size creates subtle crisp voxel seam lines under studio light
  const voxelGeometry = useMemo(
    () => new THREE.BoxGeometry(VOXEL_SIZE * 0.96, VOXEL_SIZE * 0.96, VOXEL_SIZE * 0.96),
    []
  );

  const voxelMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.58,
        metalness: 0.08,
      }),
    []
  );

  const faceMaterial = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: faceController.texture,
        transparent: true,
        depthWrite: false,
      }),
    [faceController]
  );

  const lensMaterial = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: '#b8d9f8',
        transparent: true,
        opacity: 0.22,
        roughness: 0.1,
        metalness: 0.1,
      }),
    []
  );

  useEffect(() => {
    faceController.update(expression, 0);
  }, [expression, faceController]);

  useEffect(() => {
    return () => {
      voxelGeometry.dispose();
      voxelMaterial.dispose();
      faceMaterial.dispose();
      lensMaterial.dispose();
      faceController.dispose();
    };
  }, [voxelGeometry, voxelMaterial, faceMaterial, lensMaterial, faceController]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Periodic natural pixel blink
    if (!reducedMotion) {
      const b = blinkStateRef.current;
      if (!b.blinking && t >= b.nextBlinkAt) {
        b.blinking = true;
        b.blinkProgress = 0;
      }
      if (b.blinking) {
        b.blinkProgress += dt * 10;
        const blinkAmt =
          b.blinkProgress < 1
            ? b.blinkProgress
            : Math.max(0, 2 - b.blinkProgress);
        faceController.update(expression, blinkAmt);
        if (b.blinkProgress >= 2) {
          b.blinking = false;
          b.nextBlinkAt = t + 2.6 + Math.random() * 2.5;
          faceController.update(expression, 0);
        }
      }
    }

    // Gentle voxel breathing bob
    if (torsoRef.current && !reducedMotion) {
      torsoRef.current.position.y = Math.sin(t * 2.1) * 0.012;
    }

    // Smooth body turn across scroll chapters
    if (rootRef.current) {
      const targetYaw =
        scrollProgress < 0.25
          ? -0.24 + scrollProgress * 0.45
          : scrollProgress < 0.6
          ? -0.12 + (scrollProgress - 0.25) * 0.6
          : 0.25 - (scrollProgress - 0.6) * 0.65;
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetYaw,
        dt * 3.8
      );
    }

    // Pointer-tracking voxel head gaze
    if (headRef.current) {
      const targetYaw = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(state.pointer.x * 0.42, -0.45, 0.45);
      const targetPitch = reducedMotion
        ? 0
        : THREE.MathUtils.clamp(-state.pointer.y * 0.22, -0.22, 0.22);
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetYaw,
        dt * 5.5
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetPitch,
        dt * 5.5
      );
    }

    // Subtle arm idle swing
    if (rightArmRef.current && !reducedMotion) {
      rightArmRef.current.rotation.x = Math.sin(t * 1.6) * 0.05;
      rightArmRef.current.rotation.z = -0.05;
    }
    if (leftArmRef.current && !reducedMotion) {
      leftArmRef.current.rotation.x = 0.14 - Math.sin(t * 1.6) * 0.04;
      leftArmRef.current.rotation.z = 0.06;
    }
  });

  return (
    <group
      ref={rootRef}
      position={[0, VOXEL_SIZE * 0.5, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onCycleExpression();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {/* Lower body: loafers + relaxed denim */}
      <VoxelPart
        cells={parts.legs}
        geometry={voxelGeometry}
        material={voxelMaterial}
      />

      {/* Upper body breathing group */}
      <group ref={torsoRef}>
        <VoxelPart
          cells={parts.torso}
          geometry={voxelGeometry}
          material={voxelMaterial}
        />

        {/* Right Arm (-X) */}
        <group
          ref={rightArmRef}
          position={[-4.6 * VOXEL_SIZE, 21.5 * VOXEL_SIZE, 0]}
        >
          <VoxelPart
            cells={parts.rightArm}
            geometry={voxelGeometry}
            material={voxelMaterial}
          />
        </group>

        {/* Left Arm (+X, subtly resting near messenger bag strap) */}
        <group
          ref={leftArmRef}
          position={[4.6 * VOXEL_SIZE, 21.5 * VOXEL_SIZE, 0]}
        >
          <VoxelPart
            cells={parts.leftArm}
            geometry={voxelGeometry}
            material={voxelMaterial}
          />
        </group>

        {/* Head gaze-tracking group */}
        <group ref={headRef} position={[0, 24.5 * VOXEL_SIZE, 0]}>
          <VoxelPart
            cells={parts.head}
            geometry={voxelGeometry}
            material={voxelMaterial}
          />

          {/* Razor-sharp 32x32 pixel-art face overlay on front of voxel head */}
          <mesh
            position={[0, 3.0 * VOXEL_SIZE, 3.51 * VOXEL_SIZE]}
            material={faceMaterial}
          >
            <planeGeometry args={[6.8 * VOXEL_SIZE, 6.2 * VOXEL_SIZE]} />
          </mesh>

          {/* Subtle tinted glass lenses inside the 3D voxel glasses frames */}
          <mesh
            position={[-2 * VOXEL_SIZE, 3 * VOXEL_SIZE, 3.92 * VOXEL_SIZE]}
            material={lensMaterial}
          >
            <planeGeometry args={[1.4 * VOXEL_SIZE, 1.4 * VOXEL_SIZE]} />
          </mesh>
          <mesh
            position={[2 * VOXEL_SIZE, 3 * VOXEL_SIZE, 3.92 * VOXEL_SIZE]}
            material={lensMaterial}
          >
            <planeGeometry args={[1.4 * VOXEL_SIZE, 1.4 * VOXEL_SIZE]} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
