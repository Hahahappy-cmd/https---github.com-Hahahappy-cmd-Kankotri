import { assetUrl } from '../utils/assets';
import { MapPin, Navigation, CalendarDays, ExternalLink, ChevronDown } from 'lucide-react';
import { weddingConfig as config } from '../config/weddingConfig';
import { useInvitation } from '../hooks/useInvitation';
import { SectionHeading } from '../components/shared/SectionHeading';
import { Reveal } from '../components/shared/Reveal';
import { CeremonyArt } from '../components/decorations/Ornaments';
import { formatDate, zonedDate } from '../utils/date';
import { ceremonyTimezone, formatCeremonyTime, sortedCeremonies } from '../utils/schedule';
import { downloadCalendar } from '../utils/calendar';
export function VenueSection() {
  const { t, text, language } = useInvitation();
  return (
    <section id="venues" className="section venue-section">
      <SectionHeading
        eyebrow={t.venueEyebrow}
        title={t.venueTitle}
        description={t.venueDescription}
      />
      <div className="venue-grid container">
        {config.venues.map((venue, i) => {
          const events = sortedCeremonies(config).filter((e) => e.venueId === venue.id);
          return (
            <Reveal key={venue.id} className="venue-card" delay={i * 0.1}>
              <div className="venue-visual">
                {venue.photo ? (
                  <img loading="lazy" src={assetUrl(venue.photo)} alt={text(venue.name)} />
                ) : (
                  <>
                    <div className="venue-arch" />
                    <CeremonyArt kind="wedding" />
                    <span>{t.wedding}</span>
                  </>
                )}
              </div>
              <div className="venue-content">
                <MapPin className="venue-pin" size={22} />
                <h3>{text(venue.name)}</h3>
                <p className="venue-address">{text(venue.address)}</p>
                <details className="venue-events">
                  <summary>
                    {t.venueProgramme}
                    <ChevronDown size={17} />
                  </summary>
                  <div className="venue-event-list">
                    {events.map((event) => (
                      <div key={event.id}>
                        <strong>{text(event.title)}</strong>
                        <span>
                          {formatDate(event.dateTime, ceremonyTimezone(event, config), language, {
                            weekday: 'long',
                          }) || t.dateSoon}{' '}
                          · {formatCeremonyTime(event, config, language) || t.timeSoon}
                        </span>
                        {zonedDate(event.dateTime, ceremonyTimezone(event, config)) && (
                          <button
                            className="text-button"
                            onClick={() => downloadCalendar(event, config, language)}
                          >
                            <CalendarDays size={15} />
                            {t.calendar}
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </details>
                <div className="venue-actions">
                  {venue.mapsUrl && (
                    <a
                      className="button button-primary"
                      href={venue.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={16} />
                      {t.maps}
                    </a>
                  )}
                  {(venue.directionsUrl || venue.mapsUrl) && (
                    <a
                      className="text-button"
                      href={venue.directionsUrl || venue.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation size={15} />
                      {t.directions}
                    </a>
                  )}
                  {!venue.mapsUrl && !venue.directionsUrl && (
                    <span className="pending-label">
                      <MapPin size={14} />
                      {t.locationPending}
                    </span>
                  )}
                </div>
              </div>
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}
