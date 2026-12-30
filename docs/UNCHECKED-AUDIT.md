# Audit of features never checked on screen (worker "unchecked", 22 Dec 2026)

Six features had never been looked at on a phone. Each was checked by reading the real code and with tests that run
in `cd backend && npm test`. What still needs a real phone or a person is in `docs/NEEDS-HUMAN-unchecked.md`.
Not touched: the first-letter shabad search code and the harmonium files (other workers own them).

| # | Feature | Result | Fixed | Test |
|---|---|---|---|---|
| 1 | Search chips change the results | Works | Chip rules moved into plain functions so they can be tested | `src/search/chips.test.mjs` |
| 2 | Onboarding reminder switch schedules and cancels | Works; one dead step | Blocked phones now say so at once | `src/onboarding/reminder.test.mjs` |
| 3 | Gurdwara search: nearest first, location refused | Works | No-location notes in one tested place | `src/gurdwaras/order.test.mjs` |
| 4 | Paath audio plays the right file, fails politely | Works | Nothing needed | `src/paath/audio.test.mjs` |
| 5 | Learn Gurmukhi sounds: no dead sound button | One server gap | Server no longer lists a recording whose file is gone; Record screen names a Hindi voice | `src/gurmukhi/missing.test.mjs`, `backend/gurmukhisound.test.js` |
| 6 | Dark theme: theme colours, 4.5:1 text | One light colour | Official player frame no longer white in dark mode | `src/themePairs.test.mjs` |

The search tests `src/search/logic.test.mjs`, `scopes.test.mjs` and `listFilter.test.mjs` existed and passed but were
not part of `npm test`. They are now.

## 1. Search chips

Read: `app/search.tsx`, `src/search/SectionResults.tsx`, `src/search/logic.ts`, `src/search/scopes.ts`, `src/search/hooks.ts`.

- **"Gurbani from" (source) chips.** A chip sets `source`. Three things use it: the local search
  (`searchIndex(..., { source })`), a second filter on what is shown (`fromSource`, so the list changes at once while
  BaniDB is still answering), and the BaniDB request itself (`baniDbPlan` puts `&source=` in the address; the hook asks
  again when the source changes). Tapping the chosen chip again goes back to All (`pickChip`).
- **Scope chips** (`feat_search_scopes`). The sections listed and the "no Gurbani source on a non-Gurbani section" rule
  were written inline in two files. They are now `sectionsFor` and `sourceAfterScope` in `src/search/scopes.ts`, used by
  both screens, so a test can drive them. Picking Kirtan with a source chosen clears the source. Without that the
  section could only show nothing.
- Test results on the real bundled bani list: "jaap" gives different rows with Guru Granth Sahib and Dasam Granth
  chosen, each only from its own source. "All" lists more, and keeps the app's screens. Every source's first five banis
  find themselves with their own chip.

## 2. Onboarding reminder switch

Read: `src/onboarding/ReminderStep.tsx`, `src/notifications.ts`, `src/calendar/remindStore.ts`.

- **Switch on** with permission already given: `applyReminders` schedules the Amrit Vela (`amrit-vela-reminder`) and
  Nitnem (`nitnem-reminder`) daily reminders at the chosen times and saves them as on, so Settings shows them on.
- **Not asked yet:** the reason and a Continue button show. The phone asks once, then both are scheduled.
- **Refused:** nothing is scheduled and nothing is saved as on. "You did not allow notifications..." is shown.
- **Switch off:** both are cancelled and saved off. A Hukamnama reminder set in Settings is kept and scheduled again.
- **Problem found and fixed:** on a phone where notifications were already blocked, the step showed the reason and a
  Continue button that could only end in "turned off". The web already said so at once. Now the phone does too
  (`stageOnSwitch` in `src/onboarding/logic.ts`). The decisions are plain functions now (`stageOnSwitch`,
  `stageAfterAsk`, `withTourReminders`). The test runs them with the faked `expo-notifications` from
  `scripts/test-mocks`, which records every schedule and cancel.

## 3. Gurdwara search order

Read: `app/gurdwaras.tsx`, `src/gurdwaras/logic.ts`, `src/gurdwaras/hooks.ts`.

- Places are sorted by distance before duplicates are merged (`tidy`). A duplicate drawing only adds missing details,
  and the list keeps that order. The screen does not sort again. The section search box (`filterRows`) keeps the order.
- A remembered server answer (10 minutes, same rounded area) is sorted again from where the person is now, with
  distances worked out again.
