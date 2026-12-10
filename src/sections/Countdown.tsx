import { useEffect, useState } from 'react';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { Mandala, Divider } from '../components/decorations/Ornaments';
import { Reveal } from '../components/shared/Reveal';
import { countdownParts, zonedDate } from '../utils/date';
export function Countdown() {
  const { t, language } = useInvitation();
  const target = zonedDate(config.dateTime, config.timezone);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!target || +target <= now) return;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [config.dateTime, config.timezone, target ? +target <= now : true]);
  const values = target ? countdownParts(+target, now) : null;
  const numeral = (value: number) =>
    new Intl.NumberFormat(language === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-GB', {
      minimumIntegerDigits: 2,
      useGrouping: false,
    }).format(value);
  return (
    <section className="countdown-section section">
      <Mandala className="countdown-mandala" />
      <Reveal>
        <p className="eyebrow">{t.countdownEyebrow}</p>
        <h2>{t.countdownTitle}</h2>
        <Divider light />
        {target && +target <= now ? (
          <p className="countdown-celebration">{t.married}</p>
        ) : (
          <>
            <div className="countdown-digits" role="timer" aria-label={t.countdownTitle}>
              {[t.days, t.hours, t.minutes, t.seconds].map((label, i) => (
                <div key={i}>
                  <strong>{values ? numeral(values[i]) : '—'}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
            {!target && <p className="countdown-note">{t.countdownPending}</p>}
          </>
        )}
      </Reveal>
    </section>
  );
}
