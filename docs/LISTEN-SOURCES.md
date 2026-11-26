# Radio stations and Kirtan library: sources

The dashboard lists **Radio stations** and **Kirtan library** used to show 0 items. A server copies its built-in starter list only the first time it starts, and the starter files (`src/data/seed/radio.json`, `kirtan.json`) were empty. They now hold the sources below, and `npm run seed:radio` / `npm run seed:kirtan` add them to a server that already started with the empty lists.

## The rule: link, credit, never host

Every starter row is a link to the source's **own page or official player** (`opens: official page`), with the source named in `credit`. Sangat Saathi is a mediator:

- No audio is downloaded, stored, copied or proxied by our server. The listener's phone or browser connects straight to the broadcaster.
- Where a source's own official page publishes its stream (the address its own player plays), the row keeps that address in `stream`, and `streamFrom` says where and when it was published. The dashboard's Play streams it in the player bar so the owner can listen and check it. With **Radio switched on** (`feat_radio`), the app plays an **https** stream in its own player bar too (`docs/RADIO.md`). An http stream stays in the dashboard. A stream address is never guessed and never taken from another app (see "Official stream addresses" below).
- Where a source has no stream but its page shows an official **embed player** that the broadcaster allows to be framed (no `X-Frame-Options` or `frame-ancestors` refusal), the row keeps its address in `embed`, and `embedFrom` says where it is and that framing is allowed. With Radio on, the app shows that player in a frame and the listener presses its play button. A row has a stream or an embed, never both.
- Any other row opens the source's page in the browser, and the app labels it **Opens official site**. A row may be switched to `in-app player` (a licensed stream with full fields) only with the owner's **written permission**.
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
| `stream` | The official stream address the row's own page publishes (blank when it publishes none). The app gets it only when it is https, and plays it only while Radio is on |
| `streamFrom` | Dashboard only: where `stream` is published and when, e.g. "Published by play.sikhnet.com/radio/mixed (the channel's own player), 2026-11-26" |
| `embed` | The official embed player address (https), only where the broadcaster allows framing and there is no stream |
| `embedFrom` | Dashboard only: where `embed` is published, that framing is allowed, and the date |
| `twentyFourSeven` | Radio, dashboard only: `true` when the station's official site or player shows it broadcasts 24 hours a day, 7 days a week (continuous or automated); `false` when it runs only during programmes or live events, or no official source confirms it. Blank: not checked yet |
| `twentyFourSevenNote` | Radio, dashboard only: the reason and the official source, with the date |

## Radio: 24/7 stations only

The owner's rule: the Radio list keeps only stations that broadcast 24 hours a day, 7 days a week. Each of the 62 starter stations was checked on its official site or player page on 2026-11-26. Nothing was guessed: a station whose official source does not show 24/7 counts as not confirmed.

- **Shown (18)**: 9 SikhNet channels (automated AutoDJ streams), Dukh Nivaran Sahib (Surrey), Harman Radio, Gurbani Kirtan 24/7, Desi Radio, Baani.Net Kirtan Radio, and the 4 **SGPC Sri Harmandir Sahib live kirtan** rows, which are always kept (owner decision, even though sgpc.net gives no hours).
- **Hidden (42)**: never deleted. Their status is `hidden`, `twentyFourSeven` is `false` and `twentyFourSevenNote` says why (for example the local Gurdwara live streams that go "Offline" between programmes, or a schedule that stops at night).
- **Needs review (2)**: Sikh Radio and AKJ.Org Radio say 24/7 on their sites, but their link check failed, so they stay out of the app until it passes.

The starter-list check (`problems` in `backend/listenseed.js`) refuses a station without `twentyFourSeven` true or false and a note, and a non-24/7 station set to shown (the SGPC rows excepted). In the dashboard, **Radio stations** shows a counter ("18 shown, 42 hidden, 2 needs review"), the Status filter has **Hidden (not 24h)**, and each hidden station has a **Show** button that puts it back in the app with one click. The app lists only `shown` stations.

## Link check

