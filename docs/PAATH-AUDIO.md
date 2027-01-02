# Paath audio (`feat_paath_audio`)

Listen to a bani on its owner's official player or from the Library, and follow its text line by line. Behind the switch
`feat_paath_audio`, **on by default since 21 December 2026** (owner: features on once they work; it is in `MVP_ON` in
backend/server.js and `DEFAULT_CONFIG` in src/content.tsx), value `on` or `off` (a string, like the other switches).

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

Added 24 Dec 2026, all pending: 24 more official SikhNet Play track pages for 16 banis that had no audio (Shabad Hazare
Patshahi 10, Savaiye Deenan, Phunhe, Chaubole, Shastar Naam Mala, Aarti Aarta, Ardas, Akal Ustat, Salok Mahalla 9,
Ramkali Sadd, Ugardanti, Salok Sheikh Farid, Asa di Vaar and the three Ramkali Vaaran). The list, what was checked and
everything still missing (Chandi di Vaar, Dukh Bhanjani, the Bhatt and Mukhvak Savaiye, Bachittar Natak, Bhai Gurdas Ji's
Vaaran and the rest) is in [bani-audio-missing.md](bani-audio-missing.md). Add the others in the dashboard once you have
an official page (and the permission).

Added 24 Dec 2026 (second pass), all pending: 43 official SikhNet Play track pages of whole Nitnem readings by named
reciters (Bhai Harbans Singh Jagadhari, Bhai Jarnail Singh, Bhai Davinder Singh Sodhi, Bhai Ram Singh Dhupia, Bhai Gurbaj
Singh, Bhai Dalbir Singh, Bhai Harjinder Singh Srinagar, Chardikala Jatha, and four Ardas readings). Each page was opened
and its own track record matched. Tav-Prasad Savaiye has none: `src/paath/audio.test.mjs` requires bani 6 to stay empty.
See [nitnem-ragis.md](nitnem-ragis.md), which also covers the owner's own Nitnem recordings.

Added 26 Dec 2026, all pending: 14 more SikhNet Play track pages (Nitnem by Bhai Manpreet Singh Kanpuri, Bhai Surinder Singh Jodhpuri, Bhai Harbans Singh
and Bhai Ram Singh Dhupia; Akal Ustat Chaupai, Kuchaji, Suchaji and Gunvanti) and the Laavan on the Damdami Taksaal's own site. See the third pass in
[bani-audio-missing.md](bani-audio-missing.md). Since 27 Dec 2026 a server that already ran gets new starter rows of this list by itself at its next start, always pending (backend/startersync.js).

## Vaaran and Granth audio: the `granth_audio` list (27 Dec 2026)

Bhai Gurdas Ji's Vaaran, the Vaar of Bhai Gurdas Singh Ji, Dasam Bani by page, Bhai Nand Lal Ji and the Rehatname are not BaniDB banis, so
`bani_audio` cannot hold them. They have a list of their own, behind the same switch, with the same promises: links only, approved rows only.

- **Dashboard list** Vaaran and Granth audio (`backend/granthaudio.js`, collection `granth_audio`, starter rows in
  `src/data/seed/granth_audio.json`): 223 rows, every one **pending**, and nobody has listened yet. Play, Preview, Approve, Check link, a filter for
  Permission, How much and Set (one voice). With a filter or a search on, **Approve these N** (and Set these N back to pending) does all the
  rows shown in one save, with one Undo (`PUT /api/admin/granth_audio/permission`). It is never offered for the whole list.
- **What a row is a recording of** is its `place`, never its title: `B:5` Vaar 5, `B:2-3` two Vaaran, `S:1-28` the Vaar of Bhai Gurdas Singh Ji,
  `D:115-126` pages of Dasam Bani, `N:30000` and `R:31080-31090` BaniDB's shabad numbers, `bani:13` a bani, several with a comma. The form refuses
  any other. Angs of Sri Guru Granth Sahib have the Sehaj Paath and are not in it.
- `kind` (paath, sung, santhya) and `covers` (whole, part, not checked): the app says so on the row when it is sung, a lesson, only a part, or not checked.
  "Why it is this text" (`matchNote`) says what to listen for; it, `set` and the permission note never leave the dashboard.
- **In the app**: `GET /api/granth_audio`, a request of its own (not in `/api/content`), kept on the phone. On the reading page the recordings stand in
  "Listen to the paath", above the text (`src/readaudio/Recordings.tsx`, rule in `src/readaudio/granth.ts`), and Paath audio has them
  in one folded list for each granth (`GranthList.tsx`). A YouTube video plays in YouTube's own player on the page, a direct audio address in the app's
  player, a SikhNet page on the Recordings screen. "There is no recording" is said only after the server has answered.
