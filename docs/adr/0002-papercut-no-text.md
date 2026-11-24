# ADR 0002 — Papercut for both worlds, different palettes, no text in images

**Status:** accepted (24 Nov 2026)

## Context
Thomas compared flat vector, risograph, pixel art, photoreal and papercut. Gaming images with purple/neon read as clichés; posters and notes with fake lettering read instantly as AI. Using one image as a Midjourney style reference for the other turned both worlds green; a "minimal" prompt lost all richness.

## Decision
- Both worlds are **layered papercut**, rich but tidy, with the scene framing the left and right edges and the centre fairly open for Emilie.
- Gaming = warm cream/terracotta; wildlife = greens/teal. Same style, different palettes. No `--sref`.
- **No text, letters or logos anywhere** in images; check zoomed in before accepting an image.
- Animals must read clearly but not be over-enlarged (AI artefacts on faces).
- Chosen images: `backgrounds/v3-paper-gamer-hub-HA3.png` (gaming), `backgrounds/v4-wallabies.png` flipped horizontally and cropped (wildlife).

## Consequences
New images are regenerated close to the original prompts (see docs/HANDOFF.md), not reinvented. Thomas picks before anything is upscaled.
