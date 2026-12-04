import { PORTFOLIO } from '../data/portfolio';

interface NavigationHudProps {
  activeChapter: number;
  scrollProgress: number;
  audioEnabled: boolean;
  isIllustratedMode: boolean;
  cameraCoords: [number, number, number];
  onJumpChapter: (chapterIndex: number) => void;
  onToggleAudio: () => void;
  onToggleAvatarMode: () => void;
  onCycleExpression: () => void;
}

const CHAPTER_LINKS = [
  { label: 'Index', index: 0 },
  { label: 'Projects', index: 1 },
  { label: 'About', index: 2 },
  { label: 'Contact', index: 3 },
];

export function NavigationHud({
  activeChapter,
  scrollProgress,
  audioEnabled,
  isIllustratedMode,
  cameraCoords,
  onJumpChapter,
  onToggleAudio,
  onToggleAvatarMode,
  onCycleExpression,
}: NavigationHudProps) {
  const [cx, cy, cz] = cameraCoords;

  return (
    <>
      <header className="hud-top">
        <button
          type="button"
          className="unseen-wordmark"
          onClick={() => onJumpChapter(0)}
          aria-label="Scroll to Index"
        >
          <span className="unseen-wordmark-sans">{PORTFOLIO.handle}</span>
          <span className="unseen-wordmark-serif">studio®</span>
        </button>

        <div className="hud-right-cluster">
          <nav className="hud-nav" aria-label="Portfolio sections">
            {CHAPTER_LINKS.map((item) => (
              <button
                key={item.label}
                type="button"
                className={`hud-nav-btn ${activeChapter === item.index ? 'active' : ''}`}
                onClick={() => onJumpChapter(item.index)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            className="circle-dots-btn"
            onClick={onCycleExpression}
            title="Cycle character expression"
            aria-label="Cycle character expression"
          >
            <span />
            <span />
          </button>
        </div>
      </header>

      <footer className="hud-bottom">
        <div className="hud-bottom-left">
          <button
            type="button"
            className="audio-circle-btn"
            onClick={onToggleAudio}
            aria-pressed={audioEnabled}
            aria-label={audioEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
          >
            <svg
              width="18"
              height="16"
              viewBox="0 0 18 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              className={`audio-bars-svg ${audioEnabled ? '' : 'muted'}`}
              aria-hidden="true"
            >
              <line x1="2" y1="4" x2="2" y2="12" />
              <line x1="5.5" y1="1.5" x2="5.5" y2="14.5" />
              <line x1="9" y1="3.5" x2="9" y2="12.5" />
              <line x1="12.5" y1="2" x2="12.5" y2="14" />
              <line x1="16" y1="4.5" x2="16" y2="11.5" />
            </svg>
          </button>

          <button
            type="button"
            className="hud-pill interactive"
            onClick={onToggleAvatarMode}
            title="Switch between 2.5D Illustrated and 3D Voxel character"
          >
            avatar: {isIllustratedMode ? '2.5D' : 'Voxel'}
          </button>

          <div className="telemetry-pill">
            CAM [{cx.toFixed(2)}, {cy.toFixed(2)}, {cz.toFixed(2)}]
          </div>
        </div>

        <div className="mono-data" style={{ color: 'var(--text-ink)' }}>
          {PORTFOLIO.status}
        </div>
      </footer>

      <div className="scroll-progress-rail" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{ transform: `scaleX(${Math.max(0.02, Math.min(1, scrollProgress))})` }}
        />
      </div>
    </>
  );
}
