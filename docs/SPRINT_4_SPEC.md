# Sprint 4 spec: Experience section, part 2 (the Trail: title, legs, cards, line and bear)

**Status:** approved by Thomas, 25 Nov 2026 (late evening). Ready to plan.
**Approved mock (v7, "line through the stops"):** `reference/prototype-v7/` (local copy), live at https://claude.ai/artifact/SaH7Z3iWEsPdsZvBT7rZsY (Thomas only).
- The section in the mock: `<section class="gm v7 thru" id="gaming">`, CSS block `/* ===== v7 · Gaming: the Trail */` and the TEST "through" block, script at the end of the page (the second `<script>`).
- Despite the "TEST" comments, the **through** variant is the approved one. The sibling v7 artifact with the line *beside* the stops (https://claude.ai/artifact/E46uP7diuGsWrXVnYiJGKR) is **not** what we build; ignore its `.leg.r` mirroring and `OFF=64` code paths.
- On ≤860px both variants are identical.

**Reference screenshots (real fonts):** `reference/screenshots/trail-*.png` and `hero-390-neutral-prompt.png`.
**Why every value is what it is:** `docs/CHANGES-v7.md`, which includes the things Thomas tried and rejected. Don't bring those back.
**Process:** `docs/WORKFLOW.md`, i.e. plan → Thomas's OK → build → verify → report.

As in Sprints 1–3, the mock is a reference, not code to copy. Keep the build's conventions:
- plain static files, no framework (ADR 0004);
- BEM names in the `experience__*` family;
- torn shapes precomputed and stored as custom properties (`--torn-*`), read from the mock's rendered DOM as in Sprint 3;
- verbatim copy (ADR 0003).

**New:** this section now needs JavaScript (`site/js/trail.js`) for the line and the bear. Layout stays CSS-only: the page must read fine with no JS (see S4.8).

---

## Scope

Sprint 3 built the picture, the number strips and a kraft sheet with a centred title and a horizontal career path. Sprint 4 **keeps the picture and the strips unchanged** and **rebuilds the kraft sheet** into the Trail.

| # | Item |
|---|---|
| S4.1 | Assets: four card pictures, four stamp marks |
| S4.2 | Kraft sheet: paper grain, title block (label + "A few things I’ve built / along the way.") |
| S4.3 | Legs: zigzag layout, each = a stop block + the card she built there |
| S4.4 | Stop blocks (company, year, roles) and the paw stamp |
| S4.5 | Work cards: picture, category tab, title, text with highlights, button, company stamps |
| S4.6 | The line, the rings and the bear (`trail.js`) |
| S4.7 | End dot and landing space |
| S4.8 | Phone/tablet (≤860px), reduced motion, no-JS |
| S4.9 | Hero: new phone neutral prompt |

**Removed from Sprint 3:**
- the centred title "A few places I’ve helped along the way." with its dashed rules (`.experience__places`);
- the horizontal/vertical dashed path line through the logo cards (`.experience__path::before`).

The stop markup (year, logo card, roles, the Scopely role rail) is **reused** inside the legs.

**Not in scope:** the case-study pages the buttons point to, the wildlife section, anything below the Experience section.

---

## S4.1 Assets
**Card pictures.**
- Source: `../card_chatgpt_rework.png`, 1254×1254 RGB. It's a 2×2 grid with white gutters.
- Crop boxes (x0, y0, x1, y1):

| Card | Crop | Output |
|---|---|---|
| Community | 21, 20, 614, 614 | `site/assets/experience/work-community.webp` |
| Communications | 639, 20, 1232, 614 | `work-comms.webp` |
| Leadership | 21, 639, 614, 1231 | `work-leadership.webp` |
| AI | 639, 639, 1232, 1231 | `work-ai.webp` |

- WebP q88 at native size (≈593px). **Never upscale.** Add a step to `tools/prepare_assets.py` and print the output sizes.
- Known limitation: the pictures are soft in the phone's wide band on 2× screens. Thomas may supply higher-resolution files later with the same grid, and the script must pick them up with no code change.
- `width`/`height` on the `<img>`, `loading="lazy"`, `decoding="async"`, `alt=""` (decorative: the card's title and text say the same thing).

**Stamp marks** (company logos for the card stamps).
- Sources are delivered by the design track in `../stamps/`, already tinted #C9552A on transparent:
  - `stamp-playstation.webp`
  - `stamp-gameloft.webp`
  - `stamp-scopely.webp`: the new folded-S mark, from `../Scopely.webp`, with the fold seams redrawn as clean knock-out lines;
  - `stamp-bluetile.webp`: the "b" of the wordmark only.
- Copy them to `site/assets/experience/` through the script (lossless; no resizing).
- The logo cards in the stops keep the Sprint 3 logos, including the Scopely **wordmark**.

**Bear:** reuse `site/assets/brand/sticker-bear.webp`.

## S4.2 Kraft sheet and title block
**Sheet.**
- The Sprint 3 sheet stays, with the same colour #E8DCC3 and both tears. The bottom padding becomes clamp(56px, 6vw, 84px).
- **Paper grain** (new token `--grain`, approved by Thomas) on the kraft sheet, the stop blocks, the work cards and the category tabs:
```
--grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='240' height='240'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.8' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .29 0 0 0 0 .14 0 0 0 0 .05 0 0 0 .13 0'/%3E%3C/filter%3E%3Crect width='240' height='240' filter='url(%23n)'/%3E%3C/svg%3E");
```
  Use it as `background-image` on top of each element's background colour.
- The sheet's inner wrapper becomes the **trail container** (`position: relative`): the line's SVG and the bear are absolutely positioned in it.

**Title block** (`.experience__head`, left-aligned in the wrapper, `container-type: inline-size`):
- **Label** (a `<p>`, not a heading): "Where I’ve left my mark".
  - Paper #E58A5C, text #4A1E0D, Atkinson 700 16px/1.2, padding 7px 14px 8px, torn 2.5px (16×4 points).
  - `transform: rotate(-2deg)`, `filter: drop-shadow(3px 3px 0 #4A1E0D)`.
  - **New copy: NEEDS EMILIE APPROVAL.** It replaces content.md's kicker "Where I’ve made a difference".
- **Title** `<h3>`: "A few things I’ve built along the way.", **verbatim from content.md** (the Experience H2), set in two lines:
  - `<span>` "A few things I’ve built": display block, Dela clamp(24px, 2.6vw, 36px)/1.1, #4A1E0D. Margin from the label: 22px.
  - `<span>` "along the way": display block, margin-top 6px, Dela /.95, forest, `letter-spacing: -.01em`, `white-space: nowrap`.
    - **Size: always one line.** The phrase plus the dot is 8.06em wide in Dela, so `font-size: min(140px, 12.2cqi)`, with `clamp(40px, 9vw, 140px)` as the fallback before it. That gives 137px at 1440 and 44px at 390.
  - **The full stop is the trail's start marker:** a `<span class="experience__dot">` holding a visually hidden "." (so the sentence reads correctly):
    - `display: inline-block`, `width` and `height: .2em`, `margin-left: .06em`, `border-radius: 50%`;
    - background #C9552A, `box-shadow: 3px 3px 0 #4A1E0D`.

## S4.3 Legs
- Markup:
  - an ordered list `.experience__trail`, chronological;
  - 4 legs, each an `<li class="experience__leg experience__leg--left|--right">`;
  - each leg holds the **stop** (the Sprint 3 stop markup, extended in S4.4) and then the **work card**, in that DOM order on both sides.

| Leg | Side | Stop | Card | Card shadow |
|---|---|---|---|---|
| 1 | left | PlayStation 2013–2015 | Community & engagement | orange #E58A5C |
| 2 | right | Gameloft 2016–2018 | International communications | forest |
| 3 | left | Scopely 2018–2025 | Leadership & project management | orange |
| 4 | right | Bluetile 2026–present | AI & operations | forest |

- Each card sits at the **earliest** company content.md lists for it. The AI card names no company in content.md and is placed at Bluetile, by Thomas's decision: **NEEDS EMILIE APPROVAL**.
- **Desktop/tablet (>860px):**
  - each leg is a 12-column grid (`repeat(12, minmax(0,1fr))`), column gap 24px, `align-items: center`;
  - left legs: stop in columns 1/5, card in 5/13; right legs: card in 1/9, stop in 9/13; both on `grid-row: 1`;
  - list margin-top from the title: clamp(96px, 10vw, 140px); between legs: clamp(72px, 7.4vw, 104px).
- **The list must not create a stacking context** (no `z-index` on `.experience__trail`). The layering in S4.6 depends on it.

## S4.4 Stop blocks
**Desktop (>860px): a kraft block that the line passes through.**
- The stop is `position: relative; z-index: 4`, with:
  - width 258px, `justify-self: center`, padding 20px 24px 22px, `border-radius: 22px`;
  - background #E8DCC3 plus `--grain`.
  - Its opaque background **hides the line and the bear** where they pass through.
- Contents centred: flex column, `align-items: center; text-align: center`, gap 12px. Year as Sprint 3 (Dela 18px/1, forest).
- **Logo card:**
  - 210px wide (was `min(100%,200px)`), height 96px (was 88), page colour #F6F2EA, torn 4px as before;
  - logo `height: calc(66px / var(--ars))` (was 62px);
  - the forest drop shadow goes on an **inner** wrapper around the torn paper, not on the card's outer element, so the paw stamp (a sibling inside the outer element) gets no shadow.
- **Roles:**
  - single roles are centred;
  - the Scopely rail list (`ol:has(li+li)`) is a centred box (`align-self: center`) with **left-aligned** text, so the rail still works;
  - its hollow dots fill with the kraft colour as in Sprint 3.

**Paw stamp ("visited")** `.experience__paw`, `aria-hidden="true"`, inside the logo card's outer element:
- **Position:** `position: absolute; top: 7px; right: 7px` (inside the white card's top-right corner, the same on all four cards); 44×44px; `z-index: 1`.
- **Look:**
  - `border-radius: 50%`, `border: 2.5px solid #C9552A`;
  - `box-shadow: inset 0 0 0 3px #F7F1E3, inset 0 0 0 4.5px #C9552A` (double ring);
  - background #F7F1E3;
  - centred paw SVG, 21px, fill #C9552A:
```
<svg viewBox="0 0 24 24"><ellipse cx="5.2" cy="10" rx="2.3" ry="2.9" transform="rotate(-18 5.2 10)"/><ellipse cx="9.4" cy="5.6" rx="2.3" ry="3" transform="rotate(-6 9.4 5.6)"/><ellipse cx="14.6" cy="5.6" rx="2.3" ry="3" transform="rotate(6 14.6 5.6)"/><ellipse cx="18.8" cy="10" rx="2.3" ry="2.9" transform="rotate(18 18.8 10)"/><path d="M12 11.2c-3.2 0-6.6 4.3-6.6 7.1 0 1.9 1.5 2.7 3.2 2.7 1.4 0 2.2-.7 3.4-.7s2 .7 3.4.7c1.7 0 3.2-.8 3.2-2.7 0-2.8-3.4-7.1-6.6-7.1z"/></svg>
```
- **States:**
  - hidden: `opacity: 0; transform: rotate(-8deg) scale(1.35)`;
  - visited (`.experience__stop.is-visited`): `opacity: 1; transform: rotate(-8deg) scale(1)`;
  - `transition: opacity .12s, transform .28s cubic-bezier(.2,1.5,.4,1)`.
- It slightly overlaps the end of the Bluetile wordmark. That's accepted: Thomas said not to change the logo.

## S4.5 Work cards
Markup per card: `<article class="experience__work experience__work--orange|--forest">` holding the picture, the body and the footer. The name avoids `experience__card`, which Sprint 3 uses for the logo cards.

**Frame:**
- `display: flex`;
- `filter: drop-shadow(6px 6px 0 <shadow>)`, with the shadow colour per S4.3;
- `position: relative; z-index: 2` (desktop);
- inner paper: #F7F1E3 plus `--grain`, torn 7px (24×8 points), one shape per card (`--torn-work-1…4`).

**Picture:**
- `flex: 0 0 33%; position: relative; overflow: hidden`;
- the img is absolute, `inset: 0; width: 100%; height: 100%; object-fit: cover`;
- horizontal `object-position`, tuned by Thomas:
  - community 45%
  - comms 48%
  - leadership 45%
  - AI **4%** (framed on the robot)
- vertical 50%.

**Body:**
- flex column, padding 26px 32px 30px (≤700px: 18px 20px 24px).
- **Category tab** (a `<p>` with a span; square, no rounding):
  - `min-height: 30px`, padding 0 13px 1px;
  - background **#DCE6CF** (new token `--sage`) plus `--grain`;
  - `box-shadow: 2px 2px 0 #1E3A2F`;
  - Atkinson 700 14px/1, forest;
  - margin-bottom 14px.
- **Title** `<h4>`: Dela clamp(23px, 2.1vw, 29px)/1.14, forest, `text-wrap: balance`.
- **Text:** Atkinson 17px/1.65, forest, margin 12px 0 24px.
- **Highlights:** reuse the hero's `.story strong` style (bold plus highlighter `linear-gradient(transparent 58%, #E58A5C 58%)`). Highlight exactly these phrases:
  - Community: "ambassador and creator programmes", "over a million members", "400+ creators"
  - Communications: "12 studios", "Stumble Guys", "international communications"
  - Leadership: "first Player Experience team from scratch", "multidisciplinary team of 10"
  - AI: "handle more work", "reporting, translation and support workflows"

| Card | Category | Title | Stamps |
|---|---|---|---|
| 1 | Community & engagement | Turning audiences into communities | PlayStation, Gameloft, Scopely |
| 2 | International communications | Getting the message out there | Gameloft, Scopely |
| 3 | Leadership & project management | From zero to a whole team | Scopely |
| 4 | AI & operations | Making AI actually useful | Bluetile |

- All card text is verbatim from content.md (checked).
- The stamps follow content.md's company list per card; the AI card's Bluetile stamp is the exception (S4.3).

**Footer:**
- `margin-top: auto`, flex, `align-items: center; justify-content: space-between`, gap 12px, `flex-wrap: wrap`;
- `container-type: inline-size` (the stamps size from it).

**Button** "See Case Studies ›" (`<a>`):
- Paper #E58A5C, torn 2.5px (16×4 points), `filter: drop-shadow(3px 3px 0 #4A1E0D)`.
- Inner span:
  - `min-height: 44px`, padding 0 18px 1px (≤700px: 0 14px 1px);
  - inline-flex, centred, gap 7px;
  - Atkinson 700 16px/1, #4A1E0D, `white-space: nowrap`.
- Chevron, 9×14px:
```
<svg viewBox="0 0 9 14" aria-hidden="true"><path d="M1.5 1.5 7 7l-5.5 5.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>
```
- **Hover:**
  - `translateY(-2px)` (transition .2s);
  - paper #C9552A, text #FFF6EA;
  - chevron `translate: 2px 0`.
- **Active:** `translateY(1px)`. **Focus:** the site's focus ring.
- `aria-label="See Case Studies: <card title>"`.
- **Text:** "See Case Studies" comes from Emilie's updated site; content.md still says "See a case study". **Update content.md (Thomas to confirm) and flag it.**
- **Links:** the case-study pages don't exist yet. Emilie's targets are `/work/communications-in-games/#communities`, `#international`, `#leadership`, `#ai-operations`. **Ask Thomas in the plan** what the href should be until those pages exist (the mock uses `href="#"` with the target in `data-href`).

**Company stamps** (`<ul class="experience__stamps" style="--n:<count>">`, one `<li>` per company with the stamp `<img alt="PlayStation">` etc.).
- Each stamp:
  - `border-radius: 50%; border: 2.5px solid #C9552A`;
  - `box-shadow: inset 0 0 0 4px #F7F1E3, inset 0 0 0 5.5px #C9552A`;
  - background #F7F1E3; flex-centred.
- Fixed tilts: 1st −6°, 2nd 3°, 3rd −2°.
- **Pressed-ink texture:** `mask: var(--inkm) 0 0 / 180px 180px` with
```
--inkm: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='f'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' seed='4'/%3E%3CfeColorMatrix values='0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -1.3 1.4'/%3E%3C/filter%3E%3Crect width='180' height='180' filter='url(%23f)'/%3E%3C/svg%3E");
```
- **Size: they never wrap under the button.** They shrink first, then overlap:
```
.experience__stamps    { margin-left: auto; display: flex; --a: calc(100cqi - var(--cta, 185px) - 12px); }   /* room left of the button */
.experience__stamps li { --s: clamp(34px, calc((var(--a) - (var(--n,1) - 1) * 10px) / var(--n,1)), 64px); width: var(--s); height: var(--s); }
.experience__stamps li + li { margin-left: clamp(calc(var(--s) * -.3), calc((var(--a) - var(--n,2) * var(--s)) / (var(--n,2) - 1)), 10px); }
@media (max-width:700px) { .experience__stamps { --cta: 177px; } }   /* the button is 8px narrower there */
```
  - 64px with 10px gaps when there's room;
  - down to 34px;
  - then up to 30% overlap, so the logos stay readable.
  - If the button's real width differs from 185px (177px on ≤700px), set `--cta` to the measured value.
- **Logo inside a stamp:** `height` as a share of the stamp: 39% (PlayStation, Gameloft), 50% (Scopely), 45% (Bluetile).

## S4.6 The line, the rings and the bear (`site/js/trail.js`, `defer`)
**Elements** (all `aria-hidden="true"`, created or filled by the script):
- One SVG, absolutely positioned at the top-left of the trail container (`z-index: 0`, `overflow: visible`, `pointer-events: none`), sized to the container. It holds:
  - `path.base`: stroke `rgba(30,58,47,.35)`, width 3, `stroke-dasharray: 10 10`, round caps and joins (the Sprint 3 dash);
  - `path.done`: the same `d`, stroke #C9552A, width 5, `stroke-dasharray: <len> <total+10>` (the walked part);
  - one `rect.ring` per stop (desktop only):
    - drawn around the stop block, outset 1.5px, `rx` 23.5, same dashed stroke as `base`;
    - visited: solid #C9552A, width 4, no dash;
    - `transition: stroke .3s`.
- The bear: an absolutely positioned div in the trail container, `z-index: 3`, 74×74px (≤860px: 40×40px).
  - Its img: `object-fit: contain; rotate: -6deg; filter: drop-shadow(2px 3px 0 rgba(0,0,0,.3))`.
  - Hidden until the script has drawn the path once.

**Layers (desktop):** path 0 < title, work cards 2 < bear 3 < stop blocks 4.
- The bear walks **over** the card pictures (Thomas's request) and passes **behind** the stop blocks.

**Geometry.** Coordinates are relative to the trail container; recompute everything on build.
- **Start** S = centre of the title's dot. **End** E = centre of the end dot (S4.7).
- `g0` = midpoint between the title block's bottom and the first leg's top.
- `gap_i` = midpoint between leg i−1's bottom and leg i's top.
- `gapEnd` = midpoint between the last leg's bottom and the end dot's top.
- **Desktop (>860px).** Vertices:
  - S
  - (S.x, g0)
  - for each leg i: (previous x, gap_i), then (stopCentreX_i, gap_i), where gap_0 = g0
  - (x_last, gapEnd)
  - (E.x, gapEnd)
  - E
  - The line enters each stop block at its top centre and leaves at its bottom centre.
- **≤860px.** Vertices: S → (S.x, g0) → (E.x, g0) → E.
  - The rail runs down the left side at the end dot's x.
- **Corners:** every interior vertex gets a quadratic corner, radius `min(40px, half of each adjacent segment)`.
- **Rebuild** on: a `ResizeObserver` on the trail container, `document.fonts.ready`, and `load`.

**Pacing: scroll → distance along the path.**
- Reading line = 56% of the viewport height. `y = innerHeight*.56 − trailContainer.top`.
- Anchors (scroll y → path length):
  - start: `(S.y − min(260, max(0, S.y − 60)), 0)`, so the bear sets off a little before the reading line reaches the dot;
  - desktop only: each stop's logo-card centre y → the first path length whose point reaches that y (the bear meets the reading line at every stop);
  - end: `(E.y, totalLength)`.
- Between two anchors:
  - sample the path every 6px of length;
  - accumulate `hypot(dy, 0.8·dx)` (sideways runs count 80%);
  - map scroll linearly onto that accumulated distance.
  - The bear then walks at a **steady pace (≈3px of path per 1px of scroll)** and never jumps on the crossings. Thomas found jumps "buggy-looking"; this is why the pacing works this way.
- **Ease at stops:** before mapping, for each stop centre c with `u = (y − (c − 120)) / 240` in (0, 1), use `y − 50·sin(πu)`. The bear slows a little as it reaches a stop, then catches up.
- **Smoothing:** each animation frame, `cur += (goal − cur) * .18`, snapping when the difference is under 0.5px. Scroll listener `passive`; one `requestAnimationFrame` loop that stops when settled.
- **Position:** the bear's left = `p.x − size/2`, its top = `p.y − 0.84·size`, with p = the point at `cur`.

**Visited:** a stop is visited while the bear's point y ≥ (logo-card centre y − 2).
- It toggles both ways: scrolling back up lifts the paw off and turns the ring back to dashed.
- Set `.is-visited` on the stop and the ring's "on" state together.

## S4.7 End dot and landing space
- After the legs: a `<div class="experience__end" aria-hidden="true">` holding a dot (`experience__dot` modifier).
- **Desktop:** flex, centred, margin-top clamp(140px, 13vw, 180px); dot 30×30px, #C9552A, `box-shadow: 3px 3px 0 #4A1E0D`.
- **≤860px:** left-aligned, margin 96px 0 0 6px; dot 20×20px, shadow 2px 2px.
- **Landing space:** the bear can only land if the end dot can scroll up to the reading line. Until the wildlife section exists below, give the Experience section a margin-bottom of **max(62vh, 360px)**. Note it in PLAN.md as temporary.

## S4.8 Phone/tablet, reduced motion, no-JS
**≤860px** (both variants identical in the mock):
- Legs: one column, row gap 24px, offset `margin: 88px 0 0 46px` (room for the rail on the left); 64px between legs.
- Stop: no kraft block (no padding, radius or background). It goes back to Sprint 3's vertical stop grid:
  - logo card on the left (`min(160px, 40vw)` wide, 76px tall, logo `calc(52px / var(--ars))`);
  - year and roles on the right.
  - Paw: `top: -20px; left: -20px`, 46×46px, the same double ring but filled with kraft #E8DCC3 instead of paper; svg 22px.
- Card: column; picture becomes a band, `aspect-ratio: 5/2`, `object-position: 50% 45%` (AI: 50% 38%).
- Bear 40px on the rail; the end dot is on the rail.

**Reduced motion:** no smoothing (the bear follows the scroll directly), and no transitions on the paw, the rings or the button.

**No-JS:**
- no line, rings or bear; the paws stay hidden;
- the title, the stops (desktop kraft blocks included) and the cards are fully readable, with nothing overlapping.

## S4.9 Hero: phone neutral prompt
- Replace "Gaming or wildlife? Pick one above." with **"Tap Gaming or Wildlife above to see that side of my story."**
- Still phone-only, and still `<!-- NEEDS EMILIE APPROVAL -->`.
- Update CONTEXT.md ("Neutral prompt").

## Torn shapes to add (from the mock's DOM, as in Sprint 3)
- `--torn-label`: 2.5px, 16×4 points (the "Where I’ve left my mark" label).
- `--torn-cta-1…4`: 2.5px, 16×4 points.
- `--torn-work-1…4`: 7px, 24×8 points.
- The stop logo cards keep `--torn-logo-1…4`.

---

## Copy not in content.md, or changed (add to the Emilie list)
- "Where I’ve left my mark": new; replaces the content.md kicker "Where I’ve made a difference".
- "A few things I’ve built along the way." is content.md's H2, now used (verbatim). "A few places I’ve helped along the way." is **removed**.
- "See Case Studies": her updated site; content.md says "See a case study".
- The AI card placed at Bluetile, with a Bluetile stamp.
- Each card's placement at the earliest company content.md lists for it.
- Phone neutral prompt "Tap Gaming or Wildlife above to see that side of my story."
- Still open from Sprint 3: roles and years from LinkedIn, Bluetile appearing at all, the café alt text, "6 Multinationals…" removed.

## Verification
Run `node tools/shoot.mjs sprint-4/pass-1`. Existing checks keep running; drop the Sprint 3 checks for the removed title and path line. **Add these checks:**
1. No horizontal scroll at 360–2560.
2. **Title:** "along the way" plus the dot is on one line at every width (its box height < 1.3 × font-size).
3. **Desktop path:** each vertical segment through a stop lies at the stop's centre x (±1px); each ring matches its stop block's box (±2px).
4. **Bear pacing** at 1440 and 1024: scrolling from above the title to the end in 40px steps, the bear never moves more than 160px between two steps, and stays at least 12px inside the viewport horizontally.
5. **Visited:** scroll past each stop: paw opacity 1 and ring on. Scroll back above it: paw opacity 0 and ring dashed.
6. **Stamps** at 1440, 1280, 1100, 960, 861, 700 and 390, on every card:
   - every stamp's vertical centre within 8px of the button's (same row);
   - each stamp 34–64px;
   - the 3-stamp card's stamps overlap by at most 30% of a stamp.
7. **End:** scrolled to the bottom, the bear's centre x equals the end dot's ±1px and the bear's bottom is within the dot.
8. **Layers:** at a crossing, the bear is drawn over the card picture; at a stop centre, the bear is hidden (behind the stop block).

**Shots to add:**
- the section at 1440×900 (title, leg 1, a crossing, the end), 1920×1080, 1024×768 and 390×844;
- the four stop blocks visited, at 2×;
- the community card at 1440 2×;
- the two card footers at 390 2×;
- the phone hero in neutral.

Compare with `reference/screenshots/trail-*.png` and `hero-390-neutral-prompt.png`.

**Then the usual passes:**
- **Keyboard:** the four buttons are focusable in order, with the focus ring visible on the torn paper. The nav "Experience" link still lands on the picture.
- **Reduced motion.**
- **No-JS** (S4.8).
- Every visible word checked against `../content.md` plus the Emilie list.

Update `docs/PLAN.md` (Sprint 4 plan plus build notes) and `CONTEXT.md` (new terms are already added by the design track: trail, leg, stop block, work card, stamps, paw, bear, end dot), then report.
