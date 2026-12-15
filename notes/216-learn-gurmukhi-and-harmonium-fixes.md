# Job 216: Learn Gurmukhi and Harmonium fixes (Duet review, 15 Dec)

## What changed
- My progress lists finished rounds (levels, games, course checks, placement, letter practice). Kept on the phone only; cleared by "Start the scores again" and "Clear my progress".
- The question count and the final score count the same questions. Say-it cards read "Not marked". A skipped tracing leaves both counts.
- A beginner meets the easy letters first (ਸ ਮ ਕ ਨ ਲ ਰ ਬ ਪ ਗ ਜ ਹ): Level 1, the letter games' opening order, and letter practice before any finished round.
- The page goes back to the top after Next.
- "I said it" and "Maybe later" are now one "Carry on" button, with "The app does not listen, so this card is not marked."
- With feat_gurmukhi_sound on, Level 1 and the say-it card link to the pronunciation tutor on Alphabet and sounds.
- Level 1 and My progress say why the sound games use 33 of the 35 letters.
- Review notes are no longer shown on the Learn, course and Voice Tutor screens. The dashboard text of feat_games keeps them.
- Harmonium: a lesson step stays upright while it is being read (it asks to turn only after "Now you try"), upright keys keep to a shorter bottom area, and black keys say "komal" or "tivra".

No new feat_ switch: these are fixes to what the review reported. No new Punjabi or Hindi words. BaniDB text not touched. No audio added.

## Answer tile order: not changed
Measured over 2,000 rounds per level: the right answer lands in each tile about equally often (about 25% with four tiles), and the letter quiz shuffles too. "Usually first" was most likely chance in a short round. A test now checks the spread.

## Tested
- typecheck; learn, adapt, course, coach, barakhadi, harmonium (4 files), content, theme, voice, gurmukhisound, admin-preview, settings: pass. New tests in src/learn/logic.test.mjs and src/harmonium/landscape.test.mjs.
- npm test: two files fail on code this job did not touch: src/a11y.test.mjs (app radio.tsx) and src/keyboard/logic.test.mjs (src/display/Text.tsx).
- Web journeys: 19 pass, 7 fail. Six are the failures already recorded on the base (job 208). The seventh differed between two runs ("Sideways rows", only with SHOT_DIR set; then "Baby names"), on screens this job did not change.
- Browser pass at 390x844 and 1280x800, light and dark, plus 390x543: checks pass, no console errors.

## Not tested
- A real Android or iPhone (the upright-then-sideways switch on native is untested).
- With feat_gurmukhi_sound off in the browser (the tutor button is then hidden by code).

## Still needed from the owner
- Licensed recordings of the letter sounds. There are none, and the test phone has no Punjabi voice.
- A native speaker to check the course Punjabi, the Voice Tutor Hindi and Punjabi, and the mouth-position words.
- The Harmonium glossary and word boxes still show "Punjabi: needs review" (an existing tested rule, outside the Learn Gurmukhi item). Say if that should be hidden too.

## Undo
Revert the two "216:" code commits, or close the PR without merging. Nothing is stored on a server.
