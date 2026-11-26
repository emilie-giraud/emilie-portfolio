// Review screenshots + automatic layout checks, no dependencies (Node 22+, Google Chrome).
// Usage (from website/):  node tools/shoot.mjs sprint-2/pass-1
// Writes screenshots/<sprint>/<pass>/*.png and REPORT.md (one folder per review pass)
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join, extname, resolve, isAbsolute } from 'node:path';
import { runS6, shootS6 } from './s6.mjs';
import { runS7, shootS7 } from './s7.mjs';
import { runS8, shootS8 } from './s8.mjs';
import { tmpdir } from 'node:os';

const ROOT = resolve(import.meta.dirname, '..');
const SPRINT = process.argv[2] || 'sprint-1/pass-1';
// HOME_PAGE=fr/ (es/, ca/): run the homepage checks on a translated homepage (Sprint 8 size review); the mock comparisons stay English
const HOME_PAGE = process.env.HOME_PAGE || '';
// --s6: only the Sprint 6 checks (quick, between steps); --shots: also write the S6.8 shots to reference/screenshots/v9-*.png
// --s7: only the Sprint 7 checks (the case pages); --s7-shots: also the S7.9 shots (build + prototype) into the pass folder
const S7_ONLY = process.argv.includes('--s7') || process.argv.includes('--s7-shots'), S7_SHOTS = process.argv.includes('--s7-shots');
// --s8: the Sprint 8 size review (every page in every language); --s8-shots: also full-page shots per language
const S8_ONLY = process.argv.includes('--s8') || process.argv.includes('--s8-shots'), S8_SHOTS = process.argv.includes('--s8-shots');
const S6_ONLY = process.argv.includes('--s6'), S6_PEEK = process.argv.includes('--peek'), S6_SHOTS = process.argv.includes('--shots') || S6_PEEK;   // --peek: the S6.8 shots into the pass folder (drafts)
const OUT = join(ROOT, 'screenshots', SPRINT);
// SITE=<folder>: test a snapshot of site/ (e.g. one commit, via git archive) while site/ keeps changing
const SITE = process.env.SITE ? resolve(process.env.SITE) : join(ROOT, 'site');
const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome',
].find(existsSync);

// name, width, height, touch (no hover)
const VIEWPORTS = [
  ['phone-360x740', 360, 740, true],
  ['phone-390x844', 390, 844, true],
  ['phone-430x932', 430, 932, true],
  ['phone-landscape-740x360', 740, 360, true],
  ['small-window-720x900', 720, 900, false],
  ['tablet-768x1024', 768, 1024, true],
  ['tablet-860x1000', 860, 1000, true],
  ['tablet-1024x768', 1024, 768, true],
  ['laptop-960x600', 960, 600, false],
  ['laptop-1024x640', 1024, 640, false],
  ['laptop-1280x720', 1280, 720, false],
  ['laptop-1366x768', 1366, 768, false],
  ['desktop-1440x900', 1440, 900, false],
  ['desktop-1536x864', 1536, 864, false],
  ['desktop-1920x1080', 1920, 1080, false],
  ['desktop-2560x1440', 2560, 1440, false],
];

/* ---------- tiny static server for site/ and reference/prototype ---------- */
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.txt': 'text/plain' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  // /mock/ = the hero/nav mock (v4), /mock7/ = the approved Trail mock (v7, line through the stops), /mock8/ = the approved v8 mock (nav, help, wildlife)
  // /mock9/ = the v9 mock (Sprint 6: Wildlife photos, Selected work, the shore, hero swipe)
  // /mockI/ = the approved interior prototype (Sprint 7: the three case pages)
  if (p.startsWith('/mockI/')) { p = p.slice(6); const b = join(ROOT, 'reference', 'prototype-interior'); try { const body = await readFile(join(b, p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' }); res.end(body); } catch { res.writeHead(404); res.end(); } return; }
  const base = p.startsWith('/mock/') ? join(ROOT, 'reference', 'prototype') : p.startsWith('/mock7/') ? join(ROOT, 'reference', 'prototype-v7') : p.startsWith('/mock8/') ? join(ROOT, 'reference', 'prototype-v8') : p.startsWith('/mock9/') ? join(ROOT, 'reference', 'prototype-v9') : SITE;
  if (p.startsWith('/mock/')) p = p.slice(5);
  else if (p.startsWith('/mock7/') || p.startsWith('/mock8/') || p.startsWith('/mock9/')) p = p.slice(6);
  if (p.endsWith('/')) p += 'index.html';
  try {
    const body = await readFile(join(base, p));
    res.writeHead(200, { 'content-type': TYPES[extname(p)] || 'application/octet-stream' });
    res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const ORIGIN = `http://127.0.0.1:${server.address().port}`;

/* ---------- Chrome over the DevTools protocol ---------- */
const profile = join(tmpdir(), 'emilie-shoot-' + Date.now());
const chrome = spawn(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--hide-scrollbars', '--no-first-run', '--no-default-browser-check', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((ok, fail) => {
  let buf = '';
  chrome.stderr.on('data', d => { buf += d; const m = buf.match(/ws:\/\/[^\s]+/); if (m) ok(m[0]); });
  setTimeout(() => fail(new Error('Chrome did not start')), 15000);
});
const ws = new WebSocket(wsUrl);
await new Promise(r => ws.addEventListener('open', r, { once: true }));
let id = 0; const pending = new Map(); const waiters = [];
ws.addEventListener('message', ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pending.has(m.id)) { const { ok, fail } = pending.get(m.id); pending.delete(m.id); m.error ? fail(new Error(m.error.message)) : ok(m.result); }
  else if (m.method) for (const w of [...waiters]) if (w.method === m.method) { waiters.splice(waiters.indexOf(w), 1); w.ok(m.params); }
});
// every call gets a time limit, so one unanswered call fails the run instead of stalling it forever
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => {
  const i = ++id, t = setTimeout(() => { pending.delete(i); fail(new Error(`${method} got no answer in 60s`)); }, 60000);
  pending.set(i, { ok: v => { clearTimeout(t); ok(v); }, fail: e => { clearTimeout(t); fail(e); } });
  ws.send(JSON.stringify({ id: i, method, params, sessionId }));
});
const once = (method, ms = 30000) => new Promise((ok, fail) => {
  const w = { method, ok: v => { clearTimeout(t); ok(v); } }, t = setTimeout(() => { waiters.splice(waiters.indexOf(w), 1); fail(new Error(`${method} never came (${ms / 1000}s)`)); }, ms);
  waiters.push(w);
});
const sleep = ms => new Promise(r => setTimeout(r, ms));

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S('Page.enable');
await S('Runtime.enable');
const evaluate = async expr => (await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

async function open(url, { w, h, touch, calm = false, noJs = false, dpr = 1 }) {
  console.log(new Date().toISOString().slice(11, 19), 'open', url, w, h, touch ? 'touch' : '');
  await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: touch && w <= 1024 });
  await S('Emulation.setTouchEmulationEnabled', touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: calm ? 'reduce' : 'no-preference' }, ...(touch ? [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }, { name: 'any-hover', value: 'none' }] : [])] });
  await S('Emulation.setScriptExecutionDisabled', { value: noJs });
  // a URL that only adds a #hash to the current page is a same-page jump: no load event, so go through a blank page first
  if (url.includes('#')) { const blank = once('Page.loadEventFired'); await S('Page.navigate', { url: 'about:blank' }); await blank; }
  const loaded = once('Page.loadEventFired');
  await S('Page.navigate', { url });
  await loaded;
  if (!noJs) await evaluate('document.fonts.ready.then(() => true)');
  await sleep(400);
}
async function shot(file, full = false, clip = null) {
  const opts = { format: 'png' };
  if (clip) { opts.clip = { ...clip, scale: 1 }; opts.captureBeyondViewport = true; }
  else if (full) {
    const { cssContentSize } = await S('Page.getLayoutMetrics');
    opts.clip = { x: 0, y: 0, width: cssContentSize.width, height: Math.max(cssContentSize.height, 10), scale: 1 };
    opts.captureBeyondViewport = true;
  }
  const { data } = await S('Page.captureScreenshot', opts);
  const buf = Buffer.from(data, 'base64');
  await writeFile(isAbsolute(file) ? file : join(OUT, file), buf);
  return buf;
}

