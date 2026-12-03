import { useEffect, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';

interface PreloaderProps {
  onReady: () => void;
}

export function Preloader({ onReady }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    let frame = 0;
    const start = performance.now();
    const duration = 720;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        frame = requestAnimationFrame(tick);
      } else {
        setDone(true);
        onReady();
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onReady]);

  return (
    <div className={`preloader ${done ? 'done' : ''}`} aria-hidden={done}>
      <div className="mono-data" style={{ color: 'var(--text-primary)' }}>
        {PORTFOLIO.handle} // initializing WebGL scene
      </div>
      <div className="preloader-bar">
        <div className="preloader-fill" style={{ width: `${progress}%` }} />
      </div>
      <div className="mono-data" style={{ color: 'var(--text-muted)' }}>
        {String(progress).padStart(3, '0')}%
      </div>
    </div>
  );
}
