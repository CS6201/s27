// The easter egg: the prompt in the header is a shell. Backtick or the cursor opens it.

import { run } from './commands.js';
import { loadJSON, loadText } from './data.js';
import { buildTree, complete, show as showPath } from './filesystem.js';
import { show, workingDirectory } from './router.js';

const $ = id => document.getElementById(id);
const wait = ms => new Promise(done => setTimeout(done, ms));

const state = { tree: null, previous: null, vim: false };
const history = [];
let place = 0;

const promptText = () => (state.vim ? '' : `iss:${showPath(workingDirectory())}$`);

// The listing comes from the same files as the pages, so it is never out of date.
let loading;
function loadTree() {
  loading ??= (async () => {
    const names = ['grading', 'lectures', 'labs', 'assignments', 'examinations', 'resources', 'staff'];
    const [about, policy, ...data] = await Promise.all(
      [loadText('about.md'), loadText('policy.md'), ...names.map(loadJSON)]);
    state.tree = buildTree({ about, policy, ...Object.fromEntries(names.map((name, i) => [name, data[i]])) });
  })().catch(e => { loading = null; throw e; });
  return loading;
}

function print(text, className = '') {
  if (text === undefined) return;
  const line = document.createElement('p');
  line.className = className;
  line.textContent = text;
  $('shell-log').append(line);
  $('shell-log').scrollTop = $('shell-log').scrollHeight;
}

function toggle(open) {
  $('shell').hidden = !open;
  $('cursor').setAttribute('aria-expanded', open);
  $('cursor').setAttribute('aria-label', open ? 'Close the shell' : 'Open the shell');
  if (!open) { $('cursor').focus({ preventScroll: true }); return; }
  if (!$('shell-log').children.length) print('Type "help" for more information or press escape to exit');
  $('shell-prompt').textContent = promptText();
  $('shell-input').focus({ preventScroll: true });
  loadTree().catch(() => {});               // reported when a command needs it
}

// rm -rf: everything but the shell disappears a piece at a time, then git brings it back.
async function wipe() {
  const input = $('shell-input');
  input.disabled = true;
  const pieces = ['.top', 'main', 'footer']
    .flatMap(part => [document.querySelector(part), ...document.querySelectorAll(`${part} *`)])
    .reverse();
  const STEPS = 40;
  const batch = Math.ceil(pieces.length / STEPS);
  for (let i = 0; i < pieces.length; i += batch) {
    pieces.slice(i, i + batch).forEach(piece => { piece.style.visibility = 'hidden'; });
    await wait(40);
  }
  await wait(700);
  print('$ git restore .', 'typed');
  await wait(700);
  pieces.forEach(piece => { piece.style.visibility = ''; });
  await show();
  print('Restored. This is why the first lab is Git.');
  input.disabled = false;
  input.focus({ preventScroll: true });
}

const ACTIONS = {
  clear: () => $('shell-log').replaceChildren(),
  close: () => toggle(false),
  go: ({ path }) => {
    state.previous = workingDirectory();
    location.hash = path.join('/');
  },
  wipe,
};

async function submit(event) {
  event.preventDefault();
  const input = $('shell-input');
  const line = input.value;
  input.value = '';
  print(`${promptText()} ${line}`, 'typed');
  if (line.trim()) history.push(line);
  place = history.length;
  try {
    await loadTree();
  } catch (e) {
    print(e.message);
    return;
  }
  const result = run(line, { ...state, cwd: workingDirectory(), now: new Date() });
  if (result.vim !== undefined) state.vim = result.vim;
  print(result.text);
  ACTIONS[result.action]?.(result);
  $('shell-prompt').textContent = promptText();
}

function editLine(event) {
  if (event.key === 'Tab' && !event.shiftKey && event.target.value && state.tree) {
    event.preventDefault();
    event.target.value = complete(state.tree, workingDirectory(), event.target.value);
    return;
  }
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  place = Math.max(0, Math.min(history.length, place + step));
  event.target.value = history[place] || '';
}

export function startShell() {
  $('cursor').addEventListener('click', () => toggle($('shell').hidden));
  $('shell-form').addEventListener('submit', submit);
  $('shell-input').addEventListener('keydown', editLine);
  window.addEventListener('hashchange', () => { $('shell-prompt').textContent = promptText(); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('shell').hidden) { toggle(false); return; }
    const typing = e.target.closest?.('input:not([type=radio]), textarea');
    if (e.key !== '`' || typing || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    toggle($('shell').hidden);
  });
}
