# Sprint 7: the three case-study pages

**Source of truth:** the review build https://claude.ai/artifact/MYdc8TcvKLaUTeBb7RsFF7, approved by Thomas on 27 Nov 2026.
**Local copy:** `reference/prototype-interior/`. It is reference only and is not shipped.
- `index.html` is the Sea turtle page.
- `back-to-the-sea.html` is Back to the Sea.
- `comms-in-games.html` is Comms & community in games.
- `base.css` = the v9 homepage CSS + the shared interior parts, under the comment "Interior pages".
- Each page's own CSS sits in its `<style>` block.
- `base.js` holds the trail, carousel, quiz, nav and shore scripts.

**Why these versions:** three concepts were made per page (see the claude.ai project doc `claude/interior-pages-options.md`). Thomas picked:
| Page | Version | The idea |
|---|---|---|
| Sea turtle on the beach? | **A · The rollout** | Her plan's Rollout runs as a sand band that a turtle walks along. Each step holds what it launches: the carousel and poster at "Launch with the 112 carousel.", the species cards at "Follow up with Meet the sea turtles." |
| Back to the Sea | **C · Brief in the margin** | The story is shown as the page CRAM would publish. Her concept brief is pinned as sage notes in the margin, beside the parts each note explains. |
| Comms & community in games | **B · Four bands** | One torn full-width band per case-study group, as in Selected work. Two prints per band; "Case details" opens on a paper sheet. |

**Builds on Sprint 6** (the shore partial, the Selected work bands, the nav v8). Reuse the build's components and class names wherever the prototype reuses a homepage part. The prototype's class names come from the mock, not from the build.

---

## S7.0 Where the pages live (URLs match her current site)
| Page | File | URL (as on her live site) |
|---|---|---|
| Sea turtle on the beach? | `site/work/sea-turtles/index.html` | `/work/sea-turtles/` |
| Back to the Sea | `site/work/back-to-the-sea/index.html` | `/work/back-to-the-sea/` |
| Comms & community in games | `site/work/communications-in-games/index.html` | `/work/communications-in-games/` |

- **Fix on the homepage:** the build links the turtle page as `work/sea-turtle-on-the-beach/`. That is wrong: her live site, and Sprint 6's spec, use `work/sea-turtles/`.
  - Change all 3 occurrences: the work panel, the menu sheet, and the beach band CTA.
- **Paths are relative** (ADR 0004). From a case page:
  - CSS: `../../css/main.css` (+ `../../css/case.css`);
  - images: `../../assets/work/<page>/…`;
  - home: `../../`.
  - Never a leading `/`.
- **Languages:** her live pages have `/fr/`, `/es/` and `/ca/` versions. As on the homepage, EN only for now: the language group shows FR/ES/CA greyed out. Do not create the language folders.
- **Assets:**
  - **Where they go:** `site/assets/work/sea-turtles/`, `…/back-to-the-sea/`, `…/communications-in-games/`.
  - **Source:** the prototype's `st/`, `bs/`, `g/`, `art/` and `stamp/` folders. These are WebP files pulled from her live site at up to 1300px.
  - **Already in the build:** reuse what Sprint 6 already ships (beach-encounter-1/4, release-illustration, destiny-launch, tmnt-pizza-party, stumble-creator-program, the card art, the stamps) instead of adding copies.
  - **Sizes:** produce 2 sizes with `tools/prepare_assets.py` where a picture is shown wider than 700px.

## S7.1 Shared chrome on every case page
- **Nav:** the same nav as the homepage, written once as a new partial `site/partials/nav-work.html`.
  - It has `../../` paths, and `tools/sync_partials.mjs` copies it into the three pages (markers `<!-- partial:nav-work -->`).
  - The homepage keeps its own nav.
  - Without JS it must behave like the homepage nav.
- **Page bottom:** the shore (`<!-- partial:shore -->`), unchanged, with the scroll-linked turtle.
  - The case pages also load `../../js/shore.js` and `../../js/nav.js`.
- **Current page:**
  - in the work panel and the menu sheet, the current page's entry gets `aria-current="page"` (forest underline, like the menu's current section);
  - in the bar, "Selected work" is bold (it is the current section).
