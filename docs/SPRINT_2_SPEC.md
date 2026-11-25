# Sprint 2 spec: nav refresh, hero tagline, Purpose banner

**Status:** approved by Thomas, 24 Nov 2026. Ready to plan.
**Approved mock (v2):** `reference/prototype/` (local copy), live at https://claude.ai/artifact/YM8i2BR3gstK9g3UkeDMzw (Thomas only). The v1 mock is kept in `reference/prototype-v1/`.
**Reference screenshots (v2, real fonts):** `reference/screenshots/`.
**Change log with every value and the reasons:** `docs/CHANGES-v2.md`. This spec is the build-ready summary of it.
**Process:** `docs/WORKFLOW.md`, i.e. plan → Thomas's OK → build → verify → report.

The mock is a reference, not code to copy. The build keeps its own architecture: positions are computed in CSS from `--fh`/`--fw`, not measured with JS (PLAN.md §3). The mock measures the tagline position in JS only because it's a prototype.

---

## Scope

| # | Item | Where |
|---|---|---|
| S2.1 | Logo: bear sticker + "emilie." wordmark | nav |
| S2.2 | "Let's connect" becomes a torn orange tag, always visible | nav |
| S2.3 | Optical vertical alignment of every item in the nav bar | nav |
| S2.4 | Figure height 86% → 80% of the hero; phone hero a bit taller | hero |
| S2.5 | Tagline "Hi, I'm Emilie!" above her head | hero |
| S2.6 | New Purpose section: torn green banner with inline key-term tags | below hero |
| S2.7 | Bear asset in the pipeline; Instrument Serif dropped | tools / fonts |

**Not in scope:** sections other than Purpose; the mock's test menu and its "plain" tagline variant; the empty space on phone under the hero (see Open questions); any copy change that isn't listed here.

---

## S2.1 Logo: bear sticker + wordmark
- Markup: `<a class="nav__logo" href="./">` with the sticker `<img alt="">` and the text `emilie.` (from content.md). The link's accessible name comes from the text.
- Layout: `display:flex; align-items:center; gap:10px`, `margin-right:auto`, text colour `--forest` #1E3A2F, no underline.
- Sticker: 46×46px, `object-fit:contain`, `transform: translateY(-2px) rotate(-6deg)`, `filter: drop-shadow(2px 3px 0 rgba(74,30,13,.25))`.
  - Hover (on the link): `translateY(-2px) rotate(4deg) scale(1.08)`, transition `.25s cubic-bezier(.3,1.6,.5,1)` (springy).
  - Only the sticker moves on hover. No transition with reduced motion.
- Wordmark: Dela Gothic One 22px/1, `position:relative; top:-3px` (optical, see S2.3). **Replaces Instrument Serif 28px.**
- ≤700px: sticker 40×40px, wordmark 19px, gap 8px.

