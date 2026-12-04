import { Component, type ReactNode, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import {
  Environment,
  Lightformer,
  MeshReflectorMaterial,
} from '@react-three/drei';
import {
  Bloom,
  EffectComposer,
  Noise,
  Vignette,
} from '@react-three/postprocessing';
import { BlendFunction } from 'postprocessing';
import * as THREE from 'three';
import {
  PORTFOLIO,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';
import { decayScrollVelocity } from '../scene/motionStore';
import type { DeskFocusMode, StudioLightingTheme } from './desk/deskState';
import { StudioDesk } from './desk/StudioDesk';
import { CurlParticleField } from './lusion/CurlParticleField';
import { RefractiveCrystal } from './lusion/RefractiveCrystal';
import { computeV3CameraPose } from './portals/portalMath';
import { ProjectPortalGallery } from './portals/ProjectPortalGallery';

interface V3CameraRigProps {
  scrollProgress: number;
  focusMode: DeskFocusMode;
  activePortalIndex: number | null;
  reducedMotion: boolean;
  onCameraTelemetry?: (coords: [number, number, number]) => void;
}

function V3CameraRig({
  scrollProgress,
  focusMode,
  activePortalIndex,
  reducedMotion,
  onCameraTelemetry,
}: V3CameraRigProps) {
  const { camera, size } = useThree();
  const targetRef = useRef(new THREE.Vector3(0, 1.08, -0.22));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const lastTel = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    decayScrollVelocity(dt);

    const isMobile = size.width < 768;
    const pose = computeV3CameraPose({
      scrollProgress,
      focusMode,
      activePortalIndex,
      isMobile,
    });

    // Lock pointer parallax when typing/clicking inside NxxithonOS so UI never drifts
    const allowParallax =
      !reducedMotion && focusMode !== 'osMonitor' && activePortalIndex === null;
    const px = allowParallax ? state.pointer.x * 0.22 : 0;
    const py = allowParallax ? state.pointer.y * 0.12 : 0;

    desiredPos.current.set(
      pose.position[0] + px,
      pose.position[1] + py,
      pose.position[2]
    );
    desiredTarget.current.set(pose.target[0], pose.target[1], pose.target[2]);

    const damp = reducedMotion ? 1 : 1 - Math.exp(-4.8 * dt);
    camera.position.lerp(desiredPos.current, damp);
    targetRef.current.lerp(desiredTarget.current, damp);
    camera.lookAt(targetRef.current);

    const t = state.clock.elapsedTime;
    if (onCameraTelemetry && t - lastTel.current > 0.12) {
      lastTel.current = t;
      onCameraTelemetry([
        camera.position.x,
        camera.position.y,
        camera.position.z,
      ]);
    }
  });

  return null;
}

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function FallbackView() {
  return (
    <div className="webgl-fallback" style={{ color: '#edf2fa' }}>
      <h1>{PORTFOLIO.name}</h1>
      <p>{PORTFOLIO.role} — {PORTFOLIO.tagline}</p>
    </div>
  );
}

class SceneBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return <FallbackView />;
    return this.props.children;
  }
}

export interface V3ExperienceProps {
  scrollProgress: number;
  focusMode: DeskFocusMode;
  lightingTheme: StudioLightingTheme;
  activeCategory: ProjectCategory;
  activePortalId: string | null;
  hoveredProjectId: string | null;
  reducedMotion: boolean;
  onFocusModeChange: (mode: DeskFocusMode) => void;
  onToggleLighting: () => void;
  onHoverProject: (id: string | null) => void;
  onSelectPortal: (id: string) => void;
  onLaunchPortalFromOS: (project: ProjectItem) => void;
  onKeyAudioTick?: () => void;
  onCameraTelemetry?: (coords: [number, number, number]) => void;
}

