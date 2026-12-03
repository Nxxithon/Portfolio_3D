import * as THREE from 'three';
import type { AvatarExpression } from '../../data/portfolio';

export interface FaceTextureController {
  texture: THREE.CanvasTexture;
  update: (expression: AvatarExpression, blinkAmount: number) => void;
  dispose: () => void;
}

/**
 * Draws a crisp 32x32 pixel-art facial expression onto a 2D canvas context
 * matching the turnaround sheet's three expressions (Neutral, Warm Smile, Amused Smirk).
 */
export function renderFaceToContext(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  expression: AvatarExpression,
  blinkAmount: number
): void {
  const blink = Number.isFinite(blinkAmount)
    ? Math.max(0, Math.min(1, blinkAmount))
    : 0;

  ctx.clearRect(0, 0, width, height);

  const px = width / 32;
  const py = height / 32;

  const rect = (x: number, y: number, w: number, h: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(x * px), Math.round(y * py), Math.ceil(w * px), Math.ceil(h * py));
  };

  // Subtle pixel blush
  const blushColor =
    expression === 'warmSmile' ? 'rgba(214, 118, 92, 0.34)' : 'rgba(214, 118, 92, 0.16)';
  rect(4, 18, 4, 2, blushColor);
  rect(24, 18, 4, 2, blushColor);

  // Eyebrows (dark navy-black)
  const brow = '#191e2b';
  if (expression === 'warmSmile') {
    rect(5, 9, 6, 1, brow);
    rect(6, 8, 4, 1, brow);
    rect(21, 9, 6, 1, brow);
    rect(22, 8, 4, 1, brow);
  } else if (expression === 'amusedSmirk') {
    // Left brow flat, right brow arched
    rect(5, 10, 6, 1, brow);
    rect(21, 9, 2, 1, brow);
    rect(23, 8, 3, 1, brow);
    rect(26, 9, 2, 1, brow);
  } else {
    rect(5, 10, 6, 1, brow);
    rect(21, 10, 6, 1, brow);
  }

  // Pixel Eyes (left & right)
  const eyeXs = [6, 21];
  for (const ex of eyeXs) {
    if (blink > 0.7) {
      rect(ex, 15, 5, 1, '#141720');
    } else {
      const topY = expression === 'amusedSmirk' ? 13 : 12;
      const eyeH = expression === 'amusedSmirk' ? 3 : 4;
      // Upper lash
      rect(ex, topY, 5, 1, '#141720');
      // Sclera
      rect(ex, topY + 1, 5, eyeH - 1, '#f4f6fa');
      // Iris
      rect(ex + 1, topY + 1, 3, eyeH - 1, '#261e1c');
      // Crisp pixel eye highlight
      rect(ex + 1, topY + 1, 1, 1, '#ffffff');
    }
  }

  // Pixel nose shadow
  rect(15, 18, 2, 2, '#b07b52');
  rect(15, 20, 1, 1, '#9c6a44');

  // Mouth (expression-specific crisp pixel art)
  const mouthLine = '#3d2519';
  if (expression === 'warmSmile') {
    // Bright open pixel smile with white teeth
    rect(11, 23, 10, 1, mouthLine);
    rect(12, 24, 8, 2, '#ffffff');
    rect(11, 24, 1, 2, mouthLine);
    rect(20, 24, 1, 2, mouthLine);
    rect(12, 26, 8, 1, mouthLine);
  } else if (expression === 'amusedSmirk') {
    // Asymmetric upward-angled pixel smirk
    rect(12, 25, 5, 1, mouthLine);
    rect(17, 24, 3, 1, mouthLine);
    rect(20, 23, 1, 1, mouthLine);
  } else {
    // Calm neutral pixel mouth
    rect(13, 24, 6, 1, mouthLine);
  }
}

export function createFaceCanvasTexture(
  initialExpression: AvatarExpression
): FaceTextureController {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    ctx.imageSmoothingEnabled = false;
    renderFaceToContext(ctx, canvas.width, canvas.height, initialExpression, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  return {
    texture,
    update(expression: AvatarExpression, blinkAmount: number) {
      if (!ctx) return;
      renderFaceToContext(ctx, canvas.width, canvas.height, expression, blinkAmount);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}
