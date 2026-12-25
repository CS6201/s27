// Small HTML helpers shared by the pages.

import { marked } from './vendor/marked.esm.js';
export { slug } from './slug.js';
import { formatDate, formatRange, parseDate } from './schedule.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
export const md = s => marked.parse(s || '');
export const inline = s => marked.parseInline(s || '');

export const time = (value, options) =>
  parseDate(value) ? `<time datetime="${value}">${formatDate(value, options)}</time>` : esc(value);

export const timeRange = (start, end) =>
  end ? `<span class="date">${formatRange(start, end)}</span>` : time(start);

export const link = (url, label) =>
  url ? `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>` : '';

// A row of links, skipping any that have no URL yet.
export function links(list) {
  const ready = (list || []).filter(l => l.url);
  return ready.length ? `<p class="links">${ready.map(l => link(l.url, l.label)).join('')}</p>` : '';
}

export const title = (name, info) =>
  `<h1>${esc(name)}</h1>${info ? `<p class="info">${inline(info)}</p>` : ''}`;

export const split = (heading, body) =>
  `<section class="split"><h2>${esc(heading)}</h2><div>${body}</div></section>`;
