import { describe, expect, it } from 'vitest';
import { AmbientAudioController } from './ambientAudio';

describe('AmbientAudioController', () => {
  it('starts muted by default and handles missing AudioContext safely', () => {
    const controller = new AmbientAudioController();
    expect(controller.isEnabled()).toBe(false);
    expect(() => controller.toggle()).not.toThrow();
    expect(() => controller.playHoverTick()).not.toThrow();
    expect(() => controller.dispose()).not.toThrow();
  });
});
