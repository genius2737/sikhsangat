# Reader audit: Guru Granth Sahib, Nitnem, Hukamnama

Audit of the three Gurbani readers, 22 Dec 2026 (branch feature/more2-reader). All three are the one `Reader` in
`src/Reader.tsx`:

| Screen | File | Reader id | Text from |
| --- | --- | --- | --- |
| Guru Granth Sahib by Ang | app/sggs.tsx | `ang:<n>` | BaniDB `/angs/<n>/G`, last 20 Angs kept offline (src/sggsState.ts) |
| Nitnem bani | app/bani/[id].tsx (also the Amritvela routine) | `bani:<id>` | BaniDB `/banis/<id>?length=s` |
| Hukamnama | app/hukamnama.tsx | `hukam:<date>` | src/dailyhukamnama/current.ts (BaniDB `/hukamnamas/today`) |

Every claim below was checked by reading the code, running it, or asking the live BaniDB API from Node. No Gurbani
was typed by hand. The checks against the live API can be run again:

    node scripts/check-reader-banidb.mjs   # Ang limits, larivaar, Ang of each line, Gurmukhi font coverage
    node scripts/check-banidb.js           # endpoint shapes, Nitnem and Ardas bani ids and names

## Results against the live BaniDB API (22 Dec 2026)

| Check | Result |
| --- | --- |
| Ang 0 | 404. The app never asks: `fetchAngVerses` refuses anything outside 1 to 1430. |
| Ang 1 | navigation previous null, next 2. Previous is disabled on Ang 1. |
| Ang 1430 | navigation previous 1429, next null. Next is disabled on Ang 1430; no prefetch of 1431. |
| Ang 1431 | **200, and the text of Ang 1430** (not an error). The app's own range check is what stops a wrong Ang. |
| Larivaar | On 887 lines across 22 Angs (1, 2, 8, 13, 62, 100, 262, 305, 463, 645, 700, 917, 1000, 1136, 1226, 1353, 1363, 1377, 1410, 1426, 1429, 1430), the reader's Larivaar (the line with its spaces taken out) equals BaniDB's own `larivaar.unicode` every time. |
| Ang of each line | Every line came back with `pageNo` equal to the Ang asked for. |
| Longest line | 80 characters, 18 words (Ang 1353); 66 characters joined in Larivaar. |
| Gurmukhi font | Tiro Gurmukhi (assets/fonts) has a glyph for all 76 distinct Gurmukhi characters BaniDB sent for those Angs (Gurbani and Punjabi meaning), the eight Nitnem banis and today's Hukamnama, ੴ and the pairin forms included. No no-break or zero-width characters come from BaniDB. |
| Nitnem ids | Banis 2, 4, 6, 9, 10, 21, 23 and Ardas 24: ids, BaniDB tokens and Gurmukhi names all match `src/data/nitnem.ts`. |
| Hukamnama today | 22 Dec 2026: three shabads (ids 2434, 2435, 2436), all Ang 645; the app shows all three, Ang 645 in the header. |

## What was audited

- **Ang navigation limits.** `parseAng` (src/sggs/ang.ts) takes 1 to 1430, Gurmukhi and Hindi digits too, and says
  why it refuses anything else; the box holds at most 4 digits. `/sggs?ang=1431`, `?ang=0` or `?ang=abc` open the index,
  not an Ang. The slider clamps to 1 to 1430. Previous and Next are disabled at the ends. Correct, no change.
- **Larivaar.** Same as BaniDB's larivaar text (above). Copy in Larivaar copies the joined line. A lit word (word sync)
  still lines up, because the words are split before joining. Correct, no change.
- **Font size.** A− and A+ step by 2 between 16 and 48 and are disabled at the ends; a saved size from older data is
  clamped (`cleanSettings`). The verse on screen stays on screen when the size or any script or meaning switch changes.
  Gurmukhi line height is 1.9 times the size (scripts/test-gurmukhi-line-height.mjs). Correct, no change.
- **Translation toggles.** One switch for each meaning BaniDB returned for the text (Punjabi, English, Hindi), Roman,
  and Devanagari only when BaniDB returned it. Hiding Gurmukhi is only allowed while another script is shown. Correct,
  no change.
