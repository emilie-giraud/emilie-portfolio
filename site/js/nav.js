/* Phone menu: the "Menu" button shows the same nav links as a stacked panel under the bar. */
(() => {
  const button = document.querySelector('.nav__menu');
  const list = document.getElementById('nav-links');
  if (!button || !list) return;
  const isOpen = () => button.getAttribute('aria-expanded') === 'true';
  const set = open => {
    list.classList.toggle('is-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => set(!isOpen()));
  list.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
  document.addEventListener('click', e => { if (isOpen() && !e.target.closest('.nav')) set(false); });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && isOpen()) { set(false); button.focus(); }
  });
  matchMedia('(min-width: 861px)').addEventListener('change', e => { if (e.matches) set(false); });
})();