- **Location refused or not available:** every case opens the city box with its own note. The cases are: blocked before
  asking, refused at the prompt, location switched off, and no position. Notes are in `noLocationNote` in
  `src/gurdwaras/logic.ts`. A city search gives results nearest the city, with distances from the city, and says
  "within 15 km of Amritsar, ...".

## 4. Paath audio

Read: `app/paath/bani.tsx`, `src/paath/components.tsx`, `src/paath/hooks.ts`, `src/paath/logic.ts`,
`src/library/ReaderAudio.tsx`, `src/library/logic.ts`, `src/listen/PlayerProvider.tsx`, `backend/baniaudio.js`.

- **Right file.** Official links are filtered by BaniDB bani id (`itemsFor`). Library recordings come per bani id from
  `/api/library/banis` and `/api/library/bani/:id/tracks`. The player gets that track's own `audioUrl`, or the copy
  saved on the phone first (`toListenItem`). Without internet only that bani's saved copies are offered.
- Every row of the seed list (`src/data/seed/bani_audio.json`) names the same bani as its `baniId`, both in its title
  and in its SikhNet link. This was checked with the server's own title matcher. Rows waiting for permission are never
  offered. A Library row without a playable `https` file is left out, so it never shows as a dead button.
- **Fails politely.** A file that will not play turns the button into "Couldn't play. Tap to try again." with a refresh
  icon, and the tap starts the file again (`toggle` in `PlayerProvider`). No internet or a bad answer is said plainly
  with Try again. "Not added yet" shows only once both places have answered.
- Nothing needed fixing here.

## 5. Learn Gurmukhi sounds

Read: `src/gurmukhi/sound.ts`, `useSound.ts`, `SoundParts.tsx`, `Practice.tsx`, `LetterDetail.tsx`,
`app/learn/letters.tsx`, `app/learn/record.tsx`, `app/learn/step.tsx`, `src/learn/components.tsx`, `backend/gurmukhisound.js`.

- **On screen.** No dead button was found. The Hear it and Hear it slowly row shows "Sound not added yet" as plain words
  when there is no sound. A Painti Akhri box with no sound is shown but is not a button. The listening quiz starts only with
  at least four letters that can be heard. The Learn course's Hear it is hidden without a Punjabi voice. Record the
  letters shows Hear it now only with a sound.
- **Problem found and fixed (server).** The public list `GET /api/gurmukhi-sound` sent every approved recording, even
  one whose audio file was no longer in the folder (for example after `index.json` was restored without its files). The
  app would then show "Recording" and a Hear button that played nothing. Now only recordings whose file is there are
  listed, and the dashboard's missing-recordings CSV lists such an item as `file missing`.
- **Smaller fix.** Record the letters called a Hindi voice just "computer voice". It now says "Hindi computer voice",
  as the other screens do.
- **Missing recordings.** The app ships no Gurmukhi recordings. All 590 items (41 letters, 9 vowel signs,
  288 Painti Akhri boxes, 230 words, 22 Gurbani words and lines) depend on recordings uploaded in the dashboard or on a phone voice. The live server's
  data is not in this repository, so which items have an approved recording there cannot be read here. The dashboard's
  **missing.csv** export gives that list. On a phone with no Punjabi or Hindi voice, every item without a recording
  shows "Sound not added yet". On a phone with only a Hindi voice, these 101 items still have no sound until a recording
  is uploaded: Hindi says 74 of them another way (tonal letters), and Gurbani is only ever a person's recording. The test checks this list against the code:

<!-- missing-sounds:start -->
Letters (5): `l09` ਘ (ghagga), `l14` ਝ (jhajja), `l19` ਢ (ḍhaḍḍa), `l24` ਧ (dhadda), `l29` ਭ (bhabba).

Painti Akhri boxes (45):

