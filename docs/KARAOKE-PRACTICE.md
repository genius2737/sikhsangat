# Karaoke practice: sing along, record, feedback, score, export

On the karaoke card of a kirtan recording with line timing (the player's Karaoke view, or the Karaoke screen):

1. **Practise a part**: *Repeat this line*, or *Choose a part* (tap the first and last sung line). It loops until
   *Stop repeating*, in this recording's own sung order, and turns round before the end so the player never moves on.
2. **Sing and record**: *Record my voice* plays the track from the line being sung, at the *Track* volume (50% to
   start), and records the singer. Headphones are advised so the microphone hears only the singer.
3. **Feedback** after *Stop recording*: the take's span, a **timing** score (out of 100) and line-by-line notes: how
   many lines were sung along, where the voice was not heard ("Practise again from 2:14"), and singing where no line
   is sung.
4. **Hear my take** over the track, with separate *Track* and *My voice* volumes (0, 25, 50, 75, 100%). The voice
   starts once the track is playing at the take's start, so the two stay in step; the recorder starts the same way.
   The track is quieter only while recording or hearing back.
5. **Export my voice**: the singer's own voice as a file named `Sangat Saathi practice - <title> - <date>` (.m4a on
   a phone through the share sheet, titled "Share your practice from Sangat Saathi"; in a browser a download named
   after the format the browser recorded: .webm, .ogg or .m4a).

A take stops by itself after 10 minutes, or when the track is paused (lock screen, mini player) or fails. Changing
track drops a take in progress (it was sung over another recording); leaving the screen stops the microphone and puts
the audio mode and the track's volume back.

## The score, and what is not measured on the phone

The score is led by the **words**: words 70%, timing 20%, pitch 10% (`WEIGHTS` in `src/library/singing.ts`).

- **Timing** is measured on the device: the microphone level is sampled every 200 ms against the recording's clock
  and compared with the line timings (a line counts as sung along when the voice is heard in 30% of it; the voice
  level is -42 dBFS).
- **Words are not checked on the phone**: that needs Gurmukhi speech recognition, which does not run on the phone.
  So the app shows **no overall score**, and says why. A timing number alone is never shown as the score.
- **Pitch** of the singer is not measured in karaoke yet. (The harmonium coach's pitch finder,
  `src/harmonium/coach.ts`, could provide it; not wired in.)

### The word check on the PC

`scripts/kirtan-sync/score-take.cjs` checks the words of an exported take on the PC, with the same mms-300m model and
threshold (-1.5) as the word and kirtan sync:

```
node scripts/kirtan-sync/score-take.cjs --take "<exported take>" --track <library id> --from 122 --to 152 [--timing 80]
```

