import test from 'node:test';
import assert from 'node:assert/strict';
import { createCalendarEvent, foldLine } from '../src/utils/calendar.ts';
import { weddingConfig } from '../src/config/weddingConfig.ts';
test('does not generate calendar events for unconfirmed dates', () => {
  assert.equal(
    createCalendarEvent({ ...weddingConfig.ceremonies[0], dateTime: null }, weddingConfig, 'en'),
    null,
  );
});
test('calendar uses actual configured times, venue, text and UTC timestamps', () => {
  const event = {
    ...weddingConfig.ceremonies.find((e) => e.id === 'wedding')!,
    dateTime: '2027-02-14T11:30:00',
    endDateTime: '2027-02-14T12:45:00',
    description: { gu: 'પ્રેમ, આશીર્વાદ; ઉજવણી', en: 'Love, blessings; a celebration\nTogether.' },
  };
  const ics = createCalendarEvent(event, weddingConfig, 'en', new Date('2026-11-24T00:00:00Z'))!;
  assert.match(ics, /DTSTART:20270214T060000Z\r\n/);
  assert.match(ics, /DTEND:20270214T071500Z\r\n/);
  assert.match(ics, /DTSTAMP:20261124T000000Z\r\n/);
  assert.match(ics, /DESCRIPTION:Love\\, blessings\\; a celebration\\nTogether\./);
  assert.match(
    ics.replace(/\r\n /g, ''),
    /LOCATION:Crystal Green Party Plot\\, Crystal Green Party Plot\\,/,
  );
  assert.ok(ics.endsWith('END:VCALENDAR\r\n'));
});
test('RFC 5545 folding preserves Gujarati and keeps lines under 75 UTF-8 bytes', () => {
  const input = 'DESCRIPTION:' + 'આપ સહપરિવાર પધારશો. '.repeat(20);
  const folded = foldLine(input);
  assert.equal(folded.replace(/\r\n /g, ''), input);
  assert.ok(folded.split('\r\n').every((line) => Buffer.byteLength(line, 'utf8') <= 75));
});
