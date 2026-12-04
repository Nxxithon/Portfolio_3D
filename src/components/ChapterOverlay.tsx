import {
  PORTFOLIO,
  type AvatarExpression,
  type ProjectCategory,
} from '../data/portfolio';
import { ExpressionSwitcher } from './ExpressionSwitcher';
import { SelectedProjects } from './SelectedProjects';

interface ChapterOverlayProps {
  activeChapter: number;
  activeCategory: ProjectCategory;
  expression: AvatarExpression;
  expressionOrder: ReadonlyArray<AvatarExpression>;
  onGreet?: () => void;
  onCategoryChange: (cat: ProjectCategory) => void;
  onExpressionChange: (next: AvatarExpression) => void;
  onHoverProject: (id: string | null) => void;
  onSelectProject: (id: string) => void;
  onJumpToProjects: () => void;
}

export function ChapterOverlay({
  activeChapter,
  activeCategory,
  expression,
  expressionOrder,
  onGreet,
  onCategoryChange,
  onExpressionChange,
  onHoverProject,
  onSelectProject,
  onJumpToProjects,
}: ChapterOverlayProps) {
  return (
    <main className="scroll-track">
      {/* Chapter 0: Index Courtyard (Unseen serif-italic + sans composition) */}
      <section id="chapter-0" className="chapter-section">
        <div
          className={`chapter-content ${activeChapter === 0 ? 'active' : ''}`}
          style={{ maxWidth: '520px' }}
        >
          <h1 className="hero-headline">
            <span className="hero-italic">Engineering the</span>
            <span className="hero-sans">unexpected</span>
          </h1>
          <p className="body-copy" style={{ marginTop: '1.15rem' }}>
            {PORTFOLIO.role} — {PORTFOLIO.tagline}
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="unseen-cta-pill interactive"
              onClick={onJumpToProjects}
            >
              <span>View selected work</span>
              <span aria-hidden="true">↘</span>
            </button>
            {onGreet && (
              <button type="button" className="unseen-cta-pill interactive" onClick={onGreet}>
                Say hi
              </button>
            )}
          </div>
        </div>
      </section>

      <SelectedProjects
        active={activeChapter === 1}
        activeCategory={activeCategory}
        onCategoryChange={onCategoryChange}
        onHoverProject={onHoverProject}
        onSelectProject={onSelectProject}
      />

      {/* Chapter 2: About & Craft (Close-up of Voxel Avatar + Live-Typing scene.ts Panel) */}
      <section id="chapter-2" className="chapter-section">
        <div
          className={`about-editorial-panel chapter-content ${
            activeChapter === 2 ? 'active' : ''
          }`}
        >
          <h2 className="section-heading">About & Craft</h2>
          <p className="body-copy" style={{ marginTop: '0.9rem' }}>
            {PORTFOLIO.bio}
          </p>

          <ExpressionSwitcher
            expression={expression}
            expressions={expressionOrder}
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

      {/* Chapter 3: Contact */}
      <section id="chapter-3" className="chapter-section">
        <div
          className={`about-editorial-panel chapter-content ${
            activeChapter === 3 ? 'active' : ''
          }`}
          style={{ maxWidth: '560px' }}
        >
          <h2 className="section-heading">Let&apos;s Create Together</h2>
          <p className="body-copy" style={{ marginTop: '0.9rem' }}>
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
                <span aria-hidden="true">↘</span>
              </a>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
