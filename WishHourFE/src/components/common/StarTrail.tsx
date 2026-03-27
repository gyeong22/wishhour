import { useEffect, useRef } from 'react';

export default function StarTrail() {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let lastTime = 0;
    const timeoutIds: number[] = [];

    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();

      if (now - lastTime < 30) return;
      lastTime = now;

      const star = document.createElement('span');
      star.className = 'trail-star';
      star.textContent = '✦';

      const size = Math.random() * 12 + 10;
      const driftX = (Math.random() - 0.5) * 60;
      const rotate = Math.random() * 180 - 90;

      star.style.left = `${e.clientX}px`;
      star.style.top = `${e.clientY}px`;
      star.style.fontSize = `${size}px`;
      star.style.setProperty('--drift-x', `${driftX}px`);
      star.style.setProperty('--rotate', `${rotate}deg`);

      container.appendChild(star);

      const timeoutId = window.setTimeout(() => {
        star.remove();
      }, 900);

      timeoutIds.push(timeoutId);
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      timeoutIds.forEach(window.clearTimeout);
    };
  }, []);

  return <div ref={containerRef} className="star-trail-container" />;
}
