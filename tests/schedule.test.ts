import test from 'node:test';
import assert from 'node:assert/strict';
import { weddingConfig as config } from '../src/config/weddingConfig.ts';
import { zonedDate, formatDate } from '../src/utils/date.ts';
import { groupWeddingSchedule, formatCeremonyTime } from '../src/utils/schedule.ts';
import { createCalendarEvent } from '../src/utils/calendar.ts';

test('all twenty schedule entries match the family’s confirmed dates and times', () => {
  const expected = [
    ['lagna-lekhan', '21', '08:00'],
    ['lunch-21', '21', '11:00'],
    ['mehendi', '21', '13:00'],
    ['sangeet', '21', '13:00'],
    ['refreshments-21', '21', '16:00'],
    ['dinner-21', '21', '19:00'],
    ['ganesh-sthapana', '22', '07:00'],
    ['mandap-muhurat', '22', '07:00'],
    ['mameru', '22', '08:00'],
    ['graha-shanti', '22', '13:00'],
    ['bus-to-garba', '22', '18:00'],
    ['dinner-22', '22', '19:00'],
    ['raas-garba', '22', '20:00'],
    ['lunch-23', '23', '11:00'],
    ['travel-to-haldi', '23', '13:30'],
    ['haldi', '23', '14:30'],
    ['dinner-23', '23', '19:30'],
    ['lunch-24', '24', '11:00'],
    ['baraat', '24', '16:00'],
    ['wedding', '24', '16:00'],
  ];
  assert.equal(config.ceremonies.length, expected.length);
  for (const [id, day, time] of expected) {
    const event = config.ceremonies.find((event) => event.id === id)!;
    assert.ok(event, id);
    assert.equal(
      zonedDate(event.dateTime, event.timezone || config.timezone)?.toISOString(),
      zonedDate(`2027-01-${day}T${time}:00`, 'Asia/Kolkata')?.toISOString(),
      id,
    );
  }
  const groups = groupWeddingSchedule(config);
  assert.deepEqual(
    groups.map((group) => group.day.date),
    ['2027-01-21', '2027-01-22', '2027-01-23', '2027-01-24'],
  );
  assert.deepEqual(
    groups.map((group) => group.events.length),
    [6, 7, 4, 3],
  );
});
test('wedding targets 4 PM IST and 23 January is Saturday in both languages', () => {
  assert.equal(
    zonedDate(config.dateTime, config.timezone)?.toISOString(),
    '2027-01-24T10:30:00.000Z',
  );
  assert.match(
    formatDate('2027-01-23T12:00:00', config.timezone, 'en', { weekday: 'long' })!,
    /^Saturday/,
  );
  assert.match(
    formatDate('2027-01-23T12:00:00', config.timezone, 'gu', { weekday: 'long' })!,
    /શનિવાર/,
  );
});
test('Sangeet shares the programme start with Mehendi, and Garba remains separate', () => {
  const mehendi = config.ceremonies.find((e) => e.id === 'mehendi')!;
  const sangeet = config.ceremonies.find((e) => e.id === 'sangeet')!;
  const garba = config.ceremonies.find((e) => e.id === 'raas-garba')!;
  assert.equal(sangeet.dateTime, mehendi.dateTime);
  assert.equal(sangeet.relatedCeremonyId, mehendi.id);
  assert.equal(sangeet.timingType, 'programme');
  assert.match(formatCeremonyTime(sangeet, config, 'en')!, /programme beginning at 1:00 PM/);
  assert.notEqual(garba.dateTime, sangeet.dateTime);
  assert.equal(garba.kind, 'garba');
});
test('four shared venues, no unconfirmed ritual locations or invented optional details', () => {
  assert.equal(config.venues.length, 4);
  const venueFor = (id: string) => config.ceremonies.find((e) => e.id === id)!.venueId;
  assert.equal(venueFor('ganesh-sthapana'), null);
  assert.equal(venueFor('mandap-muhurat'), null);
  assert.equal(venueFor('mameru'), 'prajapati-wadi');
  assert.equal(venueFor('graha-shanti'), 'vinayak-park');
  for (const id of ['haldi', 'dinner-23', 'raas-garba'])
    assert.equal(venueFor(id), 'vishranti-gruh');
  for (const id of ['wedding', 'baraat']) assert.equal(venueFor(id), 'crystal-green');
  for (const venue of config.venues) {
    const maps = new URL(venue.mapsUrl!);
    assert.equal(maps.searchParams.get('api'), '1');
    assert.equal(maps.searchParams.get('query'), venue.address.en.replaceAll('\n', ' '));
  }
  assert.ok(config.ceremonies.every((e) => !e.dressCode));
  assert.equal(config.hinduDate, null);
  assert.equal(config.contacts.length, 0);
  assert.equal(config.rsvp.enabled, false);
});
test('calendars preserve programme and bus details without inventing end times or muhurat', () => {
  const unfolded = (id: string) =>
    createCalendarEvent(
      config.ceremonies.find((e) => e.id === id)!,
      config,
      'en',
    )!.replace(/\r\n /g, '');
  const wedding = unfolded('wedding');
  assert.match(wedding, /DTSTART:20270124T103000Z/);
  assert.match(wedding, /invitation & Baraat arrival/);
  assert.doesNotMatch(wedding, /DTEND|Hasta Melap|Pheras/);
  assert.match(unfolded('sangeet'), /programme beginning at 1:00 PM/);
  assert.match(unfolded('bus-to-garba'), /bus will depart from Vinayak Park Society/);
  assert.doesNotMatch(unfolded('ganesh-sthapana'), /LOCATION:/);
  assert.match(unfolded('mandap-muhurat'), /DTEND:20270122T023000Z/);
});
