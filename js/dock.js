// Keeps a bottom panel above the on-screen keyboard. The keyboard covers the page without
// resizing it, so CSS alone cannot see it. visualViewport reports the part of the page that
// is still visible. This publishes --lift, how far to move the panel up, and --visible, the
// height that is left, and base.css does the rest.

export function dock(panel, input) {
  const view = window.visualViewport;
  if (!view) return;
  let lift = 0;

  function place() {
    const typing = document.activeElement === input && view.scale < 1.01;   // not when zoomed in
    if (!typing) {
      lift = 0;
      panel.style.removeProperty('--lift');
      panel.style.removeProperty('--visible');
      return;
    }
    panel.style.setProperty('--visible', `${view.height}px`);
    // Measured, because browsers disagree about what "the bottom of the window" means here.
    const bottom = panel.getBoundingClientRect().bottom + lift;
    lift = Math.max(0, bottom - (view.offsetTop + view.height));
    panel.style.setProperty('--lift', `${lift}px`);
  }

  view.addEventListener('resize', place);
  view.addEventListener('scroll', place);
  window.addEventListener('scroll', place, { passive: true });
  input.addEventListener('focus', place);
  input.addEventListener('blur', place);
}
