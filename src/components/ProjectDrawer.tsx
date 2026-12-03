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
      <aside className="drawer-panel" onClick={(e) => e.stopPropagation()}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
          }}
        >
          <span className="mono-data" style={{ color: 'var(--accent-skin)' }}>
            {project.category} · {project.year}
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

        <h3
          className="section-heading"
          style={{ fontSize: 'clamp(1.7rem, 3vw, 2.35rem)' }}
        >
          {project.title}
        </h3>

        <p className="body-copy" style={{ color: 'var(--text-ink)' }}>
          {project.summary}
        </p>

        <div>
          <div
            className="mono-data"
            style={{ color: 'var(--text-muted)', marginBottom: '0.45rem' }}
          >
            engineering_challenge
          </div>
          <p className="body-copy">{project.challenge}</p>
        </div>

        <div>
          <div
            className="mono-data"
            style={{ color: 'var(--text-muted)', marginBottom: '0.55rem' }}
          >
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

        <div
          className="contact-links"
          style={{ marginTop: 'auto', paddingTop: '1rem' }}
        >
          <a
            href={project.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="cta-link"
          >
            <span>source_code</span>
            <span aria-hidden="true">↘</span>
          </a>
          <a
            href={project.liveUrl}
            target="_blank"
            rel="noreferrer"
            className="cta-link"
          >
            <span>open_build</span>
            <span aria-hidden="true">↘</span>
          </a>
        </div>
      </aside>
    </div>
  );
}