/* ---------- PNG decoding (8-bit RGB/RGBA, no dependencies) for pixel measurements ---------- */
function decodePng(buf) {
  let pos = 8, w, h, ct; const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos), type = buf.toString('ascii', pos + 4, pos + 8), d = buf.subarray(pos + 8, pos + 8 + len);
    if (type === 'IHDR') { w = d.readUInt32BE(0); h = d.readUInt32BE(4); ct = d[9]; }
    else if (type === 'IDAT') idat.push(d);
    pos += 12 + len;
  }
  const bpp = ct === 6 ? 4 : 3, raw = inflateSync(Buffer.concat(idat)), stride = w * bpp, px = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) {
    const f = raw[y * (stride + 1)], src = y * (stride + 1) + 1, o = y * stride;
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? px[o + x - bpp] : 0, b = y ? px[o - stride + x] : 0, c = x >= bpp && y ? px[o - stride + x - bpp] : 0, v = raw[src + x];
      let r = v;
      if (f === 1) r = v + a; else if (f === 2) r = v + b; else if (f === 3) r = v + ((a + b) >> 1);
      else if (f === 4) { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); r = v + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      px[o + x] = r & 255;
    }
  }
  return { w, h, at: (x, y) => { const i = y * stride + x * bpp; return [px[i], px[i + 1], px[i + 2]]; } };
}
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]);
// rows (in CSS px, from the top of the image) where pixels inside the column range match `isInk`
function inkSpan(img, x0, x1, isInk, scale = 2) {
  let top = -1, bottom = -1;
  for (let y = 0; y < img.h; y++) for (let x = Math.max(0, Math.round(x0 * scale)); x < Math.min(img.w, Math.round(x1 * scale)); x++)
    if (isInk(img.at(x, y))) { if (top < 0) top = y; bottom = y + 1; break; }
  return top < 0 ? null : [top / scale, bottom / scale];
}
// column ranges of the nav items, for the build or the mock
const NAV_RECTS = `(() => {
  const q = s => [...document.querySelectorAll(s)].find(e => e.getClientRects().length && e.getBoundingClientRect().width);
  const cols = e => { const r = e.getBoundingClientRect(); return [r.left, r.right]; };
  const firstChar = a => { const n = [...a.childNodes].find(c => c.nodeType === 3) || a.firstChild.firstChild; const rg = document.createRange(); rg.setStart(n, 0); rg.setEnd(n, 1); return cols(rg); };
  const mock = !!document.querySelector('.stage');
  const items = { wordmark: cols(q(mock ? '.logo .wm' : '.nav__wordmark')), sticker: cols(q(mock ? '.logo img' : '.nav__sticker')), tag: cols(q(mock ? '.connect span' : '.nav__cta-paper')) };
  for (const a of document.querySelectorAll(mock ? '.links a:not(.connect)' : '.nav__links > li > a')) if (a.getClientRects().length && a.getBoundingClientRect().top < 64) items[a.textContent.trim()] = firstChar(a);
  const bar = (mock ? document.querySelector('.nav') : document.querySelector('.nav__bar')).getBoundingClientRect();
  return { items, barTop: bar.top };
})()`;
function measureNav(png, rects) {
  const img = decodePng(png), bg = img.at(4, 4);
  const FOREST = [0x1E, 0x3A, 0x2F], ORANGE = [0xE5, 0x8A, 0x5C];
  const out = {};
  for (const [n, [x0, x1]] of Object.entries(rects.items)) {
    const test = n === 'tag' ? c => dist(c, ORANGE) < 40
      : n === 'wordmark' ? c => dist(c, FOREST) < 90
      : n === 'sticker' ? c => dist(c, bg) > 110          // the art, not its faint drop shadow
      : c => dist(c, bg) > 90;                             // link text (grey)
    const sp = inkSpan(img, x0, x1, test);
    if (sp) out[n] = [sp[0] - rects.barTop, sp[1] - rects.barTop];
  }
  return out;
}
async function mouse(x, y) { await S('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y, pointerType: 'mouse' }); }
async function heroBox() { return evaluate(`(() => { const r = document.querySelector('.hero, .stage').getBoundingClientRect(); return { top: r.top, h: r.height, w: r.width }; })()`); }

/* ---------- automatic checks, run in the page ---------- */
const CHECKS = `(() => {
  const issues = [], R = el => el.getBoundingClientRect();
  const hit = (a, b, pad = 0) => a.left < b.right + pad && a.right > b.left - pad && a.top < b.bottom + pad && a.bottom > b.top - pad;
  const hero = R(document.querySelector('.hero'));
  const fig = document.querySelector('.world--wildlife .world__fig'), f = R(fig);
  const gam = R(document.querySelector('.choice--gaming')), eco = R(document.querySelector('.choice--wildlife'));
  const wrap = document.querySelector('.hero-wrap'), story = document.querySelector('.story');
  const side = wrap.dataset.side, mode = wrap.dataset.mode;
  if (document.scrollingElement.scrollWidth > innerWidth + 1) issues.push('horizontal scroll (' + document.scrollingElement.scrollWidth + 'px wide)');
  if (f.bottom < hero.bottom - 0.5) issues.push('gap under the figure: ' + (hero.bottom - f.bottom).toFixed(1) + 'px');
  for (const [n, b] of [['Gaming?', gam], ['Wildlife?', eco]]) {
    if (b.left < hero.left + 4 || b.right > hero.right - 4) issues.push(n + ' label cut off at the side');
    if (b.top < hero.top || b.bottom > hero.bottom) issues.push(n + ' label cut off top/bottom');
    else if (b.bottom > hero.bottom - 16) issues.push(n + ' label too close to the bottom: hover tilt would be cut');
  }
  if (hit(gam, eco, 2)) issues.push('labels overlap each other');
  const phone = matchMedia('(max-width: 700px)').matches;
  // her head: top 30% of the figure box, middle 50% of its width
  const head = { left: f.left + f.width * .25, right: f.right - f.width * .25, top: f.top, bottom: f.top + f.height * .3 };
  if (hit(gam, head) || hit(eco, head)) issues.push('a label covers her head');
  // phone: the labels sit over her hands at hip height, so only her upper body (above her waist, 70%) must stay clear
  const torso = { left: f.left + f.width * .3, right: f.right - f.width * .3, top: f.top, bottom: phone ? f.top + f.height * .7 : f.bottom };
  if (hit(gam, torso) || hit(eco, torso)) issues.push(phone ? 'a label covers her upper body' : 'a label covers her body');
  if (!phone) {
    // fingertips: the label's inner edge sits 2-22% of the figure width inside the figure box (hand to wrist)
    const gIn = (gam.right - f.left) / f.width, eIn = (f.right - eco.left) / f.width;
    if (gIn < .02 || gIn > .22) issues.push('Gaming? label not at her fingertip (' + (gIn * 100).toFixed(1) + '%)');
    if (eIn < .02 || eIn > .22) issues.push('Wildlife? label not at her fingertip (' + (eIn * 100).toFixed(1) + '%)');
  }
  let sheet = null;
  if (mode === 'sheet' && story.classList.contains('is-on')) {
    const s = R(story.querySelector('.story__paper'));
    sheet = { left: s.left, top: s.top, width: s.width, height: s.height };
    if (s.left < hero.left || s.right > hero.right || s.top < hero.top || s.bottom > hero.bottom) issues.push('text sheet goes outside the hero');
    if (hit(s, gam, 4) || hit(s, eco, 4)) issues.push('text sheet overlaps a label');
    const body = { left: f.left + f.width * .3, right: f.right - f.width * .3, top: f.top, bottom: f.bottom };
    if (hit(s, body)) issues.push('text sheet covers her body');
    const onRight = s.left + s.width / 2 > hero.left + hero.width / 2;
    if ((side === 'gam') !== onRight) issues.push('text sheet is on the same side as the chosen world');
  }
  // tagline: inside the hero, clear of her head and the labels, centred on her
  const helloBox = R(document.querySelector('.hero__hello'));              // untilted box
  const helloInk = R(document.querySelector('.hero__hello-paper'));        // tilted paper
  const headTop = f.top + f.height * .025;                                 // her hair starts 2.5% down the figure
  const tagGap = headTop - helloBox.bottom;
  if (helloInk.top < hero.top || helloInk.bottom > hero.bottom || helloInk.left < hero.left || helloInk.right > hero.right) issues.push('tagline goes outside the hero');
  else if (helloInk.top < hero.top + 10) issues.push('tagline too close to the top: ' + (helloInk.top - hero.top).toFixed(1) + 'px');
  if (tagGap < (phone ? 11.5 : 19.5)) issues.push('tagline too close to her head: ' + tagGap.toFixed(1) + 'px');
  if (hit(helloInk, gam) || hit(helloInk, eco)) issues.push('tagline overlaps a label');
  const tagOff = (helloBox.left + helloBox.width / 2) - (f.left + f.width / 2);
  if (Math.abs(tagOff) > 4) issues.push('tagline off-centre by ' + tagOff.toFixed(1) + 'px');
  const tagShown = +getComputedStyle(document.querySelector('.hero__hello')).opacity > .5;
  if (sheet && tagShown) { const sr = R(story.querySelector('.story__paper')); if (hit(sr, helloInk, 4)) issues.push('text sheet overlaps the tagline'); }
  if (!tagShown && side === 'none') issues.push('tagline hidden in neutral');

  const cta = document.querySelector('.nav__cta-paper'), ctaRg = document.createRange(); ctaRg.selectNodeContents(cta);
  if (new Set([...ctaRg.getClientRects()].map(r => Math.round(r.top))).size > 1 || cta.offsetHeight > 44) issues.push('Let’s connect wraps');

  // Purpose: inside the band, no line starting with "," or "."
  const band = R(document.querySelector('.purpose__band'));
  for (const t of document.querySelectorAll('.term')) { const r = R(t); if (r.left < band.left || r.right > band.right) issues.push('Purpose tag "' + t.textContent + '" sticks out of the band'); }
  const items = [];
  (function walk(n) {
    for (const c of n.childNodes) {
      if (c.nodeType === 3) { for (let i = 0; i < c.length; i++) if (c.data[i].trim()) { const rg = document.createRange(); rg.setStart(c, i); rg.setEnd(c, i + 1); items.push([c.data[i], rg.getBoundingClientRect()]); } }
      else if (c.classList.contains('term')) items.push([c.textContent, R(c)]);
      else walk(c);
    }
  })(document.querySelector('.purpose__text'));
  let lines = 1;
  for (let i = 1; i < items.length; i++) if (items[i][1].top > items[i - 1][1].bottom - 8) { lines++; if (/^[,.]/.test(items[i][0])) issues.push('Purpose line starts with "' + items[i][0] + '"'); }

  const x = getComputedStyle(document.querySelector('.hero')).getPropertyValue('--x').trim();
  return { issues, side, mode, x, compact: story.classList.contains('is-compact'), pa: getComputedStyle(wrap).getPropertyValue('--pa').trim(),
           hover: matchMedia('(hover: hover)').matches, fig: { w: Math.round(f.width), h: Math.round(f.height) }, sheet,
           tagGap: Math.round(tagGap), lines, tagShown };
})()`;

/* sprint 3: Experience section (strips, career path, role rail, title, tag), once per viewport */
const EXP_CHECKS = `(() => {
  const issues = [], R = el => el.getBoundingClientRect(), W = innerWidth;
  const px = v => parseFloat(v) || 0, P = (el, p) => getComputedStyle(el, p);
  const tr = cs => { const t = (cs.translate || '').split(' ').map(px); return [t[0] || 0, t[1] || 0]; };
  const img = R(document.querySelector('.experience__img'));
  // strips
  const strips = [...document.querySelectorAll('.experience__strip')].map(R);
  if (W > 700) {
    const ws = strips.map(s => s.width);
    if (Math.max(...ws) - Math.min(...ws) > 1) issues.push('strips not equal width (' + ws.map(Math.round).join('/') + ')');
    const ov = strips.map(s => s.bottom - img.bottom);
    if (ov.some(o => o < 25.5 || o > 36.5)) issues.push('strips overlap the picture edge by ' + ov.map(o => o.toFixed(1)).join('/') + 'px (26–36)');
  }   // phones: Sprint 5 check 12 (each strip centres its number + label as a group)
  for (const li of document.querySelectorAll('.experience__strip')) {
    const a = R(li.querySelector('strong')), b = R(li.querySelector('span'));
    if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) issues.push('strip "' + li.textContent.trim() + '": number overlaps label');
    const p = R(li); if (a.left < p.left || b.right > p.right + .5) issues.push('strip "' + li.textContent.trim() + '": text sticks out');
  }
  // logo cards: all the same width
  const cards = [...document.querySelectorAll('.experience__card')].map(R);
  const cw = cards.map(c => c.width);
  if (Math.max(...cw) - Math.min(...cw) > .5) issues.push('logo cards not the same width (' + cw.map(Math.round).join('/') + ')');
  // sprint 4, check 2: "along the way" + its dot on one line (box height < 1.3 × font size)
  const way = document.querySelector('.experience__title-way'), wfs = px(P(way).fontSize), wh = R(way).height;
  if (wh >= 1.3 * wfs) issues.push('"along the way." wraps (' + wh.toFixed(0) + 'px tall at ' + wfs.toFixed(0) + 'px)');
  // sprint 4, check 3 (desktop): the line runs down through each stop's centre x ±1px; each ring sits on its stop block ±2px
  const base = document.querySelector('.experience__line-base');
  let line = { title: Math.round(wfs) + 'px' };
  if (!base) issues.push('trail line not drawn');
  else if (W > 860) {
    const T = R(document.querySelector('.experience__wrap')), total = base.getTotalLength();
    const at = y => { let lo = 0, hi = total; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; base.getPointAtLength(m).y < y ? lo = m : hi = m; } return base.getPointAtLength(hi); };
    const stops = [...document.querySelectorAll('.experience__stop')], rings = [...document.querySelectorAll('.experience__ring')];
    if (rings.length !== stops.length) issues.push(rings.length + ' rings for ' + stops.length + ' stops');
    const offs = stops.map((st, i) => {
      const b = R(st), cx = b.left + b.width / 2;
      const off = Math.max(...[b.top + 4, b.top + b.height / 2, b.bottom - 4].map(y => Math.abs(at(y - T.top).x + T.left - cx)));
      if (off > 1) issues.push('line ' + off.toFixed(1) + 'px off stop ' + (i + 1) + '’s centre');
      const r = rings[i];
      // edge by edge (the ring is drawn 1.5px outside the block, per the spec)
      if (r) { const x = +r.getAttribute('x') + T.left, y = +r.getAttribute('y') + T.top;
        const d = Math.max(Math.abs(x - b.left), Math.abs(y - b.top), Math.abs(x + +r.getAttribute('width') - b.right), Math.abs(y + +r.getAttribute('height') - b.bottom));
        if (d > 2) issues.push('ring ' + (i + 1) + ' ' + d.toFixed(1) + 'px off its stop block'); }
      return +off.toFixed(2);
    });
    line.stopOff = offs.join('/');
  }
  // role rail: dots on x = 7px of the list, segments from dot centre to dot centre
  const rail = [...document.querySelectorAll('.experience__roles')].find(o => o.children.length > 1), rl = R(rail);
  const lis = [...rail.children], dots = lis.map(li => { const r = R(li), d = P(li, '::before'); return [r.left + px(d.left) + px(d.width) / 2 - rl.left, r.top + px(d.top) + px(d.height) / 2 - rl.top]; });
  for (const [x] of dots) if (Math.abs(x - 7) > .5) issues.push('rail dot at x ' + x.toFixed(2) + ' (7)');
  lis.slice(0, -1).forEach((li, i) => { const r = R(li), s = P(li, '::after'), y0 = r.top + px(s.top) - rl.top, y1 = y0 + px(s.height), sx = r.left + px(s.left) + px(s.width) / 2 - rl.left;
    if (Math.abs(y0 - dots[i][1]) > .5 || Math.abs(y1 - dots[i + 1][1]) > .5) issues.push('rail segment ' + y0.toFixed(1) + '→' + y1.toFixed(1) + ' vs dots ' + dots[i][1].toFixed(1) + '→' + dots[i + 1][1].toFixed(1));
    if (Math.abs(sx - 7) > .5) issues.push('rail segment at x ' + sx.toFixed(2)); });
  if (lis.some(li => li.children.length) ) issues.push('unexpected markup in roles');
  // Gaming tag inside the picture
  const tag = R(document.querySelector('.experience__tag-paper'));
  if (tag.left < img.left || tag.right > img.right || tag.top < img.top || tag.bottom > img.bottom) issues.push('Gaming tag outside the picture');
  // stop and card never overlap (same with or without JS)
  for (const leg of document.querySelectorAll('.experience__leg')) {
    const a = R(leg.querySelector('.experience__stop')), b = R(leg.querySelector('.experience__work'));
    if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) issues.push('a stop overlaps its card');
  }
  return { issues, line, dots: dots.map(d => d.map(v => +v.toFixed(1))),
           strips: strips.map(s => Math.round(s.width)), cardW: Math.round(cards[0].width) };
})()`;
const expRows = [];

/* sprint 4: walk the trail from above the title to the end in 40px scroll steps (reduced motion: the bear follows the
   scroll directly, so each step is measured exactly). Checks 4 (pacing), 5 (visited both ways), 7 (end), 8 (layers). */
const TRAIL_WALK = `(async () => {
  const issues = [], R = el => el.getBoundingClientRect(), W = innerWidth, wide = W > 860;
  const frames = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
  const bear = document.querySelector('.experience__bear');
  if (!bear) return { issues: ['no bear'] };
  const stops = [...document.querySelectorAll('.experience__stop')], rings = [...document.querySelectorAll('.experience__ring')];
  const paws = stops.map(s => s.querySelector('.experience__paw')), pics = [...document.querySelectorAll('.experience__work-pic')];
  const head = document.querySelector('.experience__head');
  const y0 = Math.max(0, R(head).top + scrollY - innerHeight), y1 = document.scrollingElement.scrollHeight - innerHeight;
  bear.style.pointerEvents = 'auto'; bear.querySelector('img').style.pointerEvents = 'auto';   // so elementFromPoint can see it
  let prev = null, maxStep = 0, maxAt = 0, minEdge = Infinity, crossing = null, steps = 0;
  const hidden = stops.map(() => null), early = stops.map(() => false);
  for (let y = y0; ; y += 40) {
    const sy = Math.min(y, y1); scrollTo(0, sy); await frames(); steps++;
    const b = R(bear), c = { x: b.left + b.width / 2, y: b.top + b.height / 2 }, foot = b.top + b.height * .84;
    if (prev) { const d = Math.hypot(c.x - prev.x, c.y - prev.y); if (d > maxStep) { maxStep = d; maxAt = sy; } }
    prev = c;
    if (wide && b.bottom > 0 && b.top < innerHeight) minEdge = Math.min(minEdge, b.left, innerWidth - b.right);
    // layers: over a card picture at a crossing...
    if (!crossing) for (const p of pics) { const r = R(p), ix = Math.max(b.left, r.left), ax = Math.min(b.right, r.right), iy = Math.max(b.top, r.top, 0), ay = Math.min(b.bottom, r.bottom, innerHeight);
      if (ax - ix > 10 && ay - iy > 10) { const el = document.elementFromPoint((ix + ax) / 2, (iy + ay) / 2); crossing = { over: bear.contains(el), at: sy }; break; } }
    // ...and hidden behind each stop block while its point on the line is inside the block (desktop)
    stops.forEach((st, i) => { const r = R(st);
      if (wide && c.x > r.left + 10 && c.x < r.right - 10 && foot > r.top + 10 && foot < r.bottom - 10 && foot > 0 && foot < innerHeight)
        hidden[i] = (hidden[i] ?? true) && st.contains(document.elementFromPoint(c.x, foot));
      // never stamped before the bear has reached the logo card
      const card = R(st.querySelector('.experience__card-paper'));
      if (st.classList.contains('is-visited') && foot < card.top + card.height / 2 - 3) early[i] = true; });
    if (sy >= y1) break;
  }
  bear.style.pointerEvents = ''; bear.querySelector('img').style.pointerEvents = '';
  if (wide && maxStep > 160) issues.push('bear jumps ' + maxStep.toFixed(0) + 'px in one 40px step (at scroll ' + Math.round(maxAt) + ')');
  if (wide && minEdge < 12) issues.push('bear only ' + minEdge.toFixed(1) + 'px from the window edge');
  if (wide && !crossing) issues.push('no crossing over a card picture found');
  if (crossing && !crossing.over) issues.push('bear drawn under a card picture');
  hidden.forEach((h, i) => { if (wide && h === null) issues.push('bear never passed stop ' + (i + 1) + '’s centre'); else if (wide && !h) issues.push('bear visible over stop ' + (i + 1)); });
  early.forEach((e, i) => { if (e) issues.push('stop ' + (i + 1) + ' stamped before the bear reached it'); });
  // at the bottom: every stop visited
  const op = el => +getComputedStyle(el).opacity;
  paws.forEach((p, i) => { if (op(p) < .99) issues.push('paw ' + (i + 1) + ' not shown at the end'); if (rings[i] && !rings[i].classList.contains('is-on')) issues.push('ring ' + (i + 1) + ' not solid at the end'); });
  // Sprint 5, check 10: the hand-off. Last vertical on the column's centre (desktop), last turn midway between the last leg
  // and the kraft sheet's bottom, and at the page bottom the bear is hidden behind the Wildlife picture
  const wrap = document.querySelector('.experience__wrap'), T = R(wrap), cs = getComputedStyle(wrap);
  const centre = T.left + parseFloat(cs.paddingLeft) + (T.width - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)) / 2;
  const base = document.querySelector('.experience__line-base'), total = base.getTotalLength(), z = base.getPointAtLength(total);
  const qs = [...base.getAttribute('d').matchAll(/Q([0-9.-]+) ([0-9.-]+)/g)], corner = qs[qs.length - 1];
  const legs = [...document.querySelectorAll('.experience__leg')], sheetB = R(document.querySelector('.experience__sheet')).bottom - T.top;
  const mid = (R(legs[legs.length - 1]).bottom - T.top + sheetB) / 2;
  const end = { x: +(z.x + T.left - centre).toFixed(2), turn: wide ? +(+corner[2] - mid).toFixed(2) : null, below: +(z.y - sheetB).toFixed(1) };
  if (wide && Math.abs(end.x) > 1) issues.push('last vertical ' + end.x + 'px off the column centre');
  if (wide && Math.abs(end.turn) > 2) issues.push('last turn ' + end.turn + 'px off the midpoint');
  if (Math.abs(end.below - 110) > 1) issues.push('end point ' + end.below + 'px below the sheet (110)');
  // hidden = the bear lies wholly inside #wildlife, which stacks above #experience (it is off-screen by now, so no hit test)
  end.hidden = (() => { const b = bear.getBoundingClientRect(), w = document.getElementById('wildlife').getBoundingClientRect(), z = id => +getComputedStyle(document.getElementById(id)).zIndex || 0; return b.top >= w.top && b.bottom <= w.bottom && b.left >= w.left && b.right <= w.right && z('wildlife') > z('experience'); })();
  if (!end.hidden) issues.push('bear not hidden behind the Wildlife picture at the page bottom');
  // back above the title: every stamp lifted, every ring dashed again
  scrollTo(0, y0); await frames();
  paws.forEach((p, i) => { if (op(p) > .01) issues.push('paw ' + (i + 1) + ' still shown after scrolling back'); if (rings[i] && rings[i].classList.contains('is-on')) issues.push('ring ' + (i + 1) + ' still solid after scrolling back'); });
  return { issues, steps, maxStep: Math.round(maxStep), minEdge: wide ? Math.round(minEdge) : null, crossing: crossing && crossing.over, end };
})()`;
const walkRows = [];

/* sprint 4, check 6: stamps stay on the button's row, 34–64px, overlapping at most 30% */
const STAMP_CHECK = `(() => {
  const issues = [], out = [];
  document.querySelectorAll('.experience__work-foot').forEach((f, k) => {
    const cta = f.querySelector('.experience__cta').getBoundingClientRect(), cy = cta.top + cta.height / 2;
    const li = [...f.querySelectorAll('.experience__stamps li')];
    const sizes = li.map(l => l.offsetWidth);
    li.forEach((l, i) => { const r = l.getBoundingClientRect(), s = sizes[i];
      if (Math.abs(r.top + r.height / 2 - cy) > 8) issues.push('card ' + (k + 1) + ': stamp ' + (i + 1) + ' not on the button’s row');
      if (s < 33.5 || s > 64.5) issues.push('card ' + (k + 1) + ': stamp ' + s + 'px'); });
    const ov = li.slice(1).map((l, i) => li[i].offsetLeft + sizes[i] - l.offsetLeft);
    ov.forEach(o => { if (o > sizes[0] * .3 + .5) issues.push('card ' + (k + 1) + ': stamps overlap ' + o.toFixed(1) + 'px'); });
    out.push(sizes[0] + (ov.length ? ' (' + ov.map(o => o > 0 ? '-' + o.toFixed(0) : '+' + (-o).toFixed(0)).join(',') + ')' : ''));
  });
  const ctaW = document.querySelector('.experience__cta').getBoundingClientRect().width;
  return { issues, stamps: out, cta: +ctaW.toFixed(1) };
})()`;
const stampRows = [];

/* ---------- run ---------- */
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const H6 = { open, evaluate, shot, S, ORIGIN, sleep, SITE, HOME_PAGE };
const s7report = (r, files) => ['## Sprint 7 (the three case pages)', '', r.issues.length ? '**Problems:** ' + r.issues.length : '**No problems.**', '', ...r.issues.map(i => '- ' + i), '', '### Checks (S7.8)', '', ...r.notes, '',
  ...(files.length ? ['Shots (S7.9, build and prototype side by side): ' + files.map(f => '`' + f.split(/[\\/]/).pop() + '`').join(', '), ''] : [])].join('\n');
if (S8_ONLY) {
  await mkdir(OUT, { recursive: true });
  const r = await runS8(H6), files = S8_SHOTS ? await shootS8(H6, OUT) : [];
  const md = [`# Sprint 8 size review — ${SPRINT}`, '', `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`node tools/shoot.mjs ${SPRINT} --s8\`.`, '',
    r.issues.length ? `**Problems:** ${r.issues.length}` : '**No problems.**', '', ...r.issues.map(i => '- ' + i), '', '### Checks', '', ...r.notes, '',
    '| Language | Page | Problems |', '|---|---|---|', ...r.table.map(x => `| ${x.l} | ${x.key} | ${x.n} |`), '',
    ...(files.length ? ['Shots: ' + files.map(f => '`' + f.split(/[\\/]/).pop() + '`').join(', ')] : [])].join('\n');
  await writeFile(join(OUT, 'REPORT.md'), md); console.log(md);
  ws.close(); chrome.kill(); server.close(); await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
  process.exit(r.issues.length ? 1 : 0);
}
if (S7_ONLY) {
  await mkdir(OUT, { recursive: true });
  const r = await runS7(H6), files = S7_SHOTS ? await shootS7(H6, OUT) : [];
  const md = `# Sprint 7 checks — ${SPRINT}\n\nGenerated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`node tools/shoot.mjs ${SPRINT} --s7\`.\n\n` + s7report(r, files);
  await writeFile(join(OUT, 'REPORT.md'), md); console.log(md);
  ws.close(); chrome.kill(); server.close(); await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
  process.exit(r.issues.length ? 1 : 0);
}
const rel = f => f.replace(/\\/g, '/').replace(/^.*\/(reference\/)/, '$1');
const s6report = (r, files) => ['## Sprint 6 (Wildlife photos, Selected work, the shore, hero swipe)', '',
  r.issues.length ? '**Sprint 6 problems:** ' + r.issues.join('; ') : '**Sprint 6:** no problems.', '',
  ...(r.pending.length ? ['Not built yet: ' + r.pending.join(', '), ''] : []),
  '### Checks (S6.7)', '', ...r.notes, '',
  ...(files.length ? ['Shots: ' + files.map(f => '`' + rel(f) + '`').join(', '), ''] : [])].join('\n');
// --probe=<width> "<js for the build>" "<js for the mock>": print both results (debugging the comparison with the v9 mock)
const PROBE = process.argv.find(a => a.startsWith('--probe='));
if (PROBE) {
  const w = +PROBE.split('=')[1], [jb, jm] = process.argv.slice(process.argv.indexOf(PROBE) + 1);
  for (const [who, url, js] of [['build', `${ORIGIN}/${HOME_PAGE}`, jb], ['mock', `${ORIGIN}/mock9/`, jm || jb]]) {
    await open(url, { w, h: 900, touch: w <= 700 });
    console.log(who, JSON.stringify(await evaluate(js), null, 1));
  }
  ws.close(); chrome.kill(); server.close(); process.exit(0);
}
if (S6_ONLY) {
  const r = S6_PEEK ? { issues: [], notes: ['(shots only)'], pending: [] } : await runS6(H6), files = S6_SHOTS ? await shootS6(H6, S6_PEEK ? OUT : join(ROOT, 'reference', 'screenshots')) : [];
  const md = `# Sprint 6 checks — ${SPRINT}\n\nGenerated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`node tools/shoot.mjs ${SPRINT} --s6\`.\n\n` + s6report(r, files);
  await writeFile(join(OUT, 'REPORT.md'), md); console.log(md);
  ws.close(); chrome.kill(); server.close(); await sleep(300);
  await rm(profile, { recursive: true, force: true }).catch(() => {});
  process.exit(r.issues.length ? 1 : 0);
}
const rows = [];
const record = async (name, state) => { const r = await evaluate(CHECKS); rows.push({ name, state, ...r }); return r; };

for (const [name, w, h, touch] of VIEWPORTS) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch });
  await shot(`${name}-1-neutral.png`); await record(name, 'neutral');
  expRows.push({ name, ...(await evaluate(EXP_CHECKS)) });
  for (const [i, s, label] of [[2, 'gaming', '.choice--gaming'], [3, 'wildlife', '.choice--wildlife']]) {
    if (touch) {
      await evaluate(`document.querySelector('.hero-wrap').dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch', bubbles: true })); document.querySelector('${label}').click(); true`);
    } else {
      const b = await heroBox();
      await mouse(s === 'gaming' ? w * .12 : w * .88, b.top + b.h * .35);
    }
    await sleep(1300);
    const full = touch && w <= 700;
    await shot(`${name}-${i}-${s}.png`, full);
    await record(name, s);
    if (touch) { await evaluate(`document.querySelector('${label}').click(); true`); await sleep(900); }
    else { await mouse(w / 2, 5); await sleep(900); }
  }
}

