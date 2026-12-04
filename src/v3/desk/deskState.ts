/**
 * Pure deterministic state & keycap mapping for Stage 1:
 * Modern Henry Heffernan Spatial Studio Desk & Interactive Mechanical Keyboard.
 */

export type DeskFocusMode = 'overview' | 'osMonitor' | 'codeMonitor' | 'portals';
export type StudioLightingTheme = 'midnight' | 'warmSunset';

export interface KeycapSpec {
  id: string;
  code: string;
  row: number;
  col: number;
  widthU: number;
  x: number;
  z: number;
  isAccent: boolean;
}

const KEY_ROWS: ReadonlyArray<ReadonlyArray<{ code: string; u?: number; accent?: boolean }>> = [
  [
    { code: 'Escape', accent: true },
    { code: 'Digit1' },
    { code: 'Digit2' },
    { code: 'Digit3' },
    { code: 'Digit4' },
    { code: 'Digit5' },
    { code: 'Digit6' },
    { code: 'Digit7' },
    { code: 'Digit8' },
    { code: 'Digit9' },
    { code: 'Digit0' },
    { code: 'Minus' },
    { code: 'Equal' },
    { code: 'Backspace', u: 1.8, accent: true },
  ],
  [
    { code: 'Tab', u: 1.4, accent: true },
    { code: 'KeyQ' },
    { code: 'KeyW' },
    { code: 'KeyE' },
    { code: 'KeyR' },
    { code: 'KeyT' },
    { code: 'KeyY' },
    { code: 'KeyU' },
    { code: 'KeyI' },
    { code: 'KeyO' },
    { code: 'KeyP' },
    { code: 'BracketLeft' },
    { code: 'BracketRight' },
    { code: 'Backslash', u: 1.4 },
  ],
  [
    { code: 'CapsLock', u: 1.65, accent: true },
    { code: 'KeyA' },
    { code: 'KeyS' },
    { code: 'KeyD' },
    { code: 'KeyF' },
    { code: 'KeyG' },
    { code: 'KeyH' },
    { code: 'KeyJ' },
    { code: 'KeyK' },
    { code: 'KeyL' },
    { code: 'Semicolon' },
    { code: 'Quote' },
    { code: 'Enter', u: 2.15, accent: true },
  ],
  [
    { code: 'ShiftLeft', u: 2.1, accent: true },
    { code: 'KeyZ' },
    { code: 'KeyX' },
    { code: 'KeyC' },
    { code: 'KeyV' },
    { code: 'KeyB' },
    { code: 'KeyN' },
    { code: 'KeyM' },
    { code: 'Comma' },
    { code: 'Period' },
    { code: 'Slash' },
    { code: 'ShiftRight', u: 1.7, accent: true },
    { code: 'ArrowUp', accent: true },
  ],
  [
    { code: 'ControlLeft', u: 1.25 },
    { code: 'MetaLeft', u: 1.25 },
    { code: 'AltLeft', u: 1.25 },
    { code: 'Space', u: 6.05, accent: true },
    { code: 'AltRight', u: 1.2 },
    { code: 'ArrowLeft', accent: true },
    { code: 'ArrowDown', accent: true },
    { code: 'ArrowRight', accent: true },
  ],
];

/**
 * Generates centered local-space 3D coordinates for a 65% compact mechanical keyboard.
 */
export function buildCompactKeyboardLayout(unitSize = 0.0195): KeycapSpec[] {
  const specs: KeycapSpec[] = [];
  const gap = unitSize * 0.12;
  const totalWidthUnits = 14.8;
  const halfW = (totalWidthUnits * (unitSize + gap)) / 2;
  const rowCount = KEY_ROWS.length;
  const halfD = (rowCount * (unitSize + gap)) / 2;

  KEY_ROWS.forEach((row, rIdx) => {
    let cursorU = 0;
    row.forEach((item, cIdx) => {
      const u = item.u ?? 1;
      const centerXUnits = cursorU + u / 2;
      const x = centerXUnits * (unitSize + gap) - halfW;
      const z = (rIdx + 0.5) * (unitSize + gap) - halfD;
      specs.push({
        id: `${rIdx}-${cIdx}-${item.code}`,
        code: item.code,
        row: rIdx,
        col: cIdx,
        widthU: u,
        x,
        z,
        isAccent: Boolean(item.accent),
      });
      cursorU += u;
    });
  });

  return specs;
}

/**
 * Lightweight render-free pressed-key store so typing on a physical keyboard
 * animates 3D keycaps inside useFrame without triggering React re-renders.
 */
export class PressedKeysStore {
  private pressed = new Set<string>();

  press(code: string): boolean {
    if (!code || this.pressed.has(code)) return false;
    if (this.pressed.size >= 16) return false;
    this.pressed.add(code);
    return true;
  }

  release(code: string): void {
    this.pressed.delete(code);
  }

  clearAll(): void {
    this.pressed.clear();
  }

  isPressed(code: string): boolean {
    return this.pressed.has(code);
  }

  count(): number {
    return this.pressed.size;
  }
}

export const globalPressedKeys = new PressedKeysStore();
