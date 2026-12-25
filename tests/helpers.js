import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildTree } from '../js/filesystem.js';

const read = file => readFileSync(join(import.meta.dirname, '..', 'data', file), 'utf8');
const names = ['grading', 'lectures', 'labs', 'assignments', 'examinations', 'resources', 'staff'];

export const siteTree = () => buildTree({
  about: read('about.md'),
  policy: read('policy.md'),
  ...Object.fromEntries(names.map(name => [name, JSON.parse(read(`${name}.json`))])),
});
