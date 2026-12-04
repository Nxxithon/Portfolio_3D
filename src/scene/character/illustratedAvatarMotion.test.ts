import { describe, expect, it } from 'vitest';
import {
  getGreetingNod,
  isGreetingActive,
  resolveAvatarPose,
  resolveAvatarStageX,
} from './illustratedAvatarMotion';

describe('illustratedAvatarMotion', () => {
  it('pulses a smooth greeting nod and resets cleanly afterward', () => {
    expect(getGreetingNod(0)).toBe(0);
    expect(getGreetingNod(0.42)).toBeGreaterThan(0.9);
    expect(getGreetingNod(1.2)).toBe(0);
    expect(isGreetingActive(0.5)).toBe(true);
    expect(isGreetingActive(2.0)).toBe(false);
  });

  it('resolves web user actions to dynamic 2.5D poses', () => {
    expect(
      resolveAvatarPose({
        activeChapter: 0,
        isGreeting: true,
        isThinking: false,
        hasProjectFocus: false,
        expression: 'neutral',
      })
    ).toBe('wave');

    expect(
      resolveAvatarPose({
        activeChapter: 1,
        isGreeting: false,
        isThinking: true,
        hasProjectFocus: false,
        expression: 'focused',
      })
    ).toBe('thinking');

    expect(
      resolveAvatarPose({
        activeChapter: 1,
        isGreeting: false,
        isThinking: false,
        hasProjectFocus: false,
        expression: 'neutral',
      })
    ).toBe('present');

    expect(
      resolveAvatarPose({
        activeChapter: 2,
        isGreeting: false,
        isThinking: false,
        hasProjectFocus: false,
        expression: 'neutral',
      })
    ).toBe('devMode');

    expect(
      resolveAvatarPose({
        activeChapter: 3,
        isGreeting: false,
        isThinking: false,
        hasProjectFocus: false,
        expression: 'neutral',
      })
    ).toBe('wave');

    expect(
      resolveAvatarPose({
        activeChapter: 0,
        isGreeting: false,
        isThinking: false,
        hasProjectFocus: false,
        expression: 'neutral',
      })
    ).toBe('chill');
  });

  it('offsets the avatar horizontally during Selected Projects to keep the center hall clear', () => {
    expect(resolveAvatarStageX(0)).toBe(0);
    expect(resolveAvatarStageX(1)).toBeGreaterThan(0.8);
  });
});
