// Sprint 6 checks (docs/SPRINT_6_SPEC.md, S6.7) and shots (S6.8). Called by tools/shoot.mjs, which owns Chrome.
// A check whose part of the page isn't built yet is reported as "not built yet", not as a problem.
// h = { open, evaluate, shot, S, ORIGIN, sleep }

// geometry helpers, run in the page: a print's rotated box as 4 corners (page px), and convex-quad overlap (SAT)
const GEO = `
  window.__q = (el, part) => {
    // el's untransformed box inside its offsetParent, rotated about its centre by its own 'rotate' (and transform rotate, if any)
    const fig = part ? el.closest('figure, .work__call') : el;
    const pr = fig.offsetParent.getBoundingClientRect();
    const deg = parseFloat(getComputedStyle(fig).rotate) || 0, a = deg * Math.PI / 180;
    const cx = pr.left + scrollX + fig.offsetLeft + fig.offsetWidth / 2, cy = pr.top + scrollY + fig.offsetTop + fig.offsetHeight / 2;
    let x0 = 0, y0 = 0, w = fig.offsetWidth, h = fig.offsetHeight;
    if (part === 'caption') { x0 = el.offsetLeft; y0 = el.offsetTop; w = el.offsetWidth; h = el.offsetHeight; }
    if (part === 'top60') { h = fig.offsetHeight * .6; }
    const pts = [[x0, y0], [x0 + w, y0], [x0 + w, y0 + h], [x0, y0 + h]].map(([x, y]) => {
      const dx = x - fig.offsetWidth / 2, dy = y - fig.offsetHeight / 2;
      return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; });
    return pts;
  };
  window.__hit = (A, B) => {
    for (const P of [A, B]) for (let i = 0; i < 4; i++) {
      const [x1, y1] = P[i], [x2, y2] = P[(i + 1) % 4], nx = y2 - y1, ny = x1 - x2;
      const pa = A.map(([x, y]) => x * nx + y * ny), pb = B.map(([x, y]) => x * nx + y * ny);
      if (Math.max(...pa) <= Math.min(...pb) + .01 || Math.max(...pb) <= Math.min(...pa) + .01) return false;
    }
    return true;
  };
  true`;

const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const rgb = s => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const contrast = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + .05) / (y + .05); };