// extra states
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 390, h: 844, touch: true });
await evaluate(`document.querySelector('.nav__menu').dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); true`); await sleep(200);   // a tap, not a keyboard press
await shot('extra-phone-390-menu-open.png');
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false, calm: true });
{ const b = await heroBox(); await mouse(1440 * .12, b.top + b.h * .35); await sleep(600); }
await shot('extra-desktop-1440-reduced-motion-gaming.png'); await record('desktop-1440x900 reduced motion', 'gaming');
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false, noJs: true });
await shot('extra-desktop-1440-no-js.png', true);
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 390, h: 844, touch: true, noJs: true });
await shot('extra-phone-390-no-js.png', true);
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false });
await evaluate(`document.querySelector('.choice--gaming').focus(); true`);
await S('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: String.fromCharCode(13) });
await S('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
await sleep(1200);
await shot('extra-desktop-1440-keyboard-gaming.png'); await record('desktop-1440x900 keyboard', 'gaming');

// sprint 2: nav at 2x (compare with reference/screenshots/*-nav-2x.png) and the Purpose section
const navRows = [], navIssues = [];
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['phone-390', 390, 844, true]]) {
  const ink = {};
  for (const [who, url] of [['mock', `${ORIGIN}/mock8/`], ['build', `${ORIGIN}/${HOME_PAGE}`]]) {   // Sprint 5: the v8 nav
    await open(url, { w, h, touch, dpr: 2 });
    if (who === 'mock') await evaluate(`document.querySelector('.tm-toggle')?.style.setProperty('display', 'none'); true`);
    const png = await shot(who === 'mock' ? `mock-${name}-nav-2x.png` : `extra-${name}-nav-2x.png`, false, { x: 0, y: 0, width: w, height: 64 });
    ink[who] = measureNav(png, await evaluate(NAV_RECTS));
  }
  const f = v => v ? v[0].toFixed(1) + '–' + v[1].toFixed(1) : 'not found';
  for (const n of Object.keys(ink.build)) {
    const b = ink.build[n], m = ink.mock[n];
    navRows.push(`| ${name} | ${n} | ${f(b)} | ${f(m)} | ${((b[0] + b[1]) / 2).toFixed(1)} |`);
    // the tag's torn edge is random (the mock even uses a different shape on phone), so compare its centre
    if (!m) navIssues.push(`${name} nav ${n}: not found in the mock`);
    else if (n === 'tag' ? Math.abs((b[0] + b[1]) / 2 - (m[0] + m[1]) / 2) > 1 : Math.abs(b[0] - m[0]) > 1 || Math.abs(b[1] - m[1]) > 1) navIssues.push(`${name} nav ${n}: ink ${f(b)} vs mock ${f(m)}`);
  }
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch });
  const p = await evaluate(`(() => { const r = document.querySelector('#purpose').getBoundingClientRect(); return { y: r.top + scrollY - 30, h: r.height + 60 }; })()`);
  await shot(`extra-${name}-purpose.png`, false, { x: 0, y: p.y, width: w, height: p.h });
}
// keyboard: Tab order through the nav and the hero
const tabOrder = {};
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['phone-390', 390, 844, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch });
  const seen = [];
  for (let i = 0; i < 12; i++) {
    await S('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await S('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    const t = await evaluate(`(document.activeElement.classList.contains('nav__logo') ? 'logo' : document.activeElement.textContent.trim()) || document.activeElement.tagName`);
    seen.push(t);
    if (t === 'Wildlife?' || t === 'BODY') break;
  }
  tabOrder[name] = seen.join(' → ');
}

