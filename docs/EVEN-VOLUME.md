# Even volume (owner request B, 29 Nov 2026)

Recordings in the Library were made at very different levels. Even volume turns the loud ones down so a list plays
at about the same level. It is a switch in the Volume panel, **on by default**, saved on the phone.

## What is measured, and how

- Every **approved** Library recording (the ones the app plays): 4,066 of 4,779. The 713 Sikh Songs that are not
  approved are not played in the app, so they are not measured.
- Tool: ffmpeg 9 `ebur128` filter (EBU R128): integrated loudness in LUFS, loudness range, true peak in dBFS.
- Each recording is **streamed from its own link for measuring only**. ffmpeg writes no audio anywhere (`-f null`).
  Nothing is downloaded, kept, re-encoded or re-hosted. Only the numbers are kept.
- Runs on the owner's PC with the project's PowerShell workflow (`scripts/workflow/workflow.ps1`): resumable, at most 2
  retries per recording, a stop flag, a log and a report. ffmpeg runs at below-normal priority. The run's files are on
  G: (`G:\Gurbani App Data\loudness-run`).
- A stream that ends early (it read less than 97% of the length it reported, and more than 5 s short) counts as a
  failure and is retried. It does not get a number. A length that ffmpeg only estimated from the MP3 bitrate is not
  used for this check.

```
powershell -ExecutionPolicy Bypass -File scripts\loudness\loudness.ps1 -Action Run      # start or resume (hidden)
powershell -ExecutionPolicy Bypass -File scripts\loudness\loudness.ps1 -Action Status   # running? counts
powershell -ExecutionPolicy Bypass -File scripts\loudness\loudness.ps1 -Action Stop
powershell -ExecutionPolicy Bypass -File scripts\loudness\loudness.ps1 -Action Collect  # report + DATA_DIR\loudness.json
```

`Collect` refuses to write `loudness.json` while any approved recording is still unmeasured, because a part-way run
goes artist by artist and is not a fair sample. Pass `--partial` to `collect.cjs` to write a provisional file anyway;
the file then says `provisional: true`.

### Speed and load (measured)

- Test batch: 20 recordings in 58 s, 0 failures.
- Full run: started 2026-11-29 17:51:39, finished 22:37:42 (4 h 46 min, about 14 a minute on average; the early
  pace of 22 a minute fell as longer katha recordings came up). 4,054 measured, 12 failed after 3 tries each.
- Network: about 16 Mbit/s while measuring (Windows counter, 18:05). The owner's live backend on port 4000 answered
  in 2 to 8 ms during the run. ffmpeg reads each stream as fast as the site sends it. If that is too much for the
  connection, stop the run and add a pause between items.

## The rule

- **Turn down only.** gain = min(1, 10^((target − loudness) / 20)). A recording quieter than the target plays at its
  own level. Nothing is ever made louder than it was recorded, so no clipping is added.
- Lowest gain is 0.05 (−26 dB). A recording with no usable loudness (−60 LUFS or lower) plays at its own level.
- The gain is multiplied with the person's own Volume level and, in karaoke, with the Track and My voice levels. The
  voice also gets the track's gain, so Track and My voice keep the balance the sliders show.
- **Target**: the 10th percentile of the measured integrated loudness, rounded down to 0.5 LU, never below −24 LUFS.
  This means about 9 in 10 recordings can reach it. The server only accepts a target between −30 and −10 LUFS, so
  a mistyped number cannot make everything nearly silent.

### Final spread (Collect, 30 Nov 2026 01:28; `loudness.json` is final, not provisional)

| | LUFS |
| --- | --- |
| Quietest | −36.4 |
| 10th percentile | −19.2 |
| Median | −15.0 |
| 90th percentile | −10.0 |
| Loudest | +0.9 |

Counts: Library 4,779; not approved (not played, not measured) 713; approved 4,066; **measured 4,054; failed 12;
not measured 0.**

**Target −19.5 LUFS.** 3,693 recordings are turned down to it, 14 are already at it, and **347 are too quiet to reach
it** and play at their own level (29 of them more than 6 LU below). None needs more than the 0.05 floor. 2,065 have a
true peak above 0 dBFS: they clip in the recording itself, and turning them down does not remove that. The loudest
ones (+0.2 to +0.9 LUFS, true peaks up to +11.7 dBTP) are heavily clipped Dhadi recordings.

So: **4,054 of the 4,066 approved recordings have a number, and 3,707 of them (91%) play at the same level. They are
not all even:** the 347 too-quiet ones and the 12 failed ones are not. The full list of the 347 (id, loudness,
heading, artist, title) is in `G:\Gurbani App Data\loudness-run\loudness-report.md`.

#### The 12 that failed (3 tries each)

