import {
  Component,
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { PORTFOLIO } from '../../data/portfolio';
import type { StudioLightingTheme } from '../../v3/desk/deskState';
import {
  WorkstationProps,
  type HeffernanCameraMode,
} from './WorkstationProps';

/**
 * Slow -> Fast -> Slow studio camera easing curve (quartic ease-in-out).
 */
function easeInOutQuart(t: number): number {
  return t < 0.5 ? 8 * t * t * t * t : 1 - Math.pow(-2 * t + 2, 4) / 2;
}

const CAMERA_PRESETS: Record<
  HeffernanCameraMode,
  { pos: [number, number, number]; target: [number, number, number] }
> = {
  bootOverview: {
    pos: [2.22, 1.98, 2.76],
    target: [0.0, 0.94, -0.08],
  },
  studioOut: {
    pos: [2.22, 1.98, 2.76],
    target: [0.0, 0.94, -0.08],
  },
  deskCam: {
    pos: [0.06, 1.32, 1.56],
    target: [0.02, 1.09, -0.22],
  },
  monitorZoom: {
    pos: [0.04, 1.185, 0.86],
    target: [0.04, 1.185, -0.22],
  },
  codeZoom: {
    pos: [-0.38, 1.19, 0.72],
    target: [-0.92, 1.19, -0.06],
  },
};

function HeffernanCameraController({
  mode,
  reducedMotion,
}: {
  mode: HeffernanCameraMode;
  reducedMotion: boolean;
}) {
  const { camera, size } = useThree();
  const lookTarget = useRef(new THREE.Vector3(0, 0.94, -0.08));
  const startPos = useRef(new THREE.Vector3(2.22, 1.98, 2.76));
  const startTarget = useRef(new THREE.Vector3(0, 0.94, -0.08));
  const desiredPos = useRef(new THREE.Vector3());
  const desiredTarget = useRef(new THREE.Vector3());
  const tweenRef = useRef({ active: false, elapsed: 0, duration: 0.9 });
  const prevModeRef = useRef<HeffernanCameraMode>(mode);

  useEffect(() => {
    if (prevModeRef.current === mode) return;
    const prev = prevModeRef.current;
    prevModeRef.current = mode;

    startPos.current.copy(camera.position);
    startTarget.current.copy(lookTarget.current);
    tweenRef.current = {
      active: !reducedMotion,
      elapsed: 0,
      duration:
        prev === 'bootOverview' || prev === 'studioOut' || mode === 'studioOut'
          ? 1.08
          : 0.82,
    };
  }, [camera, mode, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const preset = CAMERA_PRESETS[mode];
    const mobilePull = size.width < 768 ? 0.55 : 0;

    // Gentle living camera sway in zoomed-out Studio/Boot modes + subtle seated parallax in Desk mode
    // (locked completely steady in OS/Code zoom so clicks and reading never drift)
    let ox = 0;
    let oy = 0;
    if (!reducedMotion) {
      if (mode === 'studioOut' || mode === 'bootOverview') {
        ox = Math.sin(t * 0.42) * 0.16 + state.pointer.x * 0.24;
        oy = Math.cos(t * 0.3) * 0.06 + state.pointer.y * 0.12;
      } else if (mode === 'deskCam') {
        ox = state.pointer.x * 0.085;
        oy = state.pointer.y * 0.045;
      }
    }

    desiredPos.current.set(
      preset.pos[0] + ox,
      preset.pos[1] + oy,
      preset.pos[2] + mobilePull
    );
    desiredTarget.current.set(
      preset.target[0],
      preset.target[1],
      preset.target[2]
    );

    if (tweenRef.current.active) {
      tweenRef.current.elapsed += dt;
      const raw = Math.min(1, tweenRef.current.elapsed / tweenRef.current.duration);
      const eased = easeInOutQuart(raw);
      camera.position.lerpVectors(startPos.current, desiredPos.current, eased);
      lookTarget.current.lerpVectors(
        startTarget.current,
        desiredTarget.current,
        eased
      );
      if (raw >= 1) {
        tweenRef.current.active = false;
      }
    } else {
      const damp = reducedMotion ? 1 : 1 - Math.exp(-4.2 * dt);
      camera.position.lerp(desiredPos.current, damp);
      lookTarget.current.lerp(desiredTarget.current, damp);
    }

    camera.lookAt(lookTarget.current);
  });

  return null;
}

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const c = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl'))
    );
  } catch {
    return false;
  }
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
    if (this.state.hasError) {
      return (
        <div className="webgl-fallback" style={{ color: '#edf2fa' }}>
          <h1>{PORTFOLIO.name}</h1>
          <p>{PORTFOLIO.role}</p>
        </div>
      );
    }
    return this.props.children;
  }
}

