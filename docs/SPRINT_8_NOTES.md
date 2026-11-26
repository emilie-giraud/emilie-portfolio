# Sprint 8: the French, Spanish and Catalan pages

Asked by Thomas on 26 Nov 2026, right after Sprint 7: "localize the text, review Emilie's website for reference, fill the gaps, review all localization for size". Decision record: ADR 0005.

## What was built
- **12 pages**, at her live addresses: `fr/`, `es/`, `ca/` (homepage) and `work/<page>/fr/`, `es/`, `ca/` (the three case pages). Her old `?lang=fr` (es, ca) homepage links land on the right language.
- **`tools/localize.mjs`** writes them from the English pages and `i18n/<lang>.json`; `--check` fails on a missing translation or a page out of date. Links are re-pointed to the same language, the language group and `<link rel="alternate" hreflang>` to the same page in each language.
- **The language group** is four links now (no longer greyed out), with `aria-current` on the current one; the pill sits under it with or without JavaScript.
- **Copy**: 274 of 326 units per language are **hers**, read from her live site (her homepage strings and her three case pages, aligned block by block), with the bold words and tags placed by hand. **52 per language are drafted** (her site has no translation: new or reworded English such as "Hi, I’m Emilie!", "Gaming?" / "Wildlife?", the swipe prompt, job titles, the skip link, image descriptions, carousel and quiz labels). They are listed in content.md "Translations (Sprint 8)": to confirm with Emilie.
- Her own iframe titles for the three trailers (read from her games page) are now on the English page too.

## The size review (`tools/s8.mjs`, `node tools/shoot.mjs sprint-8/size --s8`)
Every page in EN / FR / ES / CA at 1440, 1280, 1060, 1000, 860, 768, 700, 430, 390 and 360, closed and with the work panel or menu open: page width, text clipped or off the window, one-line labels, the bar on one row, hero labels, covered captions and headings, console errors and failed loads. Pass 1: 642 findings (many from the probe itself); final pass: none. What it found and what changed:
- **Titles sized to the English words** (one line, sized by the column): "What I’m good at." (ES, CA), "along the way." (FR) now take a per-language width (`--help-em`, `--way-em`), so they shrink to stay on one line.
- **Hero labels** keep the English width with a smaller type (`--lk`: FR .72, CA .8). Spanish uses **"¿Juegos?"** (drafted) instead of "¿Videojuegos?", which would have needed 60% type.
- **Games H1** ("Communication et communautés dans le jeu vidéo" is 57% longer than "Comms & community"): on translated pages it wraps naturally (balanced) instead of the two fixed lines; smaller on phones.
- **Phones**: the Purpose banner's long terms, the help skill tabs, the connect sheet title and the Selected work section tag may wrap when a translation doesn't fit; the band titles take a smaller size for long words (FR "Communication"). English sizes are unchanged.
- **Bugs found on the way**: the generator left `<script src>` unchanged (no scripts ran on translated pages), the trail's bear picture path was relative to the English page, the hidden connect sheet widened Catalan phones by 59px. All fixed; the size review now also fails on console errors.

## Not done / can't match
- The **carousel slides** and the Call 112 picture are images with English text; her site uses the same English images.
- **"→"** (in "Research and Conservation → Satellite tracking") is not in the self-hosted font subset; it falls back to a system font, in English too.
- The language-name labels (English, Français…) and her proper names (Mission Beach Wildcare, Fundació CRAM, game titles) stay as they are.
- The required **CRAM credit** stays "Photography © Fundació CRAM", as on her translated pages.
