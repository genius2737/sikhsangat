# Sections added for owner request v4, part 2 (waiting for the owner's review)

Owner request of 1 Dec 2026 (`all-work-request-v4.txt`, part 2): add what Sangat Saathi was missing compared with
other Sikh apps. **Only the feature ideas were used.** No text, image, icon or name was taken from any other app. All
written text is our own, and every fact is one that can be checked in the sources named on its row.

## Switches: "waiting for review"

Each new section has its own switch in the dashboard (App settings), and each starts at **review**:

| Switch | Section | Where in the app |
|---|---|---|
| `feat_sakhis_more` | 8 more sakhis (ids s11 to s18), and Punjabi and Hindi for all 18 | Sakhis (language pills) |
| `feat_historic_gurdwaras` | Historical Gurdwaras of India and Pakistan (26) | Gurdwaras, Sikh History |
| `feat_personalities` | Sikh personalities and martyrs (14) | Sikh History |
| `feat_sikh_terms` | Sikh terms in three languages (49) | Sikh History |
| `feat_about_sikhism` | About Sikhism in three languages (5 parts) | Sikh History |
| `feat_sangrand` | Sangrand: the month's pauri of Barah Maha Majh | Hukamnama |
| `feat_gatka_turban` | Gatka and Turban tying sections of Videos | Videos |

- **review** (the default): public users get nothing. The server sends the switch as `off` and holds back the rows
  (`backend/review.js`). A server started with `REVIEW_BUILD=1` (the preview build) sends `review`; the app then shows
  the section with a "Waiting for review" note.
