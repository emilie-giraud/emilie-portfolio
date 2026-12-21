// Sprint 8 size review: every page in every language (EN as the baseline) at ten widths.
// Called by tools/shoot.mjs (--s8, --s8-shots), which owns Chrome. h = { open, evaluate, shot, ORIGIN, sleep }
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

export const LANGS = ['en', 'fr', 'es', 'ca'];
const PAGES = [['home', ''], ['turtles', 'work/sea-turtles/'], ['sea', 'work/back-to-the-sea/'], ['games', 'work/communications-in-games/'], ['lab', 'work/content-lab/'], ['naxos', 'work/naxos-wild-crew/']];
const url = (path, l) => l === 'en' ? path : path ? `${path}${l}/` : `${l}/`;
const WIDTHS = [1440, 1280, 1060, 1000, 860, 768, 700, 430, 390, 360];
const LOADALL = `(async () => { for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; }); } return true; })()`;

// run in the page: everything that doesn't fit
const PROBE = `(async () => {
  const out = [], W = document.documentElement.clientWidth, label = e => (e.className && typeof e.className === 'string' ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase()) + ' "' + e.textContent.trim().replace(/\\s+/g, ' ').slice(0, 28) + '"';
  if (document.documentElement.scrollWidth > W) out.push('page scrolls sideways (' + document.documentElement.scrollWidth + ' > ' + W + ')');
  const r = document.createRange();
  const shown = e => { for (let n = e; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; };
  // text that runs out of the box that clips it (overflow or clip-path) or out of the window
  for (const e of document.querySelectorAll('body *')) {
    if (!['P','H1','H2','H3','H4','H5','SPAN','A','BUTTON','LI','SUMMARY','FIGCAPTION','STRONG','EM','TIME','B','I','LABEL','SMALL'].includes(e.tagName)) continue;
    const t = [...e.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim()); if (!t.length || !shown(e) || e.closest('.visually-hidden, [aria-hidden="true"] svg, details:not([open]) > :not(summary), .nav__sheet:not(.is-open)')) continue;
    let box = null; for (let n = e.parentElement; n && n !== document.body; n = n.parentElement) { const s = getComputedStyle(n); if (s.overflowX !== 'visible' || s.clipPath !== 'none') { box = n.getBoundingClientRect(); break; } }
    for (const n of t) { r.selectNodeContents(n); for (const q of r.getClientRects()) {
      if (q.width < 1) continue;
      if (q.right > W + 1 || q.left < -1) { out.push('off the window: ' + label(e)); break; }
      if (box && (q.right > box.right + 1.5 || q.left < box.left - 1.5) && !e.closest('.car__row, .nav__langs')) { out.push('clipped: ' + label(e) + ' (' + Math.round(q.right - box.right) + 'px)'); break; } } }
  }
  // one-line labels: tags, buttons, tabs, chips (a second line means the label didn't fit)
  for (const e of document.querySelectorAll('.nav__cta-paper, .nav__links > li > a, .nav__work-btn, .choice__paper, .work__cta span, .experience__cta span, .shore__cta span, .games-case summary span, .case-chip, .games-co span, .help__word span, .help__skills li, .wildlife__pills li, .wildlife__tabs span, .work__tag span, .experience__tag span, .wildlife__tag-paper, .case-call span, .work__call span, .quiz__choices button, .nav__langs a, .case-back')) {
    if (!shown(e) || !e.getClientRects().length) continue;
    if (e.matches('.work__tag span') && document.documentElement.lang !== 'en' && W <= 430) continue;   // allowed: the translated section tag wraps on phones (ES, CA)
    const lh = parseFloat(getComputedStyle(e).lineHeight) || parseFloat(getComputedStyle(e).fontSize) * 1.25;
    // lines of text only (an arrow svg or an icon sits a little higher than the words)
    const tops = []; const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); for (let n; (n = tw.nextNode());) { if (!n.textContent.trim()) continue; r.selectNodeContents(n); for (const q of r.getClientRects()) if (q.width > 1 && !tops.some(t => Math.abs(t - q.top) < lh * .5)) tops.push(q.top); }
    if (tops.length > 1 && !e.matches('.case-chip, .help__skills li, .wildlife__pills li') ) out.push('label on ' + tops.length + ' lines: ' + label(e));
    if (e.matches('.case-chip, .help__skills li, .wildlife__pills li') && tops.length > 2) out.push('chip on ' + tops.length + ' lines: ' + label(e));
  }
  // the bar: one row, nothing overlapping (desktop)
  const bar = document.querySelector('.nav__bar');
  if (bar && W > 1060) {
    const items = [...bar.querySelectorAll(':scope > .nav__logo, :scope > .nav__cta, :scope > .nav__links > li, :scope > .nav__langs--bar')].filter(shown).map(e => [e, e.getBoundingClientRect()]);
    for (let i = 0; i < items.length; i++) for (let j = i + 1; j < items.length; j++) { const a = items[i][1], b = items[j][1]; if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) out.push('nav overlap: ' + label(items[i][0]) + ' / ' + label(items[j][0])); }
    if (bar.getBoundingClientRect().height > 66) out.push('nav bar on two rows (' + Math.round(bar.getBoundingClientRect().height) + 'px)');
  }
  // the hero labels: inside the hero, apart from each other
  const ch = [...document.querySelectorAll('.choice')].filter(shown).map(e => e.getBoundingClientRect()), hero = document.querySelector('.hero');
  if (ch.length === 2) { const [a, b] = ch; if (a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom) out.push('hero labels overlap');
    const h = hero.getBoundingClientRect(); for (const c of ch) if (c.left < h.left - 1 || c.right > h.right + 1) out.push('hero label outside the hero'); }
  // captions and headings never covered by a picture (top-most element at their centre); not while a nav sheet is open over the page
  if (!document.querySelector('.nav__sheet.is-open')) for (const el of document.querySelectorAll('main figcaption, main h1, main h2, main h3, main .case-lead, .work__big, .work__text')) {
    if (!shown(el) || !el.getClientRects().length || el.closest('details:not([open])')) continue;
    el.scrollIntoView({ block: 'center' }); await new Promise(r => requestAnimationFrame(r));
    const q = el.getBoundingClientRect(), x = q.left + q.width / 2, y = q.top + q.height / 2; if (y < 70 || y > innerHeight) continue;
    const t = document.elementFromPoint(x, y); if (t && !el.contains(t) && !t.contains(el) && (t.tagName === 'IMG' || t.closest('figure, .case-call, .work__call, .roll__turtle')) && !(t.closest('figure') && t.closest('figure').contains(el))) out.push('covered: ' + label(el));
  }
  scrollTo(0, 0);
  return [...new Set(out)];
})()`;