// the approved mock at the two reference sizes, for side-by-side comparison
for (const [name, w, h, touch] of [['mock-desktop-1440x900', 1440, 900, false], ['mock-phone-390x844', 390, 844, true]]) {
  await open(`${ORIGIN}/mock/`, { w, h, touch });
  await evaluate(`try { localStorage.removeItem('emilieHeroV2b') } catch (e) {}; document.querySelector('.tm-toggle').style.display = 'none'; true`);
  await shot(`${name}-1-neutral.png`);
  for (const [i, s, sel] of [[2, 'gaming', '#cG'], [3, 'wildlife', '#cE']]) {
    if (touch) await evaluate(`document.querySelector('${sel}').click(); true`);
    else { const b = await heroBox(); await mouse(s === 'gaming' ? w * .12 : w * .88, b.top + b.h * .35); }
    await sleep(1300);
    await shot(`${name}-${i}-${s}.png`, touch);
    if (touch) { await evaluate(`document.querySelector('${sel}').click(); true`); await sleep(900); }
    else { await mouse(w / 2, 5); await sleep(900); }
  }
  const p = await evaluate(`(() => { const r = document.querySelector('#purpose').getBoundingClientRect(); return { y: r.top + scrollY - 30, h: r.height + 60 }; })()`);
  await shot(`${name}-4-purpose.png`, false, { x: 0, y: p.y, width: w, height: p.h });
}

