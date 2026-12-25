// Maps the address after # to a page module. Each module exports render(id), which
// returns HTML, and may export mount(main, id), which adds behaviour afterwards.

import { esc, title } from './html.js';
import { show as showPath } from './filesystem.js';
import { missing } from './pages/missing.js';
import * as about from './pages/about.js';
import * as assignments from './pages/assignments.js';
import * as examinations from './pages/examinations.js';
import * as labs from './pages/labs.js';
import * as lectures from './pages/lectures.js';
import * as policy from './pages/policy.js';
import * as resources from './pages/resources.js';
import * as staff from './pages/staff.js';

export const PAGES = {
  about, lectures, labs, assignments, examinations, resources, 'course-policy': policy, staff,
};

const main = document.getElementById('main');
let visit = 0;

export function currentPath() {
  const [page, id] = decodeURIComponent(location.hash.slice(1) || 'about').split('/');
  return { page, id };
}

// Where the reader is, as a path below the shell's home directory. No address at all
// is home itself, which shows the About page.
export function workingDirectory() {
  if (!location.hash.slice(1)) return [];
  const { page, id } = currentPath();
  if (!Object.hasOwn(PAGES, page)) return [];
  return page === 'assignments' && id ? [page, id] : [page];
}

function markCurrent(page) {
  document.querySelectorAll('.bar nav a').forEach(a => {
    if (a.hash !== `#${page}`) { a.removeAttribute('aria-current'); return; }
    a.setAttribute('aria-current', 'page');
    // On phones the links scroll sideways, so bring the current one into view.
    a.parentElement.scrollLeft = a.offsetLeft - a.parentElement.offsetLeft - 40;
  });
  document.getElementById('path').textContent = showPath(workingDirectory());
}

export async function show() {
  const { page, id } = currentPath();
  const module = Object.hasOwn(PAGES, page) ? PAGES[page] : { render: missing };
  const mine = ++visit;
  let html, failed = false;
  try {
    html = await module.render(id);
  } catch (e) {
    failed = true;
    html = `${title('This page could not load')}<p class="info">${esc(e.message)}</p>`;
  }
  if (mine !== visit) return;               // the reader has already moved on

  main.innerHTML = html;
  main.dataset.page = page;
  markCurrent(page);
  window.scrollTo(0, 0);
  if (!failed) module.mount?.(main, id);
}

export function startRouter() {
  window.addEventListener('hashchange', show);
  return show();
}
