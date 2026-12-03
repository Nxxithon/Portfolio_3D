import { useEffect } from 'react';
import type { ProjectItem } from '../data/portfolio';

interface ProjectDrawerProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDrawer({ project, onClose }: ProjectDrawerProps) {
  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="drawer-backdrop interactive"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <aside
        className="drawer-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <span className="mono-data" style={{ color: 'var(--accent-skin)' }}>
            {project.role} · {project.year}
          </span>
          <button
            type="button"
            className="hud-pill"
            onClick={onClose}
            aria-label="Close project details"
          >
            esc / close
          </button>
        </div>

        <h3 className="section-heading" style={{ fontSize: 'clamp(1.7rem, 3vw, 2.4rem)' }}>
          {project.title}
        </h3>

        <p className="body-copy" style={{ color: 'var(--text-primary)' }}>
          {project.summary}
        </p>

        <div>
          <div className="mono-data" style={{ color: 'var(--text-muted)', marginBottom: '0.5rem' }}>
            engineering_challenge
          </div>
          <p className="body-copy">{project.challenge}</p>
        </div>

        <div>
          <div className="mono-data" style={{ color: 'var(--text-muted)', marginBottom: '0.6rem' }}>
            stack
          </div>
          <div className="stack-tags">
            {project.stack.map((tech) => (
              <span key={tech} className="stack-tag">
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="contact-links" style={{ marginTop: 'auto', paddingTop: '1rem' }}>
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="cta-link"
          >
            source_code
          </a>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="cta-link"
          >
            open_build
          </a>
        </div>
      </aside>
    </div>
  );
}
