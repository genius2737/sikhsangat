# Baby names

The Baby names screen (switch `feat_names`, on by default) now has **1018 Sikh and Punjabi names**: the first 70 plus 948 new ones (310 boys, 141 girls, 567 unisex across the whole list). Every new name is marked **needs review** until a native Punjabi speaker has checked its Gurmukhi spelling, roman spelling and meaning.

## What each name holds

| Field | Example | Notes |
| --- | --- | --- |
| `name` | Harjeet | Roman spelling |
| `gurmukhi` | ਹਰਜੀਤ | Must be Gurmukhi (no English letters) |
| `gender` | U | M boy, F girl, U unisex (most Sikh names are given to both) |
| `meaning` | Victory through God | Short, written for this app |
| `meaningPa`, `meaningHi` | ਰੱਬ ਦੀ ਮਿਹਰ ਨਾਲ ਜਿੱਤ / रब की मेहर से जीत | The same meaning in Punjabi and Hindi, on all 1018 names. Our own simple words; drafts until a native reader has checked them. Blank (a name the owner adds) shows the English. |
| `pronunciation` | HAR-jeet | Rough English guide, capitals show the stressed part |
| `letter` | ਹ | First Gurmukhi letter, for Naam Karan. Vowels count under their carrier (ਆ → ਅ, ਇ → ੲ, ਉ → ੳ) and dotted letters under the plain letter (ਸ਼ → ਸ, ਜ਼ → ਜ), because the Hukamnama has none. Left blank in the dashboard, it is filled in from the spelling; a letter that does not match the spelling is refused. |
| `origin` | Gurbani words: har (God) + jeet (victory) | "Gurbani word(s)", "Sikh history" or "Punjabi tradition" |
| `review` | needs review | `needs review` or `checked`. Blank (the first 70) counts as needs review in the dashboard filter and the warning count. |

The first 70 names are unchanged; they get their first letter from their spelling when shown.

## Rules the list follows

- No names of the Gurus (Nanak, Angad, Amar Das, Ram Das, Arjan, Hargobind, Har Rai, Har Krishan, Tegh Bahadur, Gobind) and no names of God used alone as a personal name (Waheguru, Akal, Onkar, Kartar, Nirankar, Ram, Hari, Gopal, Mohan and so on). The tests check this.
- No duplicates: two names with the same Gurmukhi spelling, or the same roman spelling once common variants are folded (jeet/jit, w/v, ee/i, oo/u, aa/a, double letters), count as one. Checked against the first 70 too.
- Every meaning is written in our own simple words. Sources were used only to confirm that a name or a name part exists and what it means; no list, wording or order was copied from any site.
- Compound names are built in the usual Sikh way from two parts (for example har + preet, sukh + mani). Each part was confirmed in the sources below and many whole compounds were found in the lists, but not every compound was. The reviewer should remove any name that sounds wrong or is not in real use (delete it in the dashboard; the seed will not add it back).

## In the app

