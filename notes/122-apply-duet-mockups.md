# 122-apply-duet-mockups notes

Branch feature/122-apply-duet-mockups, stacked on job 121 (PR #224, feature/121-design-polish), PR into redesign/base.
Mock-ups read: 01-06, 04a-c, 07-14 (via the two overview sheets) and part4 brief, job1 notes. Not read one by one: 15-21 (now playing, radio, simran, sakhis, gurdwara finder, sign-in, welcome); they are outside this job's list.

## Screen -> our screen -> difference -> change (all behind feat_design_polish, default off)

| Mock-up | Our screen | Differs | Change |
|---|---|---|---|
| Palette and type (brief s4) | src/theme.ts, ui.tsx | Our theme is warm white/gold; brief is cream #F5EFE4, navy #12303F, marigold #F2B134, secondary #566878 (light) / #A9B8C2 (dark) | Polish palettes in theme.ts, picked by useTheme when polish is on; contrast tests added. Fonts (Fraunces, DM Sans, Noto Sans Gurmukhi) are NOT in the app and not installed: NOT DONE, needs font files and licences checked by owner |
| 01 Home, 13 dark | app/(tabs)/index.tsx, PolishHero | Navy hero, not a photo card; Continue card with progress; Explore tiles with marigold dash | Hero becomes navy (photo kept as a plain band, nothing on it); CC0 Khanda in the hero; Continue card shows progress; tiles get the dash. Dark uses the dark polish palette |
| 02 Nitnem list | app/(tabs)/nitnem.tsx | Tile grid and sky art; mock-up has navy hero with Start, tabs, row cards with number, Gurmukhi, English name, progress, Read | Polish: navy hero (read today count, button opens the first bani not yet read), same filter pills, row cards. Bani names and order unchanged (existing data) |
| 03 Reader with Sections pane | src/Reader.tsx | Sections are a pill row | Polish: a Sections button opens a side pane (sheet) listing sections, current one marked Reading; text size and translation stay in the existing Text panel |
| 04a ready | app/hukamnama.tsx, daily-hukamnama.tsx | Already has date, Ang, Listen, language chips | No change beyond palette |
| 04b loading | same, StateNote | Skeleton exists (121) but without a kind line | Page-shaped skeleton plus one kind line (existing strings only) |
| 04c not here yet | daily-hukamnama.tsx (NotYet) | Plain error note | Own sunrise drawing, existing notYet sentence, two actions: Read yesterday's, Remind me (uses the existing Hukamnama reminder) |
| 05 Calendar | app/calendar.tsx | Already has dots, reminders, month grid | Palette only; navy next-event hero not built (existing list kept). Real dates only |
| 06 Affirmations settings | app/affirmations/settings.tsx | Layout differs | Palette only. Overlay caps untouched |
| 07-11 Learn, Baby names, Gurus, Saved | existing screens | Layout differs | Palette only; no layout rebuild this job (listed as next) |
| 12 Settings with Credits row | app/settings.tsx | No Credits row | Credits row, only when feat_credits_page is on |
| Credits | app/credits.tsx (121) | Always on; pictures only | Behind feat_credits_page; adds BaniDB credit line (logo marked waiting), fonts actually bundled, audio sources with a written Yes (data file), Khanda source line; all from data files, empty sections hidden |

## Khanda
Khanda-CC0.svg exists: used (marigold on navy). Mock-up Khanda placeholder not used. Our earlier hand-drawn Khanda replaced.
Ik Onkar: our own text sign kept, header only.

## Draft strings
Any new Punjabi/Hindi string would be listed here: none added (new English UI strings only; Punjabi/Hindi not added).

## Done (this PR)
- Polish palettes (cream/navy/marigold, #566878 on cream, #A9B8C2 on navy) in theme.ts, used by useTheme only while feat_design_polish is on; contrast test added.
- Home hero is navy with the CC0 Khanda (marigold), Continue card with progress, tile dashes.
- Nitnem: navy hero + Start/Continue, numbered row cards (existing names/data).
- Reader: Sections side pane with current section marked (button + pane), reduced-motion aware.
- Hukamnama: page-shaped loading skeleton with one kind line; "not here yet" with own sunrise drawing, Read yesterday's, Remind me (uses existing Hukamnama reminder at the saved time).
- feat_credits_page (default off, in content.tsx, server settings list, admin.html, adminpreview): Credits page now from data files (BaniDB credit, fonts bundled, photos, Khanda line, audio with written Yes); links in More and Settings only when on.
- Khanda: CC0 file used; the mock-up Khanda not used.

## Tested
typecheck OK; test:theme, test:a11y (18), test:credits, test:daily-hukamnama, test:layout, test:settings, test:admin-preview, test:nitnem OK. Web build opened at 390 and 1280 for home, nitnem, reader, credits, settings, more, calendar, daily-hukamnama: no console errors. Shots: notes\122-apply-duet-mockups-shots (before / after / after-dark).

## Not done / not verified
- Fonts Fraunces, DM Sans, Noto Sans Gurmukhi: not in the app, not added (need files + owner OK). Credits lists the fonts actually bundled (Tiro, Mukta).
- Calendar navy hero, Affirmations/Learn/Baby names/Gurus/Saved layout rebuilds: palette only.
- after-dark shots look light: the headless run did not switch the app to dark. Dark checked by contrast test only, not by eye.
- Large text, real phone, Gurmukhi on old phones, Hukamnama not-here-yet and Sections pane by eye (need server / BaniDB): not verified.
- Reader paper page from 121 replaced by cream reader colour.
- DRAFT for native reader (new): Punjabi and Hindi for bringing, yesterday, remind, remindOn in src/dailyhukamnama/logic.ts.
- More tile still says "Subliminal Affirmation" (existing label): conflicts with the no-subliminal rule; owner to approve rename.
- SikhLive audio shown as written Yes per CONTENT_LICENSING.md; owner to confirm the reply is written. SGPC audio hidden (no written Yes on file).
- Waiting: BaniDB logo terms.
- Undo: leave feat_design_polish and feat_credits_page off, or revert the PR.
