# CHANGES v7: the Experience section's Trail (design track, 25 Nov 2026)

What changed from the v4 mock (built in Sprint 3) to the approved v7 mock, with the values and the reasons. It also lists what was tried and rejected, so the build doesn't bring it back. The exact values to build are in `SPRINT_4_SPEC.md`.

Mocks (Thomas only):
- **v6** (three layout proposals: A Gallery, B Shelf, C Trail): https://claude.ai/artifact/B2tV5gtukhzgZMZ8V1pyBC. Thomas picked **C "Trail"**.
- **v7, line beside the stops:** https://claude.ai/artifact/E46uP7diuGsWrXVnYiJGKR.
- **v7, line through the stops (APPROVED):** https://claude.ai/artifact/SaH7Z3iWEsPdsZvBT7rZsY. Local copy in `reference/prototype-v7/`.

## 1. The idea
- "A few things I’ve built **along the way**" is read literally as a path in time order: a dashed line starts at the title, visits each company, and ends below the last one.
- Each **leg** pairs the company (the stop) with the card she started building there.
- A bear sticker (the nav's sticker logo) walks the path as you scroll. It only ever moves forward in time and stamps each company as it passes.
- Thomas's bar: one coherent idea that follows from the content, and motion that means something.

## 2. Top of the section
- **Kept exactly as built in Sprint 3:** the café picture, the "Gaming" tag and the three orange strips (10+, 1M+, 400+).
- v6 had briefly added a fourth strip, "6 Multinationals and startups supported". **Rejected:** Thomas wants the live site's three.

## 3. Title block
- **Removed:** "A few places I’ve helped along the way." and its dashed rules. Thomas: no need for both "places" and "things".
- The title is content.md's H2, word for word, in two sizes: "A few things I’ve built" (36px) / "**along the way**" (up to 140px).
- **The full stop is an orange dot, and the line starts from it.**
- Chosen from three mocks (https://claude.ai/artifact/6XnptSqoseiGVypt16CYt4):
  - **B "Along the way." was picked**;
  - A, a trailhead signpost with "Where I’ve been / What I’ve built" boards, was not;
  - C, a map key, was not.
- **"along the way" must sit on one line:**
  - At 148px it wrapped on Thomas's screen.
  - The phrase is 8.06em wide in Dela, so it's sized at `min(140px, 12.2cqi)` of the title block.
  - That gives 137px at 1440 wide and 44px at 390.
- **Label "Where I’ve left my mark":** Thomas's wording, replacing "Where I’ve made a difference". New copy.

## 4. Legs and stops
- **Zigzag** on a 12-column grid, in time order: PS (left) / Gameloft (right) / Scopely (left) / Bluetile (right).
- The AI card was moved from a free leg with no company to **Bluetile** (Thomas's choice). That makes four clean legs, but it needs Emilie's confirmation.
- **Line beside or through the stops** (both mocked):
  - first build: the line ran 64px beside each logo card;
  - Thomas then asked to try it through the middle;
  - **Through won.** The stop becomes a rounded kraft block that hides the line and the bear, ringed by the same dashed line, which turns solid orange once the bear has passed.
- **Stop contents are centred** on the line. The Scopely roles keep their rail, left-aligned inside a centred box.
- **Logo cards:** 210px wide (was 200), 96px tall (was 88).

## 5. The paw stamp ("visited")
- A paw inside a double orange ring appears on a stop's logo card as the bear passes, and **lifts off again when you scroll back** (Thomas's request).
- **Position, set by Thomas from a screenshot:** inside the white logo card's top-right corner, 7px in, 44px, the same on all four cards.
- **Thomas: "don't change the logo".** So the paw slightly overlaps the end of the Bluetile wordmark, and that's fine.
- **Fixed:**
  - a drop shadow leaked onto the paw from the card's shadow, which is now on an inner wrapper;
  - an old rule pushed the left-hand paws outside the card.

## 6. Work cards
- **Picture:** portrait slice, 33% of the card (5:2 band on phone).
  - Thomas's ChatGPT rework of the four pictures (2×2 grid) replaced the café crops.
  - The AI picture is framed on the robot (`object-position` 4%).
  - **Rejected:** a 44% picture column, a top band between 861 and 1180px, and a 16:10 phone band. They showed more of the people, but Thomas didn't like the look.
- **Category label:**
  - an outlined pill was picked from three mocks (https://claude.ai/artifact/7NVCpki1cfgMJBpUMTGiih);
  - then Thomas found the rounded shape odd next to the paper shapes;
  - **final: a square sage tab** (#DCE6CF, hard 2px forest shadow, the kraft-tab shape).
- **Bold phrases:** 2–3 per card, styled exactly like the hero's highlights (bold plus an orange highlighter at 58%).
- **Button:** "See Case Studies ›". The chevron was nudged 2px left (gap 7px).
- **Company logos on cards: stamps.**
  - Mock pages: https://claude.ai/artifact/PKKjGVUw187Qf8qU2vKd6k and https://claude.ai/artifact/8rDNzdcsS3zuiZErqUPtvM.
  - Picked: the **double ring**, placed **bottom right**, opposite the button.
  - Rejected: visa box, seal, stamped over the corner, plain logos, ink row.
  - Thomas supplied a **new Scopely mark (folded S)** for the stamps; the stop keeps the wordmark.
  - Bluetile's stamp uses only its "b".
- **Stamps never wrap under the button** (Thomas: resize rather than deal with the wrap). They shrink from 64px to 34px, then overlap by up to 30%.
- **Paper grain** on the kraft sheet, the cards, the stop blocks and the tabs: kept.

## 7. The line and the bear
- **Layers:**
  - first: the bear behind everything;
  - then Thomas asked for it on top of the pictures;
  - final: **over the cards, behind the stop blocks**;
  - the line is never cut by a card.
- **Pacing:**
  - first build: the bear jumped across each sideways crossing in one scroll step, which looked buggy (Thomas);
  - fixed with **steady pacing between anchors** (title dot → each stop → end dot), at about 3px of path per 1px of scroll;
  - the bear meets the reading line at each stop and slows slightly there.
- **Edge:** at about 1024–1180px, the line ran too close to the window and cut the bear in half. That doesn't happen in the through-variant, since the line runs through the stop centres. Check 4 in the spec still guards it.
- **End:** a second orange dot below the last leg mirrors the title's full stop. The bear rests on it (on top), and there's extra scroll space so you can watch it land.

## 8. Phone (≤860px)
- The line runs down a rail on the left, beside the stops and cards. A small 40px bear follows it.
- v6 hid the bear on phone; Thomas wanted it back.

## 9. Hero
- Phone neutral prompt: "Gaming or wildlife? Pick one above." → **"Tap Gaming or Wildlife above to see that side of my story."**
- Picked from five proposals: it says what to do and what you get. New copy.
