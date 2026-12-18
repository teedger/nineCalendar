# Newspaper redesign: build spec (approved 18 Dec 2026)

Telmuun approved `design/newspaper-sample.html` on 18 Dec 2026 ("It looks perfect let's build it overnight").
Build it as the real site in `public/`, replacing the 3D scroll page. Match the sample's look and behaviour; it is the source of truth.

## Must keep
- All nine on one page as a 3x3 grid (2 cols under 860px, 1 col under 520px), each with its looping ink animation and its small icon next to the number.
- Click a nine (or a block in the Today strip) to open its full article page: headline, deck, vertical Mongolian script, large animation, 3 columns with a drop cap, aside row, ulzii end mark. Prev/Next, arrow keys, Esc, `#nine-N` deep links.
- Newspaper type: UnifrakturMaguntia masthead, Playfair Display headlines, Old Standard TT body. **Self-host** them in `public/fonts/` (woff2, Latin subset, OFL) like the current fonts; no Google Fonts link in production. Keep self-hosted Noto Sans Mongolian.
- Mongolian script strings come from `public/nine-translation.json`, unchanged (vertical-lr). Don't change spelling.
- Ornaments, subtle, sharp-edged: alkhan khee border under the masthead and above the footer; ulzii knot beside "The nine nines", big blue knot centred above "Winter is for stories", knot end mark on articles; horn hooks in the Today box corners.
- "Winter is for stories" feature: ger drawn as in the sample (from his photo), sharp horse right, sheep left, smoke + moon. Quote: "The Mongolian word for winter is övöl. In it lives öv, legacy: winter is the season to become the legacy, to know your own culture." credited only "A local Mongolian saying" (NOT to Telmuun).
- Little horses/sheep: horse at end of the lead article, sheep at end of the stories text, sheep upside down (feet up) in the Today legend, horse upside down in the footer. Don't add more.
- Byline stays "By the Nine Calendar desk · Ulaanbaatar".
- Favicon: `design/favicon-knot.svg` replaces `public/favicon.svg`.
- Today logic: any date; `?date=YYYY-MM-DD` test param; countdown before 22 Dec; out-of-season (Mar 13 - Dec 21) shows countdown to next count.
- Light + dark ("night edition") via prefers-color-scheme; motion off under prefers-reduced-motion.
- Keep meta/OG tags (update description to the newspaper design), canonical URL, `claude:search` meta can be dropped.

## Remove
- WebGL particle scene, scroll story, 81-day dock, old fonts no longer used (TikTok Sans, Noto Sans Display, IBM Plex Mono, Literata) if nothing references them.

## Process
- Branch `builder/<item>` from main, draft PR to main. Do NOT merge: merging deploys to GitHub Pages; Telmuun merges.
- Update README "Design" section and add a LOG.md line.
- Check at 1280px and 390px wide, light and dark, and a date in the count (`?date=2027-01-12`) plus today.
- Remove the `design/` folder from the PR only if Telmuun says so; keep it for now.
