import { describe, expect, it } from 'vitest';
import { FoleyAudioEngine } from './foleyAudio';

describe('FoleyAudioEngine', () => {
  it('operates safely in headless environments without AudioContext and toggles mute state cleanly', () => {
    const engine = new FoleyAudioEngine();
    expect(engine.isMuted()).toBe(false);
    expect(() => engine.unlockAndPlayStartup()).not.toThrow();
    expect(() => engine.playMouseDown()).not.toThrow();
    expect(() => engine.playMouseUp()).not.toThrow();
    for (let i = 0; i < 8; i++) {
      expect(() => engine.playKeystroke()).not.toThrow();
    }
    expect(engine.toggleMute()).toBe(true);
    expect(engine.isMuted()).toBe(true);
    expect(() => engine.dispose()).not.toThrow();
  });
});
