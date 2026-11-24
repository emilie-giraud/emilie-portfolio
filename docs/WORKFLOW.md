# Workflow — rebuilding the site cleanly with Claude Code

Two tracks run in parallel:
- **Design track (claude.ai, "Emilie's Website" project):** explores the next sections as mocks with Thomas.
- **Build track (Claude Code, this folder):** turns approved mocks into clean code. It never invents design; it implements what the reference shows and asks when the reference is ambiguous.

## Folder layout (C:\Projects\Emilie_Revamp\website)
```
CONTEXT.md            shared language + decisions index (kept current)
docs/HANDOFF.md       project state, assets, Thomas's preferences
docs/HERO_SPEC.md     the hero, measured from the approved mock
docs/WORKFLOW.md      this file
docs/KICKOFF_PROMPT.md the prompt to start Claude Code
docs/adr/             architecture decision records
docs/PLAN.md          written by Claude Code in step 2
reference/prototype/  approved mock (reference only, don't ship it)
reference/screenshots/
tools/prepare_assets.py
src/ ...              the real site (created by Claude Code)
```
Sources one level up (`..`): `content.md`, `emilie_transparent.png`, `backgrounds/`, `image_old/`, `references/`.

## Steps for each section
1. **Grill** — run `/grill-with-docs` against CONTEXT.md, the spec and the ADRs. Resolve every open question with Thomas (one at a time, with a recommended answer). Update CONTEXT.md / ADRs inline as decisions land.
2. **Plan** — write `docs/PLAN.md`: stack, file structure, components, assets, accessibility, test/verification steps, open risks, and a short task list. Stop and wait for Thomas's OK.
3. **Build** — small commits, one task at a time. Assets via `tools/prepare_assets.py`. Copy only from `../content.md`.
4. **Verify** — run the site locally; compare side by side with `reference/prototype` at 1440×900 and 390×844 for the neutral, gaming-chosen and wildlife-chosen states (matching `reference/screenshots/`). List any differences and why.
5. **Report** — what's done, how to run it, what differs from the mock, what needs Emilie's approval.

## Ground rules
- The approved mock wins over taste. Deviations are proposed, never silent.
- No invented copy; flag anything new with `<!-- NEEDS EMILIE APPROVAL -->`.
- No AI-looking defaults (no gradient washes, emoji icons, generic card grids).
- Git from the start; commit after each task; never commit secrets.
- Keep the build static and simple to host (GitHub Pages / Netlify).

## Open questions to settle in the grill (suggested answers)
- Stack: **Astro** (static, components, image optimisation, easy GitHub Pages) vs plain HTML/CSS/JS with Vite. Suggested: Astro.
- Hosting target and domain.
- Fonts: self-host (Instrument Serif, Inter, Dela Gothic One, Atkinson Hyperlegible) vs Google Fonts. Suggested: self-host.
- Language switcher (EN/FR/ES/CA): only English copy exists → EN only for now.
- Does the hero need a no-JS fallback? Suggested: yes, neutral state with both paragraphs readable.
