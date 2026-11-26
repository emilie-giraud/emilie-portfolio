# CHANGES v8: nav, "How I can help", Wildlife, and the Gaming hand-off (design track, 25–26 Nov 2026)

What changed from the v7 mock (built in Sprint 4) to the approved v8 mock, with the values and the reasons. It also lists what was tried and rejected, so the build doesn't bring it back. The exact values to build are in `SPRINT_5_SPEC.md`.

Mocks (Thomas only):
- **v8 options** (Help A/B/C, Wildlife A/B/C): https://claude.ai/artifact/T8S8yicqDZHn9QEWD4cpjb.
- **Nav proposals** (1 paper bar + work panel, 2 two worlds in the bar, 3 quiet bar + menu sheet): https://claude.ai/artifact/1GrMJbFkK95rmU25fQsc6d.
- **v8 (APPROVED):** https://claude.ai/artifact/FaNULP2ifuW4CeU5CLLRNY, version `1795650898-9f65`. Local copy in `reference/prototype-v8/`.

## 1. Page order
- hero → Purpose → **How I can help** → Gaming (Experience + Trail) → **Wildlife**. This is content.md's order: Expertise comes before the experience.
- "Beyond the desk", Selected work (as a section) and Contact are **not** in v8.

## 2. How I can help (content.md "Expertise")
- **Picked: A, three torn cards**, from three mocks.
  - Rejected: B, one kraft sheet with three columns; C, big tags in three rows.
- The head is the Trail's head pattern: orange kicker tag "How I can help" + Dela "What I’m good at." with the orange dot.
  - It's one size only (no small line). It stays on one line at every width.
- Each card has:
  - an orange word tag in the **Purpose banner's style** (the three skills the banner names, opened up here);
  - a Dela title, the text, a dashed rule, and the skills as sage tabs.
  - Shadows: orange / forest / orange.
- **Removed:** the "01 / 02 / 03" numbers (Thomas).
- **Skills split** into short single-idea tabs (Thomas: "no super long label"). New wording; see the spec.
- The cards share a **subgrid**, so the dashed rules line up across the three cards.
- **Spacing reduced** above and below the section (Thomas): it was 64–104 / 72–120px.

## 3. Wildlife (content.md "Wildlife")
- **Picked: B, the lighter echo of Gaming**, from three mocks.
  - Rejected: A, a full mirror of Gaming (sage sheet, own trail, stops "Australia/Barcelona"); C, a forest-green band with photo prints.
- **Picture + green "Wildlife" tag**, like Gaming's café picture + orange tag, but shorter. It reuses the hero's papercut Mission Beach picture.
- **Head:** "And then, I am passionate about" (small) / "the wildlife." (big, green dot).
  - Thomas reworded it; it replaces "And then there’s the wildlife." The comma was his call too.
  - The small line is long (18.9em in Dela), so it scales with the column to stay on one line.
- **The kicker "Conservation and rehabilitation hands-on experience" moved:** it now heads the two cards, below the intro (Thomas: "it's more of a title for that section"). Green torn tag + a dashed rule.
- **Two cards**, each with:
  - a papercut illustration on top;
  - two separate tabs, place (forest) + activity (sage). They replace one long "01 / Australia · …" kicker, and the "01 / 02" numbers are removed;
  - the org name in Dela, the italic subtitle, the text with green highlights, and pills.
- **Illustrations instead of photos:**
  - Midjourney run (`claude/wildlife-illustration-lineup.md` in the project): wallaby joey in a hanging pouch, turtle over seagrass.
  - The real photos and the CRAM photo credit are no longer used.
- **Bottom tags: rounded pills.** Thomas asked for pills here, despite the earlier "rounded pills look wrong next to paper" rule. They're paper pills with a forest outline and a small leaf-green dot.
- **Pill centring took several rounds.** Text and dot must sit on the pill's centre on Windows too (Thomas checks on Windows, which draws text about 0.5px lower than headless Chrome on Linux).
  - **Trap:** a `font:` shorthand in the pill's base rule reset the `line-height`, so the first tunings did nothing.
  - Final: inline-block pill, line-height 30px, dot `vertical-align: middle` moved −0.5px with a transform (`top` snaps to whole pixels).
