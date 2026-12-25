// The commit graph used for lectures and labs. Each entry is a row, and each lane
// is a section. A lecture that both sections attend together joins the two lanes.
//
// entry: { heading, dots: [{ lane, date }], joint, note, links, next }

import { esc, links, time } from './html.js';

const FORK = '<svg class="fork" viewBox="0 0 32 32" aria-hidden="true"><path d="M7 0C7 18 25 14 25 32"/></svg>';
const MERGE = '<svg class="merge" viewBox="0 0 32 32" aria-hidden="true"><path d="M25 0C25 18 7 14 7 32"/></svg>';

function row(entry, i, all, lanes, now) {
  const first = i === 0, last = i === all.length - 1;
  const two = lanes === 2;
  const rails = [
    `<i class="rail${first ? ' from' : ''}${last ? ' to' : ''}"></i>`,
    two && !entry.joint ? `<i class="rail second${first ? ' from' : ''}${last ? ' to' : ''}"></i>` : '',
    two && entry.joint && !first ? MERGE : '',
    two && entry.joint && !last ? FORK : '',
  ].join('');
  const dates = entry.dots.map(d => `
    <span class="${d.lane ? 'lane-b' : 'lane-a'}${d.date < now ? ' done' : ''}">
      ${time(d.date)}${d.label ? ` <small>${esc(d.label)}</small>` : ''}</span>`).join('');
  return `<li>
    <div class="graph">${rails}<div class="when">${dates}</div></div>
    <div class="what">
      <h2>${esc(entry.heading)}${entry.next ? ' <mark>Next</mark>' : ''}</h2>
      ${entry.note ? `<p class="note">${esc(entry.note)}</p>` : ''}
      ${links(entry.links)}
    </div></li>`;
}

export function log(entries, { lanes, now, start = 1 }) {
  return `<ol class="log lanes-${lanes}" start="${start}">
    ${entries.map((e, i) => row(e, i, entries, lanes, now)).join('')}</ol>`;
}
