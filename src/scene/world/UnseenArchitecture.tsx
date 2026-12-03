import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface UnseenArchitectureProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

const WATER_VERTEX = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const WATER_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  void main() {
    vec2 p = vWorldPos.xz;

    // Layered horizontal architectural water ripples (like unseen.co courtyard)
    float w1 = sin(p.y * 14.0 - uTime * 1.6 + sin(p.x * 3.2) * 1.4);
    float w2 = sin(p.y * 26.0 + uTime * 1.15 - cos(p.x * 5.5) * 0.9);
    float w3 = cos(p.x * 8.0 + p.y * 9.0 - uTime * 0.85);
    float ripple = (w1 * 0.5 + w2 * 0.32 + w3 * 0.18);

    vec3 N = normalize(vec3(ripple * 0.08, 1.0, ripple * 0.14));
    vec3 V = normalize(cameraPosition - vWorldPos);
    float fresnel = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 2.4);

    // Blend from warm sunlit blush-lavender courtyard water (Index) to cool silver-alabaster hall reflection (Projects)
    float hallMix = smoothstep(0.05, 0.38, uScroll);
    vec3 courtyardBase = vec3(0.79, 0.74, 0.77);
    vec3 courtyardRefl = vec3(0.95, 0.90, 0.92);
    vec3 hallBase = vec3(0.84, 0.85, 0.87);
    vec3 hallRefl = vec3(0.97, 0.97, 0.98);

    vec3 waterBase = mix(courtyardBase, hallBase, hallMix);
    vec3 waterRefl = mix(courtyardRefl, hallRefl, hallMix);

    vec3 col = mix(waterBase, waterRefl, clamp(fresnel * 0.9 + 0.2, 0.0, 1.0));

    // Soft reflected arch columns & sunlight shaft shimmer
    float columnBands = smoothstep(0.2, 0.85, sin(p.x * 2.1 + ripple * 0.35) * 0.5 + 0.5);
    col = mix(col, waterBase * 0.88, columnBands * 0.18);

    vec3 L = normalize(vec3(0.45, 0.75, 0.35));
    vec3 H = normalize(L + V);
    float spec = pow(max(0.0, dot(N, H)), 64.0);
    col += vec3(1.0, 0.98, 0.96) * spec * 0.38;

    // Dissolve smoothly into the bright alabaster fog at distance
    float dist = length(vWorldPos.xz);
    vec3 fogColor = mix(vec3(0.93, 0.89, 0.88), vec3(0.95, 0.95, 0.96), hallMix);
    col = mix(col, fogColor, smoothstep(6.5, 16.5, dist));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const PEARL_VERTEX = /* glsl */ `
  varying vec3 vNormalW;
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const PEARL_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec3 vNormalW;
  varying vec3 vWorldPos;

  vec3 pastelIridescence(float t) {
    vec3 a = vec3(0.90, 0.89, 0.92);
    vec3 b = vec3(0.11, 0.11, 0.12);
    vec3 c = vec3(1.0, 1.0, 1.0);
    vec3 d = vec3(0.05, 0.33, 0.67);
    return a + b * cos(6.28318 * (c * t + d));
  }

  void main() {
    vec3 N = normalize(vNormalW);
    vec3 V = normalize(cameraPosition - vWorldPos);
    float ndv = clamp(dot(N, V), 0.0, 1.0);
    float fresnel = pow(1.0 - ndv, 1.8);

    vec3 L = normalize(vec3(0.55, 0.75, 0.45));
    float diff = max(0.0, dot(N, L));
    vec3 H = normalize(L + V);
    float spec = pow(max(0.0, dot(N, H)), 48.0);

    float shift = fresnel * 1.4 + N.x * 0.35 + N.y * 0.25 + uTime * 0.05;
    vec3 pearl = pastelIridescence(shift);
    vec3 alabaster = vec3(0.95, 0.93, 0.92);

    vec3 col = mix(alabaster * (0.84 + diff * 0.18), pearl, 0.72);
    col += vec3(1.0) * spec * 0.45;
    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Builds a classical 6-bay rounded-arch colonnade wall extruded in 3D,
 * with smooth bevelled archivolts that catch Unseen Studio's soft silver highlights.
 */
function createColonnadeGeometry(): THREE.ExtrudeGeometry {
  const bayCount = 6;
  const bayWidth = 2.85;
  const totalLen = bayCount * bayWidth;
  const wallHeight = 4.65;
  const archRadius = 0.88;
  const springY = 2.45;

  const wall = new THREE.Shape();
  wall.moveTo(-totalLen / 2, -0.32);
  wall.lineTo(totalLen / 2, -0.32);
  wall.lineTo(totalLen / 2, wallHeight);
  wall.lineTo(-totalLen / 2, wallHeight);
  wall.closePath();

  for (let i = 0; i < bayCount; i++) {
    const cx = -totalLen / 2 + (i + 0.5) * bayWidth;
    const hole = new THREE.Path();
    hole.moveTo(cx - archRadius, -0.32);
    hole.lineTo(cx - archRadius, springY);
    hole.absarc(cx, springY, archRadius, Math.PI, 0, true);
    hole.lineTo(cx + archRadius, -0.32);
    hole.closePath();
    wall.holes.push(hole);
  }

  return new THREE.ExtrudeGeometry(wall, {
    depth: 0.46,
    bevelEnabled: true,
    bevelThickness: 0.045,
    bevelSize: 0.04,
    bevelSegments: 4,
    curveSegments: 28,
  });
}

/**
 * Unseen Studio architectural world:
 * - Symmetrical left & right classical rounded-arch colonnades fading into bright mist
 * - Central sunlit stepped plaster staircase plinth beneath Nxxithon's 3D voxel character
 * - Rippling reflective courtyard water pool
 * - Pearlescent iridescent sphere on the architectural ledge
 */
export function UnseenArchitecture({
  scrollProgress,
  reducedMotion,
}: UnseenArchitectureProps) {
  const waterMatRef = useRef<THREE.ShaderMaterial>(null);
  const pearlMatRef = useRef<THREE.ShaderMaterial>(null);
  const pearlMeshRef = useRef<THREE.Mesh>(null);
  const archMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const colonnadeGeo = useMemo(() => createColonnadeGeometry(), []);

  const waterUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
    }),
    []
  );

  const pearlUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      colonnadeGeo.dispose();
    };
  }, [colonnadeGeo]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (waterMatRef.current) {
      waterMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
      waterMatRef.current.uniforms.uScroll.value = scrollProgress;
    }
    if (pearlMatRef.current) {
      pearlMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
    }
    if (pearlMeshRef.current && !reducedMotion) {
      pearlMeshRef.current.position.y = 0.88 + Math.sin(t * 0.9) * 0.03;
    }
    if (archMatRef.current) {
      // Subtle shift from warm sunlit sandstone plaster (Index) to cool alabaster silver (Projects)
      const hallMix = THREE.MathUtils.smoothstep(scrollProgress, 0.05, 0.38);
      const warmPlaster = new THREE.Color('#efe4df');
      const coolAlabaster = new THREE.Color('#f1f2f5');
      archMatRef.current.color.lerpColors(warmPlaster, coolAlabaster, hallMix);
    }
  });

  return (
    <group>
      {/* Shared plaster/alabaster architectural material */}
      <mesh
        geometry={colonnadeGeo}
        position={[-4.15, 0, -4.8]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          ref={archMatRef}
          color="#efe4df"
          roughness={0.62}
          metalness={0.06}
        />
      </mesh>

      {/* Right symmetrical colonnade row */}
      <mesh
        geometry={colonnadeGeo}
        position={[3.69, 0, -4.8]}
        rotation={[0, Math.PI / 2, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#f0eae7"
          roughness={0.62}
          metalness={0.06}
        />
      </mesh>

      {/* Central Sunlit Stepped Plaster Staircase Plinth (under voxel character at y = 0) */}
      <group position={[0, 0, 0]}>
        {/* Top stage platform */}
        <mesh position={[0, -0.04, -0.18]} receiveShadow castShadow>
          <boxGeometry args={[1.95, 0.08, 1.55]} />
          <meshStandardMaterial color="#f2e9e4" roughness={0.68} />
        </mesh>
        {/* 4 descending front plaster steps into the rippling water */}
        {[0, 1, 2, 3].map((step) => (
          <mesh
            key={step}
            position={[0, -0.1 - step * 0.06, 0.68 + step * 0.22]}
            receiveShadow
            castShadow
          >
            <boxGeometry args={[1.95, 0.065, 0.24]} />
            <meshStandardMaterial color="#eee4df" roughness={0.7} />
          </mesh>
        ))}

        {/* Minimalist Courtyard Back Ledge & Unseen Pearlescent Sphere */}
        <mesh position={[-1.45, 0.2, -1.15]} receiveShadow castShadow>
          <boxGeometry args={[1.35, 0.96, 0.68]} />
          <meshStandardMaterial color="#ede2dc" roughness={0.68} />
        </mesh>
        <mesh
          ref={pearlMeshRef}
          position={[-1.42, 0.88, -1.12]}
          castShadow
        >
          <sphereGeometry args={[0.38, 36, 36]} />
          <shaderMaterial
            ref={pearlMatRef}
            vertexShader={PEARL_VERTEX}
            fragmentShader={PEARL_FRAGMENT}
            uniforms={pearlUniforms}
          />
        </mesh>
      </group>

      {/* Real-Time Rippling Reflective Courtyard Water Floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.28, -3.5]}>
        <planeGeometry args={[28, 28, 1, 1]} />
        <shaderMaterial
          ref={waterMatRef}
          vertexShader={WATER_VERTEX}
          fragmentShader={WATER_FRAGMENT}
          uniforms={waterUniforms}
        />
      </mesh>
    </group>
  );
}
