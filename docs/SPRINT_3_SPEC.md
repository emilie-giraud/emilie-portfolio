# Sprint 3 spec: Experience section, part 1 (picture, numbers, career path)

**Status:** approved by Thomas, 25 Nov 2026. Ready to plan.
**Approved mock (v4):** `reference/prototype/` (local copy), live at https://claude.ai/artifact/JvGVFrYTjnrsXXmTdS7Xe3 (Thomas only).
- v4 has **no test menu**: every value is final.
- The section in the mock is static HTML: `<section class="gm" id="gaming">`, CSS block `/* ===== Gaming section (v4 … */`.
- The previous mock (v2) is kept in `reference/prototype-v2/`.

**Reference screenshots (v4, real fonts):** `reference/screenshots/experience-*.png`.
**Why every value is what it is:** `docs/CHANGES-v3.md`, from "1b" onwards (the v1–v3 proposals before that were rejected).
**Process:** `docs/WORKFLOW.md`, i.e. plan → Thomas's OK → build → verify → report.

As in Sprints 1–2, the mock is a reference, not code to copy. Keep the build's conventions:
- plain static files, no framework (ADR 0004);
- torn shapes precomputed with the seeded generator and stored as custom properties (`--torn-*`);
- no JS for layout;
- verbatim copy (ADR 0003).

**This section needs no JavaScript at all.**

---

## Scope

The section comes **directly after the Purpose banner**. It's the homepage "Experience" section (content.md: Experience + Numbers), presented as the gaming side of Emilie's story.

