# Audio hosting (owner request v5, part 2.5)

This is a plan, not a setup. Nothing here is switched on or paid for yet. Today the app does not host any audio. It plays
each recording from its source's own https address (SikhLive.com, SikhNet, SGPC and others), and the server never stores,
re-encodes or proxies audio.
One exception: the Sehaj Paath of Giani Mehnga Singh is played from a folder on the server (docs/SEHAJ-PAATH.md).

This page explains how to host our own copies once the owner has permission for them: the volume-normalised Library
copies, and recordings such as the Amritvela Trust set.

## 1. Where the files live: object storage plus a CDN

| Piece | What it does | Options |
|---|---|---|
| Object storage (a "bucket") | Holds the MP3 files. Private: nobody lists it. | Cloudflare R2, Backblaze B2, Amazon S3, Bunny Storage |
| CDN in front of it | Serves the files over https from near the listener, with caching and byte-range requests (seeking) | Cloudflare (with R2), Bunny CDN, CloudFront (with S3) |
| A fixed https address | For example `https://audio.<our domain>/...` | A CNAME on our own domain to the CDN |

What it must do:

- **https only.** The app plays https only (the app, the website and Android all refuse plain http).
- **Byte ranges** (`Accept-Ranges: bytes`), so the player can seek and resume. All the CDNs above support this.
- **`Content-Type: audio/mpeg`** (or `audio/mp4` for AAC) on every file.
- **CORS** (`Access-Control-Allow-Origin` for our website's address) only if the website ever measures audio in the
  page. Plain playback in `<audio>` does not need it.
- **No public listing** of the bucket, and no write keys in the app. Upload from the owner's PC only. The upload key stays
  on that PC, never in the repo or in `backend/data/` (owner rule 5).
- Cost grows with storage and traffic. R2 has no charge for traffic out. B2 traffic is free through Cloudflare.

## 2. How the app links to a hosted file

No new code path is needed: a hosted file is just an https address.

1. Upload the file to the bucket under a stable name, for example `library/<track id>.mp3` or
   `amritvela/<track id>.mp3`. The name never changes once published, so links and the phone's caches stay valid.
2. Put its CDN address in the row's `url` (Library import CSV, a Kirtan or Radio row, or Sangrand audio in App
   settings).
3. The one resolver (`backend/mediaresolve.js`) sees an https audio file and gives `native-audio`. The app plays it in its
   own player, inside the app. Nothing changes for the listener.
4. The website's CSP already allows `media-src https:`, so the CDN needs no CSP change. Frames are not involved.

## 3. Serving the volume-normalised copies

Even volume (docs/EVEN-VOLUME.md) works today without copies: it measures each recording's loudness and turns loud ones
down in the player (`DATA_DIR/loudness.json`). It never turns quiet ones up, so it cannot make a quiet recording
louder. Normalised copies would fix that, but only for recordings we are allowed to copy.

- **Make the copies on the PC**: MP3Gain (lossless gain change in the MP3 frames) or ffmpeg `loudnorm` (re-encode) to
  one target, for example -16 LUFS. The run is the owner's (the files in `audio-library\files` belong to that run; this
  job never touches them).
- **Upload** each copy as `normalised/<track id>.mp3`, next to its original. Keep the original.
- **Link**: the track's `url` points at the normalised copy. Its `page` and `credit` still name the original source.
  Record in the source's licence note that copies are allowed.
- **In the app**: a track that is already normalised needs no gain from Even volume. Mark it so with `loudness.json`
  (gain 0), so the player does not turn it down twice.
- Without permission to copy, keep playing from the source's own address with Even volume as today.

## 4. The Amritvela Trust source

Source name: **Amritvela Trust**. Folder on the owner's PC: `I:\Gurbani App Data\audio-library\amritvela` It holds no audio
(2 Dec 2026: only `MANIFEST.csv`; docs/AMRITVELA.md). Nothing from it is served until the owner writes "permission
received" in `PERMISSION.txt` inside it.

It cannot be published until a permission note is recorded:

- Its recordings are imported into the Library like any other source (`node scripts/import-library.js <file.csv>`), with
  the credit **`Source: Amritvela Trust`** and the hosted https address of each file in `url`.
- **A Library track without a licence or permission note is never shown in the app** (owner v5, part 2.4,
  `hasLicence` in `backend/library.js`). Leaving the CSV's licence column empty, or writing "owner to ask", keeps every
  Amritvela Trust track out of the app.
- To publish, the owner records the note in the dashboard: **Library, Sources, Source: Amritvela Trust**, for example
  "Written permission from Amritvela Trust, <date>, copy kept". The tracks then show, subject to the Library's own
  switches. The public Library stays off (`feat_library`) until the owner turns it on.
- The dashboard's Library tracks card has a **No licence note** filter that lists every track still waiting for its
  note.
- Tested in `backend/adminplay.test.js`: a source with no note publishes nothing, and a note recorded for the source
  publishes its tracks.

The Amritvela screen's live YouTube channel and SoundCloud albums (docs/AMRITVELA.md) are separate. They play in the
providers' official players under the permission the owner already reported.

## 5. What needs the owner

- Choose a storage and CDN provider and a domain, and create the bucket. The keys stay on the owner's PC.
- Get written permission from each source whose files we would host. Hosting a copy needs more than linking.
- Put the Amritvela Trust files in the folder above, upload them, and record the permission note.
