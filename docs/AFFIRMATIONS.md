# Positive affirmations (Subliminal Affirmation, Chardi Kala) (`feat_affirmations`)

People see it as **Positive affirmations** (More, Your things; the screen title, the dashboard and the microphone note use the same name). It was called "Positive Words" and then "Subliminal Affirmation" before; only the name people see changed. The switch (`feat_affirmations`), the route (`/affirmations`) and the saved data (`sangat-saathi:affirmations:v1`) are the same, so old links, settings and lists keep working.

Short, kind sentences shown one at a time, with optional sound. Our own design, wording and code: no other app's layout, text or audio is used.

**On by default since 26 December 2026** (owner: "if somebody opens our link they should be able to start it"). A server that saved its settings while the switch was off keeps it off until it is switched on in the dashboard (Positive affirmations, "What people get", or App settings). While it is off, the More card is hidden and the screens say "not switched on yet".

## What it does

- **Themes**: calm, confidence, gratitude, health, focus, sleep, courage. 100 original affirmations in plain English, Punjabi and Hindi (`src/affirmations/words.ts`), 12 to 15 per theme.
- **Player** (`app/affirmations/play.tsx`): one line at a time with a gentle fade (no fade with Reduce Motion on). Speed (slow, normal, quick; long lines get extra time), text size, five colour choices, dark mode, Punjabi under the English if wanted. The full list of words is always on screen below the player, with the current line highlighted, and again in **What's playing** (list, current line, mode, voice and its volume, background sound and its volume, sleep timer).
- **Sound, all optional and free**:
  - the phone's voice (`expo-speech`), reading the same words, with its own volume;
  - **my own voice**: record any line (`expo-audio` recorder). The file is moved into the app's private storage (`affirmations-voice/` in the document folder) and is never uploaded. Lines without a recording use the phone's voice;
  - **background sound**: a Library track (search) or a kirtan track from the dashboard, streamed from its own link on the app's player, looping. Nothing is downloaded or stored on the phone or the server.
- **Keeps playing** with the screen off or the app in the background while a sound is playing (the background player has lock-screen controls). Where we are is worked out from the time played, so late timers never put words and voice out of step. If only the phone's voice is used, some phones pause speech in the background (said plainly in the app).
- Loop or play once, in order or shuffled (a new order each round), sleep timer (10 to 60 minutes), keep the screen on, and an optional daily reminder through the existing local notifications (`setFeatureDaily` in `src/notifications.ts`; tapping it opens Subliminal Affirmation).
- **My lists**: write your own lines, edit, reorder, delete, rename lists, or copy a theme into a list. Kept on the phone (AsyncStorage `sangat-saathi:affirmations:v1`).
- **Send to TV** (in one of your lists, when the app has a server): sends a plain-text copy of the list to the separate TV app, under the code the TV shows. The copy is kept on the server for 30 days and never changes the phone list. See `docs/TV.md`.

## Modes and safety

All volumes are capped at 80% of the phone's own volume (`SAFE_MAX`). Nothing in the app makes tones: every sound is ordinary speech, a normal audio track, or the soft noise bed below.

- **Normal**: the volumes the person chooses.
- **Whisper**: the voice sits under the background sound (40% of it), but never below `WHISPER_MIN` (15%), so it is audible to anyone who listens for it.
- **Silent (Experimental)**: off by default, hidden until the person turns on "Show the Experimental Silent mode" and confirms a short note that includes a photosensitivity warning (a phone that unlocked Silent before this warning existed shows it once in the player, and nothing plays until it is accepted). Each line flashes softly on screen (fade in and out over 0.6 s, shown about 2.7 s, at most one new line every few seconds, and Next/Previous never start more than 3 lines a second) and **at the same moment** the same line is spoken very quietly (`SILENT_VOICE`, 6%), barely audible. The voice sits on a low background: the chosen track (capped at 50%) or, when there is none, a soft brown-noise bed made in code (`noiseBedWav` in `logic.ts`, played at `NOISE_BED`, 12%; original, not Gurbani, no recorded music). With "No voice" chosen, Silent mode still uses the phone's voice for its quiet layer. A Stop button is always on the player and silences everything at once. It is labelled plainly: "Experimental: the voice is very quiet, so you may barely hear it, and its effects are not scientifically proven." The app makes no claim that it works, and saved settings never switch it back on by themselves.
  - *Fixed*: Silent used to fall back to Normal whenever no background track was chosen (and none can be chosen today, see audit H1), so the words never flashed and the voice played at full volume; with "No voice" the flash came with no voice. Tests: "Silent mode without a background track..." and "...with No voice..." in `src/affirmations/logic.test.mjs`.

