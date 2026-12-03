import { Component, type ReactNode, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { PORTFOLIO, type AvatarExpression } from '../data/portfolio';
import { CameraRig } from './CameraRig';
import { StylizedAvatar } from './character/StylizedAvatar';
import { Atmosphere } from './world/Atmosphere';
import { FloatingCodePane } from './world/FloatingCodePane';
import { ProjectMonoliths } from './world/ProjectMonoliths';

interface ExperienceProps {
  scrollProgress: number;
  expression: AvatarExpression;
  activeProjectId: string | null;
  hoveredProjectId: string | null;
  reducedMotion: boolean;
  onHoverProject: (id: string | null) => void;
  onSelectProject: (id: string) => void;
  onCycleExpression: () => void;
  onCameraTelemetry?: (coords: [number, number, number]) => void;
}

function isWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function WebGLFallbackView() {
  return (
    <div className="webgl-fallback">
      <h1 className="display-title">{PORTFOLIO.name}</h1>
      <p className="body-copy">
        {PORTFOLIO.role} — {PORTFOLIO.tagline}
      </p>
      <p className="mono-data" style={{ color: 'var(--accent-skin)' }}>
        WebGL is unavailable in this browser context. Displaying accessible portfolio index.
      </p>
      <div className="works-list" style={{ maxWidth: '100%' }}>
        {PORTFOLIO.projects.map((p) => (
          <a
            key={p.id}
            href={p.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="work-row interactive"
          >
            <div>
              <div className="work-row-title">{p.title}</div>
              <div className="body-copy" style={{ fontSize: '0.88rem' }}>
                {p.summary}
              </div>
            </div>
            <span className="work-row-meta">{p.year}</span>
          </a>
        ))}
      </div>
      <div className="contact-links">
        {PORTFOLIO.links.map((link) => (
          <a
            key={link.href}
            href={link.href}
            target="_blank"
            rel="noreferrer"
            className="cta-link interactive"
          >
            {link.label}
          </a>
        ))}
      </div>
    </div>
  );
}

class SceneErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return <WebGLFallbackView />;
    }
    return this.props.children;
  }
}

export function Experience({
  scrollProgress,
  expression,
  activeProjectId,
  hoveredProjectId,
  reducedMotion,
  onHoverProject,
  onSelectProject,
  onCycleExpression,
  onCameraTelemetry,
}: ExperienceProps) {
  const webglSupported = useMemo(() => isWebGLAvailable(), []);

  const focusedProjectIndex = useMemo(() => {
    if (!activeProjectId) return null;
    const idx = PORTFOLIO.projects.findIndex((p) => p.id === activeProjectId);
    return idx >= 0 ? idx : null;
  }, [activeProjectId]);

  if (!webglSupported) {
    return <WebGLFallbackView />;
  }

  return (
    <SceneErrorBoundary>
      <div className="canvas-stage" aria-hidden="true">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 38, near: 0.1, far: 80, position: [-0.85, 1.38, 3.35] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <fog attach="fog" args={['#0b0e15', 6.5, 18]} />

          {/* Studio lighting tuned to Nxxithon's turnaround palette */}
          <ambientLight intensity={0.62} color="#dce8f7" />
          <directionalLight
            position={[2.8, 4.2, 3.2]}
            intensity={1.65}
            color="#fff6ec"
            castShadow
            shadow-mapSize={[1024, 1024]}
          />
          {/* Warm sand rim light */}
          <directionalLight
            position={[-2.6, 2.4, -2.5]}
            intensity={1.15}
            color="#f2c6a0"
          />
          {/* Cool sky-blue fill light */}
          <pointLight
            position={[1.8, 1.8, -1.2]}
            intensity={2.2}
            distance={8}
            color="#9ec1e3"
          />

          <CameraRig
            scrollProgress={scrollProgress}
            focusedProjectIndex={focusedProjectIndex}
            reducedMotion={reducedMotion}
            onCameraTelemetry={onCameraTelemetry}
          />

          <Atmosphere
            scrollProgress={scrollProgress}
            reducedMotion={reducedMotion}
          />

          <StylizedAvatar
            expression={expression}
            scrollProgress={scrollProgress}
            onCycleExpression={onCycleExpression}
            reducedMotion={reducedMotion}
          />

          <FloatingCodePane
            lines={PORTFOLIO.codeSnippet}
            scrollProgress={scrollProgress}
            reducedMotion={reducedMotion}
          />

          <ProjectMonoliths
            projects={PORTFOLIO.projects}
            activeProjectId={activeProjectId}
            hoveredProjectId={hoveredProjectId}
            onHoverProject={onHoverProject}
            onSelectProject={onSelectProject}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
