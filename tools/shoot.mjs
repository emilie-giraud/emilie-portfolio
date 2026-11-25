// Review screenshots + automatic layout checks, no dependencies (Node 22+, Google Chrome).
// Usage (from website/):  node tools/shoot.mjs sprint-2/pass-1
// Writes screenshots/<sprint>/<pass>/*.png and REPORT.md (one folder per review pass)
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join, extname, resolve } from 'node:path';
import { tmpdir } from 'node:os';

const ROOT = resolve(import.meta.dirname, '..');
const SPRINT = process.argv[2] || 'sprint-1/pass-1';
const OUT = join(ROOT, 'screenshots', SPRINT);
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
  const base = p.startsWith('/mock/') ? join(ROOT, 'reference', 'prototype') : join(ROOT, 'site');
  if (p.startsWith('/mock/')) p = p.slice(5);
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
const send = (method, params = {}, sessionId) => new Promise((ok, fail) => { const i = ++id; pending.set(i, { ok, fail }); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const once = method => new Promise(ok => waiters.push({ method, ok }));
const sleep = ms => new Promise(r => setTimeout(r, ms));

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const S = (m, p) => send(m, p, sessionId);
await S('Page.enable');
await S('Runtime.enable');
const evaluate = async expr => (await S('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result.value;

async function open(url, { w, h, touch, calm = false, noJs = false, dpr = 1 }) {
  await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: dpr, mobile: touch && w <= 1024 });
  await S('Emulation.setTouchEmulationEnabled', touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: calm ? 'reduce' : 'no-preference' }, ...(touch ? [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }, { name: 'any-hover', value: 'none' }] : [])] });
  await S('Emulation.setScriptExecutionDisabled', { value: noJs });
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
  await writeFile(join(OUT, file), buf);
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
  for (const a of document.querySelectorAll(mock ? '.links a:not(.connect)' : '.nav__links a')) if (a.getClientRects().length && a.getBoundingClientRect().top < 64) items[a.textContent.trim()] = firstChar(a);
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
  } else {
    const nr = [...document.querySelectorAll('.experience__strip strong')].map(e => R(e).right);
    const ll = [...document.querySelectorAll('.experience__strip span')].map(e => R(e).left);
    if (Math.max(...nr) - Math.min(...nr) > 1) issues.push('phone: numbers not right-aligned (' + nr.map(v => v.toFixed(1)).join('/') + ')');
    if (Math.max(...ll) - Math.min(...ll) > 1) issues.push('phone: labels not left-aligned (' + ll.map(v => v.toFixed(1)).join('/') + ')');
  }
  for (const li of document.querySelectorAll('.experience__strip')) {
    const a = R(li.querySelector('strong')), b = R(li.querySelector('span'));
    if (a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) issues.push('strip "' + li.textContent.trim() + '": number overlaps label');
    const p = R(li); if (a.left < p.left || b.right > p.right + .5) issues.push('strip "' + li.textContent.trim() + '": text sticks out');
  }
  // career path
  const path = document.querySelector('.experience__path'), pr = R(path), pb = P(path, '::before'), [tx, ty] = tr(pb);
  const cards = [...document.querySelectorAll('.experience__card')].map(R);
  let line;
  if (W > 860) {
    const cw = cards.map(c => c.width);
    if (Math.max(...cw) - Math.min(...cw) > .5) issues.push('logo cards not the same width (' + cw.map(Math.round).join('/') + ')');
    const y = pr.top + px(pb.top) + ty + px(pb.borderTopWidth) / 2, x0 = pr.left + px(pb.left), x1 = pr.right - px(pb.right);
    line = { y: +y.toFixed(1), x0: Math.round(x0), x1: Math.round(x1) };
    for (const c of cards) if (Math.abs(c.top + c.height / 2 - y) > 1) issues.push('path line ' + (y - c.top - c.height / 2).toFixed(1) + 'px off a card centre');
    if (Math.abs(x0 - cards[0].left) > 1) issues.push('path line does not start at the first card');
    if (x1 < cards[3].left - 1 || x1 > cards[3].right) issues.push('path line does not end under the last card');
  } else {
    const x = pr.left + px(pb.left) + tx + px(pb.borderLeftWidth) / 2;
    line = { x: +x.toFixed(1) };
    for (const c of cards) if (Math.abs(c.left + c.width / 2 - x) > 1) issues.push('path line ' + (x - c.left - c.width / 2).toFixed(1) + 'px off a card centre');
  }
  // role rail: dots on x = 7px of the list, segments from dot centre to dot centre
  const rail = [...document.querySelectorAll('.experience__roles')].find(o => o.children.length > 1), rl = R(rail);
  const lis = [...rail.children], dots = lis.map(li => { const r = R(li), d = P(li, '::before'); return [r.left + px(d.left) + px(d.width) / 2 - rl.left, r.top + px(d.top) + px(d.height) / 2 - rl.top]; });
  for (const [x] of dots) if (Math.abs(x - 7) > .5) issues.push('rail dot at x ' + x.toFixed(2) + ' (7)');
  lis.slice(0, -1).forEach((li, i) => { const r = R(li), s = P(li, '::after'), y0 = r.top + px(s.top) - rl.top, y1 = y0 + px(s.height), sx = r.left + px(s.left) + px(s.width) / 2 - rl.left;
    if (Math.abs(y0 - dots[i][1]) > .5 || Math.abs(y1 - dots[i + 1][1]) > .5) issues.push('rail segment ' + y0.toFixed(1) + '→' + y1.toFixed(1) + ' vs dots ' + dots[i][1].toFixed(1) + '→' + dots[i + 1][1].toFixed(1));
    if (Math.abs(sx - 7) > .5) issues.push('rail segment at x ' + sx.toFixed(2)); });
  if (lis.some(li => li.children.length) ) issues.push('unexpected markup in roles');
  // title: one line at >= 1024, dashed rules >= 24px both sides
  const h = document.querySelector('.experience__places'), rg = document.createRange(); rg.selectNodeContents(h.querySelector('span'));
  const tl = new Set([...rg.getClientRects()].map(r => Math.round(r.top))).size;
  if (W >= 1024 && tl > 1) issues.push('title on ' + tl + ' lines');
  const rb = px(P(h, '::before').width), ra = px(P(h, '::after').width);
  if (rb < 23.5 || ra < 23.5) issues.push('title rules too short (' + rb.toFixed(0) + '/' + ra.toFixed(0) + 'px)');
  // Gaming tag inside the picture
  const tag = R(document.querySelector('.experience__tag-paper'));
  if (tag.left < img.left || tag.right > img.right || tag.top < img.top || tag.bottom > img.bottom) issues.push('Gaming tag outside the picture');
  return { issues, line, dots: dots.map(d => d.map(v => +v.toFixed(1))), titleLines: tl, rules: [Math.round(rb), Math.round(ra)],
           strips: strips.map(s => Math.round(s.width)), cardW: Math.round(cards[0].width) };
})()`;
const expRows = [];

/* ---------- run ---------- */
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const rows = [];
const record = async (name, state) => { const r = await evaluate(CHECKS); rows.push({ name, state, ...r }); return r; };

for (const [name, w, h, touch] of VIEWPORTS) {
  await open(`${ORIGIN}/`, { w, h, touch });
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
await open(`${ORIGIN}/`, { w: 390, h: 844, touch: true });
await evaluate(`document.querySelector('.nav__menu').dispatchEvent(new MouseEvent('click', { bubbles: true, detail: 1 })); true`); await sleep(200);   // a tap, not a keyboard press
await shot('extra-phone-390-menu-open.png');
await open(`${ORIGIN}/`, { w: 1440, h: 900, touch: false, calm: true });
{ const b = await heroBox(); await mouse(1440 * .12, b.top + b.h * .35); await sleep(600); }
await shot('extra-desktop-1440-reduced-motion-gaming.png'); await record('desktop-1440x900 reduced motion', 'gaming');
await open(`${ORIGIN}/`, { w: 1440, h: 900, touch: false, noJs: true });
await shot('extra-desktop-1440-no-js.png', true);
await open(`${ORIGIN}/`, { w: 390, h: 844, touch: true, noJs: true });
await shot('extra-phone-390-no-js.png', true);
await open(`${ORIGIN}/`, { w: 1440, h: 900, touch: false });
await evaluate(`document.querySelector('.choice--gaming').focus(); true`);
await S('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, text: String.fromCharCode(13) });
await S('Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13 });
await sleep(1200);
await shot('extra-desktop-1440-keyboard-gaming.png'); await record('desktop-1440x900 keyboard', 'gaming');

// sprint 2: nav at 2x (compare with reference/screenshots/*-nav-2x.png) and the Purpose section
const navRows = [], navIssues = [];
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['phone-390', 390, 844, true]]) {
  const ink = {};
  for (const [who, url] of [['mock', `${ORIGIN}/mock/`], ['build', `${ORIGIN}/`]]) {
    await open(url, { w, h, touch, dpr: 2 });
    if (who === 'mock') await evaluate(`document.querySelector('.tm-toggle').style.display = 'none'; true`);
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
  await open(`${ORIGIN}/`, { w, h, touch });
  const p = await evaluate(`(() => { const r = document.querySelector('#purpose').getBoundingClientRect(); return { y: r.top + scrollY - 30, h: r.height + 60 }; })()`);
  await shot(`extra-${name}-purpose.png`, false, { x: 0, y: p.y, width: w, height: p.h });
}
// keyboard: Tab order through the nav and the hero
const tabOrder = {};
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['phone-390', 390, 844, true]]) {
  await open(`${ORIGIN}/`, { w, h, touch });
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

// sprint 3: the Experience section, build next to the mock (compare with reference/screenshots/experience-*.png)
const sectionBox = sel => evaluate(`(async () => { const s = document.querySelector('${sel}'); s.scrollIntoView(); await new Promise(r => setTimeout(r, 300));
  const i = s.querySelector('img'); if (i && !i.complete) await new Promise(r => { i.onload = i.onerror = r; });
  const r = s.getBoundingClientRect(); return { y: r.top + scrollY - 40, h: r.height + 90 }; })()`);
const railBox = sel => evaluate(`(() => { const o = [...document.querySelectorAll('${sel}')].find(o => o.children.length > 1), s = o.parentElement.getBoundingClientRect(), r = o.getBoundingClientRect();
  return { x: s.left - 12, y: s.top + scrollY - 12, width: Math.max(s.width, r.right - s.left) + 24, height: r.bottom - s.top + 24 }; })()`);
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['desktop-1920', 1920, 1080, false], ['tablet-1024', 1024, 768, true], ['phone-390', 390, 844, true]]) {
  for (const [who, url, sel, rails] of [['build', `${ORIGIN}/`, '#experience', '.experience__roles'], ['mock', `${ORIGIN}/mock/`, '#gaming', '.gm .steps']]) {
    await open(url, { w, h, touch });
    const b = await sectionBox(sel);
    await shot(`${who === 'mock' ? 'mock' : 'extra'}-${name}-experience.png`, false, { x: 0, y: b.y, width: w, height: b.h });
    if (name === 'desktop-1440' || name === 'phone-390') {
      await open(url, { w, h, touch, dpr: 2 });
      await sectionBox(sel);
      await shot(`${who === 'mock' ? 'mock' : 'extra'}-${name}-scopely-rail-2x.png`, false, await railBox(rails));
    }
  }
}
// keyboard: the nav's Experience link lands on the section with the tag clear of the sticky nav
const anchor = {};
for (const [name, w, h, touch] of [['desktop-1440', 1440, 900, false], ['phone-390', 390, 844, true]]) {
  await open(`${ORIGIN}/`, { w, h, touch });
  anchor[name] = await evaluate(`(async () => { location.hash = '#experience'; await new Promise(r => setTimeout(r, 600));
    const nav = document.querySelector('header').getBoundingClientRect().bottom, t = document.querySelector('.experience__tag-paper').getBoundingClientRect().top,
      foc = [...document.querySelectorAll('#experience a, #experience button, #experience [tabindex]')].length;
    return { navBottom: Math.round(nav), tagTop: Math.round(t), focusables: foc }; })()`);
  if (anchor[name].tagTop < anchor[name].navBottom + 8) navIssues.push(`${name}: Experience tag under the sticky nav after the anchor jump`);
  if (anchor[name].focusables) navIssues.push(`${name}: focusable items in the Experience section`);
}

/* ---------- report ---------- */
const bad = rows.filter(r => r.issues.length);
if (navIssues.length) bad.push(...navIssues);
const expBad = expRows.filter(r => r.issues.length);
bad.push(...expBad);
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
  '## Experience section (sprint 3)', '',
  'Checks per screen: strips equal width ±1px and hanging 26–36px below the picture (phone: numbers right-aligned and labels left-aligned ±1px), number never over its label · logo cards equal width, dashed line through every card centre ±1px, first card to last (≤860px: vertical, through every card centre) · role rail dots on x = 7px ±0.5 and segments dot centre to dot centre ±0.5 · title on one line at ≥1024, rules ≥24px · Gaming tag inside the picture. Extra files: `extra-*-experience.png` / `mock-*-experience.png`, `*-scopely-rail-2x.png`.', '',
  '| Screen | Strips (px) | Card | Path line | Rail dots (x, y) | Title lines | Rules | Problems |',
  '|---|---|---|---|---|---|---|---|',
  ...expRows.map(r => `| ${r.name} | ${r.strips.join(' / ')} | ${r.cardW} | ${JSON.stringify(r.line).replace(/"/g, '')} | ${r.dots.map(d => d.join(', ')).join(' · ')} | ${r.titleLines} | ${r.rules.join(' / ')} | ${r.issues.join('; ') || 'none'} |`),
  '',
  ...Object.entries(anchor).map(([n, a]) => `- ${n}, after the "Experience" link: nav bottom ${a.navBottom}px, tag top ${a.tagTop}px, focusable items in the section: ${a.focusables}`),
  '',
].join('\n');
await writeFile(join(OUT, 'REPORT.md'), md);
console.log(md);

ws.close(); chrome.kill(); server.close();
await sleep(300);
await rm(profile, { recursive: true, force: true }).catch(() => {});
process.exit(0);
