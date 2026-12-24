# Hide developer notes (feat_hide_dev_notes)

A strict review found developer notes in the app. This switch hides them for release.

- **Switch:** `feat_hide_dev_notes`, **off by default** (src/content.tsx DEFAULT_CONFIG; backend/server.js CONFIG_FIELDS, not in MVP_ON). The owner turns it on in the dashboard, App settings, for release.
- **Dashboard:** App settings label (backend/server.js), help text and Notes for the owner (backend/admin.html), Feature check row (backend/adminpreview.js).
- **Code:** rules in `src/devnotes/logic.ts` (no imports), hook `useHideDevNotes()` in `src/devnotes/useHideDevNotes.ts`.
- **Tests:** `src/devnotes/logic.test.mjs` (run by `cd backend && npm test`). It checks each rule, scans every file that uses `DEBUG` to make sure the switch is checked too, and checks that every file below is listed here. `src/debug.test.mjs` still checks that every note stays behind `?debug=1`.

**Gating is not changed.** The switch removes developer wording only. A section waiting for the owner's review (`useSection` in src/review/components.tsx, server value `review`) stays hidden from the public exactly as before, and it still shows only on the preview build. The switch never decides which sections show.

## Two kinds of note

1. **Notes already behind `?debug=1`** (src/debug.ts). Switch off: shown with `?debug=1`, as before. Switch on: never shown, even with `?debug=1`.
2. **Codes everyone saw.** Switch off: shown as before. Switch on: shown as plain words, or not shown.

## Kind 1: hidden even with ?debug=1

| Note (exact wording or name) | Kept in | Shown in |
|---|---|---|
| Waiting-for-review banner: "Preview only: waiting for review" and its body (`REVIEW_TEXT`) | src/review/logic.ts | `ReviewNote` in src/review/components.tsx |
| "Timing not verified" (`NOT_VERIFIED_LABEL`) | src/library/karaokeLabel.ts | src/library/OpenKaraoke.tsx, src/library/KirtanLines.tsx |
| "Timing not verified: found by an automatic audio check..." (`NOT_VERIFIED_NOTE`) | src/library/karaokeLabel.ts | src/library/SyncedText.tsx |
| "Word timing for this recording is not verified, so no words are lit." (`NOT_VERIFIED`) | src/library/SyncedText.tsx | src/library/SyncedText.tsx (Sehaj Paath) |
| "Highlighting is not verified..." and the other timing tiers (`TIER_NOTE`) | src/library/wordsync.ts | src/library/SyncedText.tsx, src/library/KirtanLines.tsx, src/library/ReaderAudio.tsx |
| "Timing is line by line, not word by word..." (`TIMING_NOTE`) | src/library/KirtanLines.tsx | src/library/KirtanLines.tsx |
| Karaoke timing label under a track (`timingLabel`) | src/library/karaokeLabel.ts | `TrackRow` in src/library/components.tsx |
| "Not yet checked by a granthi" on every vyakhya item (`TEXT.notChecked`) | src/vyakhya/logic.ts | src/vyakhya/Panel.tsx |
| "(Permission reported by the app owner, 29 Nov 2026.)" (`SOUND_TEXT.reported`) | src/amritvela/logic.ts | app/amritvela.tsx |
| Sehaj Paath raw source folder "GurmatVeechar.com folder Gurbani_Ucharan/Bhai_Mehnga_Singh" (`SOURCE_FOLDER`) | src/sehajpaath/logic.ts | app/sehaj-paath.tsx, `SehajForAng` in src/sehajpaath/components.tsx |
| Sehaj Paath track timing, e.g. "timing: not aligned yet" (`track.timing`) | src/data/seed/sehaj_mehnga.json | `TrackRow` in src/sehajpaath/components.tsx |
| Native speaker: "Punjabi words: needs review by a Punjabi speaker." | src/harmonium/course.ts (`PA_REVIEW`) | src/harmonium/pages/glossary.tsx |
| Native speaker: "Punjabi: needs review", "Punjabi words: needs review." | src/harmonium/course.ts, src/harmonium/coach.ts (`CHEER_PA.review`) | `Gurmukhi`, `WordsBox` in src/harmonium/tutor.tsx; `Shabaash` in src/harmonium/coachUi.tsx |
| Native speaker: "Punjabi relation names are being checked by a Punjabi speaker. Some may change." (`S.reviewNote`) | src/familytree/strings.ts | app/familytree/tree.tsx, app/familytree/person.tsx |
| Native speaker: "The spelling and meaning are still to be checked by a Punjabi speaker." | src/names/NameDetail.tsx | src/names/NameDetail.tsx |
| "Folder to be confirmed" on bani folders and banis (`L.needsReview`) | src/sources/strings.ts | app/granths/banis.tsx |
| BaniDB source letter before the source name ("D · Dasam Granth") | - | app/granths/read.tsx, `SourceBadge` in src/sources/components.tsx |
| Build stamp "Built ..., commit ..." (`preview_build`) | server, preview only | src/PreviewStamp.tsx |

