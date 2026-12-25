import { esc, link } from './html.js';

function person(p) {
  const site = p.website && (/^https?:/.test(p.website) ? p.website : `https://${p.website}`);
  const details = [
    `<a href="mailto:${esc(p.email)}">${esc(p.email).replace('@', '@<wbr>')}</a>`,
    site && link(site, p.website.replace(/^https?:\/\/|\/$/g, '')),
    esc(p.researchLab),
    p.hours && `Office hours: ${esc(p.hours)}`,
    esc(p.location),
  ].filter(Boolean);
  return `<li class="person">
    ${p.photo ? `<img src="${esc(p.photo)}" alt="" width="120" height="120">` : ''}
    <div><h3>${esc(p.name)}</h3>${details.map(d => `<p>${d}</p>`).join('')}</div></li>`;
}

export const people = list => `<ul class="people">${list.map(person).join('')}</ul>`;
