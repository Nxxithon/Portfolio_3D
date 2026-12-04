import type { AvatarExpression, AvatarPose } from '../../data/portfolio';

const GREETING_DURATION = 1.6;
const NOD_DURATION = 0.85;

export function getGreetingNod(elapsed: number): number {
  if (!(elapsed > 0 && elapsed < NOD_DURATION)) return 0;
  return Math.sin((Math.PI * elapsed) / NOD_DURATION) ** 2;
}

export function isGreetingActive(elapsed: number): boolean {
  return elapsed >= 0 && elapsed < GREETING_DURATION;
}

export interface AvatarPoseInputs {
  activeChapter: number;
  isGreeting: boolean;
  isThinking: boolean;
  hasProjectFocus: boolean;
  expression: AvatarExpression;
}

/**
 * Maps live website interactions and scroll chapters to one of the 5 illustrated
 * full-body poses (chill, wave, present, devMode, thinking).
 */
export function resolveAvatarPose({
  activeChapter,
  isGreeting,
  isThinking,
  hasProjectFocus,
  expression,
}: AvatarPoseInputs): AvatarPose {
  if (isGreeting) return 'wave';
  if (isThinking) return 'thinking';
  if (hasProjectFocus || activeChapter === 1) return 'present';
  if (activeChapter === 2 || expression === 'focused') return 'devMode';
  if (activeChapter === 3 || expression === 'playfulWink') return 'wave';
  return 'chill';
}

/**
 * Steps the character gracefully to the right side of the hall during Selected Projects
 * so his open-palm PRESENT gesture points directly toward the project showcase without
 * blocking the central colonnade or camera.
 */
export function resolveAvatarStageX(activeChapter: number): number {
  if (activeChapter === 1) return 1.12;
  if (activeChapter === 2) return -0.06;
  return 0;
}
