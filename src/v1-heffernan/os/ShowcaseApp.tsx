import { useEffect, useMemo, useRef, useState } from 'react';
import {
  PORTFOLIO,
  PROJECT_CATEGORIES,
  type ProjectCategory,
  type ProjectItem,
} from '../../data/portfolio';
import actionSheetUrl from '../../scene/character/oak-action-sheet.jpg';

type EditorialTheme = 'paper' | 'ink';
type SectionId = 'work' | 'about' | 'contact';
type ActionPoseKey = 'wave' | 'present' | 'devMode' | 'thinking';
type ReactionKey = 'focused' | 'excited' | 'wink';

interface SpriteCropSpec {
  label: string;
  /** Normalized source bounds [x0, y0, x1, y1] in oak-action-sheet.jpg (1376x768) */
  crop: [number, number, number, number];
  note?: string;
}

const SHEET_W = 1376;
const SHEET_H = 768;

const POSE_CROPS: Record<ActionPoseKey, SpriteCropSpec> = {
  wave: {
    label: 'Wave',
    crop: [0.036, 0.064, 0.246, 0.62],
    note: 'Greeting arrival state',
  },
  present: {
    label: 'Present',
    crop: [0.248, 0.064, 0.488, 0.62],
    note: 'Showcasing selected builds',
  },
  devMode: {
    label: 'Dev Mode',
    crop: [0.496, 0.064, 0.635, 0.62],
    note: 'Deep coding & shader tuning',
  },
  thinking: {
    label: 'Thinking',
    crop: [0.634, 0.064, 0.794, 0.62],
    note: 'System architecture review',
  },
};

const BADGE_CROPS: Record<ReactionKey, SpriteCropSpec> = {
  focused: { label: 'Focused', crop: [0.842, 0.058, 0.954, 0.282] },
  excited: { label: 'Excited', crop: [0.842, 0.336, 0.954, 0.562] },
  wink: { label: 'Playful Wink', crop: [0.842, 0.612, 0.954, 0.84] },
};

function ArrowUpRightIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M4.5 11.5L11.5 4.5M6 4.5h5.5V10" />
    </svg>
  );
}

function ArrowDownIcon() {
  return (
    <svg
      width="13"
      height="13"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="square"
      aria-hidden="true"
    >
      <path d="M8 3.5v9M4.5 9L8 12.5 11.5 9" />
    </svg>
  );
}

function ThemeContrastIcon({ theme }: { theme: EditorialTheme }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="5.5" />
      {theme === 'paper' ? (
        <path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" />
      ) : (
        <path d="M8 2.5a5.5 5.5 0 0 0 0 11z" fill="currentColor" />
      )}
    </svg>
  );
}

function SheetCropImage({
  spec,
  boxWidth,
  boxHeight,
}: {
  spec: SpriteCropSpec;
  boxWidth: number;
  boxHeight: number;
}) {
  const [x0, y0, x1, y1] = spec.crop;
  const srcCropW = (x1 - x0) * SHEET_W;
  const srcCropH = (y1 - y0) * SHEET_H;
  const scale = Math.min(boxWidth / srcCropW, boxHeight / srcCropH) * 0.96;
  const renderW = SHEET_W * scale;
  const renderH = SHEET_H * scale;
  const cx = (x0 + x1) * 0.5;
  const cy = (y0 + y1) * 0.5;

  return (
    <img
      src={actionSheetUrl}
      alt={spec.label}
      draggable={false}
      style={{
        position: 'absolute',
        width: `${renderW}px`,
        height: `${renderH}px`,
        maxWidth: 'none',
        left: `${boxWidth * 0.5 - cx * renderW}px`,
        top: `${boxHeight * 0.5 - cy * renderH}px`,
        clipPath: `inset(${y0 * 100}% ${(1 - x1) * 100}% ${(1 - y1) * 100}% ${x0 * 100}%)`,
        pointerEvents: 'none',
      }}
    />
  );
}

