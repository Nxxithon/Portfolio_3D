import { describe, expect, it } from 'vitest';
import {
  buildParticleFieldBuffers,
  resolveParticleCount,
} from './particleFieldBuilder';

describe('particleFieldBuilder', () => {
  it('scales particle budget appropriately for desktop, mobile, and reduced-motion', () => {
    expect(resolveParticleCount(false, false)).toBe(14336);
    expect(resolveParticleCount(true, false)).toBe(6144);
    expect(resolveParticleCount(false, true)).toBe(2048);
  });

  it('produces finite typed arrays matching the resolved particle count', () => {
    const buffers = buildParticleFieldBuffers(true, true);
    expect(buffers.positions.length).toBe(buffers.count * 3);
    expect(buffers.seeds.length).toBe(buffers.count);
    expect(buffers.sizes.length).toBe(buffers.count);
    expect(buffers.colorMix.length).toBe(buffers.count);

    for (let i = 0; i < 60; i++) {
      expect(Number.isFinite(buffers.positions[i])).toBe(true);
    }
  });
});