| Id | Heading | Artist | Title | Why |
| --- | --- | --- | --- | --- |
| 6a0404379e3d | Katha and Vichar | Giani Thakur Singh Ji | Brahm Da Gyan Part-02 | 404 Not Found (dead link) |
| c383ce1e7be6 | Katha and Vichar | Giani Thakur Singh Ji | Brahm Da Gyan Part-02 | 404 Not Found |
| cc69c3f8decf | Katha and Vichar | Giani Thakur Singh Ji | Brahm Da Gyan Part-02 | 404 Not Found |
| dd6e47ca9e98 | Katha and Vichar | Giani Thakur Singh Ji | Brahm Da Gyan Part-02 | 404 Not Found |
| 282f8ad5ca26 | Katha and Vichar | Giani Thakur Singh Ji | Anand Sahib Viakhya Part 11 | 404 Not Found |
| 92508a50599d | Kirtan and Shabads | Nirmal Singh Khalsa (Hazoori Ragi Amritsar) | Bhai Nirmal Singh Khalsa - GurmatChanan.com | 404 Not Found |
| 481ba7a279e9 | Kirtan and Shabads | Bhai Gurmeet Singh Shaant | CD 160) - Track 07 | Stream ended at 547 of 871 s |
| 3940539ea3e3 | Kirtan and Shabads | Bhai Gurmeet Singh Shaant | CD 160) - Track 08 | Stream ended at 137 of 544 s |
| 3b313f203c2e | Kirtan and Shabads | Harjinder Singh | Sawal Sunder Ramaiya | Stream ended at 571 of 721 s |
| 8c96e846fefa | Kirtan and Shabads | Ravinder Singh (Hazoori Ragi Sri Darbar Sahib Amritsar) | Jaahar Peer Jagat Guru Baba | Stream ended at 26 of 588 s |
| b6b6c10023a0 | Dhadi and Vaaran | Kavishr Jarnail Singh Sabhrawa | Parsang Bibi Rajni | Stream ended at 1,427 of 3,099 s |

One of the 12 (an MP3 that would not decode) was removed from the app on 3 Dec 2026 as damaged, so 11 are listed. The
counts and numbers above are those of the 30 Nov run.

The 6 dead links will not play in the app either. The 5 cut-short streams ended at the same point on all 3 tries,
so the files on the site are probably damaged or shorter than their headers say. Options for the owner: hide those
rows in the dashboard, or ask the site. They play at their own level.

### Real-recording check (30 Nov 2026)

`node scripts/loudness/real-tracks.mjs <backend> <id>...`: this branch's backend on a spare port (4311) with a copy of
the data, the web build in Chromium playing the real streams, Volume 100%, Even volume on. ffmpeg then measures the
first 90 s at the gain the app set, streaming and keeping nothing.

| Recording | Measured | Gain set by the app | First 90 s as recorded → as heard |
| --- | --- | --- | --- |
| Kavishr Kewal Singh Mehta: Neele Da Shah Aswar (loudest) | +0.9 LUFS | 0.095 (10%) | +1.3 → −19.1 LUFS |
| Joga Singh Jogi: Dasti Da Mull (90th percentile) | −10.0 LUFS | 0.335 (34%) | −11.9 → −21.4 LUFS |
| Bhai Avtar Singh Jee: Asa Ki Var 1 (very quiet) | −31.7 LUFS | 1.0 (left alone) | −31.8 → −31.8 LUFS |

All 3 streams were really playing (time moving, not muted). The panel said "turned down to 10% / 34% to match the
others (-19.5 LUFS)" and, for the quiet one, "quieter than the others … It cannot be made louder here." A 90 s
opening is not the whole recording, so it lands near the target, not exactly on it. Heard in Chromium on the PC, not on
a phone, and not by a person.

**The owner's live backend (port 4000) runs older code without `/api/loudness`, so even volume is not active in the
owner's app until this branch is merged and the backend restarted.** `loudness.json` is already in the live DATA_DIR.

**The app never claims that all tracks are even.** The panel says what was
done for the recording playing now, for example "Measured at -12.0 LUFS: turned down to 45% to match the others
(-19 LUFS).", "This recording has not been measured yet, so it plays at its own level.", "Measured at -22.0 LUFS:
quieter than the others (-19 LUFS). It cannot be made louder here." or "Its numbers could not be fetched (offline or
no answer), so it plays at its own level."

## In the player

- The player asks the server `GET /api/loudness/<id>` when a Library recording starts. It also asks ahead for the
  next and previous recordings in the list. The answers are kept for the session.
- While the answer is awaited (at most 1.5 s) the recording is held silent, so a loud one never starts loud and then
  drops. After 1.5 s, or offline, it plays at its own level and the panel says so.
- Served only while the Library or the Kirtan library is switched on.

## What cannot be evened out

| What | Why |
| --- | --- |
| Radio stations and live streams | Live; there is no whole recording to measure |
| Embedded players (YouTube, SoundCloud, a station's own frame) | Their sound is inside their frame; the app can only set their own volume control |
| Recordings not measured yet, or that failed | No number; they play at their own level |
| Paath audio list (`bani_audio`, 9 rows) | Official pages, not audio files; permission pending |
| Listen tab kirtan links to official sites (`kirtan`, 10) | Official players, outside the Library |
| Learn clips, Voice Tutor, harmonium, Affirmations | Not Library recordings; harmonium and Affirmations keep their own sound settings |
| iPhone and iPad browsers | Safari ignores volume settings on the web, so only Mute works there (the panel says so) |
