/**
 * Pure math for the signature intro: voxels start scattered in a loose cloud
 * and ease into place, staggered from the shoes up to the hair.
 */

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

function easeOutExpo(t: number): number {
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

function clamp01(v: number): number {
  if (!Number.isFinite(v)) return 0;
  return Math.max(0, Math.min(1, v));
}

/**
 * Per-cell local progress from a global intro progress, staggered by height.
 * @param globalT intro progress 0..1
 * @param cellY integer voxel row (0 = feet)
 * @param maxY highest voxel row in the character
 */
export function assemblyProgressForCell(
  globalT: number,
  cellY: number,
  maxY: number
): number {
  const g = clamp01(globalT);
  if (g >= 1) return 1;
  const heightFrac = maxY > 0 ? clamp01(cellY / maxY) : 0;
  const start = heightFrac * 0.55;
  return clamp01((g - start) / 0.45);
}

/**
 * World-space offset (in metres) from a voxel's resting position.
 * @param progress local cell progress 0..1
 * @param seed stable per-voxel seed
 */
export function computeAssemblyOffset(
  progress: number,
  seed: number
): [number, number, number] {
  const p = easeOutExpo(clamp01(progress));
  const remain = 1 - p;
  if (remain < 1e-6) return [0, 0, 0];

  const theta = hash(seed) * Math.PI * 2;
  const radius = 0.9 + hash(seed + 1.7) * 1.6;
  const lift = 0.6 + hash(seed + 3.1) * 1.8;

  return [
    Math.cos(theta) * radius * remain,
    lift * remain,
    Math.sin(theta) * radius * remain,
  ];
}
