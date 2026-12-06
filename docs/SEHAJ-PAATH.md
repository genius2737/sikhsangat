# Sehaj Paath - Giani Mehnga Singh (`feat_sehaj`)

The Sehaj Paath of the whole of Sri Guru Granth Sahib Ji (Ang 1 to 1430), in the Guru Granth Sahib section. On by
default (owner request, 3 Dec 2026). 143 recordings, played inside the app.

Licence note: Shared with the owner's confirmation; source GurmatVeechar.com folder Gurbani_Ucharan/Bhai_Mehnga_Singh

The source folder is recorded as something the owner confirms. Nothing in this repository shows a permission from
GurmatVeechar.com; the owner holds that.

## The audio

The owner's copies are in `audio-library\sehaj-paath-mehnga-singh` (143 MP3 files, levelled to 89 dB, 4.2 GB). They are
not in git and not in the app package. The server plays them from one folder:

    SEHAJ_AUDIO_DIR=I:\Gurbani App Data\audio-library\sehaj-paath-mehnga-singh

Without that variable it looks in `DATA_DIR/sehaj-audio`. `GET /api/sehaj/audio/<file name>` serves only the 143 names
listed in the app's data, only reads them, and answers byte ranges so the player can seek (`backend/sehaj.js`). It is
off (404) while `feat_sehaj` is off. The app plays it with its own player, so it needs `EXPO_PUBLIC_API_URL` (https for
the website and phones); without a server an entry says "Playing needs the app server" and still opens its Angs.

## Data

`src/data/seed/sehaj_mehnga.json`, built into the app: `no`, `original_name` (the title), `file` (the exact file name),
`angFrom`, `angTo`, `duration` (of the owner's file), `timing`.

Neighbouring recordings often share a boundary Ang (for example Ang 22). On that Ang the reader lists both.

## Two files to check by ear

- `SGGS Ang-0695-0705.mp3` is the file of the entry titled `SGGS Ang-0696-0705`. The title and the file name are both
  kept as they were. The timing text is Ang 696 to 705.
- `SGGS Ang-0460-0470.mp3` is 19:05 long where SikhNet lists 35:08. It is complete but plays 1.84 times too fast (a
  24 kHz recording saved as 44.1 kHz). A corrected copy is in `audio-library\sehaj-paath-mehnga-singh-corrected`; the app
  still plays the original (docs/MEHNGA-QA.md).

## Word timing

The timing run knows each recording as `mehnga-001` to `mehnga-143` (`scripts/timing/sehaj.py`), with the BaniDB text of
its Angs. Published timings are `DATA_DIR/wordsync/mehnga-NNN.json`, served at
`GET /api/library/track/mehnga-NNN/words` while `feat_sehaj` is on, and shown in the player like any other recording's.
They are not listed in the dashboard's word timings table, so they cannot be hidden there one by one. The row's own line
"timing: not aligned yet" comes from the app's data and does not change when a timing is published.

## Tests

`npm run test:sehaj-paath` (also part of `cd backend && npm test`) and `python scripts/timing/test_sehaj.py`.