It force-aligns the words of the sung lines inside the take's span (as shown on its feedback) and counts a word as
heard at or above the threshold. As a control it aligns the same number of words of another Shabad: if the model hears
that control too (35% or more), it says the take cannot be judged and gives no word score. Otherwise the word score is
corrected for chance: `(right - control) / (1 - control)`, so what the model "hears" of any text is taken off (a take
of other words with a 30% control scores 0, not 30). With `--timing` (the app's timing score) it gives the overall
score with the weights above.

**Real-audio check** (`node scripts/kirtan-sync/score-take.check.cjs`, 2026-11-28, 3 grade-A tracks): for each, a
clip of the ragi singing timed lines scored against those lines (right), the same span of another Shabad's recording
(wrong), and pink noise:

| Track | Right words | Wrong words | Noise |
| --- | --- | --- | --- |
| 000cd0c038c5 (122-152 s) | 86 | 0 | 0 |
| 18d1b73ef5fd (112-157 s) | 45 | 0 | 0 |
| cf0827295cf2 (107-139 s) | 88 | 0 | 0 |

(Before the chance correction, from the independent review: 88 / 50 / 88 right and 0 / 8 / 6 wrong.)

It tells the right words from wrong ones, and noise from singing. Limits found:

- **Slow, drawn-out singing scores lower**: the 45 above is the right words sung long and held; the model hears the
  letters but half the words fall under the threshold.
- **Lines sung in part** (a refrain's second half, repeated) are counted as the whole line, so they score low (seen on
  18d1b73ef5fd at 69-78 s: 6). The timing files do not say which part of a line is sung.
- The ragi's own singing stood in for a learner: **no learner's take was scored** (none exists yet). A learner singing
  over headphones should be heard much like this; with the track leaking into the microphone (no headphones), the
  track's own words would be heard too and the score would be too kind.

## What is verified

- `npm run test:singing` (7): timing per line, off-line singing, no score without lines, the overall score led by
  words (no score without them; perfect timing cannot lift wrong words above 50), file naming, volume steps.
- `npm run test:player-web`: in a browser with Chromium's fake microphone: record over Track One, feedback shown,
  "Words: not checked on this device. No overall score", hear back with the voice volume, Stop, and the export file
  name `Sangat Saathi practice - Track One - <date>.webm`.
- **Not tested on a phone**: recording while playing (iOS and Android audio modes), the share sheet, the m4a export.

## C-5: Export recording, with the app's name inside the file (30 Nov 2026)

The take's button is **Export recording**. Above it, *In the exported file* offers **My voice** or **My voice and
harmonium**. The file name starts with "Sangat Saathi practice", and the share sheet is titled from Sangat Saathi.
Nothing is ever spoken or played into the sound to brand it: the sound is only the singer's own.

| Where | File | Inside the file | Cover art | Mix choices |
| --- | --- | --- | --- | --- |
| Phone (iOS, Android) | the recorder's own m4a (AAC) | iTunes tags: title "Sangat Saathi practice - <track>", artist and tool "Sangat Saathi", album "Sangat Saathi practice", date, comment | yes: the app's own picture (`assets/splash-icon.png`) | My voice only |
| Browser | WAV, 16-bit, 44.1 kHz, mono (made from the decoded take) | RIFF INFO: INAM, IART, IPRD, ISFT, ICRD, ICMT (the same text) | **no**: WAV has no standard cover picture | My voice, or My voice and harmonium |

How (`src/library/exportTag.ts`, `exportTake.ts`, `alongLog.ts`):

- **m4a tags** are written into `moov/udta/meta/ilst` by the app's own code (no library). If the moov sits before the
  audio, every chunk offset (`stco`, `co64`) is moved by the size added, so the sound is not touched. An old `udta` is
  replaced, so tagging twice does not stack tags. A file the tagger does not recognise is shared as recorded, and the
  screen says it has no tags.
- **The harmonium mix** uses the keys played along during the take (*Play harmonium along*, C-4), kept with the take as
  key-down and key-up times. They are rendered from the app's own harmonium sounds, with the instrument's attack and
  release, under the voice (OfflineAudioContext). They are not taken from the microphone, so the mix is clean with
  headphones too. The *voice in step* setting is applied to the file. The level is capped below clipping.
  The option is greyed out when no key was played.
- The comment tag says what the file holds, e.g. "My own voice and harmonium, recorded in Sangat Saathi. The kirtan
  recording is not mixed in." ("Mixed in", not "included": without headphones the microphone can pick up the track from
  the speaker. When the take shows it heard the track, the card says this file may hold the ragi's recording and asks
  for a new take with headphones before sharing; review.)
- A fragmented mp4 (its offsets sit in moof boxes) is refused and shared as recorded; phone recorders do not write
  them. An old udta box is replaced whole, so chapters or a location in it are dropped (recorder files have none).
- The WAV is written into one buffer (a 10-minute take is about 53 MB); the browser still holds the decoded take and
  the rendered mix, roughly 300 MB at peak for 10 minutes: a low-memory phone browser may fail on a long take.

**Blocked, and why**

- **The kirtan recording in the file**: blocked. It is the artist's recording, streamed from SikhLive.com under its own
  licence. An exported copy would hand that recording on, and the app holds no permission for copies. It would need
  written permission from the rights holder for each recording. Note: the owner's SikhLive permission of 30 Nov 2026
  covers downloading and editing the pilot files for the app; it does not say users may export them in their own files.
  So this stays blocked until the owner decides it does.
