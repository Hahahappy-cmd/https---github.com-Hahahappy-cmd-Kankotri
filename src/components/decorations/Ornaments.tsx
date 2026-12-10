import { useId } from 'react';
export function Lotus({ className = '' }: { className?: string }) {
  return (
    <svg className={`lotus ${className}`} viewBox="0 0 100 66" fill="none" aria-hidden="true">
      <path d="M50 53C28 39 33 16 50 3c17 13 22 36 0 50Z" />
      <path d="M50 53C22 53 13 34 15 17c20 2 33 12 35 36Zm0 0c28 0 37-19 35-36-20 2-33 12-35 36Z" />
      <path d="M50 53C22 63 8 52 3 37c17-3 37 0 47 16Zm0 0c28 10 42-1 47-16-17-3-37 0-47 16Z" />
      <path d="M23 62h54M50 9v42" />
    </svg>
  );
}
export function Ganesh() {
  return (
    <svg className="ganesh" viewBox="0 0 100 110" fill="none" aria-hidden="true">
      <path
        d="M35 33c-4-18 35-18 31 0M39 20 50 6l12 14M33 29c-18-10-28 5-20 23 4 11 16 18 22 8m31-31c18-10 28 5 20 23-4 11-16 18-22 8M35 36c-9 22 3 35 15 33 14-2 11-16 4-16-9 0-4 14 1 22s-7 15-15 8M33 67c-10 1-23 17-16 23 8 6 17-5 23-4m24-19c10 1 23 17 16 23-8 6-17-5-23-4M25 97h50M40 36l3 4m14-4-3 4M47 23h6M48 28h4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="50" cy="44" r="1.7" fill="currentColor" />
    </svg>
  );
}
export function Divider({ light = false }: { light?: boolean }) {
  return (
    <div className={`ornament-divider ${light ? 'light' : ''}`} aria-hidden="true">
      <span />
      <Lotus />
      <span />
    </div>
  );
}
export function Flower({ className = '' }: { className?: string }) {
  return (
    <svg className={`flower ${className}`} viewBox="0 0 100 100" aria-hidden="true">
      {Array.from({ length: 12 }, (_, i) => (
        <ellipse
          key={i}
          cx="50"
          cy="30"
          rx="8"
          ry="21"
          transform={`rotate(${i * 30} 50 50)`}
          fill="currentColor"
          opacity={i % 2 ? '.65' : '.85'}
        />
      ))}
      <circle cx="50" cy="50" r="12" fill="#c5a059" />
      <circle cx="50" cy="50" r="6" fill="#80612e" />
    </svg>
  );
}
export function Botanical({ className = '' }: { className?: string }) {
  return (
    <svg className={`botanical ${className}`} viewBox="0 0 250 400" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.3">
        <path d="M125 400c8-80-45-115-11-204S116 71 163 10M125 400C64 317 33 274 24 193m102 194c21-75 67-94 101-176" />
        {[
          [117, 320, -45],
          [100, 273, -58],
          [104, 227, -25],
          [126, 174, 35],
          [135, 125, -30],
          [142, 80, 35],
          [60, 278, -50],
          [39, 234, -70],
          [163, 315, 45],
          [195, 264, 50],
        ].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path
              d="M0 0C-30-7-36-34-22-57 3-45 12-24 0 0Z"
              fill="currentColor"
              fillOpacity=".15"
            />
            <path d="m0 0-22-57" />
          </g>
        ))}
      </g>
    </svg>
  );
}
export function Garland() {
  return (
    <svg
      className="garland"
      viewBox="0 0 1200 160"
      preserveAspectRatio="xMidYMin slice"
      aria-hidden="true"
    >
      <path
        d="M0 0Q150 155 300 0Q450 155 600 0Q750 155 900 0Q1050 155 1200 0"
        fill="none"
        stroke="#a58c4f"
        strokeWidth="2"
      />
      {Array.from({ length: 49 }, (_, i) => {
        const x = i * 25;
        const y = 73 * Math.sin(((i % 12) / 12) * Math.PI);
        return (
          <g key={i} transform={`translate(${x} ${y})`}>
            <ellipse
              cx="0"
              cy="10"
              rx="5"
              ry="13"
              fill={i % 2 ? '#7d8c64' : '#a0a680'}
              transform="rotate(30)"
            />
            <circle cy="23" r="6" fill="#c5a059" />
            <circle cy="33" r="5" fill="#d4b677" />
            {i % 6 === 0 && (
              <>
                <path d="M0 38v23" stroke="#b89d63" />
                <circle cy="64" r="4" fill="#641e2b" />
                <path d="m-5 71 5-5 5 5v14H-5Z" fill="#c5a059" />
              </>
            )}
          </g>
        );
      })}
    </svg>
  );
}
export function Mandala({ className = '' }: { className?: string }) {
  return (
    <svg className={`mandala ${className}`} viewBox="0 0 400 400" fill="none" aria-hidden="true">
      <circle cx="200" cy="200" r="193" />
      <circle cx="200" cy="200" r="181" />
      <circle cx="200" cy="200" r="160" />
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i} transform={`rotate(${i * 15} 200 200)`}>
          <path d="M200 200c-33-70-30-126 0-174 30 48 33 104 0 174Z" />
          <path d="m200 7 5 11-5 9-5-9Z" />
        </g>
      ))}
    </svg>
  );
}
export function CeremonyArt({ kind }: { kind: string }) {
  if (kind === 'wedding')
    return (
      <svg viewBox="0 0 160 150" className="ceremony-art" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.5">
          <path d="M18 130h124M28 125V52h12v73m80 0V52h12v73M18 51h124L80 17 18 51Zm12-7h100M80 8v10M25 133v6h18v-6m74 0v6h18v-6M45 52c0 28 70 28 70 0M55 54c0 12 50 12 50 0" />
          <path d="m80 100-12 12 12 13 12-13-12-12Zm0 0c-11-12 11-24 0-33" />
          <path d="M61 126h38M22 30l7-10m109 10-7-10" />
          {[43, 61, 80, 99, 117].map((x) => (
            <path key={x} d={`M${x} 53v${x === 80 ? 17 : 10}m-3 0h6`} />
          ))}
        </g>
      </svg>
    );
  if (kind === 'haldi')
    return (
      <svg viewBox="0 0 160 150" className="ceremony-art" fill="none" aria-hidden="true">
        <g stroke="currentColor" strokeWidth="1.5">
          <path d="M27 86h106c-2 36-23 45-53 45S29 122 27 86ZM23 83h114v7H23ZM57 136h46M45 102c19 17 51 17 70 0M57 83c0-19 12-27 23-38 11 11 23 19 23 38" />
          <path d="M80 49c0-17 17-28 29-20-1 16-16 21-29 20Zm-3-3c-18 0-29-18-20-30 16 2 21 17 20 30M20 68c-11-11-6-26 8-27 9 12 7 25-8 27ZM132 69c-5-14 4-26 18-22 3 15-5 24-18 22Z" />
          <circle cx="37" cy="24" r="6" />
          <path d="M31 24h12m-6-6v12M114 14v12m-6-6h12" />
        </g>
      </svg>
    );
  return (
    <svg viewBox="0 0 160 150" className="ceremony-art" fill="none" aria-hidden="true">
      <g stroke="currentColor" strokeWidth="1.5">
        <path d="M81 139V42M81 117C40 116 22 96 25 69c34 2 55 18 56 48Zm0-27c35 0 51-18 49-42-30 2-49 17-49 42Zm0-24C54 65 41 50 43 30c25 2 38 15 38 36Zm0-22c19 0 29-14 27-32-19 2-28 15-27 32ZM41 139h80" />
        <path d="m27 72 54 45m47-67L81 90M44 32l37 34m25-52L81 44" />
        <path d="M36 112c-12 4-14 15-6 22 11-2 17-12 6-22Zm88-13c11 3 14 13 7 20-10-1-15-10-7-20Z" />
      </g>
    </svg>
  );
}
export function PalaceScene() {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className="palace-scene"
      viewBox="0 0 1440 850"
      preserveAspectRatio="xMidYMax slice"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${id}-fade`} x2="0" y2="1">
          <stop stopColor="#c6cbb0" stopOpacity="0" />
          <stop offset="1" stopColor="#bdc4a5" stopOpacity=".35" />
        </linearGradient>
        <pattern id={`${id}-jali`} width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="m11 0 11 11-11 11L0 11Z" stroke="#929a76" strokeWidth=".6" />
        </pattern>
        <g id={`${id}-window`}>
          <path
            d="M0 72V26Q0 11 16 2 32 11 32 26v46Z"
            fill="#a5af92"
            fillOpacity=".27"
            stroke="#8e9978"
          />
          <path
            d="M5 72V28Q5 16 16 9q11 7 11 19v44M16 9v63M0 43h32"
            stroke="#8e9978"
            strokeWidth=".7"
          />
        </g>
        <g id={`${id}-tower`}>
          <path d="M0 220V55h100v165" fill="#e5e4cc" stroke="#a1a887" />
          <path
            d="M-9 55h118v-9H-9Zm10-12Q0 15 50-3q50 18 49 46ZM50-3v-20m-7 12h14"
            fill="#d9ddbf"
            stroke="#969f7b"
          />
          <path d="M9 66h82v143H9Z" fill={`url(#${id}-jali)`} />
          <use href={`#${id}-window`} x="34" y="85" />
          <path d="M-8 212h116v8H-8Z" fill="#d2d6b8" stroke="#8e9978" />
        </g>
      </defs>
      <circle cx="720" cy="302" r="240" fill={`url(#${id}-fade)`} />
      <g opacity=".85">
        <path d="M0 648h360v202H0Z" fill="#dce0c7" />
        <path d="M0 645h370v14H0Z" fill="#d0d6b8" stroke="#a2ab89" />
        <path d="M50 650V490h225v160" fill="#e4e6cf" stroke="#a6ae8d" />
        <path d="M33 490h260v-12H33Z" fill="#cdd4b3" stroke="#99a37f" />
        <path d="M73 476V364h179v112" fill="#e1e4cb" stroke="#9da785" />
        <path d="M58 361h210v14H58Z" fill="#cdd4b3" stroke="#99a37f" />
        <path d="M86 358q0-58 76-86 77 28 77 86Z" fill="#d0d6b8" stroke="#929e77" />
        <path d="M162 274v-36m-7 12h14" stroke="#929e77" />
        <use href={`#${id}-window`} x="147" y="390" />
        {[73, 126, 179, 232].map((x) => (
          <use key={x} href={`#${id}-window`} x={x} y="520" />
        ))}
        <use href={`#${id}-tower`} x="-25" y="441" />
        <use href={`#${id}-tower`} x="280" y="529" />
        {[4, 64, 124, 184, 244, 304].map((x) => (
          <g key={x}>
            <path d={`M${x} 695h42v155h-42Z`} fill="#e5e7d2" stroke="#a3ad8d" />
            <use href={`#${id}-window`} x={x + 5} y="712" />
          </g>
        ))}
      </g>
      <g transform="translate(1440) scale(-1 1)" opacity=".85">
        <path d="M0 648h360v202H0Z" fill="#dce0c7" />
        <path d="M0 645h370v14H0Z" fill="#d0d6b8" stroke="#a2ab89" />
        <path d="M50 650V490h225v160" fill="#e4e6cf" stroke="#a6ae8d" />
        <path d="M33 490h260v-12H33Z" fill="#cdd4b3" stroke="#99a37f" />
        <path d="M73 476V364h179v112" fill="#e1e4cb" stroke="#9da785" />
        <path d="M58 361h210v14H58Z" fill="#cdd4b3" stroke="#99a37f" />
        <path d="M86 358q0-58 76-86 77 28 77 86Z" fill="#d0d6b8" stroke="#929e77" />
        <path d="M162 274v-36m-7 12h14" stroke="#929e77" />
        <use href={`#${id}-window`} x="147" y="390" />
        {[73, 126, 179, 232].map((x) => (
          <use key={x} href={`#${id}-window`} x={x} y="520" />
        ))}
        <use href={`#${id}-tower`} x="-25" y="441" />
        <use href={`#${id}-tower`} x="280" y="529" />
        {[4, 64, 124, 184, 244, 304].map((x) => (
          <g key={x}>
            <path d={`M${x} 695h42v155h-42Z`} fill="#e5e7d2" stroke="#a3ad8d" />
            <use href={`#${id}-window`} x={x + 5} y="712" />
          </g>
        ))}
      </g>
      <path
        d="M350 850V341C350 211 483 183 559 143c78-42 119-82 161-130 42 48 83 88 161 130 76 40 209 68 209 198v509"
        stroke="#b69a5b"
        strokeWidth="1.3"
      />
      <path
        d="M364 850V345c0-120 131-150 202-189 78-42 113-78 154-125 41 47 76 83 154 125 71 39 202 69 202 189v505"
        stroke="#b69a5b"
        strokeWidth=".6"
      />
      <path d="M343 850h28m698 0h28M342 399h30m696 0h30" stroke="#b69a5b" strokeWidth="4" />
      <g fill="#657b54" opacity=".55">
        {[0, 1].map((side) => (
          <g key={side} transform={side ? 'translate(1440) scale(-1 1)' : ''}>
            <path d="M0 850C10 742 86 671 153 656 118 713 75 751 0 850Z" />
            <path d="M0 850C-3 751 23 657 56 613 66 697 47 762 0 850Z" />
            <path d="M0 850c43-68 118-98 215-90-63 45-128 55-215 90Z" />
            <path d="M0 850c47-7 98-1 151 25H0Z" />
          </g>
        ))}
      </g>
      <path d="M0 843h1440" stroke="#afad82" />
    </svg>
  );
}
