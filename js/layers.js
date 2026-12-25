// The demo on the About page: a small poll that is built up one layer at a time, to
// show what each part of the course is for. If lecture numbers change, update `where`.

const LAYERS = [
  {
    name: 'HTML', does: 'has the question and the two buttons.', where: 'Lecture 6',
    code: '<button>Linux</button>',
    note: "The font and the buttons are your browser's defaults, so they look slightly different in Chrome and Firefox.",
  },
  {
    name: 'CSS', does: 'is why it stops looking like a website from 1995.', where: 'Lectures 6 and 7',
    code: 'button { border: 2px solid green; }',
    note: "We only added a stylesheet here, so the buttons still don't do anything when you click them.",
  },
  {
    name: 'JavaScript', does: 'runs when you click a button. It changes the count on your screen without reloading the page.', where: 'Lectures 7 to 9',
    code: "linux.onclick = () => vote = 'Linux';",
    note: "You get one vote, but you can change it. If you reload the page it's gone, because it was only saved in this tab.",
  },
  {
    name: 'Python and SQL', does: 'run on the server, where Flask saves each vote to a database.', where: 'Lectures 2 to 5, 9 and 10',
    code: "INSERT INTO votes VALUES ('Linux');",
    note: "Your friend can vote now too. We are faking the server part, since this site doesn't have one.",
  },
];
const STYLED = 1, CLICKABLE = 2, SHARED = 3;
const CHOICES = ['Windows', 'Linux'];

const escape = s => s.replace(/</g, '&lt;');

const layer = (l, i) => `<li>
  <button type="button" data-step="${i}"><b>${l.name}</b> ${l.does}</button>
  <code>${escape(l.code)}</code><small>${l.where}</small></li>`;

const screen = (label, voter, step) => `<div class="screen" data-voter="${voter}"><p class="whose">${label}</p>
  <div class="poll ${step >= STYLED ? 'styled' : 'bare'}">
    <h3>Windows or Linux?</h3>
    <p>Pick a side.</p>
    ${CHOICES.map((c, i) => `<button type="button" data-choice="${i}">${c}${
      step >= CLICKABLE ? ' <span></span>' : ''}</button>`).join(' ')}
  </div></div>`;

export const layersDemo = () => `<section class="layers">
  <h2>Build a web page, one layer at a time</h2>
  <ol>${LAYERS.map(layer).join('')}</ol>
  <div class="stage">
    <div class="screens"></div>
    <p class="note" role="status"></p>
    <button type="button" class="next"></button>
  </div></section>`;

export function mountLayers(root) {
  let votes = [];                           // the choice made on each screen, one per person
  const screens = root.querySelector('.screens');
  const next = root.querySelector('.next');
  let step = 0;

  function count() {
    const shown = [...screens.children];
    const cast = shown.map((_, voter) => votes[voter]).filter(Boolean);
    shown.forEach((el, voter) => el.querySelectorAll('[data-choice]').forEach(button => {
      const { choice } = button.dataset;
      const tally = cast.filter(v => v === choice).length;
      button.style.setProperty('--share', `${cast.length ? (100 * tally) / cast.length : 0}%`);
      button.setAttribute('aria-pressed', votes[voter] === choice);
      button.querySelector('span').textContent = tally;
    }));
  }

  function build(to) {
    step = to;
    if (step < CLICKABLE) votes = [];
    const labels = step >= SHARED ? ['Your screen', "Friend's screen"] : ['Your screen'];
    screens.innerHTML = labels.map((label, voter) => screen(label, voter, step)).join('');
    root.querySelector('.note').textContent = LAYERS[step].note;
    next.textContent = step < LAYERS.length - 1 ? `Add ${LAYERS[step + 1].name}` : 'Start again';
    root.querySelectorAll('[data-step]').forEach((button, i) => {
      button.parentElement.classList.toggle('added', i <= step);
      if (i === step) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    if (step >= CLICKABLE) count();
  }

  root.addEventListener('click', e => {
    const button = e.target.closest('button');
    if (!button) return;
    if (button === next) build((step + 1) % LAYERS.length);
    else if (button.dataset.step) build(Number(button.dataset.step));
    else if (step >= CLICKABLE) {
      votes[button.closest('.screen').dataset.voter] = button.dataset.choice;
      count();
    }
  });
  build(0);
}