- **on**: everyone sees it. **off**: nobody does, not even in the preview.
- Every row can be edited in the dashboard (Historical Gurdwaras, Personalities, Sikh terms, About Sikhism, and the
  sakhis' Punjabi and Hindi fields). Each starter row is marked `needs review` and lists its sources.

Since 24 Dec 2026 new starter rows also arrive by themselves at each server start, waiting for review (`backend/startersync.js`). Before that they reached a server's data only through `node backend/scripts/seed-review.js` (also `npm run seed:review`).
It adds missing rows and fills only empty Punjabi, Hindi and sources fields. It never changes text the owner wrote, and
it never brings back a row the owner deleted. The preview script `preview-from-I-v2.ps1` runs it on the preview's own
copy of the data. **The live data was not changed.**

## What was built

- **a. Hindi** in the Guru Granth Sahib and Nitnem readers (and every screen using the shared reader): "Hindi meaning"
  (BaniDB `translation.hi`) and "Hindi script" (BaniDB `transliteration.hi`, Devanagari only), each a reader option,
  shown only where BaniDB has it. Checked live on 2026-12-01 (angs/1, banis/2). Not behind a review switch: it is
  BaniDB's own text, like the English translation.
- **b. Sakhis**: the 10 existing stories plus 8 new ones (Guru Angad Dev Ji, Guru Arjan Dev Ji, Guru Har Rai Ji, Guru
  Tegh Bahadur Ji, Guru Gobind Singh Ji, Bhai Mani Singh, Baba Deep Singh, Banda Singh Bahadur), in English, Punjabi and
  Hindi. The 10 bundled English stories are unchanged for public users.
- **c. Historical Gurdwaras**: list, place and country, the Guru it is linked with, history, search, India and
  Pakistan pills, and a Map button that shows OpenStreetMap's own map inside the app. Coordinates came from
  OpenStreetMap's Nominatim. Where it found only the town, the row says so: **the owner should check those points.**
- **d. Personalities and martyrs**, **e. Sikh terms** (search in English, Gurmukhi or Hindi; meaning in the chosen
  language), and **f. About Sikhism** (5 parts, three languages).
- **g. Sangrand**: the current Bikrami solar month from the app's calendar (`src/calendar/astro.ts`), and that
  month's pauri of Barah Maha Majh (Guru Arjan Dev Ji, Ang 133 to 136, BaniDB bani 27) in the shared reader. **No
  audio**: no official source was found that allows playing this reading in another app.
- **h. Gatka and turban videos**: official YouTube embeds only, with credit, never downloaded. Six SikhNet turban-tying
  videos were found on SikhNet's own site, and YouTube's oEmbed answered for each (embedding allowed). **No official
  Gatka video was found**, so the Gatka section starts empty.

## Sources used for the written text

The facts were checked in standard reference works and recorded on each row: *The Encyclopaedia of Sikhism* (ed.
Harbans Singh, Punjabi University Patiala), *Encyclopaedia Britannica*, W. H. McLeod's *Historical Dictionary of
Sikhism*, the SGPC's *Sikh Rehat Maryada*, and Pew Research Center figures for population. Gurbani comes from BaniDB
only.

## The owner's review list

1. Read each section in the preview build and turn its switch to **on** when happy, or **off** to hide it.
2. Punjabi and Hindi of the sakhis, terms and About Sikhism: please have a fluent reader check them.
3. Historical Gurdwaras: the 26 map points were compared with a page of each Gurdwara on 26 Dec 2026 and 11 were moved
   ([MAP-POINTS.md](MAP-POINTS.md)). A look at the pins on a satellite map is still worth doing.
4. Turban tying: SikhNet's permission is marked "owner to ask". YouTube allows the embed, but please confirm with
   SikhNet.
5. Gatka: if you know an official channel (for example a Gatka federation) that allows embedding, add its videos in
   the dashboard under Videos, section Gatka.
6. Sangrand audio: add it only if an official source gives written permission.

## 27 December 2026: page by page against the Sikh World web app

Every page of the web app was opened and compared (feature ideas only; no text, sound, picture, code or design was taken). What was missing and is now here:

| Part | Switch | Rows | Files |
|---|---|---|---|
| 18 more sakhis (s19 to s36) | `feat_sakhis_more` | `src/data/seed/sakhis.json` | `app/sakhi/[id].tsx`; a recording by a person can be added: `src/sakhis/Recording.tsx` |
| Facts about each Guru | `feat_guru_facts` | `guru_facts.json` (10) | `app/guru/[id].tsx`, `src/discover/logic.ts` |
| Pictures | `feat_pictures` | `pictures.json` (17) | `app/pictures.tsx`, `src/discover/Picture.tsx`, `backend/pictures.js` |
| Common questions | `feat_questions` | `questions.json` (23) | `app/questions.tsx` |
| Journeys of Guru Nanak Dev Ji | `feat_journeys` | `journeys.json` (18) | `app/journeys.tsx` |
| Shahmukhi letters (taken out on 29 December 2026, owner) | none, a reading choice | BaniDB `transliteration.ur` | `src/reading/choice.ts`, `src/Reader.tsx` |
| Dasam Bani list, 3 to 16 | `feat_sources` | page numbers read on BaniDB | `src/sources/logic.ts`, `backend/structuremore.js` |
| Simran to listen to | `feat_radio` | the station `sikhnet-simran` | `src/simran/Sound.tsx` |

A source line that starts with "To be checked in:" names the book to open before approving; nobody has checked the row against it yet, and the app does not show that line.
Left out on purpose: a public chat, recording of radio, and a computer voice for stories (they name the Gurus).

### The order of More, before and after

| Section before | Tiles before | Section now | Tiles now |
|---|---|---|---|
| Gurbani and reading | Guru Granth Sahib, Granths, Hukamnama, Pangti of the day, Gutkas | Gurbani and reading | Hukamnama, Gutkas, Guru Granth Sahib, Granths, Pangti of the day |
| Listen | Kirtan library, Sing Kirtan, Paath audio, Library, SikhNet Play, Radio | Listen | Radio, Amritvela Trust, Paath audio, Kirtan library, Library, SikhNet Play, Sing Kirtan |
| Katha and videos | Katha, Dhadi, Speeches, Videos, Amritvela Trust | Katha and videos | Katha, Videos, Dhadi, Speeches |
| Learn | Learn, Harmonium, Voice Tutor, Ask | Learn | the same |
| Sikh history and life | Sakhis, Sikh History, Calendar, Gurdwaras, News, Baby names, Kirat | Days and places | Calendar, Gurdwaras, News |
| | | History and stories | Sakhis, Sikh History (with the Gurus) |
| | | Sangat | Kirat, Professionals, Baby names |
| Your things | Professionals, Saved, Family tree, Seva, Affirmations, Account, Settings | Your things | Saved, Seva, Affirmations, Family tree, Account |
| Help and about | Feedback, Credits | Settings and help | Settings, Feedback, Credits |

Explore on Home: Saved, Guru Granth Sahib, Dasam Granth, Sakhis, Gurus, Sikh History, Calendar, Gurdwaras, Learn, News, Sing, Harmonium, Baby names, Family tree. More to listen: Paath audio, Amritvela
Trust, Katha, Library, SikhNet Play, Dhadi, Videos, Speeches, Sing Kirtan. The bottom tabs, every switch and an order a person set on Home are as they were.

Added on 28 December 2026: 20 more sakhis (s37 to s56), the list of the 31 raags with their Angs (`app/sggs.tsx`), and Share on topic pages and pictures. Left out: stories with no good source or where the books disagree.

Added on 29 December 2026: Shabads by subject (32 subjects on the Guru Granth Sahib page: the lines that have the subject's word, from BaniDB's search; nobody sorts them by hand) and Simran totals for this month and in all. Checked and already here: radio favourites, recently played, sleep timer, alarm, themes. Still left out: public chat, recording of radio, a computer voice for sakhis, photographs of Gurdwaras (no licensed source).
