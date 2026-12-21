// The French, Spanish and Catalan pages (Sprint 8), generated from the English ones. No step at runtime: the output is plain HTML,
// committed like the rest of site/ (as tools/sync_partials.mjs does for the shared nav and shore).
//
//   node tools/localize.mjs           write site/<lang>/index.html and site/work/<page>/<lang>/index.html (her live addresses)
//   node tools/localize.mjs --check   only report: missing translations, and pages that are out of date (exit 1 if any)
//   node tools/localize.mjs --list    print every English unit (for translating), as JSON
//
// Translations: i18n/<lang>.json = { "hers": { <English unit>: <translation> }, "drafted": { … } }.
//   hers    = taken from Emilie's own translations on her live site (her words);
//   drafted = written for this site where her site has no translation (new copy, or copy she reworded): to confirm with her.
// A unit is either a text block or an attribute:
//   - text block: the content of an element whose content is only text and inline elements (strong, em, i, b, br, span, a, time…),
//     with the inline tags written as numbered placeholders: "she weighed <0>43 kg</0> and" → "elle pesait <0>43 kg</0> et";
//     a self-closing placeholder (<1/>) is an svg or a br, kept where the translation puts it.
//   - attribute: "@" + its value, for alt, aria-label, title, meta description, data-retry/success/answer, data-copied/selected.
// Links: every relative URL is re-pointed from the new file's place; links to another page go to that page in the same language.
// The language group: <a hreflang> links, the current one aria-current="true".
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { join, dirname, relative, resolve, posix } from 'node:path';

const ROOT = resolve(import.meta.dirname, '..'), SITE = join(ROOT, 'site');
export const LANGS = ['fr', 'es', 'ca'];
const LOCALES = { en: 'en_GB', fr: 'fr_FR', es: 'es_ES', ca: 'ca_ES' };   // og:locale
export const PAGES = ['index.html', 'work/sea-turtles/index.html', 'work/back-to-the-sea/index.html', 'work/communications-in-games/index.html', 'work/content-lab/index.html', 'work/naxos-wild-crew/index.html'];
// where a page lives in a language: home → <lang>/, a case page → work/<page>/<lang>/ (as on her live site)
export const localPath = (page, lang) => lang === 'en' ? page : page === 'index.html' ? `${lang}/index.html` : page.replace(/index\.html$/, `${lang}/index.html`);
const mode = process.argv.includes('--check') ? 'check' : process.argv.includes('--list') ? 'list' : 'write';

const INLINE = new Set(['a', 'strong', 'em', 'i', 'b', 'br', 'span', 'time', 'small', 'sup', 'sub', 'abbr', 'svg']);
const VOID = new Set(['meta', 'link', 'img', 'br', 'input', 'source', 'hr', 'area', 'base', 'col', 'embed', 'track', 'wbr', 'path', 'circle', 'ellipse', 'rect', 'polygon', 'line']);
const ATTRS = ['alt', 'aria-label', 'title', 'data-retry', 'data-success', 'data-answer', 'data-copied', 'data-selected'];

/* ---------- a small parser for our own (well-formed) HTML: elements with their source ranges ---------- */
function parse(html) {
  const root = { tag: '#root', kids: [], start: 0, inner: 0, innerEnd: html.length };
  const stack = [root];
  const re = /<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1>|<\/([a-zA-Z0-9-]+)\s*>|<([a-zA-Z0-9-]+)((?:[^>"']|"[^"]*"|'[^']*')*?)(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(html))) {
    const top = stack[stack.length - 1];
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) { top.kids.push({ tag: m[1].toLowerCase(), raw: true, start: m.index, end: re.lastIndex, kids: [] }); continue; }
    if (m[2]) {
      const tag = m[2].toLowerCase();
      for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === tag) { const el = stack[i]; el.innerEnd = m.index; el.end = re.lastIndex; stack.length = i; break; }
      continue;
    }
    if (m[3]) {
      const tag = m[3].toLowerCase(), el = { tag, attrs: m[4], start: m.index, inner: re.lastIndex, kids: [], parent: top };
      top.kids.push(el);
      if (m[5] || VOID.has(tag)) { el.end = el.innerEnd = re.lastIndex; el.void = true; }
      else stack.push(el);
      continue;
    }
    top.kids.push({ text: m[6], start: m.index, end: re.lastIndex });
  }
  return root;
}
const hasText = el => el.text !== undefined ? /\S/.test(el.text) : el.tag !== 'svg' && el.kids.some(hasText);
const inlineOnly = el => el.kids.every(k => k.text !== undefined || (INLINE.has(k.tag) && (k.tag === 'svg' || inlineOnly(k))));
// the text blocks: outermost elements with text whose content is inline only
function blocks(el, out = []) {
  for (const k of el.kids) {
    if (k.text !== undefined || k.raw || k.tag === 'svg') continue;
    if (!k.void && hasText(k) && inlineOnly(k)) out.push(k);   // outermost: its parent didn't qualify
    else blocks(k, out);
  }
  return out;
}
// a block's content as a unit with placeholders, plus the tags to put back
function toUnit(html, el) {
  const tags = [];
  const walk = e => e.kids.map(k => {
    if (k.text !== undefined) return k.text;
    const i = tags.length;
    if (k.tag === 'svg' || k.void) { tags.push({ open: html.slice(k.start, k.end) }); return `<${i}/>`; }
    tags.push({ open: html.slice(k.start, k.inner), close: html.slice(k.innerEnd, k.end) });
    return `<${i}>${walk(k)}</${i}>`;
  }).join('');
  const unit = walk(el);
  // peel wrappers that hold the whole text (a torn span, a trailing arrow svg) so the key is the words themselves
  let core = norm(unit), pre = '', post = '', m;
  for (;;) {
    if ((m = core.match(/^<(\d+)>([\s\S]*)<\/\1>$/)) && balanced(m[2])) { pre += `<${m[1]}>`; post = `</${m[1]}>` + post; core = m[2].trim(); continue; }
    if ((m = core.match(/^([\s\S]*?)\s*<(\d+)\/>$/)) && /\S/.test(m[1])) { post = `<${m[2]}/>` + post; core = m[1]; continue; }
    if ((m = core.match(/^<(\d+)\/>\s*([\s\S]+)$/))) { pre += `<${m[1]}/>`; core = m[2]; continue; }
    break;
  }
  return { unit: core, pre, post, lead: unit.match(/^\s*/)[0], trail: unit.match(/\s*$/)[0], tags };
}
// true when every <n> in s is closed by its </n> inside s (so peeling the outer pair kept the markup whole)
function balanced(s) {
  const st = [];
  for (const m of s.matchAll(/<(\/?)(\d+)>/g)) { if (!m[1]) st.push(m[2]); else if (st.pop() !== m[2]) return false; }
  return !st.length;
}
const norm = s => s.replace(/\s+/g, ' ').trim();
const fromUnit = (t, tags) => t.replace(/<(\d+)\/>/g, (_, i) => tags[i].open).replace(/<(\d+)>/g, (_, i) => tags[i].open).replace(/<\/(\d+)>/g, (_, i) => tags[i].close);

