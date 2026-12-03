import { describe, expect, it, beforeEach } from 'vitest';
import {
  decayScrollVelocity,
  getScrollVelocity,
  resetMotionStore,
  setScrollVelocity,
} from './motionStore';

describe('motionStore', () => {
  beforeEach(() => resetMotionStore());

  it('starts at zero', () => {
    expect(getScrollVelocity()).toBe(0);
  });

  it('normalizes and clamps raw Lenis velocity into [-1, 1]', () => {
    setScrollVelocity(10_000);
    expect(getScrollVelocity()).toBe(1);
    setScrollVelocity(-10_000);
    expect(getScrollVelocity()).toBe(-1);
  });

  it('ignores NaN and Infinity', () => {
    setScrollVelocity(Number.NaN);
    expect(getScrollVelocity()).toBe(0);
    setScrollVelocity(Number.POSITIVE_INFINITY);
    expect(getScrollVelocity()).toBe(0);
  });

  it('decays toward zero over time', () => {
    setScrollVelocity(40);
    const before = Math.abs(getScrollVelocity());
    decayScrollVelocity(0.1);
    const after = Math.abs(getScrollVelocity());
    expect(after).toBeLessThan(before);
    for (let i = 0; i < 200; i++) decayScrollVelocity(0.05);
    expect(Math.abs(getScrollVelocity())).toBeLessThan(0.001);
  });
});
