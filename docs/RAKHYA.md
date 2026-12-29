# Sankat Mochan Shabad (`feat_rakhya`)

Owner, 29 Dec 2026: a feature of its own, like Learn Harmonium. In More (Gurbani and reading) and on Home: `/rakhya`. Rakhiya de Shabad, asked for first, is one set in it (`/rakhya/rakhiya`).

**Pages.** `/rakhya`: search, the person's own paath, saved, 13 needs, 5 collections, how to do the paath, words, the note. `/rakhya/list?need=work` or `?set=g`. `/rakhya/shabad?id=g87`: the need, first line, Ang, vidhi, repeat, count, reminder, kirtan, text and meanings.

**The list**: `src/data/sankat_mochan.json`, 387 entries. `m` Sankat Mochan (105 of its 108: 11 = 104, 21 = 62, 60 = 89. Page 12 is missing in that scan, so number 12 is number 12 of another edition, Shabad Sankat Mochan, also on archive.org: ShabadSankatMochan, printed page 16), `g` Gur Shabad Sidhi / Shardha Puran Granth (201), `j` Japji Sahib (Mool Mantar, two Saloks, 38 pauris), `r` Rakhiya de Shabad (6, no vidhi of their own), `d` Dukh Bhanjani Sahib (34, as BaniDB's bani 36). Read page by page from the two scans named on the Credits page. In a row: `s` BaniDB shabad, `v0`/`v1` the part of a longer shabad, `p` where it stands on its Ang in thousandths, `v` the way of reading (type `Way` in `src/rakhya/collection.ts`), `n` the need. Every first line was compared letter for letter with BaniDB on 29 Dec 2026 (328 lines, all the same). All other words come from BaniDB when a shabad is opened.

**The needs are in our own words.** Left out or reworded: power over a man, woman or officer (now goodwill), harm to an enemy (now protection), cure without treatment, blowing on water or washing a kirpan for a patient or a pregnant woman. The page says that need and count are a tradition and not a promise, and to keep doctor and lawyer. **A granthi should read the list.** Some Sikhs and the Rehat Maryada's teaching on ritual do not favour counting shabads for worldly ends; the owner knows.

**Repeat** (`src/listen/rounds.ts`, `playRounds` in the player). One press plays the shabad the chosen number of times (its vidhi, or 1 to 108) and each time through adds one to today's count, also with the page closed. Two voices: Paath, the reading of the whole Ang by Bhai Pichora Singh, of which only the shabad's own part is played; and Kirtan, the first ragi of the list. The part is worked out from the length of the words, with 2 seconds before and after; "It begins here" and "It ends here" put it right on that phone. Nobody has listened to all of them. Speed 1 to 3 on the website and 1 to 2 on the phone (expo-audio's own limit); the voice keeps its pitch. No computer voice says Gurbani.

**Recordings**: dashboard list `rakhya_links` ("One shabad" with `shabad`, "Paath of an Ang" with `ang`, "All together"). Bhai Gurpreet Singh Ji of Amritvela Trust first where he has sung the shabad (the owner's wish), then the well-known ragis; chosen by name, not by ear. All from SikhNet Play, permission: owner to ask.

**Reminder**: `setShabadReminder` in `src/notifications.ts`, daily or on chosen weekdays, the first time taken from the vidhi. Phone app only.

**On this phone only**: counts, goals, saved, reminders (`sangat-saathi:rakhya:v1`).

Tests: `src/rakhya/collection.test.mjs`, `src/listen/rounds.test.mjs`, `backend/officiallinks.test.js`.
