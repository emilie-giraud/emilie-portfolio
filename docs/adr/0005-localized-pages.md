# ADR 0005 — French, Spanish and Catalan pages, generated from the English ones

**Status:** accepted (26 Nov 2026, Sprint 8; Thomas: "localize the text, review Emilie's website, fill the gaps")

## Context
Her live site (`emilie-giraud-portfolio.lucidhorn32.chatgpt.site`) has her own FR / ES / CA translations: the homepage switches with `?lang=fr`, the case pages live at `/work/<page>/fr/`. The rebuild showed FR / ES / CA greyed out until every line was translated. The site is plain static HTML (ADR 0004), and its English copy keeps changing (content.md, flags for Emilie).

## Decision
- Each language is a real page, at her addresses: `site/<lang>/` (homepage) and `site/work/<page>/<lang>/` (case pages). Her old `?lang=fr` links land on `fr/` (a two-line script on the English homepage).
- The pages are **generated** by `tools/localize.mjs` from the English pages and `i18n/<lang>.json`, and committed (like `tools/sync_partials.mjs`): no step at runtime, no framework. `--check` fails on a missing translation or a page out of date. Never edit a generated page.
- A translation unit is a text block with its inline markup as numbered placeholders (`she weighed <0>43 kg</0>`), or an attribute (`@alt text`). Links are re-pointed to the same page in the same language.
- `i18n/<lang>.json` keeps **"hers"** (Emilie's own translations, read from her live site) apart from **"drafted"** (no translation on her site: new or reworded English). Drafted lines follow ADR 0003's rule: to confirm with Emilie.
- The language group is a set of links (`hreflang`, `aria-current`), so it works without JavaScript.

## Consequences
- After any English change: run `node tools/localize.mjs`; `--check` lists what needs translating.
- Layouts sized to the English words (one-line titles, the games H1) need a rule for longer translations; `tools/s8.mjs` checks every page in every language at ten widths.
