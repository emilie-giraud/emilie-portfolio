# Hero spec (from the approved prototype)

The approved mock is `reference/prototype/index.html` (open it in a browser from that folder; the "Test menu" top-right switches variants, the defaults are the approved ones). Screenshots: `reference/screenshots/`. Live version: https://claude.ai/artifact/Rm1KjJncnH2zYMZ3ZauoaZ (Thomas only).

The prototype is a **reference, not code to copy**: it carries test-menu options, old styles (photo, flat) and designs A/B/C that are not part of the build. Rebuild only **design D, papercut, hub + wildlife**, cleanly.

## Layout
- Sticky nav, 64px: logo "emilie." (Instrument Serif 28px) left; links About · What I do · Experience · Purpose · Selected work · **Let's connect ↗** right. Below 860px: a "Menu" button.
- Hero height `clamp(460px, 68svh, 700px)`, full width, `overflow:hidden`. Page background #F6F2EA.
- Figure: centred, bottom-anchored, height 86% of the hero, `object-fit:contain`. Flush with the bottom edge (no gap).
- Bottom edge: an 11%-tall fade from transparent to the page colour so the hero melts into the page.

## Worlds and seam
- Seam `--x` (registered `@property`, percentage). Neutral 50%. Transition `.75s cubic-bezier(.2,.7,.2,1)`.
- Wildlife layer masked with `linear-gradient(90deg, transparent calc(var(--x) - 7%), #000 calc(var(--x) + 7%))`.
- Desktop: hovering the left half → gaming grows to **60%** (`--x: 60%`); right half → `--x: 40%`. Once chosen, it switches only when the pointer crosses the seam (±2%).
- Pointer over Emilie's body (middle 40% of the figure's width, below the figure's top) → neutral. Pointer leaves the hero → neutral.
- Phone (no hover): tapping a label makes that world full width (push `--x` to 108% / −8% so no sliver shows); tapping it again → neutral.

## Wash
- When a side is chosen, the **non-chosen** world gets a cream overlay (page colour) at 40% opacity, transition .5s. Never fade the images themselves (it causes ghosting between the two worlds).

## Choice labels ("Gaming?" / "Wildlife?")
- Torn-paper tags: Dela Gothic One, `clamp(26px, 2.7vw, 38px)`, padding 16px 30px 19px, min height 56px, torn edges via a random `clip-path` polygon (stable seed).
- Desktop: placed at her fingertips, overlapping them slightly (≈3.5% of the figure width), at 87% of the figure height. Gaming rotated −4°, wildlife +3°; hover rotates a bit more and scales 1.06.
- Gaming: bg #E58A5C, text #4A1E0D, hard shadow `drop-shadow(5px 4px 0 #4A1E0D)`; chosen: bg #C9552A, text #FFF6EA. **No green on the gaming side.**
- Wildlife: bg #9BC062, text #1E3A2F, shadow #1E3A2F; chosen: bg #1E3A2F, text #F7F1E3, shadow #9BC062.
- Real `<button>`s with `aria-pressed`. Phone: both at the top centre, side by side.

## Text sheet
- Appears inside the area the chosen world left uncovered (opposite side), vertically centred, width ≤ 460px, 20px from the edge. Slides in 60px from that edge with opacity (.35s / .45s), disappears in neutral.
- Sheet: #F7F1E3 paper, torn edges, rotated ∓1.2°, hard offset shadow in the chosen world's colour (gaming #E58A5C, wildlife #9BC062). Text Atkinson Hyperlegible 18px/1.55, colour #1E3A2F. Key words bold with a marker highlight in the same colour (`linear-gradient(transparent 58%, colour 58%)`). No title or kicker.
- Copy: see ADR 0003. Phone: same treatment, shown under the hero; neutral text "Gaming or wildlife? Pick one above." (needs Emilie's OK).

## Parallax (desktop only, off with `prefers-reduced-motion`)
- Pointer position normalised to −1…1, eased (lerp factor .08 per frame).
- Backgrounds: translate (−18px·x, −10px·y), scale 1.03. Figure + labels: translate (10px·x, (y+1)·3px) — never upward, so no gap opens under her. Text sheet: (−6px·x, −4px·y).

## Wildlife framing
`bg-wildlife` is pre-cropped (see tools/prepare_assets.py) and shown with `object-position: 50% 100%`, so the wallabies sit just above the "Wildlife?" label.

## Accessibility & quality bar
Labels are keyboard reachable and toggle like on phone; visible focus ring; text sheet `aria-live="polite"`; images have alt text (figure: "Emilie pointing to both sides"); no layout shift on load (reserve sizes); assets as WebP with sensible `sizes`; works from 360px to 1920px.
