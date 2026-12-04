import { Component, lazy, type ReactNode, Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import {
  PORTFOLIO,
  type AvatarExpression,
  type ProjectCategory,
} from '../data/portfolio';
import { CameraRig } from './CameraRig';
import { PostEffects } from './PostEffects';
import { StylizedAvatar } from './character/StylizedAvatar';
import { Atmosphere } from './world/Atmosphere';
import { UnseenArchitecture } from './world/UnseenArchitecture';
import { FlutteringButterflies } from './world/FlutteringButterflies';
import { FloatingCodePane } from './world/FloatingCodePane';
import { ProjectMonoliths } from './world/ProjectMonoliths';

const IllustratedAvatar = lazy(() => import('./character/IllustratedAvatar'));

interface ExperienceProps {
  illustratedAvatarPreview: boolean;
  greetingId: number;
  thinkingId: number;
  scrollProgress: number;
  expression: AvatarExpression;
  activeCategory: ProjectCategory;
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
      <p className="mono-data">
        WebGL is unavailable in this browser context. Displaying accessible portfolio index.
      </p>
      <div className="unseen-projects-grid">
        {PORTFOLIO.projects.map((p) => (
          <a
            key={p.id}
            href={p.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="unseen-project-card interactive"
          >
            <div className="unseen-project-caption">
              <div>
                <div className="unseen-project-title">{p.title}</div>
                <div className="unseen-project-role">{p.role}</div>
              </div>
              <span aria-hidden="true">↘</span>
            </div>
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
  illustratedAvatarPreview,
  greetingId,
  thinkingId,
  scrollProgress,
  expression,
  activeCategory,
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

  const fogHex = scrollProgress < 0.22 ? '#f1eae8' : '#f3f4f6';
  const hasProjectFocus = Boolean(hoveredProjectId || activeProjectId);

  return (
    <SceneErrorBoundary>
      <div className="canvas-stage" aria-hidden="true">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ fov: 38, near: 0.1, far: 60, position: [-0.3, 1.38, 4.25] }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <fog attach="fog" args={[fogHex, 6.2, 16.5]} />

          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={1.8}
              color="#ffffff"
              position={[0, 6, 2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[10, 10, 1]}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#ffe9dc"
              position={[5, 3, 2]}
              scale={[6, 4, 1]}
              target={[0, 1.2, 0]}
            />
            <Lightformer
              form="rect"
              intensity={1.2}
              color="#dce6f7"
              position={[-5, 3, -2]}
              scale={[6, 4, 1]}
              target={[0, 1.2, 0]}
            />
          </Environment>

          <hemisphereLight args={['#ffffff', '#dfd5d0', 1.15]} />
          <directionalLight
            position={[4.2, 5.6, 3.2]}
            intensity={1.55}
            color="#fff8f2"
            castShadow
            shadow-mapSize={[1024, 1024]}
            shadow-bias={-0.0004}
          />
          <directionalLight
            position={[-3.5, 2.8, 2.0]}
            intensity={0.55}
            color="#e4ecfa"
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

          <UnseenArchitecture
            scrollProgress={scrollProgress}
            reducedMotion={reducedMotion}
          />

          <FlutteringButterflies reducedMotion={reducedMotion} />

          <Suspense fallback={null}>
            {illustratedAvatarPreview ? (
              <IllustratedAvatar
                expression={expression}
                greetingId={greetingId}
                thinkingId={thinkingId}
                hasProjectFocus={hasProjectFocus}
                scrollProgress={scrollProgress}
                onCycleExpression={onCycleExpression}
                reducedMotion={reducedMotion}
              />
            ) : (
              <StylizedAvatar
                expression={expression}
                scrollProgress={scrollProgress}
                onCycleExpression={onCycleExpression}
                reducedMotion={reducedMotion}
              />
            )}
          </Suspense>

          <FloatingCodePane
            lines={PORTFOLIO.codeSnippet}
            scrollProgress={scrollProgress}
            reducedMotion={reducedMotion}
          />

          <ProjectMonoliths
            projects={PORTFOLIO.projects}
            activeCategory={activeCategory}
            activeProjectId={activeProjectId}
            hoveredProjectId={hoveredProjectId}
            onHoverProject={onHoverProject}
            onSelectProject={onSelectProject}
            reducedMotion={reducedMotion}
          />

          <PostEffects reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </SceneErrorBoundary>
  );
}
