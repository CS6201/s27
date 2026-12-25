// Resources are listed as a directory tree, one folder for each type.

import { loadJSON } from '../data.js';
import { link, slug, title } from '../html.js';

export async function render() {
  const { resources } = await loadJSON('resources');
  const folders = Map.groupBy
    ? Map.groupBy(resources, r => r.type)
    : resources.reduce((map, r) => map.set(r.type, [...(map.get(r.type) || []), r]), new Map());
  return `${title('Resources')}
    <div class="tree"><p>resources/</p><ul>${[...folders].map(([type, items]) => `
      <li><h2>${slug(type)}s/</h2>
        <ul>${items.map(r => `<li>${link(r.link, r.title)}</li>`).join('')}</ul></li>`).join('')}</ul></div>`;
}
