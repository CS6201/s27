import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from '../js/commands.js';
import { stepBack, suggest } from '../js/suggestions.js';
import { siteTree } from './helpers.js';

const state = { tree: siteTree(), cwd: [], previous: null, vim: false, now: new Date() };
const labels = (line, more) => suggest(line, { ...state, ...more }).map(s => s.label);

test('an empty line offers commands, and a started one narrows them', () => {
  assert.equal(labels('')[0], 'ls');
  assert.deepEqual(labels('c'), ['cd', 'cat', 'clear']);
  assert.deepEqual(labels('emacs'), []);
});

test('cd offers folders, and the way up when there is one', () => {
  assert.ok(labels('cd ').includes('lectures/'));
  assert.ok(!labels('cd ').includes('../'));
  assert.deepEqual(labels('cd ', { cwd: ['assignments'] }), ['../', 'a1/', 'a2/']);
  assert.deepEqual(labels('cd ', { cwd: ['labs'] }), ['../']);
});

test('cat goes into a folder first, then runs on a file', () => {
  assert.deepEqual(suggest('cat ab', state), [{ label: 'about/', line: 'cat about/', run: false }]);
  assert.deepEqual(suggest('cat about/g', state), [{ label: 'grading.txt', line: 'cat about/grading.txt', run: true }]);
});

test('nothing breaks before the files have loaded', () => {
  assert.deepEqual(labels('cat ', { tree: null }), []);
});

// Walks every line that can be reached by tapping alone.
test('every key leads to a command that works', () => {
  const visit = (line, at) => suggest(line, at).forEach(next => {
    if (!next.run) { visit(next.line, at); return; }
    assert.doesNotMatch(run(next.line, at).text ?? '', /not found|No such file|Not a directory|Is a directory|denied/, next.line);
  });
  [[], ...[...state.tree.keys()].map(name => [name]), ['assignments', 'a1']].forEach(cwd => visit('', { ...state, cwd }));
});

test('vim does not give away how to quit', () => {
  const inside = { ...state, vim: true };
  ['', ':', ':q', ':w'].forEach(line =>
    assert.ok(suggest(line, inside).every(s => run(s.line, inside).vim)));
});

test('stepping back removes one word or folder', () => {
  assert.equal(stepBack('cat labs/'), 'cat ');
  assert.equal(stepBack('cat labs/01'), 'cat labs/');
  assert.equal(stepBack('cat '), '');
  assert.equal(stepBack('ls'), '');
});
