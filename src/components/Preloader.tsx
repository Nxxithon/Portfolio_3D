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
    const duration = 680;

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
    <div
      className={`preloader ${done ? 'done' : ''}`}
      style={{ background: '#070a11', color: '#eef4fc' }}
      aria-hidden={done}
    >
      <div className="v3-wordmark" style={{ pointerEvents: 'none' }}>
        <span className="v3-wordmark-sans">{PORTFOLIO.handle}</span>
        <span className="v3-wordmark-serif">studio®</span>
      </div>
      <div
        className="preloader-bar"
        style={{ background: 'rgba(158, 193, 227, 0.16)' }}
      >
        <div
          className="preloader-fill"
          style={{ width: `${progress}%`, background: '#9ec1e3' }}
        />
      </div>
      <div className="mono-data" style={{ color: '#8ba3be' }}>
        {String(progress).padStart(3, '0')}%
      </div>
    </div>
  );
}
