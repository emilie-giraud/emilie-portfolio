/* The case pages (Sprint 7, docs/SPRINT_7_SPEC.md S7.4–S7.6). Everything here is an extra: without this file the pages read the same,
   the carousel still scrolls, "Case details" still opens (native <details>), and only the trail line and its turtle are missing.
   - Rollout trail (Sea turtle page): turtle tracks through the nodes; the paper turtle walks them on the reading line (56% of the window)
     and faces its direction; nodes go leaf-green once passed. Reduced motion: it jumps to its place, no easing or paddling.
   - Carousel: arrows + dots; hidden when every slide fits.
   - Quick quiz (Back to the Sea): a wrong pick turns peach, the right pick turns green and the others fade.
   - Case details (games page): a URL hash naming a case (#destiny) opens its details on load. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* ---------- rollout trail ---------- */
  $$('.roll').forEach(tr => {
    const svg = tr.querySelector('.roll__path'), base = svg.querySelector('.roll__base'), done = svg.querySelector('.roll__done');
    const turtle = tr.querySelector('.roll__turtle'), nodes = $$('.roll__node', tr);
    let total = 0, ys = [], cur = null, goal = 0, raf = 0;
    const at = y => { let lo = 0, hi = total; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; base.getPointAtLength(m).y < y ? lo = m : hi = m; } return hi; };
    function build() {
      if (!tr.offsetParent || !nodes.length) return;
      const T = tr.getBoundingClientRect();
      const P = nodes.map(n => { const r = n.getBoundingClientRect(); return { x: r.left - T.left + r.width / 2, y: r.top - T.top + r.height / 2 }; });
      svg.setAttribute('width', T.width); svg.setAttribute('height', T.height); svg.setAttribute('viewBox', `0 0 ${T.width} ${T.height}`);
      const d = P.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
      base.setAttribute('d', d); done.setAttribute('d', d);
      total = base.getTotalLength(); ys = P.map(p => p.y);
      tr.classList.add('is-ready'); cur = null; aim();
    }
    function draw(len) {
      const p = base.getPointAtLength(len), q = base.getPointAtLength(Math.min(total, len + 2)), w = turtle.offsetWidth, h = turtle.offsetHeight;
      done.style.strokeDasharray = `${len.toFixed(1)} ${(total + 10).toFixed(1)}`;
      const ang = q.y === p.y && q.x === p.x ? 180 : Math.atan2(q.y - p.y, q.x - p.x) * 180 / Math.PI + 90;
      turtle.style.transform = `translate(${(p.x - w / 2).toFixed(1)}px,${(p.y - h / 2).toFixed(1)}px) rotate(${ang.toFixed(1)}deg)`;
      nodes.forEach((n, i) => n.classList.toggle('is-seen', p.y >= ys[i] - 2));
    }
    function tick() {
      cur += (goal - cur) * .16;
      if (Math.abs(goal - cur) < .5) cur = goal;
      draw(cur);
      turtle.classList.toggle('is-paddling', cur !== goal);
      raf = cur === goal ? 0 : requestAnimationFrame(tick);
    }
    function aim() {
      if (!total || !tr.offsetParent) return;
      const line = innerHeight * .56 - tr.getBoundingClientRect().top;
      goal = line <= ys[0] ? 0 : at(Math.min(line, ys[ys.length - 1]));
      if (cur === null || still.matches) { cur = goal; draw(cur); turtle.classList.remove('is-paddling'); }
      else if (!raf) raf = requestAnimationFrame(tick);
    }
    addEventListener('scroll', aim, { passive: true });
    new ResizeObserver(build).observe(tr);
    if (document.fonts) document.fonts.ready.then(build);
    addEventListener('load', build);
  });

  /* ---------- carousel ---------- */
  $$('.car').forEach(c => {
    const row = c.querySelector('.car__row'), items = [...row.children], dots = $$('.car__dots button', c);
    const prev = c.querySelector('.car__prev'), next = c.querySelector('.car__next');
    const behavior = () => (still.matches ? 'auto' : 'smooth');
    const step = d => { const w = items[0].getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 0); row.scrollBy({ left: d * w, behavior: behavior() }); };
    prev.addEventListener('click', () => step(-1));
    next.addEventListener('click', () => step(1));
    dots.forEach((b, i) => b.addEventListener('click', () => row.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: behavior() })));
    function update() {
      const L = row.getBoundingClientRect().left;
      let k = 0, best = Infinity;
      items.forEach((it, i) => { const d = Math.abs(it.getBoundingClientRect().left - L); if (d < best) { best = d; k = i; } });
      dots.forEach((b, i) => b.setAttribute('aria-current', String(i === k)));
      prev.disabled = row.scrollLeft < 4;
      next.disabled = row.scrollLeft > row.scrollWidth - row.clientWidth - 4;
      c.classList.toggle('is-fit', row.scrollWidth <= row.clientWidth + 4);
    }
    row.addEventListener('scroll', update, { passive: true });
    new ResizeObserver(update).observe(row);
    update();
  });

  /* ---------- quick quiz ---------- */
  $$('.quiz').forEach(z => {
    const out = z.querySelector('.quiz__result'), choices = $$('.quiz__choices button', z);
    choices.forEach(b => b.addEventListener('click', () => {
      const ok = b.hasAttribute('data-correct');
      choices.forEach(x => { x.setAttribute('aria-pressed', String(x === b)); x.classList.toggle('is-wrong', x === b && !ok); });
      if (ok) { choices.forEach(x => x.classList.add('is-done')); b.classList.add('is-right'); }
      out.textContent = ok ? `${out.dataset.success} ${out.dataset.answer}` : out.dataset.retry;
    }));
  });

  /* ---------- open the case a URL hash names ---------- */
  function openFromHash() {
    const id = decodeURIComponent(location.hash.slice(1));
    const el = id && document.getElementById(id);
    const d = el && el.matches('.games-case') && el.querySelector('details');
    if (d) { d.open = true; el.scrollIntoView({ block: 'start' }); }
  }
  addEventListener('hashchange', openFromHash);
  openFromHash();
})();
