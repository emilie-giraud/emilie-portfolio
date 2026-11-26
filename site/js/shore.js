/* The shore (Sprint 6): a paper loggerhead tied to the scroll. Scrolling down walks it from the dune into the sea, leaving tracks;
   scrolling back up walks it back up the sand. Spec: docs/SPRINT_6_SPEC.md, S6.4. Markup: site/partials/shore.html. */
(() => {
  const beach = document.querySelector('.shore__beach');
  if (!beach) return;
  const copy = beach.querySelector('.shore__copy');
  const turtle = beach.querySelector('.shore__turtle');
  const svg = beach.querySelector('.shore__tracks');
  const tracks = [beach.querySelector('.shore__trk'), beach.querySelector('.shore__trk2')];
  const probe = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  probe.setAttribute('fill', 'none');
  svg.appendChild(probe);

  const mqOne = matchMedia('(max-width: 860px)');   // one column, as in the CSS
  const mqCalm = matchMedia('(prefers-reduced-motion: reduce)');
  const EASE = .12;   // share of the remaining distance per frame
  let len = 0, goal = 0, now = 0, raf = 0, start = { x: 0, y: 0 }, end = { x: 0, y: 0 };

  /* the path: desktop from (10% W, 8% H) curving into the sea at (30% W, H + 60);
     ≤860px a gentle S from 72px under the copy (22% W) to (62% W, H + 60) */
  function geometry() {
    const W = beach.clientWidth, H = beach.clientHeight;
    if (mqOne.matches) {
      const copyBottom = copy.offsetTop + copy.offsetHeight - parseFloat(getComputedStyle(copy).paddingBottom);
      start = { x: W * .22, y: copyBottom + 72 }; end = { x: W * .62, y: H + 60 };
      const dy = end.y - start.y;
      probe.setAttribute('d', `M${start.x} ${start.y}C${start.x + W * .05} ${start.y + dy * .45},${end.x - W * .05} ${start.y + dy * .55},${end.x} ${end.y}`);
    } else {
      start = { x: W * .1, y: H * .08 }; end = { x: W * .3, y: H + 60 };
      probe.setAttribute('d', `M${start.x} ${start.y}C${start.x + W * .18} ${start.y + H * .3},${end.x - W * .16} ${end.y - H * .5},${end.x} ${end.y}`);
    }
    len = probe.getTotalLength();
  }

  /* direction of travel at l (the last 2px at the very end, so the turtle keeps facing the sea there) */
  function tangent(l) {
    const a = Math.max(0, Math.min(l, len - 2)), p = probe.getPointAtLength(a), q = probe.getPointAtLength(a + 2);
    const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
    return { x: (q.x - p.x) / d, y: (q.y - p.y) / d };
  }

  let rot = 0;
  function place(l) {
    const p = probe.getPointAtLength(l), t = tangent(l), w = turtle.offsetWidth;
    rot = Math.atan2(t.y, t.x) * 180 / Math.PI + 90;   // the drawing's head points up, so +90°
    turtle.style.transform = `translate(${(p.x - w / 2).toFixed(1)}px, ${(p.y - w * .6).toFixed(1)}px) rotate(${rot.toFixed(1)}deg)`;
    let d = '';
    for (let s = 0; s <= l; s += 8) { const r = probe.getPointAtLength(s); d += (s ? 'L' : 'M') + r.x.toFixed(1) + ' ' + r.y.toFixed(1); }
    if (l > 0) { const r = probe.getPointAtLength(l); d += 'L' + r.x.toFixed(1) + ' ' + r.y.toFixed(1); }
    for (const t of tracks) t.setAttribute('d', d);
  }

  /* progress: 0 until the start point reaches 85% of the screen height, 1 at the very bottom of the page,
     so the whole crawl happens while the sand is on screen */
  function target() {
    const a = beach.getBoundingClientRect().top + start.y, line = innerHeight * .85;
    const rem = Math.max(0, document.documentElement.scrollHeight - innerHeight - scrollY), num = line - a;
    const p = num <= 0 ? 0 : num / (num + rem);
    return len * Math.max(0, Math.min(1, p));
  }

  function tick() {
    now += (goal - now) * EASE;
    if (Math.abs(goal - now) < .4) now = goal;
    place(now);
    turtle.classList.toggle('is-paddling', now !== goal);
    raf = now === goal ? 0 : requestAnimationFrame(tick);
  }
  function aim() {
    if (!len) return;
    goal = target();
    if (mqCalm.matches) { now = goal; place(now); turtle.classList.remove('is-paddling'); return; }
    if (!raf) raf = requestAnimationFrame(tick);
  }
  function relayout() {
    geometry();
    now = goal = target();
    place(now);
  }

  addEventListener('scroll', aim, { passive: true });
  new ResizeObserver(relayout).observe(beach);
  new ResizeObserver(aim).observe(document.body);   // lazy pictures above change the page height without a scroll
  mqOne.addEventListener('change', relayout);
  if (document.fonts) document.fonts.ready.then(relayout);
  relayout();

  // read by tools/s6.mjs (checks 9 and 10)
  window.__shore = { state: () => ({ now, goal, len, start, end, rot, pos: (({ x, y }) => ({ x, y }))(probe.getPointAtLength(now)), tan: tangent(now) }) };
})();
