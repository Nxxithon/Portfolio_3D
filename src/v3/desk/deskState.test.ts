import { describe, expect, it } from 'vitest';
import {
  buildCompactKeyboardLayout,
  PressedKeysStore,
} from './deskState';

describe('deskState & MechanicalKeyboard layout', () => {
  it('generates a centered 65% compact layout with finite coordinates and Space/Escape keys', () => {
    const keys = buildCompactKeyboardLayout();
    expect(keys.length).toBeGreaterThan(60);
    expect(keys.some((k) => k.code === 'Space' && k.widthU > 5)).toBe(true);
    expect(keys.some((k) => k.code === 'Escape' && k.isAccent)).toBe(true);

    for (const k of keys) {
      expect(Number.isFinite(k.x)).toBe(true);
      expect(Number.isFinite(k.z)).toBe(true);
    }
  });

  it('tracks key presses, deduplicates repeats, and clears cleanly on blur', () => {
    const store = new PressedKeysStore();
    expect(store.press('KeyW')).toBe(true);
    expect(store.press('KeyW')).toBe(false); // key repeat ignored
    expect(store.isPressed('KeyW')).toBe(true);

    store.release('KeyW');
    expect(store.isPressed('KeyW')).toBe(false);

    store.press('ShiftLeft');
    store.press('KeyA');
    expect(store.count()).toBe(2);
    store.clearAll(); // Prevents B1.3 Alt+Tab stuck keys
    expect(store.count()).toBe(0);
  });
});
