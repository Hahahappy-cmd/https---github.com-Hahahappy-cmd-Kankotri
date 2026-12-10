import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { ScratchCard } from '../components/invitation/ScratchCard';
import { SectionHeading } from '../components/shared/SectionHeading';
import { Reveal } from '../components/shared/Reveal';
import { Botanical, Lotus } from '../components/decorations/Ornaments';
import { formatDate, zonedDate } from '../utils/date';
export function SaveTheDate() {
  const { t, text, language } = useInvitation();
  const date = zonedDate(config.dateTime, config.timezone);
  const parts = date
    ? ['day', 'month', 'year'].map((key) =>
        new Intl.DateTimeFormat(language === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-GB', {
          timeZone: config.timezone,
          [key]: key === 'month' ? 'long' : 'numeric',
        }).format(date),
      )
    : ['—', '—', '—'];
  return (
    <section className="section save-section" id="save-the-date">
      <Botanical className="save-botanical" />
      <div className="save-layout container">
        <SectionHeading
          eyebrow={t.saveEyebrow}
          title={t.saveTitle}
          description={t.saveDescription}
        />
        <Reveal className="save-card-wrap">
          <ScratchCard>
            <Lotus />
            <div className="date-parts">
              {parts.map((part, i) => (
                <div key={i}>
                  <strong>{part}</strong>
                  <span>{[t.date, t.month, t.year][i]}</span>
                </div>
              ))}
            </div>
            <p>
              {date
                ? formatDate(config.dateTime, config.timezone, language, { weekday: 'long' })
                : t.datePending}
            </p>
            {config.hinduDate && <small>{text(config.hinduDate)}</small>}
          </ScratchCard>
        </Reveal>
      </div>
    </section>
  );
}
