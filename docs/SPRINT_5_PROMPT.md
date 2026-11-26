# Sprint 5 kickoff prompt for Claude Code

Paste this into Claude Code, started in `C:\Projects\Emilie_Revamp\website`:

```
Sprint 5. Start with `git status`. If there are uncommitted changes other than the Sprint 5 handoff files (docs/SPRINT_5_SPEC.md, docs/SPRINT_5_PROMPT.md, docs/CHANGES-v8.md, CONTEXT.md, reference/prototype-v8/, reference/screenshots/v8-*.png) and the new sources ../wildlife-wallaby-9ce4bb64.png and ../wildlife-turtle-882621d0.png, stop and tell me what they are.

Then read:
- docs/SPRINT_5_SPEC.md (scope + exact values);
- docs/CHANGES-v8.md (the why, including what was tried and rejected);
- the v8 mock in reference/prototype-v8/: the nav and its last <script>, <section id="help">, <section id="gaming"> and <section id="wildlife">. The mock was built from patches, so read computed styles, not the first matching rule;
- reference/screenshots/v8-*.png.

Scope:
- rebuild the nav as v8 shows: Let's connect next to the logo (opens the connect sheet), the Selected work panel, the rounded language group with the sliding pill, the round three-bar menu button and the kraft menu sheet at ≤1060px, panel motion, the bar hiding on scroll down, the current-section highlight;
- add the How I can help section (#what-i-do) and the Wildlife section (#wildlife);
- in the Experience section: torn picture edges instead of fades, the new phone number strips, and the Trail ending under the Wildlife picture (no end dot, no landing margin);
- in the hero: Gaming?/Wildlife? scroll to their section.

Follow docs/WORKFLOW.md: add a Sprint 5 plan and task list to docs/PLAN.md and wait for my OK before building. In the plan, ask me:
(1) whether FR/ES/CA stay disabled in the new language group;
(2) the addresses for the three Selected work links;
(3) your no-JS fallback for the connect button and the menu button.

Keep the build's conventions: static files, BEM names, section ids that match the nav (#about, #what-i-do, #experience, #wildlife, #contact), torn shapes as precomputed custom properties read from the mock's DOM, layout in CSS. JavaScript only in nav.js (panels, bar, current section, languages, copy), trail.js (new ending) and hero.js (scroll on click). The page must read fine without it.

Watch the trap noted in the spec: a `font:` shorthand resets `line-height` (it broke the pill centring in the mock). Thomas checks on Windows, so verify the pill centring numerically.

Verify with `node tools/shoot.mjs sprint-5/pass-1` plus the new checks in the spec, compare against the reference screenshots, then report, including the list of copy that needs Emilie's approval.
```