At first use the app shows a short note, which must be accepted before anything plays: this is for encouragement, not a replacement for professional help, and not to be used while driving. The words and screens make no medical, therapeutic or guaranteed claims (checked by the tests).

**Gurbani is never used as looping affirmation text.** The built-in lines are everyday encouragement. Lines written by the person that contain Gurbani verse marks (॥), ੴ or the Gurmantar are refused with a gentle note (Simran is the place for Naam), and are dropped from saved lists. A line without those marks is also refused when its words read like Gurbani, in Gurmukhi, Devanagari or English letters (`src/affirmations/gurbani.ts`; tested with the Gurbani lines saved in this project). It is a guard, not a judge: a few lines may pass it. A line saved before this rule stays in its list with the note under it, and is not shown or spoken.

## For a reviewer

- **Languages**: on a Punjabi or Hindi page every ready line is shown and spoken in that language. A line is read only by a voice of its own language (`speak.ts`); with none on the phone the page says so (`VoiceNote.tsx`) and shows it. A line the person wrote is never changed. A recording belongs to one language of a ready line. Every line can be changed in App words. Checks: `languages.test.mjs`, `npm run test:affirm-languages-web`.
- **Punjabi and Hindi**: every line is our own first version and is marked `paStatus` / `hiStatus: 'needs-review'`. Most are written to read the same for any speaker (no he/she verb endings). Please check wording and tone, then change the status to `'reviewed'`.
- Try on a real phone: background playback with the screen off (with a background sound, and with the phone's voice only), recording and playing back a line, the reminder, and the Silent mode volumes.

## Files

- `src/affirmations/logic.ts` pure logic (timing, mix, colours, saved state, lists); `words.ts` the 100 lines; `strings.ts` all text.
- `src/affirmations/storage.ts` phone storage and recordings; `player.ts` the player; `components.tsx` shared pieces, background-sound picker, recorder.
- `app/affirmations/` screens: `index`, `play`, `settings`, `lists`, `list`.
- Tests: `npm run test:affirmations` (`src/affirmations/logic.test.mjs`, also run by `npm test --prefix backend`).

## Positive affirmations on every screen (`feat_affirm_everywhere`, job 88)

Called **"background affirmations"** everywhere; the app makes no claim that they work on the mind. Off by default (`DEFAULT_CONFIG`, and not in `MVP_ON`). In-app only: a layer over other apps is the Android overlay jobs.

- **One layer**, `src/affirmations/BackgroundLayer.tsx`, mounted once in `app/_layout.tsx` above the screens (a Modal still draws over it). `pointerEvents="none"` (never takes a tap), hidden from screen readers.
- **Words**: only the owner's lines from the dashboard collection **Positive affirmations** (`affirm_lines`, 60 letters at most, a list name, Show in app?). Gurbani marks are refused by the dashboard and dropped again by the app. Never BaniDB text.
- **Safety limits** (`CAPS` in `src/affirmations/everywhere.ts`, not adjustable): at most 2 lines a second and at least 500 ms apart (in practice one line every 4 s or slower, one at a time), opacity 0.22 or less (drawn at 0.18), fades 180 ms or more (drawn 1.2 s), one short faint line (never the whole screen), no red, native-driver fades. Reduced motion: one steady faint line, no fade, changed slowly.
- **Where it shows (H17):** only on the pages named in `OPEN_PAGES` in `src/affirmations/pages.ts`, never on a page that shows Gurbani, never while audio plays or while a text box is focused. No switch changes that (the old "Also over reading" switch is removed, M46). `src/affirmations/pages.test.mjs` walks every file in `app/` and fails for a new page that is on neither list: add it there.
- **Settings** (More > Settings > Positive affirmations, `app/affirmations/background.tsx`): on/off (first time needs the photosensitivity notice, accepted), a visible **Pause affirmations** switch, speed, which list, screens to leave out. English, Punjabi, Hindi (`everywhereText.ts`). **Punjabi and Hindi lines are our own first version: native speaker to check.**
- Tests: `npm run test:affirm-everywhere` (caps, limiter, off by default, where it may show, cleaning, wording) and `npm run test:affirm-everywhere-web` (390 and 1280 px, taps pass through, opacity, reader screens).
- Undo: switch `feat_affirm_everywhere` off in the dashboard (nothing is drawn, the Settings row hides). To remove the code: delete `<Everywhere />` from `app/_layout.tsx`.

## Background voice and Run all day (`feat_bg_voice`, job 120)

- **What it is:** a calm voice reads the person's active lines quietly while the faint lines run (needs `feat_affirm_everywhere` too). Voice source: the person's own recordings (job 117) or the device voice, always labelled "Computer voice". Own speed and its own volume (default 25%, between 5% and 60%, never silent and never hidden). It stops when other sound plays (H16): kirtan, radio or a recording in the app, or on Android any other app. It stays stopped until the person presses Play (on the page or in the notification), so it never speaks in the gap between two shabads. For a phone call or a spoken direction it stops and then goes on. It asks for audio focus only when nothing else is playing, so it never stops or lowers another app. An iPhone and a browser do not tell an app what other apps play, and the Mixer section says so. It starts only when the person presses **Start** (memory only: after the app closes nothing runs). **Stop** ends the voice, the faint lines and the notification. No boot receiver, so "start when the phone starts" is not offered. Each line can be unticked in the Affirmations section.
- **Same line, same moment:** the voice and the faint line pick by time slot since Start (`lineForSlot` in `bgvoice.ts`), so both show/say the same line.
- **Lists (job 117):** with `feat_affirm_edit` on, "Which words" offers the dashboard list, the ready lists and the person's own lists. The faint words, the voice and both settings screens read the same lines (`useBackgroundLines`), and position, size and faintness are one saved setting each, shown on both screens.
- **Safety caps unchanged** (PR #84): a line at least 500 ms, fades at least 180 ms, at most 2 per second, opacity 0.22 or less, notice accepted once. The interval is 5 to 600 seconds; the screen shows "N per hour" and how long a line stays. **Not built, on purpose:** millisecond flashes, ultrasonic or hidden sound, any "test encoding", any claim about the mind (a test checks the wording).
- **Settings:** `app/affirmations/voice.tsx`, nine sections (Start, Affirmations, Position, Font and colour, Interval, Voice, Mixer, Help, Run all day): a side menu from 760 px wide, a list of sections on a phone. Status card "Active: N lines, every N seconds, voice on" with Stop.
- **Screen off (Android):** local Expo module `modules/sangat-bgvoice` (foreground service of type media playback, media-style notification with Pause/Play and Stop, audio focus, partial wake lock held only while playing, and a twice-a-second tick because React Native timers stop in the background) plus `plugins/withBgVoice.js`. Needs a development or release build, not Expo Go. **iPhone:** background audio needs the audio background mode in the native build; it cannot draw over other apps, so only the in-app version is offered. **Web:** keeps going while the page is open; on an installed web app the Media Session buttons show; never promised once the tab is closed.
- **Run all day (Android only, off by default):** battery warning, permission screen (how the phone limits battery use and where to change it, notifications, and show over other apps only in a build that includes the overlay of PR #92; each with why and Granted/Denied), optional schedule (for example 9 pm to 6 am), stop below a chosen battery level (10/15/20/30% or never). On the web and iPhone it only explains honestly why it is not available.
- **Not verified on a real phone:** screen-off playback, stopping for other sound (the Kotlin was changed for H16 and has not been compiled yet), the notification buttons, the wake lock, the permission screens and iPhone background audio. See `notes/120-background-voice-track.md`. **Punjabi and Hindi text is our own first version: native speaker to check** (`bgvoiceText.ts`).
- Tests: `npm run test:bg-voice` and `npm run test:bg-voice-web`. Undo: switch `feat_bg_voice` off; to remove the code delete `<BackgroundVoice />` from `app/_layout.tsx`, `modules/sangat-bgvoice`, `plugins/withBgVoice.js` and its entry in `app.json`.

## Changeable lists (`feat_affirm_edit`, job 117)

Off by default (`DEFAULT_CONFIG`, not in `MVP_ON`). With it off nothing below shows and ready lists stay read-only.

- **Ready lists** (Calm, Confidence, Sleep and the rest) can be changed: "Change this list" makes the person's own version (`r-<theme>`, `base` set, same line ids). Edit, delete, reorder, add, switch a line off (eye button) and see "Seen N times". **Back to the original** removes that version; the words in `words.ts` are never edited, so the dashboard and Preview keep the defaults. Recordings survive a reset.
- **Own lists**: name, language (English, Punjabi, Hindi), lines (several at once with semicolons or new lines), make a copy, rename, reorder, delete. Limits: 100 lines, 140 letters a line, 30 lists. Gurbani marks are refused as before.
- **Where it is kept**: on the phone (`affirmations:v1`). With an account and `feat_accounts` on, the lists (not recordings, not look or sound choices) go in the sync section `affirm_lists` (`backend/progress.js`): newest copy of a list wins, deleted lists are remembered (`gone`). Sent only while `feat_affirm_edit` is on.
- **Background layer** (job 88): Settings > Positive affirmations has "Which words": the dashboard list or any ready or own list (only lines switched on), a status card ("Active - showing N messages, every N seconds" with a Stop button), a lines-an-hour read-out, position, text size and "how faint". Every choice goes through the PR #84 limits (`CAPS`); the faintest to clearest values are 0.10 to 0.22 and cannot go higher. Font and colour choice and a background voice for the layer came with job 120 (below); both jobs share the same saved settings.
- Words: `src/affirmations/editText.ts` (English, Punjabi, Hindi). Punjabi and Hindi are our own first version and need a native speaker's check.
- Tests: `npm run test:affirm-edit`.
- Undo: switch `feat_affirm_edit` off. Saved changes stay on the phone and show again when it is switched back on.

## Affirmations layout (`feat_affirm_layout`)

Off by default (`DEFAULT_CONFIG`, not in `MVP_ON`). It changes only where things sit, using the shared design system (`raised` paper card, `IconChip`, `ListGroup`, `space`, `radius`); the pieces are in `src/affirmations/layout.tsx`.

- **Affirmations**: the themes on one paper card with a round icon seat by each and a thin line before See the words; My lists is one card that ends with a New list row (always there).
- **Sound and look**: each group (voice, background sound, mode, speed and order, colours and text, daily reminder) on its own card under its heading.
- **Player**: Speed, Text size (with the size shown) and More (Dark mode, What's playing, Sound and look) grouped under small labels on one quiet panel; the words on a second panel. The panels are a thin line in the player's own colours, with no shadow.
- **Unchanged either way**: the first-use note, the photosensitivity warning before Silent mode and its confirmation, the Silent label, the volume cap line, every greyed control's reason, Stop always pressable, and all PR #84 limits. These sit outside the layout choice.
- Tests: `node src/affirmations/layout.test.mjs` (also in `cd backend && npm test`).
- Undo: switch `feat_affirm_layout` off.

## Over other apps and after the app is closed (Android only, `feat_affirm_everywhere` and `feat_bg_voice`)

People see this as **Positive affirmations**. On the Android app the words can also show briefly over other apps, and the
background voice keeps going after the app is closed.

- **How it runs.** The same foreground service as the background voice (`modules/sangat-bgvoice`, `BgVoiceService.kt`) owns a
  small drawing layer (`OverlayLayer.kt`). The service shows a notification the whole time, with Pause/Play and a **Stop**
  button. Pressing Start on the Background voice screen starts it; Stop there or in the notification ends it. Nothing starts
  by itself, and there is no boot receiver.
- **Permission.** `SYSTEM_ALERT_WINDOW` ("Display over other apps"), added by `plugins/withOverlay.js`. The app explains it in
  plain words first (`src/affirmations/OverOtherApps.tsx`, words in `overlayText.ts`) and only then opens Android's own
  settings screen; "Not now" really switches the choice off. Without the permission the words still show inside the app.
- **After the app is closed.** The app hands the helper the next 600 lines (in the order the voice reads them) and the timing
  (`overlay.ts`); the helper counts the time itself. While the app is open it sends a fresh window of lines before the old one
  runs out, and speaks the voice itself. Once the app has been closed, the helper speaks the same lines with the phone's own
  text-to-speech (the "computer voice"; a voice recorded in your own voice is played only while the app is open). A reopened
  app picks the running session up again (`adoptSession`).
- **Safety limits, unchanged** (`src/affirmations/everywhere.ts` CAPS): one short faint line at a time, never more often
  than every 4 seconds (the helper allows 2 a second at the very most, and 500 ms apart), opacity 0.22 at most, fades of at
  least 180 ms, no saturated red, no flashing. The Kotlin helper checks the same numbers again (a test compares them). The
  window takes no tap and no keyboard focus, is hidden from screen readers, and is not drawn while the app is on screen (the
  app's own layer does it there) or, unless the person allowed it, while the app plays audio. The photosensitivity notice
  must have been accepted before anything starts. The app makes no claim about effects on the mind.
- **Web and iPhone** say plainly that this works only in the Android app, and offer nothing to press there.
- **Not verified on a real phone yet**: the drawing over other apps, the notification buttons, the text-to-speech after the
  app is closed, and what each phone maker's battery settings do. See the report in the pull request.

## Windows program (offline) and the website

- **On a computer, on the website** (`feat_affirm_small_window`, on): `/affirmations` on a window 760 px or wider begins with one **Start**
  (`src/affirmations/ComputerCard.tsx`). In Chrome and Edge the words come in a small window that stays over other programs (the browser's
  Document Picture-in-Picture, `deskStore.ts`); in Firefox and Safari they show in the page, and the page says so. It runs while the
  page is open, on any screen of the app; closing the page or the window ends it. The words are the list chosen on the card (a theme or your own).
  The limits are the ones above (`planFor`, `createLimiter`, `CAPS`): a line every 4 seconds at most, opacity 0.22 at most, slow fades, no
  fade with reduced motion. Both notes (first use, moving words) are accepted once, on one card. The words rest while the app is in front on a
  page with Gurbani, and while the app plays anything (`DeskGuard.tsx`). Tests: `node src/affirmations/desk.test.mjs`.
- **Windows program** (`feat_affirm_windows`, on): the same card offers **Download for Windows** with three steps in English, Punjabi and Hindi
  (`desktop/affirmations/how-to-start.json`). The server makes the .zip itself (`backend/affirmwindows.js`, `backend/zipstore.js`): `GET
  /api/affirmations/windows.zip`, the same bytes each time, Windows line ends, START-HERE.txt inside. A phone sees one line that it is for a computer.
  Without a server there is no download and nothing is offered. The dashboard page Positive affirmations has the switches and the same file.
  Tests: `node backend/affirmwindows.test.js`.
- **Windows**: `desktop/affirmations/` (Affirmations.ps1 with Silent.cs, Reader.cs and Start-Affirmations.cmd; see its README.md). Made simpler on
  30 Dec 2026 (owner): one big Start, what is on now, the moving bars of the voice, and five choices (words, language, voice, how often, how clear);
  the rest is under More choices. Every change is used at once. The voice: none, heard, Very soft, Whisper, Completely silent (Silent.cs, sample for
  sample the sound of `src/silent/shift.ts`). An icon for the desktop, and start with the computer. Needs nothing installed. Its lines come from this
  app's words (`node desktop/affirmations/make-lines.mjs`). `.github/workflows/affirm-windows.yml` runs its self test on a real Windows with
  PowerShell 5.1, presses every button and choice, and keeps pictures.

**Completely silent** (owner, 30 Dec 2026). How loud in the background voice has five steps: as set, Softly, Very soft, Whisper, Completely silent; the player of the lists has a mode of the same name (`still` in `logic.ts`). The line, in the phone's own voice or the person's recording, is made into the silent sound of `src/silent/shift.ts` on the phone (docs/RAKHYA.md, Completely silent) and moving bars show it. Only in the Android app: a browser and an iPhone do not hand over their speaking voice, so there the choice is not shown.
