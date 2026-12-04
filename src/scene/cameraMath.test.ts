import { describe, expect, it } from 'vitest';
import { computeCameraPose, getChapterIndex } from './cameraMath';

describe('cameraMath', () => {
  it('never returns NaN for out-of-bounds or NaN scroll progress', () => {
    const inputs = [-1, -0.01, 0, 0.33, 0.66, 1, 2.5, Number.NaN, Number.POSITIVE_INFINITY];
    for (const value of inputs) {
      const pose = computeCameraPose(value, null, false);
      for (const n of [...pose.position, ...pose.target]) {
        expect(Number.isFinite(n)).toBe(true);
      }
    }
  });

  it('keeps camera Z comfortably back (>= 3.0m) across all scroll chapters so it never zooms into the avatar face', () => {
    for (let step = 0; step <= 20; step++) {
      const progress = step / 20;
      const pose = computeCameraPose(progress, null, false);
      expect(pose.position[2]).toBeGreaterThanOrEqual(3.0);
    }
  });

  it('pulls the camera Z further back on mobile viewports', () => {
    const desktop = computeCameraPose(0, null, false);
    const mobile = computeCameraPose(0, null, true);
    expect(mobile.position[2]).toBeGreaterThan(desktop.position[2]);
  });

  it('focuses on each project monolith cleanly when focusedProjectIndex is set', () => {
    const p0 = computeCameraPose(0.5, 0, false);
    const p1 = computeCameraPose(0.5, 1, false);
    expect(p0.target[0]).toBeLessThan(0);
    expect(p1.target[0]).toBeGreaterThan(0);
  });

  it('maps scroll progress to chapter indices 0..3', () => {
    expect(getChapterIndex(-0.2)).toBe(0);
    expect(getChapterIndex(0.1)).toBe(0);
    expect(getChapterIndex(0.3)).toBe(1);
    expect(getChapterIndex(0.6)).toBe(2);
    expect(getChapterIndex(0.95)).toBe(3);
    expect(getChapterIndex(1.5)).toBe(3);
  });
});
