# Homepage v3: changes vs v2 (Sprint 3 design)

v2 is frozen: artifact `YM8i2BR3gstK9g3UkeDMzw`, `reference/prototype/`.
v3 prototype: https://claude.ai/artifact/6m48UeaZgB9KEeQFD63veP (slug 2ea458f1-b6c0-4659-a49f-2ea765d5c20c).
Status: **closed 25 Nov.** The picks are locked in **v4**: https://claude.ai/artifact/JvGVFrYTjnrsXXmTdS7Xe3 (slug 911b5243-5781-4ab6-96b7-149c23ddfb1c). See "v4: locked picks" at the end.

## Scope
The gaming section comes after the Purpose banner and contains:
- heading;
- stats;
- the companies Emilie worked at, with her roles;
- the four experience cards.

## Content decisions (Thomas, 25 Nov)
- Stats: **10+ Years of experience · 1M+ Community members reached · 400+ Creators engaged** (content.md). **"6 Multinationals and startups supported" is removed.**
- Companies replace that stat. They appear in chronological order:

  | Logo | Role | Years |
  |---|---|---|
  | PlayStation | Lead Community Manager | 2013–2015 |
  | Gameloft | Digital Marketing Specialist | 2016–2018 |
  | Scopely | Lead Community Manager | 2018–2023 |
  | Scopely | Player Experience Director | 2022–2023 |
  | Scopely | Marketing Director | 2023–2025 |
  | Bluetile | Head of Community | 2026–present |

  - Source: Emilie's LinkedIn (screenshot from Thomas). **Not in content.md, so NEEDS EMILIE APPROVAL.**
  - The PlayStation role was at "Sony Computer Entertainment Europe" on LinkedIn; it's shown with the PlayStation logo.
- Heading "A few things I’ve built along the way.", the "Gaming?" tag (as in the hero) and the four cards (title, category, companies, text) are all verbatim from content.md.
- "See a case study" is on card 1 and links to `#` for now.
- In card 2, "over a million members" and "400+ creators" are marker-highlighted.
- No kicker. "Where I've made a difference" exists in content.md but was left out, as in the current page.