- **The harmonium mix on a phone**: not built. The phone app has no audio encoder (expo-audio records and plays only),
  so it cannot write a new m4a from mixed samples, nor decode its own m4a to samples. Option: a native audio module
  (decode, mix, encode) in a development build, not Expo Go. On a phone the harmonium reaches the take only if the
  microphone hears it.
- **Cover art in the browser's WAV**: the format has no standard place for it.

**Verified**: `npm run test:export` 6, with the real ffmpeg / ffprobe. For m4a, both layouts (moov after the audio, as
recorded, and moov before it, fast start): ffprobe reads title, artist, album, encoder and comment back, sees the PNG
cover as an attached picture, and the decoded sound is **byte-identical** to the untagged file, also after a second
tagging. For WAV: ffprobe reads it as pcm_s16le with every tag, and the length is exact. A non-mp4 file is refused.
`test:player-web` (25) exports in Chromium: a WAV named "Sangat Saathi practice - Track One - <date>.wav" with the INFO
tags. With harmonium keys played during a take, *My voice and harmonium* becomes available, its file says so, and its
samples differ from the voice-only export of the same take (so the harmonium is really in the sound).
**Not tested**: on a phone (the m4a written by the iOS or Android recorder, the share sheet, how a music app shows the
cover); listening to the mix by ear.

**Known limits of the mix (review)**: the keys are placed by the app's clock and the voice by the recording, so the
harmonium may lead the voice by the microphone's own delay (often 50 to 150 ms, more on Bluetooth); *Voice earlier /
later* moves both together. Without headphones the take may already hold the harmonium from the speaker, so the mix
adds a second copy. A take that would clip is turned down as a whole. Tags are UTF-8: a Gurmukhi title may look wrong
in old Windows tag readers.

## C-6: scoring on the phone: the blocker and the realistic options (30 Nov 2026)

**The blocker.** The score is led by the words (70%). Checking the words needs a Gurmukhi speech model. The one this
project uses (mms-300m CTC, `model_int8.onnx`) is **357 MB** even at 8-bit. On the PC it runs at about real time, and
it is not in the app. No small Gurmukhi model is known to run on the phone. So the phone shows **no overall score** and
says why: a timing number alone is never shown as the score, and no word score is ever made up.

**What is scored on the phone today.** Timing only (C-4), shown as "Timing", never as the score. It is not scored at all
when the microphone hears the track or the room (headphones advice).

**Realistic options**, cheapest first:

1. **Word check on the PC (exists)**: export the take (C-5), then
   `node scripts/kirtan-sync/score-take.cjs --take <file> --track <id> --from <s> --to <s> --work "G:\SGGS JI\SGGS_Work\wordsync"` (`--work`: the folder with emis.cjs; the default `C:\SGGS_Work\wordsync` is not on this PC). It reads the m4a and WAV
   exports (ffmpeg reads any format). It gives a word score with a control check, or says the take cannot be judged.
   It suits the owner and testers, not users.
2. **Server scoring, the user chooses to send**: the phone uploads a take (seconds to a few minutes) to the backend,
   which runs the same check and returns the score. It needs: a host with about 1 GB of RAM a worker and about real-time
   CPU per take (a queue), a clear consent screen (a voice recording is personal data), deletion after scoring, and
   limits on length and count. It works on every phone with the same model, so the scores match the PC. It is the most
   realistic route to a real score in the app. Cost: hosting, and the privacy work.
3. **The model on the phone**: a 357 MB download, too big for most users and for an app store binary. It would also
   need a native ONNX runtime (a development build) and probably runs slower than real time on mid-range phones. A
   smaller model (distilled or 4-bit) would have to be trained and then re-checked against the PC's results before any
   score is shown. Research work; not realistic now.
4. **Pitch** (the 10% part) can be measured on the phone: the harmonium coach's pitch finder (`src/harmonium/coach.ts`)
   could be wired into karaoke. It is not a score on its own either, because the words lead.

**Recommendation**: keep option 1 for now. If a score in the app matters, build option 2 behind a switch that is off by
default, with consent, and run it on the fixed hosting already planned.

