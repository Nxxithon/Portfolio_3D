import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface CodeMonitorProps {
  lines: string[];
  isFocused: boolean;
  reducedMotion: boolean;
  onSelectMonitor: () => void;
}

const EXTENDED_SHADER_LINES = [
  '',
  '// Stage 2: Curl-noise + refractive IOR',
  'const glass = { ior: 1.42, dispersion: 0.06 };',
  'const portals = mountMeshPortals(projects);',
  'requestAnimationFrame(stepSimulation);',
];

function drawVerticalIde(
  ctx: CanvasRenderingContext2D,
  allLines: string[],
  visibleChars: number,
  caretOn: boolean
): void {
  const W = 768;
  const H = 1280;
  ctx.clearRect(0, 0, W, H);

  ctx.fillStyle = '#090d16';
  ctx.fillRect(0, 0, W, H);

  // Subtle top editor bar
  ctx.fillStyle = '#111827';
  ctx.fillRect(0, 0, W, 64);

  const dots = ['#d4a276', '#9ec1e3', '#4a6b8a'];
  dots.forEach((c, i) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(36 + i * 24, 32, 7, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillStyle = '#9ec1e3';
  ctx.fillText('scene.ts — Live Context', 126, 40);

  ctx.font = '400 24px "JetBrains Mono", monospace';
  let rem = visibleChars;
  let caretX = 88;
  let caretY = 128;

  allLines.forEach((line, idx) => {
    const y = 128 + idx * 52;
    ctx.fillStyle = '#3e516b';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 26, y);

    const slice = line.slice(0, Math.max(0, rem));
    rem -= line.length;

    if (line.trim().startsWith('//')) {
      ctx.fillStyle = '#627996';
    } else if (
      line.includes('export ') ||
      line.includes('const ') ||
      line.includes('requestAnimationFrame')
    ) {
      ctx.fillStyle = '#9ec1e3';
    } else if (line.includes('"') || line.includes('1.42')) {
      ctx.fillStyle = '#d4a276';
    } else {
      ctx.fillStyle = '#e2ecf7';
    }

    ctx.fillText(slice, 84, y);

    if (rem <= 0 && rem > -line.length - 1) {
      caretX = 84 + ctx.measureText(slice).width + 4;
      caretY = y;
    } else if (idx === allLines.length - 1 && rem >= 0) {
      caretX = 84 + ctx.measureText(slice).width + 4;
      caretY = y;
    }
  });

  if (caretOn) {
    ctx.fillStyle = '#9ec1e3';
    ctx.fillRect(caretX, caretY - 22, 12, 27);
  }

  // Telemetry footer inside vertical monitor
  ctx.fillStyle = '#0e1524';
  ctx.fillRect(0, H - 140, W, 140);
  ctx.strokeStyle = 'rgba(158, 193, 227, 0.22)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, H - 118, W - 48, 92);

  ctx.font = '500 20px "JetBrains Mono", monospace';
  ctx.fillStyle = '#d4a276';
  ctx.fillText('GPU TELEMETRY // ACTIVE', 48, H - 80);
  ctx.fillStyle = '#9ec1e3';
  ctx.fillText('curl_particles: 16,384  ·  portals: 4  ·  60 FPS', 48, H - 46);
}

/**
 * Left-hand 9:16 Vertical Portrait Studio Coding Display mounted beside the
 * Ultrawide OLED, keeping the beloved live-typing `scene.ts` context panel
 * anchored physically on the modern developer desk.
 */
export function CodeMonitor({
  lines,
  isFocused,
  reducedMotion,
  onSelectMonitor,
}: CodeMonitorProps) {
  const fullLines = useMemo(() => [...lines, ...EXTENDED_SHADER_LINES], [lines]);
  const totalChars = useMemo(
    () => fullLines.reduce((acc, l) => acc + l.length, 0),
    [fullLines]
  );
  const lastStateRef = useRef('');

  const bundle = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 1280;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    drawVerticalIde(ctx, fullLines, totalChars, true);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return { ctx, texture };
  }, [fullLines, totalChars]);

  useEffect(() => {
    return () => {
      bundle?.texture.dispose();
    };
  }, [bundle]);

  useFrame((state) => {
    if (!bundle) return;
    const t = state.clock.elapsedTime;
    const typeSpan = totalChars / 32;
    const cycle = typeSpan + 5.0;
    const localT = t % cycle;
    const chars = reducedMotion
      ? totalChars
      : Math.min(totalChars, Math.floor(localT * 32));
    const caret = reducedMotion ? true : Math.floor(t * 2.2) % 2 === 0;
    const key = `${chars}:${caret ? 1 : 0}`;

    if (lastStateRef.current !== key) {
      lastStateRef.current = key;
      drawVerticalIde(bundle.ctx, fullLines, chars, caret);
      bundle.texture.needsUpdate = true;
    }
  });

  if (!bundle) return null;

  return (
    <group
      position={[-0.92, 1.19, -0.06]}
      rotation={[0, 0.38, 0]}
      onClick={(e) => {
        e.stopPropagation();
        onSelectMonitor();
      }}
      onPointerOver={() => {
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
      }}
    >
      {/* Articulated Monitor Arm Pillar */}
      <mesh position={[-0.08, -0.22, -0.08]} castShadow>
        <cylinderGeometry args={[0.018, 0.022, 0.44, 16]} />
        <meshStandardMaterial color="#1b2230" roughness={0.35} metalness={0.75} />
      </mesh>

      {/* Frameless Anodized Chassis */}
      <mesh position={[0, 0, -0.014]} castShadow>
        <boxGeometry args={[0.46, 0.76, 0.022]} />
        <meshStandardMaterial color="#0f131c" roughness={0.28} metalness={0.78} />
      </mesh>

      {/* Subtle Bloom-Catching Rim Highlight */}
      <mesh position={[0, 0, -0.002]}>
        <planeGeometry args={[0.448, 0.748]} />
        <meshBasicMaterial
          color={isFocused ? '#d4a276' : '#9ec1e3'}
          transparent
          opacity={isFocused ? 0.85 : 0.42}
        />
      </mesh>

      {/* High-DPI Vertical Code Screen */}
      <mesh position={[0, 0, 0.001]}>
        <planeGeometry args={[0.44, 0.74]} />
        <meshBasicMaterial map={bundle.texture} />
      </mesh>
    </group>
  );
}
