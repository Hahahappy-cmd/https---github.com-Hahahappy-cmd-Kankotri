import type { Ceremony, Language, WeddingConfig, WeddingDay } from '../config/weddingConfig.ts';
import { formatTime, zonedDate } from './date.ts';

export function ceremonyTimezone(event: Ceremony, config: WeddingConfig) {
  return event.timezone || config.timezone;
}
export function sortedCeremonies(config: WeddingConfig) {
  return config.ceremonies
    .filter((event) => event.enabled)
    .slice()
    .sort(
      (a, b) =>
        +(zonedDate(a.dateTime, ceremonyTimezone(a, config)) ?? Infinity) -
        +(zonedDate(b.dateTime, ceremonyTimezone(b, config)) ?? Infinity),
    );
}
export function groupWeddingSchedule(config: WeddingConfig) {
  const groups = new Map<string, { day: WeddingDay; events: Ceremony[] }>();
  for (const day of config.days) groups.set(day.date, { day, events: [] });
  for (const event of sortedCeremonies(config)) {
    const date = zonedDate(event.dateTime, ceremonyTimezone(event, config));
    const parts = date
      ? new Intl.DateTimeFormat('en-CA', {
          timeZone: ceremonyTimezone(event, config),
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
        }).formatToParts(date)
      : [];
    const part = (type: string) => parts.find((p) => p.type === type)?.value;
    const key = date ? `${part('year')}-${part('month')}-${part('day')}` : 'unannounced';
    if (!groups.has(key))
      groups.set(key, {
        day: {
          id: `day-${key}`,
          date: date ? key : '',
          title: { gu: 'શુભ પ્રસંગો', en: 'The celebrations' },
        },
        events: [],
      });
    groups.get(key)!.events.push(event);
  }
  return [...groups.values()]
    .filter((group) => group.events.length)
    .sort((a, b) => a.day.date.localeCompare(b.day.date));
}
export function formatCeremonyTime(event: Ceremony, config: WeddingConfig, language: Language) {
  if (event.timingLabel) return event.timingLabel[language];
  const zone = ceremonyTimezone(event, config);
  const start = formatTime(event.dateTime, zone, language);
  const end = event.endDateTime ? formatTime(event.endDateTime, zone, language) : null;
  return start && end ? `${start} – ${end}` : start;
}
export function celebrationRange(config: WeddingConfig, language: Language) {
  const days = config.days.map((day) => day.date).sort();
  const first = zonedDate(days[0] ? `${days[0]}T12:00:00` : null, config.timezone);
  const last = zonedDate(days.length ? `${days.at(-1)}T12:00:00` : null, config.timezone);
  if (!first || !last) return null;
  return new Intl.DateTimeFormat(language === 'gu' ? 'gu-IN-u-nu-gujr' : 'en-GB', {
    timeZone: config.timezone,
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).formatRange(first, last);
}
