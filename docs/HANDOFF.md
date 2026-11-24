# Handoff — where the project stands (24 Nov 2026)

## What exists
- **Approved hero mock**: `reference/prototype/` (local copy) and https://claude.ai/artifact/Rm1KjJncnH2zYMZ3ZauoaZ. Navigation and interaction are approved. Spec extracted in `docs/HERO_SPEC.md`.
- **Copy**: `../content.md` (verbatim rule). Writing brief from an earlier round: `../briefs.md`.
- **Images** (`../backgrounds/`): chosen gaming `v3-paper-gamer-hub-HA3.png`, chosen wildlife `v4-wallabies.png` (flip + crop in the script). Everything else in that folder is an older exploration.
- **Emilie cut-out**: `../emilie_transparent.png` (clean, made by Thomas; use it, never an AI cut-out).
- **Asset pipeline**: `tools/prepare_assets.py` rebuilds the 4 hero assets exactly as in the mock.
- **Old images**: `../image_old/` (from the current live site, for later sections). `../references/` holds duality/split-screen references.

## What Thomas cares about
- Concise, opinionated answers with a clear recommendation.
- Don't stray from what's approved; small, checkable steps; show before polishing.
- No AI tells: no fake text in images, no generic "templated" look.
- Copy is Emilie's, word for word.

## Image-generation notes (for later)
Midjourney, signed in through the Claude desktop app's browser. Prompts that worked (keep close to them):
- Gaming: "a cosy community hub for players, a livestream desk with camera and microphone on one side, a corkboard of colourful fan art drawings on the other side, headsets, a couch where friends play co-op, house plants, warm palette of cream, terracotta, sage and soft teal, layered papercut diorama, cut paper craft with soft shadows between layers, tactile, warm morning sunlight, light airy backdrop, wide panoramic website hero background, clear empty space in the center for a portrait, scene elements framing the left and right edges --ar 16:9 --no text, letters, words, numbers, writing, logos, purple, neon"
- Wildlife: same tail, with "Australian tropical rainforest meeting the coast at Mission Beach Queensland, agile wallabies in the grass, a sea turtle in turquoise shallows, eucalyptus and fan palms, wildlife conservation mood" as the subject.
Upscale with "Upscale → Subtle" only after Thomas picks.

## Next
1. Claude Code builds a clean, production-quality hero in this folder (see docs/WORKFLOW.md and docs/KICKOFF_PROMPT.md).
2. The rest of the homepage continues in a separate claude.ai conversation, then gets folded into this codebase.