| # | Item |
|---|---|
| S3.1 | Assets: gaming café picture + four company logos through `tools/prepare_assets.py` |
| S3.2 | Picture block with the "Gaming" tag (the section's `<h2>`) |
| S3.3 | Three orange number strips over the picture's bottom edge |
| S3.4 | Kraft sheet, torn at the top and the bottom, with the centred title |
| S3.5 | Career path: years, logo cards, dashed line, roles |
| S3.6 | Scopely role rail (several roles at one company) |
| S3.7 | Phone and tablet layouts |

**Not in scope:**
- **the four experience cards** ("Getting the message out there", …) and "See a case study". They come after the kraft sheet and will be a later sprint;
- anything below the section;
- the wildlife section.

For now the sheet's torn bottom edge ends the section, and the page background continues below it.

---

## S3.1 Assets
**Picture.**
- Source: `../backgrounds/v5 - Cozy Paper-Craft Gaming Café.png` (1672×941, RGB).
- Export WebP q86 at 1280 and 1672 wide, and **never upscale**, to `site/assets/experience/cafe-1280.webp` and `cafe-1672.webp`. Use `srcset`/`sizes`, `width`/`height`, `loading="lazy"` (it's below the fold), `decoding="async"`.
- **Known limitation:** 1672px is soft above ~1700px viewports. Thomas will provide an upscaled file later. The script must pick it up with no code change: same source argument; also export 2560 when the source is at least that wide.

**Logos.** Original colours, transparent.

| Source (in `C:\Projects\Emilie_Revamp\`) | Output | Aspect after trim |
|---|---|---|
| `Playstation_logo_colour.svg.webp` | `site/assets/experience/logo-playstation.webp` | 1.32 |
| `Gameloft-Logo.png` | `logo-gameloft.webp` | ≈1.44 |
| `Scopely_logo.png` | `logo-scopely.webp` | ≈1.75 |
| `logo-bluetile_640.png` | `logo-bluetile.webp` | ≈4.85 |

- Trim each to its alpha bbox, fit into 480×160, WebP q92.
- **Print each aspect ratio**: the CSS needs `sqrt(aspect)` (S3.5). Use the printed values, not the table's.
- The previous PlayStation file (`new-PlayStation-logo-black-png-medium-size.png`) is not used.

## S3.2 Section and picture
- Markup: `<section class="experience" id="experience" aria-labelledby="experience-title">`. The nav's existing "Experience" link already targets `#experience`.
- Spacing from Purpose: none extra. The picture starts right under the Purpose banner (its margin-bottom is already clamp(14px, 1.6vw, 20px)).
- **Picture** `.experience__scene` (position relative):
  - img: `width:100%; height:clamp(380px,44vw,640px); object-fit:cover; object-position:50% 78%` (less ceiling, people in the middle band).
  - **Fades** into the page, the same gradient as the hero's bottom edge (`rgba(246,242,234,0) → rgba(246,242,234,.7) at 55% → page colour`):
    - top 11% tall, gradient to top;
    - bottom 16% tall, gradient to bottom.
  - alt: "Papercut scene of a cosy gaming café: friends playing on orange sofas with controllers, arcade cabinets, plants and a coffee bar".
- **"Gaming" tag = the section's `<h2 id="experience-title">`:**
  - position absolute, `top: clamp(64px,8vw,120px)`, `left: max(4vw,16px)`, `transform: rotate(-3deg)`, `filter: drop-shadow(5px 4px 0 var(--gaming-ink))`;
  - paper: #E58A5C, text #4A1E0D, Dela Gothic One clamp(26px, 2.7vw, 38px)/1, padding 16px 30px 19px, torn edge 5px (new `--torn-gaming-h2`, or reuse the hero label's generator settings).
  - **No question mark.**

## S3.3 Number strips
Copy (content.md "Numbers"):
- **10+** Years of experience
- **1M+** Community members reached
- **400+** Creators engaged

**"6 Multinationals and startups supported" is deliberately removed** (Thomas: the companies are shown instead, in S3.5).

- Markup: a list inside the picture block (`<ul class="experience__numbers">`). Each `<li>` holds the number (`<b>` or `<strong>`) and the label (`<span>`).
- **Desktop and tablet (>700px):**
  - Row: position absolute, `left:0; right:0; bottom: calc(-1 * clamp(26px,2.4vw,36px))` (hangs below the picture's edge), `max-width:1152px; margin-inline:auto; padding-inline:16px`, flex, centred, gap clamp(18px, 2.4vw, 32px), above the fades (z-index 2).
  - Each strip: `flex: 1 1 0; min-width: 0`, so the three are equal width. Wrapper `filter: drop-shadow(5px 5px 0 #4A1E0D)`.
  - Paper: #E58A5C, torn 4px (18×4 points, **one shape per strip**), `display:flex; align-items:center; justify-content:center; gap:16px; padding:20px 24px 22px; height:100%`.
  - Number: Dela clamp(34px, 3.7vw, 54px)/1, #4A1E0D, **`flex:none` (it must never shrink under the label)**.
  - Label: Atkinson 700 clamp(15px, 1.3vw, 18px)/1.2, #4A1E0D, `max-width:17ch; text-wrap:balance; flex:0 1 auto; min-width:0`. "Community members reached" breaks over 2 lines; the other two fit on 1 at 1440.
- **Phone (≤700px):**
  - The strips stack under the picture: position relative, margin `-44px 16px 0` (they overlap the picture's faded bottom), `display:grid; grid-template-columns: auto minmax(0,1fr); row-gap:12px`.
  - Each strip and its paper use `grid-column: 1/-1; grid-template-columns: subgrid`, so **all numbers right-align in one column and all labels start on one line**. Column gap 14px, padding 14px 18px 16px.
  - Number 34px, `text-align:right`; label `max-width:none`.
  - Picture height on phone: 360px, `object-position: 56% 60%`. Tag at `top:44px; left:16px`.

## S3.4 Kraft sheet and title
- Sheet `.experience__sheet`: background **#E8DCC3**, `position:relative`, margin-top clamp(78px, 7.6vw, 108px) (clears the hanging strips; phone 48px), padding clamp(52px, 5.6vw, 76px) 0 clamp(44px, 4.6vw, 64px).
- **Torn top edge** (paper laid over the page):
  - a page-coloured jagged strip at the top (`::before`, height 24px, `top:-1px`, z-index 1);
  - the shape: 61 points across, each 6–20px deep, straight top edge;
  - a copy of the same shape in `rgba(74,30,13,.22)`, 4px lower (`::after`, `top:3px`), as the tear's shadow.
- **Torn bottom edge:** the same idea mirrored at the bottom, i.e. a page-coloured jagged strip covering the sheet's last ~20px plus its shadow copy, with its **own** shape (not the top one).
  - In the mock, the bottom tear belongs to the next block (the cards). Since the cards aren't in this sprint, put it on the sheet itself.
- **Title:** `<h3 class="experience__places">` "A few places I’ve helped along the way."
  - Centred, Dela clamp(24px, 2.6vw, 38px)/1.12, forest #1E3A2F, `text-wrap:balance`.
  - **Dashed rules either side:** flex row, gap clamp(16px, 2vw, 28px); `::before` and `::after` with `flex:1 1 0; min-width:24px; border-top:3px dashed rgba(30,58,47,.35)` (the career path's dash).
  - Margin-bottom clamp(30px, 3.4vw, 44px).
  - One line on desktop (≥1024); balanced over 3 lines on phone.
  - **New copy: NEEDS EMILIE APPROVAL.**

## S3.5 Career path
- Markup: an ordered list `.experience__path` (chronological), 4 stops. Each stop holds:
  - year (Dela 18px/1, forest);
  - the logo card (`<img alt="PlayStation">` etc.);
  - the roles as `<ol>`.

| Year | Logo | Roles (as shown) |
|---|---|---|
| 2013–2015 | PlayStation | Lead Community Manager |
| 2016–2018 | Gameloft | Digital Marketing Specialist |
| 2018–2025 | Scopely | Marketing Director · Player Experience Director · Lead Community Manager (latest first, S3.6) |
| 2026–present | Bluetile | Head of Community |

  - Source: Emilie's LinkedIn via Thomas, **not content.md, so NEEDS EMILIE APPROVAL**. LinkedIn lists the PlayStation role as "Sony Computer Entertainment Europe"; it's shown with the PlayStation logo.
  - Years appear **only** above the logo, never repeated under the roles.
- **Desktop/tablet (>860px):**
  - Grid of 4 equal columns, gap 24px. Each stop is a flex column, `align-items:flex-start`, gap 12px.
  - **Logo card:**
    - wrapper `width:min(100%,200px)` (all four cards the same width), `filter: drop-shadow(4px 4px 0 #1E3A2F)`;
    - paper in the **page colour** #F6F2EA, height 88px, flex-centred, padding 0 20px, torn 4px (one shape per card).
  - **Logo size, balanced by visual weight, not height:** `height: calc(62px / sqrt(aspect))`, `width:auto; max-width:100%`. Put the `sqrt(aspect)` per logo in a custom property; the values come from S3.1.
  - **Dashed line:** `::before` on the path, absolute, `top:74px` (= 18px year + 12px gap + half of the 88px card), `left:0; right:calc(25% - 18px)` (starts at the first card, ends at the last), `border-top:3px dashed rgba(30,58,47,.35)`. The cards sit on top of it.
  - Roles: Atkinson 700 15px/1.35, forest, margin-top 4px.
- **≤860px: the path turns vertical.**
  - One column, gap 28px.
  - Each stop is a grid `min(160px,44vw) | 1fr`, column gap 20px, row gap 8px: logo card on the left spanning both rows (`width:100%`, height 76px), year and roles on the right (year padding-top 6px).
  - The dashed line becomes vertical through the cards' centres: `top:0; bottom:0; left:min(80px,22vw); border-left:3px dashed …`.

## S3.6 Scopely role rail (several roles at one company)
Applies only to a roles list with more than one item (`ol:has(li+li)`; give it `reversed` so the numbering semantics match "latest first").
- List padding-left 22px. Roles: weight 400; **the latest (first) role is bold**. Gap between roles 10px.
- **Dots,** all centred on x = 7px of the list and on the first text line (≈10px):
  - earlier roles: hollow, 10px, `border:2px solid #1E3A2F`, filled with the sheet colour #E8DCC3, at `left:-20px; top:5px` relative to the `li`;
  - latest role: filled #C9552A, 14px, at `left:-22px; top:3px`.
- **Rail:** each role except the last draws the segment from **its own dot's centre to the next dot's centre**: `li:not(:last-child)::after { left:-16px; top:10px; width:2px; height:calc(100% + 10px); background:#1E3A2F }`.
  - This keeps the line exact when a role wraps over two lines on phone. A single line from the list's top to bottom does not.
  - Dots sit above the rail (z-index 1).
- Single-role companies: plain text, no dot, no rail.
- **Accept when:** every dot centre is within ±0.5px of x = 7px, and every segment starts and ends at a dot centre (±0.5px), at 1440 and at 390 (where "Player Experience Director" wraps).
  - Mock measurements: dots at y 10 / 40.3 / 70.5 (desktop) and 10 / 40.3 / 90.8 (390px); segments join them exactly.
  - See `reference/screenshots/experience-scopely-rail-2x.png` and `-phone-2x.png`.

## S3.7 Torn shapes to add (seeded generator, stored as custom properties)
- `--torn-gaming-h2`: 5px.
- `--torn-strip-1…3`: 4px, 18×4 points.
- `--torn-logo-1…4`: 4px, 18×4 points.
- `--rip-top`, `--rip-bottom`: 61 points, 6–20px deep, one straight side.

Each strip and each card gets its own shape, so they don't look identical.

---

## Copy not in content.md (add to the Emilie list)
- "Gaming" as the section heading (the hero label "Gaming?" without the question mark). content.md's Experience kicker "Where I've made a difference" and H2 "A few things I've built along the way." are **not used**, by Thomas's decision. The H2's text may come back with the cards sprint.
- "A few places I’ve helped along the way." (new).
- All roles and years in the career path (from LinkedIn), and whether Bluetile (her current job) should appear.
- The picture's alt text.
- Removed on purpose: "6 Multinationals and startups supported".

## Verification
Run `node tools/shoot.mjs sprint-3/pass-1`. **Add these checks:**
1. No horizontal scroll at 360–2560.
2. **Strips:** on desktop/tablet the three are equal width (±1px). In each, the number's box doesn't overlap the label's box. Strips overlap the picture's bottom edge by 26–36px. On phone, the numbers' right edges align (±1px) and the labels' left edges align (±1px).
3. **Path (desktop):** all logo cards the same width; the dashed line's y is within ±1px of each card's vertical centre; the line starts at the first card and ends at the last. **(Phone):** the line's x is within ±1px of each card's horizontal centre.
4. **Rail:** as in S3.6 (dots and segments ±0.5px) at 1440 and 390.
5. **Title:** one line at ≥1024; the dashed rules visible on both sides at every width (min 24px).
6. "Gaming" tag fully inside the picture and not overlapping the people band (visual check against the reference).

Shots to add: the section at 1440×900, 1920×1080, 1024×768 and 390×844, plus the Scopely rail at 2× (1440 and 390). Compare with `reference/screenshots/experience-desktop-1440.png`, `-1920`, `-tablet-1024`, `-phone-390`, `-scopely-rail-2x`, `-scopely-rail-phone-2x`.

Then the usual passes:
- keyboard: the section has no focusable items; the nav "Experience" link lands on it with the sticky nav not covering the tag (`scroll-padding-top` already set);
- reduced motion (nothing animates here);
- no-JS (identical);
- every visible word against `../content.md` plus the Emilie list above.

Update `docs/PLAN.md` (a Sprint 3 plan + build notes) and `CONTEXT.md` if names change, then report.
