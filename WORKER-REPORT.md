# Worker report: accessibility pass

## What I found
The shared components in `src/ui.tsx` (Card, ArchTile, MenuRow, Button, Pill, ListItem, Switch, Progress, Loading, section headings) already carry roles, labels and state, and `src/a11y.ts` already holds the helpers. Contrast of every text and surface pair is already tested in `src/theme.test.mjs` (4.5:1 in all palettes). System font size is already honoured by `src/display/Text.tsx`. I found no touch target under 44px: every small width/height in `app/` and `src/` is a number, divider or icon, not a control.

## What I did
- Wrote `scripts/scan-a11y.cjs`: lists every `Pressable`, `TouchableOpacity`, `Image` and text box in `app/` and `src/` with no role or label.
- Result: all screens already pass except one photo, the family-tree `Avatar` (`src/familytree/components.tsx`). It now reads the person's name.
- Added a test in `src/a11y.test.mjs` that fails if a new unlabelled button, image or text box is added. `npm run test:a11y`: 19 passed.

## Second round (continued from the commit above)
- Checked again that buttons are not read only as "button". Of 249 `Pressable`/touchable elements in `app/` and `src/`, 223 carry a label; the rest all hold visible text (`T`, `Text`, ...), which TalkBack reads. The family-tree rows (`app/familytree/edit.tsx:132`, `person.tsx:67`, `tree.tsx:135`) read the name from their text.
- Added `scanIconOnly` to `scripts/scan-a11y.cjs` and a test in `src/a11y.test.mjs`: it fails if a button is added with no label and no text inside (an icon-only button). `npm run test:a11y`: 20 passed.
- Touch targets checked again: no `Pressable` has a size under 44 in its own style without `hitSlop`. Small circles (calendar day 34px, ScrollRow arrow 36x40, checkboxes 24-28px, switch thumb) are drawings inside a 48px pressable (`MIN_TOUCH`), not the target itself.
- System font size: only the harmonium key letters and the tutor's key word (`src/harmonium/Keyboard.tsx:176-178`, `src/harmonium/tutor.tsx:92-93`) switch off font scaling, because they sit inside fixed-width keys. I left them as they are; a phone test at the largest font should confirm the rest of the harmonium screen still scales.
- No code in screens changed in this round, so layout and behaviour are untouched.
- Checks: `npm run typecheck` passes, and `npm run test:a11y` passes (20). The full `cd backend && npm test` failed twice with `ECONNREFUSED` while other workers were loading this PC: once in `singpitch.test.js` (it waits only about 6 s for its server) and once in `test.js` (the second server, for the `TRUST_PROXY` check). Run alone, both pass, and so do all 84 tests after them, so it is a slow server start, not a broken test. I did not change those tests. Worth giving them a longer start-up wait in a later change.

## Left as it was, on purpose
- `feat_a11y_pass` is still **off by default**. It also switches the darker icon-text colour, hides decorative icons and adds Punjabi language tags, which changes behaviour. Turning it on is the owner's decision after the phone test below.
- No layout, behaviour, package or flag change.

## Needs a real TalkBack test on a phone (with `feat_a11y_pass` on)
1. Reading order on Home, Hukamnama, Nitnem reader, Simran, Sakhis, Settings: swipe right through each screen; the order should follow the visual order and nothing should be read twice.
2. Reader verse rows: a tappable row says "button", the Gurmukhi is read in a Punjabi voice (needs a Punjabi TTS voice installed; if TalkBack reads it as Hindi or silence, the voice is missing, not the app).
3. Icon-only buttons (play, back, share, save, reminders): each says a sensible name. Fallback names are made from icon names ("play circle"), so a teacher or native reader should confirm the wording, in Punjabi/Hindi too if the app speaks those.
4. Switches, chips and tabs say "selected", "checked" or "on/off" correctly.
5. Modals with a text box (keyboard): focus goes into the dialog and the in-app Gurmukhi keyboard keys are reachable and read sensibly.
6. Harmonium keys and the Voice Tutor: left out of the web aria checks on purpose; need a real hands-on TalkBack check.
7. Family tree: each person card reads name and photo label; check long names.
8. System font size at the largest setting and display size at largest: check nothing is cut off in the reader, Pill labels and tab bar.
9. Dark mode contrast by eye on a phone in daylight and at night.
10. Buttons that are read from their text (family-tree rows, list rows): check TalkBack reads one short sentence per row, not every line, and that the name comes first.
11. Harmonium at the largest font size: key letters stay fixed on purpose; check the labels around the keys still grow and nothing overlaps.
