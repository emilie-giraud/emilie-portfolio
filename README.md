# Emilie Giraud — website

Clean rebuild of Emilie's portfolio: the homepage and the three case pages (`site/work/`), in English, French, Spanish and Catalan.

## See it locally
Double-click `site/index.html`, or for a proper local server:

```
python -m http.server 8000 -d site
```
then open http://localhost:8000

## Put it online (GitHub Pages)
Push this folder to a GitHub repository, then on GitHub: Settings > Pages > Source: **GitHub Actions**. Every push to `main` republishes `site/`.

## Files
- `site/` — the website itself (this is what gets published)
- `tools/prepare_assets.py` — rebuilds the hero images from the originals in `..` (`python tools/prepare_assets.py`)
- `tools/shoot.mjs` — takes the review screenshots into `screenshots/sprint-N/pass-N/` (`node tools/shoot.mjs sprint-1/pass-4`)
- `tools/s7.mjs` — the case-page checks (`node tools/shoot.mjs sprint-7/checks --s7`; `--s7-shots` adds build/prototype shots)
- `tools/sync_partials.mjs` — copies `site/partials/*.html` (nav-work, shore) into the pages (`--check` only reports)
- `tools/localize.mjs` — writes the FR / ES / CA pages from the English ones and `i18n/<lang>.json` (run it after any English change; `--check` lists missing translations). Never edit `site/fr/`, `site/work/*/fr/` (es, ca) by hand.
- `tools/s8.mjs` — the size review: every page in every language at ten widths (`node tools/shoot.mjs sprint-8/size --s8`)
- `CONTEXT.md`, `docs/` — shared language, spec, plan, decisions (ADRs)
- `reference/` — the approved mock and its screenshots (reference only, not published)
