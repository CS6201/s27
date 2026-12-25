import assert from 'node:assert/strict';
import test from 'node:test';
import { complete, resolve } from '../js/filesystem.js';
import { siteTree } from './helpers.js';

const tree = siteTree();
const path = (cwd, typed) => resolve(tree, cwd, typed).path;
const error = (cwd, typed) => resolve(tree, cwd, typed).error;

test('names are looked up in the current directory only', () => {
  assert.deepEqual(path([], 'lectures'), ['lectures']);
  assert.equal(error(['about'], 'lectures'), 'No such file or directory');
  assert.deepEqual(path(['about'], '../lectures'), ['lectures']);
});

test('dots, home and absolute paths', () => {
  assert.deepEqual(path(['about'], '..'), []);
  assert.deepEqual(path(['assignments', 'a1'], '../..'), []);
  assert.deepEqual(path(['labs'], './'), ['labs']);
  assert.deepEqual(path(['labs'], '~/assignments/a1/'), ['assignments', 'a1']);
  assert.deepEqual(path(['labs'], '/home/student/staff'), ['staff']);
  assert.equal(error([], '..'), 'Permission denied');
  assert.equal(error([], '/etc'), 'Permission denied');
});

test('a file is not a directory', () => {
  assert.equal(error([], 'about/about.md/x'), 'Not a directory');
  assert.equal(error([], 'about/about.md/..'), 'Not a directory');
  assert.equal(error([], 'about/about.md/'), 'Not a directory');
});

test('file names are unique, so no lecture or lab hides another', () => {
  assert.equal(tree.get('lectures').size, 14);
  assert.equal(tree.get('labs').size, 9);
});

test('tab completes as far as the names agree', () => {
  assert.equal(complete(tree, [], 'cd le'), 'cd lectures/');
  assert.equal(complete(tree, [], 'cd a'), 'cd a');
  assert.equal(complete(tree, ['about'], 'cd ../la'), 'cd ../labs/');
  assert.equal(complete(tree, ['about'], 'cat gr'), 'cat grading.txt ');
  assert.equal(complete(tree, [], 'cd zzz'), 'cd zzz');
  assert.equal(complete(tree, [], 'l'), 'l');
});