/**
 * Handcrafted mathematical 3D wireframe sculpture plate (real perspective projection)
 * reacting smoothly to cursor movement.
 */
function EditorialWireframePlate({ theme }: { theme: EditorialTheme }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Precompute a clean architectural torus-ring + meridian wireframe mesh
    const rings = 14;
    const segs = 22;
    const R = 1.05;
    const r = 0.42;
    let raf = 0;
    let t = 0;
    let lastPaint = 0;

    const project = (
      x: number,
      y: number,
      z: number,
      rx: number,
      ry: number,
      w: number,
      h: number
    ) => {
      const cy = Math.cos(ry);
      const sy = Math.sin(ry);
      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;

      const cx = Math.cos(rx);
      const sx = Math.sin(rx);
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      const fov = 3.2;
      const scale = fov / (fov + z2 + 1.8);
      return {
        x: w * 0.5 + x1 * scale * Math.min(w, h) * 0.42,
        y: h * 0.5 + y2 * scale * Math.min(w, h) * 0.42,
        depth: z2,
      };
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden || now - lastPaint < 32) return;
      lastPaint = now;
      t += 0.015;
      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const lineInk =
        theme === 'paper'
          ? 'rgba(17, 19, 24, 0.24)'
          : 'rgba(235, 240, 248, 0.22)';
      const accentInk =
        theme === 'paper'
          ? 'rgba(29, 78, 137, 0.52)'
          : 'rgba(158, 193, 227, 0.58)';
      const warmInk =
        theme === 'paper'
          ? 'rgba(166, 102, 42, 0.48)'
          : 'rgba(212, 162, 118, 0.52)';

      // Subtle architectural registration crosshairs
      ctx.strokeStyle = lineInk;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.5, 14);
      ctx.lineTo(w * 0.5, h - 14);
      ctx.moveTo(14, h * 0.5);
      ctx.lineTo(w - 14, h * 0.5);
      ctx.stroke();

      const ry = t + pointerRef.current.x * 0.7;
      const rx = 0.52 + pointerRef.current.y * 0.45;

      // Latitude rings
      for (let i = 0; i < rings; i++) {
        const v = (i / rings) * Math.PI * 2;
        ctx.beginPath();
        ctx.strokeStyle = i % 4 === 0 ? accentInk : lineInk;
        ctx.lineWidth = i % 4 === 0 ? 1.15 : 0.75;
        for (let j = 0; j <= segs; j++) {
          const u = (j / segs) * Math.PI * 2;
          const x = (R + r * Math.cos(v)) * Math.cos(u);
          const y = (R + r * Math.cos(v)) * Math.sin(u);
          const z = r * Math.sin(v);
          const p = project(x, y, z, rx, ry, w, h);
          if (j === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }

      // Longitude meridians
      for (let j = 0; j < segs; j += 2) {
        const u = (j / segs) * Math.PI * 2;
        ctx.beginPath();
        ctx.strokeStyle = j % 6 === 0 ? warmInk : lineInk;
        ctx.lineWidth = j % 6 === 0 ? 1.1 : 0.65;
        for (let i = 0; i <= rings; i++) {
          const v = (i / rings) * Math.PI * 2;
          const x = (R + r * Math.cos(v)) * Math.cos(u);
          const y = (R + r * Math.cos(v)) * Math.sin(u);
          const z = r * Math.sin(v);
          const p = project(x, y, z, rx, ry, w, h);
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [theme]);

  return (
    <canvas
      ref={canvasRef}
      width={300}
      height={240}
      className="h1-ed-plate-canvas"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          pointerRef.current = {
            x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
            y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
          };
        }
      }}
      onPointerLeave={() => {
        pointerRef.current = { x: 0, y: 0 };
      }}
    />
  );
}

/**
 * Generative architectural study plate unique to the selected project.
 */
