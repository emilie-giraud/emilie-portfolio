/* Experience: the Trail (docs/SPRINT_4_SPEC.md S4.6; ending from docs/SPRINT_5_SPEC.md S5.8).
   One line from the title's full stop, through every stop, and on down under the Wildlife picture (the hand-off),
   and a bear that walks it as you scroll and disappears behind that picture.
   Desktop (>860px): the line runs down through the middle of each stop block and crosses sideways in the gaps between legs;
   each stop gets a dashed ring that turns solid orange once the bear has passed.
   Phone (≤860px): the line runs down a rail on the left (16px into the column).
   End point: 110px below the kraft sheet's bottom, i.e. under the Wildlife picture (#wildlife sits above #experience),
   at the column's centre (desktop) or on the rail (phone). The last turn runs midway between the last leg and the sheet's bottom.
   The bear sits on the reading line (56% of the viewport), meets it at every stop and slows a little there.
   Layout is CSS only: without this script the section reads the same, just without the line, rings, bear and paws. */
(function () {
  'use strict';
  var box = document.querySelector('.experience__wrap');
  var start = box && box.querySelector('#trail-start');
  var sheet = box && box.closest('.experience__sheet');
  if (!start || !sheet || !('ResizeObserver' in window)) return;
  var END_DROP = 110;    // how far below the kraft sheet the line ends (under the Wildlife picture)
  var RAIL = 16;         // phone: the rail's x inside the column (Sprint 4's end dot centre)

  var NS = 'http://www.w3.org/2000/svg';
  var R = 40;            // corner radius (max)
  var EASE_W = 120;      // half-width of the slow-down around each stop, in px of scroll
  var EASE_D = 50;       // how far the bear lags at most as it reaches a stop
  var head = box.querySelector('.experience__head');
  var legs = [].slice.call(box.querySelectorAll('.experience__leg'));
  var stops = legs.map(function (l) { return l.querySelector('.experience__stop'); });
  var still = matchMedia('(prefers-reduced-motion: reduce)');

  // the line (behind everything) and the bear, created here so there is nothing to hide without JS
  var svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'experience__line');
  svg.setAttribute('aria-hidden', 'true');
  var base = document.createElementNS(NS, 'path');
  base.setAttribute('class', 'experience__line-base');
  var done = document.createElementNS(NS, 'path');
  done.setAttribute('class', 'experience__line-done');
  svg.appendChild(base);
  svg.appendChild(done);
  box.insertBefore(svg, box.firstChild);
  var bear = document.createElement('div');
  bear.className = 'experience__bear';
  bear.setAttribute('aria-hidden', 'true');
  // the nav's sticker gives the right path on every page (the translated pages sit one folder down)
  var sticker = document.querySelector('.nav__sticker');
  bear.innerHTML = '<img src="' + (sticker ? sticker.getAttribute('src') : 'assets/brand/sticker-bear.webp') + '" width="240" height="238" alt="">';
  box.appendChild(bear);

  var rings = [], total = 0, s0 = 0, y1 = 0, ys = [], K = [], cur = null, goal = 0, raf = 0, wide = true;

  // orthogonal path through the vertices, each interior corner rounded (radius ≤ R and ≤ half of each segment)
  function rounded(v) {
    v = v.filter(function (p, i) { return !i || Math.hypot(p.x - v[i - 1].x, p.y - v[i - 1].y) > 0.5; });
    var d = 'M' + v[0].x.toFixed(1) + ' ' + v[0].y.toFixed(1);
    for (var i = 1; i < v.length - 1; i++) {
      var a = v[i - 1], b = v[i], c = v[i + 1];
      var l1 = Math.hypot(b.x - a.x, b.y - a.y), l2 = Math.hypot(c.x - b.x, c.y - b.y), r = Math.min(R, l1 / 2, l2 / 2);
      var p = { x: b.x - (b.x - a.x) / l1 * r, y: b.y - (b.y - a.y) / l1 * r };
      var q = { x: b.x + (c.x - b.x) / l2 * r, y: b.y + (c.y - b.y) / l2 * r };
      d += 'L' + p.x.toFixed(1) + ' ' + p.y.toFixed(1) + 'Q' + b.x.toFixed(1) + ' ' + b.y.toFixed(1) + ' ' + q.x.toFixed(1) + ' ' + q.y.toFixed(1);
    }
    var z = v[v.length - 1];
    return d + 'L' + z.x.toFixed(1) + ' ' + z.y.toFixed(1);
  }

  // first length along the path whose point reaches height y (the path never goes up)
  function at(y) {
    var lo = 0, hi = total;
    for (var i = 0; i < 24; i++) { var m = (lo + hi) / 2; if (base.getPointAtLength(m).y < y) lo = m; else hi = m; }
    return hi;
  }

  function build() {
    if (!box.offsetParent) return;
    var T = box.getBoundingClientRect();
    function rel(el) {
      var r = el.getBoundingClientRect();
      return { l: r.left - T.left, r: r.right - T.left, t: r.top - T.top, b: r.bottom - T.top, cx: r.left - T.left + r.width / 2, cy: r.top - T.top + r.height / 2 };
    }
    wide = window.innerWidth > 860;
    var s = rel(start), h = rel(head);
    var cs = getComputedStyle(box), padL = parseFloat(cs.paddingLeft), padR = parseFloat(cs.paddingRight);
    var sheetBottom = sheet.getBoundingClientRect().bottom - T.top;
    var e = {
      cx: wide ? padL + (T.width - padL - padR) / 2 : padL + RAIL,
      t: sheetBottom,
      cy: sheetBottom + END_DROP
    };
    var L = legs.map(rel), SB = stops.map(rel);
    var tiles = stops.map(function (st) { return rel(st.querySelector('.experience__card-paper')); });
    var g0 = (h.b + L[0].t) / 2;
    var v = [{ x: s.cx, y: s.cy }];
    if (wide) {
      // down from the dot, then in each gap across to the next stop's centre and down through it
      SB.forEach(function (sb, i) {
        var gy = i ? (L[i - 1].b + L[i].t) / 2 : g0;
        v.push({ x: v[v.length - 1].x, y: gy }, { x: sb.cx, y: gy });
      });
      var ge = (L[L.length - 1].b + e.t) / 2;
      v.push({ x: v[v.length - 1].x, y: ge }, { x: e.cx, y: ge }, { x: e.cx, y: e.cy });
    } else {
      v.push({ x: s.cx, y: g0 }, { x: e.cx, y: g0 }, { x: e.cx, y: e.cy });
    }
    var d = rounded(v);
    svg.setAttribute('width', T.width);
    svg.setAttribute('height', T.height);
    base.setAttribute('d', d);
    done.setAttribute('d', d);
    total = base.getTotalLength();

    // a dashed rounded ring around each stop block (desktop only), 1.5px outside it
    rings.forEach(function (r) { r.remove(); });
    rings = wide ? SB.map(function (b) {
      var r = document.createElementNS(NS, 'rect'), o = 1.5;
      r.setAttribute('class', 'experience__ring');
      r.setAttribute('x', b.l - o); r.setAttribute('y', b.t - o);
      r.setAttribute('width', b.r - b.l + 2 * o); r.setAttribute('height', b.b - b.t + 2 * o);
      r.setAttribute('rx', 22 + o);
      svg.insertBefore(r, done);
      return r;
    }) : [];

    // scroll → distance along the path. Anchors: the title dot, each stop (desktop: the bear meets the reading
    // line there), the end point under the picture. Between two anchors the bear walks at a steady pace along the path
    // (sideways runs count 80%), so the crossings never jump.
    y1 = e.cy;
    ys = tiles.map(function (t) { return t.cy; });
    s0 = s.cy - Math.min(260, Math.max(0, s.cy - 60));
    var A = [[s0, 0]];
    if (wide) ys.forEach(function (y) { A.push([y, at(y)]); });
    A.push([y1, total]);
    K = [A[0]];
    for (var i = 1; i < A.length; i++) {
      var sa = A[i - 1][0], la = A[i - 1][1], sb = A[i][0], lb = A[i][1], pts = [], acc = 0, q = base.getPointAtLength(la);
      for (var len = la + 6; len < lb + 6; len += 6) {
        var l = Math.min(len, lb), p = base.getPointAtLength(l);
        acc += Math.hypot(p.y - q.y, 0.8 * (p.x - q.x));
        pts.push([acc, l]);
        q = p;
        if (l === lb) break;
      }
      pts.forEach(function (w) { K.push([sa + (sb - sa) * w[0] / (acc || 1), w[1]]); });
    }
    cur = null;
    aim();
    bear.classList.add('is-ready');
  }

  // the bear lags up to EASE_D px as it reaches a stop, then catches up after it
  function ease(y) {
    if (!wide) return y;
    for (var i = 0; i < ys.length; i++) {
      var u = (y - (ys[i] - EASE_W)) / (2 * EASE_W);
      if (u > 0 && u < 1) return y - EASE_D * Math.sin(Math.PI * u);
    }
    return y;
  }
  function map(y) {
    if (y <= K[0][0]) return 0;
    var lo = 1, hi = K.length - 1;
    if (y >= K[hi][0]) return total;
    while (lo < hi) { var m = (lo + hi) >> 1; if (K[m][0] < y) lo = m + 1; else hi = m; }
    var a = K[lo - 1], b = K[lo];
    return b[0] > a[0] ? a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]) : b[1];
  }
  function draw(len) {
    var p = base.getPointAtLength(len), size = bear.offsetWidth;
    done.style.strokeDasharray = len.toFixed(1) + ' ' + (total + 10).toFixed(1);
    bear.style.transform = 'translate(' + (p.x - size * 0.5).toFixed(1) + 'px,' + (p.y - size * 0.84).toFixed(1) + 'px)';
    // a stop is visited once the bear has reached its logo card; scrolling back lifts the paw off again
    stops.forEach(function (st, i) {
      var on = p.y >= ys[i] - 2;
      st.classList.toggle('is-visited', on);
      if (rings[i]) rings[i].classList.toggle('is-on', on);
    });
  }
  function tick() {
    cur += (goal - cur) * 0.18;
    if (Math.abs(goal - cur) < 0.5) cur = goal;
    draw(cur);
    raf = cur === goal ? 0 : requestAnimationFrame(tick);
  }
  function aim() {
    if (!total || !box.offsetParent) return;
    var line = window.innerHeight * 0.56 - box.getBoundingClientRect().top;
    goal = map(Math.min(y1, Math.max(s0, ease(line))));
    if (cur === null || still.matches) { cur = goal; draw(cur); }
    else if (!raf) raf = requestAnimationFrame(tick);
  }

  addEventListener('scroll', aim, { passive: true });
  new ResizeObserver(build).observe(box);
  if (document.fonts) document.fonts.ready.then(build);
  addEventListener('load', build);
})();
