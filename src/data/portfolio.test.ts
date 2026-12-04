import { describe, expect, it } from 'vitest';
import {
  EXPRESSION_META,
  EXPRESSION_ORDER,
  ILLUSTRATED_EXPRESSION_ORDER,
  PORTFOLIO,
  PROJECT_CATEGORIES,
} from './portfolio';

describe('PORTFOLIO data model', () => {
  it('defines 4 unique showcase projects with distinct shader variants and valid categories', () => {
    expect(PORTFOLIO.projects).toHaveLength(4);
    const ids = new Set(PORTFOLIO.projects.map((p) => p.id));
    const variants = new Set(PORTFOLIO.projects.map((p) => p.shaderVariant));
    expect(ids.size).toBe(4);
    expect(variants).toEqual(new Set([0, 1, 2, 3]));
    for (const p of PORTFOLIO.projects) {
      expect(PROJECT_CATEGORIES).toContain(p.category);
    }
  });

  it('covers both voxel and full 2.5D illustrated expressions in EXPRESSION_META', () => {
    expect(EXPRESSION_ORDER).toEqual(['neutral', 'warmSmile', 'amusedSmirk']);
    expect(ILLUSTRATED_EXPRESSION_ORDER).toEqual([
      'neutral',
      'warmSmile',
      'amusedSmirk',
      'focused',
      'excited',
      'playfulWink',
    ]);
    for (const key of ILLUSTRATED_EXPRESSION_ORDER) {
      expect(EXPRESSION_META[key].label.length).toBeGreaterThan(0);
      expect(EXPRESSION_META[key].command).toContain(key);
    }
  });

  it('links to the Nxxithon Portfolio_3D GitHub repository', () => {
    const repoLink = PORTFOLIO.links.find((l) =>
      l.href.includes('github.com/Nxxithon/Portfolio_3D')
    );
    expect(repoLink).toBeDefined();
  });
});
