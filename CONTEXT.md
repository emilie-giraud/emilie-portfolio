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
- **Connect tag**: the torn orange "Let’s connect" tag in the nav. Always visible, also on phone.
- **Purpose banner**: the torn dark-green band under the hero holding the Purpose statement.
- **Key-term tags**: the small straight torn tags inside the Purpose statement (orange = skills from games, green = conservation causes).
- **Choice labels**: the torn-paper buttons **"Gaming?"** and **"Wildlife?"**, placed at her fingertips.
- **Chosen side**: the world the visitor is hovering (desktop) or tapped (phone).
- **Text sheet**: the torn-paper block that slides in on the side **opposite** the chosen world, holding Emilie's paragraph for that world.
- **Wash**: the cream overlay that fades the **non-chosen** world so the text sheet pops.
- **Neutral state**: 50/50 split, no text sheet, both worlds at full colour.
- **Papercut style**: layered cut-paper look shared by both worlds; the worlds differ by palette and subject, not by style.
- **Phone layout**: screens up to 700px wide. The labels sit side by side at the top of the hero and the paragraph appears **under** the hero instead of on a text sheet.
- **Neutral prompt**: the line shown under the hero on phones before anything is tapped ("Tap Gaming or Wildlife above to see that side of my story.", Sprint 4; it was "Gaming or wildlife? Pick one above."). Not Emilie's words yet, flagged for her approval.
- **Menu panel**: on narrow screens, the "Menu" button opens a plain stacked list of the nav links under the bar, with the language switcher below them.
- **Language switcher**: EN · FR · ES · CA after the connect tag, as on her current site (in the menu panel on phones). English only for now: FR, ES and CA are greyed out until every line is translated (Thomas, 26 Nov). Her current site already has her own translations for most of her copy.
- **Nav links**: only links to sections that exist, in page order (now: About, Experience). Her other links (What I do, Selected work) come back with their sections; Purpose is left out (Thomas, 26 Nov).
- **Experience section**: the section after the Purpose banner, i.e. the gaming side of her story. Sprint 3 built the picture, the number strips and the kraft sheet; Sprint 4 turns the kraft sheet into the **trail**.
- **Gaming tag**: the orange torn tag "Gaming" (no question mark) on the café picture; it's the Experience section's heading.
- **Café picture**: papercut gaming café (friends on orange sofas, arcade cabinets, coffee bar). It replaced a meetup scene that looked like a classroom.
- **Number strips**: the three orange torn strips (10+, 1M+, 400+) hanging over the café picture's bottom edge.
- **Kraft sheet**: the darker paper (#E8DCC3, with paper grain from Sprint 4) torn at the top and bottom that holds the trail.
- **Career path**: Sprint 3's row of companies (year, logo card, roles) joined by a dashed line. Sprint 4 replaces it with the trail; the stop markup is reused.
- **Trail**: Sprint 4's version of the kraft sheet. A dashed line starts at the title's full stop, runs through each company in time order and ends at the end dot. The bear walks it as you scroll.
- **Title dot / end dot**: the orange dot that is the full stop of "A few things I’ve built along the way." (where the trail starts), and its twin below the last leg (where the bear comes to rest).
- **Leg**: one row of the trail, a stop plus the work card she started building at that company. Legs zigzag (stop left, then right).
- **Stop / stop block**: a company on the trail: year, logo card, roles. On desktop it's a rounded kraft block the line passes through, ringed by a dashed ring that turns solid orange once visited.
- **Paw stamp**: the paw in a double orange ring that appears on a stop's logo card once the bear has passed it ("visited"), and lifts off when scrolling back.
- **Bear**: the bear sticker (same image as the sticker logo) that walks the trail. It stays on the reading line (56% of the viewport), goes over the cards and behind the stop blocks.
- **Work card**: one of the four experience cards (picture, category tab, title, text, "See Case Studies" button, company stamps). Named `experience__work` because `experience__card` is the stops' logo card.
- **Category tab**: the small square sage tag at the top of a work card ("Community & engagement" etc.).
- **Card stamps**: the double-ring orange company stamps at the bottom right of a work card. They shrink, then overlap, rather than wrap.
- **Role rail**: inside one company with several roles (Scopely), a short line with a dot per role, latest first; the latest dot is filled orange.
- **content.md**: `../content.md`, every word of Emilie's copy. The single source of truth for text.

## Decisions (see docs/adr)
- ADR 0001: the hero is built from **layers** (backgrounds, figures, labels, text) in the page, not from pre-baked composite images.
- ADR 0002: **papercut** for both worlds, with different palettes; images must contain **no text**.
- ADR 0003: copy is used **verbatim** from content.md; anything new is flagged for Emilie.
- ADR 0004: **plain static site** (HTML/CSS/vanilla JS, self-hosted fonts, no build step).

## Out of scope for now
The case-study pages, everything after the Experience section (wildlife), the language switcher, CMS. These come in later conversations.
