/* Nav v8 (docs/SPRINT_5_SPEC.md S5.2–S5.6, S5.11).
   - Panels: Let's connect (sheet), Selected work (panel, desktop) and the menu sheet (≤1060px). One open at a time;
     closed by the same button, Esc (focus back on the button), a click outside, or following a link inside.
   - Let's connect is a link to its sheet in the HTML (the no-JS fallback, CSS :target); here it becomes the sheet's button.
   - Copy: the email goes to the clipboard ("Copied"); if that's refused, the address is selected instead ("Selected").
   - Language group: links to this page in each language (Sprint 8); the forest pill sits under the current one.
   - Current section: the link whose section top is above 35% of the window gets aria-current. On a case page (Sprint 7) there are
     no sections: 'Selected work' is marked current in the HTML, and the work card and menu row of this page get aria-current=page.
   - The logo on the homepage scrolls back to the top (smooth); place links glide to their section (CSS scroll-behavior).
   - Partially sticky bar: hides while scrolling down, back on any scroll up, near the top, on focus; stays while a panel is open.
   Layout and motion are CSS; without this file the bar shows the links and the page reads the same. */
(() => {
  const nav = document.getElementById('nav');
  if (!nav) return;
  const EMAIL = 'emilie.giraud.ww@gmail.com';

  // the connect link → a real button for its sheet
  const link = nav.querySelector('a.nav__cta');
  if (link) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = link.className;
    b.dataset.panel = 'connect';
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', 'nav-connect');
    b.append(...link.childNodes);
    link.replaceWith(b);
    if (location.hash === '#nav-connect') history.replaceState(null, '', location.pathname + location.search);
  }

  /* ---------- panels ---------- */
  const buttons = [...nav.querySelectorAll('button[data-panel]')];
  const sheet = name => document.getElementById('nav-' + name);
  const openButton = () => buttons.find(b => b.getAttribute('aria-expanded') === 'true');
  function close() {
    buttons.forEach(b => b.setAttribute('aria-expanded', 'false'));
    nav.querySelectorAll('.nav__sheet.is-open').forEach(s => s.classList.remove('is-open'));
  }
  function open(b) {
    close();
    b.setAttribute('aria-expanded', 'true');
    sheet(b.dataset.panel).classList.add('is-open');
    nav.classList.remove('is-hidden');
  }
  buttons.forEach(b => b.addEventListener('click', () => (b.getAttribute('aria-expanded') === 'true' ? close() : open(b))));
  document.addEventListener('click', e => {
    if (!openButton()) return;
    if (e.target.closest('button[data-panel]')) return;
    const inSheet = e.target.closest('.nav__sheet');
    if (!inSheet || e.target.closest('.nav__sheet a')) close();
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const b = openButton();
    if (!b) return;
    close();
    b.focus();
  });
  // the menu sheet and the work panel never show on the other side of the breakpoint
  matchMedia('(max-width: 1060px)').addEventListener('change', close);

  /* ---------- the logo: on the page it points to (the homepage), it glides back to the top instead of reloading ---------- */
  const logo = nav.querySelector('.nav__logo');
  if (logo) logo.addEventListener('click', e => {
    const to = new URL(logo.href);
    if (to.pathname.replace(/index.html$/, '') !== location.pathname.replace(/index.html$/, '')) return;
    e.preventDefault();
    close();
    if (location.hash) history.replaceState(null, '', location.pathname + location.search);
    scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  /* ---------- copy the email ---------- */
  const copy = nav.querySelector('.nav__copy');
  const said = nav.querySelector('.nav__copied');
  const address = nav.querySelector('.nav__email-address');
  let timer = 0;
  if (copy) copy.addEventListener('click', async () => {
    let ok = true;
    try { await navigator.clipboard.writeText(EMAIL); }
    catch (_) {
      ok = false;
      const r = document.createRange();
      r.selectNodeContents(address);
      const sel = getSelection();
      sel.removeAllRanges();
      sel.addRange(r);
    }
    copy.classList.toggle('is-done', ok);
    said.textContent = ok ? said.dataset.copied : said.dataset.selected;   // the words are in the HTML (translated pages)
    said.classList.add('is-on');
    clearTimeout(timer);
    timer = setTimeout(() => { copy.classList.remove('is-done'); said.classList.remove('is-on'); said.textContent = ''; }, 1600);
  });

  /* ---------- languages: the pill sits under the current language's link ---------- */
  const groups = [...nav.querySelectorAll('.nav__langs')];
  function slide() {
    groups.forEach(g => {
      const b = g.querySelector('[aria-current="true"]'), pill = g.querySelector('.nav__langs-pill');
      if (!b || !pill || !b.offsetWidth) return;
      pill.style.width = b.offsetWidth + 'px';
      pill.style.transform = 'translateX(' + b.offsetLeft + 'px)';
    });
  }
  // the menu group is only measurable once displayed
  new ResizeObserver(slide).observe(nav);
  groups.forEach(g => new ResizeObserver(slide).observe(g));
  if (document.fonts) document.fonts.ready.then(slide);

  /* ---------- current section ---------- */
  const ids = ['about', 'what-i-do', 'experience', 'wildlife', 'work'];   // work: Sprint 6, bolds "Selected work ▾" (it still only opens its panel)
  const sections = ids.map(id => document.getElementById(id)).filter(Boolean);
  const marked = [...nav.querySelectorAll('[data-section]')];
  let current = '';
  const here = location.pathname.replace(/index.html$/, '');
  nav.querySelectorAll('a.nav__work, a.nav__row').forEach(a => { if (new URL(a.href).pathname.replace(/index.html$/, '') === here) a.setAttribute('aria-current', 'page'); });
  function spy() {
    if (!sections.length) return;   // a case page: the current section is set in the HTML
    const line = innerHeight * 0.35;
    let id = sections[0].id;
    sections.forEach(s => { if (s.getBoundingClientRect().top < line) id = s.id; });
    if (id === current) return;
    current = id;
    marked.forEach(a => (a.dataset.section === id ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }

  /* ---------- partially sticky bar ---------- */
  let last = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY, d = y - last;
    if (!openButton()) {
      if (d > 6 && y > 120) nav.classList.add('is-hidden');
      else if (d < -6 || y < 120) nav.classList.remove('is-hidden');
    }
    if (Math.abs(d) > 6) last = y;
    spy();
  }, { passive: true });
  nav.addEventListener('focusin', () => nav.classList.remove('is-hidden'));
  spy();
  slide();
})();
