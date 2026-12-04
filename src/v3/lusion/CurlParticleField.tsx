import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getScrollVelocity } from '../../scene/motionStore';
import type { StudioLightingTheme } from '../desk/deskState';
import { buildParticleFieldBuffers } from './particleFieldBuilder';

interface CurlParticleFieldProps {
  lightingTheme: StudioLightingTheme;
  reducedMotion: boolean;
}

const CURL_VERTEX = /* glsl */ `
  uniform float uTime;
  uniform float uVelocity;
  uniform float uReduced;
  uniform vec3 uCursorWorld;

  attribute float aSeed;
  attribute float aSize;
  attribute float aColorMix;

  varying float vColorMix;
  varying float vSpark;
  varying float vAlpha;

  float hash3(vec3 p) {
    p = fract(p * vec3(443.897, 441.423, 437.195));
    p += dot(p, p.yzx + 19.19);
    return fract((p.x + p.y) * p.z);
  }

  float noise3(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(
        mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x),
        mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x),
        f.y
      ),
      mix(
        mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x),
        mix(hash3(i + vec3(0, 1, 1)), hash3(i + vec3(1, 1, 1)), f.x),
        f.y
      ),
      f.z
    );
  }

  // Approximate divergence-free 3D curl velocity field
  vec3 curlField(vec3 p) {
    float e = 0.15;
    float n1 = noise3(p + vec3(0.0, e, 0.0)) - noise3(p - vec3(0.0, e, 0.0));
    float n2 = noise3(p + vec3(0.0, 0.0, e)) - noise3(p - vec3(0.0, 0.0, e));
    float n3 = noise3(p + vec3(e, 0.0, 0.0)) - noise3(p - vec3(e, 0.0, 0.0));
    return normalize(vec3(n1 - n2, n2 - n3, n3 - n1) + vec3(1e-4));
  }

  void main() {
    float motion = 1.0 - uReduced;
    vec3 pos = position;

    float t = uTime * 0.24 + aSeed * 0.05;
    vec3 flow = curlField(pos * 0.42 + vec3(t, -t * 0.6, t * 0.35));
    pos += flow * (0.65 * motion);

    // Smooth vortex repulsion around 3D cursor projection
    vec3 toParticle = pos - uCursorWorld;
    float dist = length(toParticle);
    float influence = smoothstep(2.4, 0.15, dist) * motion;
    vec3 swirl = cross(normalize(toParticle + vec3(0.0, 1e-3, 0.0)), vec3(0.0, 1.0, 0.0));
    pos += (normalize(toParticle + vec3(1e-4)) * 0.55 + swirl * 0.45) * influence;

    // Subtle vertical momentum stretch from Lenis scroll velocity
    pos.y += uVelocity * 0.38 * motion;

    vec4 mvPos = modelViewMatrix * vec4(pos, 1.0);
    gl_Position = projectionMatrix * mvPos;

    float depthScale = 155.0 / max(1.2, -mvPos.z);
    gl_PointSize = clamp(aSize * depthScale * (1.0 + influence * 0.55), 1.0, 14.0);

    vColorMix = aColorMix;
    vSpark = step(0.92, fract(aSeed * 1.37));
    vAlpha = (0.34 + 0.36 * sin(uTime * 1.3 + aSeed)) * smoothstep(22.0, 4.0, -mvPos.z);
  }
`;

const CURL_FRAGMENT = /* glsl */ `
  uniform float uWarmth;
  varying float vColorMix;
  varying float vSpark;
  varying float vAlpha;

  void main() {
    float d = length(gl_PointCoord - vec2(0.5));
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.06, d);

    // Capped base RGB (<0.85) prevents Bloom whiteout; 8% hero sparks trigger Bloom (>1.1)
    vec3 sky = vec3(0.55, 0.72, 0.86);
    vec3 amber = vec3(0.82, 0.60, 0.42);
    vec3 ice = vec3(0.80, 0.86, 0.94);

    vec3 base = mix(sky, amber, clamp(vColorMix * 0.75 + uWarmth * 0.35, 0.0, 1.0));
    base = mix(base, ice, step(0.76, vColorMix) * 0.55);
    vec3 hdr = base * (1.0 + vSpark * 0.65);

    gl_FragColor = vec4(hdr, glow * vAlpha);
  }
`;

/**
 * Stage 2: Lusion-inspired GPU Curl-Noise Particle Stream.
 * Streams up to 14,336 optical particles around the studio with real-time
 * 3D cursor vortex repulsion and scroll-velocity reaction.
 */
export function CurlParticleField({
  lightingTheme,
  reducedMotion,
}: CurlParticleFieldProps) {
  const { size } = useThree();
  const isMobile = size.width < 768;
  const matRef = useRef<THREE.ShaderMaterial>(null);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const hitPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 0, 1), 1.5),
    []
  );
  const cursorTarget = useMemo(() => new THREE.Vector3(0, 1.5, -1.5), []);

  const buffers = useMemo(
    () => buildParticleFieldBuffers(isMobile, reducedMotion),
    [isMobile, reducedMotion]
  );

  const geometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute(
      'position',
      new THREE.BufferAttribute(buffers.positions, 3)
    );
    geo.setAttribute('aSeed', new THREE.BufferAttribute(buffers.seeds, 1));
    geo.setAttribute('aSize', new THREE.BufferAttribute(buffers.sizes, 1));
    geo.setAttribute(
      'aColorMix',
      new THREE.BufferAttribute(buffers.colorMix, 1)
    );
    return geo;
  }, [buffers]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uVelocity: { value: 0 },
      uReduced: { value: 0 },
      uWarmth: { value: 0 },
      uCursorWorld: { value: new THREE.Vector3(0, 1.5, -1.5) },
    }),
    []
  );

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  useFrame((state, delta) => {
    if (!matRef.current) return;
    const dt = Math.min(delta, 0.05);
    matRef.current.uniforms.uTime.value = state.clock.elapsedTime;
    matRef.current.uniforms.uReduced.value = reducedMotion ? 1 : 0;
    matRef.current.uniforms.uVelocity.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uVelocity.value,
      reducedMotion ? 0 : getScrollVelocity(),
      dt * 6
    );
    matRef.current.uniforms.uWarmth.value = THREE.MathUtils.lerp(
      matRef.current.uniforms.uWarmth.value,
      lightingTheme === 'warmSunset' ? 1 : 0,
      dt * 3
    );

    if (!reducedMotion) {
      raycaster.setFromCamera(state.pointer, state.camera);
      if (raycaster.ray.intersectPlane(hitPlane, cursorTarget)) {
        matRef.current.uniforms.uCursorWorld.value.lerp(cursorTarget, dt * 8);
      }
    }
  });

  return (
    <points geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        ref={matRef}
        vertexShader={CURL_VERTEX}
        fragmentShader={CURL_FRAGMENT}
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}