## C-4: harmonium along, what is sung over, voice in step, the track in the microphone (30 Nov 2026)

**Play harmonium along** (`src/library/KirtanHarmonium.tsx`, on the karaoke card when Learn Harmonium is on): the
harmonium keys under the lit lines, while the kirtan recording **keeps playing** (every harmonium screen pauses it;
`useInstrument({ alongside: true })` does not). Sa is set by ear (Lower / Higher), with its own Harmonium volume.

- **No drone**: the recording's key is not known, and a drone in another key would clash with it.
- **No tutor guidance on the card**: the 12 harmonium melodies are the app's own exercises and none is tied to a
  Shabad, and no Library recording has its notes mapped. Notes shown for a recording would be invented, so none are
  shown, and the card says so. The tutor and its harmonium score stay in Learn Harmonium, with real notation.
- A take records the harmonium only if the microphone hears it (with headphones, only if the phone's speaker plays
  it). It is not scored on the card.

**What is sung over** (brief 9: original vocal or accompaniment): of the 4,066 approved Library recordings, **one** is
listed as instrumental (`0fc32585f04f`); every other one is the ragi's full recording, voice included. There is no
backing track without the voice and the app separates no voices. The card says which it is.

**Voice in step**: the take's voice is late by the device's output and input delay (no portable API reports it;
phones add about 0.05 to 0.3 s, Bluetooth more). After a take, *Voice earlier* / *Voice later* move it in 0.05 s steps
(0 to 0.6 s) while hearing back; the take is moved in place if it is playing.

**The track in the microphone** (echo and leakage): if the level is up between the lines as much as during them, over
at least 5 s of instrument passages, the take is marked as hearing the track: **no timing score**, and the feedback
says to use headphones, because the ragi's own voice from the speaker would count as the singer's (`leak` in
`timingOf`, `src/library/singing.ts`).

Verified: `test:singing` 8 (leak: none for singing that spills a little, none on a short gap); `test:player-web` 25
(harmonium keys sound while the karaoke track keeps playing, the card says there is no tutor guidance; the "what is
sung over" note; Voice earlier). **Not tested on a phone**: latency values, harmonium and recording together on iOS
and Android audio modes, Bluetooth.

## Tune guide, Sing after the ragi, practice speed and practice log (19 Dec 2026)

Four parts of StarMaker-style practice, each behind its own switch, all **off** by default. They sit on the karaoke card
of a Kirtan library recording that has line timings (grade A or B), under the lines. None of them changes the timing,
the timing files, how the lines are lit, or any Gurbani text.

| Switch | What it shows |
| --- | --- |
| `feat_sing_guide` | **Tune guide**: a strip under the lit line draws how the ragi's own notes rise and fall in that line. With **Listen to me** a dot shows your note (filled when on the tune). **Stop listening** says how much of your singing was on the tune, and which line to practise again. |
| `feat_sing_turns` | **Sing after the ragi**: the ragi sings one line, the recording pauses and the same line shows with "Your turn" for as long as the ragi took (plus a second), then the next line plays. Again, Next, Stop. |
| `feat_sing_slow` | **Practice speed**: 75%, 90% or Normal, with the pitch kept. A take is always recorded at normal speed. |
| `feat_sing_log` | **Your practice**: the last sessions on this recording and the last 7 days, kept on the phone only, with Clear. |

**Where the tune comes from.** `scripts/sing/sing-prep.ps1` runs on the owner's PC with free tools, under
`L:\Gurbani App Data\sing` only: Demucs (htdemucs) separates the ragi's voice, and pYIN (librosa) measures one note every
0.1 s inside each sung line of the timing file. The file `DATA_DIR/singpitch/<track id>.json` holds MIDI x 10 per point
(0 = no clear note). It is marked usable when at least half of the sung lines held a clear note; `-Action deploy` copies
only usable files, and skips tracks deleted in the dashboard. Nothing is typed in by hand, and nothing is invented: a line
without a clear note shows no guide. First real run (19 Dec 2026): track 000cd0c038c5, 389 s, 93% of sung points with a
note.

**Server.** `GET /api/library/track/:id/pitch` (`backend/singpitch.js`) answers only when `feat_sing_guide` is on, the
same track's `/lines` would be served (grade A or B, deployable, not hidden, not removed) and the file passes the check;
otherwise `{ id, none: true }`. Same cache headers as `/lines`.

**How your note is judged** (`src/library/singGuide.ts`). The pitch finder is the harmonium coach's
(`src/harmonium/coach.ts`). Your note is compared without the octave (a woman or child singing an octave above a male
ragi is not wrong), against the ragi's notes within 0.35 s of the moment (a late voice is not wrong), and counts as on the
tune within 50 cents. Fewer than 5 voiced readings in a line: "too little heard to say". It is the pitch part only: there
is still no overall score while the words are not checked.

**Honest limits.** The tune is measured by a computer: where the instruments are loud it can be off, and that is said on
the card. Listen to me records nothing (each microphone buffer is turned into a note and dropped) and is off while a take
is recorded. Turns pause and seek the track, so they are off while a take is recorded. Slower speed keeps the pitch on
the phone through expo-audio's pitch correction (`setPlaybackRate(rate, 'high')`) and in a browser through
`preservesPitch`.

**Verified**: `npm run test:sing-guide` (server: 29 checks, including switch off, grade C, hidden, deleted and broken
files; app logic: 11 tests: matching by line and start, octave-free cents, late voice, results, turns, speeds, log) and
`npm run typecheck`. **Not tested on a phone**: the microphone and the track together on iOS and Android, the drawing,
turns with a real recording, the slower speed's sound.

**Not built** (needs the owner first): a backing track without the ragi's voice (written permission from SikhLive.com to
play edited copies to users, and paid hosting), key change, voice effects.

