// Review screenshots + automatic layout checks, no dependencies (Node 22+, Google Chrome).
// Usage (from website/):  node tools/shoot.mjs sprint-1/pass-4
// Writes screenshots/<sprint>/<pass>/*.png and REPORT.md (one folder per review pass)
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile, mkdir, writeFile, rm } from 'node:fs/promises';
import { existsSync } from 'node:fs';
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

async function open(url, { w, h, touch, calm = false, noJs = false }) {
  await S('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 1, mobile: touch && w <= 1024 });
  await S('Emulation.setTouchEmulationEnabled', touch ? { enabled: true, maxTouchPoints: 5 } : { enabled: false });
  await S('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-reduced-motion', value: calm ? 'reduce' : 'no-preference' }, ...(touch ? [{ name: 'hover', value: 'none' }, { name: 'pointer', value: 'coarse' }, { name: 'any-hover', value: 'none' }] : [])] });
  await S('Emulation.setScriptExecutionDisabled', { value: noJs });
  const loaded = once('Page.loadEventFired');
  await S('Page.navigate', { url });
  await loaded;
  if (!noJs) await evaluate('document.fonts.ready.then(() => true)');
  await sleep(400);
}
async function shot(file, full = false) {
  const opts = { format: 'png' };
  if (full) {
    const { cssContentSize } = await S('Page.getLayoutMetrics');
    opts.clip = { x: 0, y: 0, width: cssContentSize.width, height: Math.max(cssContentSize.height, 10), scale: 1 };
    opts.captureBeyondViewport = true;
  }
  const { data } = await S('Page.captureScreenshot', opts);
  await writeFile(join(OUT, file), Buffer.from(data, 'base64'));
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
  const torso = { left: f.left + f.width * .3, right: f.right - f.width * .3, top: f.top, bottom: f.bottom };
  if (hit(gam, torso) || hit(eco, torso)) issues.push('a label covers her body');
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
  const x = getComputedStyle(document.querySelector('.hero')).getPropertyValue('--x').trim();
  return { issues, side, mode, x, compact: story.classList.contains('is-compact'), pa: getComputedStyle(wrap).getPropertyValue('--pa').trim(),
           hover: matchMedia('(hover: hover)').matches, fig: { w: Math.round(f.width), h: Math.round(f.height) }, sheet };
})()`;

/* ---------- run ---------- */
await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });
const rows = [];
const record = async (name, state) => { const r = await evaluate(CHECKS); rows.push({ name, state, ...r }); return r; };

for (const [name, w, h, touch] of VIEWPORTS) {
  await open(`${ORIGIN}/`, { w, h, touch });
  await shot(`${name}-1-neutral.png`); await record(name, 'neutral');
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
await evaluate(`document.querySelector('.nav__menu').click(); true`); await sleep(200);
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

// the approved mock at the two reference sizes, for side-by-side comparison
for (const [name, w, h, touch] of [['mock-desktop-1440x900', 1440, 900, false], ['mock-phone-390x844', 390, 844, true]]) {
  await open(`${ORIGIN}/mock/`, { w, h, touch });
  await evaluate(`try { localStorage.removeItem('emilieHero7') } catch (e) {}; document.querySelector('.tm-toggle').style.display = 'none'; true`);
  await shot(`${name}-1-neutral.png`);
  for (const [i, s, sel] of [[2, 'gaming', '#cG'], [3, 'wildlife', '#cE']]) {
    if (touch) await evaluate(`document.querySelector('${sel}').click(); true`);
    else { const b = await heroBox(); await mouse(s === 'gaming' ? w * .12 : w * .88, b.top + b.h * .35); }
    await sleep(1300);
    await shot(`${name}-${i}-${s}.png`, touch);
    if (touch) { await evaluate(`document.querySelector('${sel}').click(); true`); await sleep(900); }
    else { await mouse(w / 2, 5); await sleep(900); }
  }
}

/* ---------- report ---------- */
const bad = rows.filter(r => r.issues.length);
const md = [
  `# Screenshot review — ${SPRINT.replace(/sprint-(\d+)\/pass-(\d+)/, 'Sprint $1, pass $2')}`, '',
  `Generated ${new Date().toISOString().slice(0, 16).replace('T', ' ')} by \`node tools/shoot.mjs ${SPRINT}\`.`, '',
  `**Automatic checks:** ${bad.length ? `${bad.length} problem state(s), listed below.` : 'no problems found in any state.'}`, '',
  'Files: `<device>-1-neutral.png`, `-2-gaming.png`, `-3-wildlife.png`. Phones are full-page shots (text under the hero). `mock-*` = the approved mock at the same size. `extra-*` = menu, reduced motion, keyboard, no JavaScript.', '',
  'Checks per state: no horizontal scroll · figure flush on the bottom edge · labels fully visible (with room for the hover tilt), not overlapping each other or her head · labels on her hands (desktop/tablet), never on her body · text sheet inside the hero, clear of both labels and her body, opposite the chosen world.', '',
  '| Screen | State | Text | Seam | Parallax | Figure | Sheet | Problems |',
  '|---|---|---|---|---|---|---|---|',
  ...rows.map(r => `| ${r.name} | ${r.state} | ${r.mode}${r.compact ? ' (16px)' : ''} | ${r.x} | ${r.pa === '0' || !r.hover ? 'off' : 'on'} | ${r.fig.w}×${r.fig.h} | ${r.sheet ? `${Math.round(r.sheet.width)}×${Math.round(r.sheet.height)}` : '–'} | ${r.issues.join('; ') || 'none'} |`),
  '',
].join('\n');
await writeFile(join(OUT, 'REPORT.md'), md);
console.log(md);

ws.close(); chrome.kill(); server.close();
await sleep(300);
await rm(profile, { recursive: true, force: true }).catch(() => {});
process.exit(0);
