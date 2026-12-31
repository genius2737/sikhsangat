# Audio audit

Two parts: the code audit of the players (23 Dec 2026), then the earlier check that every audio entry loads and
plays (30 Nov 2026). Checks that need a real phone are in docs/NEEDS-HUMAN-audio.md.

## Part 1. Code audit of the players (23 Dec 2026)

Read: `src/listen/PlayerProvider.tsx` (the one shared player: Listen, radio, Library, Kirtan library, vyakhya, Sehaj,
karaoke), `src/listen/logic.ts`, `queue.ts`, `resume.ts`, `resumeStore.ts`, `src/radio/logic.ts`,
`src/library/KirtanSing.tsx` (Sing and record), `app/sing/[id].tsx` with `src/sing/*` (Sing Kirtan), and the word
and line timing parsers (`src/library/wordsync.ts`, `kirtansync.ts`, `src/sing/words.ts`). Not part of this audit:
harmonium, Learn Gurmukhi sounds, affirmations, simran (other workers' areas).

### Fixed

| # | Where | Problem | Fix | Test |
| --- | --- | --- | --- | --- |
| 1 | PlayerProvider, station retries | A station that failed is tried twice by itself. The count was only reset when a station really played or on Try again, so pressing Play on the row or the mini player after a failure gave no more automatic tries, against the rule in the code's own comment. | Every start the listener asks for resets the count (`triesAfterStart` in `src/listen/logic.ts`, applied in `start()`); only the player's own retries count up. | `src/listen/queue.test.mjs`, "station tries" |
| 2 | Sing screen and Sing and record, hearing a take back | The voice played over the music, but when the music stopped (lock screen, headphones, a call, the mini player, or it failed) the voice played on alone until the take ended. | `takeShouldStop` (`src/sing/studio.ts`): once the voice has started, the music being paused, failed, gone or another track stops the voice too. Loading and buffering (a seek, the switch to music only) do not. | `src/sing/studio.test.mjs`, "hearing a take back" |
| 3 | Sing screen, word-by-word bold | The phrase word timings were checked against the word-timing file's own copy of each line, but the screen shows the line-timing file's copy. If the two copies ever differ, the wrong words would go bold. | `phraseFits` (`src/sing/words.ts`): word-by-word bold only where the phrase's words are the shown words at their places; otherwise the line fills along the tune, the same as a recording with no word timings. | `src/sing/studio.test.mjs`, "word-by-word bold only where" |
| 4 | `src/sing/SingMic.tsx` (phone) | Leaving the Sing screen while the microphone stream was still starting: the clean-up's `stop()` ran first, then `start()` finished, and the microphone stayed open after the screen had gone. | After `start()` resolves, if the screen has gone, stop the stream again. | `src/sing/studio.test.mjs`, "the phone microphone is stopped again" (source check: it is a native component) |

### Checked and found sound

- **expo-audio players and leaks.** Every player in these features comes from `useAudioPlayer`, which releases the
  player when its component unmounts (expo-audio's own docs, `build/ExpoAudio.d.ts`): the shared player (one for the
  app), the take players in KirtanSing and the Sing screen. Every `addListener` is removed in its effect's clean-up.
  `createAudioPlayer` (no automatic release) is used only by the harmonium and voice clips, which call `remove()`.
  The recorder in KirtanSing is stopped on unmount, on a track change and when the track pauses or fails mid-take,
  and the playback audio mode is put back each time.
- **Playback state.** `phaseOf` treats "playing but not loaded" as loading (expo-audio's web player reports playing
  as soon as `play()` is called), so the 20 s load watchdog and the position watchdog both run. A pause just after an
  app seek is held back for 3 s and checked again, so a real pause (lock screen, headphones, a call) is still seen.
  Play/pause from outside the app updates what the listener wants (`want`), so the screen never shows Playing while
  paused.
- **Stream failure and fallback.** A tapped recording that fails shows its error with Retry; a recording reached by
  playing on is skipped, at most 3 in a row, then playback stops and says why (`afterFailure`, tested). A dead
  Library link says to try the track's original page on SikhLive.com (`friendlyError`). Official station failures are counted for the dashboard once per
  attempt. Not built: falling back to a station's lower sound quality by itself when the chosen one fails; the
  listener can pick another quality on the row.
- **Queue.** Next, Previous, Shuffle (no recent repeats), Repeat this, Repeat all (behind its flag) and Stop are pure
  functions in `queue.ts` with their own tests; a track that failed is not picked again in the same list.
- **Resume.** Saved about every 10 s and on pause, only for recordings, never in the first 5 s or the last 10 s;
  a damaged saved copy is dropped, not thrown; only an https address is kept for the Continue card.
- **Missing word timings.** Library tracks with no word timings show no synced text, and words marked not sung
  are shown but never lit (`wordsync.ts`, tested);
  karaoke lines with no timing file show "This recording has no karaoke lines to sing with yet"; a timing file that
  fails to load says so with "Check the connection"; the Sing screen without word timings fills each line along the
  ragi's tune (or by letters when there is no tune), and says so on the song page.
- **Background play.** `setAudioModeAsync` asks for background play and silent-switch play; the expo-audio config
  plugin adds `UIBackgroundModes: audio` and the Android media-playback foreground service by default
  (`enableBackgroundPlayback` defaults to true in `plugin/build/withAudio.js`). Whether it really keeps playing is a
  phone check (docs/NEEDS-HUMAN-audio.md).

### Left as is (noted, not changed)

- `stop()` pauses the shared player and clears the lock-screen controls but keeps the last source loaded; the player
  itself is released only when the app closes. A paused live stream may keep its buffer. Worth a look on a phone
  (memory after many plays, docs/NEEDS-HUMAN-audio.md item 17) before changing it.
- After a phone call ends the app does not resume by itself; it shows Paused and Play continues. This is deliberate
  (no surprise sound), but how each phone behaves needs checking.

## Part 2. Every audio entry: does it load and play? (owner request C-2, 30 Nov 2026)

Checked on 30 Nov 2026 against the owner's live data (read only). Nothing was downloaded or kept: audio was decoded
by ffmpeg straight from each source's own link and thrown away; pages were checked by their status line and headers
only. Full report and per-item results: `G:\Gurbani App Data\audio-audit\` (`report.md`, `results.json`,
`audit.log`, `play-sample.txt`).

## How to run it again

```
node scripts/audio-audit/audit.cjs --data <DATA_DIR> --out "G:\Gurbani App Data\audio-audit" --loudness-state "G:\Gurbani App Data\loudness-run\state.json"
node scripts/audio-audit/audit.cjs ... --retry-failed      (check only what failed last time)
node scripts/audio-audit/audit.cjs ... --report            (write the report again from results.json)
```

Resumable (results.json is read first), 3 tries per item, 4 at a time, Ctrl+C stops after the items in progress.
The two in-app checks need this branch's backend on a spare port (never 4000) with a copy of the data:

```
node scripts/audio-audit/play-sample.mjs http://127.0.0.1:<port> 5 6a0404379e3d
node scripts/audio-audit/radio-play.mjs http://127.0.0.1:<port>
```

## Counts

| What | Where it plays | How checked | Entries | Play | Fail |
| --- | --- | --- | --- | --- | --- |
| Library tracks (approved: Kirtan and Shabads 3,208, Nitnem and Paths 195, Katha and Vichar 188, Dhadi and Vaaran 475) | In the app | Streamed and decoded to the end with no error (the even-volume run, 29 Nov); see "Not covered" for what that does not prove | 4,066 | 4,054 | **12** |
| Library "Sikh Songs" | Not shown (not approved) | Not checked | 713 | n/a | n/a |
| Kirtan library by raga and ragi | In the app | Same tracks as the Library's Kirtan and Shabads | (3,208) | (3,202) | (6) |
| Radio stations marked "Plays here" | In the app | Tapped in the web app; the real media element's time moved for 5 s | 14 | 14 | 0 |
| Radio stream addresses (all rows not "needs review", shown or hidden) | In the app when shown | 15 s decoded by ffmpeg | 49 | 39 | 10 (7 hidden rows: SikhNet 404; 3 SGPC: see below) |
| Radio station pages (all rows not "needs review": 18 shown, 42 hidden) | Station's own page | Page status | 60 | 60 | 0 |
| Vyakhya (Path with vyakhya) audio files | In the app | First 20 s decoded | 110 | 110 | 0 |
| Vyakhya pages (SikhNet playlists, written meanings; `{ang4}` checked with Ang 1) | Official page | Page status | 10 | 10 | 0 |
| Today's Hukamnama audio and katha (SGPC), every day kept (5 days) | In the app | First 20 s decoded | 10 | 10 | 0 |
| Official page links shown in the app (Listen kirtan 10, Kirtan 43, Katha 35, Dhadi 370, Paath 111, Speeches 22, Videos 23, History 1). The 9 Paath audio rows are not shown (permission pending) and not counted | In-app viewer | Page status only: a "not found" page served with status 200 would pass | 615 | 615 | 0 |

History has 123 rows; 122 are "needs review" and are not shown, so 1 is checked.

## Playback in the app, with real recordings

`play-sample.mjs`, Chromium at 360x740, 5 recordings from each heading picked by a fixed seed (20 tracks) and one dead
link: every one played from the real source, Pause stopped it, Play went on from the same place, Forward +10 s moved
it on 9.5 s or more. The dead link (404) showed "Couldn't play. This track is not available…" with Retry. 21 of 21.

`radio-play.mjs`: all 14 stations marked "Plays here" played (the media element's time moved 5 s in 5 s); it counts playing and "says it could not play" apart, and the run is saved in `G:\Gurbani App Data\audio-audit\radio-play.txt` (`RADIO_OUT`).

## The failures

### Library (12) — they play at their own level and stay in the list

| Id | Heading / artist / title | Why |
| --- | --- | --- |
| 6a0404379e3d, c383ce1e7be6, cc69c3f8decf, dd6e47ca9e98 | Katha and Vichar / Giani Thakur Singh Ji / Brahm Da Gyan Part-02 (four listings) | 404 Not Found |
| 282f8ad5ca26 | Katha and Vichar / Giani Thakur Singh Ji / Anand Sahib Viakhya Part 11 | 404 Not Found |
| 92508a50599d | Kirtan and Shabads / Nirmal Singh Khalsa / Bhai Nirmal Singh Khalsa - GurmatChanan.com | 404 Not Found |
| 481ba7a279e9, 3940539ea3e3 | Kirtan and Shabads / Bhai Gurmeet Singh Shaant / CD 160) - Track 07, Track 08 | The stream ends at 547 of 871 s, 137 of 544 s |
| 3b313f203c2e | Kirtan and Shabads / Harjinder Singh / Sawal Sunder Ramaiya | Ends at 571 of 721 s |
| 8c96e846fefa | Kirtan and Shabads / Ravinder Singh / Jaahar Peer Jagat Guru Baba | Ends at 26 of 588 s |
| b6b6c10023a0 | Dhadi and Vaaran / Kavishr Jarnail Singh Sabhrawa / Parsang Bibi Rajni | Ends at 1,427 of 3,099 s |

One of the 12 (an MP3 that did not decode) was removed from the app on 3 Dec 2026 as damaged, so 11 are listed.

**31 December 2026:** 3b313f203c2e, 8c96e846fefa and 6a0404379e3d now play a whole copy of the same recording
(backend/librarymended.js). The working copies of 282f8ad5ca26 and 92508a50599d were in the Library all along
(94b53aa0a116, db34a4b12c47), so those two and the three other Brahm Da Gyan rows are only to be hidden, and
b6b6c10023a0 too: its whole recording is in Dhadi Vaar (YouTube).

In the app a 404 track shows "Couldn't play" with Retry (seen in the sample), and continuous play skips it (at most 3
in a row, then it stops and says so; `test:player-web`). A cut-short file plays until it ends early, then moves on. Nothing was deleted
or changed: **the owner decides** whether to hide these rows in the dashboard (Library, Shown = no) or ask SikhLive.com.
A correct source could not be established for any of them.

### SGPC live kirtan (3 rows, shown): ffmpeg fails, the app plays

`https://live.sgpc.net:8442/;`, `:8443/;`, `:8444/;`: Windows reports the certificate chain as "issued by an authority
that is not trusted" (the server does not send its intermediate certificate). Chromium fetches the missing certificate
itself, so all three played in the app. **Risk, not tested**: Android does not fetch missing intermediates, so on an
Android phone these three may fail with "Couldn't play". The certificate check was not bypassed. The fix is on SGPC's
side (send the full chain); the app's other SGPC entry opens SGPC on YouTube.

### Hidden SikhNet channels (7 rows, hidden): 404

Takhat Sachkhand Sri Hazur Sahib, Dasmesh Darbar, Sri Guru Singh Sabha Malton, Guru Nanak Dwara, Sikh Community
Gurdwara, Khalsa Care Foundation, Sikh Temple Riverside: their SikhNet proxy streams answer 404. They are hidden (not
24 hours), so the app does not offer them.

## Not covered

- A phone: playback, background play and the lock screen were not tried on a device.
- Duration and identity: the Library check decodes every file to its end and compares the length the file reports.
  Where ffmpeg can only estimate the length from the bit rate (common for MP3s without a header), the length check is
  skipped, and up to 3% (5 s) short is accepted, so a stream cut short there would still count: "4,054" means decoded
  with no error, not proven whole. It does not listen to check that the recording is the one the title names.
- Short clips: since the review a decode under 5 s fails (a "file removed" placeholder); all 159 decoded items passed
  with 15 s or more. A live stream sending silence would still pass.
- A changed address is checked again on the next run, and results for rows no longer listed are dropped (review).
- Bundled sounds (harmonium samples, Learn clips) are part of the app build, not links; they load in the smoke test.
