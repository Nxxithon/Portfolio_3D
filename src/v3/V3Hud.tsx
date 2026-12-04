import {
  PORTFOLIO,
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';
import type { DeskFocusMode, StudioLightingTheme } from './desk/deskState';

interface V3HudProps {
  activeChapter: number;
  scrollProgress: number;
  focusMode: DeskFocusMode;
  lightingTheme: StudioLightingTheme;
  audioEnabled: boolean;
  activeCategory: ProjectCategory;
  activePortal: ProjectItem | null;
  cameraCoords: [number, number, number];
  onJumpChapter: (idx: number) => void;
  onFocusModeChange: (mode: DeskFocusMode) => void;
  onToggleLighting: () => void;
  onToggleAudio: () => void;
  onCategoryChange: (cat: ProjectCategory) => void;
  onHoverProject: (id: string | null) => void;
  onSelectPortal: (id: string | null) => void;
}

const NAV_ITEMS = [
  { label: '01 // Studio Desk', index: 0 },
  { label: '02 // Crystal Core', index: 1 },
  { label: '03 // 3D Portals', index: 2 },
  { label: '04 // Signal', index: 3 },
];

export function V3Hud({
  activeChapter,
  scrollProgress,
  focusMode,
  lightingTheme,
  audioEnabled,
  activeCategory,
  activePortal,
  cameraCoords,
  onJumpChapter,
  onFocusModeChange,
  onToggleLighting,
  onToggleAudio,
  onCategoryChange,
  onHoverProject,
  onSelectPortal,
}: V3HudProps) {
  const [cx, cy, cz] = cameraCoords;
  const isInspectingDesk =
    focusMode === 'osMonitor' || focusMode === 'codeMonitor';
  const cardsHidden = isInspectingDesk || activePortal !== null;

  const filteredProjects =
    activeCategory === 'All'
      ? PORTFOLIO.projects
      : PORTFOLIO.projects.filter((p) => p.category === activeCategory);

  return (
    <>
      {/* Top Studio Chrome */}
      <header className="v3-hud-top">
        <button
          type="button"
          className="v3-wordmark"
          onClick={() => {
            onSelectPortal(null);
            onFocusModeChange('overview');
            onJumpChapter(0);
          }}
        >
          <span className="v3-wordmark-sans">{PORTFOLIO.handle}</span>
          <span className="v3-wordmark-serif">studio®</span>
        </button>

        <nav className="v3-nav" aria-label="Studio chapters">
          {NAV_ITEMS.map((item) => (
            <button
              key={item.label}
              type="button"
              className={`v3-nav-btn ${
                activeChapter === item.index && activePortal === null
                  ? 'active'
                  : ''
              }`}
              onClick={() => {
                onSelectPortal(null);
                onFocusModeChange('overview');
                onJumpChapter(item.index);
              }}
            >
              {item.label}
            </button>
          ))}
        </nav>

        <button
          type="button"
          className="v3-pill"
          onClick={onToggleLighting}
        >
          theme: {lightingTheme === 'midnight' ? 'midnight' : 'sunset'}
        </button>
      </header>

      {/* Bottom Studio Telemetry & Audio */}
      <footer className="v3-hud-bottom">
        <div className="v3-bottom-left">
          <button
            type="button"
            className="v3-audio-btn"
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

          {isInspectingDesk && (
            <button
              type="button"
              className="v3-pill highlight"
              onClick={() => onFocusModeChange('overview')}
            >
              ← Exit Monitor Focus (Esc)
            </button>
          )}

          {activePortal && (
            <button
              type="button"
              className="v3-pill highlight"
              onClick={() => onSelectPortal(null)}
            >
              ← Exit 3D Portal (Esc)
            </button>
          )}

          <div className="v3-pill telemetry-pill">
            CAM [{cx.toFixed(2)}, {cy.toFixed(2)}, {cz.toFixed(2)}]
          </div>
        </div>

        <div className="mono-data" style={{ color: '#9bb1ca' }}>
          {PORTFOLIO.status}
        </div>
      </footer>

      {/* Active Inside-Portal Case Study HUD */}
      {activePortal && (
        <aside
          className="v3-inside-portal-hud interactive"
          role="dialog"
          aria-label={activePortal.title}
        >
          <div className="mono-data" style={{ color: '#d4a276' }}>
            PORTAL {activePortal.index} // {activePortal.category} · {activePortal.year}
          </div>
          <h2 style={{ fontSize: '1.85rem', fontWeight: 500, marginTop: '0.35rem' }}>
            {activePortal.title}
          </h2>
          <p className="v3-copy">{activePortal.summary}</p>
          <p className="v3-copy" style={{ fontSize: '0.86rem', color: '#8ca4c0' }}>
            {activePortal.challenge}
          </p>
          <div className="stack-tags" style={{ marginTop: '0.9rem' }}>
            {activePortal.stack.map((s) => (
              <span
                key={s}
                className="stack-tag"
                style={{
                  background: 'rgba(158, 193, 227, 0.12)',
                  color: '#dce8f6',
                  borderColor: 'rgba(158, 193, 227, 0.25)',
                }}
              >
                {s}
              </span>
            ))}
          </div>
          <div className="v3-actions">
            <a
              href={activePortal.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="v3-cta"
            >
              Source Code ↗
            </a>
            <button
              type="button"
              className="v3-cta secondary"
              onClick={() => onSelectPortal(null)}
            >
              ← Exit Portal
            </button>
          </div>
        </aside>
      )}

      {/* 4-Chapter Scroll Track */}
      <main className="scroll-track">
        {/* Chapter 0: Stage 1 Modern Henry Heffernan Studio Desk */}
        <section id="v3-chapter-0" className="v3-chapter">
          <div className={`v3-card interactive ${cardsHidden ? 'hidden' : ''}`}>
            <h1 className="v3-hero-title">
              <span className="v3-hero-serif">Engineering the</span>
              <span className="v3-hero-sans">unexpected</span>
            </h1>
            <p className="v3-copy">
              {PORTFOLIO.role}. Click the ultrawide display to use{' '}
              <strong style={{ color: '#fff' }}>nxxithonOS</strong>, inspect live{' '}
              <code style={{ color: '#9ec1e3' }}>scene.ts</code> on the vertical
              monitor, or type on your keyboard to trigger the 3D switches.
            </p>
            <div className="v3-actions">
              <button
                type="button"
                className="v3-cta"
                onClick={() => onFocusModeChange('osMonitor')}
              >
                Enter nxxithonOS ↗
              </button>
              <button
                type="button"
                className="v3-cta secondary"
                onClick={() => onFocusModeChange('codeMonitor')}
              >
                Inspect scene.ts
              </button>
              <button
                type="button"
                className="v3-cta secondary"
                onClick={() => onJumpChapter(2)}
              >
                3D Portals ↓
              </button>
            </div>
          </div>
        </section>

        {/* Chapter 1: Stage 2 Lusion / Igloo Refractive Crystal & Curl Particles */}
        <section id="v3-chapter-1" className="v3-chapter">
          <div className={`v3-card interactive ${cardsHidden ? 'hidden' : ''}`}>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 500 }}>
              Refractive Shader Core
            </h2>
            <p className="v3-copy">
              Physical transmission crystal (<code style={{ color: '#d4a276' }}>ior: 1.44</code>)
              with chromatic dispersion suspended inside a 14,336-particle GPU
              curl-noise flow field. Move your cursor to bend the vortex wake.
            </p>
          </div>
        </section>

        {/* Chapter 2: Stage 3 MeshPortalMaterial 3D Dimensional Worlds */}
        <section id="v3-chapter-2" className="v3-chapter">
          <div className={`v3-portal-dock interactive ${cardsHidden ? 'hidden' : ''}`}>
            <div className="v3-filter-bar" role="tablist" aria-label="Filter portals">
              {PROJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat}
                  className={`v3-filter-btn ${activeCategory === cat ? 'active' : ''}`}
                  onClick={() => onCategoryChange(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="v3-portal-strip">
              {filteredProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  className="v3-portal-Launcher-card"
                  onMouseEnter={() => onHoverProject(proj.id)}
                  onMouseLeave={() => onHoverProject(null)}
                  onClick={() => onSelectPortal(proj.id)}
                >
                  <div className="mono-data" style={{ color: '#d4a276' }}>
                    {proj.index} // {proj.category}
                  </div>
                  <div style={{ fontSize: '1rem', fontWeight: 500, marginTop: '0.25rem', color: '#fff' }}>
                    {proj.title}
                  </div>
                  <div className="mono-data" style={{ color: '#9ec1e3', marginTop: '0.45rem' }}>
                    Fly into 3D portal ↗
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 3: Panoramic Studio & Signal */}
        <section id="v3-chapter-3" className="v3-chapter">
          <div className={`v3-card interactive ${cardsHidden ? 'hidden' : ''}`}>
            <h2 style={{ fontSize: '1.9rem', fontWeight: 500 }}>
              Let&apos;s Build Together
            </h2>
            <p className="v3-copy">
              Open for interactive WebGL products, real-time shader pipelines,
              and creative engineering collaborations.
            </p>
            <div className="v3-actions">
              {PORTFOLIO.links.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  target={link.href.startsWith('http') ? '_blank' : undefined}
                  rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                  className="v3-cta secondary"
                >
                  {link.label} ↗
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <div className="scroll-progress-rail" aria-hidden="true">
        <div
          className="scroll-progress-fill"
          style={{
            background: '#9ec1e3',
            transform: `scaleX(${Math.max(0.02, Math.min(1, scrollProgress))})`,
          }}
        />
      </div>
    </>
  );
}
