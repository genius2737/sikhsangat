# Audio clean

Clearer copies of audio files the owner holds: the voice clearer, background noise lower, the voice itself untouched. It has two parts:

1. **A PC tool**, `scripts/audio-clean/audio-clean.cjs`. It runs on the owner's PC and is **never part of the server**. It reads the originals, writes cleaned copies to a separate folder, and writes a report.
2. **A review page in the dashboard**, **Audio clean (A/B)**, behind `feat_audio_clean` (a string, `on` or `off`; **off** by default). Switch it on in **App settings**. It is a dashboard page only: the phone app never uses it. While the switch is off, the menu item is hidden.

## What may be cleaned

- **Only** files the owner holds: recordings the owner has permission to use, and the app's own sounds. Put them in `L:\Gurbani App Data\audio-clean\own-audio` (subfolders are fine).
- **Never** link-only audio (kirtan, katha, radio, Library tracks, Vyakhya links, Paath audio). The tool does not download anything and has no network code. A link file or playlist in the input folder (`.url`, `.webloc`, `.m3u`, `.m3u8`, `.pls`, `.xspf`, `.asx`, `.strm`, `.txt`, `.json`, `.html`, `.csv`) is never opened, and the report lists it as `skipped`. A web address as the input folder is refused.
- Nothing is sent to, served by or stored on the server: no audio, no file names, no decisions.

## 1. Clean on the PC

