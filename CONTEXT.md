# CONTEXT — Emilie Giraud portfolio website

Shared language for this project. Keep it current: when a term or decision changes, update it here (grill-with-docs does this inline).

## The project
A portfolio site for **Emilie Giraud**, a communications & community professional moving from **video games** (PlayStation, Gameloft, Scopely) into **wildlife conservation communications** (Mission Beach Wildcare in Australia, Fundació CRAM in Barcelona). Built by her friend **Thomas**. Emilie approves all copy.

## Glossary
- **Hero**: the first section of the homepage, under the nav. The only section in scope for the first build.
- **Two worlds**: the hero's concept. Left = **gaming world**, right = **wildlife world**. Emilie stands between them, pointing to both.
- **Gaming world / gaming side**: papercut illustration of a cosy community hub (stream desk, fan-art corkboard, sofa). Warm palette: cream, terracotta, sand, a little sage.
- **Wildlife world / wildlife side**: papercut illustration of Mission Beach, Queensland (rainforest, turquoise bay, wallabies, a sea turtle). Palette: greens, teal, cream.
- **Figure**: Emilie's cut-out photo, with a white cut-paper border. One copy per world, colour-matched to that world. Her face is never AI-generated or redrawn.
- **Choice labels**: the torn-paper buttons **"Gaming?"** and **"Wildlife?"**, placed at her fingertips.
- **Chosen side**: the world the visitor is hovering (desktop) or tapped (phone).
- **Text sheet**: the torn-paper block that slides in on the side **opposite** the chosen world, holding Emilie's paragraph for that world.
- **Wash**: the cream overlay that fades the **non-chosen** world so the text sheet pops.
- **Neutral state**: 50/50 split, no text sheet, both worlds at full colour.
- **Papercut style**: layered cut-paper look shared by both worlds; the worlds differ by palette and subject, not by style.
- **Phone layout**: screens up to 700px wide. The labels sit side by side at the top of the hero and the paragraph appears **under** the hero instead of on a text sheet.
- **Neutral prompt**: the line shown under the hero on phones before anything is tapped ("Gaming or wildlife? Pick one above."). Not Emilie's words yet, flagged for her approval.
- **Menu panel**: on narrow screens, the "Menu" button opens a plain stacked list of the nav links under the bar.
- **content.md**: `../content.md`, every word of Emilie's copy. The single source of truth for text.

## Decisions (see docs/adr)
- ADR 0001: the hero is built from **layers** (backgrounds, figures, labels, text) in the page, not from pre-baked composite images.
- ADR 0002: **papercut** for both worlds, with different palettes; images must contain **no text**.
- ADR 0003: copy is used **verbatim** from content.md; anything new is flagged for Emilie.
- ADR 0004: **plain static site** (HTML/CSS/vanilla JS, self-hosted fonts, no build step).

## Out of scope for now
Sections below the hero, the language switcher, hosting, CMS. These come in later conversations.
