# Sprint 7 kickoff prompt (paste into Claude Code)

We're starting Sprint 7 of Emilie's website: the three case-study pages.

**Task 0**
1. The handoff files are already in the repo, uncommitted: `docs/SPRINT_7_SPEC.md`, `docs/SPRINT_7_PROMPT.md` and `reference/prototype-interior/`. Commit them on their own: "Sprint 7: handoff".
2. Check that Sprint 6 and its follow-up are merged. If they aren't, stop and tell me.

**Then**
1. Read `docs/SPRINT_7_SPEC.md` (S7.0–S7.10), `CONTEXT.md` and the ADRs.
2. Open `reference/prototype-interior/` as the visual reference:
   - `index.html` = Sea turtle on the beach?;
   - `back-to-the-sea.html`;
   - `comms-in-games.html`.
   - The exact values are in `base.css` (under "Interior pages") and in each page's `<style>`.
   - The prototype's links are placeholders (`href="#"`). The real targets are in `data-href` and in S7.2.
3. Ask me the 3 questions at the end of the spec before you start. Don't guess the answers.
4. Make a plan, one step per S7.x, then build in small steps with one commit per step:
   - put the case-study copy into `../content.md` first, verbatim from the prototype;
   - fix the homepage turtle link (`work/sea-turtles/`);
   - add the `nav-work` partial;
   - add `case.css`;
   - build the three pages;
   - run the S7.8 checks after each step.
5. Check every link in the S7.2 table yourself, both ways: homepage → case pages (including the four `#…` group anchors) and case pages → homepage.

**Screen review before anything goes online**
6. Take the S7.9 shots with the real fonts and compare them side by side with the prototype.
   - Fix every difference you can.
   - List the ones you can't fix, and why.
   - Run the full test suite again.
7. **Only when the screen review is done and every check passes:** push to `main`. This publishes the site through GitHub Pages.
   - Then open the three live pages and the homepage's Selected work links to confirm they load.

**Rules**
- Don't change Emilie's words, except for the flagged items in S7.7. Mark each with `<!-- NEEDS EMILIE APPROVAL -->`.
- Keep her ids and URLs (S7.0, S7.2). All paths are relative.
- No picture may cover another picture's caption or a slide's text, at any width.
- Hover states must stay legible on their band colour (≥4.5:1).
- Reduced motion must stay calm.
- Don't build the version pill. Don't change the homepage beyond the S7.0 link fix, the `#selected-work` alias and anything I approve in the questions.

**When done:** give me a short summary:
- what changed;
- the test results;
- the shots;
- what you couldn't match;
- the live URLs.