// sprint 4: the Trail, build next to the v7 mock (compare with reference/screenshots/trail-*.png).
// Reduced motion so the bear sits exactly where the scroll puts it (no smoothing lag in a still shot).
const SEL = {
  build: { url: `${ORIGIN}/${HOME_PAGE}`, head: '.experience__head', leg: '.experience__leg', end: '.experience__end', stop: '.experience__stop', card: '.experience__work', foot: '.experience__work-foot', sheet: '.experience__sheet', rails: '.experience__roles' },
  mock: { url: `${ORIGIN}/mock7/`, head: '.v7 .head', leg: '.v7 .leg', end: '.v7 .end', stop: '.v7 .stop', card: '.v7 .gcard', foot: '.v7 .foot', sheet: '.v7 .tl', rails: '.v7 .steps' },
};
const loadAll = `(async () => { for (const i of document.querySelectorAll('img')) { i.loading = 'eager'; if (!i.complete) await new Promise(r => { i.onload = i.onerror = r; }); } return true; })()`;
const scrollAt = expr => evaluate(`(async () => { scrollTo(0, ${expr}); await new Promise(r => setTimeout(r, 350)); return scrollY; })()`);
const top = (sel, i = 0) => `document.querySelectorAll('${sel}')[${i}].getBoundingClientRect().top + scrollY`;
const box = (sel, i, pad) => evaluate(`(() => { const r = document.querySelectorAll('${sel}')[${i}].getBoundingClientRect(); return { x: Math.max(0, r.left - ${pad}), y: r.top + scrollY - ${pad}, width: r.width + 2 * ${pad}, height: r.height + 2 * ${pad} }; })()`);
for (const [name, w, h, touch] of [['1440', 1440, 900, false], ['1920', 1920, 1080, false], ['1024', 1024, 768, true], ['390', 390, 844, true]]) {
  for (const who of ['build', 'mock']) {
    const s = SEL[who], pre = who === 'mock' ? 'mock' : 'extra';
    await open(s.url, { w, h, touch, calm: true });
    await evaluate(loadAll);
    await scrollAt(`${top(s.head)} - 120`); await shot(`${pre}-trail-${name}-title.png`);
    await scrollAt(`${top(s.leg)} + document.querySelector('${s.leg}').offsetHeight / 2 - innerHeight / 2`); await shot(`${pre}-trail-${name}-leg1.png`);
    if (name === '1440') {   // the reading line on the gap between legs 1 and 2: the bear mid-crossing
      await scrollAt(`(document.querySelectorAll('${s.leg}')[0].getBoundingClientRect().bottom + document.querySelectorAll('${s.leg}')[1].getBoundingClientRect().top) / 2 + scrollY - innerHeight * .56 + 60`);
      await shot(`${pre}-trail-${name}-crossing.png`);
    }
    await scrollAt('document.scrollingElement.scrollHeight'); await shot(`${pre}-trail-${name}-end.png`);
    if (name === '1440') {
      const b = await box(s.sheet, 0, 0);
      await shot(`${pre}-trail-${name}-full-end-state.png`, false, { x: 0, y: b.y - 40, width: w, height: b.height + 80 });
    }
  }
}
// close-ups at 2x: the four stops visited, the community card at 1440, the first two card footers at 390, the phone hero
for (const who of ['build', 'mock']) {
  const s = SEL[who], pre = who === 'mock' ? 'mock' : 'extra';
  await open(s.url, { w: 1440, h: 900, touch: false, calm: true, dpr: 2 });
  await evaluate(loadAll);
  await scrollAt('document.scrollingElement.scrollHeight');
  for (let i = 0; i < 4; i++) await shot(`${pre}-trail-stop-${i + 1}-2x.png`, false, await box(s.stop, i, 24));
  await shot(`${pre}-trail-card-community-1440-2x.png`, false, await box(s.card, 0, 12));
  await open(s.url, { w: 390, h: 844, touch: true, calm: true, dpr: 2 });
  await evaluate(loadAll);
  for (let i = 0; i < 2; i++) await shot(`${pre}-trail-card-foot-390-${i + 1}-2x.png`, false, await box(s.foot, i, 0));
}
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 390, h: 844, touch: true });
await shot('extra-hero-390-neutral-prompt.png');
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false, dpr: 2 });
await scrollAt(top('.experience__roles', 2) + ' - 300');
await shot('extra-desktop-1440-scopely-rail-2x.png', false, await box('.experience__stop', 2, 12));

// sprint 4 checks 4, 5, 7, 8: walk the trail (reduced motion) at 1440 and 1024, and on the phone rail at 390
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['laptop-1024', 1024, 768, false], ['phone-390', 390, 844, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch, calm: true });
  walkRows.push({ name, ...(await evaluate(TRAIL_WALK)) });
}
// the same end check with the normal (smoothed) motion: the bear settles on the end dot
{
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false });
  await evaluate(`(async () => { for (let y = 0; y < document.scrollingElement.scrollHeight; y += 300) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } scrollTo(0, document.scrollingElement.scrollHeight); await new Promise(r => setTimeout(r, 1500)); return true; })()`);
  const e = await evaluate(`(() => { const bear = document.querySelector('.experience__bear'); return { hidden: (() => { const b = bear.getBoundingClientRect(), w = document.getElementById('wildlife').getBoundingClientRect(), z = id => +getComputedStyle(document.getElementById(id)).zIndex || 0; return b.top >= w.top && b.bottom <= w.bottom && b.left >= w.left && b.right <= w.right && z('wildlife') > z('experience'); })() }; })()`);
  const issues = [];
  if (!e.hidden) issues.push('smoothed bear not hidden behind the Wildlife picture at the page bottom');
  walkRows.push({ name: 'desktop-1440 (smoothed motion)', issues, end: e });
}
// check 6: stamps
for (const w of [1440, 1280, 1100, 960, 861, 700, 390]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch: w <= 700 });
  stampRows.push({ w, ...(await evaluate(STAMP_CHECK)) });
}
// no JS: no line, rings, bear or paws; title, stops and cards laid out exactly the same, nothing overlapping
const noJs = {};
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['phone-390', 390, 844, true]]) {
  // positions relative to the kraft sheet (without JS the hero shows both paragraphs, which pushes the whole section down)
  const geo = `(() => { const s = document.querySelector('.experience__sheet').getBoundingClientRect();
    return [...document.querySelectorAll('.experience__head, .experience__stop, .experience__work, .experience__end')].map(e => { const r = e.getBoundingClientRect(); return [Math.round(r.left - s.left), Math.round(r.top - s.top), Math.round(r.width), Math.round(r.height)].join(','); }); })()`;
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch });
  const withJs = await evaluate(geo);
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch, noJs: true });
  const r = await evaluate(`(() => ({ line: !!document.querySelector('.experience__line, .experience__bear'), paws: [...document.querySelectorAll('.experience__paw')].filter(p => +getComputedStyle(p).opacity > 0).length,
    overlap: [...document.querySelectorAll('.experience__leg')].some(l => { const a = l.querySelector('.experience__stop').getBoundingClientRect(), b = l.querySelector('.experience__work').getBoundingClientRect(); return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top; }) }))()`);
  const without = await evaluate(geo);
  const moved = withJs.filter((g, i) => g !== without[i]).length;
  noJs[name] = { ...r, moved };
  if (r.line) navIssues.push(`${name} no-JS: trail line or bear present`);
  if (r.paws) navIssues.push(`${name} no-JS: ${r.paws} paw(s) visible`);
  if (r.overlap) navIssues.push(`${name} no-JS: a stop overlaps its card`);
  if (moved) navIssues.push(`${name} no-JS: ${moved} block(s) laid out differently than with JS`);
  await shot(`extra-${name}-trail-no-js.png`, false, await box('.experience__sheet', 0, 0));
}
// reduced motion: no transitions on the paw, the rings and the button
{
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false, calm: true });
  const t = await evaluate(`[...document.querySelectorAll('.experience__paw, .experience__ring, .experience__cta')].filter(e => getComputedStyle(e).transitionDuration.split(',').some(d => parseFloat(d) > 0)).length`);
  if (t) navIssues.push(`reduced motion: ${t} Trail element(s) still animate`);
}
// keyboard: the four buttons in order, with the site's focus ring
const ctaFocus = await (async () => {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false });
  await evaluate(`document.querySelector('.choice--wildlife').focus(); true`);
  const seen = [];
  for (let i = 0; i < 4; i++) {
    await S('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    await S('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Tab', code: 'Tab', windowsVirtualKeyCode: 9 });
    seen.push(await evaluate(`(() => { const a = document.activeElement, cs = getComputedStyle(a); return (a.getAttribute('aria-label') || a.textContent.trim()) + ' [' + cs.outlineStyle + ' ' + cs.outlineWidth + ']'; })()`));
    if (i === 0) { await sleep(400); await shot('extra-desktop-1440-cta-focus.png'); }
  }
  return seen;
})();
const titles = ['Turning audiences into communities', 'Getting the message out there', 'From zero to a whole team', 'Making AI actually useful'];
ctaFocus.forEach((s, i) => { if (!s.startsWith('See Case Studies: ' + titles[i])) navIssues.push(`Tab ${i + 1} after the hero lands on "${s}", not button ${i + 1}`); else if (!/solid 3px/.test(s)) navIssues.push(`button ${i + 1}: no focus ring (${s})`); });
// keyboard: the nav's Experience link lands on the section with the tag clear of the sticky nav
const anchor = {};
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['phone-390', 390, 844, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch });
  anchor[name] = await evaluate(`(async () => { location.hash = '#experience'; await new Promise(r => setTimeout(r, 600));
    const nav = document.querySelector('header').getBoundingClientRect().bottom, t = document.querySelector('.experience__tag-paper').getBoundingClientRect().top,
      foc = [...document.querySelectorAll('#experience a, #experience button, #experience [tabindex]')].filter(e => !e.classList.contains('experience__cta')).length;
    return { navBottom: Math.round(nav), tagTop: Math.round(t), focusables: foc }; })()`);
  if (anchor[name].tagTop < anchor[name].navBottom + 8) navIssues.push(`${name}: Experience tag under the sticky nav after the anchor jump`);
  if (anchor[name].focusables) navIssues.push(`${name}: focusable items in the Experience section other than the four buttons`);
}


