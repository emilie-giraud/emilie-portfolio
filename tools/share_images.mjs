// The link-preview pictures (Open Graph): what WhatsApp, LinkedIn, Messenger, Slack… show when someone shares a page.
// 1200×630 JPEGs in site/assets/share/, referenced by the og:image tags in each page's head.
//   - home-<lang>.jpg: the homepage hero (both worlds, her figure, the tagline and the Gaming?/Wildlife? labels in that language),
//     shot without the nav at a fixed 630px hero height.
//   - <page>.jpg: a case page's own picture, cropped to 1200×630 (no text in it, so one for every language).
//   node tools/share_images.mjs     (run it again after changing the hero or a translation of the tagline or labels)
import { createServer } from 'node:http';
import { readFile, mkdir } from 'node:fs/promises';
import { join, extname, resolve } from 'node:path';
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');

const SITE = resolve(import.meta.dirname, '..', 'site'), OUT = join(SITE, 'assets', 'share');
const CASES = {   // page → its picture, and which part of it to keep when cropping (CSS object-position)
  'sea-turtles': ['work/sea-turtles/poster-scene.webp', '50% 72%'],
  'back-to-the-sea': ['work/back-to-the-sea/release-illustration-1200.webp', '50% 55%'],
  'communications-in-games': ['work/eg-console-mobile.webp', '50% 50%'],
  'content-lab': ['work/content-lab/vignette.webp', '50% 50%'],
  'naxos-wild-crew': ['work/naxos-wild-crew/cover.webp', '50% 50%'],   // the deck's cover (English text in it, the same in every language)
};
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.svg': 'image/svg+xml', '.jpg': 'image/jpeg', '.mp4': 'video/mp4' };
const server = createServer(async (req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname); if (p.endsWith('/')) p += 'index.html';
  try { const b = await readFile(join(SITE, p)); res.writeHead(200, { 'content-type': TYPES[extname(p)] ?? 'application/octet-stream' }); res.end(b); }
  catch { res.writeHead(404); res.end(); }
}).listen(0);
const base = `http://localhost:${server.address().port}/`;
await mkdir(OUT, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, reducedMotion: 'reduce' });
for (const lang of ['en', 'fr', 'es', 'ca']) {
  await page.goto(base + (lang === 'en' ? '' : lang + '/'), { waitUntil: 'networkidle' });
  await page.addStyleTag({ content: '.nav, .skip { display: none !important } .hero { --h: 630px !important }' });
  await page.evaluate(() => document.fonts.ready); await page.waitForTimeout(600);
  await page.screenshot({ path: join(OUT, `home-${lang}.jpg`), type: 'jpeg', quality: 85, clip: { x: 0, y: 0, width: 1200, height: 630 } });
  console.log(`wrote assets/share/home-${lang}.jpg`);
}
for (const [name, [src, pos]] of Object.entries(CASES)) {
  await page.setContent(`<style>html,body{margin:0}img{display:block;width:1200px;height:630px;object-fit:cover;object-position:${pos}}</style><img src="${base}assets/${src}">`, { waitUntil: 'networkidle' });
  await page.screenshot({ path: join(OUT, `${name}.jpg`), type: 'jpeg', quality: 85 });
  console.log(`wrote assets/share/${name}.jpg`);
}
await browser.close(); server.close();
