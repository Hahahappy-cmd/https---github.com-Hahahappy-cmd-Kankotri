import { useEffect, useState } from 'react';
import type { CSSProperties } from 'react';
import {
  Clock3,
  MapPin,
  Shirt,
  Navigation,
  CalendarDays,
  Bus,
  Utensils,
  Coffee,
} from 'lucide-react';
import { weddingConfig as config } from '../config/weddingConfig';
import type { Ceremony } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { Lotus } from '../components/decorations/Ornaments';
import { CeremonyIllustration } from '../components/decorations/CeremonyIllustration';
import { FestiveDecorations } from '../components/decorations/FestiveDecorations';
import { Reveal } from '../components/shared/Reveal';
import { SectionHeading } from '../components/shared/SectionHeading';
import { formatDate } from '../utils/date';
import { assetUrl } from '../utils/assets';
import { downloadCalendar } from '../utils/calendar';
import { groupWeddingSchedule, formatCeremonyTime } from '../utils/schedule';

function CeremonyEntry({ event, index }: { event: Ceremony; index: number }) {
  const { t, text, language } = useInvitation();
  const venue = config.venues.find((v) => v.id === event.venueId);
  const timing = formatCeremonyTime(event, config, language);
  const maps = venue?.directionsUrl || venue?.mapsUrl;
  const style = event.theme
    ? ({
        '--ceremony-color': event.theme.ink,
        '--ceremony-paper': event.theme.paper,
        '--ceremony-accent': event.theme.accent,
        '--ceremony-edge': event.theme.edge,
        '--ceremony-glow': event.theme.glow,
      } as CSSProperties)
    : undefined;
  const secondary = event.category !== 'ceremony';
  if (secondary) {
    const Icon =
      event.category === 'travel' ? Bus : event.category === 'refreshment' ? Coffee : Utensils;
    const destination = config.venues.find(
      (v) => v.id === event.transportation?.destinationVenueId,
    );
    return (
      <Reveal className={`schedule-detail ${event.category}`} delay={index * 0.025}>
        <article data-event-id={event.id}>
          <Icon className="schedule-detail-icon" size={20} aria-hidden="true" />
          <div className="schedule-detail-content">
            <h4>{text(event.title)}</h4>
            <p className="schedule-detail-time">{timing || t.timeSoon}</p>
            {event.transportation && (
              <p className="travel-instructions">{text(event.transportation.message)}</p>
            )}
            {!event.transportation && text(event.description) && <p>{text(event.description)}</p>}
            {venue && (
              <p className="schedule-detail-venue">
                <MapPin size={14} />
                {text(venue.name)}
              </p>
            )}
            {destination?.mapsUrl && (
              <a
                className="text-button"
                href={destination.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Navigation size={14} />
                {t.destination}: {text(destination.name)}
              </a>
            )}
          </div>
          <div className="schedule-detail-actions">
            <button
              className="icon-button"
              onClick={() => downloadCalendar(event, config, language)}
              aria-label={`${t.calendar}: ${text(event.title)}`}
              title={t.calendar}
            >
              <CalendarDays size={18} />
            </button>
            {maps && (
              <a
                className="icon-button"
                href={maps}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t.directions}: ${text(venue!.name)}`}
                title={t.directions}
              >
                <Navigation size={18} />
              </a>
            )}
          </div>
        </article>
      </Reveal>
    );
  }
  return (
    <Reveal
      className={`ceremony ${event.kind === 'ganesh' ? 'ganesh-sthapana' : event.kind} ${event.main ? 'main-ceremony' : ''}`}
      delay={index * 0.04}
    >
      <article data-event-id={event.id} style={style}>
        <div className="ceremony-inner-border" />
        <FestiveDecorations kind={event.kind} />
        {event.main && (
          <p className="auspicious-label">
            <Lotus />
            {t.auspiciousMoment}
          </p>
        )}
        <div className="ceremony-illustration">
          {event.illustration ? (
            <img loading="lazy" src={assetUrl(event.illustration)} alt="" />
          ) : (
            <CeremonyIllustration kind={event.kind} />
          )}
        </div>
        <div className="ceremony-details">
          <h3>{text(event.title)}</h3>
          {text(event.description) && (
            <p className="ceremony-description">{text(event.description)}</p>
          )}
          <p
            className={`ceremony-meta ceremony-time ${event.timingType === 'programme' ? 'programme-time' : ''}`}
          >
            <Clock3 size={16} />
            <span>{timing || t.timeSoon}</span>
          </p>
          {venue && (
            <p className="ceremony-meta ceremony-location">
              <MapPin size={16} />
              <span>{text(venue.name)}</span>
            </p>
          )}
          {event.dressCode && (
            <p className="ceremony-dress">
              <Shirt size={15} />
              <span>
                {t.dressCode}: {text(event.dressCode)}
              </span>
            </p>
          )}
          <div className="ceremony-actions">
            {maps && (
              <a className="text-button" href={maps} target="_blank" rel="noopener noreferrer">
                <Navigation size={15} />
                {t.directions}
              </a>
            )}
            <button
              className="text-button"
              onClick={() => downloadCalendar(event, config, language)}
            >
              <CalendarDays size={15} />
              {t.calendar}
            </button>
          </div>
        </div>
      </article>
    </Reveal>
  );
}

export function WeddingTimeline() {
  const { t, text, language } = useInvitation();
  const groups = groupWeddingSchedule(config);
  const [activeDay, setActiveDay] = useState(groups[0]?.day.id);
  const ids = groups.map((group) => group.day.id).join(',');
  useEffect(() => {
    const sections = ids
      .split(',')
      .map((id) => document.getElementById(id))
      .filter((section): section is HTMLElement => !!section);
    let frame = 0;
    const update = () => {
      frame = 0;
      const threshold =
        (document.querySelector('.day-navigation')?.getBoundingClientRect().bottom ?? 180) + 50;
      const current =
        sections.filter((section) => section.getBoundingClientRect().top <= threshold).at(-1) ??
        sections[0];
      if (current) setActiveDay(current.id);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    update();
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ids]);
  if (!groups.length) return null;
  const dayNumber = (index: number) =>
    new Intl.NumberFormat(language === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-GB').format(index + 1);
  return (
    <section id="celebrations" className="section timeline-section">
      <SectionHeading
        eyebrow={t.timelineEyebrow}
        title={t.timelineTitle}
        description={t.timelineDescription}
      />
      <nav className="day-navigation container" aria-label={t.chooseDay}>
        {groups.map(({ day }, index) => (
          <a
            key={day.id}
            href={`#${day.id}`}
            aria-current={activeDay === day.id ? 'date' : undefined}
            onClick={() => setActiveDay(day.id)}
          >
            <span>
              {t.day} {dayNumber(index)}
            </span>
            <strong>
              {day.date
                ? formatDate(`${day.date}T12:00:00`, config.timezone, language, {
                    day: 'numeric',
                    month: 'short',
                    year: undefined,
                  })
                : t.dateSoon}
            </strong>
          </a>
        ))}
      </nav>
      <p className="schedule-timezone">{t.allTimesIST}</p>
      <div className="container timeline-groups">
        {groups.map(({ day, events }, dayIndex) => {
          const chunks: Ceremony[][] = [];
          for (const event of events) {
            const previous = chunks.at(-1);
            if (
              previous &&
              (previous[0].category === 'ceremony') === (event.category === 'ceremony')
            )
              previous.push(event);
            else chunks.push([event]);
          }
          return (
            <section
              key={day.id}
              id={day.id}
              className="timeline-group"
              aria-labelledby={`${day.id}-title`}
            >
              <Reveal className="timeline-day-heading">
                <p className="eyebrow">
                  {t.day} {dayNumber(dayIndex)}
                </p>
                <h3 id={`${day.id}-title`}>
                  {day.date
                    ? formatDate(`${day.date}T12:00:00`, config.timezone, language, {
                        weekday: 'long',
                      })
                    : t.dateSoon}
                </h3>
                <p>{text(day.title)}</p>
                <Lotus />
              </Reveal>
              <div className="day-schedule">
                {chunks.map((chunk, i) => (
                  <div
                    key={chunk[0].id}
                    className={
                      chunk[0].category === 'ceremony'
                        ? `ceremonies ${chunk.length === 1 ? 'single-ceremony' : ''} ${chunk.some((e) => e.main) ? 'wedding-group' : ''}`
                        : 'schedule-details'
                    }
                  >
                    {chunk.map((event, index) => (
                      <CeremonyEntry key={event.id} event={event} index={index + i} />
                    ))}
                  </div>
                ))}
              </div>
            </section>
          );
        })}
      </div>
    </section>
  );
}
