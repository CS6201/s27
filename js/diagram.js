// The sequence diagram on the About page. Each message names the code that is sent
// and the part of the course that covers it. If lecture or lab numbers change,
// update `where` and `href`.

const ACTORS = ['Shell', 'Browser', 'Flask app', 'Database'];

const MESSAGES = [
  { from: 0, to: 2, code: 'flask run', where: 'Shell scripting, lecture 1', href: '#lectures' },
  { from: 1, to: 2, code: 'GET /lectures', where: 'Web APIs, lab 9', href: '#labs' },
  { from: 2, to: 3, code: 'SELECT * FROM lectures', where: 'SQL, lectures 9 and 10', href: '#lectures' },
  { from: 3, to: 2, code: '14 rows', where: 'Python, lectures 2 to 5', href: '#lectures', reply: true },
  { from: 2, to: 1, code: '200 OK', where: 'Web APIs, lab 9', href: '#labs', reply: true },
  { from: 1, to: 1, code: 'showLectures(rows)', where: 'JavaScript, lectures 7 to 9', href: '#lectures' },
];

const TOP = 34;

function layout(width) {
  const wide = width >= 760;
  const notes = wide ? 250 : 0;                 // room for the course notes on the right
  const first = wide ? 50 : 30;
  const last = width - notes - (wide ? 60 : 38);
  return {
    width, wide, notes,
    step: wide ? 62 : 74,
    x: i => first + (last - first) * i / (ACTORS.length - 1),
  };
}

function message(m, i, { width, wide, notes, step, x }) {
  const y = TOP + step * (i + 1) - 14;
  const a = x(m.from), b = x(m.to);
  const self = m.from === m.to;
  const dir = b >= a ? 1 : -1;
  const wire = self ? `M${a} ${y - 10}h26v20h-20` : `M${a} ${y}H${b - dir * 7}`;
  const tip = self ? `M${a + 1} ${y + 10}l9 -4.5v9z` : `M${b - dir} ${y}l${-dir * 9} -4.5v9z`;
  const labelX = self ? a + 36 : (a + b) / 2;
  const anchor = self ? 'start' : 'middle';
  const whereY = wide ? y + 4 : self ? y + 22 : y + 19;
  // The wire is uncovered from the sender's side, so it appears to travel.
  const hide = dir > 0 ? 'inset(-20px 100% -20px 0)' : 'inset(-20px 0 -20px 100%)';

  return `<a href="${m.href}" class="msg${m.reply ? ' reply' : ''}" style="--i:${i};--hide:${hide}">
    <rect class="hit" x="0" y="${y - step / 2 - 4}" width="${width}" height="${step - 4}"/>
    <g class="arrow"><path class="wire" d="${wire}"/><path class="tip" d="${tip}"/></g>
    <text class="code" x="${labelX}" y="${self ? y + 4 : y - 10}" text-anchor="${anchor}">${m.code}</text>
    <text class="where" x="${wide ? width - notes + 24 : labelX}" y="${whereY}"
      text-anchor="${wide ? 'start' : anchor}">${m.where}</text></a>`;
}

function draw(box, animate) {
  const width = box.clientWidth;
  if (!width) return;
  const plan = layout(width);
  const height = TOP + plan.step * MESSAGES.length + 34;
  const lifelines = ACTORS.map((name, i) => `
    <line class="life" x1="${plan.x(i)}" x2="${plan.x(i)}" y1="${TOP}" y2="${height - 6}"/>
    <text class="actor" x="${plan.x(i)}" y="18" text-anchor="middle">${name}</text>`).join('');
  box.classList.toggle('play', animate);
  box.innerHTML = `<svg width="${width}" height="${height}" role="group"
    aria-label="Sequence diagram of one page load, from the shell to the database and back to the browser">
    ${lifelines}${MESSAGES.map((m, i) => message(m, i, plan)).join('')}</svg>`;
}

// Draws the diagram and keeps it fitted to its box until the box leaves the page.
export function mountDiagram(box, replay) {
  draw(box, true);
  let width = box.clientWidth;
  const observer = new ResizeObserver(() => {
    if (!box.isConnected) { observer.disconnect(); return; }
    if (box.clientWidth === width) return;
    width = box.clientWidth;
    draw(box, false);
  });
  observer.observe(box);
  replay.addEventListener('click', () => draw(box, true));
}