- The list, the name page, what is shared and the Search page show the meaning in the app's language (`meaningOf`). "Where it comes from" is put into Punjabi and Hindi from its fixed word tables (`src/names/origin.ts`); an origin the owner wrote differently shows as written.
- The Punjabi and Hindi meanings are searched as they are written: ਬਹਾਦਰ or बहादुर finds the brave names. Words in English letters are not matched to them by sound (`asWritten` in `backend/searchkey.js`), because "lion" would then find ਲੀਨ.
- Search by name, meaning, Gurmukhi or origin; "harjit" also finds Harjeet. A search shows names that begin with the letters first, then names that hold them, then those found only by their meaning or origin (`nameRank`).
- Gender filter (Boys and Girls include unisex names) and a **first-letter filter** with the Gurmukhi letters, for the letter given by the Hukamnama at Naam Karan. The row always shows every letter a name can begin with (ਙ, ਞ, ਣ and ੜ never begin a word, so they are left out); letters with no names for the current search are shown quieter with a dashed edge, and choosing one says that no names start with it yet and offers the other letters of the same row of the alphabet that have names (`rowLetters`; ਘ gives ਕ, ਖ and ਗ). That is only how the alphabet is written, and the page says so and points to the granthi: this project has no source for which letters families may use instead. **For a granthi:** if there is a custom to follow, tell us and the page can say it.
- **Use today's Hukamnama letter** (`feat_names_hukam_letter`, on since 21 Dec 2026): takes the current Hukamnama (src/dailyhukamnama/current.ts), skips the raag and mahalla heading lines and the Mool Mantar opening, takes the first letter of the first Gurbani line (vowels under their carrier, as above), filters the names by it, and shows the line as BaniDB gives it with its Ang. An older copy (offline) says its date instead of "today".
- 50 names at a time; more load as you scroll, or with "Show more names".
- **New layout** (`feat_names_layout`, off by default; dashboard: App settings > "Feature: Baby names new layout"). The same controls, laid out again from `@/ui`: the page stays in the reading column on wide screens; All names and My shortlist sit under the title; search, Gender, First letter and the Hukamnama letter button share one paper card with small labels; above the list the count and one chip per filter in force (tap a chip to remove that filter, Clear all with two or more); each first letter of the list is a round letter seat and its own raised card; the shortlist says how many names are kept. In the name sheet, gender and first letter are chips, the meaning has its own sand card, origin and pronunciation share one card, and Add to shortlist and Share stand side by side when there is room. Gurmukhi letters in the filter keep the full line height. Off: the layout above, unchanged. Code: `src/names/Layout.tsx`, `countText` and `activeFilters` in `src/names/logic.ts`.
- With a server (`EXPO_PUBLIC_API_URL`), names come from `GET /api/names` (the dashboard's edits). Offline or with no server, the same search runs on the names bundled in the app. The shortlist looks names up by id, so a name added in the dashboard still shows there.
- The detail sheet shows where the name comes from (the `origin` field, when there is one) and its first letter for Naam Karan. The list holds no Gurbani line or Ang for a name, so none is shown; one is never made up. A note shows while the name still needs review (developer builds only).

## Server

- `GET /api/names?q=&gender=all|M|F|U&letter=ਹ&offset=0&limit=50` returns `{ version, total, offset, limit, names, letters }` (at most 100 a page, sorted A to Z, cached with an ETag and gzipped). `GET /api/names?ids=n1,n5` returns just those names.
- Names are no longer sent in `/api/content`: with 1000+ names it would pass 150 KB (it is about 138 KB without them). An app from before this change keeps showing its own bundled names.
- Code: `backend/names.js` (first letter, duplicate keys, query, seed merge); the app's copy is in `src/names/logic.ts` and the tests check the two agree.

## Dashboard

Baby names now lists every row from `/api/admin/names`, 200 at a time, with **Review** (needs review, checked) and **Gender** filters next to the search, and Name, Gurmukhi, Gender and Review columns. The form has Meaning in Punjabi, Meaning in Hindi, First letter, Origin and "Checked by a Punjabi speaker?" fields. The App settings page shows how many names still need review next to the Baby names switch.

## Adding the names to a running server

A server copies `src/data/seed/names.json` only the first time it starts, so an existing server keeps its own list. After deploying, run once:

```
npm run seed:names        # or: node backend/scripts/seed-names.js [--dry]
```

It adds only names the stored list does not have (same id, Gurmukhi or roman spelling counts as having it), never changes, reorders or deletes a stored name, and remembers what it added in `DATA_DIR/names-seed.json`, so running it again adds nothing and a name the owner deleted stays deleted. The first 70 are never offered again. It works with the server running (the app picks the change up on its next refresh).

The Punjabi and Hindi meanings need no command: at its next start the server fills them once into names that have none and whose English meaning is still the shipped one (`backend/startersync.js`; record in `DATA_DIR/names-filled.json`). A meaning the owner changed or emptied stays as it is.

## Sources

Used only to confirm that a name or name part exists and what it means; nothing was copied.

- Wikipedia, "Sikh names" (common name parts, unisex use, the Gurus' names): https://en.wikipedia.org/wiki/Sikh_names
- Wikipedia, "Naam Karan" (the first letter of the Hukamnama gives the first letter of the name): https://en.wikipedia.org/wiki/Naam_Karan
- SikhiWiki, "Child Naming Ceremony": https://www.sikhiwiki.org/index.php/Naam_Karan
- The Sikhism Home Page, "Sikh Names & Their Meanings" (alphabetical lists, A to Y): https://www.sikhs.org/names1.htm to https://www.sikhs.org/names27.htm
- Onomastikon, Sikh names (name elements): https://tekeli.li/onomastikon/India/Sikh/Names.html
- Behind the Name, Indian (Sikh) usage: https://www.behindthename.com/names/usage/indian-sikh
- SaveMyExams, Sikh birth and naming ceremonies (Naam Karan practice): https://www.savemyexams.com/gcse/religious-studies/aqa/a/18/revision-notes/6-sikhism/sikhism-key-practices-festival-and-lifestyle/sikh-birth-and-naming-ceremonies
- Sikh history names (Panj Pyare, Sahibzade, Mata Gujri, Mai Bhago, Bhai Mati Das, Bhai Mani Singh and others): Wikipedia and SikhiWiki articles on each person, for example https://en.wikipedia.org/wiki/Bhai_Mati_Das; AllAboutSikhs, "The great Sikh warriors": https://allaboutsikhs.com/the-great-sikh-warriors

## For the reviewer

In the dashboard open Baby names, set **Review: needs review**, and for each name check the Gurmukhi, the roman spelling, the gender and the meaning; fix anything wrong, set "Checked by a Punjabi speaker?" to checked, and delete names that are not in real use. Origins that say "Punjabi tradition: … inder (lord, from the old name for the king of the skies)" mark the -inder and -winder names, which come from Indra; keep or remove them as the community prefers.

Tests: `npm run test:names` (app), `node backend/names.test.js` and `backend/test.js` (server, seed, seed script).