- **Auto-scroll.** Three speeds (0.6, 1.2 and 2 px every 40 ms). It stops at the end, on a hand scroll, when audio plays
  or Follow along starts. On Android each step is rounded to whole pixels (`Math.round` in React Native's scroll command),
  so even Slow on a density-1 screen still moves. **Fixed: it never stopped when the whole text fitted on the screen.**
- **Resume position.** Kept per text as the verse at the top of the screen and how far into it, so it survives a text
  size change; a text read to the end opens at the top next time and counts as read today. A first-letter search result
  opens its Ang at that line. **Fixed: two gaps when the Guru Granth Sahib reader moves from one Ang to another.**
- **Saved items.** Save in the reader stores `ang:<n>`, `bani:<id>` or `hukam:<date>` in favourites; the Saved screen opens
  each back in its reader, and the Guru Granth Sahib index lists bookmarked Angs in order. A saved Hukamnama keeps its
  own lines, so it opens offline. Correct, no change.
- **Very long lines.** No line is cut: verse text has no `numberOfLines`. Spaces before a closing mark (॥, ॥੧॥) are
  no-break spaces, so a mark never starts a line on its own (src/reader/closing.ts, tested). On the web a long Larivaar
  line wraps (`word-wrap: break-word`). How Android and iOS break a 66-letter Larivaar run is for a phone:
  docs/NEEDS-HUMAN-reader.md.
- **Gurmukhi rendering.** Tiro Gurmukhi covers every character used (above). The text is shown exactly as BaniDB gives
  it; only the display spaces around closing marks change.

## Problems found and fixed

1. **The place in an Ang was lost on Next, Previous, the slider or a typed Ang.** The Guru Granth Sahib reader keeps one
   `Reader` and changes its id. A place was only saved on a scroll-end event or on leaving the screen. Auto-scroll sends
   no scroll-end event, and React Native Web sends none at all, so after reading part of Ang 4 and tapping Next, Ang 4
   opened at the top again. Now the reader saves the place in the text it is leaving before it loads the next one
   (`persist(key)` in the load effect's cleanup, using the old text's verses and layout, which are still on screen
   then). Web journey: "Reader place" in scripts/journeys-web.test.mjs.
2. **The next Ang opened part way down, at the offset left in the Ang before.** With no saved place (or one marked
   done) the reader did nothing and relied on the scroll view moving back up when the old Ang was taken away. In the
   web build it does not: with the old Reader, after scrolling Ang 4 to the middle and tapping Next, Ang 5 opened
   4328 px down (the journey below, run against the old src/Reader.tsx, 23 Dec 2026). Now `openAt`
   (src/reader/position.ts) always gives a target, the top for a new or finished text. Tests: scripts/test-reader.mjs,
   and the web journey "Reader place" (fails on the old Reader, passes now).
3. **Auto-scroll never stopped on a text that fits on the screen** (a short Hukamnama on a tablet, a short Ang at a small
   size): the button stayed on Stop scroll with nothing moving. Now `autoScrollStep` stops it once the text is laid out
   and fits. Tests: scripts/test-reader.mjs.
4. **Hukamnama: the saved place could be lost when the copy on the phone is from an older day.** The reader id is the
   Hukamnama's date, known only after loading, so with an older copy (offline) the id changes once and the text loads
   twice. The place was applied to the first load and could time out before the second load was laid out. Now a place
   is applied only to text loaded under the current id.
5. **scripts/check-banidb.js failed** since Ardas joined src/data/nitnem.ts (it wanted exactly 7 entries and found 8). It
   now checks the seven Nitnem banis and the one Ardas entry (id 24) separately; all checks pass.

scripts/test-reader.mjs runs in `cd backend && npm test` (backend/test.js runs every `scripts/test-*.mjs`), and on
its own with `node scripts/test-reader.mjs`. The web journey is in scripts/journeys-web.test.mjs and needs the web
build running (see that file).

## Not changed, on purpose

- Larivaar joins the closing marks too (॥੧॥ with no space before it), as BaniDB's larivaar text does. Whether readers
  expect a space before the marks is for a Gurbani teacher: docs/NEEDS-HUMAN-reader.md.
- BaniDB answers Ang 1431 with Ang 1430; the app's range check already covers it, so nothing else is needed.
