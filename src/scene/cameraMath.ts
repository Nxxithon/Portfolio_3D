import { MONOLITH_POSITIONS } from './world/ProjectMonoliths';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

const CHAPTER_WAYPOINTS: ReadonlyArray<CameraPose> = [
  // 0: Index Courtyard — full-figure framing of Nxxithon on the sunlit stairs + live-typing scene.ts panel
  {
    position: [-0.32, 1.38, 4.25],
    target: [0.08, 1.12, -0.25],
  },
  // 1: Selected Projects Hall — wide gallery framing (never zooms into the avatar's face) as the avatar steps right to present
  {
    position: [0.42, 1.56, 3.68],
    target: [-0.12, 1.26, -2.2],
  },
  // 2: About & Craft — comfortable medium-full framing showing DEV MODE laptop pose + live-typing scene.ts panel
  {
    position: [0.55, 1.42, 3.22],
    target: [0.22, 1.18, -0.18],
  },
  // 3: Contact — serene wide architectural courtyard & rippling water vista
  {
    position: [-0.88, 1.52, 4.35],
    target: [0.12, 1.16, -0.45],
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

/**
 * Maps normalized scroll progress [0..1] to the active chapter index (0..3).
 */
export function getChapterIndex(scrollProgress: number): number {
  const safe = Number.isFinite(scrollProgress)
    ? Math.max(0, Math.min(1, scrollProgress))
    : 0;
  return Math.min(3, Math.floor(safe * 4));
}

/**
 * Pure deterministic camera pose solver for scroll chapters, project focus,
 * and responsive mobile framing. Never produces NaN coordinates.
 */
export function computeCameraPose(
  scrollProgress: number,
  focusedProjectIndex: number | null,
  isMobile: boolean
): CameraPose {
  const mobileZOffset = isMobile ? 1.25 : 0;

  if (
    focusedProjectIndex !== null &&
    Number.isInteger(focusedProjectIndex) &&
    focusedProjectIndex >= 0 &&
    focusedProjectIndex < MONOLITH_POSITIONS.length
  ) {
    const [mx, my, mz] = MONOLITH_POSITIONS[focusedProjectIndex];
    const angle = Math.atan2(mx, -mz);
    const dist = 2.45 + mobileZOffset * 0.65;
    return {
      position: [
        mx - Math.sin(angle) * dist * 0.32 - (isMobile ? 0 : 0.42),
        my + 0.02,
        mz + Math.cos(angle) * dist,
      ],
      target: [mx, my, mz],
    };
  }

  const clamped = Number.isFinite(scrollProgress)
    ? Math.max(0, Math.min(1, scrollProgress))
    : 0;

  const segments = CHAPTER_WAYPOINTS.length - 1;
  const scaled = clamped * segments;
  const idx = Math.min(segments - 1, Math.floor(scaled));
  const localT = smoothstep(scaled - idx);

  const from = CHAPTER_WAYPOINTS[idx];
  const to = CHAPTER_WAYPOINTS[idx + 1];

  return {
    position: [
      lerp(from.position[0], to.position[0], localT),
      lerp(from.position[1], to.position[1], localT),
      lerp(from.position[2], to.position[2], localT) + mobileZOffset,
    ],
    target: [
      lerp(from.target[0], to.target[0], localT),
      lerp(from.target[1], to.target[1], localT),
      lerp(from.target[2], to.target[2], localT),
    ],
  };
}
