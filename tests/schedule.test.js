import assert from 'node:assert/strict';
import test from 'node:test';
import { daysBetween, formatDate, formatRange, meetings, nextOn, parseDate, today, weekday } from '../js/schedule.js';

test('dates are formatted with their weekday', () => {
  assert.equal(formatDate('2027-01-13'), 'Wed 13 Jan');
  assert.equal(formatRange('2027-02-24', '2027-03-01'), '24 Feb to 1 Mar');
});

test('text that is not a date is left as written', () => {
  assert.equal(formatDate('17 Feb, 23:59'), '17 Feb, 23:59');
  assert.equal(formatDate(''), '');
  assert.equal(parseDate('2027-02-30'), null);
});

test('today uses the local calendar day', () => {
  assert.equal(today(new Date(2027, 0, 5, 23, 59)), '2027-01-05');
});

test('meetings are sorted, and merged when both sections meet together', () => {
  const lecture = { sectionA: '2027-01-09', sectionB: '2027-01-06' };
  assert.deepEqual(meetings(lecture, 'AB').map(m => m.section), ['B', 'A']);
  assert.deepEqual(meetings(lecture, 'A'), [{ section: 'A', date: '2027-01-09' }]);
  assert.deepEqual(meetings({ sectionA: '2027-01-02', sectionB: '2027-01-02' }, 'AB'),
    [{ section: 'AB', date: '2027-01-02' }]);
});

test('an event stays next until its day has passed', () => {
  const items = [{ d: '2027-01-02' }, { d: '2027-01-06' }];
  assert.equal(nextOn(items, i => i.d, '2027-01-02'), items[0]);
  assert.equal(nextOn(items, i => i.d, '2027-01-03'), items[1]);
  assert.equal(nextOn(items, i => i.d, '2027-01-07'), undefined);
});

test('days are counted across months and clock changes', () => {
  assert.equal(daysBetween('2027-02-24', '2027-03-01'), 5);
  assert.equal(daysBetween('2027-03-01', '2027-03-01'), 0);
  assert.equal(weekday('2027-01-30'), 'Saturday');
  assert.equal(weekday(''), '');
});
