# Sprint 4 kickoff prompt for Claude Code

Paste this into Claude Code, started in `C:\Projects\Emilie_Revamp\website`:

```
Sprint 4. Start with `git status`. If there are uncommitted changes other than the Sprint 4 handoff files (docs/SPRINT_4_SPEC.md, docs/SPRINT_4_PROMPT.md, docs/CHANGES-v7.md, CONTEXT.md, reference/prototype-v7/, reference/screenshots/trail-*.png, reference/screenshots/hero-390-neutral-prompt.png) and the new sources in ../stamps/, stop and tell me what they are.

Then read:
- docs/SPRINT_4_SPEC.md (scope + exact values);
- docs/CHANGES-v7.md (the why, including what was tried and rejected);
- the v7 mock in reference/prototype-v7/ (section `<section class="gm v7 thru" id="gaming">`, its CSS block and the trail script at the end of the page);
- reference/screenshots/trail-*.png.

Scope: rebuild the Experience section's kraft sheet into the Trail. That means the title block, the four legs (stop block + work card), the line, the rings, the bear, the paw stamps, the card stamps and the end dot, plus the new phone neutral prompt in the hero. Keep the picture, the Gaming tag and the number strips exactly as Sprint 3 built them. The approved variant is the line running THROUGH the stops; ignore the "beside" code paths.

Follow docs/WORKFLOW.md: add a Sprint 4 plan and task list to docs/PLAN.md and wait for my OK before building. In the plan, ask me what the "See Case Studies" links should point to until the case-study pages exist.

Keep the build's conventions: static files, BEM names, torn shapes as precomputed custom properties read from the mock's DOM, layout in CSS only. The only new JavaScript is site/js/trail.js for the line and the bear, and the page must read fine without it.

Verify with `node tools/shoot.mjs sprint-4/pass-1` plus the new checks in the spec, compare against the reference screenshots, then report, including the list of copy that needs Emilie's approval.
```
