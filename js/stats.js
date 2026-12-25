// A real measurement of this visit, from the browser's Performance API.

export function showLoadStats(target) {
  const files = performance.getEntriesByType('resource');
  const requests = files.length + 1;        // plus index.html itself
  const done = Math.max(...files.map(f => f.responseEnd), 0);
  if (done) target.textContent = `This page took ${requests} requests and ${Math.round(done)} ms to load.`;
}
