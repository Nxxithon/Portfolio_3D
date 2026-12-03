import { describe, expect, it } from 'vitest';
import {
  createButterflySeeds,
  evaluateButterflyFlight,
} from './butterflyMath';

describe('butterflyMath', () => {
  it('generates requested seed count and wraps upward Y flight cleanly within hall bounds', () => {
    const seeds = createButterflySeeds(16);
    expect(seeds).toHaveLength(16);

    for (const s of seeds) {
      for (const t of [0, 2.5, 18.4, 120.7, Number.NaN]) {
        const tr = evaluateButterflyFlight(s, t);
        expect(Number.isFinite(tr.x)).toBe(true);
        expect(Number.isFinite(tr.y)).toBe(true);
        expect(Number.isFinite(tr.z)).toBe(true);
        expect(tr.y).toBeGreaterThanOrEqual(0.25);
        expect(tr.y).toBeLessThanOrEqual(5.1);
      }
    }
  });
});
