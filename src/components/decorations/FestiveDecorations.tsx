import { Flower, Lotus } from './Ornaments';
import { GarbaNightSky } from './GarbaNightSky';

export function FestiveDecorations({ kind }: { kind: string }) {
  if (!['mehendi', 'sangeet', 'garba', 'haldi', 'wedding', 'baraat'].includes(kind)) return null;
  return (
    <div className={`festive-decoration festive-${kind}`} aria-hidden="true">
      {kind === 'garba' && <GarbaNightSky />}
      <svg className="festive-lights" viewBox="0 0 500 90" preserveAspectRatio="none" fill="none">
        <path d="M0 4Q125 75 250 4Q375 75 500 4" stroke="currentColor" />
        {[35, 90, 155, 215, 285, 345, 410, 465].map((x, i) => (
          <g key={x} className="hanging-lantern" style={{ animationDelay: `${i * -0.6}s` }}>
            <path d={`M${x} ${20 + (i % 3) * 9}v18`} stroke="currentColor" />
            <path
              d={`m${x - 4} ${38 + (i % 3) * 9} 4-4 4 4v12h-8Z`}
              stroke="currentColor"
              fill="currentColor"
              fillOpacity=".25"
            />
          </g>
        ))}
      </svg>
      {kind === 'mehendi' && (
        <div className="mehendi-florals">
          <Lotus />
          <Lotus />
        </div>
      )}
      {(kind === 'mehendi' || kind === 'sangeet' || kind === 'garba') && (
        <>
          <span className="floating-note note-one">♪</span>
          <span className="floating-note note-two">♫</span>
          <svg className="dancing-silhouettes" viewBox="0 0 240 100" fill="currentColor">
            <g opacity=".22">
              <circle cx="34" cy="17" r="6" />
              <path d="m29 28-12 29H7l-3 6h26l8-25 10 16 15-5-2-5-11 2-13-19ZM24 56l-6 33 6 2 9-29 12 29h7L37 57Z" />
              <circle cx="204" cy="17" r="6" />
              <path d="m201 28-18 14-17-10-3 5 20 15 14-10-20 35q26 15 52 0l-20-35 10 7 17-15-3-5-15 10-11-11ZM194 82l-3 14h7l3-14m10 0 4 14h7l-5-14" />
            </g>
          </svg>
        </>
      )}
      {kind === 'haldi' && (
        <>
          <div className="haldi-flowers">
            <Flower />
            <Flower />
            <Flower />
            <Flower />
            <Flower />
          </div>
          <span className="haldi-petal petal-one" />
          <span className="haldi-petal petal-two" />
          <span className="haldi-petal petal-three" />
        </>
      )}
    </div>
  );
}
