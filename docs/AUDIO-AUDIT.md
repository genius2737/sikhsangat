# Every audio entry: does it load and play? (owner request C-2, 30 Nov 2026)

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
