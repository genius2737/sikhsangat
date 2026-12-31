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
| The player | `src/listen/PlayerProvider.tsx` (`put`, `reload`, `chooseSilent`) |

**Where a person finds it**: under Play in the full player; in the bars of the readers and of Pothi; under the recording on
Hukamnama, Sangrand and Amritvela. The small player says "Silent" while it is on.

**Not offered**: live radio, YouTube, SoundCloud; recordings over 20 minutes (the phone's limit, `MOST_SECONDS` in SilentVoice.kt;
10 minutes in the browser of a phone with less than 4 GB); an iPhone and an older build; the alarm, singing with a recording and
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
