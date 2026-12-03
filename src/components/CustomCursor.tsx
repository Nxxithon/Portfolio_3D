import { useEffect, useRef, useState } from 'react';

interface CustomCursorProps {
  label: string | null;
  reducedMotion: boolean;
}

/**
 * Unseen-inspired inertia-damped thin dark cursor ring that stretches subtly
 * along velocity direction and hides cleanly when hovering project thumbnails.
 */
export function CustomCursor({ label, reducedMotion }: CustomCursorProps) {
  const cursorRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (reducedMotion || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let currentX = targetX;
    let currentY = targetY;
    let raf = 0;

    const onMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
    };

    const animate = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.18;
      currentY += dy * 0.18;

      const speed = Math.min(28, Math.hypot(dx, dy));
      const stretch = 1 + speed * 0.012;
      const squash = 1 / Math.sqrt(stretch);
      const angle = Math.atan2(dy, dx) * (180 / Math.PI);

      if (cursorRef.current) {
        cursorRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${angle}deg) scale(${stretch}, ${squash})`;
      }
      raf = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(animate);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  if (!enabled) return null;

  return (
    <div
      ref={cursorRef}
      className={`custom-cursor ${label ? 'expanded' : ''}`}
      aria-hidden="true"
    />
  );
}