- ਘ: `c09-1` ਘਾ, `c09-2` ਘਿ, `c09-3` ਘੀ, `c09-4` ਘੁ, `c09-5` ਘੂ, `c09-6` ਘੇ, `c09-7` ਘੈ, `c09-8` ਘੋ, `c09-9` ਘੌ
- ਝ: `c14-1` ਝਾ, `c14-2` ਝਿ, `c14-3` ਝੀ, `c14-4` ਝੁ, `c14-5` ਝੂ, `c14-6` ਝੇ, `c14-7` ਝੈ, `c14-8` ਝੋ, `c14-9` ਝੌ
- ਢ: `c19-1` ਢਾ, `c19-2` ਢਿ, `c19-3` ਢੀ, `c19-4` ਢੁ, `c19-5` ਢੂ, `c19-6` ਢੇ, `c19-7` ਢੈ, `c19-8` ਢੋ, `c19-9` ਢੌ
- ਧ: `c24-1` ਧਾ, `c24-2` ਧਿ, `c24-3` ਧੀ, `c24-4` ਧੁ, `c24-5` ਧੂ, `c24-6` ਧੇ, `c24-7` ਧੈ, `c24-8` ਧੋ, `c24-9` ਧੌ
- ਭ: `c29-1` ਭਾ, `c29-2` ਭਿ, `c29-3` ਭੀ, `c29-4` ਭੁ, `c29-5` ਭੂ, `c29-6` ਭੇ, `c29-7` ਭੈ, `c29-8` ਭੋ, `c29-9` ਭੌ

Words (24): `w_47e7d57d2c` ਘਰ, `w_9c7280e749` ਘੜੀ, `w_ede430c077` ਘਾਹ, `w_d65d4390f1` ਝੰਡਾ, `w_e057ba551d` ਝੀਲ, `w_e9050b3357` ਝੂਲਾ, `w_ae927de7d9` ਠੰਢ, `w_67dca95a4d` ਢੋਲ, `w_b8c245690c` ਢਿੱਡ, `w_6664e681c3` ਢੱਕਣ, `w_740a917631` ਦੁੱਧ, `w_9112e8a508` ਧੁੱਪ, `w_c3e9a9f398` ਧਰਤੀ, `w_443c2f7ce7` ਧਾਗਾ, `w_e13f438003` ਭਰਾ, `w_38e1c0b3cc` ਭੈਣ, `w_94bff45836` ਭਾਂਡਾ, `w_4577ee3b5c` ਘੋੜਾ, `w_51bafd7a3a` ਧੀ, `w_847ccfe780` ਮੱਝ, `w_6df8053244` ਕੱਲ੍ਹ, `w_d2c25e00a5` ਪੜ੍ਹਨਾ, `w_d69198cfe0` ਭੁੱਖ, `w_2023620119` ਅਧਿਆਪਕ.

Gurbani and the words the Gurbani step teaches (27), which no computer voice may ever read (`src/learn/sacred.ts`): `w_ea1446940c` ਸੰਗਤ, `w_538217787b` ਨਾਮ, `w_3a120dd180` ਸੇਵਾ, `w_fd9aa5f6c1` ਕੀਰਤਨ, `w_82d4a489e2` ਅਰਦਾਸ, `g_33f12483dc` ਵਾਹਿਗੁਰੂ, `g_8f292e2e54` ਗੁਰੂ, `g_a2b1ad21c3` ਸਤਿਗੁਰੂ, `g_ababfe3d6e` ਸਿੱਖ, `g_0c781c5ddd` ਬਾਣੀ, `g_631f67c36d` ਗੁਰਬਾਣੀ, `g_61e2d9c2dd` ਹੁਕਮ, `g_f52d5eab8b` ਅਕਾਲ, `g_ccd007eef5` ਸਤਿ, `g_8d9c8e4e16` ਖਾਲਸਾ, `g_b135e3ccd6` ੴ, `g_07b1d518fa` ਨਾਮੁ, `g_534357c6a3` ਕਰਤਾ, `g_15eb9a5a76` ਪੁਰਖੁ, `g_679aeac639` ਨਿਰਭਉ, `g_c5c467e060` ਨਿਰਵੈਰੁ, `g_4ab493de05` ਮੂਰਤਿ, `g_23d6bc2157` ਅਜੂਨੀ, `g_88e6dd4730` ਸੈਭੰ, `g_1f55422bbe` ਗੁਰ, `g_527e67fa5a` ਪ੍ਰਸਾਦਿ, `g_767e84ae8e` ੴ ਸਤਿ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ ਨਿਰਭਉ ਨਿਰਵੈਰੁ ਅਕਾਲ ਮੂਰਤਿ ਅਜੂਨੀ ਸੈਭੰ ਗੁਰ ਪ੍ਰਸਾਦਿ ॥.
<!-- missing-sounds:end -->

These are the ones to record first. A phone voice can stand in for none of them, except for the tonal ones on a phone with
a Punjabi voice.

## 6. Dark theme and contrast

Read: `src/theme.ts`, `src/ui.tsx`, `app/_layout.tsx`, and all 260 `.tsx` files in `app/` and `src/`, scanned by
`scripts/theme-pairs-scan.mjs`.