### Review fixes (19 Dec 2026, job 230)

A careful review of the four sing-along features after they were merged found these, all fixed:

- **Practice speed:** the lines and the tune marker ran ahead at 75% and 90% (the clock between player updates counted at normal speed); they now follow the track. Leaving the karaoke card puts the speed back to normal, and a new track never plays a moment at the old speed.
- **Sing after the ragi:** Start turns is never a dead button (after the last line it starts again from the first). Moving the recording elsewhere while the ragi sings ends the turns instead of pausing on the wrong line; pressing play during your turn goes on to the next line. A line now starts with one seek-and-play, so it can't be toggled into a pause while the track is still loading. A playing error says so.
- **Tune guide:** a take starting, or leaving the card, ends listening with its result instead of dropping it; a reading counts for one line only; after a session, Play that line plays the line to practise again. Messages for a paused recording and a declined microphone say what to do.
- **Practice log:** a session added before the saved log was read no longer writes over it; the card says when this recording has no practice yet.
- **Second review:** the turns, Play that line and the speed chips now also wait while a take is heard back (the voice and the track would drift apart), and hear-back and a new take always start at normal speed. A microphone answer that arrives after a take started stays off. A microphone failing part-way still shows the session's result. Turns sessions are logged when a track change, a take or leaving the card ends them. A tune file with a line over a minute long (an alaap) is no longer refused (the limit is now five minutes a line). A track whose tune file is added while the app is open gets its guide the next time it is opened.
- **Left as it is on purpose:** the four switches stay off until the tune files are made and the owner turns them on.

## Sing Kirtan section (20 Dec 2026, job 231)

The kirtan karaoke and its sing-along tools have their own section: **More > Sing Kirtan** (Listen and watch) and a **Sing Kirtan** tile on Home under Explore. Both open `/kirtan-karaoke` (app/kirtan-karaoke.tsx), titled Sing Kirtan in English, Punjabi and Hindi. It needs the Kirtan library on and a server.

**A sample first (owner, 20 Dec 2026):** start with 2 or 3 well-known kirtans that already have karaoke line timing, made fully ready, then the rest. So while the tune guide switch is on, Sing Kirtan lists only the recordings whose tune guide is ready ("Ready to sing", `GET /api/kirtan-library?karaoke=1&tune=1`). Until the first ones are deployed it says they are being prepared and opens the Kirtan library, where every recording with lit lines is (Karaoke only). With the tune guide off it lists every karaoke recording, as before.

