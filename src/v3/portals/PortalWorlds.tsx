import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface PortalWorldProps {
  variant: 0 | 1 | 2 | 3;
  isActive: boolean;
  reducedMotion: boolean;
}

/**
 * World 0: Aether Shader Lab — Liquid-mercury iridescent core & orbital light rings
 */
function AetherNebulaWorld({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.35;
    }
    if (coreRef.current) {
      const s = 1 + Math.sin(t * 2.2) * 0.08;
      coreRef.current.scale.setScalar(s);
      coreRef.current.rotation.x += dt * 0.5;
    }
  });

  return (
    <group position={[0, 0, -2.6]}>
      <color attach="background" args={['#070d1c']} />
      <ambientLight intensity={0.75} />
      <pointLight position={[2, 2, 2]} intensity={6} color="#9ec1e3" />
      <pointLight position={[-2, -1, 1]} intensity={4} color="#d4a276" />

      <group ref={groupRef}>
        <mesh ref={coreRef}>
          <icosahedronGeometry args={[0.72, 4]} />
          <meshStandardMaterial
            color="#9ec1e3"
            roughness={0.14}
            metalness={0.92}
            emissive="#1e3f66"
            emissiveIntensity={0.6}
          />
        </mesh>

        {[0, 1, 2].map((i) => (
          <mesh
            key={i}
            rotation={[0.5 + i * 0.7, i * 0.9, 0.3 * i]}
          >
            <torusGeometry args={[1.15 + i * 0.28, 0.016, 12, 72]} />
            <meshBasicMaterial
              color={i % 2 === 0 ? '#9ec1e3' : '#d4a276'}
            />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/**
 * World 1: Kinetix Spatial OS — Harmonic wave field of floating copper/obsidian cubes
 */
function KinetixSpatialWorld({ reducedMotion }: { reducedMotion: boolean }) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const grid = 7;
  const count = grid * grid;

  useFrame((state) => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const t = reducedMotion ? 0 : state.clock.elapsedTime;
    let idx = 0;
    for (let gx = 0; gx < grid; gx++) {
      for (let gz = 0; gz < grid; gz++) {
        const x = (gx - (grid - 1) / 2) * 0.42;
        const z = (gz - (grid - 1) / 2) * 0.42;
        const wave = Math.sin(t * 2.0 + gx * 0.65 + gz * 0.65) * 0.28;
        dummy.position.set(x, -0.55 + wave, z - 2.8);
        dummy.rotation.set(wave * 0.4, t * 0.25, 0);
        dummy.scale.set(0.28, 0.45 + (wave + 0.3) * 0.7, 0.28);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx++, dummy.matrix);
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      <color attach="background" args={['#140e0b']} />
      <ambientLight intensity={0.7} />
      <directionalLight position={[3, 4, 2]} intensity={2.2} color="#ffd6b0" />
      <pointLight position={[-2, 1, -1]} intensity={4} color="#9ec1e3" />

      <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial
          color="#d4956a"
          roughness={0.28}
          metalness={0.75}
        />
      </instancedMesh>
    </group>
  );
}

/**
 * World 2: Pulse Mesh Telemetry — Rotating 3D geodesic node-graph constellation
 */
function PulseTelemetryWorld({ reducedMotion }: { reducedMotion: boolean }) {
  const groupRef = useRef<THREE.Group>(null);
  const nodesRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const nodePositions = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1.25, 1);
    const pos = geo.attributes.position;
    const pts: Array<[number, number, number]> = [];
    for (let i = 0; i < pos.count; i++) {
      pts.push([pos.getX(i), pos.getY(i), pos.getZ(i)]);
    }
    geo.dispose();
    return pts;
  }, []);

  useLayoutEffect(() => {
    const mesh = nodesRef.current;
    if (!mesh) return;
    nodePositions.forEach((p, i) => {
      dummy.position.set(p[0], p[1], p[2]);
      dummy.scale.setScalar(0.055);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [dummy, nodePositions]);

  useFrame((_state, delta) => {
    if (reducedMotion || !groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    groupRef.current.rotation.y += dt * 0.32;
    groupRef.current.rotation.x += dt * 0.14;
  });

  return (
    <group position={[0, 0, -2.8]}>
      <color attach="background" args={['#07131f']} />
      <ambientLight intensity={0.8} />
      <pointLight position={[0, 0, 0]} intensity={5} color="#72b6f0" />

      <group ref={groupRef}>
        <mesh>
          <icosahedronGeometry args={[1.25, 1]} />
          <meshBasicMaterial color="#4a88bd" wireframe transparent opacity={0.48} />
        </mesh>
        <instancedMesh
          ref={nodesRef}
          args={[undefined, undefined, nodePositions.length]}
        >
          <sphereGeometry args={[1, 10, 10]} />
          <meshBasicMaterial color="#c4e3ff" />
        </instancedMesh>
      </group>
    </group>
  );
}

/**
 * World 3: Monolith Design Archive — Sunlit Unseen Alabaster Sanctuary inside Portal 04
 */
function AlabasterSanctuaryWorld({ reducedMotion }: { reducedMotion: boolean }) {
  const pearlRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (reducedMotion || !pearlRef.current) return;
    const t = state.clock.elapsedTime;
    pearlRef.current.position.y = 0.1 + Math.sin(t * 1.3) * 0.12;
    pearlRef.current.rotation.y = t * 0.4;
  });

  return (
    <group position={[0, 0, -2.9]}>
      <color attach="background" args={['#eceaf0']} />
      <ambientLight intensity={1.15} />
      <directionalLight position={[2, 4, 3]} intensity={1.6} color="#fff5eb" />

      {/* Miniature sunlit classical portals receding in perspective */}
      {[0, 1, 2].map((i) => (
        <mesh key={i} position={[0, 0, -i * 1.15]}>
          <torusGeometry args={[1.05 - i * 0.12, 0.09, 16, 48, Math.PI]} />
          <meshStandardMaterial color="#f5f2ef" roughness={0.55} />
        </mesh>
      ))}

      {/* Iridescent Pearl Sanctuary Sphere */}
      <mesh ref={pearlRef} position={[0, 0.1, -0.4]}>
        <sphereGeometry args={[0.42, 32, 32]} />
        <meshPhysicalMaterial
          color="#f4eef8"
          roughness={0.12}
          metalness={0.15}
          iridescence={1}
          iridescenceIOR={1.35}
        />
      </mesh>

      {/* Reflective Pale Courtyard Floor */}
      <mesh position={[0, -0.85, -1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[8, 8]} />
        <meshStandardMaterial color="#dcd9e2" roughness={0.35} metalness={0.2} />
      </mesh>
    </group>
  );
}

export function PortalWorldContent({
  variant,
  reducedMotion,
}: PortalWorldProps) {
  switch (variant) {
    case 0:
      return <AetherNebulaWorld reducedMotion={reducedMotion} />;
    case 1:
      return <KinetixSpatialWorld reducedMotion={reducedMotion} />;
    case 2:
      return <PulseTelemetryWorld reducedMotion={reducedMotion} />;
    case 3:
      return <AlabasterSanctuaryWorld reducedMotion={reducedMotion} />;
  }
}
