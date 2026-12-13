import test from 'node:test';
import assert from 'node:assert/strict';
import { weddingConfig as config } from '../src/config/weddingConfig.ts';
import { zonedDate, formatDate } from '../src/utils/date.ts';
import { groupWeddingSchedule, formatCeremonyTime } from '../src/utils/schedule.ts';
import { createCalendarEvent } from '../src/utils/calendar.ts';

test('all twenty-two schedule entries match the family’s confirmed dates and times', () => {
  const expected = [
    ['lagna-lekhan', '21', '08:00'],
    ['lunch-21', '21', '11:00'],
    ['mehendi', '21', '13:00'],
    ['refreshments-21', '21', '16:00'],
    ['dinner-21', '21', '19:00'],
    ['ganesh-sthapana', '22', '07:00'],
    ['mandap-muhurat', '22', '07:00'],
    ['mameru', '22', '09:00'],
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
    ['hasta-melap', '24', '19:00'],
    ['dinner-24', '24', '19:00'],
    ['kanya-vidai', '24', '22:00'],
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
    [5, 7, 4, 6],
  );
  assert.deepEqual(
    groups.flatMap((group) => group.events.map((event) => event.id)),
    expected.map(([id]) => id),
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
test('Mehendi and Sangeet share one ceremony and calendar event, while Garba remains separate', () => {
  const mehendi = config.ceremonies.find((e) => e.id === 'mehendi')!;
  const garba = config.ceremonies.find((e) => e.id === 'raas-garba')!;
  assert.equal(config.ceremonies.filter((e) => e.kind === 'mehendi').length, 1);
  assert.ok(
    config.ceremonies.every((e) => e.id !== 'sangeet' && e.relatedCeremonyId !== 'sangeet'),
  );
  assert.deepEqual(mehendi.title, { gu: 'મહેંદી અને સંગીત સમારોહ', en: 'Mehendi Sangeet Ceremony' });
  assert.equal(formatCeremonyTime(mehendi, config, 'en'), '1:00 PM');
  assert.equal(formatCeremonyTime(mehendi, config, 'gu'), 'બપોરે ૧:૦૦ કલાકે');
  assert.deepEqual(mehendi.theme, { ink: '#24543d', paper: '#edf3e8', accent: '#b69b55' });
  for (const language of ['gu', 'en'] as const) {
    const ics = createCalendarEvent(mehendi, config, language)!.replace(/\r\n /g, '');
    assert.equal(ics.match(/BEGIN:VEVENT/g)?.length, 1);
    assert.ok(ics.includes(`SUMMARY:${mehendi.title[language]}`));
    assert.match(ics, /DTSTART:20270121T073000Z/);
  }
  assert.notEqual(garba.dateTime, mehendi.dateTime);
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
  for (const id of ['wedding', 'baraat', 'hasta-melap', 'dinner-24', 'kanya-vidai'])
    assert.equal(venueFor(id), 'crystal-green');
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
test('calendars preserve merged ceremony and bus details without inventing end times', () => {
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
  assert.match(unfolded('mehendi'), /SUMMARY:Mehendi Sangeet Ceremony/);
  assert.match(unfolded('bus-to-garba'), /bus will depart from Vinayak Park Society/);
  assert.doesNotMatch(unfolded('ganesh-sthapana'), /LOCATION:/);
  assert.match(unfolded('mandap-muhurat'), /DTSTART:20270122T013000Z/);
  assert.match(unfolded('mandap-muhurat'), /DTEND:20270122T033000Z/);
  assert.match(unfolded('mameru'), /DTSTART:20270122T033000Z/);
  for (const id of ['hasta-melap', 'dinner-24'])
    assert.match(unfolded(id), /DTSTART:20270124T133000Z/);
  assert.match(unfolded('kanya-vidai'), /DTSTART:20270124T163000Z/);
  for (const id of ['hasta-melap', 'dinner-24', 'kanya-vidai'])
    assert.doesNotMatch(unfolded(id), /DTEND:/);
});

test('updated ceremony labels and exact times match in both languages, with Hasta Melap highlighted', () => {
  const expected = [
    [
      'mandap-muhurat',
      'મંડપ મુહૂર્ત',
      'Mandap Muhurat',
      'સવારે ૭:૦૦ થી ૯:૦૦ કલાકે',
      '7:00 AM to 9:00 AM',
    ],
    ['mameru', 'મામેરું', 'Mameru', 'સવારે ૯:૦૦ કલાકે', '9:00 AM'],
    ['hasta-melap', 'હસ્ત મેળાપ', 'Hasta Melap (Wedding Ceremony)', 'સાંજે ૭:૦૦ કલાકે', '7:00 PM'],
    ['dinner-24', 'ભોજન', 'Dinner', 'સાંજે ૭:૦૦ કલાકે', '7:00 PM'],
    ['kanya-vidai', 'કન્યા વિદાય', "Kanya Vidai (Bride's Farewell)", 'રાત્રે ૧૦:૦૦ કલાકે', '10:00 PM'],
  ];
  for (const [id, guTitle, enTitle, guTime, enTime] of expected) {
    const event = config.ceremonies.find((event) => event.id === id)!;
    assert.equal(event.title.gu, guTitle);
    assert.equal(event.title.en, enTitle);
    assert.equal(formatCeremonyTime(event, config, 'gu'), guTime);
    assert.equal(formatCeremonyTime(event, config, 'en'), enTime);
    assert.equal(event.timezone, 'Asia/Kolkata');
    for (const language of ['gu', 'en'] as const) {
      const ics = createCalendarEvent(event, config, language)!.replace(/\r\n /g, '');
      assert.ok(ics.includes(`SUMMARY:${event.title[language]}`), `${id} ${language}`);
    }
  }
  assert.deepEqual(
    config.ceremonies.filter((event) => event.enabled && event.main).map((event) => event.id),
    ['hasta-melap'],
  );
});
