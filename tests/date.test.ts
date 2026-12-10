import test from 'node:test';
import assert from 'node:assert/strict';
import { zonedDate, countdownParts } from '../src/utils/date.ts';
test('interprets Indian local time independently of host timezone', () => {
  assert.equal(
    zonedDate('2027-02-14T11:30:00', 'Asia/Kolkata')?.toISOString(),
    '2027-02-14T06:00:00.000Z',
  );
});
test('supports configurable timezones and daylight saving offsets', () => {
  // Use historical dates: future timezone rules can change between tzdb releases.
  assert.equal(
    zonedDate('2024-07-14T11:30:00', 'America/Edmonton')?.toISOString(),
    '2024-07-14T17:30:00.000Z',
  );
  assert.equal(
    zonedDate('2024-01-14T11:30:00', 'America/Edmonton')?.toISOString(),
    '2024-01-14T18:30:00.000Z',
  );
});
test('future wall times follow the runtime timezone database', () => {
  const formatter = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'America/Edmonton',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  });
  for (const month of ['01', '07']) {
    const date = zonedDate(`2027-${month}-14T11:30:00`, 'America/Edmonton');
    assert.ok(date);
    const parts = Object.fromEntries(formatter.formatToParts(date).map((p) => [p.type, p.value]));
    assert.deepEqual(
      ['year', 'month', 'day', 'hour', 'minute', 'second'].map((key) => parts[key]),
      ['2027', month, '14', '11', '30', '00'],
    );
  }
});
test('preserves explicit ISO offsets', () => {
  assert.equal(
    zonedDate('2027-02-14T11:30:00+05:30', 'America/Edmonton')?.toISOString(),
    '2027-02-14T06:00:00.000Z',
  );
});
test('handles unknown dates and invalid timezone configuration gracefully', () => {
  assert.equal(zonedDate(null, 'Asia/Kolkata'), null);
  assert.equal(zonedDate('not a date', 'Asia/Kolkata'), null);
  assert.equal(zonedDate('2027-02-31T11:30:00', 'Asia/Kolkata'), null);
  assert.equal(zonedDate('2027-02-14T24:30:00', 'Asia/Kolkata'), null);
  assert.equal(zonedDate('2027-02-14T11:30:00', 'Invalid/Timezone'), null);
});
test('countdown never returns negative numbers and splits units correctly', () => {
  assert.deepEqual(countdownParts(0, 1000), [0, 0, 0, 0]);
  assert.deepEqual(countdownParts((86400 + 7200 + 180 + 4) * 1000, 0), [1, 2, 3, 4]);
});
