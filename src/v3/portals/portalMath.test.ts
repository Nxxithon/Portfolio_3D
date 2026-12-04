import { describe, expect, it } from 'vitest';
import {
  computeV3CameraPose,
  getV3ChapterIndex,
} from './portalMath';

describe('portalMath & unified v3 camera solver', () => {
  it('always returns finite coordinates across scroll bounds and NaN inputs', () => {
    for (const s of [-1, 0, 0.35, 0.7, 1, 2.5, Number.NaN]) {
      const pose = computeV3CameraPose({
        scrollProgress: s,
        focusMode: 'overview',
        activePortalIndex: null,
        isMobile: false,
      });
      for (const n of [...pose.position, ...pose.target]) {
        expect(Number.isFinite(n)).toBe(true);
      }
    }
  });

  it('zooms cleanly onto the Ultrawide NxxithonOS monitor in osMonitor mode', () => {
    const overview = computeV3CameraPose({
      scrollProgress: 0,
      focusMode: 'overview',
      activePortalIndex: null,
      isMobile: false,
    });
    const osFocus = computeV3CameraPose({
      scrollProgress: 0,
      focusMode: 'osMonitor',
      activePortalIndex: null,
      isMobile: false,
    });
    expect(osFocus.position[2]).toBeLessThan(overview.position[2]);
  });

  it('flies into the selected portal coordinates when activePortalIndex is set', () => {
    const p0 = computeV3CameraPose({
      scrollProgress: 0.7,
      focusMode: 'portals',
      activePortalIndex: 0,
      isMobile: false,
    });
    const p3 = computeV3CameraPose({
      scrollProgress: 0.7,
      focusMode: 'portals',
      activePortalIndex: 3,
      isMobile: false,
    });
    expect(p0.position[0]).toBeLessThan(0);
    expect(p3.position[0]).toBeGreaterThan(0);
    expect(getV3ChapterIndex(0.72)).toBe(2);
  });
});
