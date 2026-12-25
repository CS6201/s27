// What could come next on the command line. On a phone these become the keys under the
// prompt, so the whole shell can be used without a keyboard. Pure, like commands.js.
// Each suggestion is { label, line, run }: the text on the key, the command line after
// tapping it, and whether that line is finished and should run straight away.

import { isDirectory, resolve } from './filesystem.js';

const COMMON = ['ls', 'cd', 'cat', 'git', 'vim', 'help'];             // few enough to fit a phone
const NAMES = [...COMMON, 'pwd', 'whoami', 'date', 'sudo', 'clear'];  // offered once typing starts
const VIM = ['i', ':help'];               // no way out is offered: finding it is the joke

// Commands that need another word, and where that word comes from.
const ARGUMENTS = {
  cd: (typed, state) => paths(typed, state).filter(p => p.directory).map(p => ({ ...p, run: true })),
  cat: (typed, state) => paths(typed, state).map(p => ({ ...p, run: !p.directory })),
  git: typed => ['status', 'push', 'blame'].filter(w => w.startsWith(typed)).map(w => ({ label: w, word: w, run: true })),
};

function paths(typed, { tree, cwd }) {
  const [, folder, start] = /^(.*\/)?([^/]*)$/.exec(typed);
  const { entry } = resolve(tree, cwd, folder || '.');
  if (!isDirectory(entry)) return [];
  const inside = [...entry].filter(([name]) => name.startsWith(start)).map(([name, child]) => {
    const label = isDirectory(child) ? `${name}/` : name;
    return { label, word: (folder || '') + label, directory: isDirectory(child) };
  });
  return typed === '' && cwd.length ? [{ label: '../', word: '../', directory: true }, ...inside] : inside;
}

export function suggest(line, state) {
  if (state.vim) return VIM.filter(w => w.startsWith(line)).map(w => ({ label: w, line: w, run: true }));
  const [, name, rest] = /^\s*(\S*)(?:\s+(.*))?$/.exec(line);
  if (rest === undefined) {
    return (name ? NAMES : COMMON).filter(n => n.startsWith(name)).map(n => {
      const more = Object.hasOwn(ARGUMENTS, n);
      return { label: n, line: more ? `${n} ` : n, run: !more };
    });
  }
  if (!state.tree || !Object.hasOwn(ARGUMENTS, name)) return [];
  const words = rest.split(/\s+/);
  const typed = words.pop();
  const before = [name, ...words, ''].join(' ');
  return ARGUMENTS[name](typed, state).map(({ label, word, run }) => ({ label, line: before + word, run }));
}

// The line without its last word, or without the last folder of a path.
export const stepBack = line => line.replace(/[^\s/]*[\s/]*$/, '');
