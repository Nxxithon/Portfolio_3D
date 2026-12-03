import {
  PORTFOLIO,
  type AvatarExpression,
} from '../data/portfolio';
import { ExpressionSwitcher } from './ExpressionSwitcher';

interface ChapterOverlayProps {
  activeChapter: number;
  expression: AvatarExpression;
  hoveredProjectId: string | null;
  activeProjectId: string | null;
  onExpressionChange: (next: AvatarExpression) => void;
  onHoverProject: (id: string | null) => void;
  onSelectProject: (id: string) => void;
}

export function ChapterOverlay({
  activeChapter,
  expression,
  hoveredProjectId,
  activeProjectId,
  onExpressionChange,
  onHoverProject,
  onSelectProject,
}: ChapterOverlayProps) {
  return (
    <main className="scroll-track">
      {/* Chapter 1: Hero */}
      <section id="chapter-0" className="chapter-section">
        <div
          className={`chapter-content ${activeChapter === 0 ? 'active' : ''}`}
          style={{ maxWidth: '560px' }}
        >
          <h1 className="display-title">{PORTFOLIO.name}</h1>
          <p
            className="body-copy"
            style={{ marginTop: '1.15rem', color: 'var(--text-primary)' }}
          >
            {PORTFOLIO.role}
          </p>
          <p className="body-copy" style={{ marginTop: '0.6rem' }}>
            {PORTFOLIO.tagline}
          </p>
          <p
            className="mono-data"
            style={{ marginTop: '1.8rem', color: 'var(--accent-shirt)' }}
          >
            scroll to navigate · click avatar to switch mood
          </p>
        </div>
      </section>

      {/* Chapter 2: Selected Works */}
      <section id="chapter-1" className="chapter-section">
        <div
          className={`chapter-content ${activeChapter === 1 ? 'active' : ''}`}
          style={{ maxWidth: '420px' }}
        >
          <h2 className="section-heading">Selected Works</h2>
          <p className="body-copy" style={{ marginTop: '0.85rem' }}>
            Click any 3D monolith in the scene or pick a build below to inspect
            architecture and shaders.
          </p>
          <div className="works-list interactive">
            {PORTFOLIO.projects.map((project) => {
              const isHighlighted =
                hoveredProjectId === project.id ||
                activeProjectId === project.id;
              return (
                <button
                  key={project.id}
                  type="button"
                  className={`work-row ${isHighlighted ? 'active' : ''}`}
                  onMouseEnter={() => onHoverProject(project.id)}
                  onMouseLeave={() => onHoverProject(null)}
                  onClick={() => onSelectProject(project.id)}
                >
                  <div>
                    <div className="work-row-title">{project.title}</div>
                    <div className="work-row-meta">{project.role}</div>
                  </div>
                  <span className="work-row-meta">{project.year}</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Chapter 3: About & Expression Control */}
      <section id="chapter-2" className="chapter-section">
        <div
          className={`chapter-content ${activeChapter === 2 ? 'active' : ''}`}
          style={{ maxWidth: '520px' }}
        >
          <h2 className="section-heading">About & Craft</h2>
          <p className="body-copy" style={{ marginTop: '1rem' }}>
            {PORTFOLIO.bio}
          </p>

          <ExpressionSwitcher
            expression={expression}
            onChange={onExpressionChange}
          />

          <div className="skills-grid">
            {PORTFOLIO.skills.map((group) => (
              <div key={group.group}>
                <div className="skill-group-title">{group.group}</div>
                <div className="skill-items">{group.items.join(' · ')}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chapter 4: Contact */}
      <section id="chapter-3" className="chapter-section">
        <div
          className={`chapter-content ${activeChapter === 3 ? 'active' : ''}`}
          style={{ maxWidth: '580px' }}
        >
          <h2 className="section-heading">Let&apos;s Build Something Memorable</h2>
          <p className="body-copy" style={{ marginTop: '1rem' }}>
            Open for creative engineering, interactive WebGL experiences, and
            frontend architecture collaborations.
          </p>

          <div className="contact-links interactive">
            {PORTFOLIO.links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                target={link.href.startsWith('http') ? '_blank' : undefined}
                rel={link.href.startsWith('http') ? 'noreferrer' : undefined}
                className="cta-link"
              >
                <span>{link.label}</span>
                <svg
                  width="13"
                  height="13"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <line x1="7" y1="17" x2="17" y2="7" />
                  <polyline points="7 7 17 7 17 17" />
                </svg>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
