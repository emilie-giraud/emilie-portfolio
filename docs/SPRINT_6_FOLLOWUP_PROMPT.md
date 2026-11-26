# Sprint 6 follow-up prompt (paste into Claude Code)

There are two small design changes since the first Sprint 6 prompt. The rest of Sprint 6 is done, so don't redo it.

**Setup**
- The updated handoff files are already in the repo, uncommitted: `docs/SPRINT_6_SPEC.md`, `docs/CHANGES-v9.md`, `docs/SPRINT_6_FOLLOWUP_PROMPT.md` and `reference/prototype-v9/` (index.html + assets).
- Commit them first, on their own: "Sprint 6 follow-up: handoff update".
- The exact values are in the prototype's CSS, in the classes `.sw-tag` and `.tiles3`.

## 1. Game night band (#work, third band): polaroids → "torn tiles"
- **Grid:** 2 columns, gap 18px. At ≤860px: max-width 520px, centred, gap 14px.
- **Key image, full width, 16:9:** the creator programme (`stumble-creator-program`), caption "Creator programme · Scopely".
- **Below, side by side, 4:3 each:** Destiny (`destiny-launch`, caption "Destiny · PlayStation") and TMNT (`tmnt-pizza-party`, caption "Stumble Guys × TMNT").
- **Each tile:**
  - `object-fit: cover`;
  - all edges torn (the card shape `rough(7,24,8)`);
  - hard brown shadow `drop-shadow(5px 5px 0 #4A1E0D)`;
  - no rotation, no white border.
- **Captions:** paper labels on the picture, bottom-left, 10px in.
  - Background `rgba(247,241,227,.94)`, 700 12.5px/1.2 Atkinson, brown, padding 5px 9px 6px.
  - At ≤420px: 11.5px, 8px in.
- Remove the polaroid code: the positions, the aspect-ratio cluster and the mobile polaroid rules.
- Update the polaroid check: the tiles must not overlap each other.

## 2. Separation between Wildlife and Selected work
- **Remove** the standalone "Selected work." Dela title.
- **Add a section tag** to open the section, the same component as the "Gaming" and "Wildlife" tags:
  - text "Selected work" (it's the section's h2), Dela `clamp(26px,2.7vw,38px)`, padding 16px 30px 19px;
  - forest fill, paper text, leaf-green hard shadow (5px 4px), rotated −3°, torn `rough(5)` shape;
  - it sits on the beach band's torn top edge: absolute, left `max(4vw,16px)`, top −18px from the band's top, z-index 3.
- **Spacing:**
  - `#wildlife .body` bottom padding: `clamp(72px,7vw,104px)`.
  - Beach band top padding: `clamp(110px,10vw,150px)`, so the tag doesn't crowd the tabs.
- **Update check 2:** #work's h2 is the torn tag, and it overlaps the beach band's top edge.
- **Add to CONTEXT.md:**
  - "Section tag: the big torn Dela tag that opens a section (Gaming, Wildlife, Selected work)".
  - "Torn tiles: the game night picture grid (one key image + two below)".

## Then
1. Run the full test suite.
2. Retake the shots with the real fonts:
   - at 1440 and 390: the Wildlife → Selected work transition;
   - at 1440, 1000 and 390: the game night band.
3. Compare them with `reference/prototype-v9`.
4. Make one commit per change.
5. Give me a short summary.
