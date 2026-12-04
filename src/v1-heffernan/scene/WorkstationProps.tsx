import { type RefObject, useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { ContactShadows, Html, RoundedBox, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { PORTFOLIO } from '../../data/portfolio';
import type { StudioLightingTheme } from '../../v3/desk/deskState';
import { MechanicalKeyboard } from '../../v3/desk/MechanicalKeyboard';
import { CodeMonitor } from '../../v3/desk/CodeMonitor';
import { NxxithonDesktopOS } from '../os/NxxithonDesktopOS';

export type HeffernanCameraMode =
  | 'bootOverview'
  | 'studioOut'
  | 'deskCam'
  | 'monitorZoom'
  | 'codeZoom';

interface WorkstationProps {
  htmlPortalRef: RefObject<HTMLDivElement | null>;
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

function makeCableGeo(points: Array<[number, number, number]>, radius = 0.0065) {
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y, z]) => new THREE.Vector3(x, y, z))
  );
  return new THREE.TubeGeometry(curve, 24, radius, 8, false);
}

/**
 * Baked photography-cyclorama radial spotlight texture for the studio floor:
 * Bright, luminous light pool directly around the desk fading smoothly into
 * Nxxithon's Misty Sky-Slate (cool) or Golden Sand-Mist (warm) studio horizon.
 */
