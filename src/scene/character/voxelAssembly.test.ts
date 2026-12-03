import { describe, expect, it } from 'vitest';
import { assemblyProgressForCell, computeAssemblyOffset } from './voxelAssembly';

describe('voxelAssembly', () => {
  it('returns ~zero offset once a cell is fully assembled', () => {
    const [x, y, z] = computeAssemblyOffset(1, 17);
    expect(Math.abs(x) + Math.abs(y) + Math.abs(z)).toBeLessThan(1e-6);
  });

  it('scatters cells far from their target at progress 0', () => {
    const [x, y, z] = computeAssemblyOffset(0, 17);
    expect(Math.hypot(x, y, z)).toBeGreaterThan(0.5);
  });

  it('is always finite, even for bad inputs', () => {
    for (const p of [-1, 0, 0.5, 1, 2, Number.NaN]) {
      for (const n of computeAssemblyOffset(p, 3)) {
        expect(Number.isFinite(n)).toBe(true);
      }
    }
  });

  it('staggers bottom-to-top: lower cells finish earlier than higher cells', () => {
    const globalT = 0.5;
    const low = assemblyProgressForCell(globalT, 0, 40);
    const high = assemblyProgressForCell(globalT, 38, 40);
    expect(low).toBeGreaterThan(high);
    expect(assemblyProgressForCell(1, 38, 40)).toBe(1);
    expect(assemblyProgressForCell(0, 0, 40)).toBe(0);
  });
});
