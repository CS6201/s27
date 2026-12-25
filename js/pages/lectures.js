import { loadJSON } from '../data.js';
import { title } from '../html.js';
import { log } from '../log.js';
import { meetings, nextOn, today } from '../schedule.js';
import { getSection, sectionPicker, setSection } from '../section.js';

let data;

function graph(section) {
  const now = today();
  const lanes = section.length;
  const lastDay = l => meetings(l, section).at(-1).date;
  const next = nextOn(data.lectures, lastDay, now);
  return log(data.lectures.map(l => {
    const dates = meetings(l, section);
    const joint = lanes === 2 && dates.length === 1;
    return {
      heading: l.topic,
      joint,
      dots: dates.map(d => ({
        lane: lanes === 2 && !joint && d.section === 'B' ? 1 : 0,
        date: d.date,
        label: lanes === 1 ? '' : joint ? 'A and B' : d.section,
      })),
      note: l.note,
      links: l.material,
      next: l === next,
    };
  }), { lanes, now, start: data.lectures[0].number });
}

export async function render() {
  data = await loadJSON('lectures');
  const section = getSection();
  return `${title('Lectures', data.info)}${sectionPicker(section)}<div id="graph">${graph(section)}</div>`;
}

export function mount(main) {
  main.querySelector('.picker').addEventListener('change', e => {
    setSection(e.target.value);
    main.querySelector('#graph').innerHTML = graph(e.target.value);
  });
}
