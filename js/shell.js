// The easter egg: the prompt in the header is a shell. Backtick or the cursor opens it.

import { run } from './commands.js';
import { loadJSON, loadText } from './data.js';
import { buildTree, complete, show as showPath } from './filesystem.js';
import { show, workingDirectory } from './router.js';
import { stepBack, suggest } from './suggestions.js';

const $ = id => document.getElementById(id);
const wait = ms => new Promise(done => setTimeout(done, ms));

const touch = window.matchMedia('(pointer: coarse)');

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

// The keys under the prompt, shown on touch screens. They are redrawn from the command line,
// so typing and tapping can be mixed.
function key(label, name, onTap) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;
  if (name) button.setAttribute('aria-label', name);
  button.addEventListener('click', onTap);
  return button;
}

function setLine(line) {
  $('shell-input').value = line;
  refresh();
}

function refresh() {
  $('shell-prompt').textContent = promptText();
  const line = $('shell-input').value;
  const keys = suggest(line, { ...state, cwd: workingDirectory() })
    .map(next => key(next.label, '', () => (next.run ? execute(next.line) : setLine(next.line))));
  if (line) keys.unshift(key('←', 'Delete the last word', () => setLine(stepBack(line))));
  else if (history.length) keys.push(key('↑', 'Previous command', () => recall(-1)));
  $('shell-keys').replaceChildren(...keys);
  $('shell-keys').scrollTo(0, 0);
}

function toggle(open) {
  $('shell').hidden = !open;
  $('cursor').setAttribute('aria-expanded', open);
  $('cursor').setAttribute('aria-label', open ? 'Close the shell' : 'Open the shell');
  if (!open) { $('cursor').focus({ preventScroll: true }); return; }
  if (touch.matches) ACTIONS.clear();
  else if (!$('shell-log').children.length) print('Type "help" for more information or press escape to exit');
  refresh();
  // On a touch screen the keys come first, and the keyboard waits until it is asked for.
  if (!touch.matches) $('shell-input').focus({ preventScroll: true });
  loadTree().then(refresh, () => {});       // a failure is reported when a command needs the tree
}

// rm -rf: everything but the shell disappears a piece at a time, then git brings it back.
async function wipe() {
  const input = $('shell-input');
  const typing = document.activeElement === input;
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
  if (typing) input.focus({ preventScroll: true });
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

async function execute(line) {
  if ($('shell-input').disabled) return;    // rm is still running
  $('shell-input').value = '';
  if (touch.matches) ACTIONS.clear();       // a phone has room for one command's output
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
  if (touch.matches) {
    $('shell-log').scrollTop = 0;           // long output is read from its first line
    if (!result.text) ACTIONS.clear();      // after cd, the page itself is the output
  }
  ACTIONS[result.action]?.(result);
  refresh();
}

function recall(step) {
  place = Math.max(0, Math.min(history.length, place + step));
  setLine(history[place] || '');
}

function editLine(event) {
  if (event.key === 'Tab' && !event.shiftKey && event.target.value && state.tree) {
    event.preventDefault();
    setLine(complete(state.tree, workingDirectory(), event.target.value));
    return;
  }
  const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
  if (!step) return;
  event.preventDefault();
  recall(step);
}

export function startShell() {
  $('cursor').addEventListener('click', () => toggle($('shell').hidden));
  $('shell-form').addEventListener('submit', e => {
    e.preventDefault();
    execute($('shell-input').value);
  });
  $('shell-input').addEventListener('input', refresh);
  $('shell-input').addEventListener('keydown', editLine);
  window.addEventListener('hashchange', refresh);
  $('shell-close').addEventListener('click', () => toggle(false));
  // Tapping a key or Run must not take focus from the prompt, or the keyboard would close.
  $('shell').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
  // Touching the page folds the output away, so it never stays in front of what is being read.
  document.addEventListener('pointerdown', e => {
    if (touch.matches && !$('shell-input').disabled && !e.target.closest('#shell')) ACTIONS.clear();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !$('shell').hidden) { toggle(false); return; }
    const typing = e.target.closest?.('input:not([type=radio]), textarea');
    if (e.key !== '`' || typing || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    toggle($('shell').hidden);
  });
}