/* ---------- one page in one language ---------- */
async function localize(page, lang, dict, missing) {
  const src = await readFile(join(SITE, page), 'utf8');
  const t = key => { const v = dict.hers[key] ?? dict.drafted[key]; if (v === undefined) missing.add(key); return v; };
  const apply = (html, edits) => { edits.sort((x, y) => y[0] - x[0]); for (const [s, e, v] of edits) html = html.slice(0, s) + v + html.slice(e); return html; };
  // pass 1: attributes and relative URLs, inside every start tag
  const tree = parse(src), edits = [];
  const from = posix.dirname(page), to = posix.dirname(localPath(page, lang));
  const reURL = u => {
    if (/^(?:[a-z]+:|#|\/\/)/i.test(u) || u === '') return u;
    const [path, hash = ''] = u.split('#');
    let abs = posix.normalize(posix.join(from, path || '.'));
    if (path === '' ) return u;
    const isPage = path.endsWith('/') || path === './' || path === '.' || /index\.html$/.test(path);
    if (isPage) { const p = posix.join(abs.replace(/\/?index\.html$/, ''), 'index.html').replace(/^\.\//, ''); if (PAGES.includes(p)) abs = posix.dirname(localPath(p, lang)) + '/'; }
    let r = posix.relative(to, abs) || '.';
    if (isPage || abs.endsWith('/')) r = (r === '.' ? '.' : r) + '/';
    if (r === './') r = './';
    return r.replace(/^\.\/(?=.)/, '').replace(/\/\/$/, '/') + (hash ? '#' + hash : '');
  };
  (function tagsOf(el) {
    for (const k of el.kids) {
      if (k.text !== undefined || k.raw) continue;
      if (k.attrs) {
        let a = k.attrs;
        a = a.replace(/(\s)(href|src|srcset|imagesrcset|poster)="([^"]*)"/g, (m, s, n, v) => `${s}${n}="${/srcset/.test(n) ? v.split(',').map(x => { const [u, ...d] = x.trim().split(/\s+/); return [reURL(u), ...d].join(' '); }).join(', ') : reURL(v)}"`);
        a = a.replace(new RegExp(`(\\s)(${ATTRS.join('|')})="([^"]*)"`, 'g'), (m, s, n, v) => { if (!/[A-Za-zÀ-ÿ]/.test(v)) return m; const x = t('@' + norm(v.replace(/&amp;/g, '&'))); return x === undefined ? m : `${s}${n}="${x.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}"`; });
        if (k.tag === 'meta' && /name="description"/.test(a)) a = a.replace(/content="([^"]*)"/, (m, v) => { const x = t('@' + norm(v)); return x === undefined ? m : `content="${x.replace(/"/g, '&quot;')}"`; });
        // link previews (Open Graph): the same title and description as the page's <title> and meta description,
        // this page's address in that language, the picture in that language when there is one (home-fr.jpg…), and the locale
        if (k.tag === 'meta' && /property="og:/.test(a)) {
          const prop = a.match(/property="og:([^"]+)"/)[1];
          a = a.replace(/content="([^"]*)"/, (m, v) => {
            if (prop === 'title') { const x = t(norm(v)); return x === undefined ? m : `content="${x.replace(/"/g, '&quot;')}"`; }
            if (prop === 'description') { const x = t('@' + norm(v)); return x === undefined ? m : `content="${x.replace(/"/g, '&quot;')}"`; }
            if (prop === 'url') return `content="${v.match(/^https:\/\/[^/]+\//)[0]}${posix.dirname(localPath(page, lang))}/"`;
            if (prop === 'image') { const there = v.replace(/-en\.jpg$/, `-${lang}.jpg`); return existsSync(join(SITE, there.replace(/^https:\/\/[^/]+\//, ''))) ? `content="${there}"` : m; }
            if (prop === 'locale') return `content="${LOCALES[lang]}"`;
            if (prop === 'locale:alternate') return v === LOCALES[lang] ? `content="${LOCALES.en}"` : m;   // the other three
            return m;
          });
        }
        // the language group: links to this page in each language, the current one marked
        // and the <link rel="alternate" hreflang> in the head: this same page in that language
        if (/hreflang="/.test(a)) {
          const l = a.match(/hreflang="([^"]+)"/)[1];
          const there = posix.dirname(localPath(page, l === 'x-default' ? 'en' : l));
          a = a.replace(/\shref="[^"]*"/, ` href="${(posix.relative(to, there) || '.') + '/'}"`.replace('"./"', '"./"'));
          if (k.tag === 'a') { a = a.replace(/\saria-current="[^"]*"/, ''); if (l === lang) a += ' aria-current="true"'; }
        }
        if (k.tag === 'html') a = a.replace(/lang="en"/, `lang="${lang}"`);
        if (a !== k.attrs) edits.push([k.start + 1 + k.tag.length, k.start + 1 + k.tag.length + k.attrs.length, a]);
      }
      tagsOf(k);
    }
  })(tree);
  // script and style elements are kept whole by the parser: re-point their src here
  for (const m of src.matchAll(/<script\b([^>]*?)\ssrc="([^"]*)"/g)) {
    const at = m.index + m[0].length - m[2].length - 1;
    edits.push([at, at + m[2].length, reURL(m[2])]);
  }
  const mid = apply(src, edits);
  // pass 2: the text blocks, on the re-pointed HTML (so a block's inner tags keep their new links)
  const tree2 = parse(mid), edits2 = [];
  for (const b of blocks(tree2)) {
    const { unit, pre, post, lead, trail, tags } = toUnit(mid, b);
    if (!/[A-Za-zÀ-ÿ]/.test(unit.replace(/<\/?\d+\/?>/g, ''))) continue;   // numbers, symbols: unchanged
    const v = t(unit);
    if (v !== undefined) edits2.push([b.inner, b.innerEnd, lead + fromUnit(pre + v + post, tags) + trail]);
  }
  const out = apply(mid, edits2);
  // the note goes after the doctype (nothing may come before it)
  return out.replace(/^(<!doctype html>\r?\n)/i, `$1<!-- Generated by tools/localize.mjs from ${page} and i18n/${lang}.json: edit those, not this file -->\n`);
}

/* ---------- run ---------- */
if (mode === 'list') {
  const units = new Set();
  for (const page of PAGES) {
    const src = await readFile(join(SITE, page), 'utf8'), tree = parse(src);
    for (const b of blocks(tree)) { const { unit } = toUnit(src, b); if (/[A-Za-zÀ-ÿ]/.test(unit.replace(/<\/?\d+\/?>/g, ''))) units.add(unit); }
    for (const m of src.matchAll(new RegExp(`\\s(?:${ATTRS.join('|')})="([^"]*)"`, 'g'))) if (/[A-Za-zÀ-ÿ]/.test(m[1])) units.add('@' + norm(m[1].replace(/&amp;/g, '&')));
    const d = src.match(/<meta name="description" content="([^"]*)"/); if (d) units.add('@' + norm(d[1]));
  }
  console.log(JSON.stringify([...units], null, 1));
} else {
  let problems = 0;
  for (const lang of LANGS) {
    const f = join(ROOT, 'i18n', `${lang}.json`);
    const dict = existsSync(f) ? JSON.parse(await readFile(f, 'utf8')) : { hers: {}, drafted: {} };
    dict.hers ??= {}; dict.drafted ??= {};
    const missing = new Set();
    for (const page of PAGES) {
      const html = await localize(page, lang, dict, missing), dest = join(SITE, localPath(page, lang));
      const old = existsSync(dest) ? await readFile(dest, 'utf8') : null;
      if (old !== html) {
        if (mode === 'check') { problems++; console.log(`out of date: ${relative(SITE, dest)}`); }
        else { await mkdir(dirname(dest), { recursive: true }); await writeFile(dest, html); console.log(`wrote ${relative(SITE, dest)}`); }
      }
    }
    if (missing.size) { problems += missing.size; console.log(`${lang}: ${missing.size} missing translation(s):`); for (const k of missing) console.log('  ' + JSON.stringify(k)); }
  }
  if (!problems) console.log('every language is complete and up to date');
  if (mode === 'check' && problems) process.exit(1);
}