export async function runS6({ open, evaluate, shot, S, ORIGIN, sleep, HOME_PAGE = '' }) {
  const out = { issues: [], notes: [], pending: [] };
  const bad = m => out.issues.push(m), note = m => out.notes.push(m), todo = m => { if (!out.pending.includes(m)) out.pending.push(m); };
  const loadAll = `(async () => { for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; }); } return true; })()`;
  const go = async (w, h, touch, calm = false) => { await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch, calm }); await evaluate(loadAll); await evaluate(GEO); await evaluate(`document.documentElement.style.scrollBehavior = 'auto'; true`); };
  const has = sel => evaluate(`!!document.querySelector('${sel}')`);
  const scrollTo = async (js, wait = 400) => { await evaluate(`(() => { scrollTo(0, ${js}); return true; })()`); await sleep(wait); };
  const top = sel => `(document.querySelector('${sel}').getBoundingClientRect().top + scrollY)`;
  const shotBox = async (file, sel, pad = 0) => {
    const b = await evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top + scrollY - ${pad}), width: innerWidth, height: r.height + 2 * ${pad} }; })()`);
    await shot(file, false, b);
  };
  const shotView = async file => shot(file);

  /* 1. Wildlife photos fill the picture area; the CRAM credit is visible */
  for (const [w, touch] of [[1440, false], [390, true]]) {
    await go(w, 900, touch);
    const r = await evaluate(`(() => [...document.querySelectorAll('.wildlife__pic')].map(p => { const i = p.querySelector('img'), a = p.getBoundingClientRect(), b = i.getBoundingClientRect();
      return { src: i.currentSrc.split('/').pop(), nw: i.naturalWidth, fit: getComputedStyle(i).objectFit, d: Math.max(Math.abs(a.left - b.left), Math.abs(a.right - b.right), Math.abs(a.top - b.top), Math.abs(a.bottom - b.bottom)) }; }))()`);
    for (const p of r) {
      if (!/^eg-/.test(p.src)) bad(`${w}px wildlife: ${p.src} is not one of Emilie's photos`);
      if (!p.nw) bad(`${w}px wildlife: ${p.src} did not load`);
      if (p.fit !== 'cover' || p.d > 1) bad(`${w}px wildlife: ${p.src} does not fill its picture area (fit ${p.fit}, off by ${p.d.toFixed(1)}px)`);
    }
    await scrollTo(`${top('.wildlife__credit')} - innerHeight / 2`);
    const c = await evaluate(`(() => { const c = document.querySelector('.wildlife__credit'); if (!c) return null; const r = c.getBoundingClientRect(), p = c.closest('.wildlife__pic').getBoundingClientRect(), s = getComputedStyle(c);
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      return { text: c.textContent, inside: r.left >= p.left && r.right <= p.right && r.bottom <= p.bottom && r.top >= p.top, left: Math.round(r.left - p.left), bottom: Math.round(p.bottom - r.bottom), on: hit === c, vis: s.visibility, op: s.opacity }; })()`);
    if (!c) bad(`${w}px wildlife: no CRAM credit`);
    else {
      if (c.text !== 'Photography © Fundació CRAM' || !c.inside || !c.on || c.vis !== 'visible' || c.op !== '1') bad(`${w}px wildlife: CRAM credit not visible on the photo (${JSON.stringify(c)})`);
      note(`- 1 · ${w}px wildlife photos: ${r.map(p => `${p.src} ${p.nw}px wide, fills ±${p.d.toFixed(1)}px`).join('; ')}; credit ${c.left}px from the left, ${c.bottom}px from the bottom`);
    }
  }

  /* 2–4, 6, 7: Selected work */
  await go(1440, 900, false);
  if (!(await has('#work'))) for (const n of [2, 3, 4, 5, 6, 7]) todo(`${n} (Selected work)`);
  else {
    const r = await evaluate(`(() => { const w = document.querySelector('#work'), h2 = w.querySelector('h2');
      const tr = h2.getBoundingClientRect(), br = w.querySelector('.work__band--beach').getBoundingClientRect();
      return { after: document.querySelector('#wildlife').nextElementSibling === w, h2: h2 && h2.textContent.trim(), tag: h2.classList.contains('work__tag'), onEdge: tr.top < br.top && tr.bottom > br.top, h2s: w.querySelectorAll('h2').length, tagTop: Math.round(tr.top - br.top),
        bands: [...w.querySelectorAll('.work__band')].map(b => ({ cls: b.className, tabs: [...b.querySelectorAll('.work__tab')].map(t => t.textContent), title: b.querySelector('.work__big')?.textContent,
          dela: getComputedStyle(b.querySelector('.work__big')).fontFamily.includes('Dela'), text: !!b.querySelector('.work__text')?.textContent.trim(), href: b.querySelector('a.work__cta')?.getAttribute('href'), cta: b.querySelector('a.work__cta')?.textContent.trim() })),
        navHrefs: [...document.querySelectorAll('.nav__work')].map(a => a.getAttribute('href')) }; })()`);
    if (!r.after) bad('2 · #work is not right after #wildlife');
    if (r.h2 !== 'Selected work' || !r.tag || r.h2s !== 1) bad(`2 · #work's h2 is not the torn "Selected work" tag ("${r.h2}", ${r.h2s} h2)`);
    if (!r.onEdge) bad(`2 · the "Selected work" tag doesn't overlap the beach band's top edge (top ${r.tagTop}px from it)`);
    const want = [['beach', 'Sea turtle on the beach?', ['Catalan coast', 'Self-initiated campaign']], ['sea', 'Back to the Sea', ['Self-initiated portfolio project']], ['night', 'Comms & community in games', ['Professional case study']]];
    want.forEach(([k, title, tabs], i) => {
      const b = r.bands[i];
      if (!b || !b.cls.includes('work__band--' + k)) return bad(`3 · band ${i + 1} is not the ${k} band`);
      if (b.title !== title || !b.dela) bad(`3 · ${k} band title "${b.title}"${b.dela ? '' : ' (not Dela)'}`);
      if (b.tabs.join('|') !== tabs.join('|')) bad(`3 · ${k} band tabs: ${b.tabs.join(', ')}`);
      if (!b.text) bad(`3 · ${k} band has no text`);
      if (b.href !== r.navHrefs[i]) bad(`3 · ${k} band CTA goes to ${b.href}, the nav's case page is ${r.navHrefs[i]}`);
    });
    note(`- 2–3 · #work after #wildlife: ${r.after}; tag "${r.h2}" ${r.tagTop}px above the beach band's top edge, overlapping it: ${r.onEdge}; bands ${r.bands.map(b => `${b.title} → ${b.href}`).join(' · ')}`);
    // 4: the Call 112 tag has no white box
    const c = await evaluate(`(() => { const c = document.querySelector('.work__call'), s = getComputedStyle(c); return { bg: s.backgroundColor, pad: s.padding, sh: s.boxShadow, text: c.textContent.trim() }; })()`);
    if (c.bg !== 'rgba(0, 0, 0, 0)' || c.pad !== '0px' || c.sh !== 'none') bad(`4 · "Call 112" sits in a box (${JSON.stringify(c)})`);
    note(`- 4 · "${c.text}" wrapper: background ${c.bg}, padding ${c.pad}, shadow ${c.sh}`);
    // 6: hover states, with a real mouse over each CTA
    for (const [sel, wantBg, wantInk, name] of [['.work__band--sea .work__cta', '#F7F1E3', '#1E3A2F', 'Explore the story'], ['.work__band--night .work__cta', '#4A1E0D', '#F7F1E3', 'Explore the case studies']]) {
      await scrollTo(`${top(sel)} - innerHeight / 2`);
      const p = await evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x: p.x, y: p.y, pointerType: 'mouse' }); await sleep(450);
      const s = await evaluate(`(() => { const sp = document.querySelector('${sel} span'), s = getComputedStyle(sp); return { bg: s.backgroundColor, ink: s.color, band: getComputedStyle(document.querySelector('${sel}').closest('.work__band')).backgroundColor, f: getComputedStyle(document.querySelector('${sel}')).filter }; })()`);
      const hex = x => 'rgb(' + [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)).join(', ') + ')';
      const k = contrast(s.bg, s.ink), kb = contrast(s.bg, s.band);
      if (s.bg !== hex(wantBg) || s.ink !== hex(wantInk)) bad(`6 · "${name}" hover: background ${s.bg}, text ${s.ink}`);
      if (k < 4.5) bad(`6 · "${name}" hover contrast ${k.toFixed(2)}:1`);
      note(`- 6 · "${name}" hover: ${s.bg} / ${s.ink}, text contrast ${k.toFixed(2)}:1, button vs band ${kb.toFixed(2)}:1, shadow ${s.f}`);
      await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 5, y: 5, pointerType: 'mouse' });
    }
    // 7: tracks hidden at ≤860px
    for (const w of [1440, 861, 860, 390]) {
      await go(w, 900, w <= 860);
      const d = await evaluate(`getComputedStyle(document.querySelector('.work__tracks')).display`);
      if ((w <= 860) !== (d === 'none')) bad(`7 · ${w}px: beach tracks display ${d}`);
      note(`- 7 · ${w}px beach tracks: ${d === 'none' ? 'hidden' : 'shown'}`);
    }
    // 5: no print covers another print's caption, "Call 112" never on a slide's top 60%
    for (const w of [1440, 1000, 700, 390]) {
      await go(w, 900, w <= 700);
      const r = await evaluate(`(() => { const res = [];
        for (const cl of document.querySelectorAll('.work__cluster')) {
          const figs = [...cl.querySelectorAll('figure')], z = f => +getComputedStyle(f).zIndex || 0, call = cl.querySelector('.work__call');
          figs.forEach((f, i) => { const cap = f.querySelector('figcaption'); if (!cap) return;
            figs.forEach((g, j) => { if (i === j) return; if (z(g) < z(f) || (z(g) === z(f) && j < i)) return;   // only a print stacked above can cover it
              if (__hit(__q(cap, 'caption'), __q(g))) res.push('print ' + (j + 1) + ' covers the caption of print ' + (i + 1) + ' (' + cap.textContent + ')'); }); });
          if (call) figs.forEach((f, i) => { if (__hit(__q(call), __q(f, 'top60'))) res.push('"Call 112" covers the text of slide ' + (i + 1)); });
          if (cl.getBoundingClientRect().right > innerWidth + .5) res.push('cluster runs off the screen');
        }
        // game night torn tiles (follow-up): no tile overlaps another, each caption inside its own picture
        const tiles = [...document.querySelectorAll('.work__tile')], R = e => e.getBoundingClientRect();
        if (tiles.length !== 3) res.push(tiles.length + ' torn tiles, not 3');
        tiles.forEach((t, i) => { const a = R(t.firstElementChild), c = R(t.querySelector('figcaption'));
          if (c.left < a.left || c.right > a.right || c.bottom > a.bottom) res.push('caption ' + (i + 1) + ' leaves its picture');
          tiles.forEach((u, j) => { if (j <= i) return; const b = R(u.firstElementChild);
            if (a.left < b.right - .5 && b.left < a.right - .5 && a.top < b.bottom - .5 && b.top < a.bottom - .5) res.push('tile ' + (i + 1) + ' overlaps tile ' + (j + 1)); }); });
        if (tiles.some(t => R(t).right > innerWidth + .5)) res.push('tiles run off the screen');
        return res; })()`);
      for (const m of r) bad(`5 · ${w}px: ${m}`);
      note(`- 5 · ${w}px prints: ${r.length ? r.join('; ') : 'no caption or slide text covered, no tiles overlapping'}`);
    }
  }

  /* 8–10: the shore */
  await go(1440, 900, false);
  if (!(await has('#ft-c'))) { for (const n of [8, 9, 10]) todo(`${n} (shore)`); }
  else {
    const t = await evaluate(`document.querySelector('#ft-c').textContent.replace(/\\s+/g, ' ').trim()`);
    if (/©|copyright|Barcelona|Spain|Back to the sea\./i.test(t)) bad(`8 · footer text has a copyright, location or caption: "${t}"`);
    if ((await evaluate(`document.querySelectorAll('footer').length`)) !== 1) bad('8 · more than one footer');
    note(`- 8 · footer text: "${t}"`);
    // the shared copy: every page carries the current partials/shore.html
    try { execFileSync(process.execPath, [join(import.meta.dirname, 'sync_partials.mjs'), '--check'], { stdio: 'pipe' }); note('- 8 · every page carries the current partials/shore.html'); }
    catch (e) { bad('8 · page(s) out of date with partials/shore.html (run node tools/sync_partials.mjs): ' + String(e.stdout).trim()); }
    // 9: the turtle, with reduced motion so it sits exactly where the scroll puts it
    for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
      await go(w, h, touch, true);
      const st = () => evaluate(`(() => { const s = __shore.state(), t = document.querySelector('.shore__turtle').getBoundingClientRect(), b = document.querySelector('.shore__beach').getBoundingClientRect(), sea = document.querySelector('.shore__sea').getBoundingClientRect();
        const cx = t.left + t.width / 2 - b.left, cy = t.top + t.height / 2 - b.top;
        return { ...s, cx, cy, underSea: t.top + t.height / 2 >= sea.top, z: [getComputedStyle(document.querySelector('.shore__sea')).zIndex, getComputedStyle(document.querySelector('.shore__crawl')).zIndex] }; })()`);
      await scrollTo(`document.querySelector('.shore__beach').getBoundingClientRect().top + scrollY + __shore.state().start.y - innerHeight * .9`);
      const a = await st();
      const dA = Math.hypot(a.pos.x - a.start.x, a.pos.y - a.start.y);
      if (a.now !== 0 || dA > 1) bad(`9 · ${w}px: start point at 90% of the screen, but the turtle is ${dA.toFixed(1)}px along (now ${a.now.toFixed(1)})`);
      await scrollTo(`document.documentElement.scrollHeight`);
      const b = await st();
      const dB = Math.hypot(b.pos.x - b.end.x, b.pos.y - b.end.y);
      if (dB > 1 || !b.underSea) bad(`9 · ${w}px: at the page bottom the turtle is ${dB.toFixed(1)}px from the path end${b.underSea ? '' : ', not under the waves'}`);
      if (!(+b.z[0] > +b.z[1])) bad(`9 · ${w}px: waves z-index ${b.z[0]} not above the crawl layer ${b.z[1]}`);
      await scrollTo(`scrollY - 300`);
      const c = await st();
      if (!(c.now < b.now - 20)) bad(`9 · ${w}px: scrolling up 300px left the turtle at ${c.now.toFixed(0)} of ${b.len.toFixed(0)}`);
      // facing: the head (SVG up, (0,-1)) rotated by the turtle's angle points along the path's direction of travel
      const dot = (Math.sin(c.rot * Math.PI / 180) * c.tan.x - Math.cos(c.rot * Math.PI / 180) * c.tan.y);
      if (dot < .98) bad(`9 · ${w}px: the turtle's head is ${(Math.acos(Math.max(-1, Math.min(1, dot))) * 180 / Math.PI).toFixed(0)}° off its direction of travel`);
      note(`- 9 · ${w}px turtle: at 90% → ${dA.toFixed(1)}px from the start; bottom → ${dB.toFixed(1)}px from the end, under the waves ${b.underSea}; up 300px → ${(c.now / c.len * 100).toFixed(0)}% along; head vs travel cos ${dot.toFixed(3)}`);
    }
    // 10: reduced motion — waves still, the turtle jumps, no paddle; normal motion for comparison
    for (const calm of [true, false]) {
      await go(1440, 900, false, calm);
      await scrollTo(`document.querySelector('.shore__beach').getBoundingClientRect().top + scrollY - innerHeight * .3`, 300);
      const r = await evaluate(`(async () => { const waves = [...document.querySelectorAll('.shore__sea svg')].map(s => getComputedStyle(s).animationName + ' ' + getComputedStyle(s).animationDuration);
        scrollTo(0, scrollY + 200); await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
        const s = __shore.state(), fl = getComputedStyle(document.querySelector('.shore__turtle .shore__flipper')).animationName;
        let paddled = document.querySelector('.shore__turtle').classList.contains('is-paddling');
        return { waves, jumped: Math.abs(s.now - s.goal) < .5, paddled, fl }; })()`);
      if (calm) {
        if (r.waves.some(x => !x.startsWith('none'))) bad(`10 · reduced motion: waves still drift (${r.waves.join(', ')})`);
        if (!r.jumped) bad('10 · reduced motion: the turtle eases instead of jumping');
        if (r.paddled || r.fl !== 'none') bad('10 · reduced motion: the turtle paddles');
      } else {
        if (r.waves.some(x => x.startsWith('none'))) bad(`10 · normal motion: waves don't drift (${r.waves.join(', ')})`);
        if (r.jumped) bad('10 · normal motion: the turtle jumps instead of easing');
      }
      note(`- 10 · ${calm ? 'reduced' : 'normal'} motion: waves ${r.waves.join(' / ')}; turtle ${r.jumped ? 'jumps' : 'eases'}, paddling ${r.paddled}`);
    }
  }

  /* 11–12: hero seam drag and the swipe hint */
  const drag = async (kind, x0, y0, dx, dy, steps = 12) => {
    if (kind === 'touch') {
      await S('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
      for (let i = 1; i <= steps; i++) { await S('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + dx * i / steps, y: y0 + dy * i / steps }] }); await sleep(16); }
      await S('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    } else {
      await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0, y: y0, pointerType: 'mouse' });
      await S('Input.dispatchMouseEvent', { type: 'mousePressed', x: x0, y: y0, button: 'left', buttons: 1, clickCount: 1, pointerType: 'mouse' });
      for (let i = 1; i <= steps; i++) { await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x: x0 + dx * i / steps, y: y0 + dy * i / steps, button: 'left', buttons: 1, pointerType: 'mouse' }); await sleep(16); }
      await S('Input.dispatchMouseEvent', { type: 'mouseReleased', x: x0 + dx, y: y0 + dy, button: 'left', buttons: 0, clickCount: 1, pointerType: 'mouse' });
    }
    await sleep(900);
  };
  const side = () => evaluate(`document.querySelector('.hero-wrap').dataset.side`);
  const hb = () => evaluate(`(() => { const r = document.querySelector('.hero').getBoundingClientRect(); return { l: r.left, t: r.top, w: r.width, h: r.height }; })()`);
  await go(390, 844, true);
  if (!(await has('.hero__swipe'))) { todo('11 (seam drag)'); todo('12 (swipe hint)'); }
  else {
    for (const [w, h, kind] of [[390, 844, 'touch'], [1440, 900, 'mouse']]) {
      await go(w, h, kind === 'touch');
      await evaluate(`window.__clicks = 0; document.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => __clicks++)); true`);
      const r = await hb(), x0 = r.l + r.w * .5, y0 = r.t + r.h * .25;   // above her head, over the scene
      const res = {};
      await evaluate(`__hero.set('none'); true`); await sleep(800);
      await drag(kind, x0 - r.w * .15, y0, r.w * .3, 0); res.right = await side();
      await evaluate(`__hero.set('none'); true`); await sleep(800);
      await drag(kind, x0 + r.w * .15, y0, -r.w * .3, 0); res.left = await side();
      await evaluate(`__hero.set('none'); true`); await sleep(800);
      await drag(kind, x0, y0, r.w * .1, 0); res.short = await side();
      if (res.right !== 'gam') bad(`11 · ${w}px ${kind}: dragging right 30% left ${res.right}, not Gaming`);
      if (res.left !== 'eco') bad(`11 · ${w}px ${kind}: dragging left 30% left ${res.left}, not Wildlife`);
      if (res.short !== 'none') bad(`11 · ${w}px ${kind}: a 10% drag left ${res.short}, not the middle`);
      // a drag that starts on a tag is a drag, not a click on the tag (inwards from the Wildlife tag, so it stays on screen)
      await evaluate(`__hero.set('none'); __clicks = 0; true`); await sleep(800);
      const g = await evaluate(`(() => { const r = document.querySelector('.choice--wildlife').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await drag(kind, g.x, g.y, -r.w * .3, 0); res.fromTag = await side(); res.clicks = await evaluate('__clicks');
      if (res.clicks) bad(`11 · ${w}px ${kind}: a drag fired ${res.clicks} tag click(s)`);
      if (res.fromTag !== 'eco') bad(`11 · ${w}px ${kind}: a drag left from the Wildlife tag ended on ${res.fromTag}`);
      // a plain tap (or click) on a label still picks that side
      await evaluate(`__hero.set('none'); __clicks = 0; true`); await sleep(800);
      const gt = await evaluate(`(() => { const r = document.querySelector('.choice--gaming').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      if (kind === 'touch') { await S('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [gt] }); await S('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await S('Input.dispatchMouseEvent', { type, x: gt.x, y: gt.y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1, pointerType: 'mouse' }); }
      await sleep(900); res.tap = await side() + ' (' + await evaluate('__clicks') + ' click)';
      if (!res.tap.startsWith('gam (1')) bad(`11 · ${w}px ${kind}: a tap on "Gaming?" gave ${res.tap}`);
      // a mouse drag that ends outside the hero keeps the side it chose
      if (kind === 'mouse') {
        await evaluate(`__hero.set('none'); true`); await sleep(800);
        await drag(kind, r.l + r.w * .2, y0, -r.w * .4, 0); res.offEdge = await side();
        if (res.offEdge !== 'eco') bad(`11 · ${w}px mouse: a drag off the left edge ended on ${res.offEdge}`);
      }
      // a vertical touch scroll leaves the seam alone
      if (kind === 'touch') {
        await evaluate(`__hero.set('none'); true`); await sleep(800);
        const x1 = await evaluate(`getComputedStyle(document.querySelector('.hero')).getPropertyValue('--x')`);
        await drag('touch', x0 + 20, r.t + r.h * .6, 18, -160); res.vertical = await side();
        const x2 = await evaluate(`getComputedStyle(document.querySelector('.hero')).getPropertyValue('--x')`);
        if (res.vertical !== 'none' || x1 !== x2) bad(`11 · ${w}px: a vertical swipe changed the seam (${x1} → ${x2}, ${res.vertical})`);
      }
      note(`- 11 · ${w}px ${kind}: right → ${res.right}, left → ${res.left}, short → ${res.short}, from the tag → ${res.fromTag} (${res.clicks} clicks)${res.vertical ? ', vertical → ' + res.vertical : ''}${res.offEdge ? ', off the edge → ' + res.offEdge : ''}, tap on Gaming? → ${res.tap}`);
    }
    // 12: the hint shows on coarse pointers only, and goes after the first swipe
    for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) {
      await go(w, h, touch);
      const s = () => evaluate(`(() => { const e = document.querySelector('.hero__swipe'), s = getComputedStyle(e); return { d: s.display, o: +s.opacity, anim: getComputedStyle(e.firstElementChild).animationName }; })()`);
      const a = await s();
      if (touch && (a.d === 'none' || a.o < 1)) bad(`12 · ${w}px touch: no swipe hint`);
      if (!touch && a.d !== 'none') bad(`12 · ${w}px mouse: the swipe hint shows`);
      let b = a;
      if (touch) { const r = await hb(); await drag('touch', r.l + r.w * .35, r.t + r.h * .25, r.w * .3, 0); b = await s(); if (b.o > 0) bad(`12 · ${w}px: the hint is still there after a swipe (opacity ${b.o})`); }
      note(`- 12 · ${w}px ${touch ? 'touch' : 'mouse'}: hint ${a.d === 'none' ? 'hidden' : `shown (nudge ${a.anim})`}${touch ? `, after a swipe opacity ${b.o}` : ''}`);
    }
    await go(390, 844, true, true);
    const n = await evaluate(`getComputedStyle(document.querySelector('.hero__swipe span')).animationName`);
    if (n !== 'none') bad(`12 · reduced motion: the hint still nudges (${n})`);
    note(`- 12 · 390px reduced motion: hint nudge ${n}`);
  }

  /* 13: no horizontal overflow at 360px (with every state of the page bottom) */
  for (const w of [360, 390]) {
    await go(w, 740, true);
    await scrollTo('document.documentElement.scrollHeight');
    const o = await evaluate(`({ sw: document.documentElement.scrollWidth, wide: [...document.querySelectorAll('body *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > innerWidth + .5 && !e.closest('.shore__sea, .hero, .world, .nav__sheet, .visually-hidden') && getComputedStyle(e).position !== 'fixed'; }).slice(0, 5).map(e => e.className || e.tagName) })`);
    if (o.sw > w) bad(`13 · ${w}px: page is ${o.sw}px wide`);
    note(`- 13 · ${w}px: page width ${o.sw}px${o.wide.length ? ' (clipped overhang: ' + o.wide.join(', ') + ')' : ''}`);
  }
  return out;
}

// S6.8 shots: reference/screenshots/v9-*.png (real fonts), plus the mock at the same spots for comparison (screenshots/<pass>/mock9-*.png)
export async function shootS6({ open, evaluate, shot, S, ORIGIN, sleep, HOME_PAGE = '' }, refDir) {
  const files = [];
  const ids = { build: { wl: '.wildlife__group', work: '#work', beach: '.work__band--beach', sea: '.work__band--sea', night: '.work__band--night', ft: '#ft-c', stage: '.hero' },
                mock: { wl: '#wildlife .grp', work: '#work', beach: '.band.beach', sea: '.band.open', night: '.band.night', ft: '#ft-c', stage: '#stage' } };
  const loadAll = `(async () => { for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; }); } document.documentElement.style.scrollBehavior = 'auto'; return true; })()`;
  const at = async (sel, off) => { await evaluate(`(() => { scrollTo(0, document.querySelector('${sel}').getBoundingClientRect().top + scrollY - ${off}); return 1; })()`); await sleep(500); };
  // band-only shots: the sticky nav bar is hidden, or it lands inside the capture wherever the page happens to be scrolled
  const region = async sel => { await evaluate(`(() => { const n = document.querySelector('header.nav, nav.nav'); if (n) n.style.visibility = 'hidden'; return 1; })()`);
    return evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: 0, y: r.top + scrollY, width: innerWidth, height: r.height }; })()`); };
  for (const who of ['build', 'mock']) {
    const url = who === 'build' ? `${ORIGIN}/${HOME_PAGE}` : `${ORIGIN}/mock9/`, I = ids[who], save = (n, ...a) => { const f = who === 'build' ? join(refDir, `v9-${n}.png`) : `mock9-${n}.png`; files.push(f); return shot(f, ...a); };
    for (const [w, h, touch] of [[1440, 900, false], [390, 844, true]]) {
      await open(url, { w, h, touch, calm: true }); await evaluate(loadAll);
      await at(I.wl, 80); await save(`${w}-wildlife-cards`);
      await at(I.work, Math.round(h * .45)); await save(`${w}-wildlife-to-work`);   // the Wildlife cards' end, the tag, the beach band's top
      for (const b of ['beach', 'sea', 'night']) await save(`${w}-work-${b}`, false, await region(I[b]));
      // the shore: turtle at the start, halfway, at the end (reduced motion, so the turtle sits where the scroll puts it)
      if (await evaluate(`!document.querySelector('${I.ft}')`)) continue;
      const max = await evaluate('document.documentElement.scrollHeight - innerHeight');
      const a = await evaluate(`(() => { const b = document.querySelector('${I.ft} .beach, ${I.ft} .shore__beach').getBoundingClientRect(); return b.top + scrollY + b.height * ${w < 860 ? .55 : .08} - innerHeight * .85; })()`);
      for (const [n, y] of [['start', a], ['middle', (a + max) / 2], ['end', max]]) { await evaluate(`scrollTo(0, ${y}); 1`); await sleep(500); await save(`${w}-shore-${n}`); }
    }
    await open(url, { w: 1000, h: 900, touch: false, calm: true }); await evaluate(loadAll);
    await save('1000-work-night', false, await region(I.night));
    // phone hero: before, after a swipe each way (the mock and the build both take the same pointer gestures)
    for (const [n, dx] of [['before', 0], ['after-swipe-right', .3], ['after-swipe-left', -.3]]) {
      await open(url, { w: 390, h: 844, touch: true }); await evaluate(loadAll);
      if (dx) {
        const r = await evaluate(`(() => { const r = document.querySelector('${I.stage}').getBoundingClientRect(); return { x: r.left + r.width * (.5 - ${dx} / 2), y: r.top + r.height * .25, w: r.width }; })()`);
        await swipe(r.x, r.y, r.w * dx);
      }
      await save(`390-hero-${n}`);   // the screen, not the whole page
    }
  }
  return files;
  async function swipe(x0, y0, dx) {
    await S('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: x0, y: y0 }] });
    for (let i = 1; i <= 12; i++) { await S('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x0 + dx * i / 12, y: y0 }] }); await sleep(16); }
    await S('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await sleep(1300);
  }
}
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
