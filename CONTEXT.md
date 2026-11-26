# CONTEXT — Emilie Giraud portfolio website

Shared language for this project. Keep it current: when a term or decision changes, update it here (grill-with-docs does this inline).

## The project
A portfolio site for **Emilie Giraud**, a communications & community professional moving from **video games** (PlayStation, Gameloft, Scopely, Bluetile) into **wildlife conservation communications** (Mission Beach Wildcare in Australia, Fundació CRAM in Barcelona). Built by her friend **Thomas**. Emilie approves all copy.

## Glossary
- **Hero**: the first section of the homepage, under the nav. Sprint 1 built it; Sprint 2 adds the tagline and the Purpose banner below it.
- **Two worlds**: the hero's concept. Left = **gaming world**, right = **wildlife world**. Emilie stands between them, pointing to both.
- **Gaming world / gaming side**: papercut illustration of a cosy community hub (stream desk, fan-art corkboard, sofa). Warm palette: cream, terracotta, sand, a little sage.
- **Wildlife world / wildlife side**: papercut illustration of Mission Beach, Queensland (rainforest, turquoise bay, wallabies, a sea turtle). Palette: greens, teal, cream.
- **Figure**: Emilie's cut-out photo, with a white cut-paper border. One copy per world, colour-matched to that world. Her face is never AI-generated or redrawn.
- **Tagline**: the torn cream paper tag "Hi, I’m Emilie!" above her head in the hero. New copy, waiting for Emilie's approval.
- **Sticker logo**: the bear sticker next to the "emilie." wordmark in the nav.
- **Connect tag**: the torn orange "Let’s connect" tag in the nav, right after the logo (v8). Always visible, also on phone. It opens the **connect sheet**.
- **Connect sheet**: the paper sheet under the bar with "Got something good in mind?", her contact sentence, LinkedIn and the email with a **copy icon** (a check + a small "Copied" confirm it).
- **Purpose banner**: the torn dark-green band under the hero holding the Purpose statement.
- **Key-term tags**: the small straight torn tags inside the Purpose statement (orange = skills from games, green = conservation causes).
- **Choice labels**: the torn-paper buttons **"Gaming?"** and **"Wildlife?"**, placed at her fingertips.
- **Chosen side**: the world the visitor is hovering (desktop) or tapped (phone).
- **Text sheet**: the torn-paper block that slides in on the side **opposite** the chosen world, holding Emilie's paragraph for that world.
- **Wash**: the cream overlay that fades the **non-chosen** world so the text sheet pops.
- **Neutral state**: 50/50 split, no text sheet, both worlds at full colour.
- **Papercut style**: layered cut-paper look shared by both worlds; the worlds differ by palette and subject, not by style.
- **Phone layout**: screens up to 700px wide. The labels sit side by side at the top of the hero and the paragraph appears **under** the hero instead of on a text sheet.
- **Neutral prompt**: the line shown under the hero on phones before anything is tapped ("Tap Gaming or Wildlife, or swipe the picture, to see that side of my story.", Sprint 6; Sprint 4 had "Tap Gaming or Wildlife above to see that side of my story.", and before that "Gaming or wildlife? Pick one above."). Not Emilie's words yet, flagged for her approval.
- **Menu button / menu sheet** (v8, Sprint 5): at ≤1060px a plain round outline button with three bars (→ X) opens the **menu sheet**, a kraft sheet with a torn bottom: the places in Dela, the work rows, then the language group. It replaces the plain menu panel.
- **Work panel**: on desktop, "Selected work ▾" in the bar opens a paper sheet headed "Selected work." (with the orange dot) holding the three **work highlights** (Sea turtle on the beach?, Back to the Sea, Community in games) as cards.
- **Partially sticky bar**: the nav hides while you scroll down and slides back as soon as you scroll up.
- **Language switcher / language group**: EN · FR · ES · CA, as on her current site. From v8 it's one rounded outline group at the right end of the bar (in the menu sheet on phones), with a forest **pill** under the current language. From Sprint 8 the four are links to the same page in each language (her addresses: `fr/`, `work/<page>/fr/`…); before that FR, ES and CA were greyed out.
- **Localized pages** (Sprint 8): the FR / ES / CA pages, generated from the English ones by `tools/localize.mjs` with `i18n/<lang>.json`. Never edited by hand.
- **Her translations / drafted translations**: in `i18n/<lang>.json`, "hers" are Emilie's own translations read from her live site; "drafted" are lines her site has no translation for (new or reworded English), to confirm with her.
- **Nav links**: only links to sections that exist, in page order. From Sprint 5: About · What I do · Experience · Wildlife · Selected work ▾ (the work panel; in Sprint 6 it still only opens the panel, it doesn't scroll to `#work`, Thomas). Purpose is left out (Thomas, 26 Nov). The **current section** is bold in the bar.
- **Experience section**: the section after the Purpose banner, i.e. the gaming side of her story. Sprint 3 built the picture, the number strips and the kraft sheet; Sprint 4 turns the kraft sheet into the **trail**.
- **Gaming tag**: the orange torn tag "Gaming" (no question mark) on the café picture; it's the Experience section's heading.
- **Café picture**: papercut gaming café (friends on orange sofas, arcade cabinets, coffee bar). It replaced a meetup scene that looked like a classroom.
- **Number strips**: the three orange torn strips (10+, 1M+, 400+) hanging over the café picture's bottom edge.
- **Kraft sheet**: the darker paper (#E8DCC3, with paper grain from Sprint 4) torn at the top and bottom that holds the trail.
- **Career path**: Sprint 3's row of companies (year, logo card, roles) joined by a dashed line. Sprint 4 replaces it with the trail; the stop markup is reused.
- **Trail**: Sprint 4's version of the kraft sheet. A dashed line starts at the title's full stop, runs through each company in time order and ends at the end dot. The bear walks it as you scroll.
- **Title dot**: the orange dot that is the full stop of a Dela title ("along the way.", "What I’m good at.", "Selected work."; green in "the wildlife."). On the Trail it's where the line starts.
- **End dot** (Sprint 4, removed in Sprint 5): the Trail no longer ends on a dot. After the last stop the line drops down the middle and slips under the Wildlife picture, and the bear disappears behind it (the **hand-off**).
- **Leg**: one row of the trail, a stop plus the work card she started building at that company. Legs zigzag (stop left, then right).
- **Stop / stop block**: a company on the trail: year, logo card, roles. On desktop it's a rounded kraft block the line passes through, ringed by a dashed ring that turns solid orange once visited.
- **Paw stamp**: the paw in a double orange ring that appears on a stop's logo card once the bear has passed it ("visited"), and lifts off when scrolling back.
- **Bear**: the bear sticker (same image as the sticker logo) that walks the trail. It stays on the reading line (56% of the viewport), goes over the cards and behind the stop blocks.
- **Work card**: one of the four experience cards (picture, category tab, title, text, "See Case Studies" button, company stamps). Named `experience__work` because `experience__card` is the stops' logo card.
- **Category tab**: the small square sage tag at the top of a work card ("Community & engagement" etc.).
- **Torn picture edges**: the café and Mission Beach pictures are torn out of the page at the top and bottom (no fades). The Wildlife picture's top edge is torn out of the kraft sheet above it.
- **How I can help section** (`#what-i-do`, content.md "Expertise"): head "How I can help" / "What I’m good at.", then three **help cards** (Communications, Community, Partnerships), each with an orange **word tag** (the Purpose banner's style), a title, the text and **skill tabs** (sage, one idea each).
- **Wildlife section** (`#wildlife`): the Mission Beach picture with the green **Wildlife tag**, the head "And then, I am passionate about / the wildlife.", the intro, then the kicker "Conservation and rehabilitation hands-on experience" heading two **wildlife cards** (Mission Beach Wildcare, CRAM): her own photo (Sprint 6; Sprint 5 used papercut illustrations), **place tab** (forest) + **activity tab** (sage), org name, subtitle, text with green highlights and **pills** (rounded, with a leaf-green dot). The CRAM photo carries the required **CRAM credit**, a small paper label "Photography © Fundació CRAM" on the photo.
- **Card stamps**: the double-ring orange company stamps at the bottom right of a work card. They shrink, then overlap, rather than wrap.
- **Role rail**: inside one company with several roles (Scopely), a short line with a dot per role, latest first; the latest dot is filled orange.
- **Selected work section** (`#work`, Sprint 6): opens with the **section tag** "Selected work" on the beach band's torn top edge (it replaced a "Selected work." Dela title), then the **Selected work bands**.
- **Section tag**: the big torn Dela tag that opens a section (Gaming, Wildlife, Selected work).
- **Torn tiles**: the game night picture grid (one key image + two below). Torn on every edge, hard brown shadow, captions as paper labels on the pictures. They replaced tilted polaroids.
- **Selected work bands**: the three full-width torn bands (beach, open sea, game night), one per project, each overlapping the one above by 18px: tabs, a Dela title, a line of text, a CTA to the case page, and pictures: a cluster of **prints** on the beach and the open sea (cream-bordered, hard shadow, small tilt; captions under some), the **torn tiles** on game night. No print ever covers another print's caption or a slide's text.
- **Place tab**: a forest-filled tab for the place (e.g. "Catalan coast"), with a leaf-green shadow. Used on the wildlife cards and the beach band.
- **Call tag**: the free-standing orange "Call 112" tag in the beach band (no print box around it), never over a slide's text.
- **Shore**: the page bottom on every page (`#ft-c`): the sand band with a torn top, the contact copy, three drifting torn-paper waves, and the **shore turtle**. It replaces any footer: no copyright, location or "Back to top" line. Written once in `site/partials/shore.html` and copied into every page by `tools/sync_partials.mjs` (Thomas, Sprint 6).
- **Shore turtle**: the scroll-linked paper loggerhead (a simple SVG for now, Thomas). Scrolling down walks it from the dune into the sea, under the waves; scrolling up walks it back. It always faces its direction of travel. Reduced motion: it jumps to its place, no easing or paddling, and the waves stand still.
- **Tracks**: the rung-shaped turtle tracks, behind the beach band's prints (hidden ≤860px) and behind the shore turtle (only along the part it has walked).
- **Swipe hint**: the "‹ Swipe ›" pill on the hero, touch devices only. It nudges sideways (not under reduced motion) and fades after the first swipe or tag tap. On phones up to 400px it sits just above the choice labels, which leave no room between them.
- **Seam drag**: dragging or swiping the hero sideways to move the seam. The seam follows the finger; on release it settles on Gaming (past 62%), Wildlife (under 38%) or the middle. Vertical swipes still scroll the page.
- **Case page** (Sprint 7): one of the three pages under `site/work/` (`sea-turtles/`, `back-to-the-sea/`, `communications-in-games/`, her live addresses). Each has the homepage nav (written once in `partials/nav-work.html`, with "Selected work" as the current section) and the shore.
- **Page header**: back link, page tag, H1, text, tag row, print picture. The same on every case page.
- **Tag row**: the rounded chips under a case page's text. Links to sections on the Sea turtle and games pages; skills (not links) on Back to the Sea.
- **Rollout trail**: the turtle-track trail on the Sea turtle page: her plan's Rollout on a sand band, a node per step, the shore turtle walking it on the reading line.
- **The desk / margin notes**: Back to the Sea's kraft sheet, holding the page sheets (the story as CRAM would publish it) with her concept brief beside them as sage notes.
- **Group bands**: the four torn bands of the games page, one per case-study group (her ids: international, communities, leadership, ai-operations).
- **Case details**: the torn button that opens a case on a paper sheet (a native details element); a URL hash naming a case opens it.
- **Hover orange** (`--og-hover`, #B84A22, Sprint 7): the hover of every orange button, so its light text stays at 4.5:1 or more (homepage too, Thomas).
- **content.md**: `../content.md`, every word of Emilie's copy. The single source of truth for text.

## Decisions (see docs/adr)
- ADR 0001: the hero is built from **layers** (backgrounds, figures, labels, text) in the page, not from pre-baked composite images.
- ADR 0002: **papercut** for both worlds, with different palettes; images must contain **no text**.
- ADR 0003: copy is used **verbatim** from content.md; anything new is flagged for Emilie.
- ADR 0004: **plain static site** (HTML/CSS/vanilla JS, self-hosted fonts, no build step).
- ADR 0005: the **FR / ES / CA pages** are generated from the English ones (`tools/localize.mjs`, `i18n/<lang>.json`), at her live addresses.

## Out of scope for now
Beyond the desk, CMS. (Selected work and the page bottom, the shore, came in Sprint 6; the case pages in Sprint 7; the FR / ES / CA pages in Sprint 8.) These come in later conversations.
