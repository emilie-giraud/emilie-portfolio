# Kickoff prompt for Claude Code

Open a terminal in `C:\Projects\Emilie_Revamp\website`, start `claude`, and paste the prompt below.

---

You're building the production version of my friend Emilie Giraud's portfolio website, starting with the homepage **hero only**. An approved mock and full documentation are already in this folder. Your job is to rebuild that hero cleanly, not to redesign it.

Read these first, in this order:
1. `CONTEXT.md` (shared language and decisions)
2. `docs/HANDOFF.md` (project state, assets, my preferences)
3. `docs/HERO_SPEC.md` (the hero, measured from the approved mock)
4. `docs/adr/*.md`
5. `docs/WORKFLOW.md` (how we work)
6. The approved mock `reference/prototype/index.html` and `reference/screenshots/`. It's a reference, not code to copy: rebuild only the approved defaults (design D, papercut, hub + wildlife), without the test menu or the other variants.
7. `../content.md` — every word of copy comes from here, verbatim.

Then work in this order and stop at each checkpoint:

**Step 1 — Grill.** Run `/grill-with-docs` on the hero plan against these docs. Ask me questions one at a time, each with your recommended answer, until we agree on stack, hosting, fonts, file structure, accessibility and anything the spec leaves ambiguous. Update CONTEXT.md and the ADRs as decisions land (add new ADRs where needed). If `/grill-with-docs` isn't available, do the same thing manually.

**Step 2 — Plan.** Write `docs/PLAN.md`: stack, folder structure, components, asset pipeline (`tools/prepare_assets.py`), behaviour (desktop hover, phone tap, keyboard, reduced motion, no-JS fallback), verification steps, and a numbered task list. **Stop and wait for my OK.**

**Step 3 — Build.** Initialise git. Implement the task list one task at a time, committing after each. Generate the hero assets with `python tools/prepare_assets.py` (sources are in `..`). Only the hero and the nav; no other sections.

**Step 4 — Verify.** Run the site locally and compare it with the mock at 1440×900 and 390×844 in the neutral, gaming-chosen and wildlife-chosen states (match `reference/screenshots/`). Check the figure sits flush on the bottom edge, the labels touch her fingertips, the opposite side fades (no ghosting), the text sheet appears opposite the chosen world, and parallax works and switches off with reduced motion. Fix what differs, or tell me why it should.

**Step 5 — Report.** Briefly: how to run it, what's done, any deviation from the mock, and anything needing Emilie's approval.

Rules: keep answers short and opinionated; don't invent copy (flag with `<!-- NEEDS EMILIE APPROVAL -->`); don't change approved design without asking; no generic AI-looking styling; never touch files outside this `website` folder except reading `../`.