## Assets
- Logos from `C:\Projects\Emilie_Revamp\` (PlayStation, Gameloft, Scopely, Bluetile PNGs, transparent).
  - Trimmed to the alpha bbox, fit into 480×160, WebP q92 → `logo/<name>.webp`.
  - One-colour versions recoloured to forest #1E3A2F → `logo/<name>-ink.webp`.
  - Test menu: Ink (default) / Original colours.
- **Logos are sized by area, not height**, so a stacked mark (Gameloft, Scopely) and a wide wordmark (Bluetile) look equally heavy.
  - `height = --ls / sqrt(aspect)`, aspects: PlayStation 3.31, Gameloft 1.44, Scopely 1.75, Bluetile 4.85.
  - `--ls`: 62px (v1, v2), 70px (v3).
- Background `bg/paper-gamer-meet.webp` (papercut community meetup), copied from the "pick a world" page.

## Proposals (test menu → Gaming section)
1. **Close to current.**
   - Meetup scene full width, clamp(380px, 52vw, 640px). A cream torn sheet top-left holds the heading, with a −1deg tilt, an orange hard shadow and the "Gaming?" tag on its corner.
   - Three stat circles overlap the bottom of the scene, alternating orange/brown-shadow and cream/forest-shadow, clamp(104px, 15vw, 200px).
   - A companies row between dashed rules: 4 columns, logo + roles with years on their own lines.
   - A 2×2 board of torn cream cards with alternating orange/forest hard shadows.
2. **Orange banner + career path.**
   - The gaming twin of the green Purpose banner: an orange torn band with a #C9552A under-layer.
   - Inside: the "Gaming?" tag (cream), the heading in brown, and the stats as three cream torn tickets.
   - Below: a dashed path with 4 stops, each with years (Dela), a logo on a torn cream card and the roles.
   - 2×2 cards with straight forest shadows; each card's category shown as an orange key-term tag.
3. **Diorama + stickers.**
   - Taller meetup scene, clamp(480px, 60vw, 780px), with the heading sheet top-left and the stats as orange torn tags top-right.
   - The four cards are taped notes in a 2×2 grid, with the first row overlapping the bottom of the scene.
   - Companies as die-cut white logo stickers with roles beneath.
- All three stack on phone, with no horizontal scroll from 360px to 1440px.


## 1b · v1 + banner + path (25 Nov, default in the test menu)
Built from 1, with Thomas's changes:
- **Scene blending, to match the hero.** The meetup scene now fades into the page at the top and the bottom with the hero's edge gradient: 11% tall, `rgba(246,242,234,0) → .7 at 55% → #F6F2EA`. No more hard rectangle.
- **Tag "Gaming"**, no question mark.
- **Stats use v2's orange torn banner** (#E58A5C band, #C9552A under-layer rotated .6deg, torn top and bottom), straight after the scene and holding only the numbers.
  - Each stat is one stacked unit: number on top (Dela, clamp(44px, 6vw, 84px)/.9, brown #4A1E0D), label 10px directly under it (Atkinson 700, clamp(16px, 1.5vw, 20px), brown, max 16ch), centred.
  - Units are separated by dashed brown dividers. Phone: stacked, dividers horizontal.
- **New heading under the banner, introducing the companies: "A few places I’ve helped along the way."** Dela, clamp(26px, 2.9vw, 40px).
  - Thomas wrote "A few place"; "places" is assumed.
  - **New copy: NEEDS EMILIE APPROVAL.**
- **Career path (from v2).** The dashed line now runs through the vertical middle of the logo cards (`top: 74px` = 18px year + 12px gap + half of the 88px card). It starts at the first card and ends at the last one, not the page edge.
  - Years appear once, above each logo; the dates are no longer repeated under the roles.
  - **Scopely progression:** its three roles are stacked with small orange (#C9552A) down-arrows between them: Lead Community Manager ↓ Player Experience Director ↓ Marketing Director.
  - ≤860px: the path turns vertical, with the logo card on the left, year + roles on the right and the dashed line running down through the cards' centres.
- Cards: unchanged from 1 (2×2, alternating orange/forest hard shadows).

### 1b, round 2 (25 Nov)
- **Removed the scene heading "A few things I’ve built along the way."**
  - The "Gaming" tag is now the section's `<h2>`, alone on the scene: clamp(26px, 2.7vw, 38px), padding 16/30/19px, rotate −3deg.
  - It sits lower: `top: clamp(64px, 8vw, 120px)` (phone 44px), left aligned with the content.
- **Less space above:** Purpose banner margin-bottom is now clamp(14px, 1.6vw, 20px) (was clamp(40px, 6vw, 80px)), and the scene's margin-top is 0. The scene's top fade meets the banner's torn edge.
- **Less space below:** the "A few places…" heading margin is now clamp(30px, 3.6vw, 48px) top and clamp(24px, 2.6vw, 34px) bottom (was 56–96px top).
- **Shorter orange band:** padding clamp(34px, 4.4vw, 58px) (was clamp(48px, 6vw, 80px)).
- **Ripped-paper separation under the career path.**
  - The cards now sit on a darker paper sheet (#E8DCC3, full width, padding clamp(56px, 6vw, 84px) top, clamp(60px, 8vw, 110px) bottom).
  - Its top edge is torn: a page-coloured jagged strip (61 points, 6–20px deep, stable seed), with a copy at rgba(74,30,13,.22) 4px lower as the torn paper's shadow.
- **Progression now reads upwards.** Scopely lists the latest role on top (Marketing Director ↑ Player Experience Director ↑ Lead Community Manager), with orange arrows pointing up to the more senior role (`<ol reversed>`).

## Tests 1c and 1d (25 Nov, built from 1b; 1c is the test-menu default)
Both reframe the picture on the action, i.e. the speaker at the screen and the two long tables of people:
- scene height clamp(440px, 54vw, 780px) (was clamp(380px, 52vw, 640px));
- `object-position: 50% 58%`, which trims ceiling and floor more evenly;
- phone: height 360px, `object-position: 56% 60%`.

- **1c · Numbers banner on the picture.** The orange numbers banner from 1b is pulled up over the bottom of the picture, `margin-top: calc(-1 * clamp(96px, 9vw, 150px))`, phone −56px, z-index 2.
  - It covers only the floor and the front table legs; the people stay above it.
  - The scene's bottom fade is off, since the banner now forms the edge.
- **1d · Number strips on the picture.** No orange banner. The three numbers are cream torn strips (#F7F1E3, brown #4A1E0D hard shadow 5px), in a centred row along the bottom edge of the picture.
  - The row hangs clamp(26px, 2.4vw, 36px) below the picture edge, over the floor and clear of the people.
  - The picture's bottom fade is 16% tall.
  - Better balance than the old ticket stack:
    - each strip is sized to its content, so there are no empty right-hand areas;
    - number and label are vertically centred on each other with a fixed 14px gap;
    - the label is limited to 12ch so it wraps into a compact block next to the number;
    - number Dela clamp(30px, 3.2vw, 46px), label Atkinson 700 clamp(15px, 1.2vw, 17px) forest.
  - Phone: the strips stack under the picture (−44px overlap). The number and label columns are shared by all three strips (CSS subgrid), so the numbers right-align and the labels start on one line.
  - Headings after it: "A few places…" margin-top clamp(70px, 7vw, 100px), to clear the hanging strips.
  - Round 2 (25 Nov):
    - shorter picture with less ceiling: height clamp(380px, 44vw, 640px), `object-position: 50% 78%`;
    - strip labels max-width 17ch with `text-wrap: balance`, so "Community members reached" sits on 2 lines (Community members / reached) and the other two labels fit on one line.

- **1e · Orange strips, wider** (25 Nov; now the test-menu default). Built from 1d (same picture framing, same position on the picture's bottom edge).
  - The strips take the orange tag design: background #E58A5C, text #4A1E0D, brown hard shadow 5px.
  - The three strips are equal width (`flex: 1 1 0`) across a row up to 1152px wide, gap clamp(18px, 2.4vw, 32px), content centred in each.
  - Number Dela clamp(34px, 3.7vw, 54px), `flex: none` so it never shrinks under the label; label Atkinson 700 clamp(15px, 1.3vw, 18px), max 17ch, balanced; padding 20/24/22px.
  - "A few places…" margin-top clamp(78px, 7.6vw, 108px).
  - Phone: stacked like 1d, in orange.

## 1e chosen as the base (25 Nov), round 2
- **Job timeline on its own torn sheet.** The timeline sits on a kraft sheet (#E8DCC3), torn at the top (right after the KPI strips) and at the bottom (before the cards). The cards are back on the page background (#F6F2EA).
  - Each tear is a page-coloured or kraft-coloured jagged strip (61 points, 6–20px deep, its own random shape) with an rgba(74,30,13,.22) copy 4px lower as the paper shadow.
  - Sheet: margin-top clamp(78px, 7.6vw, 108px), padding-bottom clamp(44px, 4.6vw, 64px). Logo cards on the sheet are page-coloured.
- **"A few places I’ve helped along the way." as a paper tag** (default; test menu "“A few places…” title" → Plain heading to compare).
  - Same family as the "Gaming" tag: cream #F7F1E3 torn paper, forest #1E3A2F text, Dela clamp(20px, 2.1vw, 30px), hard 4px forest shadow, rotate −1.5deg.
  - It's pinned across the sheet's top tear (pulled up clamp(22px, 2.2vw, 30px)).
- **New PlayStation logo:** `Playstation_logo_colour.svg.webp` (the classic colour PS mark, no wordmark).
  - Trimmed, 211×160 → `logo/playstation2.webp`, plus an ink version → `logo/playstation2-ink.webp`. Aspect 1.32.
  - Test menu "PlayStation logo": New colour mark (default) / Previous (mark + word).
- **Logo sizes:** test menu "Logo sizes": Balanced by weight (default, area-based) / Equal height (every logo `--ls × .58` ≈ 36px tall).
- Logo cards are now all the same width (`.lw` width min(100%, 200px), `.lp` 100%). Before, they shrank to each logo.

## 1e round 3 (25 Nov): title and Scopely role alternatives (test menu)
- **"A few places…" title** (test menu "“A few places…” title"):
  - **Centred, dashed rules** (new default): Dela clamp(24px, 2.6vw, 38px) forest, centred on the kraft sheet, on one line on desktop and balanced over 3 lines on phone. 3px dashed rules (the career-path dash) fill the space either side, min 24px.
  - **Centred paper tag:** the cream torn tag from round 2, centred and pinned across the sheet's top tear.
  - Left paper tag (round 2) and Plain heading (before) are kept to compare.
- **Scopely role progression** (test menu "Scopely roles"; the latest role is always first):
  - **A · Staircase** (new default):
    - every role becomes a small torn-edge tag (14px Atkinson 700, padding 6/10/7px, 3px forest hard shadow);
    - Scopely's three tags step up to the right, indented 28 / 14 / 0px;
    - the colour deepens with seniority: page cream → #F2C3A2 → orange #E58A5C with brown text;
    - single-role companies get one cream tag.
  - **B · Rail with dots:** a short forest vertical line with one dot per role. The latest is a filled orange #C9552A 14px dot with bold text; earlier roles have hollow 10px dots and regular text. Only shown where there's more than one role.
  - **C · Latest first, earlier muted:** Marketing Director in bold, then a thin divider, then the earlier roles in 14px regular #5B6B62. No arrows, no symbols.
  - Arrows (before) kept to compare.

## Fixes in passing
- The Purpose banner's rotated under-layer added 3px of horizontal scroll (v2 too). `.g4` now has `overflow-x: clip`.

## v4: locked picks (25 Nov)
New artifact **Emilie homepage v4**: https://claude.ai/artifact/JvGVFrYTjnrsXXmTdS7Xe3 (slug 911b5243-5781-4ab6-96b7-149c23ddfb1c). v3 stays as the comparison page.
- **No test menu.** Nothing is left open on the page.
- **The gaming section is static HTML** (`<section class="gm" id="gaming">`), not rendered from JS data, so it ports straight to the build.
- **Nav:** "Experience" now links to `#gaming`.

Picks:
- **Gaming section = 1e:** picture with the "Gaming" tag, then three equal orange strips over the picture's bottom edge, then the kraft sheet (torn top and bottom) with the job path, then the cards on the page background.
- **Logos:** original colours; new PlayStation colour mark (`logo/playstation2.webp`); balanced by weight (height = 62px / sqrt(aspect)). The ink and previous-PlayStation files are dropped.
- **"A few places I’ve helped along the way.":** centred, with dashed rules either side.
- **Scopely roles:** rail with dots, latest first. The rail is now exactly centred on the dots:
  - dots centred on x = 7px (the rail's centre) and on the first text line (≈10px);
  - each role draws the segment from its own dot's centre to the next dot's centre (`li:not(:last-child)::after`, top 10px, height 100% + 10px gap), so the line stays exact when a role wraps on phone;
  - measured: dots (7, 10 / 40.3 / 70.5) and segments 10→40.3→70.5 on desktop; the same at 390px with a wrapped role (10 / 40.3 / 90.8).
  - Single-role companies have no dot.
- **Hero tagline:** paper tag (the "plain" variant is removed).

### v4.1 (25 Nov): new gaming picture
- Replaced the meetup scene, which looked like a school, with **"v5 - Cozy Paper-Craft Gaming Café.png"** (`backgrounds\`, 1672×941; Thomas's pick from the line-up, `f7690888 #1`).
  - Converted to `bg/paper-gamer-cafe.webp` (q86, 223 KB). `paper-gamer-meet.webp` is removed from v4.
  - New alt: "Papercut scene of a cosy gaming café: friends playing on orange sofas with controllers, arcade cabinets, plants and a coffee bar".
- Same framing values as before (`object-position: 50% 78%`, height clamp(380px, 44vw, 640px); phone 360px). Checked at 1440, 1920 and 390: the players and the arcade cabinets sit above the strips, and the "Gaming" tag sits over the window.
- **Note:** the source is 1672px wide, not upscaled, so it's slightly soft on screens wider than about 1700px. An upscaled version should replace it before the build.