- **New starter rows** of this list and of `bani_audio` reach a server that already has data at its next start, always pending; approvals, edits and
  deletions stay (`PERMISSION_LISTS` in backend/startersync.js).
- **Words do not light up** with these: that needs a timing run on the owner's PC, for direct audio files with permission only.
- Tests: `npm run test:granth-audio` (backend/granthaudio.test.js and src/readaudio/granth.test.mjs), and backend/startersync.test.js.

## By ragi or reciter (24 Dec 2026)

A bani a ragi sings is often filed with his kirtan (Bhai Ravinder Singh's Japji Sahib, Chaupai Sahib, Anand Sahib, Rehras Sahib and
Kirtan Sohila). `kirtanBani` in `backend/baniaudio.js` brings such a recording to the bani's page when its title is the bani
and nothing else. It stays in Kirtan too. Left out on purpose: his "Jaap" (album Main Chaare Kunda Bhaalia), which is a 5-minute simran on SikhNet, not Jaap Sahib (RAGI-VARIANTS.md).

Paath audio has a "By ragi or reciter" drop-down (a name with and without its title, "Bhai", is one person); a bani's folder has one once more than 6 people read it.

## Dashboard

Paath audio list: Add, Edit, Delete, reorder, a Permission filter, and on every row:

- **Play**: `backend/adminplay.js` `playInfo('bani_audio')`. A direct audio file streams in the browser's own player; a
  YouTube video shows in YouTube's official embed (`autoplay=0`); any other page opens at the source (Open source).
- **Preview**: the row as the app shows it, with "Pending: not shown in the app" until it is approved.
- **Approve** toggle: asks once, then saves the row as `approved` (or back to `pending`) through the normal edit check.

App settings has the switch; the Feature check page has a row for it (`/api/bani_audio`).

## App

- **On every reading page** (banis, Gutkas and Pothi Sahib, Granths, Sri Guru Granth Sahib by Ang, Sangrand, Kirtan
  Pothi): one rule, `src/readaudio/logic.ts`, finds the recordings of what is on the page.
  - The player at the foot of the reader (`src/library/ReaderAudio.tsx`) plays the Library's recordings of the bani and
    the Sehaj Paath recording of its Angs, with the words lit where their times are known, and a drop-down of the others.
    A Sehaj Paath recording starts at the page when its times are known ("Play from this page").
  - Opened from a gutka, the next bani that has a recording follows by itself and the page follows the reading. The same
    reciter goes on where there is one.
  - Above the text (`src/readaudio/Recordings.tsx`), folded: the approved rows of this list and the official SikhLive
    pages whose title names this very bani (`src/readaudio/links.ts`). A tap opens them inside the app.
  - With nothing at all, one plain line says so and there is no Play button.
  - Which text has which: [BANI-RECORDINGS.md](BANI-RECORDINGS.md), made by `node scripts/audit/bani-recordings.mjs`.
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

## How recordings are found

A bani's recordings come from two places, and the Paath audio screen, its bani folders, the reader's audio bar and the
"Audio for this bani is not added yet" note all read the same lists:

1. **Official links**: the approved rows of the dashboard list Paath audio (above), by their `baniId`.
2. **The Library** (SikhLive.com audio): `GET /api/library/banis` (every bani with a recording) and
   `GET /api/library/bani/:baniId/tracks` (one bani, what the reader plays). Both are served while the Library screen
   (`feat_library`) is on, **or** with Bani audio fix (`feat_bani_audio_fix`) alone; the app asks for them on the same
   condition (`libraryAudioOn` in `src/paath/components.tsx`). For each bani, in this order:
   - tracks whose word timings follow the bani (the alignment job's `[BaniDB bani N]` tag or the bani's name);
   - with Bani audio fix on, Approved tracks under the heading **Nitnem and Paths** whose title names the bani
     (`matchTitle` in `backend/baniaudio.js`), whole readings first, then parts and sung ones;
   - with Bani audio fix on, the recordings the owner attached in the dashboard (Approved, proof kept).

