import type { DeskFocusMode } from '../desk/deskState';

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
}

export interface PortalPlacement {
  position: [number, number, number];
  rotationY: number;
}

export const PORTAL_PLACEMENTS: ReadonlyArray<PortalPlacement> = [
  { position: [-2.45, 3.35, -4.15], rotationY: 0.36 },
  { position: [-0.82, 3.42, -4.85], rotationY: 0.12 },
  { position: [0.82, 3.42, -4.85], rotationY: -0.12 },
  { position: [2.45, 3.35, -4.15], rotationY: -0.36 },
];

const SCROLL_WAYPOINTS: ReadonlyArray<CameraPose> = [
  // 0: Studio Desk Overview (Modern Henry Heffernan hero)
  {
    position: [0.0, 1.42, 2.58],
    target: [0.0, 1.08, -0.22],
  },
  // 1: Lusion / Igloo Refractive Crystal Core
  {
    position: [0.0, 2.22, 1.35],
    target: [0.0, 2.32, -2.35],
  },
  // 2: Elevated MeshPortalMaterial 3D Worlds Gallery
  {
    position: [0.0, 3.42, 0.55],
    target: [0.0, 3.35, -4.8],
  },
  // 3: Panoramic Studio Pullback & Contact Signal
  {
    position: [-1.18, 2.38, 3.25],
    target: [0.0, 1.72, -1.65],
  },
];

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function getV3ChapterIndex(scrollProgress: number): number {
  const safe = Number.isFinite(scrollProgress)
    ? Math.max(0, Math.min(1, scrollProgress))
    : 0;
  return Math.min(3, Math.floor(safe * 4));
}

export interface V3CameraInputs {
  scrollProgress: number;
  focusMode: DeskFocusMode;
  activePortalIndex: number | null;
  isMobile: boolean;
}

/**
 * Pure camera pose solver uniting:
 * - Stage 1 Seated Desk OS / Vertical CodeMonitor focus
 * - Stage 2 Lusion Crystal & Particle scroll rail
 * - Stage 3 Fly-through MeshPortalMaterial entry
 */
export function computeV3CameraPose({
  scrollProgress,
  focusMode,
  activePortalIndex,
  isMobile,
}: V3CameraInputs): CameraPose {
  const mobilePullback = isMobile ? 0.95 : 0;

  // Stage 3: Inside an active 3D Portal Universe
  if (
    activePortalIndex !== null &&
    Number.isInteger(activePortalIndex) &&
    activePortalIndex >= 0 &&
    activePortalIndex < PORTAL_PLACEMENTS.length
  ) {
    const portal = PORTAL_PLACEMENTS[activePortalIndex];
    const [px, py, pz] = portal.position;
    const forwardX = Math.sin(portal.rotationY);
    const forwardZ = Math.cos(portal.rotationY);
    return {
      position: [
        px + forwardX * 0.45,
        py + 0.04,
        pz + forwardZ * 0.45,
      ],
      target: [
        px - forwardX * 3.5,
        py,
        pz - forwardZ * 3.5,
      ],
    };
  }

  // Stage 1A: Zoomed into Ultrawide NxxithonOS screen
  if (focusMode === 'osMonitor') {
    return {
      position: [0.06, 1.18, 0.78 + mobilePullback * 0.55],
      target: [0.06, 1.18, -0.22],
    };
  }

  // Stage 1B: Zoomed into Vertical scene.ts CodeMonitor
  if (focusMode === 'codeMonitor') {
    return {
      position: [-0.42, 1.19, 0.78 + mobilePullback * 0.55],
      target: [-0.92, 1.19, -0.06],
    };
  }

  // Unified 4-chapter scroll rail
  const clamped = Number.isFinite(scrollProgress)
    ? Math.max(0, Math.min(1, scrollProgress))
    : 0;
  const segments = SCROLL_WAYPOINTS.length - 1;
  const scaled = clamped * segments;
  const idx = Math.min(segments - 1, Math.floor(scaled));
  const localT = smoothstep(scaled - idx);

  const from = SCROLL_WAYPOINTS[idx];
  const to = SCROLL_WAYPOINTS[idx + 1];

  return {
    position: [
      lerp(from.position[0], to.position[0], localT),
      lerp(from.position[1], to.position[1], localT),
      lerp(from.position[2], to.position[2], localT) + mobilePullback,
    ],
    target: [
      lerp(from.target[0], to.target[0], localT),
      lerp(from.target[1], to.target[1], localT),
      lerp(from.target[2], to.target[2], localT),
    ],
  };
}
