# Sprint 6: v9 — Wildlife photos, Selected work, page bottom, hero swipe

**Source of truth:** the v9 mock, https://claude.ai/artifact/SfNsdkRmMXKN5k6TXWBU2q (version `1795723963-ea33`).
**Local copy:** `reference/prototype-v9/` (index.html + assets).
**Why:** see `docs/CHANGES-v9.md`.

**Builds on Sprint 5.** If Sprint 5 isn't merged yet, finish it first. The build ids differ from the mock's ids:

| Mock | Build |
|---|---|
| `#help` | `#what-i-do` |
| `#gaming` | `#experience` |

The mock's new ids are kept: `#work` (Selected work) and `#ft-c` (page bottom).

Glossary: reuse `CONTEXT.md` (torn picture edges, kraft sheet, tags/tabs, wildlife cards, the bear…). New terms are listed in S6.9.

---

## S6.1 Wildlife cards: Emilie's own photos replace the illustrations
- **Wallaby card:** `eg-wallaby.jpg` (from `image_old/`) fills the card's picture area.
  - The picture area keeps the v8 aspect ratio (4:3), `object-fit: cover`, `object-position: 50% 6%`.
  - Export webp at ≤1200px.
  - The mock used a 630×945 crop (y 215→1160 of the 630×1400 source). From the full-size original, match the framing: face and ears, eyes at about 40% of the height.
- **CRAM card:** `eg-cram-turtle.png` fills the picture area, `object-position: 50% 50%`.
- **CRAM credit (required):** on the turtle photo, a paper label bottom-left: "Photography © Fundació CRAM".
  - Paper `rgba(247,241,227,.92)`, 700 12px/1.2 Atkinson, forest text, padding 5px 9px 6px, 12px from the left and bottom edges.
- Remove `art/wl-wallaby.webp` and `art/wl-turtle.webp` (Midjourney) if nothing else uses them.
- **Wildlife kicker:** unchanged from Sprint 5 (green torn tag + dashed rule). Three alternatives were tried and rejected.

## S6.2 Wildlife bottom spacing
- `#wildlife .body` bottom padding: `clamp(40px,4vw,60px)` (was `clamp(80px,9vw,130px)`).
- Selected work follows directly, with no top padding of its own.

## S6.3 Selected work (new section, `#work`)
**Structure:** the title, then three full-width bands. Each band has torn top and bottom edges (the `roughTB(16)` shape) and overlaps the previous one by 18px.

