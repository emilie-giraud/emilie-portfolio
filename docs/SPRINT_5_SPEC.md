# Sprint 5 spec: nav v8, "How I can help", Wildlife, and the Gaming hand-off

**Status:** approved by Thomas, 26 Nov 2026. Ready to plan.
**Approved mock (v8):** `reference/prototype-v8/` (local copy), live at https://claude.ai/artifact/FaNULP2ifuW4CeU5CLLRNY (Thomas only, version `1795650898-9f65`).
- In the mock:
  - nav: `<nav class="nav" id="nav">` and the last `<script>`;
  - How I can help: `<section class="v7 hp" id="help">`;
  - Gaming: `<section class="gm v7 thru" id="gaming">`;
  - Wildlife: `<section class="gm v7 wl" id="wildlife">`.
- The CSS blocks are commented `/* nav (v8 …`, `/* ===== v8 · How I can help`, `/* ===== v8 · Wildlife`, `/* v8: the picture is torn …`, `/* v8: no end dot …`, `/* v8 · phones: the three strips …`.
- The mock was assembled from patches, so some rules are overridden later in the file. **Read computed styles, not the first matching rule.**

**Reference screenshots (real fonts):** `reference/screenshots/v8-*.png`.
**Why every value is what it is:** `docs/CHANGES-v8.md`, which includes what Thomas tried and rejected. Don't bring those back.
**Process:** `docs/WORKFLOW.md`: plan → Thomas's OK → build → verify → report.

As in Sprints 1–4, the mock is a reference, not code to copy. Keep the build's conventions:
- plain static files (ADR 0004);
- BEM names;
- torn shapes precomputed as custom properties read from the mock's rendered DOM;
- layout in CSS;
- verbatim copy (ADR 0003);
- section ids that match the existing nav (`#about`, `#what-i-do`, `#experience`, `#wildlife`, `#contact`). The mock's `#help` / `#gaming` are mock names.

---

## Scope
| # | Item |
|---|---|
| S5.1 | Assets: two wildlife illustrations, three work-highlight pictures |
| S5.2 | Nav bar rebuilt (proposal 1, adjusted) |
| S5.3 | Let's connect sheet |
| S5.4 | Selected work panel (desktop) |
| S5.5 | Menu sheet (≤1060px) and the round menu button |
| S5.6 | Nav behaviour: panels, motion, partially sticky bar, current section, languages |
| S5.7 | How I can help section (`#what-i-do`) |
| S5.8 | Experience section changes: torn picture edges, phone strips, Trail ending, no landing space |
| S5.9 | Wildlife section (`#wildlife`) |
| S5.10 | Hero: choice labels scroll to their section |
| S5.11 | Reduced motion, no-JS, keyboard |

**Removed from Sprint 4:**
- the end dot (`.experience__end`);
- the TEMPORARY `.experience { margin-bottom: max(62vh, 360px) }`;
- the picture fades (the top/bottom gradient pseudo-elements on the café picture).

**Not in scope:** "Beyond the desk", the Selected work *section*, Contact, the case-study pages, real translations.

---

## S5.1 Assets
- **Wildlife illustrations** (decorative, `alt=""`):
  - sources `../wildlife-wallaby-9ce4bb64.png` and `../wildlife-turtle-882621d0.png`, 2048×2048;
  - outputs `site/assets/wildlife/wl-wallaby.webp` and `wl-turtle.webp`;
  - resize to 1200×1200 (Lanczos), WebP q84. Add a step to `tools/prepare_assets.py` and print the sizes.
- **Wildlife section picture:** reuse the hero's papercut Mission Beach background (already in the build). No new file.
- **Work highlights** for the nav panel (decorative in a link that has text, `alt=""`):
  - sources `../image_old/eg-loggerhead-beach.webp`, `eg-loggerhead-at-sea.webp`, `eg-console-mobile.webp`;
  - outputs to `site/assets/work/`, longest side 640px, WebP q82.
- `width`/`height` attributes, `loading="lazy"`, `decoding="async"` on all of them.

