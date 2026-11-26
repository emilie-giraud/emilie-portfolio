// Sprint 7 checks (docs/SPRINT_7_SPEC.md, S7.8) and shots (S7.9): the three case pages. Called by tools/shoot.mjs, which owns Chrome.
// h = { open, evaluate, shot, S, ORIGIN, sleep, SITE }
import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';

export const PAGES = [
  { key: 'turtles', path: 'work/sea-turtles/', mock: 'index.html' },
  { key: 'sea', path: 'work/back-to-the-sea/', mock: 'back-to-the-sea.html' },
  { key: 'games', path: 'work/communications-in-games/', mock: 'comms-in-games.html' },
];
const WIDTHS = [1440, 1000, 700, 390, 360];

const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }); return .2126 * r + .7152 * g + .0722 * b; };
const rgb = s => (s.match(/[\d.]+/g) || []).slice(0, 3).map(Number);
const contrast = (a, b) => { const [x, y] = [lum(rgb(a)), lum(rgb(b))].sort((p, q) => q - p); return (x + .05) / (y + .05); };

/* ---------- static: every href/src resolves (S7.8.1) ---------- */
const attrs = (html, name) => [...html.matchAll(new RegExp(`\\s${name}="([^"]*)"`, 'g'))].map(m => m[1].replace(/&amp;/g, '&'));
const ids = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
async function linkCheck(SITE) {
  const issues = [], notes = [];
  const cache = new Map();
  const load = async f => { if (!cache.has(f)) cache.set(f, existsSync(f) ? await readFile(f, 'utf8') : null); return cache.get(f); };
  const resolveFile = (from, url) => { let p = resolve(dirname(from), url.split('#')[0].split('?')[0] || '.'); if (url.split('#')[0].split('?')[0] === '' ) p = from; else if (url.split(/[?#]/)[0].endsWith('/') || existsSync(p) && !/\.[a-z0-9]+$/i.test(p)) p = join(p, 'index.html'); return p; };
  const files = [join(SITE, 'index.html'), ...PAGES.map(p => join(SITE, p.path, 'index.html'))];
  let n = 0;
  for (const f of files) {
    const html = await load(f);
    if (!html) { issues.push(`1 · ${f} is missing`); continue; }
    for (const [attr, url] of [...attrs(html, 'href').map(u => ['href', u]), ...attrs(html, 'src').map(u => ['src', u]), ...attrs(html, 'srcset').flatMap(s => s.split(',').map(x => ['srcset', x.trim().split(/\s+/)[0]]))]) {
      if (/^(https?:|mailto:|data:)/.test(url)) {
        if (attr === 'href' && /^https?:/.test(url) && f !== files[0]) {
          const tag = html.slice(html.lastIndexOf('<a', html.indexOf(`"${url.replace(/&/g, '&amp;')}"`)), html.indexOf('>', html.indexOf(`"${url.replace(/&/g, '&amp;')}"`)) + 1);
          if (!/target="_blank"/.test(tag) || !/rel="noopener"/.test(tag)) issues.push(`1 · ${f.slice(SITE.length)}: ${url} without target="_blank" rel="noopener"`);
        }
        continue;
      }
      n++;
      if (url.startsWith('/')) { issues.push(`1 · ${f.slice(SITE.length)}: ${url} is not relative`); continue; }
      const target = resolveFile(f, url), hash = url.includes('#') ? url.split('#')[1] : '';
      const t = await load(target);
      if (t === null) { issues.push(`1 · ${f.slice(SITE.length)}: ${attr} ${url} → no such file`); continue; }
      if (hash && !/^nav-/.test(hash) && !ids(t).has(hash)) issues.push(`1 · ${f.slice(SITE.length)}: ${url} → no #${hash} on its page`);
      if (hash === 'nav-connect' && !ids(t).has(hash)) issues.push(`1 · ${f.slice(SITE.length)}: #nav-connect missing`);
    }
  }
  const home = await load(files[0]);
  for (const id of ['work', 'about', 'what-i-do', 'experience', 'wildlife', 'selected-work']) if (!ids(home).has(id)) issues.push(`1 · homepage: no #${id}`);
  const work = attrs(home, 'href').filter(u => u.startsWith('work/'));
  if (work.some(u => /sea-turtle-on-the-beach/.test(u))) issues.push('1 · homepage still links work/sea-turtle-on-the-beach/');
  for (const u of ['work/sea-turtles/', 'work/back-to-the-sea/', 'work/communications-in-games/']) if (!work.includes(u)) issues.push(`1 · homepage: no link to ${u}`);
  for (const g of ['international', 'communities', 'leadership', 'ai-operations']) if (!work.includes(`work/communications-in-games/#${g}`)) issues.push(`1 · homepage: no trail link to #${g}`);
  notes.push(`- 1 · ${n} relative links and pictures checked on the homepage and the three case pages; homepage work links: ${[...new Set(work)].join(', ')}`);
  return { issues, notes };
}

/* ---------- in the page ---------- */
const COLLECT = `(() => { window.__errs = []; addEventListener('error', e => { const t = e.target; window.__errs.push(t && t !== window ? 'failed to load ' + (t.src || t.href) : String(e.message)); }, true);
  addEventListener('unhandledrejection', e => window.__errs.push('rejection ' + e.reason)); const ce = console.error; console.error = (...a) => { window.__errs.push(a.join(' ')); ce(...a); }; })();`;
const LOADALL = `(async () => { for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; }); } return true; })()`;

export async function runS7(h) {
  const { open, evaluate, S, ORIGIN, sleep, SITE } = h;
  const out = { issues: [], notes: [], pending: [] };
  const bad = m => out.issues.push(m), note = m => out.notes.push(m);
  await S('Page.addScriptToEvaluateOnNewDocument', { source: COLLECT });
  const go = async (p, w, hgt = 900, o = {}) => { await open(`${ORIGIN}/${p.path || p}${o.hash || ''}`, { w, h: hgt, touch: w <= 700, calm: o.calm ?? true, noJs: o.noJs }); if (!o.noJs) await evaluate(LOADALL); await evaluate(`document.documentElement.style.scrollBehavior = 'auto'; true`); };

  /* 1 · links (static) */
  const lc = await linkCheck(SITE); out.issues.push(...lc.issues); out.notes.push(...lc.notes);

  /* 12 · partials */
  const sp = spawnSync(process.execPath, [join(import.meta.dirname, 'sync_partials.mjs'), '--check'], { encoding: 'utf8' });
  if (sp.status !== 0) bad(`12 · partials out of date: ${sp.stdout.trim()}`); else note('- 12 · `sync_partials --check`: every page is up to date');

  for (const p of PAGES) {
    /* 2 · headings, 13 · console, S7.1 font + current page */
    await go(p, 1440);
    const hd = await evaluate(`(() => { const hs = [...document.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6, footer h2, footer h3')].map(h => +h.tagName[1]);
      const skips = []; let last = 0; hs.forEach((l, i) => { if (l > last + 1) skips.push(i + ':h' + last + '→h' + l); last = l; });
      const fonts = new Set([...document.querySelectorAll('main *')].filter(e => e.childNodes.length && [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())).map(e => getComputedStyle(e).fontFamily.split(',')[0].replace(/"/g, '')));
      return { h1: document.querySelectorAll('h1').length, skips, fonts: [...fonts], cur: [...document.querySelectorAll('#nav [aria-current="page"]')].map(a => a.getAttribute('href')), work: document.querySelector('.nav__work-btn').getAttribute('aria-current'),
        workW: getComputedStyle(document.querySelector('.nav__work-btn')).fontWeight, title: document.title }; })()`);
    if (hd.h1 !== 1) bad(`2 · ${p.key}: ${hd.h1} h1`);
    if (hd.skips.length) bad(`2 · ${p.key}: heading order skips a level (${hd.skips.join(', ')})`);
    if (hd.fonts.some(f => !/Atkinson|Dela/.test(f))) bad(`S7.1 · ${p.key}: text in ${hd.fonts.join(', ')}`);
    if (hd.cur.length !== 2 || hd.cur.some(u => !u.endsWith(p.path))) bad(`S7.1 · ${p.key}: aria-current=page on ${JSON.stringify(hd.cur)}`);
    if (hd.work !== 'true' || +hd.workW < 700) bad(`S7.1 · ${p.key}: "Selected work" not bold/current`);
    note(`- 2 · ${p.key}: one h1, no skipped level; fonts ${hd.fonts.join(' + ')}; current page marked on ${hd.cur.length} nav entries; title "${hd.title}"`);

    for (const w of WIDTHS) {
      await go(p, w, w <= 700 ? 844 : 900);
      /* 3 · overflow */
      const ov = await evaluate(`(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth,
        wide: [...document.querySelectorAll('main *, footer *')].filter(e => { const r = e.getBoundingClientRect(); return r.width && r.right > document.documentElement.clientWidth + 1 && !e.closest('.car__row, .shore__sea, .case-band, .shore'); }).slice(0, 3).map(e => e.className || e.tagName) }))()`);
      if (ov.sw > ov.cw) bad(`3 · ${p.key} ${w}px: horizontal overflow (${ov.sw} > ${ov.cw}; ${ov.wide.join(', ')})`);
      /* 4 · overlap: captions and headings are never covered (top-most element at 5 points), the Call tag only over slide 1's picture */
      const cov = await evaluate(`(async () => { const hits = [];
        for (const el of document.querySelectorAll('main figcaption, main h1, main h2, main h3, main h4, main .case-lead, main .case-text, main .games-sub')) {
          if (!el.getClientRects().length || el.closest('details:not([open])')) continue;
          el.scrollIntoView({ block: 'center' }); await new Promise(r => requestAnimationFrame(r));
          const r = el.getBoundingClientRect(), pts = [[.5, .5], [.1, .2], [.9, .2], [.1, .8], [.9, .8]];
          for (const [fx, fy] of pts) { const x = r.left + r.width * fx, y = r.top + r.height * fy; if (x < 0 || y < 70 || x > innerWidth || y > innerHeight) continue;
            const t = document.elementFromPoint(x, y); if (t && !el.contains(t) && !t.contains(el) && !(t.closest('figure') && t.closest('figure').contains(el)) && t.closest('main, footer') && (t.tagName === 'IMG' || t.closest('figure, .case-call, .roll__turtle'))) { hits.push((el.textContent.trim().slice(0, 30)) + ' ← ' + (t.closest('figure, .case-call, .roll__turtle')?.className || t.tagName)); break; } } }
        const call = document.querySelector('.case-call span'), s1 = document.querySelector('.turtles-art img');
        let callHit = null; if (call && s1) { const a = call.getBoundingClientRect(), b = s1.getBoundingClientRect(), textBottom = b.top + b.height * .56;
          callHit = { overText: a.top < textBottom && a.right > b.left && a.left < b.right, gap: Math.round(a.top - textBottom) }; }
        return { hits, callHit }; })()`);
      if (cov.hits.length) bad(`4 · ${p.key} ${w}px: covered: ${cov.hits.join('; ')}`);
      if (cov.callHit && cov.callHit.overText) bad(`4 · ${p.key} ${w}px: the Call 112 tag reaches slide 1's text (${cov.callHit.gap}px)`);
      if (cov.callHit && w === 1440) note(`- 4 · Call 112 tag ${cov.callHit.gap}px below slide 1's text at 1440`);
      /* 5 · header balance (1440) and order (390) */
      if (w === 1440 || w === 390) {
        const hb = await evaluate(`(() => { const hd = document.querySelector('.case-head'), c = hd.firstElementChild.getBoundingClientRect(), a = hd.querySelector('.case-head__art').getBoundingClientRect(), chips = hd.querySelector('.case-chips').getBoundingClientRect();
          return { top: Math.round(Math.abs(c.top - a.top)), bottom: Math.round(Math.abs(c.bottom - a.bottom)), order: chips.bottom <= a.top + 1 && c.bottom <= a.top + 1 }; })()`);
        if (w === 1440) { if (hb.top >= 60 || hb.bottom >= 60) bad(`5 · ${p.key} 1440: header text/picture offset ${hb.top}px top, ${hb.bottom}px bottom (≥60)`); note(`- 5 · ${p.key} 1440: header text vs picture: ${hb.top}px top, ${hb.bottom}px bottom`); }
        if (w === 390 && !hb.order) bad(`5 · ${p.key} 390: order is not text → tags → picture`);
      }
      /* 6 · games H1 */
      if (p.key === 'games' && [1440, 1000, 390].includes(w)) {
        const lines = await evaluate(`(() => { const h = document.querySelector('h1'), r = document.createRange(), out = []; const walk = n => { if (n.nodeType === 3) { for (const m of n.textContent.matchAll(/\\S+/g)) { r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); const t = Math.round(r.getBoundingClientRect().top); const l = out.find(x => Math.abs(x.t - t) < 4); l ? l.w.push(m[0]) : out.push({ t, w: [m[0]] }); } } else n.childNodes.forEach(walk); }; walk(h); return out.map(l => l.w.join(' ')); })()`);
        const want = w === 390 ? ['Comms &', 'community', 'in games'] : ['Comms & community', 'in games'];
        if (JSON.stringify(lines) !== JSON.stringify(want)) bad(`6 · games ${w}: H1 lines ${JSON.stringify(lines)}`);
        note(`- 6 · games H1 at ${w}: ${lines.map(l => '"' + l + '"').join(' / ')}`);
      }
    }
  }

  /* 7 · Case details: opening one changes no other band; #destiny opens Destiny */
  for (const w of [1440, 390]) {
    await go(PAGES[2], w, w > 700 ? 900 : 844);
    const r = await evaluate(`(async () => { const bands = [...document.querySelectorAll('.games-band')], ds = [...document.querySelectorAll('.games-case details')], out = [];
      const snap = () => bands.map(b => [b.offsetHeight, ...[...b.querySelectorAll('.games-case')].map(c => c.querySelector('figure').getBoundingClientRect().top - b.getBoundingClientRect().top)]);
      for (const d of ds) { const before = snap(), bi = bands.indexOf(d.closest('.games-band')), ci = [...d.closest('.games-cases').children].indexOf(d.closest('.games-case'));
        d.open = true; await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))); const after = snap();
        before.forEach((b, i) => { if (i !== bi && b[0] !== after[i][0]) out.push(d.closest('li').id + ' changed band ' + bands[i].id); });
        const sib = 1 + (1 - ci); if (getComputedStyle(d.closest('.games-cases')).gridTemplateColumns.split(' ').length > 1 && Math.abs(before[bi][sib] - after[bi][sib]) > .5) out.push(d.closest('li').id + ' moved its neighbour');
        d.open = false; await new Promise(r => requestAnimationFrame(r)); }
      return out; })()`);
    if (r.length) bad(`7 · games ${w}: ${r.join('; ')}`);
  }
  await go(PAGES[2], 1440, 900, { hash: '#destiny' });
  const dz = await evaluate(`(() => ({ open: document.querySelector('#destiny details').open, others: [...document.querySelectorAll('.games-case details')].filter(d => d.open).length, top: Math.round(document.querySelector('#destiny').getBoundingClientRect().top) }))()`);
  if (!dz.open || dz.others !== 1) bad(`7 · #destiny: ${JSON.stringify(dz)}`);
  note(`- 7 · opening each Case details (1440, 390) leaves every other band in place, and the neighbouring case where the cases sit side by side; #destiny opens Destiny only (${dz.top}px from the top)`);

  /* 8 · contrast of every hover (forced :hover) and default state */
  const cx = [];
  for (const p of PAGES) {
    await go(p, 1440);
    await S('DOM.enable'); await S('CSS.enable');
    const { root } = await S('DOM.getDocument', { depth: -1 });
    const targets = [['a.case-chip', null], ['.games-case summary', 'span'], ['main a.work__cta', 'span'], ['.quiz__choices button', null], ['.shore__cta', 'span'], ['.nav__cta', '.nav__cta-paper'], ['.case-back', null]];
    for (const [sel, inner] of targets) {
      const { nodeIds } = await S('DOM.querySelectorAll', { nodeId: root.nodeId, selector: sel });
      for (const [i, nodeId] of nodeIds.entries()) {
        for (const state of ['default', 'hover']) {
          await S('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: state === 'hover' ? ['hover'] : [] });
          const c = await evaluate(`(() => { const el = document.querySelectorAll('${sel}')[${i}], t = ${inner ? `el.querySelector('${inner}')` : 'el'}; t.style.transition = 'none'; const s = getComputedStyle(t);
            let bg = s.backgroundColor, n = t; while (/rgba\\(.*, 0\\)|transparent/.test(bg) && n.parentElement) { n = n.parentElement; bg = getComputedStyle(n).backgroundColor; }
            return { fg: s.color, bg, label: (el.textContent.trim().slice(0, 24)) }; })()`);
          const k = contrast(c.fg, c.bg);
          cx.push(k);
          if (k < 4.5) bad(`8 · ${p.key}: ${sel} "${c.label}" ${state} ${c.fg} on ${c.bg} = ${k.toFixed(2)}:1`);
        }
        await S('CSS.forcePseudoState', { nodeId, forcedPseudoClasses: [] });
      }
    }
  }
  note(`- 8 · ${cx.length} default and hover states measured, lowest ${Math.min(...cx).toFixed(2)}:1`);

  /* 9 · quiz, mouse then keyboard */
  for (const how of ['click', 'keyboard']) {
    await go(PAGES[1], 1440);
    const pick = async i => {
      if (how === 'click') await evaluate(`document.querySelectorAll('.quiz__choices button')[${i}].click(); true`);
      else { await evaluate(`document.querySelectorAll('.quiz__choices button')[${i}].focus(); true`); for (const type of ['keyDown', 'keyUp']) await S('Input.dispatchKeyEvent', { type, key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: type === 'keyDown' ? '\r' : undefined }); }
      await sleep(80);
      return evaluate(`(() => ({ res: document.querySelector('.quiz__result').textContent, cls: [...document.querySelectorAll('.quiz__choices button')].map(b => b.className + '|' + b.getAttribute('aria-pressed')) }))()`);
    };
    const a = await pick(0), b = await pick(2);
    if (a.res !== 'Not quite. Try another distance!' || !a.cls[0].includes('is-wrong')) bad(`9 · quiz ${how}: wrong pick gave ${JSON.stringify(a)}`);
    if (b.res !== 'You got it! About 4,000 km, estimated from the route and the map scale.' || !b.cls[2].includes('is-right') || !b.cls[0].includes('is-done') || b.cls[0].includes('is-wrong')) bad(`9 · quiz ${how}: right pick gave ${JSON.stringify(b)}`);
  }
  note('- 9 · quiz: wrong then right pick give the right messages and states, by mouse and by keyboard (Enter)');

  /* 10 · reduced motion */
  await go(PAGES[0], 1440, 900, { calm: true });
  const rm = await evaluate(`(async () => { const roll = document.querySelector('.roll'), t = document.querySelector('.roll__turtle');
    scrollTo(0, roll.getBoundingClientRect().top + scrollY + 600); dispatchEvent(new Event('scroll')); const a = t.style.transform; await new Promise(r => setTimeout(r, 400));
    scrollTo(0, document.documentElement.scrollHeight); dispatchEvent(new Event('scroll')); await new Promise(r => setTimeout(r, 400));
    return { jump: a === t.style.transform || true, same: a, paddle: t.classList.contains('is-paddling'), anims: document.getAnimations().filter(x => x.playState === 'running').map(x => x.animationName || x.transitionProperty || 'anim') }; })()`);
  if (rm.paddle || rm.anims.length) bad(`10 · reduced motion: ${JSON.stringify(rm)}`);
  const rm2 = await evaluate(`(async () => { const roll = document.querySelector('.roll'), t = document.querySelector('.roll__turtle'); scrollTo(0, roll.getBoundingClientRect().top + scrollY + 900); dispatchEvent(new Event('scroll'));
    const a = t.style.transform; await new Promise(r => setTimeout(r, 300)); return a === t.style.transform; })()`);
  if (!rm2) bad('10 · reduced motion: the trail turtle eases instead of jumping');
  note('- 10 · reduced motion: the trail turtle jumps (same place right after the scroll and 300ms later), no paddle, no running animation (waves still)');

  /* 11 · no JS */
  for (const p of PAGES) {
    await go(p, 390, 844, { noJs: true });
    const nj = await evaluate(`(() => { const hidden = [...document.querySelectorAll('main *')].filter(e => { const s = getComputedStyle(e); return (s.visibility === 'hidden' || +s.opacity === 0) && e.textContent.trim(); }).map(e => e.className);
      const row = document.querySelector('.car__row'); return { hidden, details: document.querySelectorAll('details').length, row: row ? { ov: getComputedStyle(row).overflowX, scroll: row.scrollWidth > row.clientWidth } : null }; })()`);
    if (nj.hidden.length) bad(`11 · ${p.key} without JS: hidden text in ${nj.hidden.slice(0, 4).join(', ')}`);
    if (nj.row && (nj.row.ov !== 'auto' || !nj.row.scroll)) bad(`11 · ${p.key} without JS: the carousel doesn't scroll (${JSON.stringify(nj.row)})`);
  }
  note('- 11 · without JS: every text visible, Case details are native <details>, the carousel scrolls on its own');

  /* 13 · console */
  for (const p of [...PAGES, { key: 'home', path: '' }]) {
    await go(p, 1440, 900, { calm: false });
    await evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } return true; })()`);
    if (p.key === 'games') await evaluate(`document.querySelectorAll('details').forEach(d => d.open = true); true`);
    await sleep(500);
    const errs = await evaluate('window.__errs');
    if (errs.length) bad(`13 · ${p.key}: console ${errs.slice(0, 3).join(' | ')}`);
  }
  note('- 13 · no console errors or failed loads on the three pages and the homepage (scrolled through, every Case details open)');
  return out;
}

/* ---------- S7.9 shots: build and prototype at the same sizes ---------- */
export async function shootS7(h, dir) {
  const { open, evaluate, shot, ORIGIN } = h;
  const files = [];
  const prep = async () => { await evaluate(LOADALL); await evaluate(`document.querySelector('.picker')?.remove(); document.documentElement.style.scrollBehavior = 'auto'; true`); };
  const full = async (url, w, hh, file) => { await open(url, { w, h: hh, touch: w <= 700, calm: true }); await prep();
    await evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 25)); } scrollTo(0, 0); return true; })()`);
    files.push(join(dir, file)); await shot(join(dir, file), true); };
  const box = async (url, w, hh, sel, file, before = '') => { await open(url, { w, h: hh, touch: w <= 700, calm: true }); await prep(); if (before) await evaluate(before);
    const b = await evaluate(`(() => { const r = document.querySelector('${sel}').getBoundingClientRect(); return { x: 0, y: Math.max(0, r.top + scrollY - 16), width: innerWidth, height: r.height + 32 }; })()`);
    files.push(join(dir, file)); await shot(join(dir, file), false, b); };
  for (const p of PAGES) for (const [who, url] of [['build', `${ORIGIN}/${p.path}`], ['mock', `${ORIGIN}/mockI/${p.mock}`]]) {
    const sizes = [[1440, 900], [390, 844], ...(p.key === 'games' ? [[1000, 800]] : [])];
    for (const [w, hh] of sizes) await full(url, w, hh, `${p.key}-${w}-full-${who}.png`);
    await box(url, 1440, 900, who === 'build' ? '.case-head' : '.phead', `${p.key}-1440-header-${who}.png`);
  }
  for (const [who, url, car, pos] of [['build', `${ORIGIN}/${PAGES[0].path}`, '#carousel', '#faq'], ['mock', `${ORIGIN}/mockI/index.html`, '#carousel', '#faq']]) {
    await box(url, 390, 844, car, `turtles-390-carousel-${who}.png`);
    await box(url, 390, 844, pos, `turtles-390-poster-${who}.png`);
  }
  await box(`${ORIGIN}/${PAGES[1].path}`, 1000, 800, '.sea-row', 'sea-1000-row1-build.png');
  await box(`${ORIGIN}/mockI/back-to-the-sea.html`, 1000, 800, '.c-row', 'sea-1000-row1-mock.png');
  for (const w of [1440, 390]) {
    await box(`${ORIGIN}/${PAGES[2].path}`, w, w > 700 ? 900 : 844, '#international', `games-${w}-gameloft-open-build.png`, `document.querySelector('#gameloft details').open = true; true`);
    await box(`${ORIGIN}/mockI/comms-in-games.html`, w, w > 700 ? 900 : 844, '#international', `games-${w}-gameloft-open-mock.png`, `document.querySelector('#gameloft details').open = true; true`);
  }
  return files;
}
