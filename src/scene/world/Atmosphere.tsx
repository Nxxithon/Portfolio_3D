import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface AtmosphereProps {
  scrollProgress: number;
  reducedMotion: boolean;
}

const SKY_VERTEX = /* glsl */ `
  varying vec3 vWorldPosition;
  void main() {
    vec4 worldPosition = modelMatrix * vec4(position, 1.0);
    vWorldPosition = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const SKY_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uScroll;
  varying vec3 vWorldPosition;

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
    vec3 dir = normalize(vWorldPosition);
    float h = clamp(dir.y * 0.5 + 0.5, 0.0, 1.0);

    // Richer cinematic twilight palette harmonizing with Nxxithon's turnaround sheet
    vec3 deepZenith = vec3(0.043, 0.059, 0.105);   // deep midnight navy
    vec3 upperSlate = vec3(0.082, 0.125, 0.205);   // twilight indigo
    vec3 horizonBlue = vec3(0.145, 0.225, 0.345);  // luminous denim-sky horizon
    vec3 warmAmber = vec3(0.84, 0.635, 0.465);     // warm studio rim bloom
    vec3 skyAccent = vec3(0.62, 0.76, 0.89);       // shirt-blue aurora glow

    vec3 col = mix(horizonBlue, upperSlate, smoothstep(0.36, 0.66, h));
    col = mix(col, deepZenith, smoothstep(0.62, 0.96, h));

    // Soft volumetric aurora ribbons drifting across the backdrop
    vec2 skyUv = vec2(atan(dir.x, -dir.z) * 1.4, dir.y * 3.2);
    float ribbon = noise(skyUv * 1.6 + vec2(uTime * 0.06, -uScroll * 0.9));
    float ribbon2 = noise(skyUv * 2.8 - vec2(uTime * 0.04, uScroll * 0.6));
    float band = smoothstep(0.38, 0.78, ribbon * 0.65 + ribbon2 * 0.35)
               * smoothstep(0.02, 0.35, dir.y)
               * smoothstep(0.75, 0.15, dir.y);
    col += skyAccent * band * 0.22;

    // Warm golden-hour studio spotlight bloom behind the voxel island
    float warmSpot = max(0.0, dot(dir, normalize(vec3(-0.28, 0.16, -0.94))));
    col += warmAmber * pow(warmSpot, 5.5) * 0.28;

    // Subtle secondary cool rim glow on the opposite horizon
    float coolSpot = max(0.0, dot(dir, normalize(vec3(0.65, 0.08, -0.75))));
    col += skyAccent * pow(coolSpot, 6.0) * 0.18;

    // Crisp subtle starlight pixels in the upper zenith
    vec2 starGrid = floor(skyUv * 26.0);
    float starVal = hash(starGrid);
    if (starVal > 0.991 && dir.y > 0.15) {
      float twinkle = 0.55 + 0.45 * sin(uTime * 1.8 + starVal * 60.0);
      col += vec3(0.85, 0.92, 1.0) * twinkle * 0.45;
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

interface VoxelEmber {
  x: number;
  baseY: number;
  z: number;
  speed: number;
  phase: number;
  scale: number;
  color: string;
}

/**
 * Overhauled Unseen-style volumetric twilight sky dome paired with floating
 * glowing 3D pixel/voxel embers that echo the voxel character aesthetic.
 */
export function Atmosphere({ scrollProgress, reducedMotion }: AtmosphereProps) {
  const skyMatRef = useRef<THREE.ShaderMaterial>(null);
  const embersRef = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const skyUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uScroll: { value: 0 },
    }),
    []
  );

  const embers = useMemo<VoxelEmber[]>(() => {
    const palette = ['#9ec1e3', '#d4a276', '#6d94bd', '#eef5fc'];
    const items: VoxelEmber[] = [];
    for (let i = 0; i < 84; i++) {
      const radius = 1.8 + Math.random() * 7.8;
      const angle = Math.random() * Math.PI * 2;
      items.push({
        x: Math.cos(angle) * radius,
        baseY: 0.15 + Math.random() * 4.4,
        z: Math.sin(angle) * radius - 1.4,
        speed: 0.25 + Math.random() * 0.55,
        phase: Math.random() * Math.PI * 2,
        scale: 0.024 + Math.random() * 0.036,
        color: palette[i % palette.length],
      });
    }
    return items;
  }, []);

  const emberGeo = useMemo(() => new THREE.BoxGeometry(1, 1, 1), []);
  const emberMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        transparent: true,
        opacity: 0.72,
      }),
    []
  );

  useLayoutEffect(() => {
    const mesh = embersRef.current;
    if (!mesh) return;
    const c = new THREE.Color();
    embers.forEach((e, i) => {
      c.set(e.color);
      mesh.setColorAt(i, c);
    });
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, [embers]);

  useEffect(() => {
    return () => {
      emberGeo.dispose();
      emberMat.dispose();
    };
  }, [emberGeo, emberMat]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (skyMatRef.current) {
      skyMatRef.current.uniforms.uTime.value = reducedMotion ? 0 : t;
      skyMatRef.current.uniforms.uScroll.value = scrollProgress;
    }

    const mesh = embersRef.current;
    if (!mesh) return;

    const px = reducedMotion ? 0 : state.pointer.x * 0.22;
    const py = reducedMotion ? 0 : state.pointer.y * 0.15;

    for (let i = 0; i < embers.length; i++) {
      const e = embers[i];
      const yOffset = reducedMotion
        ? 0
        : Math.sin(t * e.speed + e.phase) * 0.24;
      dummy.position.set(e.x + px, e.baseY + yOffset + py, e.z);
      const rot = reducedMotion ? 0.35 : t * e.speed * 0.8 + e.phase;
      dummy.rotation.set(rot, rot * 0.7, 0);
      dummy.scale.setScalar(e.scale);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  return (
    <group>
      {/* Volumetric Twilight Sky Dome */}
      <mesh scale={[-28, 28, 28]}>
        <sphereGeometry args={[1, 36, 28]} />
        <shaderMaterial
          ref={skyMatRef}
          vertexShader={SKY_VERTEX}
          fragmentShader={SKY_FRAGMENT}
          uniforms={skyUniforms}
          side={THREE.BackSide}
          depthWrite={false}
        />
      </mesh>

      {/* Subtle distant horizon grid for spatial depth */}
      <gridHelper
        args={[24, 32, '#28415e', '#131d2d']}
        position={[0, -0.42, -1.5]}
      />

      {/* Floating 3D Pixel Embers */}
      <instancedMesh
        ref={embersRef}
        args={[emberGeo, emberMat, embers.length]}
      />
    </group>
  );
}