## S2.2 "Let's connect" tag
- Text: `Let’s connect` with the typographic apostrophe, as the build already uses. **The ↗ arrow is removed** (Thomas's decision; listed for Emilie below).
- **Always visible in the bar, at every width.** Move it out of the `<ul>` that becomes the menu panel, so it sits in the bar between the links and the Menu button. It is not duplicated inside the panel. Desktop looks the same as before (last item on the right).
- Wrapper `<a class="nav__cta">`:
  - `display:inline-flex; align-items:center`.
  - `filter: drop-shadow(3px 3px 0 #4A1E0D)`, `transform: translateY(-1.5px) rotate(-2deg)`, transition `.2s`.
- Paper `<span>`:
  - Background #E58A5C, text #4A1E0D, Atkinson Hyperlegible 700, 15px/1, `white-space:nowrap`.
  - `display:inline-flex; align-items:center; min-height:40px; padding:1px 16px 1px`.
  - Torn edge: a stable-seed polygon, same generator and depth (5px) as the "Gaming?" label, stored as a custom property like `--torn-gaming`.
- Hover: wrapper `translateY(-1.5px) rotate(-3deg) scale(1.05)`; paper background #C9552A, text #FFF6EA.
- Visible focus ring as elsewhere.
- ≤700px: 14px text, padding `1px 12px 1px`.

## S2.3 Nav bar vertical alignment
The bar is 64px, so its centre is at 32px. Every item must look centred on that line. Centring the boxes isn't enough, because the items' ink sits differently:
- the lowercase Dela wordmark's ink sits low;
- the bear art is bottom-heavy;
- the tag's 3px shadow adds weight below it.

The nudges above (wordmark −3px, sticker −2px, tag −1.5px, span padding 1/1) fix that. Measured on 2× screenshots with real fonts, desktop 1440:

| Item | Ink top–bottom (px) |
|---|---|
| Links (Inter 15px, cap height) | 26–37 |
| Wordmark | ≈20.5–39 |
| Sticker art | ≈10–54 |
| Tag paper | ≈12–49 |

The "Let's connect" text sits 1px below the centre of the tag paper; Thomas asked for that.

Links: `.nav__links a { line-height:1; display:inline-flex; align-items:center; min-height:40px }` so every item shares one line box.

**Accept when:** side-by-side with `reference/screenshots/desktop-6-nav-2x.png` and `mobile-4-nav-2x.png`, no item reads high or low; each matches the table within ±1px.

**Phone (≤700px):** nav gap 12px; Menu button side padding 12px; bear + wordmark + tag + Menu all fit on one row at 360px. "Let's connect" must never wrap.

## S2.4 Figure size and phone hero height
- Figure height: **80% of the hero** (was 86%). In the build that means the first term of `--fh`: `min(80cqh, …)` in both the base rule and the ≤700px rule. Everything that derives from `--fh` follows automatically: labels at her fingertips, sheet fitting.
- Phone hero (≤700px): `clamp(440px, 70svh, 600px)` (was `clamp(420px, 66svh, 600px)`), still capped by `100svh − 64px`. This gives the tagline room between the labels and her head.
- Labels on phone: keep the build's current size and position (top 14px, side by side).

## S2.5 Tagline "Hi, I'm Emilie!"
- **New copy, not in content.md.** Thomas asked for it. Mark it `<!-- NEEDS EMILIE APPROVAL -->`.
- Markup: `<p class="hero__hello"><span class="hero__hello-paper">Hi, I’m Emilie!</span></p>` inside `.hero`, after the figures.
  - The existing visually hidden `<h1>` stays as it is.
  - `pointer-events:none`.
- Paper: Dela Gothic One `clamp(26px, 2.9vw, 42px)`/1, text #1E3A2F on #F7F1E3.
  - Padding `14px 26px 17px`, `transform: rotate(-2deg)`.
  - Torn edge: a stable-seed polygon, 5px deep.
  - Hard shadow on the wrapper: `drop-shadow(5px 4px 0 #1E3A2F)`. `white-space:nowrap`.
  - ≤700px: 24px, padding `10px 18px 12px`.
- Position: centred on the figure horizontally, sitting above her head with a clear gap.
  - Her hair starts 2.5% from the top of the figure image, i.e. head top = `100cqh − 0.975 × --fh`.
  - Desktop/tablet: bottom of the tagline 22px above her head → `bottom: calc(var(--fh) * .975 + 22px)`.
  - Never closer than 14px to the top of the hero. If the hero is too short for that, shrink the figure (add a term to `--fh`), never overlap.
  - ≤700px: gap 12px, and the tagline's top must be at least 10px below the bottom of the labels. Add a `--fh` term so she shrinks rather than collides, the same approach the build already uses for her head vs the labels.
- Parallax: moves with the figure (same `translate` as `.world__fig` / `.choice`). Off with reduced motion.
- Hover rule: the pointer over the tagline counts as "over Emilie". The neutral zone extends up from the figure's top to cover the tagline, so hovering it returns to neutral, like her body.
- No-JS: visible, same position.

## S2.6 Purpose section (torn banner + inline tags)
- Placement: directly after the hero block. On phone it comes after the text under the hero.
  - Markup: `<section id="purpose" aria-label="Purpose">`, no visible heading. The nav's existing `#purpose` link now lands here.
  - Spacing: margin-top `clamp(22px, 3vw, 40px)`, margin-bottom `clamp(40px, 6vw, 80px)`.
- Copy, verbatim from content.md "Purpose statement", split into layout pieces (allowed by ADR 0003):
  > My goal is to bring my experience in **[communications]**, **[community]** and **[partnerships]** to organisations working in **[conservation]** and **[environmental restoration]**.

  Brackets = tag. Commas, "and" and the final full stop stay plain text.
- Band: background #1E3A2F, text #F7F1E3, padding `clamp(56px, 7vw, 100px) max(5vw, 16px)`, full bleed.
  - Top and bottom edges torn ≈16px deep (60 points across, stable seed); the sides are straight.
  - Behind it, an under-layer #9BC062 at `inset: -14px 0 -12px`, rotated −0.6deg, torn the same way. It peeks out above and below the band.
- Text: centred, Atkinson Hyperlegible 700, `clamp(26px, 3.2vw, 46px)/1.6`, `max-width: 44ch`, inside a 1320px wrap, `text-wrap: balance`.
- Tags (tidy, no tilt):
  - `display:inline-block; vertical-align:baseline; margin: 0 .06em`.
  - Paper `padding: .06em .32em .12em; line-height: 1.15`, same font and size as the sentence.
  - Torn edge ≈2.5px deep (16 × 4 points, stable seed).
  - Shadow on the wrapper `drop-shadow(3px 3px 0 rgba(0,0,0,.38))`.
  - Orange (communications, community, partnerships): #E58A5C, text #4A1E0D.
  - Green (conservation, environmental restoration): #9BC062, text #1E3A2F.
  - Hover: `translateY(-3px)`, `.2s`; none with reduced motion.
- No orphan punctuation: wrap "[communications]," and "[environmental restoration]." each in `white-space:nowrap`, so no line starts with a comma or full stop.
- Expected wrapping: about 3 lines at 1440, 7 lines at 390. No horizontal scroll from 360 to 2560.

## S2.7 Assets and fonts
- Bear: source `../sticker_bear.png` (1297×1212, RGBA).
  - Add it to `tools/prepare_assets.py`: trim to the alpha bbox, resize to 240px on the long side, WebP q90.
  - Output to `site/assets/brand/sticker-bear.webp` (≈29 KB).
  - Use `width`/`height` attributes; no lazy loading (it's in the bar).
- Instrument Serif is no longer used. Remove its preload and `@font-face`, and delete the file and its licence if nothing else references them.

---

## Not in content.md (list for Emilie, add to the report)
- "Hi, I’m Emilie!" (tagline): new.
- "Let’s connect" without the ↗: Thomas's styling decision.
- Existing ones carried over from sprint 1: "Gaming?" / "Wildlife?", the phone neutral prompt, the page title.

## Verification
1. `node tools/shoot.mjs sprint-2`. **Extend the automatic checks:**
   - the tagline is fully inside the hero, doesn't overlap the labels or her head (gap ≥ 12px on phone, ≥ 20px on desktop), and stays centred on the figure ±4px;
   - every nav item's ink centre is within ±1.5px of 32px;
   - the Purpose band causes no horizontal scroll, and no line starts with "," or ".";
   - "Let's connect" is on one line at every size.
2. Add to the screenshot set: the Purpose section (desktop and phone), and the nav at 2× (1440 and 390).
3. Compare with `reference/screenshots/` at 1440×900 and 390×844:
   - `desktop-1-neutral`, `-2-gaming-hover`, `-3-wildlife-hover`, `-4-purpose`, `-6-nav-2x`;
   - `mobile-1-neutral`, `-2-gaming-tapped`, `-3-wildlife-tapped`, `-4-nav-2x`.
4. Keyboard pass: Tab order is logo → links → Let's connect → Menu (on phone) → Gaming? → Wildlife?.
5. Reduced-motion pass; no-JS pass; diff every visible word against `../content.md`.
6. Update `docs/PLAN.md` build notes and `CONTEXT.md` if names change. Report, including the Emilie list.

## Open questions (not blocking, ask Thomas in the plan step)
- Phone: the area under the hero reserves 230px for the tapped paragraph, so with nothing tapped there's a big gap before the Purpose banner. Options:
  - keep the reserve (no jump when tapping);
  - let it collapse (the banner moves down on tap);
  - show the neutral prompt only and let the space grow on tap.