## S5.2 Nav bar (desktop >1060px)
Order, left to right:
1. **Skip link** "Skip to content" → `#what-i-do`. Hidden off-screen until focused: forest box, paper text, 700 15px.
2. **Logo** (sticker + "emilie."), as now.
3. **Let's connect**, right after the logo, `margin-left: 6px`. The existing connect tag (torn orange, brown text, 3px brown hard shadow, rotate −2deg), but now a **`<button aria-expanded aria-controls>`** that opens the connect sheet (S5.3). Hover/open: paper #C9552A, text #FFF6EA, `rotate(-3deg) scale(1.05)`.
4. **Links**, pushed right (`margin-left: auto`), gap 22px, Atkinson 400 15px, colour `--mute` → forest on hover:
   - **About** `#about` · **What I do** `#what-i-do` · **Experience** `#experience` · **Wildlife** `#wildlife`;
   - **Selected work ▾**: a `<button aria-expanded>` with a 10×7 chevron that rotates 180° when open. It opens the panel (S5.4).
   - "Purpose" stays out.
5. **Language group** (replaces the plain EN · FR · ES · CA row):
   - one rounded outline group: padding 3px, border 1.5px rgba(30,58,47,.16), radius 999px, background rgba(255,255,255,.35);
   - buttons 38×30, Atkinson 700 12.5px, letter-spacing .03em, colour #6F6B62, `padding-top: 1.5px` (optical centring, measured);
   - the 44px tap height comes from an invisible `::after` hit area 7px above and below;
   - **the active language is a forest pill** (`.ind`, an absolutely positioned span behind the buttons) that **slides** to the pressed button: `transform` + `width`, .38s, ease `cubic-bezier(.2,.8,.2,1)`. The active text is paper colour;
   - native names in `aria-label` / `lang`, as now.
   - **FR / ES / CA availability: see the plan question in S5.6.**
- Bar: sticky, 64px, `rgba(246,242,234,.94)` + blur, gap 18px, padding 0 max(4vw,16px).

## S5.3 Let's connect sheet
- A paper sheet under the bar, at the left:
  - left max(4vw,16px), 12px below the bar, width 384px (≤700px: 12px from both edges);
  - paper #F7F1E3 + `--grain`, padding 22px 24px 24px, torn 6px (28×9 points);
  - 6px orange hard shadow (`drop-shadow(6px 6px 0 #E58A5C)`).
- Contents:
  - `<h4>` **"Got something good in mind?"**: Dela 18px, **one line** (`white-space: nowrap`); ≤700px `clamp(16px, 4.6vw, 18px)`.
  - `<p>` **"If you’re working on something that brings people together or does some good for the planet, let’s talk about it!"**: Atkinson 15px/1.5. Margin −4px 0 10px.
  - LinkedIn link: LinkedIn mark (20px) + "Find me on LinkedIn ↗", 700 15px, min-height 44px, `https://www.linkedin.com/in/egiraud/`, `target="_blank" rel="noopener"`.
  - Email row, under a 3px dashed rule:
    - mail icon (20px), then `emilie.giraud.ww@gmail.com` as text;
    - then a **copy icon button**: 36×36, no border, radius 8px, icon 18px, colour `--mute2`; hover background rgba(30,58,47,.08); `aria-label="Copy email address"`; hit area +4px.