/* ---------- Sprint 5: nav v8, How I can help, Wildlife, the Gaming hand-off (docs/SPRINT_5_SPEC.md, Verification) ---------- */
const s5 = { issues: [], notes: [] };
const s5bad = m => s5.issues.push(m);
const settle = ms => sleep(ms);
// Enter needs its character too, or Chrome never turns it into a button press
const key = async (k, code, vk) => { await S('Input.dispatchKeyEvent', { type: 'keyDown', key: k, code, windowsVirtualKeyCode: vk, ...(k === 'Enter' ? { text: '\r' } : {}) }); await S('Input.dispatchKeyEvent', { type: 'keyUp', key: k, code, windowsVirtualKeyCode: vk }); };
const shotSel = async (file, sel, pad = 0, i = 0) => shot(file, false, await box(sel, i, pad));
const scrollToSel = async (sel, off = 64) => evaluate(`(async () => { document.documentElement.style.scrollBehavior = 'auto'; const e = document.querySelector('${sel}'); scrollTo(0, e.getBoundingClientRect().top + scrollY - ${off}); await new Promise(r => setTimeout(r, 500)); return scrollY; })()`);

// 2: one-line titles (box height < 1.3 × font size), at several widths
for (const w of [360, 390, 700, 1024, 1440, 2560]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch: w <= 1024 });
  const r = await evaluate(`(() => ['.help__title', '.wildlife__title-lead', '.wildlife__title-big', '.nav__connect-title', '.nav__work-heading'].map(s => {
    const e = document.querySelector(s), b = e.getBoundingClientRect(), fs = parseFloat(getComputedStyle(e).fontSize);
    return [s, b.height ? +(b.height / fs).toFixed(2) : null, Math.round(fs), Math.round(b.right), innerWidth]; }))()`);
  for (const [s, k, fs, right, W] of r) {
    if (k === null) continue;   // not displayed at this width (the work panel at ≤1060px)
    if (k >= 1.3) s5bad(`${w}px: ${s} wraps (${k}× its ${fs}px font size)`);
    if (right > W + .5) s5bad(`${w}px: ${s} runs off the screen`);
  }
  s5.notes.push(`- ${w}px one-line titles: ` + r.map(([s, k, fs]) => `${s} ${k === null ? 'hidden' : fs + 'px'}`).join(', '));
}

// 3 + 4: subgrids (help cards >860px; work panel on desktop)
for (const w of [1440, 1100, 900]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch: false });
  const r = await evaluate(`(() => {
    const tops = s => [...document.querySelectorAll(s)].map(e => e.getBoundingClientRect().top);
    const spread = a => +(Math.max(...a) - Math.min(...a)).toFixed(2);
    return { rules: spread(tops('.help__skills')), kick: spread(tops('.nav__work-kicker')), title: spread(tops('.nav__work-title')), go: spread(tops('.nav__work-go')) }; })()`);
  if (r.rules > 1) s5bad(`${w}px: help dashed rules ${r.rules}px apart`);
  if (w > 1060 && Math.max(r.kick, r.title, r.go) > 1) s5bad(`${w}px: work panel rows not aligned (kicker ${r.kick}, title ${r.title}, link ${r.go})`);
  s5.notes.push(`- ${w}px subgrids: help rules spread ${r.rules}px; work panel kicker/title/link spread ${r.kick}/${r.title}/${r.go}px`);
}

// 5: pill centring at 4× DPR: the text's cap centre (first capital) and the dot's centre vs the pill's inner centre
{
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false, dpr: 4 });
  await evaluate(loadAll);
  await scrollToSel('.wildlife__pills', 300);
  const pills = await evaluate(`[...document.querySelectorAll('.wildlife__pills li')].map(li => { const r = li.getBoundingClientRect(), rg = document.createRange(), t = li.firstChild; rg.setStart(t, 0); rg.setEnd(t, 1); const c = rg.getBoundingClientRect();
    return { x: r.left, y: r.top + scrollY, w: r.width, h: r.height, cx0: c.left, cx1: c.right, text: li.textContent }; })`);   // y in page coordinates, like every other clip
  const out = [];
  for (const [i, p] of pills.entries()) {
    // 3px trimmed top and bottom so the forest border (2px + anti-aliasing) never counts as text ink
    const clip = { x: p.x, y: p.y + 3, width: p.w, height: p.h - 6 };
    const img = decodePng(await shot(`s5-pill-${i + 1}-4x.png`, false, clip));
    const FOREST = [0x1E, 0x3A, 0x2F], GREEN = [0x9B, 0xC0, 0x62];
    const inner = (p.h - 6) / 2;   // equal borders: the inner centre is the box centre
    const cap = inkSpan(img, p.cx0 - p.x + .5, p.cx1 - p.x - .5, c => dist(c, FOREST) < 120, 4);
    // the dot: 10px wide, 14px in from the pill's left edge (2px border + 12px padding)
    const dot = inkSpan(img, 15, 23, c => dist(c, GREEN) < 60, 4);
    const capOff = cap ? (cap[0] + cap[1]) / 2 - inner : NaN, dotOff = dot ? (dot[0] + dot[1]) / 2 - inner : NaN;
    out.push(`${p.text}: cap ${capOff >= 0 ? '+' : ''}${capOff.toFixed(2)}, dot ${dotOff >= 0 ? '+' : ''}${dotOff.toFixed(2)}`);
    if (!(Math.abs(capOff) <= .5)) s5bad(`pill "${p.text}": text cap centre ${capOff.toFixed(2)}px from the pill's centre`);
    if (!(Math.abs(dotOff) <= .5)) s5bad(`pill "${p.text}": dot centre ${dotOff.toFixed(2)}px from the pill's centre`);
  }
  s5.pills = out;
  await shotSel('s5-1440-pills-4x.png', '.wildlife__pills', 8);
}

// 6: the language pill sits under the current language's link (Sprint 8: the group is links, so nothing is clicked)
for (const [w, touch, panel] of [[1440, false, null], [390, true, 'menu']]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch });
  if (panel) { await evaluate(`document.querySelector('[data-panel="${panel}"]').click(); true`); await settle(600); }
  const r = await evaluate(`(() => {
    const g = [...document.querySelectorAll('.nav__langs')].find(x => x.offsetWidth), pill = g.querySelector('.nav__langs-pill'), cur = g.querySelector('[aria-current="true"]');
    const p = pill.getBoundingClientRect(), q = cur.getBoundingClientRect();
    return { lang: cur.lang, off: +Math.max(Math.abs(p.left - q.left), Math.abs(p.right - q.right)).toFixed(2), page: document.documentElement.lang }; })()`);
  if (r.off > 1 || r.lang !== r.page) s5bad(`${w}px language pill off the current language (${r.lang} on a ${r.page} page, ${r.off}px)`);
  s5.notes.push(`- ${w}px language pill under the current language (${r.lang}): ${r.off}px`);
}

// 7: panels: button, Esc (focus back), outside click, links inside, one at a time, aria-expanded
for (const [w, touch, names] of [[1440, false, ['connect', 'work']], [390, true, ['connect', 'menu']], [1024, true, ['connect', 'menu']]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch });
  const r = await evaluate(`(async () => {
    const out = [], wait = ms => new Promise(r => setTimeout(r, ms));
    const btn = n => document.querySelector('#nav button[data-panel="' + n + '"]'), sh = n => document.getElementById('nav-' + n);
    const state = n => sh(n).classList.contains('is-open') && btn(n).getAttribute('aria-expanded') === 'true' && getComputedStyle(sh(n)).visibility === 'visible';
    const closed = n => !sh(n).classList.contains('is-open') && btn(n).getAttribute('aria-expanded') === 'false';
    for (const n of ${JSON.stringify(names)}) {
      btn(n).click(); await wait(450); if (!state(n)) out.push(n + ': does not open with its button');
      btn(n).click(); await wait(450); if (!closed(n)) out.push(n + ': does not close with its button');
      btn(n).click(); await wait(100); btn(n).focus(); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await wait(450);
      if (!closed(n)) out.push(n + ': Esc does not close it'); if (document.activeElement !== btn(n)) out.push(n + ': focus not back on the button after Esc');
      btn(n).click(); await wait(100); document.querySelector('.purpose').click(); await wait(450); if (!closed(n)) out.push(n + ': an outside click does not close it');
      btn(n).click(); await wait(100); sh(n).querySelector('.nav__sheet-paper').click(); await wait(100); if (!state(n)) out.push(n + ': a click on the sheet itself closes it');
      const a = sh(n).querySelector('a[href^="#"]'); if (a) { a.click(); await wait(450); if (!closed(n)) out.push(n + ': following a link inside does not close it'); }
      else { btn(n).click(); await wait(100); }
    }
    const [p, q] = ${JSON.stringify(names)};
    btn(p).click(); await wait(100); btn(q).click(); await wait(450);
    if (!closed(p) || !state(q)) out.push('two panels open at once');
    const n = document.querySelectorAll('.nav__sheet.is-open').length; btn(q).click(); await wait(400);
    return { out, openAtOnce: n }; })()`);
  r.out.forEach(m => s5bad(`${w}px panels: ${m}`));
  s5.notes.push(`- ${w}px panels (${names.join(', ')}): ${r.out.length ? r.out.join('; ') : 'open/close by button, Esc (focus back), outside click and inside link; one at a time'}`);
}

// 8: the bar hides on scroll down, comes back on scroll up, stays while a panel is open
{
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false });
  const r = await evaluate(`(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), nav = document.getElementById('nav'), hid = () => nav.classList.contains('is-hidden');
    document.documentElement.style.scrollBehavior = 'auto';
    scrollTo(0, 0); await wait(200); scrollTo(0, 600); await wait(400); const down = hid();
    scrollTo(0, 560); await wait(400); const up = hid();
    document.querySelector('[data-panel="work"]').click(); await wait(200); scrollTo(0, 1400); await wait(400); const panel = hid();
    const navTop = nav.getBoundingClientRect().top; return { down, up, panel, navTop }; })()`);
  if (!r.down) s5bad('bar not hidden after scrolling down 600px');
  if (r.up) s5bad('bar not back after scrolling up 40px');
  if (r.panel) s5bad('bar hid while a panel was open');
  s5.notes.push(`- Bar: hidden after 600px down: ${r.down}; back after 40px up: ${!r.up}; stays with a panel open: ${!r.panel}`);
}

// 9: current section
for (const [w, touch] of [[1440, false], [390, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch });
  const r = await evaluate(`(async () => {
    const out = {}; document.documentElement.style.scrollBehavior = 'auto';
    for (const id of ['about', 'what-i-do', 'experience', 'wildlife', 'work']) {   // work: Sprint 6
      const s = document.getElementById(id); scrollTo(0, id === 'about' ? 0 : s.getBoundingClientRect().top + scrollY - 80); await new Promise(r => setTimeout(r, 300));
      out[id] = [...document.querySelectorAll('#nav [aria-current]:not(.nav__langs a)')].map(a => a.dataset.section).join(',');
    } return out; })()`);
  for (const [id, cur] of Object.entries(r)) if (!cur.split(',').every(c => c === id) || !cur) s5bad(`${w}px: at #${id} the current link is "${cur}"`);
  s5.notes.push(`- ${w}px current section: ` + Object.entries(r).map(([k, v]) => `${k} → ${v}`).join(', '));
}

