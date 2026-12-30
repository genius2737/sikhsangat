# Learn Harmonium (`feat_harmonium`)

A playable harmonium on the phone and ten lessons that take a beginner from the first note to simple tunes, and to using it as a practice instrument for singing and kirtan. Everything is original: the sounds, lessons, exercises, tunes, wording and look. **Off by default.** Switch it on in the dashboard (**App settings > Learn Harmonium**) only after the real-phone checks at the end.

## Where things are
| What | Where |
|---|---|
| Screens | `app/harmonium/index.tsx` (home), `lesson.tsx`, `play.tsx` (one exercise or tune), `instrument.tsx` (free play and recording), `practice.tsx`, `key.tsx` (notation key) |
| All rules (pure, tested) | `src/harmonium/logic.ts`, tests in `src/harmonium/logic.test.mjs` (`npm run test:harmonium`) |
| Keyboard (multi-touch) | `src/harmonium/Keyboard.tsx` |
| Sound engine | `src/harmonium/audio.ts` (expo-audio players on a phone, `notePlayer.web.ts` on Web Audio in a browser, whose own player leaves a gap at every turn of a loop), file list `src/harmonium/sounds.ts` (generated) |
| Drone, Sa selector, bellows, metronome, taal guide, notation | `src/harmonium/components.tsx` |
| Saved progress, recordings, content | `src/harmonium/hooks.ts` |
| Sounds | `assets/harmonium/*.wav`, made by `scripts/make-harmonium-sounds.js` |
| Lessons, exercises, tunes | `src/data/seed/harmonium_*.json`, edited in the dashboard as **Harmonium: lessons / exercises / melodies** |
| Dashboard checks | `backend/harmonium.js` (the same notation rules as the app) |

## The easy way in (27 December 2026)

