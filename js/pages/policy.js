import { loadText } from '../data.js';
import { esc, md, slug, title } from '../html.js';

const PAGE = '#course-policy';

export async function render() {
  const headings = [];
  const body = md(await loadText('policy.md')).replace(/<h3>(.*?)<\/h3>/g, (_, text) => {
    const id = slug(text);
    headings.push({ id, text });
    return `<h2 id="${id}">${text}</h2>`;
  }).replace(/<(\/?)h4>/g, '<$1h3>');
  return `${title('Course policy')}
    <div class="policy">
      <nav aria-label="On this page"><ul>${headings.map(h =>
        `<li><a href="${PAGE}/${esc(h.id)}">${h.text}</a></li>`).join('')}</ul></nav>
      <div class="prose">${body}</div>
    </div>`;
}

export function mount(main, id) {
  const target = id && document.getElementById(id);
  if (target) target.scrollIntoView();
}