export async function runS8(h) {
  const { open, evaluate, ORIGIN, sleep, S } = h;
  // console errors and failed loads (a script that 404s would silently drop the page's behaviour)
  await S('Page.addScriptToEvaluateOnNewDocument', { source: "window.__errs = []; addEventListener('error', e => { const t = e.target; window.__errs.push(t && t !== window ? 'failed to load ' + (t.src || t.href) : String(e.message)); }, true); const ce = console.error; console.error = (...a) => { window.__errs.push(a.join(' ')); ce(...a); };" });
  const out = { issues: [], notes: [], table: [] };
  const gen = spawnSync(process.execPath, [join(import.meta.dirname, 'localize.mjs'), '--check'], { encoding: 'utf8' });
  if (gen.status !== 0) out.issues.push('localize --check: ' + gen.stdout.trim().split('\n').slice(0, 6).join(' | ')); else out.notes.push('- `localize --check`: every language complete, every page up to date');
  for (const l of LANGS) for (const [key, path] of PAGES) {
    const row = { l, key, n: 0 };
    for (const w of WIDTHS) {
      await open(`${ORIGIN}/${url(path, l)}`, { w, h: w <= 700 ? 844 : 900, touch: w <= 1024 && w !== 1000, calm: true });
      await evaluate(LOADALL);
      if (key === 'games') await evaluate(`document.querySelectorAll('details').forEach(d => d.open = true); true`);
      const found = await evaluate(PROBE);
      for (const f of found) { out.issues.push(`${l} ${key} ${w}px: ${f}`); row.n++; }
      if (w === 1440) for (const e of (await evaluate('window.__errs')) || []) { out.issues.push(`${l} ${key}: console: ${e}`); row.n++; }
      // and with a sheet open (the menu on phones and tablets, the work panel on desktop)
      if (key === 'home' || key === 'turtles') {
        const opened = await evaluate(`(() => { const b = document.querySelector(innerWidth > 1060 ? '.nav__work-btn' : '.nav__menu'); if (!b || !b.offsetParent) return false; b.click(); return true; })()`);
        if (opened) { await sleep(500); for (const f of await evaluate(PROBE)) { out.issues.push(`${l} ${key} ${w}px (sheet open): ${f}`); row.n++; } }
      }
    }
    out.table.push(row);
  }
  out.notes.push(`- ${LANGS.length * PAGES.length} pages × ${WIDTHS.length} widths (${WIDTHS.join(', ')}): page width, text clipped or off the window, one-line labels (tags, buttons, chips), the bar on one row, hero labels, captions and headings uncovered; the work panel (desktop) or menu sheet open on the homepage and a case page; no console error or failed load`);
  return out;
}

export async function shootS8(h, dir) {
  const { open, evaluate, shot, ORIGIN } = h, files = [];
  for (const l of LANGS) for (const [key, path] of PAGES) for (const [w, hh] of [[1440, 900], [390, 844]]) {
    await open(`${ORIGIN}/${url(path, l)}`, { w, h: hh, touch: w <= 700, calm: true }); await evaluate(LOADALL);
    await evaluate(`(async () => { for (let y = 0; y < document.documentElement.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 20)); } scrollTo(0, 0); return true; })()`);
    const f = join(dir, `${key}-${w}-${l}.png`); files.push(f); await shot(f, true);
  }
  return files;
}