- **Home** (`src/harmonium/pages/index.tsx`): one card with the next step, its keys drawn on it and one button; then the keys themselves; then the chapters as rows, only the one in hand open; the shabads as the goal; then, while `feat_harm_home` is on, the tip, the practice so far, more ways to practise and the reminder; and **More practice** for the tutor, the 30-day course, the exercises, the game, the drone, the words, the notation key and the settings, each with one line that says when it helps.
- **A step** (`step.tsx`): hear, see, try. One short line (`leadLine`: the step's own `lead`, otherwise its recap), the keys drawn, and Listen and **Now you try** in a bar just above the keyboard (`StepBar.tsx`). The explanation, the Punjabi and the new words wait behind Read more; on a step without keys they stand open, because there the words are the lesson. While trying, what to play, the notes and the coach come first; after four slips the app offers to play it again slowly (`offerSlow`). Then praise, and Next step. The step before and Quick reminder are under the words in all three. Sideways, the bar at the top names the step.
- **Practice pieces**: a piece played through offers the next one not played yet (`nextPiece`).
- The order of the steps, what opens what, the saved progress and every switch are as before. Rules: `src/harmonium/path.ts`; tests: `npm run test:harmonium-path`.

## The instrument
- **Keyboard**: 37 keys, three octaves (low, middle, high) and the top Sa. Scrolls sideways with the strip under the keys (drag or tap it) and the Low / Middle / High buttons. White keys are 64 px wide (black keys 45 px), larger for little learners and seniors. Every finger is followed, so chords and fast changes work, and sliding a finger moves to the next key. With VoiceOver or TalkBack on, each key becomes its own button ("komal Re, middle octave, sounds C sharp 4"); a double tap plays it.
- **Key names**: Sargam (komal underlined, tivra Ma with a mark above, a dot above for the high octave and below for the low one), Western (the pitch that actually sounds), or none. Middle Sa has a marigold band.
- **Sa selector (scale changer)**: Sa can sound at any of the 12 pitches from G to F sharp. Like a harmonium with a scale changer, the keys stay where they are and only the sound moves, so every lesson's fingering works for every voice.
- **Drone**: middle Sa and/or the Pa below it, with their own volume. It stops when you leave the harmonium screens or the app goes to the background.
- **Bellows**: drag along the bellows bar to set the volume. Pump mode (not offered to little learners or seniors): the air leaks slowly and dragging back and forth adds air, like a real harmonium.
- **Metronome and taal guide**: 30 to 200 beats a minute, timed from a fixed start so it does not drift. Clap guides for Dadra (6), Rupak (7), Keherva (8) and Teentaal (16): clap (tali), wave (khali) and tap, with the current beat lit.
- **Sideways**: the app stays upright, but the playing screens (free play, a piece, Practice what I missed) open in landscape straight away. A **lesson step with keys** never turns the phone or asks for it (14 Dec review): it follows how the phone is held. Upright, the lesson text fills the top and the keyboard sits below it in at most 40% of the height (some keys at a time; the strip, and on tall phones the Low / Middle / High buttons, move along the rest). Turned sideways, it uses the landscape layout. See [Landscape playing screens](#landscape-playing-screens).
- **Black keys** carry their own word above the name, **komal** (Re, Ga, Dha, Ni) or **tivra** (Ma), as well as the underline or the line above, so they never show only the same name as the white key beside them. Screen readers say "komal Re, middle octave, ...". On the drawn keyboard of a step, a black key too narrow for the word keeps its marks, and a line under the drawing names every lit black key in full ("Black keys here: komal Re, tivra Ma"). Tivra Ma is marked with a short line above (never a dot, which means the high octave); the drawn keyboard of a step marks a lit high-octave key with a dot above and a low-octave key with a dot below, like the playable keys, and reads it out as "high Sa" or "low komal Re".
- **Latency**: one looping player per pitch is created when a playing screen opens (about forty), so a key press only sets the volume and calls `play()`. No file is opened while playing. This still goes through expo-audio's normal players, so the delay depends on the phone; please measure it (see the checklist).

## Landscape playing screens
- **Lesson steps** (`app/harmonium/step.tsx`, `PlayingScreen follow`) are the exception: `useFollowPhone` holds the lock as `free` (`OrientationLock.DEFAULT`), so the screen follows the phone; on the web no overlay is shown. Opening free play from a step turns sideways as usual, and coming back follows the phone again. The upright keyboard area is worked out by `uprightLayout` in `landscape.ts` (tested in `landscape.test.mjs`): never more than 40% of the height.
- **Android and iOS**: the screen locks to landscape the moment it opens (`src/harmonium/orientation.ts`, using `expo-screen-orientation` 57.0.3, which was already a dependency and is part of Expo Go for SDK 57, so **no new store build is needed**). The lock goes back to the app's normal upright lock when the person leaves the screen (Back, the Android back button, a tab or another screen), when the app goes to the background (it locks sideways again on return), and when the screen fails (its error boundary unmounts it, which runs the same release). A failed lock call falls back to upright. Going from one playing screen straight to another stays sideways. `app.json` keeps `"orientation": "default"`; the root layout locks every other screen upright. On an iPad in Split View or Slide Over, iOS ignores app orientation locks; the screen then just lays out for whatever shape it gets.
- **Web (the shared link)**: browsers allow an orientation lock only in some cases (usually only in full screen on Android Chrome, never in iOS Safari). The screen tries quietly when it opens; if the phone is still upright, an overlay asks the person to turn it sideways, with **Full screen, sideways** where the browser supports it, **Play upright anyway** and **Back**. Leaving the screen unlocks and leaves any full screen it entered (`src/harmonium/orientation.web.ts`). On a wide window the landscape layout is used whatever the lock did.
- **Layout** (`src/harmonium/landscape.ts`, tests in `landscape.test.mjs`): a small bar along the top with Back, the title and **Settings**, which shows or hides the panel with the controls and the lesson (notation, modes, Sa, bellows, drone, recording). Hiding it gives the keys all the room. The key row runs across the whole width inside the safe-area insets (notch and home bar). Every key is at least 44 points wide: a white key is never narrower than 63 points (its black keys are then 44), or the learner's own larger size for little learners and seniors. If all 22 white keys fit they all show and the strip is hidden; otherwise as many whole keys as fit show, centred, and the strip moves along. Key height is what is left (120 to 360 points; about 60% of the room while the panel is open). One view still follows every finger, so chords work; on the web the keys turn off the browser's own scrolling, zoom and text selection.
- Upright (only on the web before turning, or if a lock fails) the earlier layout is kept: content above, keyboard docked along the bottom.
- The sound engine, lessons and exercises are unchanged.

## Sound: synthesised, not recorded
There are no samples and no downloads. `node scripts/make-harmonium-sounds.js` (or `npm run sounds:harmonium`) computes every file by additive synthesis: two reeds a little apart that beat gently once per loop, up to 24 harmonics with a reed-like colour and a soft top, and a breath of bellows noise. Each note is a 0.8 second loop, crossfaded end into start so it repeats without a click. The soft attack (30 ms) and release (160 ms) are volume ramps in `src/harmonium/audio.ts`, because a looping file cannot have its own start and end. Mono 16-bit 22,050 Hz: 48 notes (G2 to F#6) plus two metronome clicks, 1.6 MB in all. The output is the same on every run; `node scripts/make-harmonium-sounds.js --check` says whether the committed files match the script.

It sounds like a reed organ, not like a real harmonium. The app says so on the home screen.

### Richer reed sound (`feat_harm_reed_sound`, off by default)
A second set made by the same script, in `assets/harmonium/reed/`. It is still synthesised: nothing is recorded and nothing is downloaded, and the home screen line above stays true.
- **Three reeds per key**, as on a harmonium with more than one reed bank: the main reed, a second reed tuned a little sharp so the two beat gently (about once a second low down, two to three times a second at the top), and from about D3 up a quieter bass reed an octave below. Each reed is bright and nasal: up to 48 harmonics on a gentle slope, with the hollow body of the reed chamber around 900 Hz and 2.5 kHz and a soft top. Each harmonic swells a little in level, the bellows pressure wavers slightly, and air noise is pulsed by the reed opening and closing.
- **Clean loop by construction**: each key's loop (0.9 to 1.1 seconds) is chosen so the main reed makes a whole, even number of cycles in it (pitch error under 0.03 cents). Then every partial, the beating, the swells and the air noise (filtered round the loop) repeat exactly, so the last sample runs straight into the first: no crossfade and no click. A test checks every key.
- **Bellows attack and release**: a key swells in along a soft S-curve over 70 ms (the reed takes a moment to speak) and trails off over 240 ms (fast at first, then the air dies away), from `src/harmonium/envelope.ts`. Over them play two short one-shots, `bellows-in.wav` (the pallet opening and the first rush of air) and `bellows-out.wav` (the pallet closing), quietly. Keys pressed or let go within 45 ms of each other share one, as a chord does. Going silent all at once (the app going to the background) plays no bellows sound.
- **Where it is used**: every harmonium key (`audio.ts`), the drone of the harmonium screens and the Drone and practice screen (`droneAudio.ts`), and the harmonium mixed into an exported take on the web (`src/library/exportTake.ts`). Switching it on or off while a harmonium screen is open reopens the players from the other set.
- **Off**: everything is exactly as before (the same files, byte for byte, and the same straight 30 ms / 160 ms fades). The dashboard's harmonium preview (`backend/adminpreview.js`) always plays the first set.
- Size: about 2 MB more (48 loops of about a second, mono 16-bit 22,050 Hz). Tests: `npm run test:harmonium-reed` (`src/harmonium/reed.test.mjs`).
- **Not verified**: no one has listened to it on a real phone yet, and no harmonium player has judged it. It aims to be closer to a real harmonium than the first set, but it is still a synthesis. Listen on a phone speaker and on headphones before switching it on (checklist item 10 below).

**Replacing them with real recordings later**: record each note of a harmonium you own (or have permission to record), cut a steady part of the sustained note that loops cleanly (start and end at a zero crossing, about 0.5 to 2 seconds), save it as a mono WAV with exactly the same name (`C4.wav`, `Cs4.wav` for C sharp, ... from `G2.wav` to `Fs6.wav`, plus `tick.wav` and `tock.wav`) in `assets/harmonium/`, and build the app again. Keep the levels similar so no key jumps out. Do not run the script afterwards, or it overwrites them. Do not use recordings from other apps or sample packs unless the licence allows it.

## Start here: the step-by-step tutor
The lessons are one guided course for someone who has never played: **Start here**, 27 numbered steps in ten chapters, H1 to H10. Each step opens when the one before it is done.

| Chapter | Steps |
|---|---|
| H1 Meet the harmonium | what a harmonium is (first sound), the four parts (tap bellows, keys, stops, drone stops on a drawing) |
| H2 Sitting and pumping | how to sit (a tick list), pumping (four strokes on the bellows pad) |
| H3 Finding middle Sa | black keys in twos and threes, Sa low and high (octave) |
| H4 The seven notes | Sa Re Ga, Ma Pa Dha Ni, all seven and Sa again, with Gurmukhi |
| H5 White and black keys | shuddh and komal, tivra Ma, all twelve keys |
| H6 Up and down the scale | aroh, avroh, both together |
| H7 Little patterns | finger numbers, a 3-note pattern, a 5-note pattern |
| H8 The drone | Sa drone, Sa and Pa drone |
| H9 Counting and keeping time | counting to 4, long notes (dash), the metronome |
| H10 Play along | two tiny exercises, reading a line of sargam, playing along with a line |

- **Every step**: a short explanation (big text, plain words), the new words of that step with their meaning, a drawn keyboard lighting the keys involved (or a drawn harmonium), **Listen** (the app plays it and the drawing lights each key), **Now you try** (the next key glows on the real keyboard; the sargam line shows the next note; counting steps show "Count 3" or "Hold for 1, 2"), then a one-line recap and **Next**. **Back** (previous step), **Repeat** (start the step again) and **Quick reminder** (one line plus the step's words and a link to the glossary) are always there.
- **No fail screens**: a wrong key is a slip. The glow stays on the right key and a hint says where it is ("That was Ga. The glowing key is a little to the left"). After a few slips (one for little learners, seniors and easy mode) the step's own hints come in turn. Easy mode, little learners and seniors may use the same note in any octave.
- **Words**: Learn Harmonium > Words lists all 25 in plain English. The tests check that the first step to use a word explains it. Gurmukhi (note names and some words) is shown with "Punjabi: needs review" until a Punjabi speaker checks it.
- **Punjabi and Hindi**: every lesson line (steps, word meanings, lessons, exercises, tunes) has a draft in both languages in `src/harmonium/lessonStrings.ts`, keyed by the English line, and shows when the main screens are in Punjabi or Hindi (`feat_chrome_i18n`). They are drafts: a native reader has not checked them (`docs/HARMONIUM-NATIVE-READER-LIST.md`, with the lines to read first). Words typed in the dashboard's Punjabi or Hindi boxes always win over the draft. When an English line changes, change its key too: `npm run test:harmonium-lessons` fails for a line with no draft.
- **Where it lives**: steps and words in `src/harmonium/course.ts` (code, not the dashboard, so the course stays in one careful order); the rules in `src/harmonium/logic.ts` (Start here section); screens `app/harmonium/step.tsx` and `glossary.tsx`; drawings and Listen in `src/harmonium/tutor.tsx`. Progress is `steps` in `sangat-saathi:harmonium:v1`, on the phone only. Nothing is fetched and no audio is added: Listen uses the existing key sounds.
- **Chapter practice**: the dashboard's lesson rows H1 to H10 are now the intro of each chapter's **Extra practice** page, which opens once the chapter's first step is reached. The exercises and tunes moved to the chapter they practise (H1 and H2 have none).

## The coach and Listen to me
Help for a beginner that needs no teacher, no account and no network. Everything is rules on the phone: no AI service, no paid API, nothing recorded or uploaded. Still behind `feat_harmonium`.

- **The coach (Now you try on key steps)**: a wrong key gets a specific, kind hint that names both keys and says where the right one is, for example "You pressed Ga. The next note is Re, the white key just left of Ga." or "...komal Ga, the black key between Re and Ga, to the left." After **2 misses** on the same note the key blinks brighter and the app plays that note again slowly; after **3** a **Show me** button plays the line up to that note slowly with the lights, then says "Your turn" and the hints start fresh. A right note after a slip gets a short word of encouragement; the recap says how it went kindly ("Well done. Only a few slips, and you fixed every one."), with the Punjabi word ਸ਼ਾਬਾਸ਼ marked `needs review`.
- **Practice what I missed** (`app/harmonium/missed.tsx`, a tile on the Learn Harmonium home, and a button on the recap after slips): every miss is counted per note and per step. A short round lights the most missed notes (up to five, each twice); a note played right comes one step off the list. Steps leave the list when played through with no slips. Saved on the phone only in `sangat-saathi:harmonium:misses:v1`, with **Clear this list**.
- **Listen to me** (optional, in Now you try key steps, Practice what I missed, and Play freely): sing, or play a real harmonium, near the phone. The microphone's samples are checked on the phone with a small pure-JS pitch detector (YIN) about ten times a second and dropped straight away. It says **Correct! That is Re.**, **A bit low. Move up a little to reach Re.**, or **Too high: that sounds like Ga. Move down to Re, just next to it. On the keys, Re is to the left.** A low/high meter shows the same. The same note in another octave counts (many men sing an octave below). In a step, holding the right note steady for about half a second counts like pressing the key. In Play freely it checks the last key you pressed, or just names the note it hears. It waits while the app itself is playing, so it never hears the phone.
- **Microphone permission**: the plain reason is shown in the app before the phone asks ("This uses the phone's microphone to hear the note you sing or play. It listens only while Listen to me is on... nothing is recorded, saved or sent anywhere"), and `app.json` sets the same reason for iOS. If it is refused, the keys on screen work exactly as before and the panel offers Open Settings. On a phone whose app build lacks the stream, or in a browser without a microphone, it says Listen to me cannot use a microphone here; it never crashes the screen.
- **How**: native uses `useAudioStream` from `expo-audio` (already in the app; free, no new package) for raw PCM; the web preview uses the browser's `getUserMedia` and Web Audio (`src/harmonium/mic.web.ts`). Rules in `src/harmonium/coach.ts` (pure, tested: `npm run test:harmonium-coach`), screen parts in `src/harmonium/coachUi.tsx`, microphone in `src/harmonium/mic.ts` / `mic.web.ts`.

## Practice pieces
- The learner's age group is **the same one as Learn Gurmukhi / Punjabi** (asked once, stored on the phone, changeable on either home page). It sets key size, text size, contrast and which modes are offered (`feel()` in `logic.ts`).
- Each exercise and tune belongs to a chapter (its `lesson` code) and is marked **lesson** or **extra practice**; both show on the chapter's practice page. Everything under Practice is open at any time.
- Every piece can be played three ways: **Listen** (the app plays it and lights each key: follow the light), **Waiting** (the light waits for the right key; no clock at all) and **Slow** (a count-in, then the beat at three quarters of the tempo; not offered to little learners or seniors, so seniors never meet a timer).
- **Passing**: the notes must be played in order. A wrong key is only a slip and never fails. Chord keys may come together or one after another. In slow mode a note is "near the beat" within half a beat either side (never less than 400 ms), and 6 in 10 notes near the beat passes. In easy mode, and for little learners and seniors, the same swara in another octave also counts.
- **Singing**: the microphone is used only by Listen to me, only while it is switched on, and nothing is recorded (see above). H8 and the home screen say so.
- **Recording** (Play freely): records the keys pressed and released with their timing, not the microphone, and plays them back with the same sounds. Up to 20 recordings of up to 10 minutes, stored on the phone only (`sangat-saathi:harmonium:recordings:v1`). Each one has a Delete button with a confirm step, and there is Delete all.
- Progress is stored in `sangat-saathi:harmonium:v1`. Damaged or old saved data is cleaned on load (`parseHarmonium`, `parseRecordings`), never thrown.

## Notation key (this app's own)
| Sign | Meaning |
|---|---|
| `S R G M P D N` | Sa Re Ga Ma Pa Dha Ni, shuddh (natural) |
| `r g d n` | komal Re, Ga, Dha, Ni |
| `M#` | tivra Ma (lowercase `m` is refused, to avoid mix-ups) |
| `S'` `S''` | high octave, top Sa |
| `N,` | low octave |
| `S:2` `G:0.5` | length in beats (1 if not written; 0.25 to 16) |
| `-` | hold the note before one more beat |
| `_` | one-beat rest (`_:2` for two) |
| `S+G+P` | chord |
| `\|` `\|\|` | bar lines, only for reading |

The same key is in the app (Learn Harmonium > Notation key). The range is low Sa (`S,`) to top Sa (`S''`). A piece with a taal must fill whole cycles of it.

## Content rules (dashboard)
- **Harmonium: lessons**: code H1 to H10 (each once), title, goal, teaching text (blank line = paragraph), tools shown in the lesson (`drone, metronome, taal, record, chords, notation`), licence.
- **Harmonium: exercises**: title, kind, lesson, lesson or extra practice, notation, tempo, taal (or free), a short tip, licence. Reorderable: pieces show in this order within a lesson.
- **Harmonium: melodies**: the same, plus **Whose tune is this?** (original for this app / my own composition / licensed to me). A rights warning sits at the top of the list and of the edit form: **no notation of existing songs, film tunes or shabad kirtan melodies composed by others**, as they can be protected by copyright even when the words are Gurbani. The owner may add their own compositions or licensed ones and must fill the licence field.
- Notation, tempo (30 to 200), taal cycles, lesson codes and tools are checked by the server (`backend/harmonium.js`) and the same notation rules by the app, which drops any row it cannot play. A test runs both on the same inputs.
- Import and export include the three lists and run the same checks; a bad file changes nothing.

## Seed content
10 chapter intros, 47 exercises (15 alankars, finger and scale work, reading, komal and tivra, four taals, singing, chords) and 12 tunes (Little Bell, Morning Light, Langar Steps, Village Path, Kite in the Sky, Sangat Together, River Song, Gentle Rain, Quiet Night, Dawn Colours, Grandmother's Lullaby, Harmony Walk), all written for this app. The alankars are the standard step patterns every music student practises, written out here in this app's notation. No existing song or shabad is notated.

## Checklist on a real phone (before switching on)
1. **Latency**: tap a key and listen. It should feel immediate (well under 100 ms). Try a mid-range Android phone, which is usually the slowest.
2. **Multi-touch**: hold Sa, Ga and Pa together; slide a finger across several keys; press and lift quickly. No key should keep sounding after every finger is up.
3. **Drone**: Sa and Pa together for several minutes: no clicks at the loop point, steady volume. Change Sa while it plays.
4. **Background**: with the drone and a key sounding, lock the phone or switch apps: everything should go quiet, and the drone should come back when you return to the screen.
5. **Volume**: bellows from low to full while holding a chord over the drone: no distortion at full; pump mode leaks and refills. Check with the silent switch on (iPhone) and with headphones.
6. **Kirtan**: start a kirtan in Listen, open the harmonium: Listen should pause.
7. **Landscape**: open a lesson step with the phone upright: it must stay upright (lesson text on top, keys in the lower part, no rotation and no "turn your phone" message); turn the phone: it should turn with it. Open free play, a piece and Practice what I missed: each should turn sideways at once, with Back and Settings in the top bar and no key under the notch. Leave by Back, the Android back button and a tab; switch apps and come back: every other screen must be upright again. On a phone browser, open the shared link upright: the overlay should ask to turn, and Full screen, sideways should work on Android Chrome.
8. **Screen readers**: VoiceOver and TalkBack read each key, and the Sa, tempo, bellows and keyboard strip controls are adjustable with swipes.
9. **Small phones**: a 320 to 360 px wide phone in portrait, and seniors' larger keys.
10. **The sounds**: someone who plays harmonium should listen and say whether they are good enough to learn with.
11. **Listen to me**: on an iPhone and an Android phone, allow the microphone, sing Sa Re Ga (and play a real harmonium if you have one) and check Correct / a bit low / a bit high and the meter; refuse the microphone on a fresh install and check the keys still work and Open Settings opens the app's settings; check that kirtan in Listen, and the key sounds, still come from the loudspeaker (not the earpiece) after listening stops.

## Not verified
- Listen to me has only been tested with generated tones (`coach.test.mjs`), not with a real voice, a real harmonium or a real phone microphone. `useAudioStream` needs an app build with expo-audio 57 (a development build or a current Expo Go); on an older build the panel shows "cannot use a microphone here". The thresholds (35 cents counts as right, half a second steady) may need tuning after trying it with beginners.
- Nothing has been run on a real phone: latency, multi-touch, the drone loops on device speakers, background behaviour, landscape rotation, VoiceOver and TalkBack.
- Checked in a desktop browser only (Expo web, with the switch on locally, driven by simulated mouse events): the age question, the home page with H1 open and H2 to H10 locked, lesson H1, playing "Find middle Sa" to a pass (progress then showed 1 of 3), the free-play screen's controls, recording two notes, saving and deleting the recording. Not clicked through: slow mode, Listen, pump mode, landscape, Practice and the notation key page (type-checked only). No sound was heard (the browser window was not visible).
- The lesson wording and the tunes have not been reviewed by a harmonium teacher.
