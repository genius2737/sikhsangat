# Play fix: result (24 Dec 2026)

Branch `feature/play-fix`. Every claim below was checked by running something from this PC; where something could not be checked, it says so.

## 1. SikhNet Play pages show "could not be read just now / Try again"

**Not reproduced.** I could not make this fault happen from this PC, the live servers on it, or the owner's public site.

What was run (all read-only, scripts in `scripts/`):

| Check | Result |
| --- | --- |
| `probe-play-read.js`: real GETs of SikhNet Play pages, same request as `backend/pageaudio.js` | 200 from Cloudflare, `__NEXT_DATA__` present, recordings read (Simran, Ek Onkar / Ikoankaar tracks) |
| 108 Times Chaathr Chakr Varathee track (full slug `...-protection-strength-courage-fearlessness-repeat`) | 200, 6 recordings. The short slug `108-times-chaathr-chakr-varathee` is a real 404 on SikhNet (the app answers "gone", not the failure text) |
| 60 seed track pages (every 12th of `sikhnet_play_links.json`), fresh reads | 60 of 60 ok |
| `probe-live-vs-local.js` against `127.0.0.1:4101` (16 pages: tracks, Simran and Ek Onkar tracks, artist, artist tracks, album, collection) | live and this checkout give the same answer on every page |
| `probe-public.js` and `probe-live-view.mjs` against the public worker, in headless Chromium after skipping onboarding | `/view?url=` for the 108 Times track and for `artist/.../tracks` (221 recordings) shows the Recordings list, no error |

**Is the live server running old code because port 4101 was in use?** Not as far as I can tell. `probe-live-ports.js`: ports 4100 and 4101 both answer, both with config version 1798071291729 and `feat_sikhnet_links` on, and both return 200 for the 108 Times page. Ports 4000 and 4001 refuse connections. The folder `L:\Gurbani App Data\overnight\live-logs` is outside the folders this session may read, so I could not read the server log itself. **Please check it for an EADDRINUSE line.**

**Does SikhNet refuse automated reading?** Not seen. Every request returned 200 with the page data. Nothing was worked around. If SikhNet ever answers 403 or 429, the reader treats that as a failure and does not ask again (new test in `backend/pageaudio.test.js`). The site has no embeddable player for a track page that I could use, so no fallback was needed.

**Found and fixed, real but small:**

