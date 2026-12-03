import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface VoxelDioramaProps {
  reducedMotion: boolean;
}

interface DioramaBlock {
  pos: [number, number, number];
  scale: [number, number, number];
  color: string;
}

/**
 * Floating dark-slate stepped voxel studio platform & programmer desk accents
 * grounding Nxxithon's 3D pixel character inside the atmospheric world.
 */
export function VoxelDiorama({ reducedMotion }: VoxelDioramaProps) {
  const blocksRef = useRef<THREE.InstancedMesh>(null);
  const floatPropsRef = useRef<THREE.Group>(null);

  const blocks = useMemo<DioramaBlock[]>(() => {
    const list: DioramaBlock[] = [];

    // Main top dark-slate voxel deck (top sits cleanly at y = 0)
    const tile = 0.24;
    for (let gx = -4; gx <= 4; gx++) {
      for (let gz = -4; gz <= 4; gz++) {
        const dist = Math.hypot(gx, gz);
        if (dist > 4.2) continue;
        const checker = (gx + gz) % 2 === 0;
        list.push({
          pos: [gx * tile, -0.06, gz * tile],
          scale: [tile * 0.96, 0.12, tile * 0.96],
          color: checker ? '#151c29' : '#1b2434',
        });
      }
    }

    // Stepped lower floating island underside
    for (let gx = -3; gx <= 3; gx++) {
      for (let gz = -3; gz <= 3; gz++) {
        const dist = Math.hypot(gx, gz);
        if (dist > 3.1) continue;
        list.push({
          pos: [gx * tile, -0.2, gz * tile],
          scale: [tile * 0.95, 0.15, tile * 0.95],
          color: '#101622',
        });
      }
    }
    for (let gx = -2; gx <= 2; gx++) {
      for (let gz = -2; gz <= 2; gz++) {
        if (Math.hypot(gx, gz) > 1.8) continue;
        list.push({
          pos: [gx * tile, -0.34, gz * tile],
          scale: [tile * 0.95, 0.14, tile * 0.95],
          color: '#0c101a',
        });
      }
    }

    // Subtle voxel programmer mini-plinth & terminal monitor on back-left
    list.push(
      { pos: [-0.82, 0.14, -0.62], scale: [0.34, 0.28, 0.26], color: '#1b2434' },
      { pos: [-0.82, 0.34, -0.64], scale: [0.08, 0.12, 0.08], color: '#263247' },
      { pos: [-0.82, 0.48, -0.64], scale: [0.42, 0.26, 0.06], color: '#141923' }
    );

    return list;
  }, []);

  const boxGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const mat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        roughness: 0.65,
        metalness: 0.22,
      }),
    []
  );

  useLayoutEffect(() => {
    const mesh = blocksRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    blocks.forEach((b, i) => {
      dummy.position.set(b.pos[0], b.pos[1], b.pos[2]);
      dummy.scale.set(b.scale[0], b.scale[1], b.scale[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      color.set(b.color);
      mesh.setColorAt(i, color);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [blocks]);

  useEffect(() => {
    return () => {
      boxGeo.dispose();
      mat.dispose();
    };
  }, [boxGeo, mat]);

  useFrame((state) => {
    if (!floatPropsRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    floatPropsRef.current.position.y = Math.sin(t * 1.4) * 0.045;
  });

  return (
    <group>
      {/* Stepped floating voxel studio platform */}
      <instancedMesh
        ref={blocksRef}
        args={[boxGeo, mat, blocks.length]}
        receiveShadow
        castShadow
      />

      {/* Glowing sky-blue perimeter accent strip */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0]}>
        <ringGeometry args={[0.98, 1.015, 48]} />
        <meshBasicMaterial color="#9ec1e3" transparent opacity={0.55} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]}>
        <ringGeometry args={[0.74, 0.76, 48]} />
        <meshBasicMaterial color="#d4a276" transparent opacity={0.32} />
      </mesh>

      {/* Glowing mini voxel monitor screen face on back-left */}
      <mesh position={[-0.82, 0.48, -0.605]} rotation={[0, 0.32, 0]}>
        <planeGeometry args={[0.36, 0.2]} />
        <meshBasicMaterial color="#9ec1e3" transparent opacity={0.82} />
      </mesh>

      {/* Gently hovering accent voxel cubes on right-rear */}
      <group ref={floatPropsRef}>
        <mesh position={[0.92, 0.52, -0.48]} rotation={[0.4, 0.6, 0]}>
          <boxGeometry args={[0.1, 0.1, 0.1]} />
          <meshStandardMaterial
            color="#9ec1e3"
            emissive="#9ec1e3"
            emissiveIntensity={0.45}
            roughness={0.3}
          />
        </mesh>
        <mesh position={[1.08, 0.72, -0.35]} rotation={[0.2, 0.8, 0.3]}>
          <boxGeometry args={[0.065, 0.065, 0.065]} />
          <meshStandardMaterial
            color="#d4a276"
            emissive="#d4a276"
            emissiveIntensity={0.45}
            roughness={0.3}
          />
        </mesh>
      </group>
    </group>
  );
}