Needs Node 18+ and [ffmpeg](https://ffmpeg.org/) with `ffprobe` on the PATH (or set `FFMPEG` and `FFPROBE` to their full paths). On Windows: `winget install Gyan.FFmpeg`.

```
node scripts/audio-clean/audio-clean.cjs
node scripts/audio-clean/audio-clean.cjs --in "L:\Gurbani App Data\audio-clean\own-audio" --out "L:\Gurbani App Data\audio-clean\clean"
node scripts/audio-clean/audio-clean.cjs --force      # make the copies again
```

`npm run audio-clean` runs the same. Defaults: in `L:\Gurbani App Data\audio-clean\own-audio`, out `L:\Gurbani App Data\audio-clean\clean`. The output folder may not be the input folder or inside it. The first run makes the usual input folder and asks you to fill it.

- **Originals are only read.** They are never changed, moved or overwritten. The tool checks each original's size and time before and after reading it, and stops if one changed.
- Each copy keeps the original's path, name, format, sample rate and channels (`.wav`, `.mp3`, `.m4a`, `.aac`, `.flac`, `.ogg`, `.opus`).
- A copy is first written as `name.cleaning.ext`, checked, then renamed. A half-made file is never left behind.
- A second run keeps the copies made earlier (and measures them again for the report); `--force` makes them again.

### The chain (the whole of it)

| Step | Setting | Why |
| --- | --- | --- |
| `highpass` | 80 Hz | Rumble, hum and handling noise under the voice |
| `lowpass` | 12 kHz | Hiss above the voice |
| `afftdn` | `nr=10:nf=-50` (10 dB, light) | Steady background noise |
| `loudnorm` | `I=-16:TP=-1.5:LRA=11`, two pass, `linear=true` | One gain for the whole file to about -16 LUFS; the dynamics stay |

**No pitch, speed, tempo, formant or voice effects.** `filterChain` allows only these four filters and refuses anything else (for example `atempo`, `asetrate`, `rubberband`, `aresample`, `vibrato`, `chorus`, compressors, `arnndn`); the test checks it. The sample rate is set back to the original's on output (loudnorm works at 192 kHz inside), which does not change pitch or length.

### The safety check (per file)

A cleaned copy is kept only if both hold:

- **Length** within **0.5 percent** of the original.
- **Voice band kept**: the voice band's (300 to 3400 Hz) share of the whole sound did not drop by more than **1 dB**. Cleaning should raise it (less noise around the voice); a drop means the voice itself was touched.

Otherwise the copy is deleted, the report says `rejected` with the reason, and the original is the one to keep. A file ffmpeg cannot read is `failed`, with the same advice.

### The report

`L:\Gurbani App Data\audio-clean\clean\audio-clean-report.csv`, one row a file:

| Column | Meaning |
| --- | --- |
| `file` | Path inside the input folder |
| `status` | `cleaned`, `rejected` (safety check), `failed` (not readable), `skipped` (link-only or not audio) |
| `reason` | Why, for anything but a fresh clean copy |
| `duration_before_s`, `duration_after_s`, `duration_change_pct` | Length and its change |
| `loudness_before_lufs`, `loudness_after_lufs` | Integrated loudness (EBU R128, from loudnorm's measurement) |
| `noise_floor_before_db`, `noise_floor_after_db` | The quiet tenth of the 100 ms RMS windows (dBFS), digital silence left out |
| `voice_band_before_db`, `voice_band_after_db` | RMS of the 300 to 3400 Hz band (dBFS) |
| `voice_share_change_db` | The safety check's number: voice band against the whole sound, after minus before |
| `noise_gap_change_db` | How much further the sound now stands above its noise floor (loudness minus noise floor, after minus before). Positive is clearer. |
| `clean_copy` | Path of the cleaned copy inside the output folder (only for `cleaned`) |

## 2. Review in the dashboard (A and B)

1. Switch on **Audio clean** in App settings. **Audio clean (A/B)** appears in the menu.
2. **Originals folder…**: pick `L:\Gurbani App Data\audio-clean\own-audio`. **Cleaned folder…**: pick `L:\Gurbani App Data\audio-clean\clean` (it holds the report).
3. Each row shows the report's numbers, an **A** player (the original) and a **B** player (the cleaned copy). **Switch A / B here** carries on in the other one from the same moment. Starting one player pauses every other (and the dashboard's player bar).
4. **Approve** (keep the cleaned copy) or **Reject** (keep the original) each cleaned file. A second press clears it. Rejected, failed and skipped files have nothing to decide.
5. **Download decisions** saves `audio-clean-decisions.csv` (`file,decision,decided_at`).

The folders are opened from the PC in the browser and played from local `blob:` addresses; nothing is uploaded. Decisions are kept in this browser only (localStorage, `ss-audio-clean-decisions`) until downloaded; **Clear decisions** forgets them. The dashboard's CSP allows `media-src blob:` for this; `connect-src` is unchanged.

## 3. Apply the decisions on the PC

```
node scripts/audio-clean/audio-clean.cjs apply audio-clean-decisions.csv [--out "L:\Gurbani App Data\audio-clean\clean"]
```

Each **rejected** copy moves to `L:\Gurbani App Data\audio-clean\clean\rejected\` (same subfolders); **approved** copies stay where they are. Only audio files inside the output folder are ever moved: a path outside it (`..`), a link file or a file in `rejected\` is refused. Originals are never touched.

## Feature check

A row for `feat_audio_clean`, marked "In this dashboard", with no API: the files never reach the server.

## Pilot: SikhLive recordings, lightest setting (30 Nov 2026)

The owner has permission to download and edit the SikhLive.com recordings; 50 pilot files are in
`G:\Gurbani App Data\audio-library\files` (record: `pilot-record.csv`). Ten varied ones were tried with this tool's chain
at its lightest. **Not done until the owner approves**: more files, publishing, or any change to what the app plays.

    node scripts/audio-clean/pilot.cjs --lib "G:\Gurbani App Data\audio-library" --id <id> [--id ...]
    node scripts/audio-clean/pilot.cjs --lib "G:\Gurbani App Data\audio-library" --borderline --id <id> [--id ...]
    node scripts/audio-clean/pilot-page.cjs --lib "G:\Gurbani App Data\audio-library"

How each file is decided (measured, `scripts/audio-clean/pilot.cjs`):

- **Noise**: afftdn at nr 6, 9, then 12 dB (its noise floor set to the file's own quiet level), tried on two 60 s
  excerpts. The lightest that lowers the quietest moments by 3 dB or more, without moving the music's middle level by
  1.5 dB, is used. If even 12 does not, the file has **no real noise and is left unchanged** (no copy). On pure pink
  noise this method lowers it 3 to 6 dB, so it does find steady hiss.
- **Low-pass 12 kHz**: only where the band above 12 kHz is hiss. On every 32 kHz+ file here that band was sound (17 to
  26 dB louder in the music than in the pauses), so the low-pass is **left out**. Note: the tool's low-pass is a gentle
  2-pole filter; on these files it took only 2 to 3 dB off the sound above 12 kHz. That is a small loss of "air"; the
  page has the same 30 s with and without it, for the ear. Files sampled at 24 kHz or less have nothing above 11 to 12
  kHz, so it never applies to them.
- **High-pass 80 Hz**: only for rumble; here the low band was always part of the sound (voice, tabla), so it is left out.
- **Level**: two-pass loudnorm to **-19.5 LUFS** (the app's even-volume target), linear (one gain for the whole file).
- The tool's safety check (length within 0.5 %, voice band share within 1 dB) on every copy.

**Result (10 files: kirtan, a female ragi, paath, katha old and new, dhadi, a 76 s old recording)**:

| id | what | decision |
| --- | --- | --- |
| 1471e08d89c8 | Paath, Anand Sahib (22 kHz, 40 kbps) | **cleaned**: nr 6 (lightest), quiet moments -40.9 to -44.4 dBFS, level -17.3 to -19.5 LUFS, voice band share +0.0 dB, length +0.003 % |
| ad9dbe6678f4 | Bakshish Singh (Puratan), old, 76 s | unchanged (nr 12 moved the pauses 0.8 dB) |
| 751d35706b5b | Giani Thakur Singh, katha, 24 kbps mono | unchanged, **borderline** (1.4 dB): 30 s pair for the ear |
| 0833d1208259 | Lakhvinder Singh, 320 kbps | unchanged (0.3 dB) |
| 8e98a61384e2 | Jagjit Singh, 205 kbps | unchanged (0.4 dB) |
| 49c349e20ad6 | Baljit Kaur Khalsa | unchanged (0.8 dB) |
| a541d5c4542d | Professor Zorawar Singh | unchanged, **borderline** (1.6 dB): 30 s pair |
| 62603da487d0 | Giani Krishan Singh, katha | unchanged, **borderline** (1.6 dB): 30 s pair |
| 99af91ce2ca1 | Charan Singh Alamgir, dhadi | unchanged (0.2 dB). Very loud (-3.5 LUFS), probably clipped when made: cleaning cannot undo that; the app evens its level when it plays |
| 40722ea617b8 | Saroop Singh Kadiana, dhadi, mono | unchanged (0.3 dB) |

Originals checked byte for byte (sha1) before and after: unchanged. Output, all in
`G:\Gurbani App Data\audio-library\cleaned`: the cleaned copy, `lowpass-check\` (6 pairs), `borderline-check\` (3 pairs, both at
-19.5 LUFS so only the noise reduction differs), `pilot-report.json` / `.csv`, and **`compare.html`**: open it from the
folder. Original and cleaned continue from the same point when switched (Space flips); loudness matching is on by
default; your choice per file (keep cleaned, keep original, not sure, or "needs cleaning after all") is kept in the
browser and downloads as a CSV.

**Limits**: noise is judged in the quietest moments; steady noise under continuous singing with no pauses can be missed
(hence the borderline pairs). Nothing was judged by a person listening. The cleaned copy is re-encoded (mp3, VBR q2) at
the original's sample rate.

## Files

- `scripts/audio-clean/audio-clean.cjs`: the PC tool (zero dependencies; ffmpeg does the audio).
- `backend/audiocleanpage.js`: the page's report reader, A and B pairing and decisions file, inlined into `/admin`.
- `backend/admin.html`: the **Audio clean (A/B)** page.
- `backend/server.js`: the switch, the inlining and `media-src blob:`. No route: the server has nothing to do with the audio.
- `backend/adminpreview.js`: the Feature check row.

## Tests

`npm run test:audio-clean`:

- `scripts/audio-clean/audio-clean.test.cjs`: the chain and the refused filters, link-only files never opened, no network code, reading ffmpeg's output, the safety check, the report, and, when ffmpeg is installed, a real run on generated files: originals byte for byte the same, copies the same length, sample rate and channels, clearer, a forced rejection deleting the copy, and `apply`.
- `backend/audioclean.test.js` (also in `npm test --prefix backend`): the page reads the tool's report and writes the file `apply` reads; the switch is off by default and not MVP; the CSP; no audio clean route on the server; the page never uploads.
- `backend/audioclean.browser.test.mjs`: headless Chromium: the folders open, A and B play under the real CSP, Switch A / B, Approve and Reject, the download, nothing sent to the server, no console errors, phone width. `AUDIOCLEAN_SKIP_BROWSER=1` skips it.
