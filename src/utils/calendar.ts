import type { Ceremony, Language, WeddingConfig } from '../config/weddingConfig.ts';
import { zonedDate } from './date.ts';
import { ceremonyTimezone } from './schedule.ts';
const escape = (value: string) =>
  value.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
const stamp = (date: Date) =>
  date
    .toISOString()
    .replace(/[-:]/g, '')
    .replace(/\.\d{3}/, '');
/** RFC 5545 requires CRLF and line folding at 75 UTF-8 octets, including Gujarati text. */
export function foldLine(line: string) {
  let result = '',
    current = '',
    length = 0;
  for (const char of line) {
    const size = new TextEncoder().encode(char).length;
    if (length + size > 75) {
      result += current + '\r\n';
      current = ' ';
      length = 1;
    }
    current += char;
    length += size;
  }
  return result + current;
}
export function createCalendarEvent(
  event: Ceremony,
  config: WeddingConfig,
  language: Language,
  now = new Date(),
): string | null {
  const timezone = ceremonyTimezone(event, config);
  const start = zonedDate(event.dateTime, timezone);
  if (!start) return null;
  const configuredEnd = zonedDate(event.endDateTime, timezone);
  const venue = config.venues.find((v) => v.id === event.venueId);
  const location = venue ? `${venue.name[language]}, ${venue.address[language]}` : '';
  const description = [
    event.description[language],
    event.timingLabel?.[language],
    event.transportation?.message[language],
  ]
    .filter(Boolean)
    .join('\n\n');
  return (
    [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Kankotri//Wedding Invitation//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH',
      'BEGIN:VEVENT',
      `UID:${escape(event.id)}-${stamp(start)}@kankotri.invitation`,
      `DTSTAMP:${stamp(now)}`,
      `DTSTART:${stamp(start)}`,
      ...(configuredEnd && configuredEnd > start ? [`DTEND:${stamp(configuredEnd)}`] : []),
      `SUMMARY:${escape(event.title[language])}`,
      `DESCRIPTION:${escape(description)}`,
      ...(location ? [`LOCATION:${escape(location)}`] : []),
      'END:VEVENT',
      'END:VCALENDAR',
    ]
      .map(foldLine)
      .join('\r\n') + '\r\n'
  );
}
export function downloadCalendar(event: Ceremony, config: WeddingConfig, language: Language) {
  const data = createCalendarEvent(event, config, language);
  if (!data) return false;
  const url = URL.createObjectURL(new Blob([data], { type: 'text/calendar;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = `${event.id}.ics`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return true;
}