interface HeffernanSceneProps {
  cameraMode: HeffernanCameraMode;
  lightingTheme: StudioLightingTheme;
  audioMuted: boolean;
  clockText: string;
  reducedMotion: boolean;
  onCameraModeChange: (mode: HeffernanCameraMode) => void;
  onToggleLighting: () => void;
  onToggleMute: () => void;
  onMouseDownFoley: () => void;
  onMouseUpFoley: () => void;
  onKeystrokeFoley: () => void;
}

export function HeffernanScene({
  cameraMode,
  lightingTheme,
  audioMuted,
  clockText,
  reducedMotion,
  onCameraModeChange,
  onToggleLighting,
  onToggleMute,
  onMouseDownFoley,
  onMouseUpFoley,
  onKeystrokeFoley,
}: HeffernanSceneProps) {
  const webglOk = useMemo(() => isWebGLAvailable(), []);
  const [portalEl, setPortalEl] = useState<HTMLDivElement | null>(null);
  const htmlPortalRef = useMemo(() => ({ current: portalEl }), [portalEl]);

  if (!webglOk) {
    return (
      <div className="webgl-fallback" style={{ color: '#edf2fa' }}>
        <h1>{PORTFOLIO.name}</h1>
        <p>{PORTFOLIO.role}</p>
      </div>
    );
  }

  const cycloramaHex = lightingTheme === 'warmSunset' ? '#b59f8a' : '#9baac0';

  return (
    <SceneBoundary>
      <div className="h1-canvas-wrap">
        <div
          ref={setPortalEl}
          className={`h1-html-portal-layer ${
            cameraMode === 'monitorZoom' ? '' : 'pass-through'
          }`}
        />
        <div className="h1-webgl-layer">
          <Canvas
            shadows
            dpr={[1, 1.5]}
            camera={{ fov: 40, near: 0.1, far: 50, position: [2.22, 1.98, 2.76] }}
            gl={{
              alpha: true,
              antialias: true,
              stencil: false,
              powerPreference: 'high-performance',
            }}
            onPointerMissed={() => {
              if (cameraMode === 'monitorZoom' || cameraMode === 'codeZoom') {
                onCameraModeChange('deskCam');
              } else if (cameraMode === 'deskCam') {
                onCameraModeChange('studioOut');
              } else if (cameraMode === 'studioOut') {
                onCameraModeChange('deskCam');
              }
            }}
        >
          <color attach="background" args={[cycloramaHex]} />
          <fog attach="fog" args={[cycloramaHex, 6.8, 16.5]} />

          <Environment resolution={64} frames={1}>
            <Lightformer
              form="rect"
              intensity={2.6}
              color="#ffffff"
              position={[0, 6, 2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[8, 6, 1]}
            />
            <Lightformer
              form="rect"
              intensity={2.0}
              color={lightingTheme === 'warmSunset' ? '#ffd0a0' : '#cde2f7'}
              position={[4, 3, 2]}
              scale={[5, 3, 1]}
              target={[0, 1, 0]}
            />
          </Environment>

          <hemisphereLight args={['#ffffff', '#8d98a8', 1.25]} />
          <pointLight
            position={[0.1, 3.2, 0.6]}
            intensity={lightingTheme === 'warmSunset' ? 2.4 : 2.1}
            distance={8}
            decay={1.5}
            color={lightingTheme === 'warmSunset' ? '#fff0de' : '#f4f9ff'}
          />
          <directionalLight
            position={[3.4, 5.4, 3.2]}
            intensity={lightingTheme === 'warmSunset' ? 2.15 : 1.9}
            color={lightingTheme === 'warmSunset' ? '#ffd9b3' : '#ffffff'}
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-2.8}
            shadow-camera-right={2.8}
            shadow-camera-top={2.8}
            shadow-camera-bottom={-2.8}
            shadow-camera-near={0.5}
            shadow-camera-far={14}
            shadow-bias={-0.00025}
            shadow-normalBias={0.02}
            shadow-radius={3.5}
          />
          <directionalLight
            position={[-2.8, 2.8, -2.4]}
            intensity={1.05}
            color={lightingTheme === 'warmSunset' ? '#ffcf9e' : '#b8d6f5'}
          />

          <HeffernanCameraController
            mode={cameraMode}
            reducedMotion={reducedMotion}
          />

          <WorkstationProps
            htmlPortalRef={htmlPortalRef}
            cameraMode={cameraMode}
            lightingTheme={lightingTheme}
            audioMuted={audioMuted}
            clockText={clockText}
            reducedMotion={reducedMotion}
            onCameraModeChange={onCameraModeChange}
            onToggleLighting={onToggleLighting}
            onToggleMute={onToggleMute}
            onMouseDownFoley={onMouseDownFoley}
            onMouseUpFoley={onMouseUpFoley}
            onKeystrokeFoley={onKeystrokeFoley}
          />
          </Canvas>
        </div>
      </div>
    </SceneBoundary>
  );
}
