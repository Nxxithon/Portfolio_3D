export interface ParticleFieldBuffers {
  count: number;
  positions: Float32Array;
  seeds: Float32Array;
  sizes: Float32Array;
  colorMix: Float32Array;
}

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function resolveParticleCount(
  isMobile: boolean,
  reducedMotion: boolean
): number {
  if (reducedMotion) return 2048;
  return isMobile ? 6144 : 14336;
}

/**
 * Generates deterministic initial 3D coordinates and shader attributes
 * for the Lusion-inspired GPU curl-noise particle stream.
 */
export function buildParticleFieldBuffers(
  isMobile: boolean,
  reducedMotion: boolean
): ParticleFieldBuffers {
  const count = resolveParticleCount(isMobile, reducedMotion);
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const sizes = new Float32Array(count);
  const colorMix = new Float32Array(count);

  for (let i = 0; i < count; i++) {
    const theta = hash(i * 1.7 + 0.3) * Math.PI * 2;
    const radius = 1.4 + Math.pow(hash(i * 2.9 + 1.1), 0.65) * 8.2;
    const height = -0.2 + hash(i * 4.3 + 2.7) * 5.8;

    positions[i * 3] = Math.cos(theta) * radius;
    positions[i * 3 + 1] = height;
    positions[i * 3 + 2] = Math.sin(theta) * radius - 2.4;

    seeds[i] = hash(i * 7.1 + 5.3) * 100.0;
    sizes[i] = 0.45 + Math.pow(hash(i * 11.3), 2.0) * 1.65;
    colorMix[i] = hash(i * 13.9);
  }

  return { count, positions, seeds, sizes, colorMix };
}
