import * as THREE from 'three';
import type { AvatarExpression } from '../../data/portfolio';

export interface FaceTextureController {
  texture: THREE.CanvasTexture;
  update: (expression: AvatarExpression, blinkAmount: number) => void;
  dispose: () => void;
}

/**
 * Draws the stylized anime facial features onto a 2D canvas context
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

  const cx = width * 0.5;
  const eyeY = height * 0.44;
  const eyeOffsetX = width * 0.175;
  const eyeW = width * 0.115;
  const eyeH = height * 0.068 * (1 - blink * 0.92);

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Subtle warm cheek shading
  const blushAlpha = expression === 'warmSmile' ? 0.22 : 0.12;
  ctx.fillStyle = `rgba(210, 118, 92, ${blushAlpha})`;
  ctx.beginPath();
  ctx.ellipse(cx - eyeOffsetX * 1.15, eyeY + height * 0.085, width * 0.065, height * 0.028, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + eyeOffsetX * 1.15, eyeY + height * 0.085, width * 0.065, height * 0.028, 0, 0, Math.PI * 2);
  ctx.fill();

  // Eyebrows
  ctx.strokeStyle = '#1b1f2b';
  ctx.lineWidth = width * 0.022;
  const browY = eyeY - height * 0.095;

  // Left brow
  ctx.beginPath();
  if (expression === 'warmSmile') {
    ctx.moveTo(cx - eyeOffsetX - eyeW * 0.62, browY + height * 0.005);
    ctx.quadraticCurveTo(cx - eyeOffsetX, browY - height * 0.024, cx - eyeOffsetX + eyeW * 0.58, browY - height * 0.004);
  } else if (expression === 'amusedSmirk') {
    ctx.moveTo(cx - eyeOffsetX - eyeW * 0.62, browY + height * 0.012);
    ctx.quadraticCurveTo(cx - eyeOffsetX, browY - height * 0.004, cx - eyeOffsetX + eyeW * 0.58, browY + height * 0.014);
  } else {
    ctx.moveTo(cx - eyeOffsetX - eyeW * 0.62, browY + height * 0.006);
    ctx.quadraticCurveTo(cx - eyeOffsetX, browY - height * 0.008, cx - eyeOffsetX + eyeW * 0.58, browY + height * 0.006);
  }
  ctx.stroke();

  // Right brow (arched on amusedSmirk)
  ctx.beginPath();
  if (expression === 'warmSmile') {
    ctx.moveTo(cx + eyeOffsetX - eyeW * 0.58, browY - height * 0.004);
    ctx.quadraticCurveTo(cx + eyeOffsetX, browY - height * 0.024, cx + eyeOffsetX + eyeW * 0.62, browY + height * 0.005);
  } else if (expression === 'amusedSmirk') {
    ctx.moveTo(cx + eyeOffsetX - eyeW * 0.58, browY - height * 0.006);
    ctx.quadraticCurveTo(cx + eyeOffsetX + eyeW * 0.08, browY - height * 0.036, cx + eyeOffsetX + eyeW * 0.64, browY - height * 0.004);
  } else {
    ctx.moveTo(cx + eyeOffsetX - eyeW * 0.58, browY + height * 0.006);
    ctx.quadraticCurveTo(cx + eyeOffsetX, browY - height * 0.008, cx + eyeOffsetX + eyeW * 0.62, browY + height * 0.006);
  }
  ctx.stroke();

  // Eyes (left & right)
  const sides = [-1, 1];
  for (const side of sides) {
    const ex = cx + side * eyeOffsetX;
    const narrowed = expression === 'amusedSmirk' ? 0.78 : 1.0;
    const currentH = Math.max(height * 0.006, eyeH * narrowed);

    if (blink > 0.82) {
      // Closed blink arc
      ctx.strokeStyle = '#181a24';
      ctx.lineWidth = width * 0.018;
      ctx.beginPath();
      ctx.moveTo(ex - eyeW * 0.55, eyeY);
      ctx.quadraticCurveTo(ex, eyeY + height * 0.022, ex + eyeW * 0.55, eyeY);
      ctx.stroke();
    } else {
      // Sclera
      ctx.fillStyle = '#f6f7fa';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY, eyeW * 0.52, currentH * 0.62, 0, 0, Math.PI * 2);
      ctx.fill();

      // Iris
      ctx.fillStyle = '#251e1c';
      ctx.beginPath();
      ctx.ellipse(ex, eyeY + currentH * 0.04, eyeW * 0.28, currentH * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();

      // Specular highlight
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(ex - eyeW * 0.1, eyeY - currentH * 0.15, width * 0.013, 0, Math.PI * 2);
      ctx.fill();

      // Upper lash line
      ctx.strokeStyle = '#14161e';
      ctx.lineWidth = width * 0.019;
      ctx.beginPath();
      ctx.moveTo(ex - eyeW * 0.56, eyeY + currentH * 0.12);
      ctx.quadraticCurveTo(ex, eyeY - currentH * 0.85, ex + eyeW * 0.56, eyeY + currentH * 0.12);
      ctx.stroke();
    }
  }

  // Subtle nose bridge & tip shadow
  ctx.strokeStyle = '#9c6c46';
  ctx.lineWidth = width * 0.011;
  ctx.beginPath();
  ctx.moveTo(cx - width * 0.008, height * 0.51);
  ctx.lineTo(cx + width * 0.004, height * 0.595);
  ctx.lineTo(cx - width * 0.018, height * 0.61);
  ctx.stroke();

  // Mouth (expression-specific)
  const mouthY = height * 0.725;
  ctx.strokeStyle = '#3d261a';
  ctx.lineWidth = width * 0.014;

  if (expression === 'warmSmile') {
    // Open friendly smile with upper teeth
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(cx - width * 0.105, mouthY - height * 0.008);
    ctx.quadraticCurveTo(cx, mouthY + height * 0.005, cx + width * 0.105, mouthY - height * 0.008);
    ctx.quadraticCurveTo(cx, mouthY + height * 0.088, cx - width * 0.105, mouthY - height * 0.008);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (expression === 'amusedSmirk') {
    // Asymmetric confident smirk angled upward on right
    ctx.beginPath();
    ctx.moveTo(cx - width * 0.072, mouthY + height * 0.01);
    ctx.quadraticCurveTo(cx + width * 0.015, mouthY + height * 0.022, cx + width * 0.095, mouthY - height * 0.022);
    ctx.stroke();
  } else {
    // Calm neutral closed mouth
    ctx.beginPath();
    ctx.moveTo(cx - width * 0.068, mouthY);
    ctx.quadraticCurveTo(cx, mouthY + height * 0.008, cx + width * 0.068, mouthY);
    ctx.stroke();
  }
}

export function createFaceCanvasTexture(
  initialExpression: AvatarExpression
): FaceTextureController {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    renderFaceToContext(ctx, canvas.width, canvas.height, initialExpression, 0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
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
