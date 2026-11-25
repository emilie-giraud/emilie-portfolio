# Hero v2: changes vs v1

v1 is frozen: artifact `Rm1KjJncnH2zYMZ3ZauoaZ` (slug c88040b2…, version 1795557233-195f) and `reference/prototype/`.
v2 prototype: https://claude.ai/artifact/YM8i2BR3gstK9g3UkeDMzw (slug fddaec72-53fb-4ff5-be9b-6843d83d07c0).
Status: **approved by Thomas, 24 Nov 2026.** Build summary: `docs/SPRINT_2_SPEC.md`.

## Cleanup (prototype only, no visual change)
- Dropped the photo and flat styles, the meetup and beach-1 scenes, designs A/B/C, and the seam/edge/grow/fade/parallax test rows. The approved values are now hard-coded: papercut, hub + wildlife (beach 2), design D, soft seam, fade edge, grow 60%, phone 100%, fade 0.6 (wash opacity 0.4), subtle parallax, back to 50/50 when the mouse leaves.
- localStorage key `emilieHero7` → `emilieHeroV2b`. Test menu now holds only: Tagline style.

## 1. Tagline "Hi, I'm Emilie!" (new copy, requested by Thomas; still needs Emilie's OK, see ADR 0003)
- `<h1 class="hello">`, centred horizontally on her cut-out and placed above her head.
- Position (JS, on every layout): `top = max(minTop, figTop + figH × 0.025 − gap − taglineHeight)`; 0.025 = top of her hair in the cut-out. gap = 22px on desktop, 12px at ≤700px. minTop = 14px on desktop; on phone it sits just under the Gaming?/Wildlife? tags (tag bottom + 10px).
- Default style "paper tag": Dela Gothic One, clamp(26px, 2.9vw, 42px), colour #1E3A2F on #F7F1E3, padding 14/26/17px, rotate −2deg, torn edge (same `rough(5)` clip-path), hard shadow `drop-shadow(5px 4px 0 #1E3A2F)`. Phone: 24px, padding 10/18/12px.
- Alternative still in the test menu, "plain": cream text with a forest-green hard outline and shadow, no paper.
- Follows Emilie's parallax (same translate as the figure and the tags). Fades in once it has been positioned.
- **Her size: 80% of the hero height (was 86%). Decided 24 Nov**, to leave room for the tagline. Removed from the test menu.
- Phone hero (≤700px) height `clamp(440px, 70svh, 600px)` (was `clamp(420px, 66svh, 600px)`), to fit the tagline between the labels and her head.

## 2. "Let's connect" nav button
- Torn orange tag matching the image Thomas supplied: background #E58A5C, text #4A1E0D, Atkinson Hyperlegible 700 15px/1. Text is vertically centred with `display:inline-flex; align-items:center; min-height:40px; padding:1px 16px 0` (same approach as the "pick a world" page; v2.1's block + asymmetric padding sat the text too high). Rotate −2deg, `drop-shadow(3px 3px 0 #4A1E0D)`, torn edge `rough(5)`. The ↗ arrow is removed.
- Hover: background #C9552A, text #FFF6EA, rotate −3deg, scale 1.05 (same pressed colours as the Gaming? tag).
- At ≤860px the button stays visible in the nav next to Menu; the other links collapse as before.

## 3. Logo: bear sticker + wordmark
- The bear sticker sits left of the "emilie." wordmark (wordmark restored 24 Nov; text from content.md). Sticker file: `sticker_bear.png`, trimmed to its alpha bbox and resized to 240px → `img/sticker-bear.webp` (q90, 29 KB).
- Sticker: 46×46px, rotate −6deg, `drop-shadow(2px 3px 0 rgba(74,30,13,.25))`. Hovering the logo turns it to 4deg and scales it to 1.08 (springy easing); the wordmark doesn't move.
- Wordmark: Dela Gothic One 22px/1, #1E3A2F, 10px gap from the sticker.
- Phone (≤700px): sticker 40px, wordmark 19px, gap 8px.

## 3b. Nav vertical alignment (optical, not just box-centred)
- Base: every nav text item uses a single line box (`line-height:1`, `display:inline-flex; align-items:center; min-height:40px`) centred in the 64px bar.
- Why box-centring alone looked off: the lowercase Dela wordmark's ink sat about 3px low (no capitals, baseline 5px below the links). The bear art is bottom-heavy (its paws) and sat about 2px low. The Let's connect tag's 3px drop shadow adds visual weight below it.
- Optical nudges, measured on 2× screenshots with the real fonts (bar centre = 32px):
  - Wordmark: `position:relative; top:-3px` → ink 20.5–39px.
  - Bear: `translateY(-2px)` added before its rotate (and on hover) → art 10–54px.
  - Let's connect: tag `translateY(-1.5px)` before rotate (and on hover); span padding `1px 16px 1px` (phone `1px 12px 1px`), text 1px below centre of the body at Thomas's request (24 Nov).
  - Links unchanged: cap height 26–37px.
- Let's connect: `white-space:nowrap` (it wrapped to two lines on phone). Phone: nav gap 12px, button 14px text, Menu side padding 12px.

## 4. Purpose section (new): torn banner + inline tags (chosen 24 Nov; was proposal 4a)
- Copy is verbatim from content.md, "Purpose statement". No visible label; `<section id="purpose" aria-label="Purpose">`, and the nav "Purpose" link points to it.
- Gap from the hero: margin-top clamp(22px, 3vw, 40px), margin-bottom clamp(40px, 6vw, 80px).
- Band: #1E3A2F, padding clamp(56px, 7vw, 100px) × max(5vw, 16px), top and bottom torn 16px deep (`roughTB(16)`). Behind it, a #9BC062 layer at inset −14px 0 −12px, rotated −0.6deg and also torn, peeks out above and below.
- Text: centred, Atkinson Hyperlegible 700, clamp(26px, 3.2vw, 46px)/1.6, max-width 44ch, wrap 1320px, cream #F7F1E3, `text-wrap: balance`.
- Tags: orange #E58A5C with brown #4A1E0D text for communications / community / partnerships; green #9BC062 with forest #1E3A2F text for conservation / environmental restoration.
  - No tilt, `vertical-align: baseline`, same font as the sentence.
  - Padding .06em .32em .12em, line-height 1.15, margin 0 .06em, torn edge `rough(2.5, 16, 4)`, shadow `drop-shadow(3px 3px 0 rgba(0,0,0,.38))`. Hover: translateY(−3px).
  - Commas, "and" and the final full stop stay plain text. A comma or full stop is wrapped with its tag in `white-space: nowrap` so no line starts with punctuation.
- Rejected and removed: 1/1b torn banner with marker highlights, Bridge, 2a torn halves, 2b tilted inline tags, 3 pinned note, 4b tags on the page background.
- Known: on phone the area reserved for the tapped hero text (min-height 230px, from v1) still adds space above the banner when nothing is tapped.

## Open
- Emilie needs to approve the tagline "Hi, I'm Emilie!" (new copy).