**Title**
- Dela "Selected work" ending in the orange dot (the Trail's title dot), `font-size: min(130px, 11cqi)` on the `.head` container.
- No kicker tag and no extra line above it.

**Band (shared)**
- Padding `clamp(84px,8vw,124px) 0`, grain over the band colour.
- Inner grid: two columns `minmax(0,1fr) minmax(0,1fr)`, gap `clamp(32px,5vw,72px)`, max-width 1240px.
- Left column: tabs → Dela title `clamp(40px,5.2vw,76px)/1` → text 19px/1.6 Atkinson → CTA.
- Right column: a cluster of prints. Each print: `#FFFCF5` border 7px, hard shadow `5px 6px 0 rgba(0,0,0,.2)`, small rotations. Captions: 700 12.5px Atkinson, `--mute2`.

| Band | Colour | Text colour | Tabs | Title | Text | CTA | Prints |
|---|---|---|---|---|---|---|---|
| **Beach** | `#EAD9B5` | forest | **place tab** "Catalan coast" (forest fill, paper text, leaf-green 2px shadow) + **sage tab** "Self-initiated campaign" | "Sea turtle on the beach?" | "**Call 112 straight away.** A self-initiated conservation communications campaign inspired by my volunteering with Fundació CRAM." | green "Explore the campaign ›" → `/work/sea-turtles/` | carousel slides 1 and 4 (`beach-encounter-1/4`) + the **"Call 112"** tag |
| **Open sea** | `#1E5F5C` | paper (title + text) | sage tab "Self-initiated portfolio project" (its shadow is leaf-green) | "Back to the Sea" | "Follow Griselda-Pepita from rescue to the Atlantic in a communications redesign concept for CRAM’s satellite tracking page." | green "Explore the story ›" → `/work/back-to-the-sea/` | one print, `release-illustration`, caption "Released on 22 September 2025" |
| **Game night** | `#E58A5C` | brown | orange tab "Professional case study" | **"Comms & community in games"** | "From PlayStation to mobile games." | paper "Explore the case studies ›" → `/work/communications-in-games/` | 3 polaroids, see below |

**Beach band details**
- **"Call 112":** an orange torn tag (Dela `clamp(30px,3.4vw,48px)`, brown text, hard brown shadow, −6°) at the bottom-right of the cluster.
  - **No white print box around it.**
  - It must not cover any slide's text.
- **Turtle tracks:** behind the prints, an SVG path of "rungs" (stroke `rgba(74,30,13,.2)`, width 28, dasharray `4 8`).
  - Path: `M560 -20C620 160 700 300 780 420S900 560 960 640` in a 1000×600 viewBox, `preserveAspectRatio="none"`.
  - Hidden ≤860px.

**Open sea band details**
- **"Explore the story" hover:** paper background, forest text, leaf-green 3px hard shadow. The default forest hover vanishes on teal.
- **There is no timeline/route** in this band (it was tried and removed).

**Game night band details**
- **CTA:** paper background, brown text. **Hover:** brown background, paper text, paper 3px hard shadow. The default orange hover is invisible on orange.
- **Polaroids:**
  - Destiny (`destiny-launch`, caption "Destiny · PlayStation"), TMNT (`tmnt-pizza-party`, "Stumble Guys × TMNT"), creator programme (`stumble-creator-program`, "Creator programme · Scopely").
  - Cluster: `aspect-ratio: 1/.95`.
  - Positions:
    - a: 50% wide, left 0, top 2%, −3°;
    - b: 45% wide, right 0, top 9%, +4°;
    - c: 56% wide, left 20%, bottom 0, −1.5°.
  - **Rule: no print covers another print's caption, at any width.**

**≤860px**
- The grid goes to one column, and the prints leave absolute positioning: centred flex-wrap, max-width 520px, gap 18px 14px.
- **Beach:** the two slides side by side (each 50% − 7px, ∓3°, the second 22px lower), with "Call 112" below them (margin-top −34px, −4°, 28px).
- **Sea:** one print, `min(88%,420px)`.
- **Night:** two polaroids side by side + the third centred (`min(64%,340px)`).
- **Captions:** 11.5px.

**Assets:** `reference/prototype-v9/work/` (webp, pulled from Emilie's live site). Use the originals if they're in `image_old/`.

**Nav:** the "Selected work" panel and the menu sheet keep linking to the three case pages. See question Q2 for whether the bar should also scroll to `#work`.

## S6.4 Page bottom: "Back to the sea" (new footer, `#ft-c`)
It replaces any footer.

**Structure**
- A sand band `#EAD9B5` + grain, with a torn top edge (the page background shows through the tear).
- Grid `minmax(0,.8fr) minmax(0,1.2fr)`; the copy sits in the right column.
- Below the copy, three drifting torn-paper waves at the very bottom.

**Copy (Emilie's, verbatim)**
- Green tag: "Let’s do work that matters."
- Dela title: "Got something good in mind?"
- Text: "If you’re working on something that brings people together or does some good for the planet, let’s talk about it!"
- Orange CTA: "Find me on LinkedIn ↗" (https://www.linkedin.com/in/egiraud/).
- Green CTA: "Email me" (mailto:emilie.giraud.ww@gmail.com).

**No copyright line, no location line, no caption** (all removed on purpose).

**Waves**
- 3 SVGs, each 200% wide, `preserveAspectRatio="none"`, drifting left in loops:

| Wave | Fill | Bottom offset | Loop |
|---|---|---|---|
| w1 | `#8FCBC0`, with a cream foam line (6px, .8 opacity) | 0 | 26s |
| w2 | `#4FA39C` | −18px | 19s, reversed |
| w3 | `#1E5F5C` | −44px | 14s |

- Height `clamp(150px,13vw,190px)`.
- Reduced motion: the waves stop.

**The turtle (scroll-linked)**
- A paper loggerhead (inline SVG, 74–96px, 62px on phones) on a cubic path from the dune down into the sea.
  - It sits under the waves at the end (waves z-index 3 > crawl layer z-index 1).
- **Facing:** the turtle always faces its direction of travel, head towards the sea. Rotation = path angle **+ 90°**, because the SVG's head points up.
- **Tracks:** behind it, rungs (stroke `rgba(74,30,13,.22)`, width 26, dasharray `4 7`) + a thin centre line (2px, `.16`).
  - They're drawn only along the part of the path already walked.
- **Progress `p` (0→1) follows the scroll:**
  - `a` = page-y of the path's start point.
  - `line` = 85% of the viewport height.
  - `rem` = remaining scroll to the page bottom.
  - `p = (line − a_viewport) / ((line − a_viewport) + rem)`, clamped 0..1; `p = 0` while the start point is below `line`.
  - **Scrolling up walks it back up the sand.** The turtle eases to the target (×0.12 per frame) and paddles only while moving.
  - Reduced motion: no easing, no paddle.
- **Path:**
  - Desktop: from (10% W, 8% H) to (30% W, H+60), with control points (start + 18% W, + 30% H) and (end − 16% W, end − 50% H).
  - ≤860px: from (22% W, copy bottom + 72px) to (62% W, H+60), a gentle S.
  - Phones: the copy's bottom padding is `clamp(300px,80vw,380px)`, so the crawl has sand to happen on.
  - Recompute on resize (ResizeObserver).

## S6.5 Hero: swipe / drag moves the seam
**Gesture**
- Pointer events on the stage, all pointer types.
- A gesture becomes a drag after 10px of horizontal movement that beats the vertical movement. A touch that moves vertically more than 14px first is left alone (native scroll).
- The stage uses `touch-action: pan-y`.

**While dragging**
- Set `--x` directly: `seamStart + dx / stageWidth × 120`, clamped −8%…108%.
- No transition while dragging (`.stage.drag`).
- Stop the hover handler from reacting during the drag.

**On release, snap**
- `x > 62%` → Gaming; `x < 38%` → Wildlife; otherwise the middle (none).
- Use the existing `setSide(s, force)`, so the panel/phone text, the tag pressed states and the `--x` transition behave as for a tap.
- A drag must not fire a click.

**Hint**
- On touch devices (`(hover:none),(pointer:coarse)`), a small "‹ Swipe ›" pill shows at the bottom-centre of the stage.
  - Style: forest .85, paper 700 13px Atkinson, radius 999px.
  - It nudges ±6px over 2.4s and fades after the first swipe or tag tap.
  - Hidden on hover devices. No nudge under reduced motion.

**Phone text** (when no side is chosen) becomes: "Tap Gaming or Wildlife, or swipe the picture, to see that side of my story."

## S6.6 Copy to update in content.md (flag for Emilie, not blocking)
- "Comms & community in games" (section title; her site says "Communications & community in games"; the nav keeps "Community in games").
- "Self-initiated campaign" tab on the turtle campaign.
- Captions: "Released on 22 September 2025", "Destiny · PlayStation", "Stumble Guys × TMNT", "Creator programme · Scopely".
- Contact sentence ends in "!" (as in the connect sheet).
- Hero phone hint (S6.5).
- Spelling: British, as Emilie writes ("programme", "organisations"). "Comms" with a double m.

## S6.7 Checks (add to the test suite)
1. Wildlife: both photos load and fill the picture area; the CRAM credit is visible on the turtle photo.
2. `#work` exists right after `#wildlife`; its h2 reads "Selected work" and has no kicker.
3. Three bands in order beach → open sea → game night, each with its tabs, Dela title, text and CTA link (data-href to the three case pages).
4. "Call 112" has no white box (computed background transparent on the tag wrapper).
5. **No overlaps:** at 1440, 1000, 700 and 390px, no print's caption rectangle intersects another print's rectangle, and the "Call 112" tag doesn't intersect a slide's top 60% (where the slide text is).
6. **Hover states:** "Explore the story" → paper bg + forest text; "Explore the case studies" → brown bg + paper text (contrast ≥ 4.5:1).
7. Tracks hidden ≤860px.
8. Footer has no copyright/location text and no "Back to the sea." caption.
9. **Turtle:**
   - at the scroll position where its start point sits at 90% of the viewport, the turtle is at the path start;
   - at the page bottom, it's at the path end (under the waves);
   - scrolling back up 300px moves it back up the path;
   - its rotation points the head along the direction of travel.
10. Reduced motion: no wave drift, the turtle jumps to its position without easing, no paddle.
11. **Hero drag:**
    - a horizontal drag right of > 25% of the width ends with Gaming active, left ends with Wildlife;
    - a short drag (< 12% of the width) returns to the middle;
    - a vertical touch scroll doesn't change the seam;
    - a drag doesn't trigger a tag click.
12. The swipe hint shows only on coarse pointers and is gone after the first swipe.
13. No horizontal overflow at 360px.

## S6.8 Shots (to `reference/screenshots/v9-*.png`, real fonts)
- 1440 and 390: Wildlife cards; Selected work (each band); footer at turtle start, middle and end.
- 390: hero before and after a swipe each way.
- 1000: game night band (polaroid layout).

## S6.9 New terms for CONTEXT.md
- **Selected work bands:** the three full-width torn bands (beach, open sea, game night), one per project.
- **Place tab:** a forest-filled tab for the place (e.g. "Catalan coast").
- **Call tag:** the free-standing orange "Call 112" tag.
- **Shore:** the page bottom: the sand band, the waves and the turtle.
- **Shore turtle:** the scroll-linked paper loggerhead.
- **Tracks:** the rung-shaped turtle tracks (in the beach band and on the shore).
- **Swipe hint:** the "‹ Swipe ›" pill on the hero for touch devices.
- **Seam drag:** dragging or swiping the hero to move the seam.

## Questions the plan should ask Thomas
1. Do the wildlife photos come from `image_old/` originals (preferred, higher resolution) or from `reference/prototype-v9/photo/`?
2. Should the nav's "Selected work" also scroll to `#work` (and highlight it as the current section), or only open the panel as today?
3. The footer appears on every page, including the future interior pages: OK to build it as a shared partial now?
4. The shore turtle is a simple SVG for now: keep it, or wait for a papercut asset?
