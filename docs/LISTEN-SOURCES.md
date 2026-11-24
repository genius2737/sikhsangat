# Radio stations and Kirtan library: sources

The dashboard lists **Radio stations** and **Kirtan library** used to show 0 items. A server copies its built-in starter list only the first time it starts, and the starter files (`src/data/seed/radio.json`, `kirtan.json`) were empty. They now hold the sources below, and `npm run seed:radio` / `npm run seed:kirtan` add them to a server that already started with the empty lists.

## The rule: link, credit, never host

Every starter row is a link to the source's **own page or official player** (`opens: official page`), with the source named in `credit`. Sangat Saathi is a mediator:

- No audio is downloaded, stored, copied or proxied by our server. The app opens the page in the phone's browser; the dashboard's Play / Preview opens the same page (or, for the Amritvela row, YouTube's official embed, as the Amritvela screen does).
- No stream address is taken from these pages. A row may be switched to `in-app player` only for a direct stream the owner has **written permission** to play.
- The permission note (`license`) on every starter row says **owner to ask**. The owner replaces it with who gave permission and when (for example "Written permission from SikhNet, 2026-12").

## Fields

| Field | What it holds |
| --- | --- |
| `name` / `title` | Roman name, as the source writes it |
| `name_gurmukhi` / `title_gurmukhi` | Gurmukhi name, where one exists (to be checked by a Punjabi speaker) |
| `url` | The official page or player |
| `credit` | Who provides it (shown in the app) |
| `kind` | Radio: SikhNet channel, Live Gurdwara channel, Official Gurbani radio, Amritvela, Other. Kirtan: Official kirtan archive, Ragi or jatha page, Playlist, Recording, Other (no live kind: live feeds are Radio stations) |
| `status` | `shown` (in the app), `needs review` (kept, left out of the app), `hidden` (left out of the app) |
| `opens` | `official page` or `in-app player` (blank means in-app player, as rows added before this change) |
| `license` | Permission note: `owner to ask` until permission is in writing |
| `checked`, `checkedOn` | The last link check: `HTTP 200` and the date |

## Link check

`npm run check:listen-links` sends one plain HTTP GET to every link (redirects followed, the body is not read) and writes `checked` and `checkedOn`. Add `-- --data` to check the dashboard's own lists on a server, and `radio` or `kirtan` to check one list. A dead link (no answer, or HTTP 400 or more) is set to **needs review**, which keeps it out of the app. It is never deleted. A live link keeps the status it had, so a row the owner hid stays hidden.

**Checked on 2026-11-20: all 56 links answered HTTP 200** (46 stations, 10 kirtan sources).

## Radio stations (46)

### SGPC Gurbani radio (4): Official Gurbani radio

Credit: Shiromani Gurdwara Parbandhak Committee (SGPC), sgpc.net. These are the three "Live Kirtan" pages in the Kirtan menu of sgpc.net: live from Sachkhand Sri Harmandir Sahib, Sri Amritsar (ਸਿੱਧਾ ਪ੍ਰਸਾਰਣ, ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ).

- SGPC Live Kirtan, Sri Harmandir Sahib (24 kbps): https://sgpc.net/live-kirtan-sri-harmandir-sahib-24-kbps/
- SGPC Live Kirtan, Sri Harmandir Sahib (48 kbps): https://sgpc.net/live-kirtan-sri-harmandir-sahib-40-kbps/ (SGPC's menu says 48 kbps; the address says 40)
- SGPC Live Kirtan, Sri Harmandir Sahib (128 kbps): https://sgpc.net/live-kirtan-sri-harmandir-sahib-128-kbps/
- SGPC Live Kirtan, Sri Harmandir Sahib (YouTube) (ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ ਤੋਂ ਸਿੱਧਾ ਪ੍ਰਸਾਰਣ): https://www.youtube.com/c/SGPCAmritsar-official. SGPC's own channel "SGPC, Sri Amritsar", linked from the sgpc.net footer. It moved here from the Kirtan library in `feature/kirtan-library`: live feeds are Radio stations only (`docs/KIRTAN-LIBRARY.md`). The Radio screen says it opens on YouTube.

### SikhNet channels (10): SikhNet channel

Credit: SikhNet Radio (play.sikhnet.com). Each row is the channel's own page on https://play.sikhnet.com/radio. The names are the ones the Radio screen already used.

| Channel | Page |
| --- | --- |
| All Gurbani Styles | https://play.sikhnet.com/radio/mixed |
| Western - Non Traditional | https://play.sikhnet.com/radio/western |
| Classical Raag | https://play.sikhnet.com/radio/classical |
| Simran (ਸਿਮਰਨ) | https://play.sikhnet.com/radio/simran |
| Sri Akhand Paath Sahib (ਸ੍ਰੀ ਅਖੰਡ ਪਾਠ ਸਾਹਿਬ) | https://play.sikhnet.com/radio/akhandpath |
| Siri Guru Granth Sahib in English | https://play.sikhnet.com/radio/akhandpath-english |
| The Classics | https://play.sikhnet.com/radio/classics |
| Gurbani Katha - Punjabi | https://play.sikhnet.com/radio/katha-punjabi |
| Gurbani Katha - English | https://play.sikhnet.com/radio/katha-english |
| Stories | https://play.sikhnet.com/radio/stories |

### Live Gurdwara channels (31): Live Gurdwara channel

Credit: SikhNet Radio (play.sikhnet.com). These are the Live Gurdwaras channels of SikhNet Radio (Takht Sachkhand Sri Hazur Sahib is SikhNet's permanent channel run with the Hazur Sahib management). The place is in `note`. A channel can be off air at times; its page still answers.

| Gurdwara | Place | Page |
| --- | --- | --- |
| Sri Harimandir Sahib (ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ) | Amritsar, Punjab, India | https://play.sikhnet.com/radio/channel50 |
| Gurdwara Dukh Niwaran Sahib (Ludhiana) (ਗੁਰਦੁਆਰਾ ਦੁੱਖ ਨਿਵਾਰਨ ਸਾਹਿਬ) | Ludhiana, Punjab, India | https://play.sikhnet.com/radio/dukh-nivaran-sahib-ludhiana |
| Takhat Sachkhand Sri Hazur Sahib (ਤਖ਼ਤ ਸੱਚਖੰਡ ਸ੍ਰੀ ਹਜ਼ੂਰ ਸਾਹਿਬ) | Nanded, Maharashtra, India | https://play.sikhnet.com/radio/sachkhand-hazur-sahib |
| Gurudwara Gupatsar Sahib (ਗੁਰਦੁਆਰਾ ਗੁਪਤਸਰ ਸਾਹਿਬ) | Manmad, Maharashtra, India | https://play.sikhnet.com/radio/gupatsar-sahib-manmad |
| Gurdwara Bangla Sahib (ਗੁਰਦੁਆਰਾ ਬੰਗਲਾ ਸਾਹਿਬ) | New Delhi, India | https://play.sikhnet.com/radio/banglasahib |
| Gurdwara Sis Ganj Sahib (ਗੁਰਦੁਆਰਾ ਸੀਸ ਗੰਜ ਸਾਹਿਬ) | Chandni Chowk, Delhi, India | https://play.sikhnet.com/radio/gurdwara-sis-ganj-sahib |
| Dasmesh Darbar | Surrey, BC, Canada | https://play.sikhnet.com/radio/dashmesh-darbar-surrey |
| Dukh Nivaran Sahib (Surrey) | Surrey, BC, Canada | https://play.sikhnet.com/radio/dukh-nivaran-sahib-surrey |
| Fremont | Fremont, California, USA | https://play.sikhnet.com/radio/gurdwara-sahib-fremont |
| Dashmesh Culture Center | Calgary, Alberta, Canada | https://play.sikhnet.com/radio/dashmesh-culture-center-alberta |
| Guru Nanak Sikh Gurdwara | Surrey, BC, Canada | https://play.sikhnet.com/radio/guru-nanak-sikh-gurdwara-surrey |
| Gurdwara San Jose | San Jose, California, USA | https://play.sikhnet.com/radio/gurdwara-san-jose |
| Western Singh Sabha | Williams Lake, BC, Canada | https://play.sikhnet.com/radio/western-singh-sabha |
| Sukh Sagar | New Westminster, BC, Canada | https://play.sikhnet.com/radio/sukh-sagar-new-westminster |
| Hacienda De Guru Ram Das | Espanola, New Mexico, USA | https://play.sikhnet.com/radio/hacienda-de-guru-ram-das |
| Singh Sabha Washington | Renton, Washington, USA | https://play.sikhnet.com/radio/singh-sabha-renton |
| Singh Sabha Surrey | Surrey, BC, Canada | https://play.sikhnet.com/radio/singh-sabha-surrey |
| Siri Guru Singh Sabha | Derby, UK | https://play.sikhnet.com/radio/siri-guru-singh-sabha-derby-uk |
| Ontario Khalsa Darbar | Mississauga, Ontario, Canada | https://play.sikhnet.com/radio/channel80 |
| Nanak Naam Jahaj | New Jersey, USA | https://play.sikhnet.com/radio/nanak-naam-jahaj |
| El Sobrante | El Sobrante, California, USA | https://play.sikhnet.com/radio/el-sobrante |
| Stockton Sikh Temple | Stockton, California, USA | https://play.sikhnet.com/radio/stockton-sikh-temple |
| Sri Guru Singh Sabha Malton | Mississauga, Ontario, Canada | https://play.sikhnet.com/radio/sri-guru-singh-sabha-malton |
| Guru Nanak Dwara | Phoenix, Arizona, USA | https://play.sikhnet.com/radio/guru-nanak-dwara |
| Gurdwara Sahib West Sacramento | West Sacramento, California, USA | https://play.sikhnet.com/radio/gurdwara-sahib-west-sacramento |
| Gurdwara Sahib Glenwood | Sydney, Australia | https://play.sikhnet.com/radio/gurdwara-sahib-glenwood |
| Sikh Community Gurdwara | Covina, California, USA | https://play.sikhnet.com/radio/channel75 |
| Gurdwara Singh Sabha | Buena Park, California, USA | https://play.sikhnet.com/radio/channel76 |
| Khalsa Care Foundation | Los Angeles, California, USA | https://play.sikhnet.com/radio/channel72 |
| Sikh Temple Riverside | Jurupa Valley, California, USA | https://play.sikhnet.com/radio/channel67 |
| Sikh DharamSal of San Antonio | San Antonio, Texas, USA | https://play.sikhnet.com/radio/channel81 |

### Amritvela (1): Amritvela

- Amritvela live kirtan: https://www.youtube.com/@amritvelatrustlive. Credit: Amritvela Trust (YouTube: AMRITVELA TRUST LIVE). It is the same channel as the Amritvela screen (`docs/AMRITVELA.md`). In the app the row opens that screen, where YouTube's official player plays it. Hiding this row hides the Amritvela group on the Radio screen.

## Kirtan library (10)

Recordings and archives only, never live feeds (the dashboard refuses those). Each row names its ragi or jatha and its source. The full table, and how the raga is worked out, is in `docs/KIRTAN-LIBRARY.md`.

- SGPC Kirtan portal, by ragi, by date, and Puratan Kirtan: https://kirtan.sgpc.net/, `cards.php`, `date_wise.php`, `puratan.php`. Official kirtan archive. Credit: SGPC, kirtan.sgpc.net.
- SikhNet Play artist directory, two playlists ("Dhur ki Bani in Raag Keertan", "Yesteryear classics") and three ragi pages (Bhai Bakhshish Singh, Bhai Balbir Singh, Bhai Arvinderjit Singh). Credit: SikhNet, play.sikhnet.com.

## Where they show

- **Radio screen** (`feat_radio`, `src/radio/logic.ts` `stationGroups`): SGPC Gurbani radio, SikhNet channels, Live Gurdwara channels, then Amritvela. Each station shows once (the same link or the same name counts as the same station), with its Gurmukhi name where there is one. A tap shows a short note, then opens the station's own page. If the dashboard has no rows of a SikhNet or Gurdwara kind at all, the screen falls back to its built-in names. If the owner hid every row of a kind, that group stays empty.
- **Listen tab** (`feat_listen`): under Radio and Kirtan, rows set to open the official page are listed as links with their credit ("Stations on their own sites", and the kirtan sources). They are never handed to the audio player. Licensed streams the owner adds keep playing as before.
- **Dashboard**: both lists show every row, hidden ones too, with Kind and Status filters, Play / Preview, Preview, edit and reorder. The app reads only the shown rows (`GET /api/content` and `/api/radio` for stations; the Kirtan library only from `/api/kirtan`, never in `/api/content`), without the status and link check fields; official-page rows also leave out the permission note and empty fields. The stations add about 11 KB to `/api/content`, which must stay under 150 KB (`backend/test.js`); that is why the Kirtan library moved to `/api/kirtan`.

## Seeding

`npm run seed:radio` and `npm run seed:kirtan` (`backend/scripts/seed-listen.js`, `mergeSeed` in `backend/listenseed.js`) can run any number of times, with the server running or stopped:

- rows the owner edited, hid, reordered or deleted are never changed or brought back;
- a starter row whose link or name the dashboard already has is skipped, so nothing shows twice;
- rows the seed added and nobody touched are refreshed when the starter list changes (for example a new link check).

What it wrote is kept in `DATA_DIR/radio-seed.json` and `DATA_DIR/kirtan-seed.json`. A brand-new server copies both lists on its first start, as before.

## Not added, to check later

- A separate SGPC "Gurbani radio" stream: sgpc.net has no radio link apart from the three Live Kirtan pages above.
- The Hazur Sahib, DSGMC (Bangla Sahib, Sis Ganj Sahib) and other Takht websites' own live pages: none was confirmed on an official site, so those Gurdwaras are linked through their SikhNet channels only.
- Gurmukhi names for the other stations: added only where the Gurdwara's Gurmukhi name is well known. A Punjabi speaker should check all Gurmukhi names.