// 11: edges: the row just above the Wildlife picture's torn edge is kraft (no cream band); no stray line under the phone strips
for (const [w, touch] of [[1440, false], [1024, true], [390, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch });
  await evaluate(loadAll);
  await scrollToSel('.wildlife__img', 300);
  // the bear walks down behind the picture as you scroll, so it can sit on this row: hide it and the line, this checks the paper only
  await evaluate(`document.querySelectorAll('.experience__bear, .experience__line').forEach(e => e.style.visibility = 'hidden'); true`);
  const y = await evaluate(`document.querySelector('.wildlife__img').getBoundingClientRect().top + scrollY`);
  const img = decodePng(await shot(`s5-${w}-seam-row.png`, false, { x: 0, y: y - 6, width: w, height: 12 }));
  const KRAFT = [0xE8, 0xDC, 0xC3], PAGE = [0xF6, 0xF2, 0xEA];
  let cream = 0, n = 0;
  for (const row of [4, 5]) for (let x = 0; x < img.w; x++) { n++; const c = img.at(x, row); if (dist(c, PAGE) < dist(c, KRAFT) || dist(c, KRAFT) > 30) cream++; }
  if (cream) s5bad(`${w}px: ${cream} of ${n} pixels just above the Wildlife picture are not kraft`);
  s5.notes.push(`- ${w}px seam: ${n - cream}/${n} pixels above the Wildlife picture are kraft`);
  if (w <= 700) {
    const g = await evaluate(`(() => { const a = document.querySelector('.experience__numbers').getBoundingClientRect(), b = document.querySelector('.experience__sheet').getBoundingClientRect(); return { y: a.bottom + scrollY + 8, h: b.top - a.bottom - 10 }; })()`);
    if (g.h > 2) {
      await evaluate(`(async () => { scrollTo(0, ${g.y} - 200); await new Promise(r => setTimeout(r, 300)); return 1; })()`);
      const im = decodePng(await shot(`s5-${w}-under-strips.png`, false, { x: 0, y: g.y, width: w, height: Math.floor(g.h) }));
      let off = 0;
      for (let yy = 0; yy < im.h; yy++) for (let x = 0; x < im.w; x++) if (dist(im.at(x, yy), PAGE) > 12) off++;
      if (off) s5bad(`${w}px: ${off} non-page pixels between the strips and the kraft sheet (stray line)`);
      s5.notes.push(`- ${w}px under the strips: ${off} off-colour pixels in ${Math.floor(g.h)}px`);
    }
  }
}

// 12: phone strips: each number + label group centred (±2px), no label wraps at ≤520px
for (const w of [520, 430, 390, 360, 700]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch: true });
  const r = await evaluate(`[...document.querySelectorAll('.experience__strip-paper')].map(p => { const b = p.getBoundingClientRect(), n = p.querySelector('strong').getBoundingClientRect(), s = p.querySelector('span');
    const sr = s.getBoundingClientRect(), lh = parseFloat(getComputedStyle(s).lineHeight); const l = Math.min(n.left, sr.left), r = Math.max(n.right, sr.right);
    return { off: +((l + r) / 2 - (b.left + b.width / 2)).toFixed(2), lines: Math.round(sr.height / lh), text: s.textContent }; })`);
  for (const s of r) {
    if (Math.abs(s.off) > 2) s5bad(`${w}px strip "${s.text}": group ${s.off}px off centre`);
    if (w <= 520 && s.lines > 1) s5bad(`${w}px strip "${s.text}" wraps`);
  }
  s5.notes.push(`- ${w}px strips: centre offsets ${r.map(s => s.off).join(' / ')}px; label lines ${r.map(s => s.lines).join('/')}`);
}

// 13: hero labels: click / tap shows that side and the page does NOT scroll (Thomas, after Sprint 5: "clickable, but not scroll")
for (const [w, touch] of [[1440, false], [390, true]]) {
  for (const [label, want] of [['.choice--gaming', 'gam'], ['.choice--wildlife', 'eco']]) {
    await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch });
    await evaluate(loadAll);
    await evaluate(`(async () => { document.documentElement.style.scrollBehavior = 'auto'; scrollTo(0, 0); await new Promise(r => setTimeout(r, 200)); return 1; })()`);
    if (touch) await evaluate(`document.querySelector('${label}').click(); true`);
    else {
      const b = await evaluate(`(() => { const r = document.querySelector('${label}').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; })()`);
      await mouse(b.x, b.y);
      await S('Input.dispatchMouseEvent', { type: 'mousePressed', x: b.x, y: b.y, button: 'left', clickCount: 1 });
      await S('Input.dispatchMouseEvent', { type: 'mouseReleased', x: b.x, y: b.y, button: 'left', clickCount: 1 });
    }
    await settle(1500);
    const r = await evaluate(`({ y: scrollY, side: document.querySelector('.hero-wrap').dataset.side })`);
    if (r.y !== 0) s5bad(`${w}px ${label}: the page scrolled to ${r.y}px after the click`);
    if (r.side !== want) s5bad(`${w}px ${label}: side is "${r.side}", expected "${want}"`);
    s5.notes.push(`- ${w}px ${label}: side ${r.side}, page stays at ${r.y}px`);
  }
}

// 14: copy the email: clipboard, "Copied", back after 1.6s
{
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false });
  await send('Browser.grantPermissions', { origin: ORIGIN, permissions: ['clipboardReadWrite', 'clipboardSanitizedWrite'] });
  await S('Emulation.setFocusEmulationEnabled', { enabled: true });
  const r = await evaluate(`(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms));
    document.querySelector('[data-panel="connect"]').click(); await wait(500);
    const c = document.querySelector('.nav__copy'), s = document.querySelector('.nav__copied'); c.click(); await wait(250);
    let clip = ''; try { clip = await Promise.race([navigator.clipboard.readText(), wait(2000).then(() => { throw new Error('timed out'); })]); } catch (e) { clip = 'read failed: ' + e.message; }
    const now = { clip, said: s.textContent, done: c.classList.contains('is-done'), shown: s.classList.contains('is-on') };
    await wait(1600); const later = { said: s.textContent, done: c.classList.contains('is-done'), shown: s.classList.contains('is-on') };
    return { now, later }; })()`);
  if (r.now.clip !== 'emilie.giraud.ww@gmail.com') s5bad(`copy: clipboard holds "${r.now.clip}"`);
  if (r.now.said !== 'Copied' || !r.now.done || !r.now.shown) s5bad('copy: no "Copied" / check after clicking');
  if (r.later.done || r.later.shown) s5bad('copy: the check / "Copied" did not revert after 1.6s');
  s5.notes.push(`- Copy: clipboard "${r.now.clip}", shows "${r.now.said}", reverted after 1.6s: ${!r.later.done && !r.later.shown}`);
}

// keyboard: Tab order and the 3px focus ring on the connect tag, the menu button and the language buttons; skip link target
for (const [w, touch] of [[1440, false], [390, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h: 900, touch });
  const seen = [];
  for (let i = 0; i < 4; i++) {
    await key('Tab', 'Tab', 9);
    seen.push(await evaluate(`(() => { const a = document.activeElement, cs = getComputedStyle(a); return (a.getAttribute('aria-label') || a.textContent.trim()).slice(0, 24) + ' [' + cs.outlineStyle + ' ' + cs.outlineWidth + ']'; })()`));
  }
  const ring = await evaluate(`(() => { const out = {}; for (const s of ['.nav__cta', '.nav__menu', '.nav__langs--bar [lang=en]']) { const e = document.querySelector(s); if (!e.offsetWidth) continue; e.focus(); const cs = getComputedStyle(e); out[s] = cs.outlineStyle + ' ' + cs.outlineWidth; } return out; })()`);
  for (const [s, v] of Object.entries(ring)) if (v !== 'solid 3px') s5bad(`${w}px: focus ring on ${s} is "${v}"`);
  const skip = await evaluate(`(async () => { document.querySelector('.skip').click(); await new Promise(r => setTimeout(r, 400)); return location.hash; })()`);
  if (skip !== '#what-i-do') s5bad(`${w}px: skip link goes to ${skip}`);
  s5.notes.push(`- ${w}px first Tabs: ${seen.join(' → ')}; focus rings ${JSON.stringify(ring).replace(/"/g, '')}; skip link → ${skip}`);
}
// keyboard on a panel: open connect with Enter, Tab goes into the sheet next, Esc returns
{
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false });
  await evaluate(`document.querySelector('[data-panel="connect"]').focus(); true`);
  await key('Enter', 'Enter', 13); await settle(500);
  await key('Tab', 'Tab', 9);
  const into = await evaluate(`document.activeElement.closest('#nav-connect') ? document.activeElement.textContent.trim() : 'outside: ' + document.activeElement.textContent.trim()`);
  await key('Escape', 'Escape', 27); await settle(400);
  const back = await evaluate(`document.activeElement.dataset.panel || document.activeElement.textContent`);
  if (into.startsWith('outside')) s5bad(`Tab after opening Let’s connect goes ${into}`);
  if (back !== 'connect') s5bad('Esc did not return focus to Let’s connect');
  s5.notes.push(`- Keyboard: Enter on Let’s connect, Tab → "${into}", Esc → focus on ${back}`);
}

// reduced motion: no nav transitions
{
  await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false, calm: true });
  const t = await evaluate(`[...document.querySelectorAll('#nav, #nav *')].filter(e => getComputedStyle(e).transitionDuration.split(',').some(d => parseFloat(d) > 0)).map(e => e.className.baseVal ?? e.className).slice(0, 6)`);
  if (t.length) s5bad(`reduced motion: nav element(s) still animate: ${t.join(', ')}`);
  s5.notes.push(`- Reduced motion: ${t.length ? t.join(', ') + ' still animate' : 'nothing in the nav animates'}`);
}