- **Theme colours only.** No screen writes a light colour of its own. The colour literals left are dark scrims behind
  sheets, black video frames, and faint white lines (alpha 0.2 or less) on the always-navy player panels. They are fine
  in both modes. The status bar, headers and the page behind every screen follow the theme.
- **Problem found and fixed:** the frame behind an official player (YouTube, SoundCloud and others) was `#fff` on the
  phone and the web. In dark mode a white box flashed while the player loaded. It is now the theme's card colour
  (`src/listen/OfficialEmbed.tsx`, `OfficialEmbed.web.tsx`).
- **Dark-ink text only on its own fill.** In dark mode `onPrimary` and `onAccent` are dark ink, which would be about
  1.1:1 on any dark surface. All 11 uses sit on their own gold or primary fill. The shared Button and Pill pick the
  matching pair themselves.
- **Contrast, computed** with the WCAG 2 formula (relative luminance, (L1 + 0.05) / (L2 + 0.05)), design accent #E3C06E.
  Every pair is at least 4.5:1. The lowest in dark mode is 6.16:1 (sub on sand). The lowest in any palette is 4.60:1
  (sub on sunk, polish light). `src/theme.test.mjs` also checks these with 217 accent colours an admin may pick.
  `src/themePairs.test.mjs` checks the 30 text and background pairs that screens set together. The lowest is 5.03:1.

| Text | on | Dark | Polish dark | Light |
|---|---|---|---|---|
| ink #EBE3D0 | bg #0F1520 | 14.31 | 14.91 | 12.07 |
| ink #EBE3D0 | card #18202D | 12.80 | 12.07 | 13.59 |
| ink #EBE3D0 | reader #0D121B | 14.68 | 14.91 | 13.25 |
| ink #EBE3D0 | sunk #0B1018 | 14.92 | 15.92 | 11.03 |
| ink #EBE3D0 | sand #332B19 | 10.95 | 11.24 | 11.62 |
| ink #EBE3D0 | mint #1B2A27 | 11.68 | 11.75 | 11.50 |
| sub #A3ADB9 | bg #0F1520 | 8.04 | 8.39 | 6.01 |
| sub #A3ADB9 | card #18202D | 7.20 | 6.79 | 6.76 |
| sub #A3ADB9 | reader #0D121B | 8.25 | 8.39 | 6.59 |
| sub #A3ADB9 | sunk #0B1018 | 8.38 | 8.96 | 5.49 |
| sub #A3ADB9 | sand #332B19 | 6.16 | 6.32 | 5.78 |
| sub #A3ADB9 | mint #1B2A27 | 6.56 | 6.61 | 5.72 |
| icon #D9B766 | bg #0F1520 | 9.50 | 9.03 | 5.81 |
| icon #D9B766 | card #18202D | 8.51 | 7.31 | 6.54 |
| icon #D9B766 | reader #0D121B | 9.75 | 9.03 | 6.38 |
| icon #D9B766 | sunk #0B1018 | 9.91 | 9.64 | 5.31 |
| icon #D9B766 | sand #332B19 | 7.28 | 6.81 | 5.59 |
| icon #D9B766 | mint #1B2A27 | 7.76 | 7.12 | 5.54 |
| danger #F0A093 | bg #0F1520 | 8.84 | 8.25 | 5.88 |
| danger #F0A093 | card #18202D | 7.91 | 6.68 | 6.62 |
| danger #F0A093 | reader #0D121B | 9.07 | 8.25 | 6.46 |
| danger #F0A093 | sunk #0B1018 | 9.22 | 8.81 | 5.38 |
| danger #F0A093 | sand #332B19 | 6.77 | 6.22 | 5.66 |
| onPrimary #141B26 | primary #E3C06E | 9.91 | 7.31 | 13.25 |
| onAccent #12303F | accent #E3C06E | 7.91 | 7.31 | 7.91 |
| onNavy #EBE3D0 | navy #1B2739 | 11.77 | 12.07 | 12.15 |
| onNavySub #B3BECA | navy #1B2739 | 7.98 | 6.79 | 8.15 |
| accent #E3C06E | navy #1B2739 | 8.62 | 7.31 | 7.91 |

(The hex values in the first two columns are the dark palette's. Other palettes use their own values.)

**What a code scan cannot see:** text whose background comes from a parent view several levels up, pictures, and the
inside of third-party players. Those need a look at the screen in dark mode (see `docs/NEEDS-HUMAN-unchecked.md`).
