import { describe, expect, it } from 'vitest';
import { CHARACTER_PALETTE } from './toonMaterials';
import { buildVoxelCharacter } from './voxelBuilder';

describe('buildVoxelCharacter', () => {
  it('builds all five animated voxel body parts with finite integer coordinates', () => {
    const parts = buildVoxelCharacter();
    const groups = [parts.legs, parts.torso, parts.rightArm, parts.leftArm, parts.head];
    for (const group of groups) {
      expect(group.length).toBeGreaterThan(10);
      for (const cell of group) {
        expect(Number.isInteger(cell.x)).toBe(true);
        expect(Number.isInteger(cell.y)).toBe(true);
        expect(Number.isInteger(cell.z)).toBe(true);
        expect(cell.color.startsWith('#')).toBe(true);
      }
    }
  });

  it('includes turnaround details: left-shoulder messenger bag, glasses, silver earring, and collared shirt', () => {
    const parts = buildVoxelCharacter();
    const hasLeftHipBag = parts.torso.some(
      (c) => c.x >= 5 && c.color === CHARACTER_PALETTE.leather
    );
    const hasShirtCollar = parts.torso.some(
      (c) => c.y >= 22 && c.color === CHARACTER_PALETTE.shirt
    );
    const hasGlasses = parts.head.some(
      (c) => c.z === 4 && c.color === CHARACTER_PALETTE.glasses
    );
    const hasLeftEarSilverHoop = parts.head.some(
      (c) => c.x === 4 && c.color === CHARACTER_PALETTE.silver
    );

    expect(hasLeftHipBag).toBe(true);
    expect(hasShirtCollar).toBe(true);
    expect(hasGlasses).toBe(true);
    expect(hasLeftEarSilverHoop).toBe(true);
  });
});
