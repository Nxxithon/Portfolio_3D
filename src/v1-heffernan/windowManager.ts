export type OsAppId =
  | 'showcase'
  | 'codestudio'
  | 'terminal'
  | 'nxxordle'
  | 'credits';

export interface OsWindowState {
  id: OsAppId;
  title: string;
  isOpen: boolean;
  isMinimized: boolean;
  isMaximized: boolean;
  x: number;
  y: number;
  width: number;
  height: number;
  zIndex: number;
}

export interface DesktopState {
  windows: Record<OsAppId, OsWindowState>;
  activeId: OsAppId | null;
  topZ: number;
}

export const DESKTOP_WIDTH = 1120;
export const DESKTOP_HEIGHT = 640;
export const TASKBAR_HEIGHT = 44;

export function createInitialDesktopState(): DesktopState {
  return {
    activeId: 'showcase',
    topZ: 10,
    windows: {
      showcase: {
        id: 'showcase',
        title: 'nxxithon.studio — Portfolio',
        isOpen: true,
        isMinimized: false,
        isMaximized: false,
        x: 116,
        y: 20,
        width: 910,
        height: 552,
        zIndex: 10,
      },
      codestudio: {
        id: 'codestudio',
        title: 'CodeStudio.ts — scene.ts & Shaders',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 155,
        y: 44,
        width: 780,
        height: 480,
        zIndex: 5,
      },
      terminal: {
        id: 'terminal',
        title: 'Terminal.sh — zsh (nxxithon@studio)',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 170,
        y: 64,
        width: 720,
        height: 440,
        zIndex: 4,
      },
      nxxordle: {
        id: 'nxxordle',
        title: 'Nxxordle.game — Daily Dev Word Puzzle',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 310,
        y: 34,
        width: 500,
        height: 525,
        zIndex: 3,
      },
      credits: {
        id: 'credits',
        title: 'Credits.txt — Workstation Specs',
        isOpen: false,
        isMinimized: false,
        isMaximized: false,
        x: 240,
        y: 85,
        width: 620,
        height: 410,
        zIndex: 2,
      },
    },
  };
}

export function openOrFocusWindow(
  state: DesktopState,
  id: OsAppId
): DesktopState {
  const nextZ = state.topZ + 1;
  return {
    activeId: id,
    topZ: nextZ,
    windows: {
      ...state.windows,
      [id]: {
        ...state.windows[id],
        isOpen: true,
        isMinimized: false,
        zIndex: nextZ,
      },
    },
  };
}

export function closeWindow(state: DesktopState, id: OsAppId): DesktopState {
  const nextWindows = {
    ...state.windows,
    [id]: {
      ...state.windows[id],
      isOpen: false,
      isMinimized: false,
      isMaximized: false,
    },
  };
  const remaining = (Object.values(nextWindows) as OsWindowState[])
    .filter((w) => w.isOpen && !w.isMinimized)
    .sort((a, b) => b.zIndex - a.zIndex);

  return {
    ...state,
    activeId: remaining[0]?.id ?? null,
    windows: nextWindows,
  };
}

export function minimizeWindow(state: DesktopState, id: OsAppId): DesktopState {
  const nextWindows = {
    ...state.windows,
    [id]: {
      ...state.windows[id],
      isMinimized: true,
    },
  };
  const remaining = (Object.values(nextWindows) as OsWindowState[])
    .filter((w) => w.isOpen && !w.isMinimized)
    .sort((a, b) => b.zIndex - a.zIndex);

  return {
    ...state,
    activeId: remaining[0]?.id ?? null,
    windows: nextWindows,
  };
}

export function toggleTaskbarWindow(
  state: DesktopState,
  id: OsAppId
): DesktopState {
  const win = state.windows[id];
  if (!win.isOpen || win.isMinimized || state.activeId !== id) {
    return openOrFocusWindow(state, id);
  }
  return minimizeWindow(state, id);
}

export function toggleMaximizeWindow(
  state: DesktopState,
  id: OsAppId
): DesktopState {
  const nextZ = state.topZ + 1;
  const win = state.windows[id];
  return {
    activeId: id,
    topZ: nextZ,
    windows: {
      ...state.windows,
      [id]: {
        ...win,
        isMaximized: !win.isMaximized,
        isMinimized: false,
        zIndex: nextZ,
      },
    },
  };
}

export function moveWindow(
  state: DesktopState,
  id: OsAppId,
  x: number,
  y: number
): DesktopState {
  const win = state.windows[id];
  if (win.isMaximized) return state;

  const clampedX = Math.max(
    -win.width + 140,
    Math.min(DESKTOP_WIDTH - 140, Math.round(x))
  );
  const clampedY = Math.max(
    0,
    Math.min(DESKTOP_HEIGHT - TASKBAR_HEIGHT - 42, Math.round(y))
  );

  return {
    ...state,
    windows: {
      ...state.windows,
      [id]: {
        ...win,
        x: clampedX,
        y: clampedY,
      },
    },
  };
}