function ProjectSpecimenCanvas({
  project,
  theme,
}: {
  project: ProjectItem;
  theme: EditorialTheme;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Subtle tonal plate ground
    ctx.fillStyle = theme === 'paper' ? '#eae6dc' : '#101624';
    ctx.fillRect(0, 0, w, h);

    // Fine coordinate grid
    ctx.strokeStyle =
      theme === 'paper'
        ? 'rgba(17, 19, 24, 0.08)'
        : 'rgba(235, 240, 248, 0.07)';
    ctx.lineWidth = 1;
    for (let x = 24; x < w; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, h);
      ctx.stroke();
    }
    for (let y = 24; y < h; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Seed parametric harmonic curves from project index
    const seed = Number.parseInt(project.index, 10) || 1;
    const cx = w * 0.5;
    const cy = h * 0.52;

    for (let layer = 0; layer < 5; layer++) {
      ctx.beginPath();
      ctx.strokeStyle =
        layer === 0
          ? project.accentColor
          : theme === 'paper'
            ? 'rgba(17, 19, 24, 0.34)'
            : 'rgba(158, 193, 227, 0.36)';
      ctx.lineWidth = layer === 0 ? 1.8 : 0.9;
      const rad = 36 + layer * 16;
      for (let a = 0; a <= Math.PI * 2 + 0.05; a += 0.05) {
        const wobble = Math.sin(a * (seed + 2) + layer * 0.8) * (7 + layer * 2);
        const px = cx + Math.cos(a) * (rad + wobble) * 1.45;
        const py = cy + Math.sin(a) * (rad * 0.72 + wobble * 0.6);
        if (a === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
    }

    // Crisp specimen label in corner
    ctx.fillStyle =
      theme === 'paper'
        ? 'rgba(17, 19, 24, 0.58)'
        : 'rgba(235, 240, 248, 0.58)';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.fillText(
      `FIG. ${project.index} — ${project.category.toUpperCase()}`,
      12,
      18
    );
  }, [project, theme]);

  return (
    <canvas
      ref={canvasRef}
      width={320}
      height={196}
      className="h1-ed-specimen-canvas"
    />
  );
}

export function ShowcaseApp() {
  const [theme, setTheme] = useState<EditorialTheme>('paper');
  const [activeNav, setActiveNav] = useState<SectionId>('work');
  const [category, setCategory] = useState<ProjectCategory>('All');
  const [selectedProj, setSelectedProj] = useState<ProjectItem>(
    PORTFOLIO.projects[0]
  );
  const [poseKey, setPoseKey] = useState<ActionPoseKey>('devMode');
  const [reactionKey, setReactionKey] = useState<ReactionKey>('focused');
  const [sentNote, setSentNote] = useState(false);

  const scrollerRef = useRef<HTMLDivElement>(null);
  const workRef = useRef<HTMLElement>(null);
  const aboutRef = useRef<HTMLElement>(null);
  const contactRef = useRef<HTMLElement>(null);

  const scrollToSection = (id: SectionId) => {
    setActiveNav(id);
    const scroller = scrollerRef.current;
    const target =
      id === 'work'
        ? workRef.current
        : id === 'about'
          ? aboutRef.current
          : contactRef.current;
    if (!scroller || !target) return;
    // Scroll ONLY the inner container — never scrollIntoView(), which shifts outer CSS3D wrappers offscreen
    scroller.scrollTo({
      top: Math.max(0, target.offsetTop - 8),
      behavior: 'smooth',
    });
  };

  const filteredProjects = useMemo(
    () =>
      category === 'All'
        ? PORTFOLIO.projects
        : PORTFOLIO.projects.filter((p) => p.category === category),
    [category]
  );

  return (
    <div className={`h1-editorial-site theme-${theme}`}>
      {/* Single Clean Sticky Top Menu Bar */}
      <header className="h1-ed-topbar">
        <button
          type="button"
          className="h1-ed-wordmark"
          onClick={() =>
            scrollerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })
          }
        >
          {PORTFOLIO.name}
        </button>

        <nav className="h1-ed-nav" aria-label="Primary navigation">
          {(
            [
              ['work', 'Work'],
              ['about', 'About'],
              ['contact', 'Contact'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className={activeNav === id ? 'active' : ''}
              onClick={() => scrollToSection(id)}
            >
              {label}
            </button>
          ))}
        </nav>

        <div className="h1-ed-top-meta">
          <span className="h1-ed-loc">{PORTFOLIO.location}</span>
          <button
            type="button"
            className="h1-ed-theme-btn"
            onClick={() => setTheme((t) => (t === 'paper' ? 'ink' : 'paper'))}
            title="Switch between Paper and Ink editions"
            aria-label="Toggle color theme"
          >
            <ThemeContrastIcon theme={theme} />
            <span>{theme === 'paper' ? 'Ink' : 'Paper'}</span>
          </button>
        </div>
      </header>

      {/* Single Continuous Editorial Landing Page */}
      <div ref={scrollerRef} className="h1-ed-scroll">
        {/* 1. Opening Statement — Monumental Typography + Live Wireframe Plate */}
        <section className="h1-ed-hero">
          <div className="h1-ed-hero-left">
            <h1>
              <span>{PORTFOLIO.name}</span>
              <em>Creative developer &amp; graphics engineer.</em>
            </h1>
            <p className="h1-ed-lead">{PORTFOLIO.tagline}</p>
            <div className="h1-ed-hero-actions">
              <button
                type="button"
                className="h1-ed-link-primary"
                onClick={() => scrollToSection('work')}
              >
                <span>Selected Work</span>
                <ArrowDownIcon />
              </button>
              <button
                type="button"
                className="h1-ed-link-quiet"
                onClick={() => scrollToSection('contact')}
              >
                <span>Get in Touch</span>
                <ArrowUpRightIcon />
              </button>
            </div>
          </div>

          <div className="h1-ed-hero-right">
            <EditorialWireframePlate theme={theme} />
            <div className="h1-ed-plate-caption">
              <span>PLATE I · INTERACTIVE TORUS STUDY</span>
              <span>WEBGL2 / 60 FPS</span>
            </div>
          </div>
        </section>

        {/* 2. Selected Work — Hairline Index Table + Live Case Study Spread */}
        <section ref={workRef} className="h1-ed-section">
          <div className="h1-ed-section-head">
            <h2>Selected Work</h2>
            <div className="h1-ed-filters" role="tablist" aria-label="Filter projects">
              {PROJECT_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={category === cat}
                  className={category === cat ? 'active' : ''}
                  onClick={() => {
                    setCategory(cat);
                    const nextList =
                      cat === 'All'
                        ? PORTFOLIO.projects
                        : PORTFOLIO.projects.filter((p) => p.category === cat);
                    if (nextList[0]) setSelectedProj(nextList[0]);
                  }}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="h1-ed-index">
            {filteredProjects.map((p) => {
              const isSelected = selectedProj.id === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  className={`h1-ed-index-row ${isSelected ? 'active' : ''}`}
                  onClick={() => setSelectedProj(p)}
                >
                  <span className="col-idx">{p.index}</span>
                  <span className="col-title">{p.title}</span>
                  <span className="col-cat">{p.category}</span>
                  <span className="col-year">{p.year}</span>
                  <span className="col-arrow">
                    <ArrowUpRightIcon />
                  </span>
                </button>
              );
            })}
          </div>

          <article className="h1-ed-case-spread">
            <div className="h1-ed-case-visual">
              <ProjectSpecimenCanvas project={selectedProj} theme={theme} />
            </div>

            <div className="h1-ed-case-body">
              <div className="h1-ed-case-meta">
                <span>{selectedProj.role}</span>
                <span>{selectedProj.year}</span>
              </div>
              <h3>{selectedProj.title}</h3>
              <p className="h1-ed-case-sum">{selectedProj.summary}</p>
              <p className="h1-ed-case-chal">
                <strong>Challenge:</strong> {selectedProj.challenge}
              </p>
              <div className="h1-ed-stack-line">
                {selectedProj.stack.join('  /  ')}
              </div>
              <div className="h1-ed-case-links">
                <a
                  href={selectedProj.repoUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="h1-ed-link-primary"
                >
                  <span>Source Code</span>
                  <ArrowUpRightIcon />
                </a>
                <a
                  href={selectedProj.liveUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="h1-ed-link-quiet"
                >
                  <span>Live Build</span>
                  <ArrowUpRightIcon />
                </a>
              </div>
            </div>
          </article>
        </section>

        {/* 3. About & Capabilities — Editorial Profile + 2D Art Plate */}
        <section ref={aboutRef} className="h1-ed-section">
          <div className="h1-ed-section-head">
            <h2>About &amp; Practice</h2>
            <span className="h1-ed-section-note">
              {PORTFOLIO.role} · {PORTFOLIO.location}
            </span>
          </div>

          <div className="h1-ed-about-spread">
            <div className="h1-ed-art-plate">
              <div className="h1-ed-pose-frame">
                <SheetCropImage
                  spec={POSE_CROPS[poseKey]}
                  boxWidth={184}
                  boxHeight={236}
                />
              </div>
              <div className="h1-ed-caption-tabs">
                {(Object.keys(POSE_CROPS) as ActionPoseKey[]).map((k) => (
                  <button
                    key={k}
                    type="button"
                    className={poseKey === k ? 'active' : ''}
                    onClick={() => setPoseKey(k)}
                  >
                    {POSE_CROPS[k].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h1-ed-about-text">
              <div className="h1-ed-colophon-row">
                <div className="h1-ed-stamp">
                  <SheetCropImage
                    spec={BADGE_CROPS[reactionKey]}
                    boxWidth={56}
                    boxHeight={56}
                  />
                </div>
                <div className="h1-ed-colophon-meta">
                  <strong>{PORTFOLIO.name}</strong>
                  <div className="h1-ed-caption-tabs left">
                    {(Object.keys(BADGE_CROPS) as ReactionKey[]).map((rk) => (
                      <button
                        key={rk}
                        type="button"
                        className={reactionKey === rk ? 'active' : ''}
                        onClick={() => setReactionKey(rk)}
                      >
                        {BADGE_CROPS[rk].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <p className="h1-ed-bio">{PORTFOLIO.bio}</p>

              <div className="h1-ed-capabilities">
                {PORTFOLIO.skills.map((g) => (
                  <div key={g.group} className="h1-ed-cap-col">
                    <h3>{g.group}</h3>
                    <ul>
                      {g.items.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* 4. Contact Footer */}
        <section ref={contactRef} className="h1-ed-section h1-ed-contact">
          <div className="h1-ed-contact-grid">
            <div className="h1-ed-contact-left">
              <h2>Let&apos;s build something worth remembering.</h2>
              <p>
                Available for creative developer roles, interactive WebGL
                experiences, and frontend architecture.
              </p>
              <div className="h1-ed-social-list">
                {PORTFOLIO.links.map((l) => (
                  <a
                    key={l.href}
                    href={l.href}
                    target={l.href.startsWith('http') ? '_blank' : undefined}
                    rel={l.href.startsWith('http') ? 'noreferrer' : undefined}
                    className="h1-ed-link-quiet"
                  >
                    <span>{l.label}</span>
                    <ArrowUpRightIcon />
                  </a>
                ))}
              </div>
            </div>

            <form
              className="h1-ed-form"
              onSubmit={(e) => {
                e.preventDefault();
                setSentNote(true);
              }}
            >
              <input type="text" placeholder="Your name" required />
              <input type="email" placeholder="Email address" required />
              <textarea
                rows={2}
                placeholder="Project brief or note..."
                required
              />
              <button type="submit" className="h1-ed-link-primary">
                <span>{sentNote ? 'Message Sent' : 'Send Message'}</span>
                <ArrowUpRightIcon />
              </button>
            </form>
          </div>
        </section>
      </div>
    </div>
  );
}
