// The demo on the About page: a small poll that is built up one layer at a time, to
// show what each part of the course is for. If lecture numbers change, update `where`.

const LAYERS = [
  {
    name: 'HTML', does: 'puts the words and buttons on the page.', where: 'Lecture 6',
    code: '<button>Linux</button>',
    note: 'A real page, just a plain one. The buttons do nothing yet.',
  },
  {
    name: 'CSS', does: 'decides how it all looks.', where: 'Lectures 6 and 7',
    code: 'button { border: 2px solid green; }',
    note: 'Same page, better looking. The buttons still do nothing.',
  },
  {
    name: 'JavaScript', does: 'makes it respond to you.', where: 'Lectures 7 to 9',
    code: 'linux.onclick = () => votes.linux++;',
    note: 'Go on, vote. For now, only you can see the count.',
  },
  {
    name: 'Python and SQL', does: 'let everyone share it.', where: 'Lectures 2 to 5, 9 and 10',
    code: 'UPDATE votes SET linux = linux + 1;',
    note: 'Vote on either screen. In a real app, a server keeps one count for everyone.',
  },
];
const STYLED = 1, CLICKABLE = 2, SHARED = 3;
const CHOICES = ['Windows', 'Linux'];

const escape = s => s.replace(/</g, '&lt;');

const layer = (l, i) => `<li>
  <button type="button" data-step="${i}"><b>${l.name}</b> ${l.does}</button>
  <code>${escape(l.code)}</code><small>${l.where}</small></li>`;

const screen = (label, step) => `<div class="screen"><p class="whose">${label}</p>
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
  const votes = CHOICES.map(() => 0);
  const screens = root.querySelector('.screens');
  const next = root.querySelector('.next');
  let step = 0;

  function count() {
    const total = votes.reduce((a, b) => a + b, 0);
    screens.querySelectorAll('[data-choice]').forEach(button => {
      const mine = votes[button.dataset.choice];
      button.style.setProperty('--share', `${total ? (100 * mine) / total : 0}%`);
      button.querySelector('span').textContent = mine;
    });
  }

  function build(to) {
    step = to;
    const labels = step >= SHARED ? ['Your screen', "Friend's screen"] : ['Your screen'];
    screens.innerHTML = labels.map(label => screen(label, step)).join('');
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
    else if (step >= CLICKABLE) { votes[button.dataset.choice]++; count(); }
  });
  build(0);
}
