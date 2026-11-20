# Paath audio (`feat_paath_audio`)

Listen to a bani on its owner's official player, and follow its text line by line. Behind the switch
`feat_paath_audio`, **off by default**, value `on` or `off` (a string, like the other switches). It is not an MVP switch.

**Audio is never downloaded, stored or proxied** by the server or the app. A row is only a link to the official page or
player (SikhNet Play, Amritvela Trust, the reciter's official channel), with the reciter and the source named. The app
opens it with `Linking.openURL`; the dashboard plays it straight from the source in the browser.

## Data: the `bani_audio` list

Dashboard list **Paath audio** (`backend/paathaudio.js`, collection `bani_audio`, stored like the others in
`DATA_DIR/bani_audio.json`, seeded from `src/data/seed/bani_audio.json`).

| Field | Notes |
|---|---|
| `title` | as the official page names it |
| `baniId` | the BaniDB bani id (`GET https://api.banidb.com/v2/banis`): 2 Japji, 4 Jaap, 6 Tav-Prasad Savaiye, 9 Chaupai, 10 Anand, 21 Rehras, 23 Kirtan Sohila, 31 Sukhmani Sahib, 36 Dukh Bhanjani, 13 Chandi di Vaar, ... |
| `artist` | reciter or jatha |
| `language` | `pa`, `hi` or `en` (the recording's language), `pa` by default |
| `url` | `https://` only: the official page or player |
| `credit` | shown in the app, e.g. "SikhNet Play" |
| `permission` | `pending` (default, not shown) or `approved` |
| `permissionNote` | dashboard only, never sent to the app |
| `lineTimes` | optional: when each line starts in this recording (seconds or m:ss, one per line or comma separated, ascending) |

Public API: `GET /api/bani_audio` and the `bani_audio` key of `/api/content` carry **approved rows only**, without
`permission` and `permissionNote`, with `baniId` and `lineTimes` as numbers (`publicView`). The dashboard reads every
row from `/api/admin/bani_audio` (the list is `private`). The list can be reordered; the app keeps that order.

### Seed (checked 2026-11-20, all pending)

Only pages whose official SikhNet Play page was opened and checked are seeded. All are **pending**: the owner asks for
the permissions, then presses Approve.

| Bani | Reciter | Page |
|---|---|---|
| Japji Sahib (2) | Chardikala Jatha | play.sikhnet.com/track/japji-sahib-0 |
| Jaap Sahib (4) | SikhNet playlist | play.sikhnet.com/playlist/jaap-sahib-30 |
| Chaupai Sahib (9) | SikhNet playlist | play.sikhnet.com/playlist/chaupai-sahib-2 |
| Anand Sahib (10) | SikhNet playlist | play.sikhnet.com/playlist/anand-sahib-7 |
| Rehras Sahib (21) | Bibi Jaskiran Kaur | play.sikhnet.com/track/rehraas-sahib |
| Kirtan Sohila (23) | Bibi Jaskiran Kaur | play.sikhnet.com/track/kirtan-sohila-9 |
| Sukhmani Sahib (31) | Bhai Ragbhir Singh | play.sikhnet.com/track/sukhmani-sahib-0 |
| Sukhmani Sahib (31) | Bhai Gurpreet Singh (Amritvela Trust) | play.sikhnet.com/track/sukhmani-sahib-path-mata-ji-22oct2020-day3-chaliya-2020 |
| Sukhmani Sahib (31) | Bhai Nazar Singh (3 parts) | play.sikhnet.com/album/sukhmani-sahib-1 |

Not seeded, because no official page could be checked: Tav-Prasad Savaiye, Dukh Bhanjani, Chandi di Vaar and the other
Dasam Bani and remaining banis. Add them in the dashboard once you have an official page (and the permission).

## Dashboard

Paath audio list: Add, Edit, Delete, reorder, a Permission filter, and on every row:

- **Play**: `backend/adminplay.js` `playInfo('bani_audio')`. A direct audio file streams in the browser's own player; a
  YouTube video shows in YouTube's official embed (`autoplay=0`); any other page opens at the source (Open source).
- **Preview**: the row as the app shows it, with "Pending: not shown in the app" until it is approved.
- **Approve** toggle: asks once, then saves the row as `approved` (or back to `pending`) through the normal edit check.

App settings has the switch; the Feature check page has a row for it (`/api/bani_audio`).

## App

- **Listen** (`src/paath/components.tsx` `ListenPanel`): above the text of every bani (`app/bani/[id].tsx`), one row per
  approved recording: title, reciter and credit; a tap opens the official page or player. With none, it says so and
  points to Follow along. A language picker switches the labels between Punjabi, English and Hindi (kept on the phone).
- **Paath audio screen** (`app/paath/index.tsx`, in More while the switch is on): every approved recording, in the same
  folders and order as the bani sources work (`feature/bani-sources`, `src/sources/logic.ts`): Nitnem (daily order),
  Sukhmani Sahib, Dasam Bani, Vaaran, Baarah Maha, then Other banis, Saloks, Banis by raag and Savaiye in BaniDB order.
  Each bani has Read (the bani reader, with Follow along) and Listen.
- **Karaoke**, in this order (`karaokeMode` in `src/paath/logic.ts`):
  1. **Word sync**: where a Library recording of the bani has word timings, the reader's existing audio bar lights the
     text word by word (graded A or B timings only, `src/library/ReaderAudio.tsx`, needs `feat_library`). Follow along
     then stays out of the way and says so.
  2. **This recording's timing**: an approved row whose `lineTimes` give one start for each line of the text in the
     reader. The person starts it together with the official player. It is a clock, not linked to the audio, and says so.
  3. **Follow along**: a line highlight (marigold bar) that moves at a speed the person sets, 20 to 150 words a minute
     in steps of 10 (60 by default, kept on the phone), at least 1.5 s a line. No audio needed. "Reading pace, not
     linked to any audio".
  The followed line is kept in view; a hand scroll pauses that for 5 s. Pause, Resume, From the start. Auto-scroll and
  Follow along turn each other off. A speed change keeps the same line lit.
- **Text**: the reader's own Gurmukhi, Roman and English (from BaniDB, unchanged). Labels in Punjabi, English and Hindi.
  The Punjabi and Hindi labels (`TEXT` and `FOLDER_NAMES` in `src/paath/logic.ts`) are **needs review** until a Punjabi
  and a Hindi speaker have read them.

## Local audio tools

There are none in this feature. Any tool written later that works on local audio files (for example to make line times)
must write only to `D:\Claude\paath`, never to `C:`, and nothing from that folder is ever served or committed.

## Content rules

Original code only. No Gurbani as decoration, game items or looping affirmations: Gurbani shows only as the bani's own
text in the reader, from BaniDB.

## Tests

`npm run test:paath`: `backend/paathaudio.test.js` (fields, checks, public view, seed, Play / Preview / Approve, the
endpoints) and `src/paath/logic.test.mjs` (folders, cleaning, YouTube rule shared with the dashboard, karaoke choice,
pace and timing schedules, wiring, no download code). The Feature check row is covered by `backend/adminpreview.test.js`.
