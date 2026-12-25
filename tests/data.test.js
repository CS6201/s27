// Checks the files in data/ for mistakes that are easy to make by hand.

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, basename, join } from 'node:path';
import test from 'node:test';
import { formatDate, parseDate } from '../js/schedule.js';

const root = join(import.meta.dirname, '..');
const load = name => JSON.parse(readFileSync(join(root, 'data', `${name}.json`), 'utf8'));

const { lectures } = load('lectures');
const { labs } = load('labs');
const { assignments } = load('assignments');
const { examinations } = load('examinations');
const { resources } = load('resources');
const { components } = load('grading');
const { instructors, tas } = load('staff');

test('grade weights add up to 100', () => {
  const total = components.flatMap(c => c.parts).reduce((sum, p) => sum + p.weight, 0);
  assert.equal(total, 100);
});

test('lecture and lab dates are real dates written as YYYY-MM-DD', () => {
  for (const l of lectures) {
    for (const d of [l.sectionA, l.sectionB]) assert.ok(parseDate(d), `lecture ${l.number}: "${d}"`);
  }
  for (const l of labs) assert.ok(parseDate(l.date), `lab ${l.number}: "${l.date}"`);
});

test('lectures and labs are in date order', () => {
  for (const [name, dates] of Object.entries({
    'Section A': lectures.map(l => l.sectionA),
    'Section B': lectures.map(l => l.sectionB),
    Labs: labs.map(l => l.date),
  })) assert.deepEqual(dates, [...dates].sort(), name);
});

test('labs are on Wednesdays, or have a note about the change of day', () => {
  for (const l of labs) assert.ok(formatDate(l.date).startsWith('Wed') || l.note, `lab ${l.number}`);
});

test('no lab or lecture is on the day of a quiz', () => {
  const quizDays = examinations.filter(e => /quiz/i.test(e.name)).map(e => e.date);
  for (const l of labs) assert.ok(!quizDays.includes(l.date), `lab ${l.number} is on a quiz day`);
  for (const l of lectures) {
    assert.ok(![l.sectionA, l.sectionB].some(d => quizDays.includes(d)), `lecture ${l.number} is on a quiz day`);
  }
});

test('exam dates are blank or valid, and ranges run forwards', () => {
  for (const e of examinations) {
    for (const d of [e.date, e.endDate]) assert.ok(!d || parseDate(d), `${e.name}: "${d}"`);
    if (e.endDate) assert.ok(e.date && e.date <= e.endDate, e.name);
  }
});

test('exams that have dates are listed in date order', () => {
  const dates = examinations.map(e => e.date).filter(Boolean);
  assert.deepEqual(dates, [...dates].sort());
});

test('assignment ids are unique', () => {
  assert.equal(new Set(assignments.map(a => a.id)).size, assignments.length);
});

test('every linked file exists, with the same upper and lower case', () => {
  const urls = [
    ...lectures.flatMap(l => (l.material || []).map(m => m.url)),
    ...labs.flatMap(l => [l.slides, l.activity]),
    ...assignments.flatMap(a => [a.pdf, a.link, ...(a.extras || []).map(e => e.url)]),
    ...examinations.flatMap(e => (e.sets || []).flatMap(s => [s.paper, s.key])),
    ...resources.map(r => r.link),
    ...[...instructors, ...tas].map(p => p.photo),
  ].filter(url => url && !/^https?:/.test(url));
  for (const url of urls) {
    const file = join(root, url);
    let names = [];
    try { names = readdirSync(dirname(file)); } catch { /* reported below */ }
    assert.ok(names.includes(basename(file)), `${url} does not exist`);
  }
});
