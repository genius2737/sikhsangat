# Search (`feat_search`)

One search box for the whole app. Off by default: switch `feat_search` on in the dashboard (App settings) once a Punjabi and a Hindi speaker have read the labels.

## What it does

- **Search button** in the top bar of every main screen: the Home, Nitnem, Listen, Simran and More tabs, and the first screen of each feature (`SEARCH_ON_SCREENS` in `app/_layout.tsx`). It renders nothing while the switch is off. The Search screen is `app/search.tsx` (`/search`).
- **Instant results** while typing (a 120 ms pause for what is on the phone, 450 ms before asking BaniDB or our server). Case, accents and punctuation are ignored. Gurmukhi, roman letters and Devanagari all work: every name is written in plain roman letters, and the usual spelling differences are folded together (aa/a, ee/i, oo/u, w/v, z/j, dh/d, bh/b, kh/k, sh/s, doubled letters). A looser match on the consonants alone lets ਚੰਡੀ ਦੀ ਵਾਰ, चंडी दी वार, "chandi di vaar" and BaniDB's "cha(n)ddee dhee vaar" meet. One slip is allowed in words of 4 to 6 letters and two in longer ones, scored lower. Screens have synonyms in English, roman Punjabi, Punjabi and Hindi (`DESTINATIONS` in `src/search/logic.ts`).
- **Direct jump**: when the text clearly names a screen or a bani, that is the first result, highlighted, and Enter (the keyboard's Go key) opens it. "Clearly" means the whole name, its first whole words ("japji" for Japji Sahib), or the same word with a small slip, with no other screen fitting as well. Half a word is not enough ("nanak" does not jump to the Calendar's Nanakshahi). Screens with a switch that is off, and screens that need a server when this build has none (Library, Send feedback, Save my progress online), are not offered.
  - Dasam Granth opens the Dasam Bani entry of Granths and Banis (`/granths/source?src=D`) while `feat_sources` is on. With it off, the Search screen itself shows the Dasam Bani banis (source filter D), each opening in the bani reader (`withSources` on the `dasam` row of `DESTINATIONS`).
  - While `feat_sources` is on, Granths and Banis, its Banis folders, Bhai Gurdas Ji Vaaran (B), Bhai Gurdas Singh Ji Vaaran (S), Bhai Nand Lal Ji (N), Amrit Keertan and Rehitnamas and Rehat Maryada (R) are direct jumps too, and Recently opened tells the sources apart by their `src`. Granths and Banis has the search button in its top bar.
  - Chandi di Vaar opens BaniDB bani 13 in the bani reader. Harmonium opens Learn Harmonium, Games and Learn open Learn Gurmukhi / Punjabi.
- **Content**, grouped by type, the group with the best hit first, 5 rows each with Show more (up to 30):
  - Banis: all 104 banis BaniDB lists (`GET /v2/banis`), with the source BaniDB gives for each (`baniInfo.source.sourceId`): 84 from Sri Guru Granth Sahib Ji (G), 11 Dasam Bani (D), 9 with no single source (labelled "More than one source": Gur Mantar, the two Shabad Hazare, Chaupai Sahib, Laavan, Rehras Sahib, Ardas, Barah Maha Savaiya, Dukh Bhanjani Sahib). Only the names are bundled (`src/search/banis.json`, made by `npm run search:banis`), never the text. They open in the existing bani reader.
  - Gurbani lines (online only): BaniDB search with the source filter (All, G, D, B, S, N, A, R). Gurmukhi letters without vowel signs are first letters (searchtype 1), other Gurmukhi is whole words (2), Hindi is searched as Gurmukhi, roman text searches the English translation (3). Every line shows its source. Guru Granth Sahib lines open at their Ang; lines of other sources open their Shabad in Kirtan Pothi when `feat_pothi` is on, and are shown without a link otherwise.
  - Library tracks by title, artist and collection (online, from `GET /api/library/tracks?q=`), plus tracks saved on the phone for offline.
  - Baby names, sakhis, gurus, calendar days, Vyakhya topics and items, radio stations, each only while its own switch is on.
- **Offline**: everything except Gurbani lines and online Library tracks is searched on the phone; a note says so, with Try again. BaniDB errors and rate limits show a short message and the rest of the results.
- **Speed**: the index is built on the first search, not when the screen opens, and again only when a list changes. The tests build it with 4000 tracks and 1000 names and check each search stays under 100 ms.

## History and privacy

Recent searches (12), recently opened screens and items (20, noted by `useOpenTracker` in `app/_layout.tsx` while the switch is on) and the chosen language are kept in AsyncStorage under `sangat-saathi:search:v1`, on the phone only. They are never sent to our server. The person can remove one entry or clear all. The Search screen says this, and that words searched in Gurbani are sent to BaniDB to find the lines. The newest opened entry is the "Continue where you left off" row (an Ang of Guru Granth Sahib reopens at that Ang).

## Languages

Every label is in English, Punjabi and Hindi (`S`, `GROUP`, `SOURCE_LABEL` and `DESTINATIONS` in `src/search/logic.ts`). The first choice follows the phone's language; English, ਪੰਜਾਬੀ and हिंदी buttons change it. The Punjabi and Hindi wording is our own and **needs review** by a Punjabi and a Hindi speaker before the switch goes on. Gurbani is never machine translated; translations shown are BaniDB's.

## Checks

- `npm run test:search`: text keys across scripts, typos, every direct jump named in the brief, synonyms, ranking, source labels and the source filter, the BaniDB search choice and line parsing, speed, history, labels in three languages, and that history is never sent.
- Dashboard: Feature check has a Search row (live BaniDB search test, Open in app).
