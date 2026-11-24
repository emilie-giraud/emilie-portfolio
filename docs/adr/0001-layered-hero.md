# ADR 0001 — Build the hero from layers, not baked images

**Status:** accepted (24 Nov 2026)

## Context
Early tests baked Emilie into each background as one image. They lost resolution (stretched 1456 px Midjourney output plus heavy filtering), could not move independently, and made the split misalign when crops differed.

## Decision
The hero is composed live in the page from separate layers:
1. `bg-gaming` and `bg-wildlife` (full-bleed, `object-fit: cover`; wildlife anchored to the bottom),
2. `fig-gaming` and `fig-wildlife` (Emilie, identical position in both, each colour-matched to its world),
3. the wash, the choice labels and the text sheet.

The two worlds are stacked, and the wildlife layer is masked from a seam position `--x` (soft 14%-wide gradient mask). Moving `--x` grows one world.

## Consequences
- Every layer stays sharp at any size; parallax and the seam animation are cheap CSS.
- Assets are prepared once by `tools/prepare_assets.py` from the originals in `C:\Projects\Emilie_Revamp`.
- Changing a background means re-running the script (the figure's colour match depends on its scene).
