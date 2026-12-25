// Reads the files in data/ and turns failures into messages a course TA can act on.

async function read(file, { optional = false } = {}) {
  let res;
  try {
    res = await fetch(`data/${file}`, { cache: 'no-cache' });
  } catch {
    throw new Error(`Could not load data/${file}. Check your connection and reload.`);
  }
  if (res.ok) return res.text();
  if (optional) return '';
  throw new Error(`Could not find data/${file}.`);
}

export const loadText = read;

export async function loadJSON(name) {
  const raw = await read(`${name}.json`);
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error(`data/${name}.json has a typo, often a missing or extra comma. ${e.message}`);
  }
}
