// Shared page parts, written once in site/partials/<name>.html and copied into every page (no build step at runtime,
// and they work without JavaScript). A page opts in with a marker pair where the part goes:
//   <!-- partial:shore -->  …  <!-- /partial:shore -->
// Usage (from website/):  node tools/sync_partials.mjs          copy every partial into every page that has its markers
//                         node tools/sync_partials.mjs --check  only report pages that are out of date (exit 1 if any)
import { readFile, writeFile, readdir } from 'node:fs/promises';
import { join, relative, resolve } from 'node:path';

const SITE = resolve(import.meta.dirname, '..', 'site');
const check = process.argv.includes('--check');

async function pages(dir) {
  const out = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    if (e.isDirectory() && !['partials', 'fr', 'es', 'ca'].includes(e.name)) out.push(...await pages(join(dir, e.name)));   // fr/es/ca: written by tools/localize.mjs
    else if (e.isFile() && e.name.endsWith('.html')) out.push(join(dir, e.name));
  }
  return out;
}

const parts = {};
for (const f of await readdir(join(SITE, 'partials'))) if (f.endsWith('.html')) parts[f.slice(0, -5)] = (await readFile(join(SITE, 'partials', f), 'utf8')).replace(/\r\n/g, '\n').trimEnd();

let stale = 0;
for (const page of await pages(SITE)) {
  const src = await readFile(page, 'utf8'), nl = src.includes('\r\n') ? '\r\n' : '\n';
  let html = src;
  for (const [name, body] of Object.entries(parts)) {
    const re = new RegExp(`(<!-- partial:${name} -->)[\\s\\S]*?(<!-- /partial:${name} -->)`);
    html = html.replace(re, (_, open, close) => open + nl + body.replace(/\n/g, nl) + nl + close);
  }
  if (html !== src) {
    stale++;
    console.log(`${check ? 'out of date' : 'updated'}: ${relative(SITE, page)}`);
    if (!check) await writeFile(page, html);
  }
}
if (check && stale) process.exit(1);
if (!stale) console.log('every page is up to date');
