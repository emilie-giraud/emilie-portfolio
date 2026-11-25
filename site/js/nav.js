/* Phone menu: the "Menu" button shows the nav links and the language switcher as a stacked panel under the bar. */
(() => {
  const button = document.querySelector('.nav__menu');
  const panel = document.getElementById('nav-panel');
  if (!button || !panel) return;
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const set = open => {
    panel.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', e => {
    set(!isOpen());
    // opened from the keyboard: the panel's links come before the button in the page order,
    // so take focus to them (not on tap/click, where a focus ring would just be noise)
    if (isOpen() && e.detail === 0) panel.querySelector('a').focus();
  });
  panel.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (isOpen() && !e.target.closest('.nav')) set(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) { set(false); button.focus(); }
  });
  matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
