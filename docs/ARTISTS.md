# Artists (who sang or read each Library track)

Every Library track now shows **who sang or read it** (the artist) and, for a single Shabad, **whose bani it is** (the author). This is part of the Library (`feat_library`) and adds no new switch.

## Where the artist comes from (`backend/artists.js`)

The import keeps SikhLive.com's own listing name in `track.artist` (the stored `library.json` is unchanged). The app is shown a checked artist, worked out in this order:

1. A name set in the dashboard (`DATA_DIR/library-credits.json`). An empty name there means "not known".
2. The listing name, when it is a person's name (Singh, Kaur, Bhai, Giani, Ragi, Jatha ...).
3. A name the recording itself states, only when it is certain:
   - the file name `01 - Harjinder Singh - Title.mp3`, when that name is also an artist in the library or a folder in the link;
   - a name after the last dash in the title, when it is an artist in the library and the listing names nobody ("Various"). It never replaces a listing name, because on remix albums it is the original singer;
   - a `Bhai Sahib ... Singh Ji` prefix in the title;
   - the folder after `.../artist/<letter>/` in the link.
4. The listing name when it is not a placeholder (Various, Path Sahib, Part ...).
5. Nothing: the app says **Unknown artist** quietly and still shows the track.

Every value carries a source note (`artistSource`). No rule merges spellings or invents a name.

**Author** is set only in the dashboard, and only to one of the 35 writers of Guru Granth Sahib (`SGGS_WRITERS`). Nothing fills it automatically: the backend holds no writer data of its own, so filling it would be a guess.

## Counts on the owner's library (4,779 tracks)

- With an artist: **4,674** (listing 4,112, file name 128, link folder 434). 535 tracks show a different name from the listing.
- Without an artist: **105** (98 in Sikh Songs, which is off by default; 7 in Kirtan and Shabads). 7 of them are shown in the app.

## App

- Track rows: the artist under the title (with the Gurmukhi spelling when set), then the state and author line, then the source credit, smaller.
- Player card, Reader audio bar and Kirtan Pothi play-along bar show the artist next to the credit.
- Library: a new **Artists** card lists every artist across all headings with track counts, Unknown artist last. An artist's page has an **All tracks** row.
- Saved for offline uses the same rows. The app's Saved (Favourites) screen holds no Library tracks, so it is unchanged.

## Dashboard (`/admin`, Library page, Artists card)

- Counts with and without an artist, by source.
- A list of the tracks **without an artist** (or all tracks, with search) and a quick edit per track: artist (Roman letters), Gurmukhi spelling, author. **Automatic** puts a track back.
- **Fill many at once**: paste `track id | Artist | ਗੁਰਮੁਖੀ` lines. Every line is checked first; if one is wrong, nothing changes. "Start with the tracks without an artist" fills the box with those ids.
- Export and Import carry the edits (`libraryCredits` in the export file).

API (admin): `GET /api/admin/library/credits`, `PUT /api/admin/library/credits`, `POST /api/admin/library/credits/bulk`. Public tracks gain `artistGurmukhi`, `artistSource` and `author`; tracks with no artist have `artist: ''` and `artistId: 'unknown-artist'`.

Tests: `npm run test:artists`.