// no JS: links in the bar, Selected work and the menu button hidden, Let's connect shows its sheet, new sections readable
for (const [w, touch] of [[1440, false], [1024, false], [390, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}#nav-connect`, { w, h: 900, touch, noJs: true });
  const r = await evaluate(`(() => { const vis = s => { const e = document.querySelector(s); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility === 'visible'; };
    const links = [...document.querySelectorAll('.nav__links > li > a')].filter(a => a.getClientRects().length).length;
    return { links, work: vis('.nav__work-btn'), menu: vis('.nav__menu'), sheet: vis('#nav-connect'), linkedin: vis('.nav__linkedin'), help: document.querySelectorAll('.help__card').length, wl: document.querySelectorAll('.wildlife__card').length,
      ctaHref: document.querySelector('.nav__cta').getAttribute('href'), scroll: document.scrollingElement.scrollWidth > innerWidth + 1 }; })()`);
  if (r.links !== 4) s5bad(`${w}px no-JS: ${r.links} nav links shown`);
  if (r.work || r.menu) s5bad(`${w}px no-JS: Selected work or the menu button is shown`);
  if (!r.sheet || !r.linkedin) s5bad(`${w}px no-JS: Let’s connect (${r.ctaHref}) does not show its sheet`);
  if (r.scroll) s5bad(`${w}px no-JS: horizontal scroll`);
  s5.notes.push(`- ${w}px no JS: ${r.links} links, connect → sheet shown: ${r.sheet}, Selected work/menu hidden: ${!r.work && !r.menu}, help cards ${r.help}, wildlife cards ${r.wl}`);
  await shot(`s5-${w}-no-js-connect.png`);
}

// shots (compare with reference/screenshots/v8-*.png)
for (const [w, h, touch] of [[1440, 900, false], [1024, 768, true], [390, 844, true]]) {
  await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch });
  await evaluate(loadAll);
  await shot(`s5-${w}-top.png`);
  await scrollToSel('#what-i-do'); await shot(`s5-${w}-help.png`);
  // the seam: walk down so the bear has followed, then park with the picture's top a little below the middle
  await evaluate(`(async () => { document.documentElement.style.scrollBehavior = 'auto'; const t = document.querySelector('.wildlife__scene').getBoundingClientRect().top + scrollY - innerHeight * .55; for (let y = scrollY; y < t; y += 300) { scrollTo(0, y); await new Promise(r => setTimeout(r, 30)); } scrollTo(0, t); await new Promise(r => setTimeout(r, 1500)); return 1; })()`);
  await shot(`s5-${w}-seam.png`);
  await scrollToSel('.wildlife__body', 64 + 40); await shot(`s5-${w}-wildlife.png`);
  await scrollToSel('.wildlife__group', 64 + 16); await shot(`s5-${w}-wildlife-cards.png`);
  for (const p of w > 1060 ? ['work', 'connect'] : ['menu', 'connect']) {
    await open(`${ORIGIN}/${HOME_PAGE}`, { w, h, touch });
    await evaluate(loadAll);
    await evaluate(`document.querySelector('[data-panel="${p}"]').click(); true`); await settle(900);
    await shot(`s5-${w}-nav-${p}.png`);
  }
}
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 390, h: 844, touch: true });
await evaluate(loadAll);
await shotSel('s5-390-gaming-strips.png', '.experience__scene', 0);
await open(`${ORIGIN}/${HOME_PAGE}`, { w: 1440, h: 900, touch: false, dpr: 2 });
await evaluate(loadAll);
await shot('s5-nav-bar-2x.png', false, { x: 0, y: 0, width: 1440, height: 64 });
await scrollToSel('.help__card', 120); await shotSel('s5-help-card-2x.png', '.help__card', 12);

/* ---------- Sprint 6 ---------- */
const s7 = await runS7(H6);
const s6 = await runS6(H6), s6files = S6_SHOTS ? await shootS6(H6, S6_PEEK ? OUT : join(ROOT, 'reference', 'screenshots')) : [];

/* ---------- report ---------- */
const bad = rows.filter(r => r.issues.length);
bad.push(...s6.issues);
bad.push(...s7.issues);
bad.push(...s5.issues);
if (navIssues.length) bad.push(...navIssues);
const expBad = expRows.filter(r => r.issues.length);
bad.push(...expBad);
bad.push(...walkRows.filter(r => r.issues.length), ...stampRows.filter(r => r.issues.length));
const md = [
  `# Screenshot review — ${SPRINT.replace(/sprint-(\d+)\/pass-(\d+)/, 'Sprint $1, pass $2')}`, '',
  `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`node tools/shoot.mjs ${SPRINT}\`.`, '',
  `**Automatic checks:** ${bad.length ? `${bad.length} problem state(s), listed below.` : 'no problems found in any state.'}`, '',
  'Files: `<device>-1-neutral.png`, `-2-gaming.png`, `-3-wildlife.png`. Phones are full-page shots (text under the hero). `mock-*` = the approved mock at the same size. `extra-*` = menu, reduced motion, keyboard, no JavaScript.', '',
  'Checks per state: no horizontal scroll · figure flush on the bottom edge · labels fully visible (with room for the hover tilt), not overlapping each other or her head · labels on her hands (desktop/tablet), never on her body (phone: never above her hips) · text sheet inside the hero, clear of both labels, her body and the tagline, opposite the chosen world.', '',
  'Sprint 2 checks: tagline inside the hero, at least 20px above her head (12px on phone), clear of the labels, centred on her within 4px · every nav item’s ink centred on the bar (32px) within 1.5px · "Let’s connect" on one line · Purpose tags inside the band, no line starting with "," or ".". Extra files: `extra-*-nav-2x.png`, `extra-*-purpose.png`, `mock-*-4-purpose.png`.', '',
  '| Screen | State | Text | Seam | Parallax | Figure | Tagline gap | Purpose lines | Sheet | Problems |',
  '|---|---|---|---|---|---|---|---|---|---|',
  ...rows.map(r => `| ${r.name} | ${r.state} | ${r.mode}${r.compact ? ' (16px)' : ''} | ${r.x} | ${r.pa === '0' || !r.hover ? 'off' : 'on'} | ${r.fig.w}×${r.fig.h} | ${r.tagShown ? r.tagGap + 'px' : 'faded'} | ${r.lines} | ${r.sheet ? `${Math.round(r.sheet.width)}×${Math.round(r.sheet.height)}` : '–'} | ${r.issues.join('; ') || 'none'} |`),
  '',
  '## Nav alignment (ink measured on the 2x screenshots, px from the top of the bar)', '',
  'Ink = the visible pixels: text glyphs (links: their capital letter), the bear art without its faint shadow, the tag\'s orange paper without its shadow. Build vs the approved mock, same method; a difference over 1px is a problem (for the tag: its centre, since its torn edge is random).', '',
  '| Size | Item | Build | Mock | Build centre (bar centre 32) |',
  '|---|---|---|---|---|',
  ...navRows,
  '',
  navIssues.length ? `**Nav problems:** ${navIssues.join('; ')}` : '**Nav:** every item within 1px of the mock.',
  '',
  '## Tab order', '',
  ...Object.entries(tabOrder).map(([n, v]) => `- ${n}: ${v}`),
  '',
  '## Experience section (sprints 3 and 4)', '',
  'Checks per screen: strips equal width ±1px and hanging 26–36px below the picture (phone: numbers right-aligned and labels left-aligned ±1px), number never over its label · logo cards equal width · role rail dots on x = 7px ±0.5 and segments dot centre to dot centre ±0.5 · Gaming tag inside the picture · "along the way." on one line (height < 1.3 × font size) · desktop: the line through every stop\'s centre x ±1px (top, middle, bottom of the block) and every ring on its block ±2px · no stop overlapping its card.', '',
  '| Screen | Strips (px) | Card | Title / line off stop centres (px) | Rail dots (x, y) | Problems |',
  '|---|---|---|---|---|---|',
  ...expRows.map(r => `| ${r.name} | ${r.strips.join(' / ')} | ${r.cardW} | ${r.line.title}${r.line.stopOff ? ' · ' + r.line.stopOff : ''} | ${r.dots.map(d => d.join(', ')).join(' · ')} | ${r.issues.join('; ') || 'none'} |`),
  '',
  '### The bear (reduced motion, 40px scroll steps from above the title to the end)', '',
  'Pacing: ≤160px per step and ≥12px from the window edge (desktop) · layers: over a card picture at a crossing, hidden behind each stop block at its centre (desktop) · paws and rings on at the end, off again after scrolling back, never before the bear reaches the logo card · the bear centred on the end dot ±1px with its bottom within the dot.', '',
  '| Screen | Steps | Largest step (px) | Closest to edge (px) | Over a picture | End (dx, bottom below dot top) | Problems |',
  '|---|---|---|---|---|---|---|',
  ...walkRows.map(r => `| ${r.name} | ${r.steps ?? '–'} | ${r.maxStep ?? '–'} | ${r.minEdge ?? '–'} | ${r.crossing ?? '–'} | ${r.end ? JSON.stringify(r.end).replace(/"/g, '') : '–'} | ${r.issues.join('; ') || 'none'} |`),
  '',
  '### Card stamps (first stamp size, then the gap (+) or overlap (−) between stamps, per card)', '',
  '| Width | Button width | Card 1 | Card 2 | Card 3 | Card 4 | Problems |',
  '|---|---|---|---|---|---|---|',
  ...stampRows.map(r => `| ${r.w} | ${r.cta} | ${r.stamps.join(' | ')} | ${r.issues.join('; ') || 'none'} |`),
  '',
  '### No JS, reduced motion, keyboard', '',
  ...Object.entries(noJs).map(([n, v]) => `- ${n}, no JS: line/bear ${v.line ? 'present' : 'absent'}, ${v.paws} paw(s) visible, stop/card overlap: ${v.overlap ? 'yes' : 'no'}, blocks moved vs with JS: ${v.moved}`),
  `- Tab after "Wildlife?": ${ctaFocus.join(' → ')}`,
  '',
  'Trail files: `extra-trail-<width>-{title,leg1,crossing,end,full-end-state}.png` next to `mock-trail-*` (the v7 mock, same scroll positions), `*-trail-stop-N-2x.png`, `*-trail-card-community-1440-2x.png`, `*-trail-card-foot-390-N-2x.png`, `extra-hero-390-neutral-prompt.png`, `extra-*-trail-no-js.png`, `extra-desktop-1440-cta-focus.png`. Compare with `reference/screenshots/trail-*.png`.', '',
  '## Sprint 5 (nav v8, How I can help, Wildlife, the hand-off)', '',
  s5.issues.length ? '**Sprint 5 problems:** ' + s5.issues.join('; ') : '**Sprint 5:** no problems.', '',
  '### Pill centring at 4x (px from the pill\'s inner centre; + = lower)', '',
  ...(s5.pills || []).map(p => '- ' + p), '',
  '### Checks', '',
  ...s5.notes, '',
  'Sprint 5 shots: `s5-<width>-{top,help,seam,wildlife,wildlife-cards,nav-*}.png` next to `reference/screenshots/v8-*.png`; `s5-390-gaming-strips.png`; `s5-nav-bar-2x.png`, `s5-help-card-2x.png`, `s5-1440-pills-4x.png`; `s5-*-no-js-connect.png`.', '',
  ...Object.entries(anchor).map(([n, a]) => `- ${n}, after the "Experience" link: nav bottom ${a.navBottom}px, tag top ${a.tagTop}px, focusable items in the section: ${a.focusables}`),
  '',
  s6report(s6, s6files), '',
  s7report(s7, []), '',
].join('\n');
await writeFile(join(OUT, 'REPORT.md'), md);
console.log(md);

ws.close(); chrome.kill(); server.close();
await sleep(300);
await rm(profile, { recursive: true, force: true }).catch(() => {});
process.exit(0);
