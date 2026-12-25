import { loadJSON, loadText } from '../data.js';
import { mountDiagram } from '../diagram.js';
import { esc, inline, md, split, time, timeRange } from '../html.js';
import { people } from '../people.js';
import { meetings, nextOn, today } from '../schedule.js';
import { getSection } from '../section.js';

const weight = component => component.parts.reduce((sum, p) => sum + p.weight, 0);

// One block per graded item, sized by its share of the grade. Large components get
// a column each, and the smaller ones are stacked in the last column.
function gradeMap({ components, note }) {
  const block = c => `<li class="component" style="--w:${weight(c)}">
    <h3>${esc(c.name)} <b>${weight(c)}%</b></h3>
    ${c.parts.length > 1 ? `<ul>${c.parts.map(p =>
      `<li style="--w:${p.weight}">${esc(p.name)} <span>${p.weight}%</span></li>`).join('')}</ul>` : ''}</li>`;
  const large = components.filter(c => weight(c) >= 25);
  const small = components.filter(c => weight(c) < 25);
  const rest = small.reduce((sum, c) => sum + weight(c), 0);
  return `<ul class="grades">${large.map(block).join('')}
    ${rest ? `<li class="stack" style="--w:${rest}"><ul>${small.map(block).join('')}</ul></li>` : ''}</ul>
    <p class="info">${inline(note)}</p>`;
}

function upcoming({ lectures }, { labs }, { examinations }) {
  const now = today();
  const items = [];
  const section = getSection();
  const seen = new Set();
  for (const s of section) {
    const next = nextOn(lectures, l => l[`section${s}`], now);
    if (!next || seen.has(next)) continue;
    const joint = section === 'AB' && meetings(next, 'AB').length === 1;
    if (joint) seen.add(next);
    items.push([joint ? 'Lecture' : `Lecture, Section ${s}`, next.topic, time(next[`section${s}`]), '#lectures']);
  }
  const lab = nextOn(labs, l => l.date, now);
  if (lab) items.push(['Lab', lab.topic, time(lab.date), '#labs']);
  const exam = nextOn(examinations, e => e.endDate || e.date, now);
  if (exam) items.push(['Exam', exam.name, timeRange(exam.date, exam.endDate), '#examinations']);
  return items.length && `<dl class="upcoming">${items.map(([label, name, when, href]) =>
    `<div><dt>${label}</dt><dd><a href="${href}">${esc(name)}</a></dd><dd>${when}</dd></div>`).join('')}</dl>`;
}

export async function render() {
  const [intro, grading, lectures, labs, exams, staff] = await Promise.all([
    loadText('about.md'), ...['grading', 'lectures', 'labs', 'examinations', 'staff'].map(loadJSON)]);
  const soon = upcoming(lectures, labs, exams);
  return `
    <div class="intro">
      <div><h1>Introduction to Software Systems</h1><p class="code">CS6.201, Spring 2027</p></div>
      <div class="prose">${md(intro)}</div>
    </div>
    <figure>
      <div id="diagram"></div>
      <figcaption>One page load, and where the course teaches each step.
        <button id="replay" type="button">Run it again</button></figcaption>
    </figure>
    ${soon ? split('Coming up', soon) : ''}
    ${split('Grading', gradeMap(grading))}
    ${split('Instructors', people(staff.instructors))}`;
}

export function mount(main) {
  mountDiagram(main.querySelector('#diagram'), main.querySelector('#replay'));
}
