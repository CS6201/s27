// Exams are listed by date, with a countdown to each one.

import { loadJSON } from '../data.js';
import { esc, link, title } from '../html.js';
import { daysBetween, formatDate, formatRange, nextOn, parseDate, today, weekday } from '../schedule.js';

const lastDay = exam => exam.endDate || exam.date;

function files(exam) {
  return (exam.sets || []).filter(s => s.paper || s.key).map(s => `
    <p class="links">${s.name ? `<span>${esc(s.name)}</span>` : ''}
      ${link(s.paper, 'Paper')}${link(s.key, 'Answer key')}</p>`).join('');
}

function countdown(exam, now) {
  if (!parseDate(exam.date)) return '';
  if (lastDay(exam) < now) return 'Over';
  const days = daysBetween(now, exam.date);
  if (days <= 0) return exam.endDate ? 'On now' : 'Today';
  return days === 1 ? 'Tomorrow' : `In ${days} days`;
}

function row(exam, isNext, now) {
  const day = exam.endDate
    ? formatRange(exam.date, exam.endDate)
    : formatDate(exam.date, { weekday: false });
  const detail = [exam.endDate ? '' : weekday(exam.date), exam.time].filter(Boolean).join(', ');
  return `<li${exam.date && lastDay(exam) < now ? ' class="over"' : ''}>
    <p class="day${day ? '' : ' unset'}">${esc(day) || 'To be announced'}</p>
    <div><h2>${esc(exam.name)}${isNext ? ' <mark>Next</mark>' : ''}</h2>
      ${detail ? `<p class="note">${esc(detail)}</p>` : ''}${files(exam)}</div>
    <p class="countdown">${countdown(exam, now)}</p></li>`;
}

export async function render() {
  const { info, examinations } = await loadJSON('examinations');
  const now = today();
  const next = nextOn(examinations, lastDay, now);
  return `${title('Exams', info)}
    <ol class="exams">${examinations.map(e => row(e, e === next && e.date > now, now)).join('')}</ol>`;
}
