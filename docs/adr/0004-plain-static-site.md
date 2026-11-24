# ADR 0004 — Plain static HTML/CSS/JS, no framework, no build step

**Status:** accepted (24 Nov 2026)

## Context
WORKFLOW.md suggested Astro. Thomas is not technical, wants the simplest possible hosting, and the site will stay small (a richer version of Emilie's current one-page portfolio, plus a few case-study pages).

## Decision
- The site is hand-written static files: `index.html`, one CSS file, one small vanilla JS file for the hero. No framework, no bundler, no `npm install`, no build step.
- Fonts are self-hosted (WOFF2, Latin subset) in the site folder; no Google Fonts requests.
- Responsive image sizes are produced by `tools/prepare_assets.py`, not by a build tool.
- The deployable folder is `site/`; hosting = upload that folder to any static host.
- Hosting for now: **GitHub Pages**, deployed by a small GitHub Actions workflow that publishes `site/` on every push to `main`. Domain undecided (Emilie to choose later); all links and asset paths are **relative** so the site works both at `user.github.io/repo/` and on a custom domain.

## Consequences
- Opening `site/index.html` works; anyone can host it by drag-and-drop.
- If case studies later need shared header/footer markup, it is duplicated (a few pages) rather than templated. Revisit only if the page count grows well beyond ~5.
