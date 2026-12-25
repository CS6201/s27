// Date logic. Pure functions with no DOM access, covered by tests/schedule.test.js.
// Dates are YYYY-MM-DD strings, so plain string comparison sorts them correctly.

const ISO = /^(\d{4})-(\d\d)-(\d\d)$/;
const LONG_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const DAYS = LONG_DAYS.map(d => d.slice(0, 3));
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function parseDate(value) {
  const m = ISO.exec(value || '');
  if (!m) return null;
  const d = new Date(Date.UTC(+m[1], m[2] - 1, +m[3]));
  return d.toISOString().slice(0, 10) === value ? d : null;   // rejects 2027-02-30
}

export function formatDate(value, { weekday = true } = {}) {
  const d = parseDate(value);
  if (!d) return value || '';
  const day = `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`;
  return weekday ? `${DAYS[d.getUTCDay()]} ${day}` : day;
}

export function weekday(value) {
  const d = parseDate(value);
  return d ? LONG_DAYS[d.getUTCDay()] : '';
}

export function formatRange(start, end) {
  return end
    ? `${formatDate(start, { weekday: false })} to ${formatDate(end, { weekday: false })}`
    : formatDate(start);
}

export function today(now = new Date()) {
  const pad = n => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// The dates on which the chosen sections ('A', 'B' or 'AB') have this lecture, earliest first.
export function meetings(lecture, sections) {
  const all = [...sections].map(s => ({ section: s, date: lecture[`section${s}`] }));
  const joint = all.length > 1 && all.every(m => m.date === all[0].date);
  if (joint) return [{ section: sections, date: all[0].date }];
  return all.sort((a, b) => a.date.localeCompare(b.date));
}

export function nextOn(items, lastDay, now) {
  return items.find(item => lastDay(item) >= now);
}

export function daysBetween(from, to) {
  return Math.round((parseDate(to) - parseDate(from)) / 86400000);
}
