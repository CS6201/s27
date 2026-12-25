// The page menu on small screens. On wide screens the links are always in the header,
// and css/base.css hides the button.

export function startMenu(button, nav) {
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const toggle = open => {
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Close' : 'Menu';
    nav.classList.toggle('open', open);
  };
  button.addEventListener('click', () => toggle(!isOpen()));
  document.addEventListener('click', e => {
    if (isOpen() && !button.contains(e.target) && (!nav.contains(e.target) || e.target.closest('a'))) toggle(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape' || !isOpen()) return;
    toggle(false);
    button.focus();
  });
}
