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
  assert.equal(
    zonedDate('2027-07-14T11:30:00', 'America/Edmonton')?.toISOString(),
    '2027-07-14T17:30:00.000Z',
  );
  assert.equal(
    zonedDate('2027-01-14T11:30:00', 'America/Edmonton')?.toISOString(),
    '2027-01-14T18:30:00.000Z',
  );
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