## Kind 2: shown to everyone until now, plain words with the switch on

| Was | With the switch on | Rule | Where |
|---|---|---|---|
| Search source chips with a bare BaniDB letter: "G", "D", "B", "S", "N", "R", "A" | The source's name ("Dasam Granth"), in the chosen language | `sourceChipLabel` | `SourceSearch` in src/sources/components.tsx |
| Source badge "?" when the source is not known | No badge | `unknownSource` | `SourceBadge` in src/sources/components.tsx |
| "BaniDB source D · Dasam Granth" under a source title | "Dasam Granth" | `sourceLine` | app/granths/source.tsx |
| "Line timing, grade A" (bare grade letter) on Kirtan karaoke rows | Not shown | `karaokeGrade` | app/kirtan-karaoke.tsx |
| Learn Harmonium chapter codes "H11" in titles, step lines, buttons and notes | "Chapter 11" | `chapterName` | src/harmonium/pages/index.tsx, src/harmonium/pages/lesson.tsx, src/harmonium/pages/play.tsx, src/harmonium/pages/step.tsx |
| Granths tiles: "BaniDB source D: pages 1 to 1428, and its banis", "BaniDB source B: ...", "BaniDB source S: ...", "BaniDB source R, and ..." (`dasamDetail`, `bhaiGurdasDetail`, `bhaiGurdasSinghDetail`, `rehitDetail`, kept in src/sources/strings.ts), and the same in Punjabi (ਸਰੋਤ D) and Hindi (स्रोत D) | "BaniDB source: pages 1 to 1428, and its banis": only the Latin letter is taken out, no word is written or changed | `dropSourceCode`, `dropSourceCodes`, applied in `useStrings` | src/sources/components.tsx, so app/granths/index.tsx and app/granths/source.tsx |
| Affirmations settings, under Show Punjabi: "Punjabi versions are being checked by a Punjabi speaker." (`S.punjabiNote`, src/affirmations/strings.ts) | Not shown | `hideDev ? undefined : ...` | app/affirmations/settings.tsx |
| Amritvela local recording with no title, shown as its file name "Asa_di_Vaar-01.mp3" (any folder path too) | "Asa di Vaar 01" | `plainFileTitle` | src/amritvela/LocalRecordings.tsx |

The lesson address (`/harmonium/lesson?code=H11`) still uses the code: it is not shown to anyone.

## Credits: the BaniDB logo note

The note "The BaniDB logo is waiting for BaniDB's reply and is not shown in the app" is not on the Credits page (app/credits.tsx) at all: it is only in the dashboard, Feature check, Notes for the owner (backend/admin.html). Both tests check this. The Credits page shows only the BaniDB credit line (`BANIDB_CREDIT`, src/credits/records.ts).

## Needs a human

docs/NEEDS-HUMAN-devnotes.md: a Punjabi and Hindi reader to check the source lines without the code letter, and a check on a real phone.

## Not changed (on purpose)

- The dashboard (backend/admin.html) keeps every note: it is for the owner.
- Text users need to stay safe or informed is kept, for example "Day to be confirmed with your Gurdwara" (calendar), the Ask Sangat Saathi warning, and the karaoke score grade (S to D) in app/sing, which is a game score, not a developer code.
- Sehaj Paath track names such as "SGGS Ang-0001-0013" are the recording's own name and are kept; the file name ending .mp3 is never shown.
