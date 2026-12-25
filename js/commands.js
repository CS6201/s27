// What the hidden shell understands. run() is pure: it takes a line and the state
// { tree, cwd, previous, vim, now }, and returns text to print plus an optional
// action for shell.js to carry out.

import { HOME, isDirectory, resolve } from './filesystem.js';

const HELP = `ls [path]     list a directory
cd [path]     change directory, and the page with it
cat <file>    print a file
pwd, date, whoami, git, vim, sudo, clear, exit

Tab completes paths, and the up arrow recalls commands.
Some commands work better than others.`;

const isFlag = arg => /^-./.test(arg);

function ls(args, { tree, cwd }) {
  const flags = args.filter(isFlag).join('');
  const paths = args.filter(a => !isFlag(a));
  const list = entry => {
    const names = [...entry].map(([name, child]) => (isDirectory(child) ? `${name}/` : name));
    if (flags.includes('a')) names.unshift('./', '../');
    const line = names.join('  ');
    return flags.includes('l') || flags.includes('1') || line.length > 90 ? names.join('\n') : line;
  };
  return {
    text: (paths.length ? paths : ['.']).map(p => {
      const { entry, error } = resolve(tree, cwd, p);
      if (error) return `ls: ${p}: ${error}`;
      if (!isDirectory(entry)) return p;
      return paths.length > 1 ? `${p}:\n${list(entry)}` : list(entry);
    }).join('\n'),
  };
}

function cd(args, { tree, cwd, previous }) {
  if (args.length > 1) return { text: 'cd: too many arguments' };
  const typed = args[0] ?? '~';
  if (typed === '-') return previous ? { action: 'go', path: previous } : { text: 'cd: OLDPWD not set' };
  const { path, entry, error } = resolve(tree, cwd, typed);
  if (error) return { text: `cd: ${typed}: ${error}` };
  return isDirectory(entry) ? { action: 'go', path } : { text: `cd: ${typed}: Not a directory` };
}

function cat(args, { tree, cwd }) {
  if (!args.length) return { text: 'meow' };
  return {
    text: args.map(p => {
      const { entry, error } = resolve(tree, cwd, p);
      if (error) return `cat: ${p}: ${error}`;
      return isDirectory(entry) ? `cat: ${p}: Is a directory` : entry;
    }).join('\n'),
  };
}

const COMMANDS = {
  help: () => ({ text: HELP }),
  ls, cd, cat,
  pwd: (_, { cwd }) => ({ text: [HOME, ...cwd].join('/') }),
  whoami: () => ({ text: 'student' }),
  date: (_, { now }) => ({ text: now.toString() }),
  clear: () => ({ action: 'clear' }),
  exit: () => ({ action: 'close' }),
  git: ([sub, ...rest]) => ({
    text: {
      blame: `It was ${rest.join(' ') || 'you'}. It is always ${rest.join(' ') || 'you'}.`,
      push: 'Everything up-to-date. Your assignment, however, is not.',
      status: 'On branch main\nnothing to commit, working tree suspiciously clean',
    }[sub] || 'Lab 1 covers this. Try: git blame, git push, git status',
  }),
  sudo: () => ({ text: 'student is not in the sudoers file. This incident will be reported to the TAs.' }),
  rm: args => (args.some(a => /^-\w*r/.test(a))
    ? { text: 'You asked for it.', action: 'wipe' }
    : { text: 'rm: a little more commitment, please' }),
  vim: () => ({ text: 'You are now in vim. Good luck getting out.', vim: true }),
};
COMMANDS.vi = COMMANDS.vim;

export function run(line, state) {
  const words = line.trim().split(/\s+/);
  if (state.vim) {
    if (/^:(q!?|wq!?|x|qa!?)$/.test(words[0])) return { text: 'You got out. Most people reboot.', vim: false };
    return { text: line.startsWith(':') ? `E492: Not an editor command: ${line.slice(1)}` : '-- INSERT --', vim: true };
  }
  const [name, ...args] = words;
  if (!name) return {};
  return Object.hasOwn(COMMANDS, name) ? COMMANDS[name](args, state) : { text: `${name}: command not found` };
}
