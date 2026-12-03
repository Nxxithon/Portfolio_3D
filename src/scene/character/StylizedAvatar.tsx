import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AvatarExpression } from '../../data/portfolio';
import { createFaceCanvasTexture } from './faceTexture';
import {
  assemblyProgressForCell,
  computeAssemblyOffset,
} from './voxelAssembly';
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

const MAX_CHARACTER_VOXEL_Y = 33;
const INTRO_DURATION = 1.65;

function VoxelPart({
  cells,
  baseVoxelY,
  seedOffset,
  geometry,
  material,
  reducedMotion,
}: {
  cells: VoxelCell[];
  baseVoxelY: number;
  seedOffset: number;
  geometry: THREE.BoxGeometry;
  material: THREE.MeshStandardMaterial;
  reducedMotion: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const settledRef = useRef(false);
  const elapsedRef = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const color = new THREE.Color();

    cells.forEach((cell, i) => {
      const startProgress = reducedMotion ? 1 : 0;
      const [ox, oy, oz] = computeAssemblyOffset(startProgress, seedOffset + i);
      dummy.position.set(
        cell.x * VOXEL_SIZE + ox,
        cell.y * VOXEL_SIZE + oy,
        cell.z * VOXEL_SIZE + oz
      );
      dummy.scale.setScalar(reducedMotion ? 1 : 0.25);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(cell.color);
      mesh.setColorAt(i, color);
    });

    settledRef.current = reducedMotion;
    elapsedRef.current = 0;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [cells, dummy, reducedMotion, seedOffset]);

  useFrame((_state, delta) => {
    if (settledRef.current) return;
    const mesh = meshRef.current;
    if (!mesh) return;

    elapsedRef.current += Math.min(delta, 0.05);
    const globalT = Math.min(1, elapsedRef.current / INTRO_DURATION);

    for (let i = 0; i < cells.length; i++) {
      const cell = cells[i];
      const localP = assemblyProgressForCell(
        globalT,
        baseVoxelY + cell.y,
        MAX_CHARACTER_VOXEL_Y
      );
      const [ox, oy, oz] = computeAssemblyOffset(localP, seedOffset + i);
      dummy.position.set(
        cell.x * VOXEL_SIZE + ox,
        cell.y * VOXEL_SIZE + oy,
        cell.z * VOXEL_SIZE + oz
      );
      dummy.scale.setScalar(0.25 + 0.75 * localP);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }

    mesh.instanceMatrix.needsUpdate = true;
    if (globalT >= 1) {
      settledRef.current = true;
    }
  });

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
 * Materializes from a floating voxel cloud on load, with glossy studio lighting
 * and a razor-sharp pixel-art dynamic face.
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
  const faceMeshRef = useRef<THREE.Mesh>(null);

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

  const voxelGeometry = useMemo(
    () => new THREE.BoxGeometry(VOXEL_SIZE * 0.96, VOXEL_SIZE * 0.96, VOXEL_SIZE * 0.96),
    []
  );

  const voxelMaterial = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.42,
        metalness: 0.14,
        envMapIntensity: 0.85,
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
        roughness: 0.08,
        metalness: 0.15,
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

    // Fade in pixel face plane neatly as the head voxels finish assembling
    if (faceMeshRef.current) {
      const faceAlpha = reducedMotion
        ? 1
        : THREE.MathUtils.smoothstep(t, 0.85, 1.45);
      faceMaterial.opacity = faceAlpha;
    }

    // Periodic natural pixel blink
    if (!reducedMotion && t > INTRO_DURATION) {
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

    if (torsoRef.current && !reducedMotion) {
      torsoRef.current.position.y = Math.sin(t * 2.1) * 0.012;
    }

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
      <VoxelPart
        cells={parts.legs}
        baseVoxelY={0}
        seedOffset={100}
        geometry={voxelGeometry}
        material={voxelMaterial}
        reducedMotion={reducedMotion}
      />

      <group ref={torsoRef}>
        <VoxelPart
          cells={parts.torso}
          baseVoxelY={0}
          seedOffset={400}
          geometry={voxelGeometry}
          material={voxelMaterial}
          reducedMotion={reducedMotion}
        />

        <group
          ref={rightArmRef}
          position={[-4.6 * VOXEL_SIZE, 21.5 * VOXEL_SIZE, 0]}
        >
          <VoxelPart
            cells={parts.rightArm}
            baseVoxelY={21}
            seedOffset={900}
            geometry={voxelGeometry}
            material={voxelMaterial}
            reducedMotion={reducedMotion}
          />
        </group>

        <group
          ref={leftArmRef}
          position={[4.6 * VOXEL_SIZE, 21.5 * VOXEL_SIZE, 0]}
        >
          <VoxelPart
            cells={parts.leftArm}
            baseVoxelY={21}
            seedOffset={1100}
            geometry={voxelGeometry}
            material={voxelMaterial}
            reducedMotion={reducedMotion}
          />
        </group>

        <group ref={headRef} position={[0, 24.5 * VOXEL_SIZE, 0]}>
          <VoxelPart
            cells={parts.head}
            baseVoxelY={24}
            seedOffset={1400}
            geometry={voxelGeometry}
            material={voxelMaterial}
            reducedMotion={reducedMotion}
          />

          <mesh
            ref={faceMeshRef}
            position={[0, 3.0 * VOXEL_SIZE, 3.51 * VOXEL_SIZE]}
            material={faceMaterial}
          >
            <planeGeometry args={[6.8 * VOXEL_SIZE, 6.2 * VOXEL_SIZE]} />
          </mesh>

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
