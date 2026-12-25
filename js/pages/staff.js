import { loadJSON } from '../data.js';
import { inline, split, title } from '../html.js';
import { people } from '../people.js';

export async function render() {
  const { note, instructors, tas, moreTas } = await loadJSON('staff');
  return title('Staff')
    + split('Instructors', people(instructors))
    + split('Teaching assistants', `${people(tas)}
      ${moreTas ? `<p class="more">${inline(moreTas)}</p>` : ''}<p class="info">${inline(note)}</p>`);
}
