# Handoff: Learn Gurmukhi (`feature/gurmukhi`)

## What changed

| File | What |
| --- | --- |
| `src/data/gurmukhi.ts` | Checked and rewritten. Typed `Letter` / `VowelSign` objects with name, Roman reading (with diacritics), sound in English letters, notes and example words. |
| `src/gurmukhiProgress.ts` | New. `useGurmukhiProgress()` saves learned letters, best score and rounds played under the AsyncStorage key `sangat-saathi:gurmukhi:v1`. Does not touch `src/store.tsx`. |
| `src/gurmukhi/font.ts` | New. `GURMUKHI_FONT` constant used for every Gurmukhi glyph. |
| `src/gurmukhi/quiz.ts` | New. Pure round generator: 10 letters, alternating "letter → name" and "name → letter", 4 options each. |
| `src/gurmukhi/LetterGrid.tsx` | New. 5-column grid of the 35 letters, check mark on learned ones. |
| `src/gurmukhi/LetterDetail.tsx` | New. Modal with large glyph, name, Roman reading, sound, notes, 3 example words, "Mark as learned", Previous / Next. |
| `src/gurmukhi/Practice.tsx` | New. 10-question quiz with feedback after each answer and a score screen (Play again / Back to letters). |
| `app/gurmukhi.tsx` | Rewritten. Progress card ("12 of 35 learned" + best score), Letters / Practice tabs, vowel signs list, note that audio may come later. |

No changes outside the files I'm allowed to edit. `feat_gurmukhi` is still `off`.

## Data check (task 1)

Order of the 35 letters was already correct. Fixes:

- **Names**: `oora`→`oorha`, `aira`→`airha`, `eeri`→`eerhi` (ੳ ਅ ੲ end in ṛ); `ngainga`→`nganga`; `njainja`→`njanja`; ਣ `nanna`→`naana` (it was the same as ਨ); ਵ `vavva`→`vava`.
- **Same-name letters**: ਡ/ਦ are both "dadda", ਢ/ਧ "dhadda", ਠ/ਥ "thattha". The plain name is kept for both letters in each pair. The `roman` field (ḍaḍḍā / daddā …) and the `sound` text ("tongue curled back" vs "tongue on the teeth") tell them apart. The quiz never shows two options with the same name, so every question has exactly one right answer.
- **Vowel signs**: the 9 signs and their names were correct. I added a sound description and an example word for each, plus a note about mukta (no sign = "a").

### Uncertain: please have a Punjabi speaker review

- Name spellings in English letters vary a lot (e.g. kakka/kakkā, tainka/tainkaa, rarha/raarha, dulavan/dulaavan). I chose the simple common forms.
- ਙ and ਞ have **no example words**. They are rare in modern Punjabi and I didn't want to show doubtful words. The detail view says so.
- Examples for ਣ and ੜ have the letter in the middle or at the end, because neither starts a word. The vowel-carrier examples (ੳ ਅ ੲ) use the carrier together with a vowel sign (ਉ, ਆ, ਇ, ਏ).
- Example spellings to double-check: ਖਿੜਕੀ, ਤਿੱਤਲੀ, ਟਾਹਣੀ, ਠੋਡੀ, ਕੱਪੜਾ, ਭਾਂਡਾ, ਮੀਂਹ, ਏਥੇ, ਵੇਲਾ, ਮੇਜ਼ (uses a nukta).
- The sounds of the tonal letters (ਘ ਝ ਢ ਧ ਭ) are simplified to "with a falling tone". Real pronunciation depends on where the letter falls in the word.
- Out of scope: letters with a dot underneath (ਸ਼ ਖ਼ ਗ਼ ਜ਼ ਫ਼ ਲ਼), bindi/tippi/addak, and subscript letters.

## To wire in after merge

1. **Font**: load Noto Sans Gurmukhi in `app/_layout.tsx` (e.g. `@expo-google-fonts/noto-sans-gurmukhi` + `useFonts`; needs a `package.json` change). Then set `GURMUKHI_FONT` in `src/gurmukhi/font.ts` to the family name (e.g. `'NotoSansGurmukhi_400Regular'`). Until then the system Gurmukhi font is used. If Session A already loads the font, just set the constant to its family name.
2. **Design system**: the screens use only `Screen, Card, H, P, Button, Pill, Row, useTheme` and the palette keys `ink, sub, card, line, bg, primary, accent`. If Session A renamed any of these, update the imports in `app/gurmukhi.tsx` and `src/gurmukhi/*`. Touch targets are at least 44px.
3. **Feature switch**: when ready, turn on `feat_gurmukhi` (`src/content.tsx` DEFAULT_CONFIG and/or `MVP_ON` in `backend/server.js`). I did not change it.
4. **Audio**: none yet. The UI says "Audio may come in a later update". Any future audio must be licensed (see CLAUDE.md).

## Testing

- `npm run typecheck` passes. `cd backend && npm test` passes (unchanged).
- I compiled `quiz.ts` and the data with tsc and ran them in Node: 5,000 simulated rounds of 10 questions. Checked: 35 unique letters in the correct order, 3 examples per letter (except ਙ ਞ), each example contains its letter, 10 different letters per round, 4 options with different names per question, exactly one correct option, and the score adds up correctly.
- **Not done**: running the app on a device or simulator. This branch has no web or test-renderer packages, so please tap through one round on a phone with the feature switch turned on locally.
