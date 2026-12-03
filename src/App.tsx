import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Lenis from 'lenis';
import {
  EXPRESSION_ORDER,
  PORTFOLIO,
  type AvatarExpression,
} from './data/portfolio';
import { AmbientAudioController } from './audio/ambientAudio';
import { Experience } from './scene/Experience';
import { getChapterIndex } from './scene/cameraMath';
import { setScrollVelocity } from './scene/motionStore';
import { Preloader } from './components/Preloader';
import { CustomCursor } from './components/CustomCursor';
import { NavigationHud } from './components/NavigationHud';
import { ChapterOverlay } from './components/ChapterOverlay';
import { ProjectDrawer } from './components/ProjectDrawer';

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [expression, setExpression] = useState<AvatarExpression>('neutral');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [hoveredProjectId, setHoveredProjectId] = useState<string | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [cameraCoords, setCameraCoords] = useState<[number, number, number]>([
    -0.85, 1.38, 3.35,
  ]);

  const lenisRef = useRef<Lenis | null>(null);
  const audioRef = useRef<AmbientAudioController | null>(null);

  // Detect prefers-reduced-motion
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Initialize procedural Web Audio controller
  useEffect(() => {
    const controller = new AmbientAudioController();
    audioRef.current = controller;
    return () => controller.dispose();
  }, []);

  // Initialize Lenis smooth scrolling
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const updateProgress = () => {
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      setScrollProgress(Math.max(0, Math.min(1, window.scrollY / maxScroll)));
    };

    if (reducedMotion) {
      window.addEventListener('scroll', updateProgress, { passive: true });
      updateProgress();
      return () => window.removeEventListener('scroll', updateProgress);
    }

    const lenis = new Lenis({
      duration: 1.15,
      smoothWheel: true,
    });
    lenisRef.current = lenis;
    lenis.on('scroll', (e: { velocity: number }) => {
      setScrollVelocity(e.velocity);
      updateProgress();
    });

    let raf = 0;
    const loop = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    updateProgress();

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  const activeChapter = useMemo(
    () => getChapterIndex(scrollProgress),
    [scrollProgress]
  );

  const activeProject = useMemo(
    () => PORTFOLIO.projects.find((p) => p.id === activeProjectId) ?? null,
    [activeProjectId]
  );

  const handleCycleExpression = useCallback(() => {
    audioRef.current?.playHoverTick();
    setExpression((prev) => {
      const idx = EXPRESSION_ORDER.indexOf(prev);
      return EXPRESSION_ORDER[(idx + 1) % EXPRESSION_ORDER.length];
    });
  }, []);

  const handleHoverProject = useCallback((id: string | null) => {
    setHoveredProjectId(id);
    if (id) {
      audioRef.current?.playHoverTick();
      setExpression('warmSmile');
    }
  }, []);

  const handleSelectProject = useCallback((id: string) => {
    audioRef.current?.playHoverTick();
    setActiveProjectId(id);
    setExpression('warmSmile');
  }, []);

  const handleCloseDrawer = useCallback(() => {
    setActiveProjectId(null);
  }, []);

  const handleJumpChapter = useCallback((index: number) => {
    setActiveProjectId(null);
    const el = document.getElementById(`chapter-${index}`);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { duration: 1.2 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const handleToggleAudio = useCallback(() => {
    if (!audioRef.current) return;
    const next = audioRef.current.toggle();
    setAudioEnabled(next);
  }, []);

  const cursorLabel = hoveredProjectId ? 'inspect' : null;

  return (
    <>
      <Preloader onReady={() => {}} />
      <CustomCursor label={cursorLabel} reducedMotion={reducedMotion} />

      <Experience
        scrollProgress={scrollProgress}
        expression={expression}
        activeProjectId={activeProjectId}
        hoveredProjectId={hoveredProjectId}
        reducedMotion={reducedMotion}
        onHoverProject={handleHoverProject}
        onSelectProject={handleSelectProject}
        onCycleExpression={handleCycleExpression}
        onCameraTelemetry={setCameraCoords}
      />

      <div className="editorial-scrim" aria-hidden="true" />

      <NavigationHud
        activeChapter={activeChapter}
        scrollProgress={scrollProgress}
        audioEnabled={audioEnabled}
        cameraCoords={cameraCoords}
        onJumpChapter={handleJumpChapter}
        onToggleAudio={handleToggleAudio}
      />

      <ChapterOverlay
        activeChapter={activeChapter}
        expression={expression}
        hoveredProjectId={hoveredProjectId}
        activeProjectId={activeProjectId}
        onExpressionChange={(next) => {
          audioRef.current?.playHoverTick();
          setExpression(next);
        }}
        onHoverProject={handleHoverProject}
        onSelectProject={handleSelectProject}
      />

      <ProjectDrawer project={activeProject} onClose={handleCloseDrawer} />
    </>
  );
}