- **Green highlights**, like the orange ones in the Gaming cards: 3 on Mission Beach, 2 on CRAM. Claude picked the words; flag them for Emilie.

## 4. Gaming → Wildlife hand-off (changes Sprint 4's ending)
- **The Trail no longer ends on a dot.** After the last stop, the line turns midway between the last card and the Wildlife picture, drops down the page centre and **slips under the picture**. The bear follows it and **disappears behind the picture** (Thomas).
  - First try: the turn ran flush under the last card; Thomas said "the line should be in the middle".
  - So the turn is at the midpoint between the last leg's bottom and the kraft sheet's bottom.
- **The end dot and the landing space are gone.** The Wildlife section now provides the scroll room. The gap between the last card and the picture went from about 300px to about 110px.

## 5. Picture edges (Gaming and Wildlife)
- **Torn edges, no fades**, at the top and bottom of both pictures (Thomas: "the cut … should not be a blend, let's use the paper ripping").
- **The top of the Wildlife picture is torn straight out of the Trail's kraft sheet** (kraft colour + grain).
  - First try: a cream (page-colour) tear under the flat kraft edge left a cream band. Thomas: "this transition is shit".
- **Teeth are spaced by width** (about 26px apart, 4–14px deep).
  - First try: a fixed 60 points made a sharp saw on phones.
- **Soft tear shadow:** rgba(74,30,13,.16), 2px.
  - First try: the Trail's tear shadow (3px, darker) looked like a grey outline on the sky.

## 6. Gaming strips on phones
- Thomas: "not looking great". The three stacked strips had a left-aligned number/label subgrid.
- **Now:** each strip centres its number + label as a group, larger. Under 520px the number sits above its label, so "Community members reached" never wraps.
- The picture's bottom tear sat under the strips (a stray line). It's now on the picture's own edge.

## 7. Hero
- Clicking **"Gaming?" / "Wildlife?"** now also scrolls to that section, after showing the side for a moment (Thomas).

## 8. Navigation
- **Proposal 1 (paper bar + work panel), adjusted by Thomas.**
  - Not picked: 2, Gaming/Wildlife tags as the main menus; 3, a quiet bar with everything in a menu sheet. Claude had recommended 2.
- Practices behind all three proposals:
  - few plain labels;
  - languages by their own name (no flags);
  - Connect always visible;
  - panels open on click and close on Esc or a click outside;
  - the bar hides on scroll down and comes back on scroll up;
  - the current section is highlighted.
  - Sources: NN/g on sticky headers and mega menus; Smartling and W3C on language selectors.
- **Thomas's changes to proposal 1:**
  - **"Let's connect" moves to the left**, right after "emilie.".
  - **Languages:** one rounded outline group with the active one filled forest (from his screenshot), instead of a globe + "EN ▾" dropdown.
  - **Phones:** a plain round outline button with three bars (from his screenshot), instead of a kraft "Menu" tag.
- **Links:** About · What I do · Experience · Wildlife · Selected work ▾. "Purpose" stays out.
- **Selected work ▾** opens a paper sheet with the three highlights as cards.
  - Head: "Selected work." in Dela with the orange dot, then a dashed rule. Picked from four heads.
    - Rejected: the orange tag alone; tag + "Three case studies" (Thomas: "pretty bad"); tag + "From the wild to the games"; "A few things I’m proud of.".
  - **"Communications & community in games" is shortened to "Community in games"** (Thomas).
  - The cards share subgrid rows, so pictures, kickers, titles and links line up (Thomas: "keep the alignments … more consistent").
- **Let's connect** opens a paper sheet:
  - Dela "Got something good in mind?", on one line;
  - Emilie's live contact sentence (with "!", Thomas's version);
  - LinkedIn;
  - the email with a **small copy icon**.
  - Thomas rejected the big "Copy" button ("massive"). Feedback is discreet: a check + a small "Copied" that fade back.
- **Motion** (Thomas: "animate things in, right now it's pretty rough"):
  - panels fade and slide down, and their contents follow one after another;
  - the language pill slides to the chosen language;
  - the three bars turn into an X.
- **Language group:**
  - Thomas: "too tall / the text is not really well aligned" → 30px buttons in a 36px group, letters optically centred;
  - the 44px tap area is kept with an invisible hit zone.
