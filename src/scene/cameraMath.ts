import { MONOLITH_POSITIONS } from './world/ProjectMonoliths';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

const CHAPTER_WAYPOINTS: ReadonlyArray<CameraPose> = [
  // 0: Hero — full-figure 3/4 framing of Nxxithon's avatar on the right-center
  {
    position: [-0.85, 1.38, 3.35],
    target: [-0.28, 1.12, 0],
  },
  // 1: Selected Works — wider curved gallery view showing all 4 monoliths behind/around
  {
    position: [0.0, 1.78, 2.35],
    target: [0.0, 1.42, -2.6],
  },
  // 2: About & Craft — close-up 3/4 portrait with holographic code pane beside avatar
  {
    position: [0.95, 1.54, 1.82],
    target: [0.22, 1.44, -0.15],
  },
  // 3: Contact — wide atmospheric studio outro
  {
    position: [-1.4, 1.65, 3.85],
    target: [0.15, 1.15, -0.4],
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
  const mobileZOffset = isMobile ? 1.15 : 0;

  if (
    focusedProjectIndex !== null &&
    Number.isInteger(focusedProjectIndex) &&
    focusedProjectIndex >= 0 &&
    focusedProjectIndex < MONOLITH_POSITIONS.length
  ) {
    const [mx, my, mz] = MONOLITH_POSITIONS[focusedProjectIndex];
    const angle = Math.atan2(mx, -mz);
    const dist = 2.05 + mobileZOffset * 0.65;
    return {
      position: [
        mx - Math.sin(angle) * dist * 0.35 - (isMobile ? 0 : 0.35),
        my + 0.04,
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
