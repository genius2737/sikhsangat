# Sehaj Paath - Giani Mehnga Singh (`feat_sehaj`)

The Sehaj Paath of the whole of Sri Guru Granth Sahib Ji (Ang 1 to 1430), in the Guru Granth Sahib section. On by
default (owner request, 3 Dec 2026).

Source: <https://play.sikhnet.com/playlist/sehaj-paath-giani-mehnga-singh>
Licence note: Shared with the owner's confirmation; source SikhNet

## No audio is held

All 143 track pages were checked by exact title on 3 Dec 2026. They show **Play** only: SikhNet offers no Download
button or link for these tracks (`sikhnet.com/gurbani/audio/<name>` now redirects to the same SikhNet Play page). So
nothing was downloaded. The player's own audio address is not an official download and is not used; sikhnet.com's
`robots.txt` also closes its audio play, stream and download paths to automated clients.

Every entry is therefore a **link row**. `play.sikhnet.com` is not one of the four allowed official players
(`backend/mediaresolve.js`), so the app says **Cannot play inside** and offers **Read the page here** (the in-app
viewer; on the website the viewer shows its card, since the site may not be framed). Nothing opens another app. The
dashboard's Cannot play inside report lists all 143.

## Data

`src/data/seed/sehaj_mehnga.json`, built into the app (not a dashboard list): `no`, `original_name` (exactly as on
SikhNet, for example `SGGS Ang-0001-0013`), `angFrom`, `angTo`, `duration` (SikhNet's), `page`, `timing`
(`timing: not aligned yet` on every row).

Neighbouring tracks often share a boundary Ang (for example Ang 22). On that Ang the reader lists both recordings.

The owner's record is `audio-library\sehaj-paath-mehnga-singh\MANIFEST.csv` (outside git).

## If the owner gets the files

Ask SikhNet for them. Save each under its exact name (`SGGS Ang-0001-0013.mp3`) without re-encoding or levelling.
Playing them in the app then needs a licensed https address for each file, which this feature does not yet have.

## Tests

`npm run test:sehaj-paath` (also part of `cd backend && npm test`).
