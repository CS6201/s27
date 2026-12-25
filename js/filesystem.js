// The directory tree behind the shell. Pure functions, covered by tests/filesystem.test.js.
// A directory is a Map of names to entries, and a file is a string. Every directory
// is also a page, so the shell's working directory always matches the address.
// Paths are arrays of names below the home directory, which is [].

import { formatDate, formatRange } from './schedule.js';
import { slug } from './slug.js';

export const HOME = '/home/student';

const text = lines => lines.filter(Boolean).join('\n');
const files = (items, name, body) => new Map(items.map((item, i) => [name(item, i), text(body(item))]));

export function buildTree({ about, policy, grading, lectures, labs, assignments, examinations, resources, staff }) {
  return new Map([
    ['about', new Map([
      ['about.md', about.trim()],
      ['grading.txt', text(grading.components.flatMap(c => c.parts.map(p =>
        `${String(p.weight).padStart(3)}%  ${c.name}${p.name === c.name ? '' : `, ${p.name}`}`)))],
    ])],
    ['lectures', files(lectures.lectures,
      l => `${String(l.number).padStart(2, '0')}-${slug(l.topic)}.txt`,
      l => [l.topic, `Section A: ${formatDate(l.sectionA)}`, `Section B: ${formatDate(l.sectionB)}`, l.note,
        ...(l.material || []).map(m => `${m.label}: ${m.url}`)])],
    ['labs', files(labs.labs,
      l => `${String(l.number).padStart(2, '0')}-${slug(l.topic)}.txt`,
      l => [l.topic, formatDate(l.date), l.note, l.slides && `Slides: ${l.slides}`, l.activity && `Activity: ${l.activity}`])],
    ['assignments', new Map(assignments.assignments.map(a => [a.id, new Map([
      ['README.txt', text([a.title, a.deadline ? `Due ${formatDate(a.deadline)}` : 'No deadline yet', a.link, a.pdf])],
    ])]))],
    ['examinations', files(examinations.examinations,
      e => `${slug(e.name)}.txt`,
      e => [e.name, formatRange(e.date, e.endDate) || 'Date to be announced', e.time])],
    ['resources', files(resources.resources, r => `${slug(r.title)}.txt`, r => [r.title, r.link])],
    ['course-policy', new Map([['policy.md', policy.trim()]])],
    ['staff', files([...staff.instructors, ...staff.tas],
      p => `${slug(p.name)}.txt`, p => [p.name, p.email, p.hours && `Office hours: ${p.hours}`, p.location || p.researchLab])],
  ]);
}

export const isDirectory = entry => entry instanceof Map;

export const show = path => ['~', ...path].join('/');

// Follows a typed path. Returns { path, entry }, or { error } worded as bash words it.
export function resolve(tree, cwd, typed) {
  let path = [...cwd];
  let rest = typed;
  if (/^~(\/|$)/.test(typed)) { path = []; rest = typed.slice(1); }
  else if (typed === HOME || typed.startsWith(`${HOME}/`)) { path = []; rest = typed.slice(HOME.length); }
  else if (typed.startsWith('/')) return { error: 'Permission denied' };

  const lookup = names => names.reduce((dir, name) => (isDirectory(dir) ? dir.get(name) : undefined), tree);
  let entry = lookup(path);
  for (const name of rest.split('/')) {
    if (name === '' || name === '.') continue;
    if (!isDirectory(entry)) return { error: entry === undefined ? 'No such file or directory' : 'Not a directory' };
    if (name === '..') {
      if (!path.length) return { error: 'Permission denied' };
      path.pop();
    } else {
      path.push(name);
    }
    entry = lookup(path);
    if (entry === undefined) return { error: 'No such file or directory' };
  }
  if (entry === undefined) return { error: 'No such file or directory' };
  if (rest.endsWith('/') && !isDirectory(entry)) return { error: 'Not a directory' };
  return { path, entry };
}

// Tab completion: extends the last word as far as it is unambiguous.
export function complete(tree, cwd, line) {
  const [, before, folder, start] = /^(.*\s)?((?:[^\s]*\/)?)([^\s/]*)$/.exec(line);
  if (!before) return line;                 // only paths are completed, not command names
  const { entry } = resolve(tree, cwd, folder || '.');
  if (!isDirectory(entry)) return line;
  const matches = [...entry.keys()].filter(name => name.startsWith(start));
  if (!matches.length) return line;
  let shared = matches[0];
  while (!matches.every(name => name.startsWith(shared))) shared = shared.slice(0, -1);
  const end = matches.length > 1 ? '' : isDirectory(entry.get(shared)) ? '/' : ' ';
  return `${before}${folder}${shared}${end}`;
}
