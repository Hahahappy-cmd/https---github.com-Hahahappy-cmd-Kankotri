import { CeremonyArt, Ganesh } from './Ornaments';

export function CeremonyIllustration({ kind }: { kind: string }) {
  if (kind === 'ganesh')
    return (
      <div className="ceremony-art ganesh-ceremony">
        <Ganesh />
      </div>
    );
  if (kind === 'mehendi')
    return (
      <div className="ceremony-art mehendi-sangeet-art" aria-hidden="true">
        <div className="mehendi-botanical">
          <CeremonyArt kind="mehendi" />
        </div>
        <svg className="henna-rosette" viewBox="0 0 70 70" fill="none">
          <g stroke="currentColor" strokeWidth="1.2">
            <circle cx="35" cy="35" r="9" />
            <circle cx="35" cy="35" r="24" strokeDasharray="1 5" strokeLinecap="round" />
            {Array.from({ length: 8 }, (_, i) => (
              <path
                key={i}
                d="M35 26c-10-6-7-15 0-19 7 4 10 13 0 19Z"
                transform={`rotate(${i * 45} 35 35)`}
              />
            ))}
          </g>
        </svg>
        <div className="sangeet-instruments">
          <CeremonyIllustration kind="sangeet" />
        </div>
      </div>
    );
  if (['wedding', 'mandap', 'haldi'].includes(kind))
    return <CeremonyArt kind={kind === 'mandap' ? 'wedding' : kind} />;
  return (
    <svg
      viewBox="0 0 180 150"
      className={`ceremony-art art-${kind}`}
      fill="none"
      aria-hidden="true"
    >
      <g stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
        {kind === 'sangeet' ? (
          <>
            <g className="tabla">
              <ellipse cx="43" cy="88" rx="24" ry="8" />
              <path d="M19 88l5 40q19 11 38 0l5-40M27 91l3 36m27-36-3 36M43 96v36" />
              <ellipse cx="43" cy="88" rx="10" ry="4" />
            </g>
            <g className="dhol">
              <ellipse cx="86" cy="99" rx="18" ry="7" />
              <path d="m68 99 5 31q13 10 26 0l5-31m-30 4 23 24m0-24-23 24" />
              <ellipse cx="86" cy="99" rx="7" ry="3" />
            </g>
            <g className="sitar" transform="rotate(23 134 79)">
              <path d="M128 87V17h12v70c24 10 23 45-6 49-29-4-30-39-6-49Z" />
              <path d="M132 20v99m4-99v99M121 34h8m11 8h8m-27 9h8m11 8h8" />
              <ellipse cx="134" cy="110" rx="12" ry="15" />
            </g>
            <path d="M20 42v23m0-23 15-4v23" />
            <ellipse cx="16" cy="67" rx="4" ry="3" />
            <ellipse cx="31" cy="63" rx="4" ry="3" />
          </>
        ) : kind === 'garba' ? (
          <>
            <g className="dandiya-left" transform="rotate(-38 90 75)">
              <rect x="86" y="13" width="8" height="125" rx="3" />
              {[26, 40, 54, 96, 110, 124].map((y) => (
                <path key={y} d={`M86 ${y}h8`} />
              ))}
            </g>
            <g className="dandiya-right" transform="rotate(38 90 75)">
              <rect x="86" y="13" width="8" height="125" rx="3" />
              {[26, 40, 54, 96, 110, 124].map((y) => (
                <path key={y} d={`M86 ${y}h8`} />
              ))}
            </g>
            <path d="m23 29 6 6 6-6-6-6-6 6Zm118 81 5 5 5-5-5-5-5 5ZM24 110v13m-6-7h12M145 25v13m-6-7h12" />
          </>
        ) : kind === 'lagna-lekhan' ? (
          <>
            <path d="M39 30h99v88H39c-19 0-19 21 0 21h93M39 30c-18 0-18 20 0 20h99M39 50v68m93 0c-18 0-18 21 0 21V30M56 66h53M56 78h42M56 90h34" />
            <path d="M81 109c11-29 33-56 70-81-1 35-20 64-47 67l-23 14Zm0 0 62-73M108 71l15-1m-5-14 3-13" />
            <path d="M20 12v12m-6-6h12" />
          </>
        ) : kind === 'mameru' ? (
          <>
            <path d="M35 75h110v20H35Zm8 20v40h94V95M82 75v60h16V75M90 73C42 74 55 25 77 45l13 28Zm0 0c48 1 35-48 13-28L90 73ZM41 143h98" />
            <path d="M47 60c-17-7-16-21-7-27 14 2 20 15 7 27Zm85 0c17-7 16-21 7-27-14 2-20 15-7 27ZM90 12v13m-6-7h12" />
          </>
        ) : kind === 'graha-shanti' ? (
          <>
            <path d="M55 73h70c-1 19 15 40-8 60H63c-23-20-7-41-8-60ZM55 85h70M60 112h60M67 135h47M62 71c-16-10-18-29-8-42 17 10 27 25 22 42Zm57 0c16-10 18-29 8-42-17 10-27 25-22 42ZM82 68c-12-24-8-39 8-52 16 13 20 28 8 52Z" />
            <path d="M38 135h104M21 61v12m-6-6h12M150 47v12m-6-6h12" />
          </>
        ) : kind === 'baraat' ? (
          <>
            <path d="m39 75 15-27 7-21 8 10 15-2 18 20 19 10 8 24-11 15H62L44 91l-5-16ZM54 49l19 6 9 19M43 68l21 4M65 104l-7 32h-9l3-39m50 7 11 32h9l-7-35M38 78c-23 1-25 29-10 41M86 63l19 10-7 22H77l9-32ZM89 47V25m-7 1h16M86 15l5-9 5 9" />
            <circle cx="68" cy="47" r="2" />
            <path d="M39 143h100M135 18v22m0-22 17-5v22" />
            <ellipse cx="131" cy="42" rx="4" ry="3" />
            <ellipse cx="148" cy="37" rx="4" ry="3" />
          </>
        ) : (
          <path d="M45 125h90M60 115l30-80 30 80H60Z" />
        )}
      </g>
    </svg>
  );
}
