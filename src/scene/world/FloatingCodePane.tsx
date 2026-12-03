import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FloatingCodePaneProps {
  lines: string[];
  scrollProgress: number;
  reducedMotion: boolean;
}

function drawCodeEditor(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  visibleChars: number,
  caretOn: boolean
): void {
  const W = 1024;
  const H = 640;
  ctx.clearRect(0, 0, W, H);

  // Deep obsidian-glass terminal surface
  ctx.fillStyle = 'rgba(10, 14, 23, 0.94)';
  ctx.fillRect(0, 0, W, H);

  // Luminous outer border
  ctx.strokeStyle = 'rgba(158, 193, 227, 0.42)';
  ctx.lineWidth = 3;
  ctx.strokeRect(2, 2, W - 4, H - 4);

  // Top IDE tab bar
  ctx.fillStyle = 'rgba(158, 193, 227, 0.08)';
  ctx.fillRect(2, 2, W - 4, 56);

  const dotColors = ['#d4a276', '#9ec1e3', '#4a6b8a'];
  dotColors.forEach((c, idx) => {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(34 + idx * 24, 30, 6.5, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.font = '500 21px "JetBrains Mono", monospace';
  ctx.fillStyle = '#a8c2dc';
  ctx.fillText('scene.ts  ·  TypeScript / GLSL', 124, 37);

  // Code body with live typewriter slice + blinking caret
  ctx.font = '400 25px "JetBrains Mono", monospace';
  let remaining = visibleChars;
  let caretX = 92;
  let caretY = 118;

  lines.forEach((fullLine, idx) => {
    const y = 118 + idx * 46;
    // Line number gutter
    ctx.fillStyle = '#475c75';
    ctx.fillText(String(idx + 1).padStart(2, '0'), 32, y);

    const shown = fullLine.slice(0, Math.max(0, remaining));
    remaining -= fullLine.length;

    if (fullLine.trim().startsWith('//')) {
      ctx.fillStyle = '#6f87a0';
    } else if (
      fullLine.includes('export const') ||
      fullLine.includes('renderWorld')
    ) {
      ctx.fillStyle = '#9ec1e3';
    } else if (fullLine.includes('"')) {
      ctx.fillStyle = '#d4a276';
    } else {
      ctx.fillStyle = '#e4edf7';
    }

    ctx.fillText(shown, 92, y);

    if (remaining <= 0 && remaining > -fullLine.length - 1 && shown.length <= fullLine.length) {
      caretX = 92 + ctx.measureText(shown).width + 3;
      caretY = y;
    } else if (idx === lines.length - 1 && remaining >= 0) {
      caretX = 92 + ctx.measureText(shown).width + 3;
      caretY = y;
    }
  });

  if (caretOn) {
    ctx.fillStyle = '#9ec1e3';
    ctx.fillRect(caretX, caretY - 22, 12, 26);
  }

  // Bottom IDE status bar
  ctx.fillStyle = 'rgba(158, 193, 227, 0.07)';
  ctx.fillRect(2, H - 46, W - 4, 44);
  ctx.font = '400 18px "JetBrains Mono", monospace';
  ctx.fillStyle = '#7e99b5';
  ctx.fillText('main*  ·  thin-film.glsl  ·  60 FPS  ·  WebGL2', 32, H - 17);
}

/**
 * Translucent 3D holographic IDE code panel beside Nxxithon's voxel character.
 * Features live typewriter code playback, blinking cursor, bloom-catching rim,
 * and subtle pointer-reactive 3D tilt.
 */
export function FloatingCodePane({
  lines,
  scrollProgress,
  reducedMotion,
}: FloatingCodePaneProps) {
  const groupRef = useRef<THREE.Group>(null);
  const drawStateRef = useRef({ lastKey: '' });

  const totalChars = useMemo(
    () => lines.reduce((sum, l) => sum + l.length, 0),
    [lines]
  );

  const canvasBundle = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 1024;
    canvas.height = 640;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    drawCodeEditor(ctx, lines, totalChars, true);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.anisotropy = 4;
    texture.needsUpdate = true;
    return { ctx, texture };
  }, [lines, totalChars]);

  useEffect(() => {
    return () => {
      canvasBundle?.texture.dispose();
    };
  }, [canvasBundle]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (canvasBundle) {
      // Type at ~28 chars/sec, pause for 4.5s at full snippet, then loop cleanly
      const typeDuration = totalChars / 28;
      const cycle = typeDuration + 4.5;
      const localT = t % cycle;
      const visibleChars = reducedMotion
        ? totalChars
        : Math.min(totalChars, Math.floor(localT * 28));
      const caretOn = reducedMotion ? true : Math.floor(t * 2.2) % 2 === 0;
      const key = `${visibleChars}:${caretOn ? 1 : 0}`;

      if (drawStateRef.current.lastKey !== key) {
        drawStateRef.current.lastKey = key;
        drawCodeEditor(canvasBundle.ctx, lines, visibleChars, caretOn);
        canvasBundle.texture.needsUpdate = true;
      }
    }

    if (groupRef.current) {
      const hoverY = reducedMotion ? 0 : Math.sin(t * 1.15) * 0.045;
      groupRef.current.position.y = 1.48 + hoverY;

      const pointerYaw = reducedMotion ? 0 : state.pointer.x * 0.08;
      const pointerPitch = reducedMotion ? 0 : -state.pointer.y * 0.06;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(
        groupRef.current.rotation.y,
        -0.34 + scrollProgress * 0.25 + pointerYaw,
        dt * 4
      );
      groupRef.current.rotation.x = THREE.MathUtils.lerp(
        groupRef.current.rotation.x,
        0.04 + pointerPitch,
        dt * 4
      );
    }
  });

  if (!canvasBundle) return null;

  return (
    <group ref={groupRef} position={[1.18, 1.48, -0.58]} rotation={[0.04, -0.34, 0]}>
      {/* Subtle dark glass backing slab */}
      <mesh position={[0, 0, -0.018]}>
        <boxGeometry args={[1.34, 0.85, 0.022]} />
        <meshStandardMaterial
          color="#0d1320"
          roughness={0.25}
          metalness={0.65}
        />
      </mesh>

      {/* Subtle bloom-catching sky-blue edge halo */}
      <mesh position={[0, 0, -0.005]}>
        <planeGeometry args={[1.32, 0.83]} />
        <meshBasicMaterial color="#9ec1e3" transparent opacity={0.38} />
      </mesh>

      {/* High-DPI live-typing IDE canvas screen */}
      <mesh>
        <planeGeometry args={[1.3, 0.81]} />
        <meshBasicMaterial
          map={canvasBundle.texture}
          transparent
          opacity={0.94}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