1. SikhNet Play links to `/artist/<name>/albums` (the artist's "all albums" list). The reader refused that shape (400) while `/tracks` was accepted. Both the backend (`readable`) and the app (`recordingsPage` in `src/pageaudio/logic.ts`) now accept it, and it reads as a list of album folders. Tests added in `backend/pageaudio.test.js` and `src/pageaudio/logic.test.mjs`. Before, the website showed its "cannot be shown inside the app" card for those links.
2. The real reason for a failed read was thrown away. `backend/pageaudio.js` now logs `[page-audio] could not read <page>: <reason>` to the server log (never to the visitor), so the next failure can be traced.

**What I did not do:** an automatic retry. I tried one; it broke an existing test that counts fetches after a failure, and I do not loosen tests. It was also not tied to a reproduced fault. If the live log shows dropped connections, a retry should be added together with the test change, as a decision.

## 2. Amritvela Trust SoundCloud and Apple Music open outside

**Already in the app in this code, and confirmed on the public site.**

- `probe-embed-plan.mjs`: all 40+ SoundCloud and Apple Music links in `live-data/amritvela_links.json` plan as `embed` on both the website and phones (SoundCloud `w.soundcloud.com/player`, Apple Music `embed.music.apple.com`).
- `probe-embed-open.mjs` on the public site: `/view?url=` for an Apple Music song and for a SoundCloud set each hold one official player frame and open no new tab and no navigation away.
- No code in `app/` or `src/` calls `Linking.openURL` or `window.open` (a test, `scripts/links/no-direct-open.test.mjs`, enforces it). The frames are sandboxed without popups or top navigation.

So I made no code change here. If the owner still sees one open outside, it is either an older build or the provider's own link inside its player (SoundCloud's logo, Apple's "Open in Music"), which is blocked by the frame sandbox on the website; please tell me the exact row and the device so I can reproduce it.

## 3. The two Bhai Gurdas Ji Vaaran folders, and Bhai Nand Lal Ji

The Granths screen has three separate BaniDB sources, and they are different works, so nothing was merged:

| Source | Folder name | Contents (checked on the public site) |
| --- | --- | --- |
| B | Bhai Gurdas Ji Vaaran | the 40 Vaaran of Bhai Gurdas Ji |
| S | Bhai Gurdas Singh Ji Vaaran | 28 Vaaran, a different work by Bhai Gurdas Singh Ji |
| N | Bhai Nand Lal Ji Vaaran | shabads grouped in numbered sections (Section 1, 2, ...), writer "Bhai Nand Lal Ji" |

The app screens already name N as "Bhai Nand Lal Ji Vaaran". The one place that did not was the shabad-source label list used by Kirtan Pothi (`backend/pothi.js`, `src/pothi/logic.ts`, `docs/KIRTAN-POTHI.md`): it read "Bhai Nand Lal Vaaran". It now reads "Bhai Nand Lal Ji Vaaran". I did not find a stored folder in `live-data` that is named "Bhai Gurdas Ji Vaaran" but holds Bhai Nand Lal Ji; if the owner means a screen I have not found, please send its path.

### Official audio, pending owner approval

17 SikhNet Play track pages were added to `src/data/seed/paath_links.json` (section Paath, group "SikhNet Play: Vaaran, Bhai Nand Lal Ji and Dasam Bani") by `scripts/add-play-fix-rows.js`, which first really reads each page and adds a row only when it answers with recordings (17 of 17 did):

- Bhai Gurdas Ji Vaaran: 2 (Bhai Gurcharan Singh Fakar).
- Bhai Nand Lal Ji: 3 (a full recording by Sant Sujan Singh, and two ghazal recordings of his writing).
- Bachittar Natak: 3 (Giani Bhai Mehtab Singh, Giani Partap Singh, selections by Nihung Santhia).
- Other Dasam banis: Chandi Di Vaar (3), Akaal Ustat (2), Jaap Sahib, Giaan Parbodh, Chaubis Avtar, Raam Avtar (selections).

Every row is `status: needs review`, license "owner to ask": **kept for the owner, not shown in the app** until the owner sets it to shown. No approval status was changed. When shown, each opens in the app's own Recordings screen (`/view`), which plays the audio inside the app. Nothing was downloaded or uploaded. I judged the rows by SikhNet's own titles only; I have not listened to them, so the owner should check that each is a recitation or kirtan and not a talk (the Sant Sujan Singh "full recording" in particular).

The existing per-bani audio list (`bani_audio.json`) is keyed by BaniDB bani number, and BaniDB has no bani number for Bachittar Natak or the Vaaran (they are page ranges of a source), so those could not go there. I did not invent numbers.

The seed rows reach a server that already has data only through the dashboard's link-list seeding; the live `paath_links.json` was not touched (read only).

## Checks

- `npm run typecheck`: passes.
- `cd backend && npm test`: all suites pass except two source-text checks, `scripts/test-audit83.mjs` and `src/paath/audio.test.mjs`. They look for text in `src/listen/NowPlaying.tsx` and the Paath audio bar, files this branch did not touch, so the failures are not from this work (I did not re-run them on the base commit to prove it).
- New or extended tests: `backend/pageaudio.test.js` (68 checks), `src/pageaudio/logic.test.mjs` (9).
- No test was deleted, skipped or loosened.

## Scripts added (read-only unless stated)

`probe-play-read.js`, `probe-play-slugs.js`, `probe-embed-plan.mjs`, `probe-embed-open.mjs`, `probe-sikhlive-folders.js`, `probe-page-text.mjs`, and `add-play-fix-rows.js` (writes the seed rows). `probe-sikhlive-folders.js` reads many pages in a row and hits the reader's own per-visitor limit (503); do not run it with a large depth.
