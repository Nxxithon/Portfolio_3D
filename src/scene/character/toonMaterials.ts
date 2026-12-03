import * as THREE from 'three';

/**
 * Exact color palette extracted from the character turnaround sheet.
 */
export const CHARACTER_PALETTE = {
  skin: '#d4a276',
  skinShadow: '#b68055',
  hair: '#1d2331',
  hairHighlight: '#2c354a',
  sweater: '#181a1d',
  sweaterRib: '#23262b',
  shirt: '#9ec1e3',
  denim: '#4a6b8a',
  denimShadow: '#37526d',
  leather: '#141518',
  sole: '#0b0c0e',
  glasses: '#222022',
  silver: '#cfd9e3',
  outline: '#090b10',
} as const;

/**
 * Generates a crisp 3-step toon gradient DataTexture for MeshToonMaterial.
 */
export function createToonGradientMap(): THREE.DataTexture {
  const colors = new Uint8Array([
    115, 115, 128, 255, // cool shadow band
    200, 200, 210, 255, // midtone band
    255, 255, 255, 255, // lit band
  ]);
  const texture = new THREE.DataTexture(colors, 3, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates a subtle vertical-ribbed knit texture for the charcoal sweater.
 */
export function createRibbedSweaterTexture(): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.fillStyle = CHARACTER_PALETTE.sweater;
  ctx.fillRect(0, 0, 256, 256);

  const ribCount = 32;
  const ribWidth = 256 / ribCount;
  for (let i = 0; i < ribCount; i++) {
    const x = i * ribWidth;
    ctx.fillStyle = i % 2 === 0 ? '#1f2227' : '#131518';
    ctx.fillRect(x, 0, ribWidth * 0.65, 256);
    ctx.fillStyle = '#0e1013';
    ctx.fillRect(x + ribWidth * 0.65, 0, ribWidth * 0.35, 256);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2.5, 1.5);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  return texture;
}
