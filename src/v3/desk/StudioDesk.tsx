import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { PORTFOLIO, type ProjectItem } from '../../data/portfolio';
import type { DeskFocusMode, StudioLightingTheme } from './deskState';
import { MechanicalKeyboard } from './MechanicalKeyboard';
import { CodeMonitor } from './CodeMonitor';
import { NxxithonOS } from './NxxithonOS';

interface StudioDeskProps {
  focusMode: DeskFocusMode;
  lightingTheme: StudioLightingTheme;
  reducedMotion: boolean;
  onFocusModeChange: (mode: DeskFocusMode) => void;
  onToggleLighting: () => void;
  onLaunchPortal: (project: ProjectItem) => void;
  onKeyAudioTick?: () => void;
}

/**
 * Stage 1: Modern Spatial Developer Studio Desk.
 * Houses the frameless Ultrawide OLED running NxxithonOS, vertical `scene.ts`
 * CodeMonitor, interactive 65% MechanicalKeyboard, clickable task lamp, and
 * Nxxithon's signature character props (rectangular glasses & black messenger bag).
 */
export function StudioDesk({
  focusMode,
  lightingTheme,
  reducedMotion,
  onFocusModeChange,
  onToggleLighting,
  onLaunchPortal,
  onKeyAudioTick,
}: StudioDeskProps) {
  const steamRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!steamRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    steamRef.current.children.forEach((child, idx) => {
      const phase = (t * 0.55 + idx * 0.33) % 1;
      child.position.y = 0.04 + phase * 0.12;
      child.position.x = Math.sin(t * 2 + idx) * 0.008;
      child.scale.setScalar((1 - phase) * 0.8 + 0.2);
    });
  });

  const lampColor = lightingTheme === 'warmSunset' ? '#ffb878' : '#f3c89b';

  return (
    <group position={[0, 0, 0]}>
      {/* ===================== DESK ARCHITECTURE ===================== */}
      {/* Chamfered Dark Obsidian-Walnut Desk Slab */}
      <RoundedBox
        args={[2.36, 0.048, 0.98]}
        radius={0.014}
        smoothness={4}
        position={[0, 0.74, 0]}
        castShadow
        receiveShadow
      >
        <meshStandardMaterial
          color="#151923"
          roughness={0.42}
          metalness={0.28}
        />
      </RoundedBox>

      {/* Soft Matte Wool/Leather Desk Mat */}
      <RoundedBox
        args={[1.18, 0.006, 0.46]}
        radius={0.003}
        position={[0.04, 0.766, 0.14]}
        receiveShadow
      >
        <meshStandardMaterial color="#0d1017" roughness={0.86} metalness={0.05} />
      </RoundedBox>

      {/* Minimalist Brushed Dark-Titanium Sled Legs */}
      {[-1.02, 1.02].map((lx) => (
        <group key={lx} position={[lx, 0.36, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.045, 0.72, 0.78]} />
            <meshStandardMaterial
              color="#1d2432"
              roughness={0.32}
              metalness={0.78}
            />
          </mesh>
        </group>
      ))}

      {/* Subtle Ambient Rear Desk LED Strip (Sky-Blue + Warm Amber) */}
      <mesh position={[0, 0.742, -0.492]}>
        <boxGeometry args={[2.2, 0.012, 0.012]} />
        <meshBasicMaterial
          color={lightingTheme === 'warmSunset' ? '#d4a276' : '#9ec1e3'}
        />
      </mesh>

      {/* ===================== CENTER ULTRAWIDE OLED + NXXITHON OS ===================== */}
      <group position={[0.06, 1.18, -0.22]}>
        {/* Brushed Stand Neck & Weighted Base */}
        <mesh position={[0, -0.24, -0.06]} castShadow>
          <boxGeometry args={[0.07, 0.36, 0.03]} />
          <meshStandardMaterial color="#1e2534" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, -0.41, -0.02]} receiveShadow castShadow>
          <boxGeometry args={[0.34, 0.012, 0.2]} />
          <meshStandardMaterial color="#1a202e" roughness={0.3} metalness={0.8} />
        </mesh>

        {/* Frameless 21:9 Ultrawide OLED Panel Chassis */}
        <RoundedBox
          args={[1.28, 0.73, 0.026]}
          radius={0.01}
          position={[0, 0, -0.016]}
          castShadow
          onClick={(e) => {
            e.stopPropagation();
            if (focusMode !== 'osMonitor') {
              onFocusModeChange('osMonitor');
            }
          }}
          onPointerOver={() => {
            if (focusMode !== 'osMonitor') {
              document.body.style.cursor = 'pointer';
            }
          }}
          onPointerOut={() => {
            document.body.style.cursor = '';
          }}
        >
          <meshStandardMaterial color="#0b0e15" roughness={0.22} metalness={0.82} />
        </RoundedBox>

        {/* Glowing OLED Backlight Bezel Halo */}
        <mesh position={[0, 0, -0.002]}>
          <planeGeometry args={[1.255, 0.706]} />
          <meshBasicMaterial
            color={focusMode === 'osMonitor' ? '#9ec1e3' : '#3a5575'}
            transparent
            opacity={focusMode === 'osMonitor' ? 0.85 : 0.45}
          />
        </mesh>

        {/* Interactive 3D-Projected NxxithonOS */}
        <Html
          transform
          distanceFactor={0.515}
          position={[0, 0, 0.002]}
          zIndexRange={[10, 0]}
        >
          <NxxithonOS
            isFocused={focusMode === 'osMonitor'}
            lightingTheme={lightingTheme}
            onExitFocus={() => onFocusModeChange('overview')}
            onToggleLighting={onToggleLighting}
            onLaunchPortal={onLaunchPortal}
          />
        </Html>
      </group>

      {/* ===================== LEFT VERTICAL SCENE.TS CODE MONITOR ===================== */}
      <CodeMonitor
        lines={PORTFOLIO.codeSnippet}
        isFocused={focusMode === 'codeMonitor'}
        reducedMotion={reducedMotion}
        onSelectMonitor={() =>
          onFocusModeChange(
            focusMode === 'codeMonitor' ? 'overview' : 'codeMonitor'
          )
        }
      />

      {/* ===================== 65% MECHANICAL KEYBOARD & MOUSE ===================== */}
      <MechanicalKeyboard
        onKeyAudioTick={onKeyAudioTick}
        reducedMotion={reducedMotion}
      />

      {/* Ergonomic Matte-Black Wireless Mouse */}
      <group position={[0.32, 0.78, 0.18]} rotation={[0, -0.08, 0]}>
        <RoundedBox args={[0.062, 0.028, 0.108]} radius={0.014} castShadow>
          <meshStandardMaterial color="#171b24" roughness={0.35} metalness={0.3} />
        </RoundedBox>
        <mesh position={[0, 0.015, -0.022]}>
          <boxGeometry args={[0.008, 0.006, 0.022]} />
          <meshBasicMaterial color="#9ec1e3" />
        </mesh>
      </group>

      {/* ===================== SIGNATURE NXXITHON PROPS ===================== */}
      {/* 1. Your Rectangular Glasses resting casually on the desk mat */}
      <group position={[-0.36, 0.775, 0.22]} rotation={[0, 0.42, 0]}>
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
        {/* Bridge & Folded Temple Arms */}
        <mesh position={[0, 0, 0]}>
          <boxGeometry args={[0.022, 0.004, 0.004]} />
          <meshStandardMaterial color="#1f2026" roughness={0.3} />
        </mesh>
        <mesh position={[-0.062, 0, -0.045]} rotation={[0, 0.15, 0]}>
          <boxGeometry args={[0.004, 0.004, 0.09]} />
          <meshStandardMaterial color="#1f2026" roughness={0.3} />
        </mesh>
        <mesh position={[0.062, 0, -0.045]} rotation={[0, -0.15, 0]}>
          <boxGeometry args={[0.004, 0.004, 0.09]} />
          <meshStandardMaterial color="#1f2026" roughness={0.3} />
        </mesh>
      </group>

      {/* 2. Matte Ceramic Espresso/Coffee Mug with Rising Steam */}
      <group position={[0.52, 0.815, 0.08]}>
        <mesh castShadow>
          <cylinderGeometry args={[0.042, 0.038, 0.092, 20]} />
          <meshStandardMaterial color="#1b202b" roughness={0.55} />
        </mesh>
        <mesh position={[0.045, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.024, 0.006, 8, 16, Math.PI]} />
          <meshStandardMaterial color="#1b202b" roughness={0.55} />
        </mesh>
        <mesh position={[0, 0.038, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.037, 18]} />
          <meshStandardMaterial color="#3b2314" roughness={0.2} />
        </mesh>
        <group ref={steamRef} position={[0, 0.045, 0]}>
          {[0, 1, 2].map((i) => (
            <mesh key={i} position={[0, i * 0.04, 0]}>
              <sphereGeometry args={[0.012, 8, 8]} />
              <meshBasicMaterial color="#dce8f5" transparent opacity={0.18} />
            </mesh>
          ))}
        </group>
      </group>

      {/* 3. Architectural Cantilevered Task Lamp (Click to Toggle Studio Theme!) */}
      <group
        position={[0.92, 0.765, -0.22]}
        rotation={[0, -0.45, 0]}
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
        <mesh position={[0, 0.01, 0]} castShadow>
          <cylinderGeometry args={[0.075, 0.082, 0.02, 24]} />
          <meshStandardMaterial color="#161b26" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[0, 0.28, -0.03]} rotation={[0.12, 0, 0]} castShadow>
          <cylinderGeometry args={[0.01, 0.012, 0.56, 12]} />
          <meshStandardMaterial color="#232b3b" roughness={0.3} metalness={0.8} />
        </mesh>
        <mesh position={[-0.14, 0.54, 0.08]} rotation={[0.3, 0, 1.35]} castShadow>
          <cylinderGeometry args={[0.012, 0.012, 0.34, 12]} />
          <meshStandardMaterial color="#232b3b" roughness={0.3} metalness={0.8} />
        </mesh>
        {/* Glowing Lamp Bar Emitter */}
        <mesh position={[-0.24, 0.51, 0.14]} rotation={[0.3, 0, 0.18]}>
          <boxGeometry args={[0.18, 0.016, 0.036]} />
          <meshBasicMaterial color={lampColor} />
        </mesh>
        <pointLight
          position={[-0.24, 0.46, 0.14]}
          intensity={lightingTheme === 'warmSunset' ? 3.2 : 1.85}
          distance={3.5}
          color={lampColor}
        />
      </group>

      {/* 4. Signature Matte-Black Crossbody Messenger Bag leaning by right leg */}
      <group position={[1.22, 0.18, 0.12]} rotation={[0.06, -0.35, 0.14]}>
        <RoundedBox args={[0.16, 0.34, 0.38]} radius={0.028} castShadow receiveShadow>
          <meshStandardMaterial color="#14161c" roughness={0.72} metalness={0.12} />
        </RoundedBox>
        {/* Messenger Flap & Matte Buckle */}
        <RoundedBox
          args={[0.168, 0.19, 0.39]}
          radius={0.024}
          position={[0.008, 0.06, 0]}
          castShadow
        >
          <meshStandardMaterial color="#0e1015" roughness={0.68} />
        </RoundedBox>
        <mesh position={[0.09, -0.02, 0.06]}>
          <boxGeometry args={[0.018, 0.048, 0.036]} />
          <meshStandardMaterial color="#3b4252" roughness={0.3} metalness={0.8} />
        </mesh>
      </group>
    </group>
  );
}
