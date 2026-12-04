import { describe, expect, it } from 'vitest';
import {
  blendFacePatch,
  clearPaperBackground,
  maskActionPoseSeam,
} from './illustratedAvatarArt';

describe('clearPaperBackground', () => {
  it('clears paper around the figure while preserving pale details inside its outline', () => {
    const paper = [243, 240, 233, 255];
    const ink = [23, 27, 36, 255];
    const pixels = new Uint8ClampedArray(
      [
        paper, paper, paper, paper, paper,
        paper, ink, ink, ink, paper,
        paper, ink, paper, ink, paper,
        paper, ink, ink, ink, paper,
        paper, paper, paper, paper, paper,
      ].flat()
    );

    clearPaperBackground(pixels, 5, 5);

    expect(Array.from(pixels.filter((_, index) => index % 4 === 3))).toEqual([
      0, 0, 0, 0, 0,
      0, 255, 255, 255, 0,
      0, 255, 255, 255, 0,
      0, 255, 255, 255, 0,
      0, 0, 0, 0, 0,
    ]);
  });
});

describe('maskActionPoseSeam', () => {
  it('clears neighbor pixels outside the DEV MODE laptop diagonal seam', () => {
    const pixels = new Uint8ClampedArray(4 * 4).fill(20);
    // Simulate a 2x2 crop starting at (879, 250) which lies on THINKING's sleeve
    maskActionPoseSeam(pixels, 2, 2, 879, 250, 'devMode');
    expect(pixels[0]).toBeGreaterThan(240);
  });
});

describe('blendFacePatch', () => {
  it('changes the mouth without replacing the neckline or changing silhouette alpha', () => {
    const face = {
      width: 5,
      height: 5,
      data: new Uint8ClampedArray(5 * 5 * 4).fill(120),
    };
    const mouth = {
      width: 3,
      height: 3,
      data: new Uint8ClampedArray(3 * 3 * 4).fill(255),
    };
    const original = face.data.slice();

    blendFacePatch(face, mouth, 1, 0);

    const mouthCenter = (1 * face.width + 2) * 4;
    expect(face.data[mouthCenter]).toBe(255);
    expect(face.data.slice(3 * face.width * 4)).toEqual(
      original.slice(3 * face.width * 4)
    );
    expect(face.data.filter((_, index) => index % 4 === 3)).toEqual(
      original.filter((_, index) => index % 4 === 3)
    );
  });
});