- **Fonts:** self-hosted, as the homepage.
  - All text on these pages is Atkinson Hyperlegible; Dela is only for display.
  - In the review the body fallback Inter leaked into unstyled text. Set the font on the page wrapper.
- **`<title>`:**
  - "Sea turtle on the beach? | Émilie", "Back to the Sea | Émilie" and "Communications & community in games | Émilie Giraud" are her live titles.
  - Keep them. Flag the third, since the H1 now says "Comms".

## S7.2 Every link, and where it goes (check each one)
**Into the case pages (homepage, already built: verify)**
| From | Link | Target |
|---|---|---|
| Nav work panel + menu sheet | Sea turtle on the beach? | `work/sea-turtles/` (fix, S7.0) |
| | Back to the Sea | `work/back-to-the-sea/` |
| | Community in games | `work/communications-in-games/` |
| Selected work bands | Explore the campaign / the story / the case studies | the same three URLs |
| Trail cards "See Case Studies" | Turning audiences into communities | `work/communications-in-games/#communities` |
| | Getting the message out there | `…#international` |
| | From zero to a whole team | `…#leadership` |
| | Making AI actually useful | `…#ai-operations` |

**Inside the case pages**
| Element | Target |
|---|---|
| Logo | `../../` |
| Nav: About · What I do · Experience · Wildlife | `../../#about` · `../../#what-i-do` · `../../#experience` · `../../#wildlife` |
| Back link | `../../#work` (the homepage's Selected work). Label as on her site: "Back to main page" (turtles, sea), "Back to Selected Work" (games). |
| Old anchor | Her live back links point to `/#selected-work`. Add an empty `<span id="selected-work"></span>` at the top of `#work` on the homepage, so any old link still lands there. |
| Turtle page tags | `#carousel` (Social Channels Carousels) · `#faq` (Beachgoer Poster) · `#plan` (One-page campaign plan). These are her ids. |
| Games page tags | `#international` · `#communities` · `#leadership` · `#ai-operations`. These are her ids, on the four bands. |
| Games case ids | Each case keeps her id: `gameloft`, `tmnt-launch`, `destiny`, `stumble-guys-creator-program`, `player-experience`, `stumble-workshop`, `reputation-health-check`, `translation-agent`. If the URL hash names a case, open its "Case details" on load. |
| Back to the Sea ids | Her ids: `#impact` (the brief note), `#story`, `#tracking`. `#support` is new (her section had none). |
| External links | Copy every URL from the prototype as is, with `target="_blank" rel="noopener"`, and keep her link text: CRAM satellite tracking, the donation page, the 4 sources, the Gameloft blog, Disney Magic Kingdoms news, the YouTube and Scopely links, the creator program page. |
| YouTube | Her live page embeds 3 trailers (TMNT `Ixesz3taTr0`, Destiny `pp3-3oXiZyU`, Workshop `H-QvE6oMU20?start=2`) as `youtube-nocookie.com/embed/…` iframes. The artifact could not embed them. On the real site, put each iframe back inside its "Case details", 16:9, `loading="lazy"`, with her `title`, above her source links. |
| Version pill | Review only. **Do not build it.** |

## S7.3 Shared parts (new file `site/css/case.css`, values in the prototype)
- **Page header (`.phead`):** the same layout on all three pages.
  - **Back link:** on its own line.
  - **Grid:** `minmax(0,1.2fr) minmax(0,.8fr)`, gap `clamp(28px,4vw,64px)`, `align-items:center`, bottom padding `clamp(48px,5vw,80px)`.
  - **Left column:** the page tag (torn, `rough(2.5,16,4)`) → Dela H1, `clamp(36px,4.4vw,62px)` → text → the **tag row**.
  - **Right column:** the picture.
  - **≤860px:** one column; the picture sits under the tags at 80% width (max 320px).
- **Tag row (chips):** rounded outline pills, 2px forest border, 40px high, a coloured dot (green on wildlife pages, orange on games).
  - On pages 1 and 3 they are anchor links; hover: forest fill, paper text.
  - On page 2 they are **skills, not links**: no hover change, `cursor: default`.
- **Header picture frame:** a print.
  - `#FFFCF5` border 8px all round, no hard offset shadow;
  - soft shadow `0 2px 0 rgba(74,30,13,.12), 0 10px 26px rgba(74,30,13,.16)`, rotated 2°.
  - Page 1 keeps its own slide print + "Call 112" tag (Thomas liked its balance).
- **Hover orange (contrast fix):** `#FFF6EA` text on `#C9552A` measured 4.07:1 (fails AA).
  - Add the token `--og-hover: #B84A22` (4.86:1).
  - Use it for the hover of every orange CTA on these pages: "Case details", the shore CTA, "Let’s connect".
  - **Question 1:** apply it on the homepage too?
- **Reduced motion:** no turtle easing or paddle on the trail, no node transitions, and the shore stays calm (as Sprint 6).

## S7.4 Sea turtle on the beach? (A · The rollout)
In order:
1. **Header:** green tag "Portfolio concept", H1, her intro, tags (S7.2). Picture: carousel slide 1 as a tilted print (−4°) + the free orange "Call 112" tag (it must not cover the slide's text).
2. **"One-page campaign plan"** (h2, dashed rule after it): Objective · Audience · Message as three torn paper cards (`rough(7,24,8)`).
   - Each has a green word tag and her text.
   - Green / forest / green hard shadows.
   - At ≤860px, one column.
3. **Rollout band** (`#EAD9B5` sand, grain, torn top/bottom `roughTB(16)`): the **rollout trail**.
   - **Head:** "Rollout" (Dela) on a node.
   - **Legs:** each leg = node + her bold lead as an h3 + her paragraph.
     - "Before beach season." — text only.
     - "Launch with the 112 carousel." holds:
       - **Social Channels Carousels** (`#carousel`, h2 styled as a green torn tag): the 4 slides as a swipe row (scroll-snap). Desktop shows all 4 and hides the arrows; narrower widths show arrows + dots.
       - **Beachgoer Poster** (`#faq`): the poster rebuilt in HTML as a paper sheet with a forest hard shadow:
         - place tab "Catalan coast" + Dela title + the orange "Call 112" box;
         - the instructions, with the bold line highlighted peach;
         - the 4 situations in a 2×2 grid (1 column ≤560px);
         - the sage "Calling in Spanish?" box (`lang="es"`).
     - "Follow up with Meet the sea turtles." holds the species heading (h3) and 3 species cards.
       - Each card: square illustration, Dela name, italic Latin name, her description.
       - At ≤860px the image sits on the left; at ≤420px it is stacked.
   - **Last node:** "Measurement" on a paper card with a forest shadow.
   - **Trail path:** turtle tracks (rungs: stroke `rgba(74,30,13,.14)`, width 24, dash `4 8`). The walked part goes darker (`.34`).
     - It runs straight down a 56px left rail (28px on phones) through the nodes: 26px circles, kraft fill, forest ring, leaf-green once passed.
     - A paper turtle (the shore turtle SVG, 62px) walks it on the reading line (56% of the viewport) and faces its direction.
4. The shore.

**Plan section ids:** `#plan` is on the "One-page campaign plan" section. The Rollout and Measurement are her plan's own items, so keep them in that order.

## S7.5 Back to the Sea (C · Brief in the margin)
1. **Header:**
   - green tag "Self-initiated portfolio project", H1 "Back to the Sea" + the green title dot, her intro;
   - **skill tags**: Visual storytelling · Websites · Content · Campaigns;
   - picture `loggerhead-at-sea` in the print frame.
   - **"Follow her story" is removed** (Thomas: it only scrolled to the next block). Flag it.
2. **The desk:** a kraft sheet with a torn top. In it, rows of [**page sheet** | **margin notes**].
   - The page sheet is `#FFFCF5` with grain, padding `clamp(28px,4vw,52px)`, soft hard shadow `6px 6px 0 rgba(74,30,13,.18)`.
   - Margin column: 300px (250px at ≤1060px).
   - Notes: sage `#DCE6CF` paper (`rough(7,24,8)`), forest hard shadow, ±1.5° tilt.
   - **Row 1, page sheet:** `#story`.
     - Eyebrow tab "Adult female loggerhead · *Caretta caretta*", h2, her intro (with **43 kg**).
     - The 3 milestones on a dashed left line with orange dots, date or label above each h3.
     - The release print, with her caption.
   - **Row 1, notes:** the **brief note** `#impact` (paper-coloured, not sage), then **"Where it would live"**.
     - Brief note content: green tag "Portfolio concept", h2 "Awareness and donations", her intro with the CRAM link.
   - **Row 2, page sheet:** `#tracking`.
     - h2 "From the Mediterranean to the Azores", her intro (with **25 February 2026**).
     - The map print (it links to the CRAM tracker), with her caption verbatim, "·" separators included.
     - Green CTA "Open CRAM’s interactive tracker".
     - **Quick quiz**:
       - paper card, orange hard shadow;
       - 3 pill choices;
       - a wrong pick turns peach + "Not quite. Try another distance!";
       - the right pick turns green, the others fade, then "You got it! About 4,000 km, estimated from the route and the map scale.";
       - `role="status"`.
     - Then `#support`: h2 "Help more turtles get back to sea", her text, orange CTA "Donate to Fundació CRAM". It is set off by a dashed line above it, inside the sheet.
   - **Row 2, notes:** "Campaign objectives" and "How to measure it".
   - **≤860px:** one column. Each row's notes follow its page sheet, untilted, 8px in from each side.
3. **Footnote** under the desk, on the page background:
   - her line "An independent concept inspired by Fundació CRAM. The turtle images are illustrations." + her 4 source links;
   - **no dashed rule above it** (Thomas).
4. The shore.

## S7.6 Comms & community in games (B · Four bands)
1. **Header:**
   - orange tag "Professional case study";
   - **H1 "Comms & community in games"** (Thomas, 27 Nov, replaces "Communications & community in games"). It is set as two lines, "Comms & community" / "in games": two block spans, `white-space:nowrap`.
     - Size: `min(62px, 7.8cqi)` on the column (container query).
     - ≤560px: `clamp(34px,10.5vw,44px)`, wrapping naturally to "Comms &" / "community" / "in games".
   - **Subline** "From PlayStation to mobile games." in Atkinson **700**, `clamp(19px,1.6vw,22px)`, brown. It is not a second Dela headline: that is what made the header feel off.
   - Her intro, the 4 group tags (orange dots).
   - Picture `console-mobile` in the print frame, 480px max.
2. **Four bands** (torn `roughTB(16)`, grain, each overlapping the previous by 18px). Ids: her group ids.
   | Band | Colour | Text | "Case details" button (default → hover) |
   |---|---|---|---|
   | `#international` | orange `#E58A5C` | brown | paper/brown → brown/paper |
   | `#communities` | forest | paper | paper/forest → leaf-green/forest |
   | `#leadership` | sand `#EAD9B5` | forest | orange/brown → `--og-hover`/paper |
   | `#ai-operations` | brown `#4A1E0D` | paper | paper/brown → orange/brown |
   - **Inside each band:** Dela h2 `clamp(34px,4.4vw,64px)`, max 18ch.
   - **Two cases in 2 columns** (1 column ≤860px). Each case:
     - a **print**: 16:9 cover image, 8px `#FFFCF5` border, rotated −2° and +2°;
     - the company tab (peach; on dark bands paper with a leaf-green shadow; the AI cases have none);
     - her h3 title (her *em* game names stay italic in HTML, set upright in Dela);
     - the **"Case details"** `<details>`: a torn button with a +/− icon.
   - **Open:** her paragraphs on a paper sheet (`rough(7,24,8)`), so text is never on a band colour.
     - The Gameloft case also holds the **"How we coordinated communications"** flow: 4 kraft steps with orange numbers, a dashed line between them, step 3 with the two sub-pills.
     - Then her source links, plus the YouTube iframe where her page has one (S7.2).
3. The shore.

## S7.7 Content
- **Source of the copy:** her live pages, already verbatim in the prototype.
  - Add the three pages' copy to `../content.md` under "Case studies" before building, then build from `content.md` (ADR 0003).
  - Keep British spelling as she writes it, and her own "creator program" (see flags).
- **Copy flags.** Mark each in the HTML with `<!-- NEEDS EMILIE APPROVAL -->` and in `content.md` as "to confirm with Emilie":
  1. H1 "Comms & community in games" (her page: "Communications & community in games"). The nav panel still says "Community in games": **Question 2**.
  2. "Follow her story" removed from Back to the Sea's header.
  3. Page 2 skill tags "Visual storytelling · Websites · Content · Campaigns". These are her own skill names from "What I'm good at", newly used here.
  4. "creator program" (her spelling on the games page) vs "programme" elsewhere.
  5. Decorative title dot after "Back to the Sea".
  6. "Back to main page" vs "Back to Selected Work": both are hers, per page; kept as on her site.
  7. Carousel controls' aria labels ("Previous", "Next", "Slide 1–4").

## S7.8 Checks (add to the test suite; run after each step)
1. **Links:** every `href` on the three pages resolves.
   - Relative files exist. Every `#id` exists on its target page, including the homepage's `#work`, `#about`, `#what-i-do`, `#experience` and `#wildlife`, and the alias `#selected-work`.
   - The homepage's work links point to `work/sea-turtles/`, `work/back-to-the-sea/` and `work/communications-in-games/`.
2. Each page has one h1, and the heading order never skips a level.
3. **Overflow:** no horizontal overflow at 1440, 1000, 700, 390 and 360.
4. **Overlap:** no picture covers a caption, a slide's text or a heading. The "Call 112" tag may only cover slide 1's picture, never its text.
5. **Header:** at 1440, the gap between the header text block and the picture is under 60px, top and bottom (balanced header). At 390, the order is text → tags → picture.
6. **Games H1:** two lines at 1440 and 1000; three short lines at 390; never one word alone mid-line.
7. **Case details:** opening any of them changes no other band's layout. `/work/communications-in-games/#destiny` opens Destiny's details.
8. **Contrast:** every hover state on every band colour is ≥4.5:1, including the CTAs, the chips and the quiz pills.
9. **Quiz:** a wrong pick then the right pick gives the correct messages and states. Keyboard only works.
10. **Reduced motion:** the trail turtle jumps to its place (no easing or paddle), the waves are still, and nothing else animates.
11. **No JS:** all content is readable. The details work natively, the carousel scrolls, and the trail line may be missing.
12. **Partials:** `node tools/sync_partials.mjs --check` passes.
13. **Console:** no errors on any page.

## S7.9 Shots (real fonts)
- `screenshots/sprint-7/`: each page full length at 1440×900 and 390×844, plus 1000×800 for the games page.
- Close-ups:
  - each header at 1440;
  - the turtle carousel + poster at 390;
  - Back to the Sea row 1 at 1000 (notes beside the sheet);
  - the games band with Gameloft open at 1440 and 390.
- Compare each with `reference/prototype-interior/` side by side. List every difference and why.

## S7.10 New CONTEXT.md terms
- **Case page**: one of the three pages under `site/work/`.
- **Page header**: back link, page tag, H1, text, tag row, print picture. The same on every case page.
- **Tag row**: the rounded chips under a case page's text. They are links to sections on pages 1 and 3, and skills (not links) on page 2.
- **Rollout trail**: the turtle-track trail on the Sea turtle page.
- **The desk / margin notes**: Back to the Sea's kraft sheet with the page sheet and the sage notes.
- **Group bands**: the four torn bands of the games page.
- **Case details**: the torn button that opens a case on a paper sheet.

## Questions for Thomas (ask before building)
1. Apply the darker hover orange `--og-hover` (#B84A22) on the homepage too? It fixes the same 4.07:1 contrast. Suggested: yes.
2. The nav work panel says "Community in games". Change it to "Comms & community in games" to match the new H1? Suggested: yes.
3. Shore turtle: the trail on the Sea turtle page reuses the shore turtle SVG. OK until a papercut asset exists? Suggested: yes.
