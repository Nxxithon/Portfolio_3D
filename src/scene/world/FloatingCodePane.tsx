import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface FloatingCodePaneProps {
  lines: string[];
  scrollProgress: number;
  reducedMotion: boolean;
}

/**
 * Translucent 3D holographic IDE code panel rendered via a crisp CanvasTexture,
 * adding a subtle creative-programmer signature beside the stylized avatar.
 */
export function FloatingCodePane({
  lines,
  scrollProgress,
  reducedMotion,
}: FloatingCodePaneProps) {
  const groupRef = useRef<THREE.Group>(null);

  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 480;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Dark translucent terminal surface
    ctx.fillStyle = 'rgba(12, 16, 25, 0.92)';
    ctx.fillRect(0, 0, 768, 480);

    // Subtle border
    ctx.strokeStyle = 'rgba(158, 193, 227, 0.28)';
    ctx.lineWidth = 3;
    ctx.strokeRect(2, 2, 764, 476);

    // Minimal editor header bar
    ctx.fillStyle = 'rgba(158, 193, 227, 0.07)';
    ctx.fillRect(2, 2, 764, 44);

    // Window dots
    const dotColors = ['#d4a276', '#9ec1e3', '#4a6b8a'];
    dotColors.forEach((c, idx) => {
      ctx.fillStyle = c;
      ctx.beginPath();
      ctx.arc(28 + idx * 20, 24, 5.5, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.font = '500 17px "JetBrains Mono", monospace';
    ctx.fillStyle = '#8aa3bc';
    ctx.fillText('scene.ts — TypeScript · GLSL', 102, 30);

    // Syntax-highlighted code lines
    ctx.font = '400 20px "JetBrains Mono", monospace';
    lines.forEach((line, idx) => {
      const y = 92 + idx * 36;
      // Line number
      ctx.fillStyle = '#475a70';
      ctx.fillText(String(idx + 1).padStart(2, '0'), 24, y);

      if (line.trim().startsWith('//')) {
        ctx.fillStyle = '#6c8299';
      } else if (line.includes('export const') || line.includes('renderWorld')) {
        ctx.fillStyle = '#9ec1e3';
      } else if (line.includes('"')) {
        ctx.fillStyle = '#d4a276';
      } else {
        ctx.fillStyle = '#dce6f2';
      }
      ctx.fillText(line, 68, y);
    });

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return tex;
  }, [lines]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const hoverY = reducedMotion ? 0 : Math.sin(t * 1.1) * 0.04;
    groupRef.current.position.y = 1.48 + hoverY;
    // Gently brighten/shift orientation across chapters
    groupRef.current.rotation.y = -0.34 + scrollProgress * 0.25;
  });

  if (!texture) return null;

  return (
    <group ref={groupRef} position={[1.18, 1.48, -0.58]} rotation={[0.04, -0.34, 0]}>
      <mesh>
        <planeGeometry args={[1.28, 0.8]} />
        <meshBasicMaterial
          map={texture}
          transparent
          opacity={0.86}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}
