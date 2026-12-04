import { describe, expect, it } from 'vitest';
import {
  closeWindow,
  createInitialDesktopState,
  DESKTOP_HEIGHT,
  DESKTOP_WIDTH,
  moveWindow,
  openOrFocusWindow,
  toggleMaximizeWindow,
  toggleTaskbarWindow,
} from './windowManager';

describe('windowManager (NxxithonOS multi-window desktop)', () => {
  it('starts with Showcase open and brings newly opened windows to the top z-index', () => {
    let state = createInitialDesktopState();
    expect(state.windows.showcase.isOpen).toBe(true);
    expect(state.activeId).toBe('showcase');

    state = openOrFocusWindow(state, 'terminal');
    expect(state.windows.terminal.isOpen).toBe(true);
    expect(state.windows.terminal.zIndex).toBeGreaterThan(
      state.windows.showcase.zIndex
    );
    expect(state.activeId).toBe('terminal');
  });

  it('minimizes active window via taskbar click and restores it on second click', () => {
    let state = createInitialDesktopState();
    state = toggleTaskbarWindow(state, 'showcase');
    expect(state.windows.showcase.isMinimized).toBe(true);
    expect(state.activeId).toBeNull();

    state = toggleTaskbarWindow(state, 'showcase');
    expect(state.windows.showcase.isMinimized).toBe(false);
    expect(state.activeId).toBe('showcase');
  });

  it('clamps dragged window coordinates so title bars can never be dragged off-screen', () => {
    let state = createInitialDesktopState();
    state = moveWindow(state, 'showcase', 9999, -500);
    expect(state.windows.showcase.x).toBeLessThanOrEqual(DESKTOP_WIDTH - 140);
    expect(state.windows.showcase.y).toBeGreaterThanOrEqual(0);

    state = moveWindow(state, 'showcase', 200, 9999);
    expect(state.windows.showcase.y).toBeLessThan(DESKTOP_HEIGHT);
  });

  it('toggles maximize and closes windows while shifting active focus cleanly', () => {
    let state = createInitialDesktopState();
    state = openOrFocusWindow(state, 'nxxordle');
    state = toggleMaximizeWindow(state, 'nxxordle');
    expect(state.windows.nxxordle.isMaximized).toBe(true);

    state = closeWindow(state, 'nxxordle');
    expect(state.windows.nxxordle.isOpen).toBe(false);
    expect(state.activeId).toBe('showcase');
  });
});
