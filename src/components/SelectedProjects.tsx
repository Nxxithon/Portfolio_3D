import { useState, type CSSProperties } from 'react';
import {
  PORTFOLIO,
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../data/portfolio';

type VoxelColumn = readonly [x: number, y: number, height: number];

const PROJECT_SCULPTURES: Record<ProjectItem['shaderVariant'], readonly VoxelColumn[]> = {
  0: [
    [-2, -1, 1], [-1, -2, 1], [-1, -1, 2.4], [0, -2, 1.5], [1, -2, 0.5],
    [-2, 0, 0.6], [-1, 0, 1.8], [0, -1, 3.4], [0, 0, 4.1], [1, -1, 2.5],
    [2, -1, 0.9], [-1, 1, 0.7], [0, 1, 1.4], [1, 0, 2], [1, 1, 0.7],
    [2, 0, 1], [2, 1, 0.5], [3, -1, 0.4],
  ],
  1: [
    [-2, -2, 1.6], [-1, -2, 1.6], [0, -2, 3.6], [1, -2, 3.6], [2, -2, 1.2],
    [-2, -1, 1.6], [-2, 0, 1.6], [-1, 0, 0.5], [0, 0, 2.5], [1, 0, 2.5],
    [2, 0, 1.2], [-1, 1, 0.5], [0, 1, 0.5], [1, 1, 1.2], [2, 1, 1.2],
    [0, 2, 0.5], [1, 2, 0.5], [2, 2, 0.5],
  ],
  2: [
    [-2, -1, 1.2], [-1, -2, 3], [0, -2, 1.6], [1, -2, 2.9], [2, -2, 1],
    [-2, 0, 2], [-1, -1, 1], [0, -1, 4.4], [1, -1, 1.6], [2, -1, 2.4],
    [-1, 0, 2.5], [0, 0, 1], [1, 0, 3.4], [2, 0, 0.7], [-1, 1, 0.8],
    [0, 1, 1.8], [1, 1, 1.1], [2, 1, 0.6],
  ],
  3: [
    [-2, -2, 3.8], [-1, -2, 4.2], [0, -2, 4.2], [1, -2, 3.8], [2, -2, 3.3],
    [-2, -1, 2.9], [2, -1, 3], [-2, 0, 2.9], [0, 0, 0.8], [2, 0, 2.9],
    [-2, 1, 2.2], [-1, 1, 0.5], [0, 1, 0.5], [1, 1, 0.5], [2, 1, 2.2],
  ],
};

function ProjectArtwork({ project }: { project: ProjectItem }) {
  const columns = [...PROJECT_SCULPTURES[project.shaderVariant]].sort(
    ([x1, y1], [x2, y2]) => x1 + y1 - x2 - y2
  );

  return (
    <div
      className="project-artwork"
      aria-hidden="true"
      style={{
        '--project-accent': project.accentColor,
        '--project-shadow': project.secondaryColor,
      } as CSSProperties}
    >
      <div className="project-voxels">
        {columns.map(([x, y, levels]) => {
          const height = 10.2 + levels * 10.5;

          return (
            <span
              key={`${x}:${y}`}
              className="project-voxel"
              style={{
                left: `${50 + (x - y) * 5.3}%`,
                bottom: `${28 - (x + y) * 5.1}%`,
                height: `${height}%`,
                '--voxel-top': `${(10.2 / height) * 100}%`,
              } as CSSProperties}
            >
              <span />
            </span>
          );
        })}
      </div>
    </div>
  );
}

interface SelectedProjectsProps {
  active: boolean;
  activeCategory: ProjectCategory;
  onCategoryChange: (category: ProjectCategory) => void;
  onHoverProject: (id: string | null) => void;
  onSelectProject: (id: string) => void;
}

export function SelectedProjects({
  active,
  activeCategory,
  onCategoryChange,
  onHoverProject,
  onSelectProject,
}: SelectedProjectsProps) {
  const [previewId, setPreviewId] = useState<string | null>(null);
  const projectsFor = (category: ProjectCategory) =>
    category === 'All'
      ? PORTFOLIO.projects
      : PORTFOLIO.projects.filter((project) => project.category === category);

  const projects = projectsFor(activeCategory);
  const preview = projects.find((project) => project.id === previewId) ?? projects[0];

  return (
    <section id="chapter-1" className="chapter-section projects-hall" aria-labelledby="works-title">
      <div className={`projects-shell chapter-content ${active ? 'active' : ''}`}>
        <header className="works-header">
          <h2 className="display-title works-title" id="works-title"><em>Selected</em> Projects</h2>

          <div className="works-filters interactive" role="group" aria-label="Filter projects by discipline">
            {PROJECT_CATEGORIES.map((category) => {
              const count = projectsFor(category).length;

              return (
                <button
                  key={category}
                  type="button"
                  className="works-filter"
                  aria-pressed={activeCategory === category}
                  aria-controls="works-projects works-preview"
                  disabled={count === 0}
                  onClick={() => onCategoryChange(category)}
                >
                  {category} <sup>{count}</sup>
                </button>
              );
            })}
          </div>
        </header>

        {preview && (
          <div className="works-layout interactive">
            <ul className="works-projects" id="works-projects" aria-label="Projects">
              {projects.map((project) => (
                <li key={project.id}>
                  <button
                    type="button"
                    className="works-project"
                    aria-pressed={project.id === preview.id}
                    aria-controls="works-preview"
                    onMouseEnter={() => onHoverProject(project.id)}
                    onMouseLeave={() => onHoverProject(null)}
                    onClick={() => setPreviewId(project.id)}
                  >
                    <span className="works-project-title">{project.title}</span>
                    <span className="works-project-meta mono-data">{project.category} / {project.year}</span>
                    <span className="works-project-arrow" aria-hidden="true">→</span>
                  </button>
                </li>
              ))}
            </ul>

            <article className="works-preview" id="works-preview" aria-labelledby="works-preview-title">
              <ProjectArtwork key={preview.id} project={preview} />
              <div className="works-preview-content">
                <h3 id="works-preview-title">{preview.title}</h3>
                <p className="works-preview-summary">{preview.summary}</p>
                <p className="works-preview-stack mono-data">{preview.stack.join(' · ')}</p>
                <button type="button" className="works-case-study" onClick={() => onSelectProject(preview.id)}>
                  View case study <span aria-hidden="true">↗</span>
                </button>
              </div>
            </article>
          </div>
        )}
      </div>
    </section>
  );
}
