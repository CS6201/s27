import { loadJSON } from '../data.js';
import { title } from '../html.js';
import { log } from '../log.js';
import { nextOn, today } from '../schedule.js';

export async function render() {
  const { info, labs } = await loadJSON('labs');
  const now = today();
  const next = nextOn(labs, l => l.date, now);
  return title('Labs', info) + log(labs.map(l => ({
    heading: l.topic,
    dots: [{ lane: 0, date: l.date }],
    note: l.note,
    links: [{ label: 'Slides', url: l.slides }, { label: 'Activity', url: l.activity }],
    next: l === next,
  })), { lanes: 1, now });
}
