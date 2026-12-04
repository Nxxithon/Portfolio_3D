import { useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../../data/portfolio';
import {
  closeWindow,
  createInitialDesktopState,
  DESKTOP_HEIGHT,
  DESKTOP_WIDTH,
  minimizeWindow,
  moveWindow,
  openOrFocusWindow,
  toggleMaximizeWindow,
  toggleTaskbarWindow,
  type OsAppId,
} from '../windowManager';
import { ShowcaseApp } from './ShowcaseApp';
import { CodeStudioApp } from './CodeStudioApp';
import { TerminalApp } from './TerminalApp';
import { NxxordleApp } from './NxxordleApp';

interface NxxithonDesktopOSProps {
  interactive: boolean;
  isMonitorZoomed: boolean;
  audioMuted: boolean;
  clockText: string;
  onToggleMute: () => void;
  onToggleMonitorZoom: () => void;
  onMouseDownFoley: () => void;
  onMouseUpFoley: () => void;
}

const DESKTOP_SHORTCUTS: ReadonlyArray<{
  id: OsAppId;
  label: string;
  glyph: string;
}> = [
  { id: 'showcase', label: 'Portfolio.app', glyph: '◈' },
  { id: 'codestudio', label: 'CodeStudio.ts', glyph: '{}' },
  { id: 'terminal', label: 'Terminal.sh', glyph: '>_' },
  { id: 'nxxordle', label: 'Nxxordle', glyph: '⊞' },
  { id: 'credits', label: 'Specs.info', glyph: 'ⓘ' },
];

export function NxxithonDesktopOS({
  interactive,
  isMonitorZoomed,
  audioMuted,
  clockText,
  onToggleMute,
  onToggleMonitorZoom,
  onMouseDownFoley,
  onMouseUpFoley,
}: NxxithonDesktopOSProps) {
  const [desktop, setDesktop] = useState(createInitialDesktopState);
  const [startMenuOpen, setStartMenuOpen] = useState(false);
  const desktopRef = useRef<HTMLDivElement>(null);

  const dragRef = useRef<{
    id: OsAppId;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    scaleX: number;
    scaleY: number;
  } | null>(null);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = (e.clientX - d.startClientX) * d.scaleX;
      const dy = (e.clientY - d.startClientY) * d.scaleY;
      setDesktop((prev) => moveWindow(prev, d.id, d.origX + dx, d.origY + dy));
    };
    const onUp = () => {
      dragRef.current = null;
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, []);

  const launchApp = (id: OsAppId) => {
    setDesktop((prev) => openOrFocusWindow(prev, id));
    setStartMenuOpen(false);
  };

  return (
    <div
      ref={desktopRef}
      className="h1-os-desktop"
      style={{
        width: `${DESKTOP_WIDTH}px`,
        height: `${DESKTOP_HEIGHT}px`,
        pointerEvents: interactive ? 'auto' : 'none',
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        onMouseDownFoley();
      }}
      onPointerUp={(e) => {
        e.stopPropagation();
        onMouseUpFoley();
      }}
    >
      {/* Left Column of Clickable Desktop Program Icons */}
      <div className="h1-desktop-icons">
        {DESKTOP_SHORTCUTS.map((icon) => (
          <button
            key={icon.id}
            type="button"
            className="h1-desktop-icon"
            onClick={() => launchApp(icon.id)}
          >
            <span className="h1-icon-badge">{icon.glyph}</span>
            <span className="h1-icon-label">{icon.label}</span>
          </button>
        ))}
      </div>

      {/* Multi-Window Desktop Layer */}
      {(Object.keys(desktop.windows) as OsAppId[]).map((appId) => {
        const win = desktop.windows[appId];
        if (!win.isOpen || win.isMinimized) return null;

        const isFocused = desktop.activeId === appId;
        const style = win.isMaximized
          ? {
              left: 0,
              top: 0,
              width: `${DESKTOP_WIDTH}px`,
              height: `${DESKTOP_HEIGHT - 44}px`,
              zIndex: win.zIndex,
            }
          : {
              left: `${win.x}px`,
              top: `${win.y}px`,
              width: `${win.width}px`,
              height: `${win.height}px`,
              zIndex: win.zIndex,
            };

        return (
          <section
            key={win.id}
            className={`h1-window ${isFocused ? 'focused' : ''}`}
            style={style}
            onPointerDown={() =>
              setDesktop((prev) => openOrFocusWindow(prev, win.id))
            }
          >
            <header
              className="h1-window-titlebar"
              onPointerDown={(e) => {
                if ((e.target as HTMLElement).closest('button')) return;
                const rect = desktopRef.current?.getBoundingClientRect();
                const scaleX =
                  rect && rect.width > 0 ? DESKTOP_WIDTH / rect.width : 1;
                const scaleY =
                  rect && rect.height > 0 ? DESKTOP_HEIGHT / rect.height : 1;
                dragRef.current = {
                  id: win.id,
                  startClientX: e.clientX,
                  startClientY: e.clientY,
                  origX: win.x,
                  origY: win.y,
                  scaleX,
                  scaleY,
                };
              }}
              onDoubleClick={() =>
                setDesktop((prev) => toggleMaximizeWindow(prev, win.id))
              }
            >
              <span className="h1-window-title">{win.title}</span>
              <div className="h1-window-controls">
                <button
                  type="button"
                  title="Minimize"
                  onClick={() =>
                    setDesktop((prev) => minimizeWindow(prev, win.id))
                  }
                >
                  _
                </button>
                <button
                  type="button"
                  title="Maximize"
                  onClick={() =>
                    setDesktop((prev) => toggleMaximizeWindow(prev, win.id))
                  }
                >
                  □
                </button>
                <button
                  type="button"
                  className="close"
                  title="Close"
                  onClick={() =>
                    setDesktop((prev) => closeWindow(prev, win.id))
                  }
                >
                  ×
                </button>
              </div>
            </header>

            <div className="h1-window-body">
              {win.id === 'showcase' && <ShowcaseApp />}
              {win.id === 'codestudio' && <CodeStudioApp />}
              {win.id === 'terminal' && <TerminalApp />}
              {win.id === 'nxxordle' && <NxxordleApp />}
              {win.id === 'credits' && (
                <div className="h1-credits-view">
                  <h2>{PORTFOLIO.name} Studio Workstation</h2>
                  <p>Version 1.0 — Modern Henry Heffernan × Lusion OS</p>
                  <ul>
                    <li>3D Engine: Three.js + React Three Fiber</li>
                    <li>OS Window Manager: 5-App Multi-Window Desktop</li>
                    <li>Audio Engine: Procedural Web Audio Foley Synthesizer</li>
                    <li>Hardware: 65% Instanced Mechanical Keyboard + Dual OLED</li>
                  </ul>
                  <p className="h1-credits-foot">
                    © 2026 {PORTFOLIO.name} · Bangkok, TH
                  </p>
                </div>
              )}
            </div>
          </section>
        );
      })}

      {/* Start Menu Popover */}
      {startMenuOpen && (
        <div className="h1-start-menu">
          <div className="h1-start-banner">
            <strong>{PORTFOLIO.name}</strong>
            <span>{PORTFOLIO.role}</span>
          </div>
          <div className="h1-start-items">
            {DESKTOP_SHORTCUTS.map((s) => (
              <button key={s.id} type="button" onClick={() => launchApp(s.id)}>
                <span>{s.glyph}</span> {s.label}
              </button>
            ))}
            <hr />
            <button type="button" onClick={onToggleMonitorZoom}>
              <span>{isMonitorZoomed ? '↙' : '⤢'}</span>{' '}
              {isMonitorZoomed ? 'Step Back to Desk' : 'Zoom Full Monitor'}
            </button>
          </div>
        </div>
      )}

      {/* Bottom Taskbar */}
      <footer className="h1-taskbar">
        <button
          type="button"
          className={`h1-start-btn ${startMenuOpen ? 'active' : ''}`}
          onClick={() => setStartMenuOpen((o) => !o)}
        >
          <span className="h1-start-dot" />
          nxxOS
        </button>

        <div className="h1-taskbar-apps">
          {(Object.keys(desktop.windows) as OsAppId[]).map((id) => {
            const w = desktop.windows[id];
            if (!w.isOpen) return null;
            const active = desktop.activeId === id && !w.isMinimized;
            return (
              <button
                key={id}
                type="button"
                className={`h1-taskbar-tab ${active ? 'active' : ''}`}
                onClick={() =>
                  setDesktop((prev) => toggleTaskbarWindow(prev, id))
                }
              >
                {w.title.split(' — ')[0]}
              </button>
            );
          })}
        </div>

        <div className="h1-taskbar-tray">
          <button
            type="button"
            className="h1-tray-btn accent"
            onClick={onToggleMonitorZoom}
          >
            {isMonitorZoomed ? '↙ Desk View' : '⤢ Zoom Screen'}
          </button>
          <button
            type="button"
            className="h1-tray-btn"
            onClick={onToggleMute}
          >
            {audioMuted ? 'Muted' : 'SFX'}
          </button>
          <span className="h1-tray-clock">{clockText}</span>
        </div>
      </footer>

      <div className="h1-screen-glass-overlay" aria-hidden="true" />
    </div>
  );
}