- **Copy feedback:**
  - on success the copy icon cross-fades/scales to a green (#4F7A2A) check;
  - a 13px bold "Copied" (`role="status"`) fades in just under the button, to the right;
  - both revert after 1.6s.
  - If the clipboard is refused, select the email text and say "Selected".
  - Don't use mailto as the only way to reach her.

## S5.4 Selected work panel (desktop)
- A paper sheet centred under the bar: width min(940px, 92vw), 12px below; same paper, grain, torn 6px; **forest** hard shadow 6px.
- **Head:**
  - `<p>` "Selected work" in Dela 24px/1.1, forest, nowrap, ending in **the orange dot** (.22em, #C9552A, `2px 2px 0 #4A1E0D`) with a visually hidden ".";
  - then a 3px dashed rule filling the line (flex `::after`).
  - Margin 2px 0 20px.
- **Three cards** on a grid of 3, column gap 22px. **Each card is a subgrid of 4 rows** (picture / kicker / title / link), so all rows line up.
  - Picture: 16:10, cover, `object-position: 50% 40%`, `box-shadow: 3px 3px 0 forest`.
  - Kicker: 700 13px, `--mute2`, margin 12px 0 0.
  - Title: Dela 18px/1.15, `text-wrap: balance`.
  - Link line: 700 14px. Orange #C9552A for the games card, green #4F7A2A for the two wildlife ones.
  - Hover: title underlined (2px, offset 3px).

| Kicker | Title | Link text |
|---|---|---|
| Catalan coast | Sea turtle on the beach? | Explore the campaign › |
| Self-initiated portfolio project | Back to the Sea | Explore the story › |
| Professional case study | **Community in games** | Explore the case studies › |

- **Links:** the case-study pages don't exist yet. **Ask Thomas in the plan** (see S5.6).

## S5.5 Menu sheet (≤1060px) and the menu button
- At ≤1060px: the links and the bar's language group hide. The bar shows **logo · Let's connect · menu button** (≤370px: the "emilie." wordmark hides).
- **Menu button** (replaces the "Menu" text button):
  - a plain round outline button, 56×44, radius 999px, border 1.5px rgba(30,58,47,.22), background rgba(255,255,255,.35), `margin-left: auto`;
  - **three bars**: 18×2.2px, 6px apart, forest;
  - open = an X (the bars rotate ±45°, the middle one goes transparent), .25s;
  - `aria-label="Menu"`, `aria-expanded`, `aria-controls`.
- **Menu sheet** (replaces the plain menu panel):
  - full width under the bar; kraft #E8DCC3 + `--grain`;
  - padding 20px max(4vw,20px) 34px; torn bottom edge (12px, 40 points);
  - `drop-shadow(0 6px 0 rgba(30,58,47,.18))`; `max-height: calc(100svh − 64px)`, scrolls.
  - Contents:
    - the four places in Dela 24px, min-height 48px; the current one underlined orange (4px, offset 6px);
    - "Selected work" (700 14px `--mute2`) and the three works as rows: 72×52 picture with a 2px forest shadow + Dela 16px title + 12.5px kicker;
    - a dashed rule, "Language", then the same language group at 54×40 per button, font 14.5px.
- At ≤1060px the Selected work panel is never shown.

## S5.6 Nav behaviour
- **Panels** (connect, work, menu):
  - one open at a time; the button gets `aria-expanded="true"`;
  - closed by the same button, Esc (focus returns to the button), a click outside, or following a link inside.
- **Motion:**
  - panel opens: opacity 0→1 (.22s) and translateY(−12px)→0 (.34s);
  - closing is quicker (.18s / .3s); keep panels `visibility:hidden` (not `display:none`) so they can animate out;
  - contents follow one after another, opacity + translateY(10px)→0 (.3s / .42s): head .04s, cards .08 / .14 / .20s, connect lines .06 / .12s, menu places .05–.17s, work rows .21–.29s, language .33s;
  - ease `cubic-bezier(.2,.8,.2,1)` everywhere.
- **Partially sticky bar:**
  - hides (translateY −100%, .3s) when scrolling down more than 6px past 120px;
  - comes back on any scroll up of more than 6px, near the top, or when something in it gets focus;
  - stays while a panel is open.
- **Current section:** the link whose section top is above 35% of the viewport gets `aria-current="true"` (bold forest in the bar, underlined in the menu). Sections: about (hero), what-i-do, experience, wildlife.
- **Languages (plan question).** The build currently has FR/ES/CA disabled with "coming soon" (Thomas, 26 Nov). Proposed:
  - keep them disabled until translations exist;
  - show them in the new group at the muted colour with the tooltip;
  - only EN can hold the pill.
  - **Ask Thomas** whether that still holds.
- **Selected work links (plan question).** Like Sprint 4's buttons, propose the planned addresses (relative):
  - `work/sea-turtle-on-the-beach/`
  - `work/back-to-the-sea/`
  - `work/communications-in-games/`
  - **Ask Thomas** for the slugs.

## S5.7 How I can help (`<section id="what-i-do">`, after Purpose, before Experience)
- **Spacing:** padding clamp(40px, 4.4vw, 64px) on top, clamp(48px, 5vw, 76px) below. Content width 1240px, padding-inline max(4vw,16px).
- **Head** (as the Trail's head, `container-type: inline-size`):
  - kicker `<p>` "How I can help": the Trail-label style (orange, brown, 700 16px, torn 2.5px, rotate −2deg, brown 3px shadow);
  - `<h2>` "What I’m good at" + the orange title dot with a hidden ".": Dela, forest, `letter-spacing: -.01em`, nowrap;
  - **one line at every width:** the phrase + dot is 10.16em, so `font-size: min(120px, 9.4cqi)`. No small lead line. Margin from the kicker 22px.
- **Cards:**
  - an `<ol>` of 3, grid `repeat(3, minmax(0,1fr))`, column gap clamp(24px, 2.6vw, 36px), margin-top clamp(56px, 6vw, 80px);
  - **each card spans 4 subgrid rows** (word tag / title / text / skills), so the dashed rules line up across cards.
  - Paper #F7F1E3 + `--grain`, torn 7px (24×8), padding 30px 30px 34px (≤700px: 24px 22px 28px).
  - Hard shadows 6px: orange, **forest**, orange.
  - ≤860px: one column, 32px between cards.
- **Word tag:** the **Purpose banner's key-term tag style**, orange #E58A5C, brown text, Atkinson 700 20px/1.15, padding 5px 12px 7px, torn 2.5px, brown 3px shadow, left-aligned.
- **Title** `<h3>`: Dela clamp(22px, 2vw, 27px)/1.14, forest, balance, margin 20px 0 12px.
- **Text:** Atkinson 17px/1.65, forest, margin-bottom 24px.
- **Skills:**
  - a list under a 3px dashed rule (padding-top 22px);
  - tabs wrap with gaps 10px (row) / 8px (column);
  - each tab is the **category tab** style: sage #DCE6CF + grain, `2px 2px 0 forest`, 700 14px, min-height 30px, padding 0 11px 1px, nowrap.

| Word tag | Title | Skills (**split, new wording**) |
|---|---|---|
| Communications | Find the story and tell it well | Communication strategies · Campaigns · Social media · Content · Visual storytelling · Websites · SEO · CRM campaigns · Crisis communications |
| Community | Bring people together | Community strategy · Community management · Online communities · Events · Engagement · Ambassador programmes · Community insights |
| Partnerships | Get people on board | Stakeholder engagement · Creator partnerships · Influencer partnerships · Partnership development · Cross-functional collaboration |

- The texts are verbatim from content.md.
- **"Find the story and tell it well"** is from Emilie's live site; content.md says "Tell stories that stick". **Update content.md (Thomas to confirm) and flag it.**

## S5.8 Experience section changes
**Torn picture edges** (café picture; same component for the Wildlife picture):
- Remove the fade pseudo-elements.
- Add two edge strips (`aria-hidden`), absolutely placed, height 26px, `z-index: 1`:
  - top at −1px;
  - bottom at −1px, flipped with `scaleY(-1)`.
- Each strip has two layers with the same torn clip:
  - a shadow layer rgba(74,30,13,.16), shifted 2px;
  - the cover layer in the page colour #F6F2EA.
- **Teeth spacing:** about 26px apart, 4–14px deep, i.e. n ≈ width/26 points.
  - Precompute two shapes per strip and switch them by media query (desktop n=56, ≤860px n=16), so no JS is needed.
  - Read them from the mock's DOM at 1440 and 390.
- **Phones (≤700px):** the café picture's bottom strip sits on the picture's own edge (`top: 335px` of the 360px picture), not under the stacked strips.

**Number strips on phones (≤700px):**
- the three strips stack (flex column, gap 12px);
- each centres **number + label as one group**: gap 14px, padding 16px 18px 18px;
- number Dela clamp(36px, 10.5vw, 44px); label 700 clamp(16px, 4.6vw, 19px), no max-width.
- **≤520px:** the number above the label (column, gap 6px, padding 14px 16px 16px), both centred, label 17px. "Community members reached" never wraps.
- Desktop strips unchanged.

**Trail ending** (`trail.js`):
- **No end dot.** Remove `.experience__end` and the TEMPORARY landing margin.
- **End point:**
  - x = the trail container's centre (desktop) or the rail x (≤860px);
  - y = the kraft sheet's bottom **+ 110px**, i.e. under the Wildlife picture.
- **Last turn (desktop):** at the midpoint between the last leg's bottom and the **kraft sheet's bottom**, not flush under the card.
- **Kraft padding after the last card:** clamp(88px, 8vw, 120px); ≤860px 72px.
- **Layers:** `#experience` `position: relative; z-index: 1`, `#wildlife` `position: relative; z-index: 2`. The line and the bear run under the Wildlife picture and its torn edge, and the bear **disappears behind it**. The SVG keeps `overflow: visible`.
- Pacing: unchanged. The end anchor is now that point under the picture.
- The bear is never "at rest" on a visible dot. Drop the rest styling if it depends on the dot.

## S5.9 Wildlife (`<section id="wildlife">`, after Experience)
**Picture:**
- the Mission Beach papercut, height clamp(300px, 30vw, 440px), `object-position: 50% 70%` (≤700px: 300px, 64% 72%);
- alt "Papercut scene of a tropical bay at Mission Beach: rainforest, turquoise water, a sea turtle and wallabies on the grass";
- **torn edges** as in S5.8, except the **top strip's cover layer is the kraft colour #E8DCC3 + `--grain`, at top −2px**, so the picture tears straight out of the Trail's sheet above. The bottom strip is page colour.
- **"Wildlife" tag** `<h2>`: the Gaming tag's shape and size, but paper #9BC062, text forest, `rotate(3deg)`, forest 5px/4px shadow.

**Body:** padding clamp(40px, 4vw, 60px) top, clamp(80px, 9vw, 130px) bottom; content width 1240px.
- **Title** `<h3>` (Trail title pattern, two sizes):
  - `<span>` **"And then, I am passionate about"**: Dela, forest, nowrap, `font-size: min(clamp(24px, 2.6vw, 36px), 5.1cqi)` (18.9em wide, one line at every width);
  - `<span>` **"the wildlife"** + the **green** title dot (#9BC062, `3px 3px 0 forest`) with a hidden ".": same size rule as "along the way" (`min(140px, 12.2cqi)`).
  - No kicker above the title.
- **Intro** `<p>`: verbatim, Atkinson 19px/1.6, forest, max 62ch, margin-top 22px.
- **Card group head:**
  - margin-top clamp(44px, 4.6vw, 64px);
  - the kicker **"Conservation and rehabilitation hands-on experience"**: the Trail-label shape in **green** (#9BC062, forest text, forest 3px shadow);
  - then a 3px dashed rule filling the line (flex, gap 18px).
  - ≤420px: tag 15px, padding 7px 12px 8px, `text-wrap: balance` (breaks as "Conservation and rehabilitation / hands-on experience"), no rule.
- **Cards:**
  - list of 2, grid of 2, gap clamp(28px, 3vw, 44px), margin-top clamp(28px, 3vw, 40px); ≤860px one column;
  - each is the work-card frame (paper + grain, torn 7px), **picture on top** (4:3, cover) and the body below (padding as work cards);
  - shadows: **green #9BC062** (Mission Beach), **forest** (CRAM).
  - Picture `object-position`: wallaby 48% 46%, turtle 56% 44%.
  - **Tabs** (two, gap 8px, margin-bottom 16px):
    - place: forest background, paper text, `2px 2px 0 #9BC062`;
    - activity: sage category tab.
    - 700 14px, min-height 30px.
  - **Org name** `<h4>`: Dela as work-card titles (≤700px 21px).
  - **Subtitle:** Atkinson italic 16px/1.45, `--mute2`, margin-top 8px.
  - **Text:** two paragraphs, 17px/1.65, margins 14px / 12px.
  - **Green highlights:** the work-card highlight rule with `#BFD99A` instead of orange.
  - **Pills**, under a 3px dashed rule (padding-top 20px, gap 10px / 8px, pushed to the card bottom):
    - **inline-block**, height 34px, border 2px forest, radius 999px, page-colour background, padding 0 15px 0 12px, 700 14px, forest, nowrap;
    - **line-height 30px**. Put it **after** any `font:` shorthand: the shorthand resets it (this broke the mock);
    - dot `::before`: inline-block 10×10, `vertical-align: middle`, `transform: translateY(-0.5px)`, margin-right 8px, #9BC062, `1px 1px 0 forest`.

| Place tab | Activity tab | Org | Subtitle | Highlights | Pills |
|---|---|---|---|---|---|
| Australia | Wildlife rescue & rehabilitation | Mission Beach Wildcare | Swapping the laptop for wildlife rescue | "native animals", "return to the wild", "one of the highlights" | Wildlife rehabilitation · Animal care · Pre-release support |
| Barcelona | Marine conservation | CRAM | Fundació per a la Conservació i Recuperació d'Animals Marins | "rescues and rehabilitates marine animals", "learning from people" | Marine wildlife · Conservation volunteering · Learning in the field |

- Texts verbatim from content.md.
- No photo credit: the CRAM photo is no longer used.

## S5.10 Hero: choice labels scroll
- Clicking "Gaming?" / "Wildlife?":
  1. still sets the side;
  2. then smooth-scrolls to `#experience` / `#wildlife` (`scrollIntoView`, block start, respecting `scroll-padding-top`). Delay 160ms on desktop, 420ms on phones; instant scroll under reduced motion.
- Hover on desktop still only previews (no scroll).

## S5.11 Reduced motion, no-JS, keyboard
- **Reduced motion:** no panel, content, pill, bar-hide or menu-icon transitions; instant scrolls.
- **No-JS:**
  - the bar shows the links (no panels). The connect button must still lead somewhere: make it a link to `#contact`, upgraded to a button by JS;
  - the "Selected work" button is hidden without JS;
  - on ≤1060px the menu button must still work: keep the existing no-JS fallback, or link it to a footer list. **Propose one in the plan.**
  - The new sections are fully readable.
- **Keyboard:** Tab order follows what's visible. Esc closes a panel and returns focus. The skip link works. The 3px focus ring is visible on the torn tags, the menu button and the language buttons.

## Torn shapes to add (from the mock's DOM)
- Help cards ×3 (7px, 24×8) and help word tags ×3 (2.5px, 16×4).
- Wildlife cards ×2 (7px, 24×8), the Wildlife tag (5px, 28×9), the card-group kicker (2.5px, 16×4).
- Nav sheets: connect and work (6px, 28×9; the nav script's seeded generator, seed 11); menu sheet bottom edge (12px, 40 points).
- Picture edges: 4 strips × 2 sizes (S5.8).

---

## Copy not in content.md, or changed (add to the Emilie list)
- **Wildlife title "And then, I am passionate about the wildlife."** replaces content.md's "And then there’s the wildlife." (Thomas, comma included).
- The Wildlife kicker now heads the cards. Live site: "hands on"; content.md and the mock: "hands-on".
- "Find the story and tell it well" (live site) vs "Tell stories that stick" (content.md).
- The **split skill labels** (S5.7 table).
- "**Community in games**" for "Communications & community in games" (nav panel and menu only).
- Nav: "Selected work.", "Got something good in mind?" and the contact sentence (from her live contact section, ending in "!" instead of "."), "Copied", "Skip to content", "Language".
- The Wildlife highlights (chosen by Claude).
- Place/activity tabs split from content.md's "01 / Australia · Wildlife rescue & rehabilitation" (numbers dropped).
- The wildlife illustrations replace her photos; the CRAM credit is no longer needed.

## Verification
Run `node tools/shoot.mjs sprint-5/pass-1`. Existing checks keep running, except:
- drop Sprint 4's end-dot check (7);
- replace Sprint 3's café fade checks, if any.

**Add these checks:**
1. No horizontal scroll at 360–2560.
2. **One-line titles:** "What I’m good at.", "And then, I am passionate about", "the wildlife.", "Got something good in mind?", "Selected work." (box height < 1.3 × font-size).
3. **Help subgrid:** the three dashed rules share the same y (±1px) at >860px.
4. **Work panel subgrid:** kicker, title and link tops align across the three cards (±1px).
5. **Pill centring** (at 4× DPR): the pill text's cap-centre and the dot's centre within 0.5px of the pill's inner centre.
6. **Language pill:** after clicking a language, the `.ind` box matches the pressed button's box (±1px) once settled.
7. **Panels:**
   - each opens and closes with its button, Esc and an outside click;
   - only one is open at a time;
   - `aria-expanded` is right;
   - after Esc, focus is on the button.
8. **Bar hide/show:** scroll down 600px → hidden; scroll up 40px → shown; with a panel open, scroll → stays.
9. **Current section:** scrolled to each section, the matching link has `aria-current`.
10. **Trail ending** at 1440, 1024 and 390:
    - the last vertical segment's x = the container centre (desktop) ±1px;
    - the last turn's y = midpoint(last leg bottom, sheet bottom) ±2px;
    - at the page bottom, `elementFromPoint(bear centre)` is inside `#wildlife` (the bear is hidden behind the picture).
11. **Edges:** no cream band between the kraft sheet and the Wildlife picture: the pixel row just above the picture's torn edge is kraft. No stray line under the phone strips.
12. **Phone strips** at 390 and 360: each strip's group is centred (±2px), and no label wraps at ≤520px.
13. **Hero labels:** click → the section top ends within 4px of `scroll-padding-top` (desktop and 390 tap).
14. **Copy button:** clicking it puts the email on the clipboard (grant clipboard permission in the test), shows "Copied", and reverts after 1.6s.

**Shots to add** (compare with `reference/screenshots/v8-*.png`):
- 1440/1024/390: top with nav, How I can help, the Trail→Wildlife seam, Wildlife head, Wildlife cards;
- 1440: work panel open, connect open;
- 1024/390: menu open, connect open;
- 390: Gaming strips;
- 2×: nav bar, a help card, the pills.

**Then the usual passes:** keyboard, reduced motion, no-JS, and every visible word checked against `../content.md` plus the Emilie list.

Update `docs/PLAN.md` (Sprint 5 plan plus build notes) and `CONTEXT.md` (terms already added by the design track), then report.
