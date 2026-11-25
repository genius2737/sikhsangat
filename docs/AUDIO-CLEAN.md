# Audio clean

Clearer copies of audio files the owner holds: the voice clearer, background noise lower, the voice itself untouched. It has two parts:

1. **A PC tool**, `scripts/audio-clean/audio-clean.cjs`. It runs on the owner's PC and is **never part of the server**. It reads the originals, writes cleaned copies to a separate folder, and writes a report.
2. **A review page in the dashboard**, **Audio clean (A/B)**, behind `feat_audio_clean` (a string, `on` or `off`; **off** by default). Switch it on in **App settings**. It is a dashboard page only: the phone app never uses it. While the switch is off, the menu item is hidden.

## What may be cleaned

- **Only** files the owner holds: recordings the owner has permission to use, and the app's own sounds. Put them in `D:\Claude\own-audio` (subfolders are fine).
- **Never** link-only audio (kirtan, katha, radio, Library tracks, Vyakhya links, Paath audio). The tool does not download anything and has no network code. A link file or playlist in the input folder (`.url`, `.webloc`, `.m3u`, `.m3u8`, `.pls`, `.xspf`, `.asx`, `.strm`, `.txt`, `.json`, `.html`, `.csv`) is never opened, and the report lists it as `skipped`. A web address as the input folder is refused.
- Nothing is sent to, served by or stored on the server: no audio, no file names, no decisions.

## 1. Clean on the PC

Needs Node 18+ and [ffmpeg](https://ffmpeg.org/) with `ffprobe` on the PATH (or set `FFMPEG` and `FFPROBE` to their full paths). On Windows: `winget install Gyan.FFmpeg`.

```
node scripts/audio-clean/audio-clean.cjs
node scripts/audio-clean/audio-clean.cjs --in D:\Claude\own-audio --out D:\Claude\clean
node scripts/audio-clean/audio-clean.cjs --force      # make the copies again
```

`npm run audio-clean` runs the same. Defaults: in `D:\Claude\own-audio`, out `D:\Claude\clean`. The output folder may not be the input folder or inside it.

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

`D:\Claude\clean\audio-clean-report.csv`, one row a file:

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
2. **Originals folder…**: pick `D:\Claude\own-audio`. **Cleaned folder…**: pick `D:\Claude\clean` (it holds the report).
3. Each row shows the report's numbers, an **A** player (the original) and a **B** player (the cleaned copy). **Switch A / B here** carries on in the other one from the same moment. Starting one player pauses every other (and the dashboard's player bar).
4. **Approve** (keep the cleaned copy) or **Reject** (keep the original) each cleaned file. A second press clears it. Rejected, failed and skipped files have nothing to decide.
5. **Download decisions** saves `audio-clean-decisions.csv` (`file,decision,decided_at`).

The folders are opened from the PC in the browser and played from local `blob:` addresses; nothing is uploaded. Decisions are kept in this browser only (localStorage, `ss-audio-clean-decisions`) until downloaded; **Clear decisions** forgets them. The dashboard's CSP allows `media-src blob:` for this; `connect-src` is unchanged.

## 3. Apply the decisions on the PC

```
node scripts/audio-clean/audio-clean.cjs apply audio-clean-decisions.csv [--out D:\Claude\clean]
```

Each **rejected** copy moves to `D:\Claude\clean\rejected\` (same subfolders); **approved** copies stay where they are. Only audio files inside the output folder are ever moved: a path outside it (`..`), a link file or a file in `rejected\` is refused. Originals are never touched.

## Feature check

A row for `feat_audio_clean`, marked "In this dashboard", with no API: the files never reach the server.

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
