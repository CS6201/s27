import { loadJSON, loadText } from '../data.js';
import { esc, link, md, time, title } from '../html.js';
import { missing } from './missing.js';

const released = a => a.pdf || a.link || a.announced;

function summary(a) {
  const status = a.deadline ? `Due ${time(a.deadline)}` : released(a) ? 'Released' : 'Not released yet';
  return `<li><a href="#assignments/${esc(a.id)}">${esc(a.title)}</a><span>${status}</span></li>`;
}

async function detail(a) {
  const file = await loadText(`assignments/${a.id}.md`, { optional: true });
  const notes = file.replace(/<!--[\s\S]*?-->/g, '').trim();
  const facts = [
    ['Announced', time(a.announced)],
    ['Deadline', time(a.deadline)],
    ['Submit', link(a.link, 'Submission link')],
    ...(a.extras || []).map(e => [esc(e.label), link(e.url, e.text || 'Open')]),
  ].filter(([, value]) => value);

  return `
    <p class="back"><a href="#assignments">All assignments</a></p>
    ${title(a.title)}
    ${facts.length ? `<dl class="facts">${facts.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>` : ''}
    ${notes ? `<div class="prose">${md(notes)}</div>` : ''}
    ${a.pdf ? `<p class="open-pdf">${link(a.pdf, 'Open the PDF in a new tab')}</p>
      <iframe class="pdf" src="${esc(a.pdf)}" title="${esc(a.title)} PDF"></iframe>` : ''}
    ${released(a) ? '' : '<p class="info">This assignment has not been released yet.</p>'}`;
}

export async function render(id) {
  const { info, assignments } = await loadJSON('assignments');
  if (!id) return `${title('Assignments', info)}<ul class="assignments">${assignments.map(summary).join('')}</ul>`;
  const found = assignments.find(a => a.id === id);
  return found ? detail(found) : missing();
}
