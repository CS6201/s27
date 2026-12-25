import assert from 'node:assert/strict';
import test from 'node:test';
import { run } from '../js/commands.js';
import { siteTree } from './helpers.js';

const state = { tree: siteTree(), cwd: [], previous: null, vim: false, now: new Date() };
const at = (...cwd) => ({ ...state, cwd });

test('cd moves relative to where you are', () => {
  assert.deepEqual(run('cd about', state).path, ['about']);
  assert.deepEqual(run('cd ..', at('about')).path, []);
  assert.equal(run('cd lectures', at('about')).text, 'cd: lectures: No such file or directory');
  assert.deepEqual(run('cd ../lectures', at('about')).path, ['lectures']);
  assert.deepEqual(run('cd', at('labs')).path, []);
  assert.equal(run('cd about/about.md', state).text, 'cd: about/about.md: Not a directory');
});

test('cd - goes back', () => {
  assert.equal(run('cd -', state).text, 'cd: OLDPWD not set');
  assert.deepEqual(run('cd -', { ...state, previous: ['labs'] }).path, ['labs']);
});

test('ls lists the current directory or the one named', () => {
  assert.match(run('ls', state).text, /about\/ {2}lectures\/ {2}labs\//);
  assert.equal(run('ls', at('about')).text, 'about.md  grading.txt');
  assert.equal(run('ls ..', at('about')).text, run('ls', state).text);
  assert.equal(run('ls assignments', state).text, 'a1/  a2/');
  assert.equal(run('ls -a', at('about')).text, './  ../  about.md  grading.txt');
  assert.equal(run('ls nowhere', state).text, 'ls: nowhere: No such file or directory');
});

test('cat prints files and refuses directories', () => {
  assert.match(run('cat labs/01-git-and-github.txt', state).text, /Sat 9 Jan/);
  assert.equal(run('cat labs', state).text, 'cat: labs: Is a directory');
});

test('unknown and inherited names are not commands', () => {
  assert.equal(run('emacs', state).text, 'emacs: command not found');
  assert.equal(run('constructor', state).text, 'constructor: command not found');
  assert.deepEqual(run('   ', state), {});
});

test('git blame blames whoever is named, or you', () => {
  assert.equal(run('git blame', state).text, 'It was you. It is always you.');
  assert.equal(run('git blame the TAs', state).text, 'It was the TAs. It is always the TAs.');
});

test('only a recursive rm wipes the page', () => {
  assert.equal(run('rm -rf /', state).action, 'wipe');
  assert.equal(run('rm notes.txt', state).action, undefined);
});

test('vim holds you until you quit properly', () => {
  assert.equal(run('vim', state).vim, true);
  const inside = { ...state, vim: true };
  assert.equal(run('exit', inside).vim, true);
  assert.equal(run(':wq', inside).vim, false);
});
