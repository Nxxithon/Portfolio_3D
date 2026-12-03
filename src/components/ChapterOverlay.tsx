import { useMemo } from 'react';
import {
  PORTFOLIO,
  PROJECT_CATEGORIES,
  type AvatarExpression,
  type ProjectCategory,
} from '../data/portfolio';
import { ExpressionSwitcher } from './ExpressionSwitcher';

interface ChapterOverlayProps {
  activeChapter: number;
  activeCategory: ProjectCategory;
  expression: AvatarExpression;
  hoveredProjectId: string | null;
  activeProjectId: string | null;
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
  onCategoryChange,
  onExpressionChange,
  onHoverProject,
  onSelectProject,
  onJumpToProjects,
}: ChapterOverlayProps) {
  const filteredProjects = useMemo(() => {
    if (activeCategory === 'All') return PORTFOLIO.projects;
    return PORTFOLIO.projects.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  const countFor = (cat: ProjectCategory) =>
    cat === 'All'
      ? PORTFOLIO.projects.length
      : PORTFOLIO.projects.filter((p) => p.category === cat).length;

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
          <button
            type="button"
            className="unseen-cta-pill interactive"
            onClick={onJumpToProjects}
          >
            <span>View selected work</span>
            <span aria-hidden="true">↘</span>
          </button>
        </div>
      </section>

      {/* Chapter 1: Selected Projects (Unseen Colonnade Hall + Pill Filter Bar + 2-Column Showcase) */}
      <section id="chapter-1" className="chapter-section projects-hall">
        <div
          className={`projects-shell chapter-content ${
            activeChapter === 1 ? 'active' : ''
          }`}
        >
          <h2 className="display-title">Selected Projects</h2>

          <div
            className="filter-pill-bar interactive"
            role="tablist"
            aria-label="Filter projects by discipline"
          >
            {PROJECT_CATEGORIES.map((cat) => {
              const active = activeCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  className={`filter-pill ${active ? 'active' : ''}`}
                  onClick={() => onCategoryChange(cat)}
                >
                  {cat}
                  <sup>{countFor(cat)}</sup>
                </button>
              );
            })}
          </div>

          <div className="unseen-projects-grid interactive">
            {filteredProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                className="unseen-project-card"
                onMouseEnter={() => onHoverProject(project.id)}
                onMouseLeave={() => onHoverProject(null)}
                onClick={() => onSelectProject(project.id)}
              >
                <div
                  className="unseen-project-preview"
                  style={{
                    background: `radial-gradient(circle at 52% 45%, ${project.accentColor}, ${project.secondaryColor} 78%)`,
                  }}
                >
                  <span className="unseen-preview-tag">
                    {project.stack.slice(0, 2).join(' · ')}
                  </span>
                  <span className="unseen-preview-tag">{project.year}</span>
                </div>

                <div className="unseen-project-caption">
                  <div>
                    <div className="unseen-project-title">{project.title}</div>
                    <div className="unseen-project-role">{project.role}</div>
                  </div>
                  <span className="unseen-arrow" aria-hidden="true">
                    ↘
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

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