export function V3Experience({
  scrollProgress,
  focusMode,
  lightingTheme,
  activeCategory,
  activePortalId,
  hoveredProjectId,
  reducedMotion,
  onFocusModeChange,
  onToggleLighting,
  onHoverProject,
  onSelectPortal,
  onLaunchPortalFromOS,
  onKeyAudioTick,
  onCameraTelemetry,
}: V3ExperienceProps) {
  const webglOk = useMemo(() => isWebGLAvailable(), []);

  const activePortalIndex = useMemo(() => {
    if (!activePortalId) return null;
    const idx = PORTFOLIO.projects.findIndex((p) => p.id === activePortalId);
    return idx >= 0 ? idx : null;
  }, [activePortalId]);

  if (!webglOk) return <FallbackView />;

  const bgHex = lightingTheme === 'warmSunset' ? '#100c14' : '#070a11';

  return (
    <SceneBoundary>
      <div className="canvas-stage" aria-hidden="true">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 40, near: 0.1, far: 60, position: [0, 1.42, 2.58] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
          onPointerMissed={() => {
            if (focusMode === 'osMonitor' || focusMode === 'codeMonitor') {
              onFocusModeChange('overview');
            }
          }}
        >
          <color attach="background" args={[bgHex]} />
          <fog attach="fog" args={[bgHex, 8.5, 24]} />

          {/* Studio HDR Lightformers for physical glass & metallic reflections */}
          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.4}
              color={lightingTheme === 'warmSunset' ? '#ffb87a' : '#9ec1e3'}
              position={[4, 4, 2]}
              scale={[6, 3, 1]}
              target={[0, 1.5, 0]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color="#d4a276"
              position={[-4, 3, -2]}
              scale={[5, 2.5, 1]}
              target={[0, 1.5, 0]}
            />
            <Lightformer
              form="ring"
              intensity={1.4}
              color="#eef5ff"
              position={[0, 6, -1]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={4}
            />
          </Environment>

          <ambientLight intensity={0.48} color="#dce8f8" />
          <directionalLight
            position={[3.5, 5.5, 3.5]}
            intensity={lightingTheme === 'warmSunset' ? 1.85 : 1.35}
            color={lightingTheme === 'warmSunset' ? '#ffd5b0' : '#eef5ff'}
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />
          <pointLight
            position={[-2.5, 2.8, -1.8]}
            intensity={2.6}
            distance={10}
            color="#9ec1e3"
          />

          <V3CameraRig
            scrollProgress={scrollProgress}
            focusMode={focusMode}
            activePortalIndex={activePortalIndex}
            reducedMotion={reducedMotion}
            onCameraTelemetry={onCameraTelemetry}
          />

          {/* Planar Reflective Obsidian Architectural Studio Floor */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -1]} receiveShadow>
            <planeGeometry args={[28, 28]} />
            <MeshReflectorMaterial
              blur={[300, 80]}
              resolution={512}
              mixBlur={1}
              mixStrength={1.25}
              roughness={0.62}
              depthScale={0.8}
              minDepthThreshold={0.4}
              maxDepthThreshold={1.4}
              color="#0a0e17"
              metalness={0.65}
              mirror={0.35}
            />
          </mesh>

          {/* STAGE 1: Modern Henry Heffernan Studio Desk + NxxithonOS + scene.ts */}
          <StudioDesk
            focusMode={focusMode}
            lightingTheme={lightingTheme}
            reducedMotion={reducedMotion}
            onFocusModeChange={onFocusModeChange}
            onToggleLighting={onToggleLighting}
            onLaunchPortal={onLaunchPortalFromOS}
            onKeyAudioTick={onKeyAudioTick}
          />

          {/* STAGE 2: Lusion / Igloo Curl-Noise Particles + Refractive Crystal Core */}
          <CurlParticleField
            lightingTheme={lightingTheme}
            reducedMotion={reducedMotion}
          />
          <RefractiveCrystal
            scrollProgress={scrollProgress}
            lightingTheme={lightingTheme}
            reducedMotion={reducedMotion}
          />

          {/* STAGE 3: MeshPortalMaterial 3D Dimensional Project Worlds */}
          <ProjectPortalGallery
            projects={PORTFOLIO.projects}
            activeCategory={activeCategory}
            activePortalId={activePortalId}
            hoveredProjectId={hoveredProjectId}
            reducedMotion={reducedMotion}
            onHoverProject={onHoverProject}
            onSelectPortal={onSelectPortal}
          />

          {activePortalId === null && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={reducedMotion ? 0.3 : 0.55}
                luminanceThreshold={0.82}
                luminanceSmoothing={0.25}
                mipmapBlur
              />
              <Noise
                premultiply
                blendFunction={BlendFunction.SOFT_LIGHT}
                opacity={0.16}
              />
              <Vignette eskil={false} offset={0.22} darkness={0.5} />
            </EffectComposer>
          )}
        </Canvas>
      </div>
    </SceneBoundary>
  );
}
