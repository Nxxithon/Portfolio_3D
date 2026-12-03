import { PORTFOLIO } from '../data/portfolio';

interface NavigationHudProps {
  activeChapter: number;
  scrollProgress: number;
  audioEnabled: boolean;
  cameraCoords: [number, number, number];
  onJumpChapter: (chapterIndex: number) => void;
  onToggleAudio: () => void;
}

const CHAPTER_LINKS = [
  { label: '~/intro', index: 0 },
  { label: '~/works', index: 1 },
  { label: '~/about', index: 2 },
  { label: '~/contact', index: 3 },
];

export function NavigationHud({
  activeChapter,
  scrollProgress,
  audioEnabled,
  cameraCoords,
  onJumpChapter,
  onToggleAudio,
}: NavigationHudProps) {
  const [cx, cy, cz] = cameraCoords;

  return (
    <>
      <header className="hud-top">
        <button
          type="button"
          className="brand-mark"
          onClick={() => onJumpChapter(0)}
          aria-label="Scroll to top"
        >
          <span className="status-dot" />
          <span>{PORTFOLIO.handle}</span>
        </button>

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
          className={`hud-pill ${audioEnabled ? 'active' : ''}`}
          onClick={onToggleAudio}
          aria-pressed={audioEnabled}
          aria-label={audioEnabled ? 'Mute ambient sound' : 'Enable ambient sound'}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            {audioEnabled ? (
              <>
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </>
            ) : (
              <>
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </>
            )}
          </svg>
          <span>{audioEnabled ? 'audio: on' : 'audio: off'}</span>
        </button>
      </header>

      <footer className="hud-bottom">
        <div className="mono-data telemetry-readout" style={{ color: 'var(--text-muted)' }}>
          CAM [{cx.toFixed(2)}, {cy.toFixed(2)}, {cz.toFixed(2)}] · {PORTFOLIO.location}
        </div>
        <div className="mono-data" style={{ color: 'var(--text-secondary)' }}>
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
