import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';

// A fixed seed keeps the scattered stars stable during language changes.
const stars = (() => {
  let seed = 270122;
  const random = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  return Array.from({ length: 28 }, (_, i) => ({
    // Most stars stay at the edges, away from the central text and illustration.
    x: i < 8 ? 18 + random() * 64 : i % 2 ? 4 + random() * 12 : 84 + random() * 12,
    y: i < 8 ? 5 + random() * 11 : 20 + random() * 72,
    size: i % 6 === 0 ? 5 : 1.5 + random() * 1.8,
    opacity: 0.3 + random() * 0.35,
    duration: 4 + random() * 5,
    delay: -random() * 9,
  }));
})();

export function GarbaNightSky() {
  const sky = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const element = sky.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return (
    <div ref={sky} className="garba-night-sky" aria-hidden="true" data-visible={visible}>
      <span className="garba-moonlight" />
      {stars.map((star, i) => (
        <span
          key={i}
          className={`garba-star${i % 6 === 0 ? ' sparkle' : ''}`}
          style={
            {
              left: `${star.x}%`,
              top: `${star.y}%`,
              '--star-size': `${star.size}px`,
              '--star-opacity': star.opacity,
              '--star-duration': `${star.duration}s`,
              '--star-delay': `${star.delay}s`,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}