function createStudioFloorTexture(theme: StudioLightingTheme): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const cx = size * 0.5;
  const cy = size * 0.5;
  const grad = ctx.createRadialGradient(cx, cy, 8, cx, cy, size * 0.5);

  if (theme === 'warmSunset') {
    grad.addColorStop(0.0, '#fbf4eb'); // Luminous bright pool under desk
    grad.addColorStop(0.16, '#efe2d3');
    grad.addColorStop(0.36, '#d5c2ae');
    grad.addColorStop(0.68, '#bfa994');
    grad.addColorStop(1.0, '#b59f8a'); // Exact horizon match
  } else {
    grad.addColorStop(0.0, '#f0f5fb'); // Luminous bright pool under desk
    grad.addColorStop(0.16, '#dce6f2');
    grad.addColorStop(0.36, '#bcc9da');
    grad.addColorStop(0.68, '#a6b5c8');
    grad.addColorStop(1.0, '#9baac0'); // Exact horizon match
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function WorkstationProps({
  htmlPortalRef,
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
}: WorkstationProps) {
  const steamRef = useRef<THREE.Group>(null);
  const fan1Ref = useRef<THREE.Mesh>(null);
  const fan2Ref = useRef<THREE.Mesh>(null);
  const monitorScreenGuardRef = useRef<HTMLDivElement>(null);

  const studioFloorTex = useMemo(
    () => createStudioFloorTexture(lightingTheme),
    [lightingTheme]
  );

  useEffect(() => {
    return () => {
      studioFloorTex?.dispose();
    };
  }, [studioFloorTex]);

  // Real 3D routed cables visible when orbiting behind the desk
  const cables = useMemo(() => {
    const mainMonitorDp = makeCableGeo([
      [0.04, 1.06, -0.265],
      [0.08, 0.84, -0.31],
      [0.48, 0.76, -0.36],
      [0.88, 0.88, -0.34],
    ]);
    const codeMonitorDp = makeCableGeo([
      [-0.86, 0.96, -0.14],
      [-0.55, 0.76, -0.36],
      [0.35, 0.75, -0.4],
      [0.86, 0.84, -0.34],
    ]);
    const keyboardCoiled = makeCableGeo(
      [
        [0.0, 0.768, 0.11],
        [0.0, 0.768, -0.12],
        [0.02, 0.765, -0.24],
      ],
      0.0045
    );
    const powerCord = makeCableGeo(
      [
        [0.92, 0.78, -0.35],
        [0.98, 0.42, -0.42],
        [0.95, 0.015, -0.48],
        [0.45, 0.012, -0.68],
      ],
      0.0075
    );
    return [mainMonitorDp, codeMonitorDp, keyboardCoiled, powerCord];
  }, []);

  useEffect(() => {
    return () => {
      cables.forEach((g) => g.dispose());
    };
  }, [cables]);

  useFrame((state, delta) => {
    // Keep the REAL LIVE NxxithonOS visible in EVERY mode (Boot, Desk, 360° Orbit, OS)
    // whenever the camera is in front of the monitor plane. Outside OS mode, the portal sits
    // BEHIND <Canvas> and shines through the GPU depth-tested NoBlending cutout plane, so the
    // PC tower, chair, and desk props physically occlude the real live OS at 60 FPS!
    if (monitorScreenGuardRef.current) {
      const isFrontFacing = state.camera.position.z > -0.2;
      monitorScreenGuardRef.current.style.visibility = isFrontFacing
        ? 'visible'
        : 'hidden';
      monitorScreenGuardRef.current.style.opacity = isFrontFacing ? '1' : '0';
    }

    if (reducedMotion) return;
    const t = state.clock.elapsedTime;
    const dt = Math.min(delta, 0.05);

    if (steamRef.current) {
      steamRef.current.children.forEach((child, idx) => {
        const phase = (t * 0.55 + idx * 0.33) % 1;
        child.position.y = 0.04 + phase * 0.12;
        child.position.x = Math.sin(t * 2 + idx) * 0.008;
        child.scale.setScalar((1 - phase) * 0.8 + 0.2);
      });
    }

    if (fan1Ref.current) fan1Ref.current.rotation.z -= dt * 8.5;
    if (fan2Ref.current) fan2Ref.current.rotation.z -= dt * 8.5;
  });

  // Only allow interacting inside NxxithonOS once zoomed into OS mode;
  // in Desk View, clicking anywhere on the monitor zooms smoothly into OS mode first.
  const osInteractive = cameraMode === 'monitorZoom';
  const lampHex = lightingTheme === 'warmSunset' ? '#ffb677' : '#f2c99d';

  return (
    <group
      onClick={(e) => {
        if (e.delta > 6) return;
        if (cameraMode === 'monitorZoom' || cameraMode === 'codeZoom') {
          onCameraModeChange('deskCam');
        } else if (cameraMode === 'deskCam') {
          onCameraModeChange('studioOut');
        } else if (cameraMode === 'studioOut') {
          onCameraModeChange('deskCam');
        }
      }}
    >
      {/* ===================== STUDIO CYCLORAMA, CAST SHADOW CATCHER & CONTACT AO ===================== */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <circleGeometry args={[18, 64]} />
        <meshBasicMaterial
          map={studioFloorTex ?? undefined}
          color={studioFloorTex ? '#ffffff' : '#c8d4e3'}
          toneMapped={false}
        />
      </mesh>

      {/* Dedicated WebGL Directional Cast-Shadow Catcher over the luminous radial floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <circleGeometry args={[9, 48]} />
        <shadowMaterial
          transparent
          opacity={lightingTheme === 'warmSunset' ? 0.24 : 0.2}
          color={lightingTheme === 'warmSunset' ? '#2c1e14' : '#162030'}
        />
      </mesh>

      <ContactShadows
        position={[0, 0.0025, 0.1]}
        frames={1}
        resolution={512}
        opacity={0.56}
        scale={6.8}
        blur={1.85}
        far={2.2}
        color={lightingTheme === 'warmSunset' ? '#2b1d12' : '#141d2b'}
      />

      {/* Subtle sunlit studio dust motes floating in the overhead gallery light */}
      {!reducedMotion && (
        <Sparkles
          position={[0.0, 1.45, 0.1]}
          count={26}
          scale={[3.4, 1.6, 2.2]}
          size={1.6}
          speed={0.16}
          opacity={0.34}
          color={lightingTheme === 'warmSunset' ? '#ffe0ba' : '#ffffff'}
        />
      )}

      {/* ===================== DESK + LEFT DRAWER CABINET ===================== */}
      {/* Wide Chamfered Walnut/Obsidian Tabletop */}
      <RoundedBox
        args={[2.46, 0.046, 1.04]}
        radius={0.014}
        smoothness={4}
        position={[0, 0.74, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#1a1f2b"
          roughness={0.44}
          metalness={0.22}
        />
      </RoundedBox>

      {/* Left 3-Drawer Studio Cabinet (like Henry's left drawer unit) */}
      <group position={[-0.86, 0.36, 0]}>
        <RoundedBox
          args={[0.48, 0.71, 0.86]}
          radius={0.012}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#232a38" roughness={0.52} metalness={0.3} />
        </RoundedBox>
        {[-0.2, 0.02, 0.22].map((dy, idx) => (
          <group key={idx} position={[0, dy, 0.435]}>
            <RoundedBox args={[0.44, 0.19, 0.018]} radius={0.005}>
              <meshStandardMaterial color="#1c222f" roughness={0.48} />
            </RoundedBox>
            {/* Brushed Aluminum Drawer Handle */}
            <mesh position={[0, 0.03, 0.015]}>
              <boxGeometry args={[0.12, 0.012, 0.014]} />
              <meshStandardMaterial color="#8fa4bd" roughness={0.25} metalness={0.85} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Right Brushed Titanium Sled Leg */}
      <mesh position={[1.06, 0.36, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.048, 0.71, 0.84]} />
        <meshStandardMaterial color="#252d3d" roughness={0.32} metalness={0.78} />
      </mesh>

      {/* Wool-Felt Desk Mat */}
      <RoundedBox
        args={[1.18, 0.006, 0.48]}
        radius={0.004}
        position={[0.02, 0.765, 0.16]}
        receiveShadow
      >
        <meshStandardMaterial color="#10131b" roughness={0.88} />
      </RoundedBox>

      {/* Ambient Rear Desk Diffuser Strip */}
      <mesh position={[0, 0.742, -0.522]}>
        <boxGeometry args={[2.3, 0.012, 0.012]} />
        <meshBasicMaterial
          color={lightingTheme === 'warmSunset' ? '#d4a276' : '#9ec1e3'}
        />
      </mesh>

      {/* ===================== CENTER ULTRAWIDE OLED + NXXITHON OS ===================== */}
      <group position={[0.04, 1.18, -0.22]}>
        {/* Monitor Stand Neck & Base */}
        <mesh position={[0, -0.23, -0.065]} castShadow>
          <boxGeometry args={[0.075, 0.36, 0.032]} />
          <meshStandardMaterial color="#232b3b" roughness={0.3} metalness={0.82} />
        </mesh>
        <mesh position={[0, -0.408, -0.02]} receiveShadow castShadow>
          <boxGeometry args={[0.34, 0.012, 0.21]} />
          <meshStandardMaterial color="#1e2534" roughness={0.3} metalness={0.82} />
        </mesh>

        {/* Frameless OLED Bezel Chassis */}
        <RoundedBox
          args={[1.32, 0.76, 0.028]}
          radius={0.012}
          position={[0, 0, -0.018]}
          castShadow
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            if (cameraMode !== 'monitorZoom') {
              onCameraModeChange('monitorZoom');
            }
          }}
          onPointerOver={() => {
            if (cameraMode !== 'monitorZoom') {
              document.body.style.cursor = 'pointer';
            }
          }}
          onPointerOut={() => {
            document.body.style.cursor = '';
          }}
        >
          <meshStandardMaterial color="#0e121b" roughness={0.24} metalness={0.8} />
        </RoundedBox>

        {/* Rear Monitor VESA Hub, Ventilation Ribs & Ambient Halo (clean when viewed from 360° behind) */}
        <RoundedBox
          args={[0.42, 0.24, 0.022]}
          radius={0.008}
          position={[0, -0.02, -0.036]}
          castShadow
        >
          <meshStandardMaterial color="#151a26" roughness={0.34} metalness={0.75} />
        </RoundedBox>
        {[-0.08, -0.04, 0, 0.04, 0.08].map((vx) => (
          <mesh key={vx} position={[vx, 0.14, -0.033]}>
            <boxGeometry args={[0.022, 0.006, 0.004]} />
            <meshStandardMaterial color="#273247" roughness={0.4} metalness={0.6} />
          </mesh>
        ))}
        {/* Subtle Rear Bias-Light Accent Strip */}
        <mesh position={[0, 0.08, -0.034]}>
          <boxGeometry args={[0.48, 0.008, 0.004]} />
          <meshBasicMaterial
            color={lightingTheme === 'warmSunset' ? '#d4a276' : '#9ec1e3'}
          />
        </mesh>

        {/* Subtle Branded Power LED on Bottom-Right Bezel */}
        <mesh position={[0.58, -0.355, -0.002]}>
          <sphereGeometry args={[0.0045, 10, 10]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>

        {/* Soft OLED Screen Bounce Light illuminating keyboard, mug & soundbar */}
        <pointLight
          position={[0, -0.06, 0.22]}
          intensity={0.42}
          distance={1.65}
          decay={1.8}
          color="#fff9f0"
        />

        {/* Henry-Style WebGL NoBlending Alpha Cutout Plane:
            Punches a pixel-accurate transparent window in <Canvas> ONLY where the monitor screen
            is unobstructed by 3D objects, revealing the REAL LIVE NxxithonOS behind <Canvas>! */}
        <mesh
          position={[0, 0.004, -0.003]}
          onClick={(e) => {
            if (e.delta > 6) return;
            e.stopPropagation();
            if (cameraMode !== 'monitorZoom') {
              onCameraModeChange('monitorZoom');
            }
          }}
          onPointerOver={() => {
            if (cameraMode !== 'monitorZoom') {
              document.body.style.cursor = 'pointer';
            }
          }}
          onPointerOut={() => {
            document.body.style.cursor = '';
          }}
        >
          <planeGeometry args={[1.275, 0.728]} />
          <meshBasicMaterial
            color="#000000"
            opacity={0}
            blending={THREE.NoBlending}
            side={THREE.FrontSide}
          />
        </mesh>

        {/* Live Interactive 1120x640 NxxithonOS projected via external DOM portal (active in OS mode) */}
        {htmlPortalRef.current && (
          <Html
            transform
            portal={htmlPortalRef as RefObject<HTMLElement>}
            distanceFactor={0.455}
            position={[0, 0.004, 0.002]}
            style={{
              pointerEvents: osInteractive ? 'auto' : 'none',
            }}
          >
            <div
              ref={monitorScreenGuardRef}
              className="h1-os-front-guard"
              style={{
                pointerEvents: osInteractive ? 'auto' : 'none',
              }}
            >
              <NxxithonDesktopOS
                interactive={osInteractive}
                isMonitorZoomed={cameraMode === 'monitorZoom'}
                audioMuted={audioMuted}
                clockText={clockText}
                onToggleMute={onToggleMute}
                onToggleMonitorZoom={() =>
                  onCameraModeChange(
                    cameraMode === 'monitorZoom' ? 'deskCam' : 'monitorZoom'
                  )
                }
                onMouseDownFoley={onMouseDownFoley}
                onMouseUpFoley={onMouseUpFoley}
              />
            </div>
          </Html>
        )}
      </group>

      {/* ===================== LEFT VERTICAL SCENE.TS MONITOR ===================== */}
      <CodeMonitor
        lines={PORTFOLIO.codeSnippet}
        isFocused={cameraMode === 'codeZoom'}
        reducedMotion={reducedMotion}
        onSelectMonitor={() =>
          onCameraModeChange(
            cameraMode === 'codeZoom' ? 'deskCam' : 'codeZoom'
          )
        }
      />

      {/* ===================== GLASS-SIDE WORKSTATION PC TOWER ===================== */}
      <group position={[0.92, 0.99, -0.14]} rotation={[0, -0.18, 0]}>
        {/* Main Matte-Obsidian Chassis */}
        <RoundedBox
          args={[0.22, 0.45, 0.44]}
          radius={0.012}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#131722" roughness={0.36} metalness={0.68} />
        </RoundedBox>

        {/* Internal Glowing GPU Bar + RAM RGB */}
        <mesh position={[-0.03, -0.02, 0.02]}>
          <boxGeometry args={[0.11, 0.022, 0.26]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>
        <mesh position={[-0.04, 0.09, -0.04]}>
          <boxGeometry args={[0.012, 0.095, 0.008]} />
          <meshBasicMaterial color="#d4a276" />
        </mesh>
        <mesh position={[-0.025, 0.09, -0.04]}>
          <boxGeometry args={[0.012, 0.095, 0.008]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>

        {/* Spinning Dual Front Intake Fans */}
        <mesh
          ref={fan1Ref}
          position={[0, 0.08, 0.222]}
        >
          <torusGeometry args={[0.058, 0.008, 8, 24]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>
        <mesh
          ref={fan2Ref}
          position={[0, -0.08, 0.222]}
        >
          <torusGeometry args={[0.058, 0.008, 8, 24]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>

        {/* Tempered Side Glass Window */}
        <mesh position={[-0.112, 0, 0]} rotation={[0, -Math.PI / 2, 0]}>
          <planeGeometry args={[0.38, 0.39]} />
          <meshPhysicalMaterial
            color="#9ec1e3"
            transparent
            opacity={0.18}
            roughness={0.08}
            metalness={0.1}
          />
        </mesh>
      </group>

      {/* ===================== 3D ROUTED CABLES ===================== */}
      {cables.map((geo, idx) => (
        <mesh key={idx} geometry={geo} castShadow>
          <meshStandardMaterial color="#11141c" roughness={0.6} metalness={0.2} />
        </mesh>
      ))}

      {/* ===================== LOW-PROFILE STUDIO SOUNDBAR (UNDER MONITOR, ZERO CLIPPING) ===================== */}
      <group position={[0.04, 0.782, -0.15]}>
        <RoundedBox args={[0.64, 0.036, 0.068]} radius={0.008} castShadow receiveShadow>
          <meshStandardMaterial color="#151a25" roughness={0.42} metalness={0.5} />
        </RoundedBox>
        {[-0.22, 0.22].map((sx) => (
          <mesh key={sx} position={[sx, 0, 0.035]}>
            <ringGeometry args={[0.007, 0.012, 20]} />
            <meshBasicMaterial color="#d4a276" />
          </mesh>
        ))}
        <mesh position={[0, 0, 0.035]}>
          <boxGeometry args={[0.24, 0.004, 0.002]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>
      </group>

      {/* Developer Sticky Note / Sketchpad beside keyboard */}
      <mesh
        position={[-0.44, 0.77, 0.04]}
        rotation={[-Math.PI / 2, 0, 0.16]}
        receiveShadow
      >
        <planeGeometry args={[0.14, 0.18]} />
        <meshStandardMaterial color="#f2eadc" roughness={0.85} />
      </mesh>
      <mesh
        position={[-0.44, 0.771, 0.0]}
        rotation={[-Math.PI / 2, 0, 0.12]}
      >
        <planeGeometry args={[0.065, 0.065]} />
        <meshStandardMaterial color="#e8b878" roughness={0.8} />
      </mesh>

      {/* ===================== ERGONOMIC ROLLING STUDIO CHAIR ===================== */}
      <group position={[0.24, 0, 0.86]} rotation={[0, -2.62, 0]}>
        {/* 5-Star Caster Base */}
        <mesh position={[0, 0.22, 0]} castShadow>
          <cylinderGeometry args={[0.026, 0.032, 0.34, 16]} />
          <meshStandardMaterial color="#1e2432" roughness={0.3} metalness={0.8} />
        </mesh>
        {[0, 1, 2, 3, 4].map((legIdx) => {
          const angle = (legIdx / 5) * Math.PI * 2;
          return (
            <group key={legIdx} rotation={[0, angle, 0]}>
              <mesh position={[0, 0.065, 0.16]} rotation={[0.12, 0, 0]} castShadow>
                <boxGeometry args={[0.032, 0.024, 0.32]} />
                <meshStandardMaterial color="#252c3d" roughness={0.32} metalness={0.78} />
              </mesh>
              <mesh position={[0, 0.026, 0.31]} rotation={[0, 0, Math.PI / 2]}>
                <cylinderGeometry args={[0.026, 0.026, 0.022, 12]} />
                <meshStandardMaterial color="#11141c" roughness={0.6} />
              </mesh>
            </group>
          );
        })}

        {/* Sculpted Warm Cognac Leather Seat Cushion */}
        <RoundedBox
          args={[0.5, 0.075, 0.48]}
          radius={0.028}
          position={[0, 0.43, 0]}
          castShadow
          receiveShadow
        >
          <meshStandardMaterial color="#7c4e32" roughness={0.56} />
        </RoundedBox>

        {/* Curved Spine & Ergonomic Backrest */}
        <mesh position={[0, 0.68, -0.24]} rotation={[-0.1, 0, 0]} castShadow>
          <boxGeometry args={[0.055, 0.52, 0.035]} />
          <meshStandardMaterial color="#222938" roughness={0.35} metalness={0.75} />
        </mesh>
        <RoundedBox
          args={[0.46, 0.54, 0.065]}
          radius={0.028}
          position={[0, 0.78, -0.21]}
          rotation={[-0.08, 0, 0]}
          castShadow
        >
          <meshStandardMaterial color="#7c4e32" roughness={0.56} />
        </RoundedBox>

        {/* Left & Right T-Armrests */}
        {[-0.27, 0.27].map((ax) => (
          <group key={ax} position={[ax, 0.56, -0.02]}>
            <mesh position={[0, -0.06, 0]}>
              <boxGeometry args={[0.024, 0.16, 0.035]} />
              <meshStandardMaterial color="#222938" roughness={0.35} metalness={0.75} />
            </mesh>
            <RoundedBox args={[0.065, 0.024, 0.24]} radius={0.008} position={[0, 0.03, 0]}>
              <meshStandardMaterial color="#161922" roughness={0.5} />
            </RoundedBox>
          </group>
        ))}
      </group>

      {/* ===================== ARCHITECTURAL POTTED PLANT ===================== */}
      <group position={[-1.46, 0, -0.32]}>
        <mesh position={[0, 0.21, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.2, 0.15, 0.42, 24]} />
          <meshStandardMaterial color="#ebeae6" roughness={0.58} />
        </mesh>
        <mesh position={[0, 0.41, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.185, 20]} />
          <meshStandardMaterial color="#2c221b" roughness={0.9} />
        </mesh>
        {/* Sculpted Tropical Leaves */}
        {[0, 1, 2, 3, 4, 5].map((li) => {
          const ang = (li / 6) * Math.PI * 2 + 0.3;
          return (
            <group key={li} position={[0, 0.42, 0]} rotation={[0.38, ang, 0]}>
              <mesh position={[0, 0.26, 0.08]} scale={[0.55, 1.35, 0.12]} castShadow>
                <sphereGeometry args={[0.16, 12, 12]} />
                <meshStandardMaterial color="#3c7a5c" roughness={0.48} />
              </mesh>
            </group>
          );
        })}
      </group>

      {/* ===================== KEYBOARD, MOUSE & SIGNATURE NXXITHON PROPS ===================== */}
      <MechanicalKeyboard
        onKeyAudioTick={onKeystrokeFoley}
        reducedMotion={reducedMotion}
      />

      {/* Wireless Mouse */}
      <group position={[0.31, 0.78, 0.19]} rotation={[0, -0.08, 0]}>
        <RoundedBox args={[0.06, 0.028, 0.105]} radius={0.014} castShadow>
          <meshStandardMaterial color="#171b24" roughness={0.35} metalness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.015, -0.022]}>
          <boxGeometry args={[0.008, 0.006, 0.022]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>
      </group>

      {/* Signature Rectangular Glasses */}
      <group position={[-0.32, 0.774, 0.24]} rotation={[0, 0.42, 0]}>
        {[-0.036, 0.036].map((gx) => (
          <group key={gx} position={[gx, 0, 0]}>
            <mesh rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.026, 0.0035, 8, 20]} />
              <meshStandardMaterial color="#1f2026" roughness={0.25} metalness={0.5} />
            </mesh>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.024, 18]} />
              <meshPhysicalMaterial
                color="#9ec1e3"
                transparent
                opacity={0.24}
                roughness={0.05}
              />
            </mesh>
          </group>
        ))}
        <mesh>
          <boxGeometry args={[0.022, 0.004, 0.004]} />
          <meshStandardMaterial color="#1f2026" roughness={0.3} />
        </mesh>
      </group>

      {/* Steaming Coffee Mug */}
      <group position={[0.5, 0.812, 0.1]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.042, 0.038, 0.09, 20]} />
          <meshStandardMaterial color="#e8ecf2" roughness={0.35} />
        </mesh>
        <mesh position={[0.044, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.023, 0.006, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#e8ecf2" roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.038, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.036, 18]} />
          <meshStandardMaterial color="#3b2314" roughness={0.2} />
        </mesh>
        <group ref={steamRef} position={[0, 0.045, 0]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, i * 0.04, 0]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial color="#dce8f5" transparent opacity={0.22} />
            </mesh>
          ))}
        </group>
      </group>

      {/* Sculpted Architectural Dome Table Lamp on front-left desk corner (click to toggle lighting theme) */}
      <group
        position={[-1.04, 0.765, 0.28]}
        onClick={(e) => {
          e.stopPropagation();
          onToggleLighting();
        }}
        onPointerOver={() => {
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = '';
        }}
      >
        {/* Weighted Matte-Obsidian Base + Brushed-Brass Collar */}
        <mesh position={[0, 0.012, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.064, 0.072, 0.024, 28]} />
          <meshStandardMaterial color="#161b26" roughness={0.34} metalness={0.75} />
        </mesh>
        <mesh position={[0, 0.026, 0]}>
          <cylinderGeometry args={[0.018, 0.024, 0.012, 20]} />
          <meshStandardMaterial color="#c89d6c" roughness={0.28} metalness={0.86} />
        </mesh>

        {/* Solid Brushed-Brass Center Stem (physically seated inside base & dome) */}
        <mesh position={[0, 0.135, 0]} castShadow>
          <cylinderGeometry args={[0.009, 0.011, 0.215, 16]} />
          <meshStandardMaterial color="#c89d6c" roughness={0.26} metalness={0.88} />
        </mesh>

        {/* Matte-Obsidian Hemispherical Dome Shade + Top Brass Finial */}
        <mesh position={[0, 0.215, 0]} castShadow>
          <sphereGeometry args={[0.115, 32, 20, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
          <meshStandardMaterial
            color="#151a24"
            roughness={0.32}
            metalness={0.72}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0, 0.332, 0]}>
          <cylinderGeometry args={[0.012, 0.016, 0.012, 16]} />
          <meshStandardMaterial color="#c89d6c" roughness={0.25} metalness={0.9} />
        </mesh>

        {/* Warm/Cool Frosted Diffuser Glowing Flush Under Dome Rim */}
        <mesh position={[0, 0.214, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.106, 28]} />
          <meshBasicMaterial color={lampHex} />
        </mesh>
        <pointLight
          position={[0, 0.18, 0]}
          intensity={lightingTheme === 'warmSunset' ? 2.6 : 1.6}
          distance={2.8}
          color={lampHex}
        />
      </group>

      {/* Signature Matte-Black Crossbody Messenger Bag leaning by right leg */}
      <group position={[1.28, 0.18, 0.14]} rotation={[0.06, -0.38, 0.14]}>
        <RoundedBox args={[0.16, 0.34, 0.38]} radius={0.028} castShadow receiveShadow>
          <meshStandardMaterial color="#13161e" roughness={0.7} metalness={0.14} />
        </RoundedBox>
        <RoundedBox
          args={[0.168, 0.19, 0.39]}
          radius={0.024}
          position={[0.008, 0.06, 0]}
          castShadow
        >
          <meshStandardMaterial color="#0d0f15" roughness={0.68} />
        </RoundedBox>
        <mesh position={[0.09, -0.02, 0.06]}>
          <boxGeometry args={[0.018, 0.048, 0.036]} />
          <meshStandardMaterial color="#6e7c94" roughness={0.3} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
}
