// Which lecture section the reader is in: 'A', 'B' or 'AB' for both. Kept in the browser.

const KEY = 'section';

export function getSection() {
  try {
    const saved = localStorage.getItem(KEY);
    return ['A', 'B'].includes(saved) ? saved : 'AB';
  } catch {
    return 'AB';
  }
}

export function setSection(value) {
  try { localStorage.setItem(KEY, value); } catch { /* private browsing */ }
}

export function sectionPicker(current) {
  const option = (value, label) => `<label>
    <input type="radio" name="section" value="${value}"${value === current ? ' checked' : ''}><span>${label}</span></label>`;
  return `<fieldset class="picker"><legend>Show</legend>
    ${option('AB', 'Both sections')}${option('A', 'Section A')}${option('B', 'Section B')}</fieldset>`;
}
