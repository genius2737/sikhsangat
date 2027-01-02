# Silent sound (`feat_silent_sound`, on since 31 December 2026)

Owner, 31 December 2026: "wherever there is audio, add a silent subliminal; two options only: normal sound, or silent."

In the player of every recording there are two choices: **Normal sound** and **Silent**. Silent is the same recording moved up
as a whole to 18,500 Hz and above (`src/silent/shift.ts`, unchanged; how and why: docs/RAKHYA.md, "Completely silent").
Sankat Mochan Shabad and Positive affirmations keep their own five steps.

| Where | File |
|---|---|
| When it is offered, the words, the warning | `src/silent/choice.ts` (test: `choice.test.mjs`) |
| Which sounds are made and kept | `src/silent/tracks.ts` |
| How they are made: phone, browser | `src/silent/trackEnv.ts`, `src/silent/trackEnv.web.ts` |
| The warning before the first time, and "About this sound" | `src/silent/Warning.tsx` |
| The two buttons, the bars, what is said when it fails | `src/listen/SilentChoice.tsx` |
| The player | `src/listen/PlayerProvider.tsx` (`put`, `reload`, `chooseSilent`, `setLive`) |
| Over 20 minutes, Android: made while it plays | `modules/sangat-bgvoice`: `ShiftLive.kt`, `SilentProcessor.kt`; `plugins/withSilentProcessor.js` |

**Where a person finds it**: under Play in the full player; in the bars of the readers and of Pothi; under the recording on
Hukamnama, Sangrand and Amritvela. The small player says "Silent" while it is on.

**Not offered**: live radio, YouTube, SoundCloud; recordings over 20 minutes on the website and in an APK before 1.0.20
(10 minutes in the browser of a phone with less than 4 GB); an iPhone and an older build; the alarm, singing with a recording and
the repeat of Sankat Mochan are always heard (`playAloud`, `playAs`, rounds). On the website a recording of another site has the
choice only when that site lets the page read its files (Access-Control-Allow-Origin): the app asks each site once. There is no
proxy on our server for it.

**Rules**
- The choice is kept on the phone and holds for every recording until it is changed.
- Never the normal sound when Silent was asked for. While it is being made the player is mute; when it cannot be made the player
  says why and waits: Try again, or Play with normal sound. In a list that goes on by itself such a recording is skipped, at most
  three in a row, as one that would not play.
- Title, place, counts, Saved and the lit words go by the recording, not by the made file. The place is kept when the choice changes.
- The next of the list is made while this one plays. On the phone only when both fit in the helper's 150 MB (about 26 minutes together);
  else it is made when its turn comes, with a pause between the two.
- In Silent the player's level is 1 (as in Sankat Mochan), and Volume, Mute, Even volume and Louder do not act: the sound has its
  level in itself, and Louder would bring it down to where it is heard. The phone's own volume should be at about half.
- Slower speeds keep the pitch, so the sound stays where it is. A browser that cannot keep the pitch plays it at normal speed.

## Over 20 minutes, on Android (1.0.20, runtime n2)

Up to 20 minutes nothing changed: the sound is made ahead, as a file. A longer recording keeps its own address in the player, and the phone
moves its sound up on the way to the speaker. No wait, no download, no limit; place, jumps, counts and lock screen are the recording's own.

- **The step.** `SilentProcessor.kt` is an AudioProcessor of Media3, inside expo-audio's player, before Media3's own step for slower speeds.
  In: decoded sound at any rate. Out: one channel at 48,000. While Silent is off Media3 leaves it out, so normal sound is as before.
- **The maths** (`ShiftLive.kt`) is that of `Shift.kt`, piece by piece. The whole is not known beforehand, so how loud the recording is comes
  from what was heard so far, and the strength is fixed, with a limit that eases in and out before the move up. A hard limit there
  left 30 dB more sound under 15 kHz.
- **Never suddenly loud.** The player is mute until `silentLive` has answered yes. That call also stops what was loaded, so that the
  player sets up its sound anew. When the answer is no: "could not be made silent", and it waits. Nothing undecoded may go to the
  speaker while Silent is on, for that would pass the step by.
- **expo-audio is compiled from its source** (`package.json`, `expo.autolinking.android.buildFromSource`): its ready-made library has no way
  in. The plugin changes one line of its `AudioPlayer.kt` and one of its `build.gradle` at prebuild, and stops the build when they
  read otherwise. After an update of expo-audio run `node src/silent/live.test.mjs`: it also compares the Media3 versions.
- **Checked.** `node scripts/phone/shift-check.mjs` (needs `kotlinc`) compares the Kotlin with `shift.ts` at seven rates.
  `scripts/phone/silent-long.mjs` plays a 25-minute recording on an emulator (phone build, branch `duet/vaar-audio`). An emulator has no sound, so
  the step itself says how strong its sound is under 15 and over 18 kHz; only after `adb shell setprop log.tag.SangatSilent DEBUG`.
  It also asks of every stretch that the place moves on with the clock: no sound may stand still for 1.5 s (it was 3) or load again. Runs 52978168945 and
  53342721220 were red in the first stretch (normal sound). The cause is neither this step nor the emulator: the very first recording after the
  app is opened waits, muted, for the server's answer on its loudness (Even volume), and then goes back to its first word, so that nothing is
  missed. On a busy emulator that came 3.5 s in. So another recording plays first, which is checked for just that, and then the measuring has no
  allowance. If it is red again, the run's log holds the player's own words and the phone's.