`npm run check:listen-links` sends one plain HTTP GET to every link (redirects followed, the body is not read) and writes `checked` and `checkedOn`. Add `-- --data` to check the dashboard's own lists on a server, and `radio` or `kirtan` to check one list. A dead link (no answer, or HTTP 400 or more) is set to **needs review**, which keeps it out of the app. It is never deleted. A live link keeps the status it had, so a row the owner hid stays hidden.

**Checked on 2026-11-20: all 56 links answered HTTP 200** (46 stations, 10 kirtan sources). The 16 stations added on 2026-11-26 were checked that day (see "More stations" below).

## Radio stations (62)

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

### More stations (16): Other

Added on 2026-11-26 (`feature/radio-inapp-play`). Candidates came from a web search for popular, active Sikh and Punjabi radio. Each was kept only after its **own official site** was fetched (with curl for the page source, and WebFetch for the shown text) and the stream or player was found on that site. Directory and aggregator listings (TuneIn, Streema, onlineradiobox, sikhreligion.net, worldgurbaniradio.com) were used only to find names, never as a source for an address. The ids are stable (`other-…`), so `npm run seed:radio` adds them once.

| Station | Official page | In the app | Address and where it is published |
| --- | --- | --- | --- |
| Sikh Radio | sikhradio.com | plays here, but the row starts in **needs review** | `https://sikhradio.com/radio` (its own player's `streamUrl`; audio/mpeg). Node's link check refuses the site's incomplete certificate chain, and phones may too, so the owner should check it before showing it |
| My Punjabi Radio: Gurbani Radio | mypunjabiradio.com | plays here | `https://radio.mypunjabiradio.com/listen/gurbani_radio/radio.mp3` (in the page source; HTTP 206 audio/mpeg) |
| My Punjabi Radio: Nitnem Radio | mypunjabiradio.com | plays here | `https://radio.mypunjabiradio.com/listen/nitnem_radio/radio.mp3` (in the page source). The page link is `mypunjabiradio.com/#nitnem`, so the two rows are two links |
| Harman Radio (Australia) | harmanradio.com | plays here | `https://stream.harmanradio.com/main_48.mp3` (in the site's own player script; HTTP 200 audio/mpeg) |
| Radio India (Surrey, BC) | radioindia.ca | plays here | `https://video1.getstreamhosting.com:8078/xstream` (its Live Now link, confirmed by WebFetch) |
| Punjabi Radio USA (San Jose) | punjabiradiousa.com | plays here | `https://s5.voscast.com:9281/stream` (its own `<audio>` player; the number after `?` is a cache-buster and is left out) |
| Panjab Radio (UK) | panjabradio.co.uk/listen-live | official player here | embed `https://lunar.citrus3.com:2020/AudioPlayer/panjabgermany?mount=/stream`, the player frame on the Listen Live page (no framing refusal) |
| Gurbani Kirtan 24/7 (Brampton) | gurbanikirtan247.com | official player here | embed `https://tunein.com/embed/player/s239511/`, the frame of the site's own radio-player page (no framing refusal) |
| Amrit Bani Radio (UK) | amritbani.com | opens official site | Its stream is plain http, and the site says live programmes are coming back online soon |
| Desi Radio (Southall) | desiradio.org.uk/listen-now | opens official site | Its "Go Direct" stream is plain http |
| AKJ.Org Radio | akj.org/liveradio.php | opens official site; the row starts in **needs review** | Its stream is plain http. Node's link check got a connection reset (curl answered HTTP 200) |
| Baani.Net Kirtan Radio | radio.baani.net | opens official site | Its stream is plain http |
| Live Audio Kirtan, Gurdwara Bangla Sahib (DSGMC) | dsgmc.in | opens official site | The DSGMC page has the times (2:00 to 9:30 am and 4:00 to 9:30 pm IST) and an http stream |
| Takhat Sachkhand Sri Hazur Sahib live | the YouTube channel linked from hazursahib.com | opens official site | YouTube |
| Sikh Channel (UK TV) | sikhchannel.tv | opens official site | Television. No audio stream is published |
| RED FM Canada (CKYE 93.1, Vancouver) | redfm.ca | opens official site | No stream address in its page |

**Checked and left out:** Sher-E-Punjab Radio (sherepunjab.com is a "coming soon" placeholder, so the official site could not be confirmed), Spice Radio (spiceradio.ca is a Toronto hit-music station and its stream link answers with an account error), DSGMC Gurdwara Sis Ganj Sahib live audio (the page says "Coming Soon"), Akashvani Punjabi (an HLS-only general broadcaster, not a Sikh station), Sabras Radio and Radio XL (general Asian stations), and XL Gurbani Radio, Sukh Sagar Radio, Simran FM and SinghStation (no official site answered). Akaal Channel and Sangat TV publish no radio stream.

## Kirtan library (10)

Recordings and archives only, never live feeds (the dashboard refuses those). Each row names its ragi or jatha and its source. The full table, and how the raga is worked out, is in `docs/KIRTAN-LIBRARY.md`.

- SGPC Kirtan portal, by ragi, by date, and Puratan Kirtan: https://kirtan.sgpc.net/, `cards.php`, `date_wise.php`, `puratan.php`. Official kirtan archive. Credit: SGPC, kirtan.sgpc.net.
- SikhNet Play artist directory, two playlists ("Dhur ki Bani in Raag Keertan", "Yesteryear classics") and three ragi pages (Bhai Bakhshish Singh, Bhai Balbir Singh, Bhai Arvinderjit Singh). Credit: SikhNet, play.sikhnet.com.

## Where they show

- **Radio screen** (`feat_radio`, `src/radio/logic.ts` `stationGroups`): SGPC Gurbani radio, SikhNet channels, Live Gurdwara channels, More stations, then Amritvela. Each station shows once (the same link or the same name counts as the same station), with its Gurmukhi name where there is one. A station with an https stream plays in the app. One with an embed player shows it. Others show a short note, then open the station's own page (`docs/RADIO.md`). If the dashboard has no rows of a SikhNet or Gurdwara kind at all, the screen falls back to its built-in names. If the owner hid every row of a kind, that group stays empty.
- **Listen tab** (`feat_listen`): under Radio and Kirtan, rows set to open the official page are listed with their credit. With Radio on, the list is titled "Stations from their broadcasters", and https streams play in the player bar (**Plays here**), embed players show above the list (**Official player here**), and the rest say **Opens official site**. With Radio off they all open their site, as before. Licensed streams the owner adds keep playing as before.
- **Dashboard**: both lists show every row, hidden ones too, with Kind and Status filters, Play / Preview, Preview, Check link, edit and reorder. Each row also has an **In the app (Radio on)** line that says how it plays there and how often it failed (`backend/listenfail.js`). The app reads only the shown rows, without the status, link check, `streamFrom` and `embedFrom` fields. Official-page rows also leave out the permission note and empty fields. Stations come from `/api/radio` and the Kirtan library from `/api/kirtan`, and neither is in `/api/content`, which must stay under 150 KB (`backend/test.js`).

## Official stream addresses (dashboard Play, and the app's player bar when Radio is on)

Checked on 2026-11-26. Each address below appears on the official page named beside it:

- **SikhNet channels and Live Gurdwara channels (41):** each play.sikhnet.com/radio/<channel> page carries player data for its own channel, naming the stream it plays (`resource`, on radio.sikhnet.com). Each address was taken from the page whose channel slug matches the row's link.
- **SGPC Live Kirtan (3):** each sgpc.net Live Kirtan page has its own `<audio>` player under its heading: 24 kbps on port 8444, 48 kbps on 8442, 128 kbps on 8443, all on live.sgpc.net. The sidebar Live Kirtan widget on every sgpc.net page uses 8442. The cache-buster SGPC adds after the `;` (` nocache=889869`, with a space) is left out.
- **Paath audio (5):** each play.sikhnet.com/track/<slug> page carries player data for its own track (the entry for the page's slug), naming the track's audio address on www.sikhnet.com. That address redirects to the MP3 on media.sikhnet.com. Playlist and album pages have many tracks, so they keep opening their official player.
- **No stream:** the SGPC YouTube channel and Amritvela (YouTube). Amritvela plays YouTube's official embed; the SGPC channel opens on YouTube in a new tab. The Kirtan library rows are archive, playlist and artist pages, so they open their official player.

With Radio on, the app plays these addresses (all https) in its player bar, straight from the source (`docs/RADIO.md`). The six streams of the More stations are listed in their table above. The permission note stays "owner to ask", and the owner should get written permission from each broadcaster. The Paath audio addresses stay in the dashboard.

At the check, 40 of the 49 addresses answered (HTTP 200, or 206 for a track). Nine answered HTTP 404: eight live Gurdwara channels, which are off air between broadcasts, and Gurbani Katha - English. Their pages still publish those addresses, so they are kept. In the dashboard, **Check link** and **Check all links** show the current result, and the player bar says so when a stream cannot play.

| Station | Official page | Stream (published by that page) | Check, 2026-11-26 |
| --- | --- | --- | --- |
| All Gurbani Styles | play.sikhnet.com/radio/mixed | https://radio.sikhnet.com/proxy/channel1/stream_high_autodj | HTTP 200 · audio/mpeg |
| Western - Non Traditional | play.sikhnet.com/radio/western | https://radio.sikhnet.com/proxy/channel2/stream_high_autodj | HTTP 200 · audio/mpeg |
| Classical Raag | play.sikhnet.com/radio/classical | https://radio.sikhnet.com/proxy/channel3/stream_high_autodj | HTTP 200 · audio/mpeg |
| Simran | play.sikhnet.com/radio/simran | https://radio.sikhnet.com/proxy/channel4/stream_high_autodj | HTTP 200 · audio/mpeg |
| Sri Akhand Paath Sahib | play.sikhnet.com/radio/akhandpath | https://radio.sikhnet.com/proxy/channel5/autodj | HTTP 200 · audio/mpeg |
| Siri Guru Granth Sahib in English | play.sikhnet.com/radio/akhandpath-english | https://radio.sikhnet.com/proxy/sggsenglish/stream_high_autodj | HTTP 200 · audio/mpeg |
| The Classics | play.sikhnet.com/radio/classics | https://radio.sikhnet.com/proxy/channel6/stream_high_autodj | HTTP 200 · audio/mpeg |
| Gurbani Katha - Punjabi | play.sikhnet.com/radio/katha-punjabi | https://radio.sikhnet.com/proxy/katha/autodj | HTTP 200 · audio/mpeg |
| Gurbani Katha - English | play.sikhnet.com/radio/katha-english | https://radio.sikhnet.com/proxy/kathaenglish/autodj | HTTP 404 · text/html |
| Stories | play.sikhnet.com/radio/stories | https://radio.sikhnet.com/proxy/stories/autodj | HTTP 200 · audio/mpeg |
| Sri Harimandir Sahib | play.sikhnet.com/radio/channel50 | https://radio.sikhnet.com/proxy/channel09/live | HTTP 200 · audio/aacp |
| Gurdwara Dukh Niwaran Sahib (Ludhiana) | play.sikhnet.com/radio/dukh-nivaran-sahib-ludhiana | https://radio.sikhnet.com/proxy/channel10/live | HTTP 200 · audio/mpeg |
| Takhat Sachkhand Sri Hazur Sahib | play.sikhnet.com/radio/sachkhand-hazur-sahib | https://radio.sikhnet.com/proxy/channel7/live | HTTP 200 · audio/mpeg |
| Gurudwara Gupatsar Sahib | play.sikhnet.com/radio/gupatsar-sahib-manmad | https://radio.sikhnet.com/proxy/manmad/live | HTTP 200 · audio/mpeg |
| Gurdwara Bangla Sahib | play.sikhnet.com/radio/banglasahib | https://radio.sikhnet.com/proxy/gbanglasahib/live | HTTP 200 · audio/mpeg |
| Gurdwara Sis Ganj Sahib | play.sikhnet.com/radio/gurdwara-sis-ganj-sahib | https://radio.sikhnet.com/proxy/gsisganjsahib/live | HTTP 404 · text/html |
| Dasmesh Darbar | play.sikhnet.com/radio/dashmesh-darbar-surrey | https://radio.sikhnet.com/proxy/channel8/live | HTTP 404 · text/html |
| Dukh Nivaran Sahib (Surrey) | play.sikhnet.com/radio/dukh-nivaran-sahib-surrey | https://radio.sikhnet.com/proxy/dukhnivaransurrey/live | HTTP 200 · audio/mpeg |
| Fremont | play.sikhnet.com/radio/gurdwara-sahib-fremont | https://radio.sikhnet.com/proxy/channel13/live | HTTP 200 · audio/mpeg |
| Dashmesh Culture Center | play.sikhnet.com/radio/dashmesh-culture-center-alberta | https://radio.sikhnet.com/proxy/channel17/live | HTTP 200 · audio/mpeg |
| Guru Nanak Sikh Gurdwara | play.sikhnet.com/radio/guru-nanak-sikh-gurdwara-surrey | https://radio.sikhnet.com/proxy/channel21/live | HTTP 200 · audio/mpeg |
| Gurdwara San Jose | play.sikhnet.com/radio/gurdwara-san-jose | https://radio.sikhnet.com/proxy/channel18/live | HTTP 200 · audio/mpeg |
| Western Singh Sabha | play.sikhnet.com/radio/western-singh-sabha | https://radio.sikhnet.com/proxy/channel16/live | HTTP 200 · audio/mpeg |
| Sukh Sagar | play.sikhnet.com/radio/sukh-sagar-new-westminster | https://radio.sikhnet.com/proxy/channel11/autodj | HTTP 200 · audio/mpeg |
| Hacienda De Guru Ram Das | play.sikhnet.com/radio/hacienda-de-guru-ram-das | https://radio.sikhnet.com/proxy/channel12/live | HTTP 200 · audio/mpeg |
| Singh Sabha Washington | play.sikhnet.com/radio/singh-sabha-renton | https://radio.sikhnet.com/proxy/channel19/live | HTTP 200 · audio/mpeg |
| Singh Sabha Surrey | play.sikhnet.com/radio/singh-sabha-surrey | https://radio.sikhnet.com/proxy/channel20/live | HTTP 404 · text/html |
| Siri Guru Singh Sabha | play.sikhnet.com/radio/siri-guru-singh-sabha-derby-uk | https://radio.sikhnet.com/proxy/channel24/live | HTTP 200 · audio/mpeg |
| Ontario Khalsa Darbar | play.sikhnet.com/radio/channel80 | https://radio.sikhnet.com/proxy/okdarbar/live | HTTP 200 · audio/mpeg |
| Nanak Naam Jahaj | play.sikhnet.com/radio/nanak-naam-jahaj | https://radio.sikhnet.com/proxy/channel26/live | HTTP 200 · audio/mpeg |
| El Sobrante | play.sikhnet.com/radio/el-sobrante | https://radio.sikhnet.com/proxy/channel27/live | HTTP 200 · audio/mpeg |
| Stockton Sikh Temple | play.sikhnet.com/radio/stockton-sikh-temple | https://radio.sikhnet.com/proxy/channel29/live | HTTP 200 · audio/mpeg |
| Sri Guru Singh Sabha Malton | play.sikhnet.com/radio/sri-guru-singh-sabha-malton | https://radio.sikhnet.com/proxy/channel30/live | HTTP 404 · text/html |
| Guru Nanak Dwara | play.sikhnet.com/radio/guru-nanak-dwara | https://radio.sikhnet.com/proxy/gurunanakdwara/live | HTTP 404 · text/html |
| Gurdwara Sahib West Sacramento | play.sikhnet.com/radio/gurdwara-sahib-west-sacramento | https://radio.sikhnet.com/proxy/wsacramento/live | HTTP 200 · audio/mpeg |
| Gurdwara Sahib Glenwood | play.sikhnet.com/radio/gurdwara-sahib-glenwood | https://radio.sikhnet.com/proxy/glenwood/live | HTTP 200 · audio/mpeg |
| Sikh Community Gurdwara | play.sikhnet.com/radio/channel75 | https://radio.sikhnet.com/proxy/covina/live | HTTP 404 · text/html |
| Gurdwara Singh Sabha | play.sikhnet.com/radio/channel76 | https://radio.sikhnet.com/proxy/ssbuenapark/live | HTTP 200 · audio/mpeg |
| Khalsa Care Foundation | play.sikhnet.com/radio/channel72 | https://radio.sikhnet.com/proxy/khalsacare/live | HTTP 404 · text/html |
| Sikh Temple Riverside | play.sikhnet.com/radio/channel67 | https://radio.sikhnet.com/proxy/riverside/live | HTTP 404 · text/html |
| Sikh DharamSal of San Antonio | play.sikhnet.com/radio/channel81 | https://radio.sikhnet.com/proxy/sanantonio/live | HTTP 200 · audio/mpeg |
| SGPC Live Kirtan, Sri Harmandir Sahib (24 kbps) | sgpc.net/live-kirtan-sri-harmandir-sahib-24-kbps/ | https://live.sgpc.net:8444/; | HTTP 200 · audio/aacp |
| SGPC Live Kirtan, Sri Harmandir Sahib (48 kbps) | sgpc.net/live-kirtan-sri-harmandir-sahib-40-kbps/ | https://live.sgpc.net:8442/; | HTTP 200 · audio/aacp |
| SGPC Live Kirtan, Sri Harmandir Sahib (128 kbps) | sgpc.net/live-kirtan-sri-harmandir-sahib-128-kbps/ | https://live.sgpc.net:8443/; | HTTP 200 · audio/aacp |
| Japji Sahib (Chardikala Jatha) | play.sikhnet.com/track/japji-sahib-0 | https://www.sikhnet.com/gurbani/audio/play/5404 | HTTP 206 · audio/mpeg |
| Rehraas Sahib (Bibi Jaskiran Kaur) | play.sikhnet.com/track/rehraas-sahib | https://www.sikhnet.com/gurbani/audio/play/31611 | HTTP 206 · audio/mpeg |
| Kirtan Sohila (Bibi Jaskiran Kaur) | play.sikhnet.com/track/kirtan-sohila-9 | https://www.sikhnet.com/gurbani/audio/play/31609 | HTTP 206 · audio/mpeg |
| Sukhmani Sahib (Bhai Ragbhir Singh) | play.sikhnet.com/track/sukhmani-sahib-0 | https://www.sikhnet.com/gurbani/audio/play/8252 | HTTP 206 · audio/mpeg |
| Sukhmani Sahib Path (Chaliya 2020, day 3) (Bhai Gurpreet Singh (Amritvela Trust)) | play.sikhnet.com/track/sukhmani-sahib-path-mata-ji-22oct2020-day3-chaliya-2020 | https://www.sikhnet.com/gurbani/audio/play/94105 | HTTP 206 · audio/mpeg |

To refresh, open the station's official page and find the address its player plays. Change `stream` only if the page publishes a new one, and update `streamFrom` with the date.

## Seeding

`npm run seed:radio` and `npm run seed:kirtan` (`backend/scripts/seed-listen.js`, `mergeSeed` in `backend/listenseed.js`) can run any number of times, with the server running or stopped:

- rows the owner edited, hid, reordered or deleted are never changed or brought back;
- a starter row whose link or name the dashboard already has is skipped, so nothing shows twice;
- rows the seed added and nobody touched are refreshed when the starter list changes (for example a new link check);
- a reseed never switches a hidden station back to shown: a refreshed row that was hidden stays hidden (only the owner's **Show** re-shows it, and that edit is kept);
- new stations are stored with their `twentyFourSeven` and `twentyFourSevenNote`.

What it wrote is kept in `DATA_DIR/radio-seed.json` and `DATA_DIR/kirtan-seed.json`. A brand-new server copies both lists on its first start, as before.

## SikhLive.com live channels

SikhLive.com's Radio box links SikhNet radio and SGPC's 16 kbps live kirtan page (now HTTP 404); it has no stream of its own.
Both are already Radio stations above (the SikhNet channels and the SGPC Sri Harmandir Sahib rows), so none was added. The rest
of SikhLive.com and SikhNet Play's Browse collections are official links: docs/OFFICIAL-LINKS.md.

## Not added, to check later

- A separate SGPC "Gurbani radio" stream: sgpc.net has no radio link apart from the three Live Kirtan pages above.
- The Hazur Sahib, DSGMC (Bangla Sahib, Sis Ganj Sahib) and other Takht websites' own live pages: none was confirmed on an official site, so those Gurdwaras are linked through their SikhNet channels only.
- Gurmukhi names for the other stations: added only where the Gurdwara's Gurmukhi name is well known. A Punjabi speaker should check all Gurmukhi names.
