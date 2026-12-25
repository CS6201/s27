import { startMenu } from './menu.js';
import { startRouter } from './router.js';
import { startShell } from './shell.js';
import { showLoadStats } from './stats.js';
import { startTheme } from './theme.js';

const main = document.getElementById('main');

startTheme(document.getElementById('theme'));
startMenu(document.getElementById('menu'), document.getElementById('pages'));
startShell();
document.getElementById('skip').addEventListener('click', () => main.focus());
await startRouter();
showLoadStats(document.getElementById('load-stats'));
