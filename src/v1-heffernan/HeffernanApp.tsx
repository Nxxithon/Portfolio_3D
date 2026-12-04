import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import type { StudioLightingTheme } from '../v3/desk/deskState';
import { FoleyAudioEngine } from './foleyAudio';
import { HeffernanScene } from './scene/HeffernanScene';
import type { HeffernanCameraMode } from './scene/WorkstationProps';
import './heffernan.css';

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
}

export function HeffernanApp() {
  const [bootStage, setBootStage] = useState<'gate' | 'overview' | 'ready'>(
    'gate'
  );
  const [cameraMode, setCameraMode] =
    useState<HeffernanCameraMode>('bootOverview');
  const [lightingTheme, setLightingTheme] =
    useState<StudioLightingTheme>('midnight');
  const [audioMuted, setAudioMuted] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [clockText, setClockText] = useState(() => formatClock(new Date()));

  const foleyRef = useRef<FoleyAudioEngine | null>(null);

  useEffect(() => {
    const engine = new FoleyAudioEngine();
    foleyRef.current = engine;
    return () => engine.dispose();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setClockText(formatClock(new Date()));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && bootStage === 'ready') {
        setCameraMode('deskCam');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [bootStage]);

  const handleStartBoot = useCallback((withMute: boolean) => {
    if (foleyRef.current) {
      foleyRef.current.setMuted(withMute);
      setAudioMuted(withMute);
      foleyRef.current.unlockAndPlayStartup();
    }
    setBootStage('overview');
    setCameraMode('bootOverview');
  }, []);

  const handleEnterDesk = useCallback(() => {
    foleyRef.current?.playMouseDown();
    setBootStage('ready');
    setCameraMode('deskCam');
  }, []);

  const handleToggleMute = useCallback(() => {
    if (!foleyRef.current) return;
    setAudioMuted(foleyRef.current.toggleMute());
  }, []);

  const handleToggleLighting = useCallback(() => {
    foleyRef.current?.playMouseDown();
    setLightingTheme((prev) =>
      prev === 'midnight' ? 'warmSunset' : 'midnight'
    );
  }, []);

  const handleMouseDownFoley = useCallback(() => {
    foleyRef.current?.playMouseDown();
  }, []);

  const handleMouseUpFoley = useCallback(() => {
    foleyRef.current?.playMouseUp();
  }, []);

  const handleKeystrokeFoley = useCallback(() => {
    foleyRef.current?.playKeystroke();
  }, []);

  const isZoomedOnScreen =
    cameraMode === 'monitorZoom' || cameraMode === 'codeZoom';

  return (
    <div className="h1-root">
      {/* 1. Initial Black Workstation Boot Gate */}
      {bootStage === 'gate' && (
        <div className="h1-boot-gate" role="dialog" aria-label="Workstation boot">
          <div className="h1-boot-dialog">
            <div className="h1-boot-title">
              {PORTFOLIO.name} Portfolio Workstation // 2026
            </div>
            <div className="h1-boot-Checks">
              <div>
                <span>[OK]</span> Three.js WebGL2 Studio Cyclorama
              </div>
              <div>
                <span>[OK]</span> Dual OLED Displays (NxxithonOS + scene.ts)
              </div>
              <div>
                <span>[OK]</span> 65% Mechanical Switch &amp; Foley Audio Synth
              </div>
            </div>
            <div className="h1-boot-actions">
              <button
                type="button"
                className="h1-boot-start-btn"
                onClick={() => handleStartBoot(false)}
              >
                START WORKSTATION
              </button>
              <button
                type="button"
                className="h1-boot-mute-btn"
                onClick={() => handleStartBoot(true)}
              >
                Enter without audio
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Isometric Overview Gate ("Click anywhere to begin _") */}
      {bootStage === 'overview' && (
        <div
          className="h1-overview-clickgate"
          onClick={handleEnterDesk}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleEnterDesk();
          }}
        >
          <div className="h1-begin-pill">
            <span>Click anywhere to begin</span>
            <span className="h1-blinking-cursor" aria-hidden="true" />
          </div>
        </div>
      )}

      {/* 3. Top-Left Henry-Style Stacked Terminal HUD */}
      {bootStage === 'ready' && (
        <header
          className={`h1-hud-topleft ${isZoomedOnScreen ? 'zoomed-mode' : ''}`}
        >
          {!isZoomedOnScreen && (
            <div className="h1-hud-identity-row">
              <div className="h1-hud-badge">{PORTFOLIO.name}</div>
              <div className="h1-hud-badge role">{PORTFOLIO.role}</div>
            </div>
          )}
          <div className="h1-hud-controls-row">
            <div className="h1-hud-badge">{clockText}</div>

            <button
              type="button"
              className={`h1-hud-icon-btn ${!audioMuted ? 'active' : ''}`}
              onClick={handleToggleMute}
              title={audioMuted ? 'Unmute audio' : 'Mute audio'}
            >
              {audioMuted ? 'MUTE' : 'SFX'}
            </button>

            <button
              type="button"
              className={`h1-hud-icon-btn ${
                cameraMode === 'deskCam' ? 'active' : ''
              }`}
              onClick={() => setCameraMode('deskCam')}
              title="Seated Desk View"
            >
              DESK
            </button>

            <button
              type="button"
              className={`h1-hud-icon-btn ${
                cameraMode === 'monitorZoom' ? 'active' : ''
              }`}
              onClick={() =>
                setCameraMode(
                  cameraMode === 'monitorZoom' ? 'deskCam' : 'monitorZoom'
                )
              }
              title="Zoom into NxxithonOS Monitor"
            >
              OS
            </button>

            <button
              type="button"
              className={`h1-hud-icon-btn ${
                cameraMode === 'studioOut' ? 'active' : ''
              }`}
              onClick={() =>
                setCameraMode(
                  cameraMode === 'studioOut' ? 'deskCam' : 'studioOut'
                )
              }
              title="Zoomed-Out Studio View"
            >
              STUDIO
            </button>

            <button
              type="button"
              className="h1-hud-icon-btn"
              onClick={handleToggleLighting}
              title="Toggle Desk Lamp Theme"
            >
              {lightingTheme === 'midnight' ? 'LAMP: COOL' : 'LAMP: WARM'}
            </button>
          </div>
        </header>
      )}

      {/* Bottom contextual helper */}
      {bootStage === 'ready' && cameraMode === 'studioOut' && (
        <div className="h1-bottom-hint">
          <span>Studio View · Click the monitor to open OS or click desk to sit down</span>
          <button type="button" onClick={() => setCameraMode('deskCam')}>
            Return to Desk
          </button>
        </div>
      )}

      {bootStage === 'ready' && isZoomedOnScreen && (
        <div className="h1-bottom-hint">
          <span>Click outside the monitor or press Esc to step back</span>
          <button type="button" onClick={() => setCameraMode('deskCam')}>
            Step Back
          </button>
        </div>
      )}

      {/* Full-Viewport 3D Workstation Scene */}
      <HeffernanScene
        cameraMode={cameraMode}
        lightingTheme={lightingTheme}
        audioMuted={audioMuted}
        clockText={clockText}
        reducedMotion={reducedMotion}
        onCameraModeChange={(next) => {
          foleyRef.current?.playMouseDown();
          setCameraMode(next);
        }}
        onToggleLighting={handleToggleLighting}
        onToggleMute={handleToggleMute}
        onMouseDownFoley={handleMouseDownFoley}
        onMouseUpFoley={handleMouseUpFoley}
        onKeystrokeFoley={handleKeystrokeFoley}
      />
    </div>
  );
}