**Title matching** (`backend/baniaudio.js`, tested with many real title shapes in `backend/baniaudio.test.js`). The title
is lower-cased, its punctuation and a leading track number taken out. It matches a bani when one of that bani's
spellings stands in it as whole words, anywhere: Japji / Jap Ji / Japuji / Japjee (2), Jaap / Jaap Sahib / Jap Sahib (4),
Tav Prasad / Tva Prasaad / Twaprasad Savaiye (6; with "Deenan" the other set, 7), Chaupai / Choupaee / Chaupayee /
Benti Chaupai (9), Anand Sahib / Anandu (10), Rehras / Rehraas / Rahiras / Sodar Rehras (21), Kirtan Sohila / Sohilaa /
Keertan Shoila (23), Sukhmani (31), Akal Ustat (29; with Chaupai, 8), Asa di Vaar (90) and Ardas (24); since 24 Dec 2026
also, by their full names only, Shabad Hazare Patshahi 10 / P-10 (5), Phunhe (17), Chaubole (18), Shastar Naam Mala (19),
Aarti Aarta (22), Salok Mahalla 9 (30), Ramkali Sadd (46), Ugardanti (53), Salok Sheikh Farid (78) and Ramkali ki Vaar
M3, M5 and Rai Balvand (99, 100, 101). A reciter, a year
or "Part 2" around the name does not stop the match. A title in Gurmukhi (ਜਪੁਜੀ ਸਾਹਿਬ, ਜਾਪੁ ਸਾਹਿਬ, ਰਹਿਰਾਸ / ਰਹਰਾਸਿ,
ਸੁਖਮਨੀ ਸਾਹਿਬ, ਅਨੰਦ ਸਾਹਿਬ, ਕੀਰਤਨ ਸੋਹਿਲਾ, ਚੌਪਈ, ਤ੍ਵ ਪ੍ਰਸਾਦਿ ਸਵੱਯੇ, ਅਕਾਲ ਉਸਤਤਿ, ਆਸਾ ਦੀ ਵਾਰ, ਅਰਦਾਸ, with ਕਥਾ, ਵਿਆਖਿਆ, ਅਰਥ,
ਸੰਥਿਆ, ਸਿਮਰਨ, ਭਾਗ, ਅਸ਼ਟਪਦੀ, ਪਉੜੀ and Gurmukhi digits) has those words read in Roman letters first, so the same rules and
guards apply. Titles in Devanagari are not read yet (they match nothing). It never guesses:

- a title naming two different banis (a Nitnem compilation, "Anand Sahib & Ardas") matches none;
- katha, viakhya, arth, steek, santhya, a lesson, an intro or a simran is not a reading of the bani: none (the album is
  checked for these words too);
- "Anand" needs "Sahib" (or "Anandu"): "Anandpur Sahib", "Anand Karaj" and a reciter named Anand never match;
- "Jaap" (two a's) is Jaap Sahib and "Jap Ji" is Japji; a bare "Jaap" counts only at the start of the title or before
  Sahib or Ji, so "Mool Mantar Jaap" and "Waheguru Jaap" never match; "Savaiye" alone (33 Savaiye, Sri Mukhvak Savaiye)
  is not Tav-Prasad Savaiye; "Akal Ustat Chaupai" is not Benti Chaupai;
- a chant or another bani that only shares a word ("Jaap Waheguru", "Jaap Mool Mantar", the Chaupai of Bachitar Natak,
  Ram Avtar or Charitro Pakhyan) matches none;
- a title that is only a part ("Part 2", "02") takes the bani from its album, and nothing else does.

A part of a bani (Part, Side, Vol, Ashtpadi, Pauris, a trailing 1 or 2), a sung one (Kirtan, Classical; "Kirtan Sohila"
is the bani's name), Asa di Vaar and Ardas come with `follow: false`: they play, but the reader does not move the text
along by the recording's length, since that length says nothing about where the reading is. The note under the player
says so ("scroll yourself, or turn Auto-scroll on") instead of the usual "the text moves along with this recording".

**On the screen.** While the Library's lists load, the screen says so and no tile says "0 recordings"; without internet
or on a bad answer it says that plainly with **Try again** (without internet the copies saved for offline are listed and
still play). "Not added yet" shows only once both places have answered and neither has a recording of the bani. The
note under a bani's text counts the same tracks the reader's audio bar has (`readerBaniTracks` in
`src/library/logic.ts`), saved copies included, so it never shows beside a player that has tracks.

## Local audio tools

There are none in this feature. Any tool written later that works on local audio files (for example to make line times)
must write only under `L:\Gurbani App Data`, never to `C:` or `D:`, and nothing from that folder is ever served or committed.

## Content rules

Original code only. No Gurbani as decoration, game items or looping affirmations: Gurbani shows only as the bani's own
text in the reader, from BaniDB.

## Tests

`npm run test:paath`: `backend/paathaudio.test.js` (fields, checks, public view, seed, Play / Preview / Approve, the
endpoints, on by default) and `src/paath/logic.test.mjs` (folders, cleaning, YouTube rule shared with the dashboard,
karaoke choice, pace and timing schedules, the load and error states, the reader and the note reading the same tracks,
wiring, no download code). Title matching: `backend/baniaudio.test.js`. `/api/library/banis` with the Library on and
off, and with Bani audio fix on and off: `backend/test.js`. The Feature check row is covered by `backend/adminpreview.test.js`.
