# Worker report: accessibility pass

## What I found
The shared components in `src/ui.tsx` (Card, ArchTile, MenuRow, Button, Pill, ListItem, Switch, Progress, Loading, section headings) already carry roles, labels and state, and `src/a11y.ts` already holds the helpers. Contrast of every text and surface pair is already tested in `src/theme.test.mjs` (4.5:1 in all palettes). System font size is already honoured by `src/display/Text.tsx`. I found no touch target under 44px: every small width/height in `app/` and `src/` is a number, divider or icon, not a control.

## What I did
- Wrote `scripts/scan-a11y.cjs`: lists every `Pressable`, `TouchableOpacity`, `Image` and text box in `app/` and `src/` with no role or label.
- Result: all screens already pass except one photo, the family-tree `Avatar` (`src/familytree/components.tsx`). It now reads the person's name.
- Added a test in `src/a11y.test.mjs` that fails if a new unlabelled button, image or text box is added. `npm run test:a11y`: 19 passed.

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
