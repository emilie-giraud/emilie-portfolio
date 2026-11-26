/* Hero: two worlds, one seam (--x), a text sheet opposite the chosen world, subtle parallax.
   Spec: docs/HERO_SPEC.md. Labels and figure are positioned by CSS; this file only handles state. */
(() => {
  const wrap = document.querySelector('.hero-wrap');
  if (!wrap) return;
  const hero = wrap.querySelector('.hero');
  const story = wrap.querySelector('.story');
  const paper = story.querySelector('.story__paper');
  const fig = hero.querySelector('.world--wildlife .world__fig');
  const hello = hero.querySelector('.hero__hello');
  const btn = { gam: hero.querySelector('.choice--gaming'), eco: hero.querySelector('.choice--wildlife') };

  const mqPhone = matchMedia('(max-width: 700px)');
  const mqMouse = matchMedia('(hover: hover) and (pointer: fine)');
  const mqCalm = matchMedia('(prefers-reduced-motion: reduce)');

  const GROW = 60;          // chosen world grows to 60% (desktop and tablets)
  const SHEET_MAX = 460;    // sheet width cap, px
  const EDGE = 20;          // sheet distance from the hero edge, px
  const GAP = 14;           // minimum clearance around labels, px

  let side = 'none';
  let seam = 50;
  let lastPointer = 'mouse';

  /* ---------- seam ---------- */
  function setSeam() {
    if (side === 'none') seam = 50;
    else if (mqPhone.matches) seam = side === 'gam' ? 108 : -8;   // phone: full width, no sliver
    else seam = side === 'gam' ? GROW : 100 - GROW;
    hero.style.setProperty('--x', seam + '%');
  }

  /* ---------- text sheet geometry ---------- */
  // Where the sheet for side s would go, or null if it can't fit without touching
  // her, the label on that side, the tagline (unless overTag) or the hero edges.
  function sheetBox(s, overTag = false) {
    const W = hero.clientWidth, H = hero.clientHeight;
    const regW = W * (100 - GROW) / 100;
    const regL = s === 'gam' ? W - regW : 0;
    // keep clear of her body and upper arm (inner 80% of the figure, measured from her far side)
    const fx = fig.offsetLeft, fw = fig.offsetWidth;
    const clearL = s === 'gam' ? Math.max(regL, fx + fw * .8) : EDGE;
    const clearR = s === 'gam' ? W - EDGE : Math.min(regW - EDGE, fx + fw * .2);
    const width = Math.min(SHEET_MAX, (s === 'gam' ? W - EDGE - Math.max(clearL, regL + EDGE) : clearR - EDGE));
    if (width < 280) return null;
    const left = s === 'gam' ? W - EDGE - width : EDGE;

    // vertical band: from the top to just above the label that sits under the sheet ...
    const label = btn[s === 'gam' ? 'eco' : 'gam'];
    const hr = hero.getBoundingClientRect(), lr = label.getBoundingClientRect();
    const overlapsX = lr.right - hr.left > left - GAP && lr.left - hr.left < left + width + GAP;
    // ... and below the tagline when the sheet would reach under it
    const tr = hello.querySelector('.hero__hello-paper').getBoundingClientRect();
    const underTag = !overTag && tr.right - hr.left > left - GAP && tr.left - hr.left < left + width + GAP;
    const bandTop = underTag ? Math.max(16, tr.bottom - hr.top + GAP) : 16;
    const bandBottom = overlapsX ? lr.top - hr.top - GAP : H * .89 - 8;

    story.style.width = width + 'px';
    story.dataset.text = s;
    for (const compact of [false, true]) {
      story.classList.toggle('is-compact', compact);
      const h = story.offsetHeight;
      if (h <= bandBottom - bandTop) {
        const ideal = H / 2 - 150;   // as in the mock (top: 50%, margin-top: -150px)
        const top = Math.min(Math.max(ideal, bandTop), bandBottom - h);
        return { left, top, width, compact };
      }
    }
    return null;
  }

  // Decide once per size whether sheets fit at all; if not, text goes under the hero.
  // A sheet that only fits by reaching over the tagline is allowed: the tagline then fades
  // out while that side is chosen (smaller laptops, tablets held sideways; Thomas, 25 Nov).
  const fadeTag = { gam: false, eco: false };
  function chooseMode() {
    const keepText = story.dataset.text;
    let mode = 'below';
    fadeTag.gam = fadeTag.eco = false;
    if (!mqPhone.matches) {
      wrap.dataset.mode = 'sheet';
      mode = 'sheet';
      for (const s of ['gam', 'eco']) {
        if (sheetBox(s)) continue;
        if (sheetBox(s, true)) fadeTag[s] = true;
        else mode = 'below';
      }
      if (mode === 'below') fadeTag.gam = fadeTag.eco = false;
    }
    setTagFade();
    story.dataset.text = keepText;
    wrap.dataset.mode = mode;
    if (mode === 'below') {
      story.style.width = story.style.left = story.style.top = '';
      story.classList.remove('is-compact', 'is-on');
      story.dataset.text = side;
    } else {
      placeSheet();
      story.classList.toggle('is-on', side !== 'none');
    }
  }

  function placeSheet() {
    if (side === 'none' || wrap.dataset.mode !== 'sheet') return;
    const b = sheetBox(side, fadeTag[side]);
    if (!b) return;
    story.style.left = b.left + 'px';
    story.style.top = b.top + 'px';
  }

  function showSheet() {
    story.classList.remove('is-on');
    if (side === 'none') return;
    placeSheet();
    if (!mqCalm.matches) {
      story.style.transition = 'none';
      story.style.transform = `translateX(${side === 'gam' ? 60 : -60}px)`;
      void story.offsetWidth;
      story.style.transition = '';
      story.style.transform = '';
    }
    story.classList.add('is-on');
  }

  let swapTimer = 0;
  function swapBelowText(s) {
    clearTimeout(swapTimer);
    if (mqCalm.matches) { story.dataset.text = s; return; }
    paper.classList.add('is-out');
    swapTimer = setTimeout(() => { story.dataset.text = s; paper.classList.remove('is-out'); }, 200);
  }

  function setTagFade() {
    if (side !== 'none' && wrap.dataset.mode === 'sheet' && fadeTag[side]) wrap.dataset.tagOff = '';
    else delete wrap.dataset.tagOff;
  }

  /* ---------- state ---------- */
  // force: re-apply even when s is already the side (after a drag the seam has to settle back)
  function setSide(s, force = false) {
    if (s === side && !force) return;
    side = s;
    wrap.dataset.side = s;
    btn.gam.setAttribute('aria-pressed', String(s === 'gam'));
    btn.eco.setAttribute('aria-pressed', String(s === 'eco'));
    setSeam();
    setTagFade();
    if (wrap.dataset.mode === 'below') swapBelowText(s);
    else showSheet();   // in neutral the sheet fades out with its last text
  }

  /* ---------- desktop pointer ---------- */
  wrap.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    if (drag?.on || hoverHold(e)) return;   // a drag (or the moment just after one) owns the seam
    const r = hero.getBoundingClientRect();
    aim((e.clientX - r.left) / r.width * 2 - 1, (e.clientY - r.top) / r.height * 2 - 1);
    if (e.target.closest('.story, .choice') || e.clientY > r.bottom) return;
    const x = e.clientX - r.left, y = e.clientY - r.top, p = x / r.width * 100;
    // over Emilie herself (her body, not her outstretched arms) or her tagline: back to neutral
    const fx = fig.offsetLeft, fw = fig.offsetWidth, t = hello.getBoundingClientRect();
    const overHello = !('tagOff' in wrap.dataset) && e.clientX >= t.left && e.clientX <= t.right && e.clientY >= t.top && e.clientY <= t.bottom;
    if (overHello || (x > fx + fw * .3 && x < fx + fw * .7 && y > Math.min(fig.offsetTop, t.bottom - r.top))) { setSide('none'); return; }
    if (side === 'none') setSide(p < 50 ? 'gam' : 'eco');
    else if (side === 'gam' && p > seam + 2) setSide('eco');
    else if (side === 'eco' && p < seam - 2) setSide('gam');
  });
  wrap.addEventListener('pointerleave', e => {
    if (e.pointerType !== 'mouse') return;
    aim(0, 0);
    if (drag?.on || held) { held = null; return; }   // a drag that ends outside keeps the side it chose
    setSide('none');
  });

  /* ---------- seam drag (Sprint 6): swipe or drag sideways; on release it settles on a side or the middle ---------- */
  // A gesture becomes a drag after 10px sideways that beats the vertical movement; a touch that first moves
  // more than 14px vertically is left to the page (touch-action: pan-y). Drags may start on a label: then the
  // label's click is swallowed. The hint fades after the first swipe or tag tap.
  const hint = hero.querySelector('.hero__swipe');
  const DRAG_START = 10, SCROLL_FIRST = 14;
  let drag = null, swallowClick = false, held = null;
  const hideHint = () => hint && hint.classList.add('is-gone');
  // after a mouse drag, hover leaves the seam alone until the mouse has moved on 60px (or left the hero)
  const hoverHold = e => { if (!held) return false; if (Math.hypot(e.clientX - held.x, e.clientY - held.y) < 60) return true; held = null; return false; };
  hero.addEventListener('pointerdown', e => {
    if (e.button > 0 || e.target.closest('.story')) return;
    drag = { id: e.pointerId, type: e.pointerType, x: e.clientX, y: e.clientY, s0: Math.max(-8, Math.min(108, seam)), on: false, x1: seam };
  });
  hero.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (!drag.on) {
      if (Math.abs(dx) < DRAG_START || Math.abs(dx) < Math.abs(dy)) {
        if (Math.abs(dy) > SCROLL_FIRST && drag.type !== 'mouse') drag = null;   // a scroll, not a swipe
        return;
      }
      drag.on = true;
      hero.classList.add('is-drag');
      try { hero.setPointerCapture(drag.id); } catch (_) { /* the pointer may be gone already */ }
      hideHint();
    }
    drag.x1 = Math.max(-8, Math.min(108, drag.s0 + dx / hero.clientWidth * 120));
    hero.style.setProperty('--x', drag.x1 + '%');
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag;
    drag = null;
    if (!d.on) return;
    hero.classList.remove('is-drag');
    swallowClick = true;
    setTimeout(() => { swallowClick = false; }, 0);
    if (d.type === 'mouse') held = { x: e.clientX, y: e.clientY };
    setSide(d.x1 > 62 ? 'gam' : d.x1 < 38 ? 'eco' : 'none', true);
  };
  hero.addEventListener('pointerup', endDrag);
  hero.addEventListener('pointercancel', endDrag);
  hero.addEventListener('click', e => { if (swallowClick) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);

  /* ---------- labels: hover (mouse), tap and keyboard (toggle) ---------- */
  wrap.addEventListener('pointerdown', e => { lastPointer = e.pointerType; }, true);
  for (const s of ['gam', 'eco']) {
    btn[s].addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') setSide(s); });
    btn[s].addEventListener('click', e => {
      hideHint();
      const toggle = e.detail === 0 || lastPointer !== 'mouse';   // keyboard or touch
      setSide(toggle && side === s ? 'none' : s);
      lastPointer = 'mouse';
    });
  }
  wrap.addEventListener('keydown', e => { if (e.key === 'Escape') setSide('none'); });

  /* ---------- parallax (mouse only; off with reduced motion) ---------- */
  let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
  const clamp = v => Math.max(-1, Math.min(1, v));
  function tick() {
    cx += (tx - cx) * .08;
    cy += (ty - cy) * .08;
    wrap.style.setProperty('--mx', cx.toFixed(4));
    wrap.style.setProperty('--my', cy.toFixed(4));
    raf = Math.abs(tx - cx) > .001 || Math.abs(ty - cy) > .001 ? requestAnimationFrame(tick) : 0;
  }
  function aim(x, y) {
    if (mqCalm.matches || !mqMouse.matches) { x = 0; y = 0; }
    tx = clamp(x); ty = clamp(y);
    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* ---------- size changes ---------- */
  const relayout = () => { setSeam(); chooseMode(); };
  new ResizeObserver(relayout).observe(hero);
  mqPhone.addEventListener('change', relayout);
  if (document.fonts) document.fonts.ready.then(relayout);
  wrap.dataset.side = 'none';
  relayout();

  // read by tools/s6.mjs (check 11): set a side as a tap would, read the current one
  window.__hero = { set: s => setSide(s, true), get: () => side };
})();
