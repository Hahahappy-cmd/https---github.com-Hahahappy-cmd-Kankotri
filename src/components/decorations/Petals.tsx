import { useReducedMotion } from 'framer-motion';
export function Petals({ celebrate = false }: { celebrate?: boolean }) {
  const reduce = useReducedMotion();
  if (reduce) return null;
  return (
    <div className={`petals ${celebrate ? 'celebrate' : ''}`} aria-hidden="true">
      {Array.from({ length: celebrate ? 18 : 7 }, (_, i) => (
        <i
          key={i}
          style={{
            left: `${(i * 37 + 11) % 100}%`,
            animationDelay: `${celebrate ? i * 0.07 : -i * 2.1}s`,
            animationDuration: `${celebrate ? 2 + (i % 3) * 0.3 : 13 + (i % 4) * 2}s`,
            opacity: 0.25 + (i % 3) * 0.1,
          }}
        />
      ))}
    </div>
  );
}