- **What you can do:** one line for each tool that is switched on and usable now: lit lines, sing after the ragi, practice speed, record a take, and, once a recording is ready, the tune guide and Music only; the practice log.
- **Music only (`feat_sing_backing`):** on the karaoke card, "Ragi's voice: With the ragi / Music only". Music only plays the recording's music-only copy (the ragi's voice taken out on the PC by the same Demucs separation as the tune guide; harmonium, tabla and the rest kept) from the same moment, playing or paused as it was; the lines, tune guide, turns and speed stay as they are. Served from `DATA_DIR/singbacking/<id>.m4a` by `GET|HEAD /api/library/track/:id/backing` (byte ranges), for the same tracks as the lines. A recording without one shows no switch. Locked while a take is recorded or heard back. Honest limit, on screen: a little of the voice may still be heard, and other voices singing along go out with the ragi's.
- **The list's marks:** `tune` count and each entry's `tune: true` follow the same file rules as `GET /api/library/track/:id/pitch`, worked out at most every 30 seconds.
- **On the card:** a recording with no tune says "Tune guide: not measured for this recording yet" (only when the server said so; nothing is claimed offline or on a server error).
- **Making the sample on the PC:** `scripts/sing/sing-sample.ps1` (one PowerShell block, everything under L:\Gurbani App Data): it picks 3 well-known shabads from the recordings that already have grade A or B line timing and their mp3 on L: (by title, grade A first, the same shabad once), runs `sing-prep.ps1 -Action run -Ids ... -Backing`, and copies the tune guides and music-only tracks to every app data folder it finds on L:, writing the result to `L:\Gurbani App Data\sing\sample-result.txt`. No restart is needed: the server reads the new files within half a minute.
- **The rest later:** `sing-prep.ps1 -Action run -Backing` then `-Action deploy` (it now copies the music-only tracks too).

## Sing screen, StarMaker-style (20 Dec 2026, job 232)

Sing Kirtan's rows open `app/sing/[id].tsx`, which follows a karaoke app's singing flow step by step:

| Step (as StarMaker does it) | Sangat Saathi |
| --- | --- |
| Song page with a Sing button, the words to preview | Yes: Start singing, every line listed; a tap on a line starts there |
| Headphones advice, microphone check | Yes: a note on the song page and "Test my microphone" ("I can hear you") |
| Backing track by default, original voice as an optional guide | Yes: Music only is chosen when the music-only file exists; "With the ragi" is a choice, also while singing |
| Music level, speed | Yes: Soft, Middle, Full; 75%, 90%, Normal (pitch kept) |
| Skip the intro and long instrumental breaks | Yes: the session starts 5 s before the first line; breaks over 9 s are skipped |
| 3, 2, 1 count-in before each line | Yes |
| Lyrics fill word by word in time, next line shown | Yes: lit words are coloured and drawn heavier; the fill follows the ragi's tune inside each line (line timings are per line, so it is close, not per syllable) |
| Scrolling pitch lane with the singer's note | Yes |
| A rating after each line, running score | Yes: Perfect, Great, Good, Keep going |
| Pause, restart, finish | Yes |
| Total score and grade, line by line | Yes: score 0 to 100, grade S to D |
| Practise the weak part | Yes: Practise the weakest line (that line alone) |
| Record while singing, hear it back with the music | Yes: the same jumps and speed as when it was sung |
| Voice and music levels, voice timing on hearing back | Yes: earlier or later by 0.05 s, up to 0.5 s |
| Save the recording | Yes: the voice alone (the kirtan's music is the artist's: C-5) |
| Voice effects (reverb, echo), key change | Not done: the app's player cannot process sound on a phone |
| Post to a feed, duets, gifts, followers | Not done on purpose: a social app's, not this app's |

`scripts/sing-demo-web.mjs` (workflow Sing demo) runs the whole flow in Google Chrome on a sample kirtan from the live
preview, with a test voice that sings the ragi's tune, and keeps screenshots, a video and the take.
