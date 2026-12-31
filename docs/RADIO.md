# Radio (`feat_radio`)

Radio stations in groups. **Owner rule, 30 Nov 2026: nothing may send the person out of the app, so a station is listed only when it plays inside the app.** A station that publishes an official https stream plays in the app's own player bar. A station with no stream but an official embed player shows that player in a frame (a YouTube channel row plays the channel's live stream in YouTube's official player). A station with only a website is **not listed** on the Radio screen, the Listen tab or Search. The Amritvela row opens the in-app Amritvela screen.

**Off by default.** `feat_radio` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). Switch it on in the dashboard (App settings). While it is off, the More card is hidden, `/radio` says "not switched on", and the Listen tab opens every station on its own site, as before. No in-app play happens with Radio off, and the failure count refuses reports.

## Where the stations come from

The stations come from the dashboard list **Radio stations** (rows set to open the official page; see `docs/LISTEN-SOURCES.md`). The app reads them from `GET /api/radio`: shown rows only, gzip and ETag. The phone keeps a copy for offline use, and the bundled starter list is used until the server first answers (`useRadioRows` in `src/listen/hooks.ts`). They left `/api/content` in this change, like the Kirtan library before them, because `/api/content` must stay under 150 KB (`backend/test.js`).

Groups, in order: **SGPC Gurbani radio**, **SikhNet channels**, **Live Gurdwara channels**, **More stations** (kind `Other`), and **Amritvela**. Hidden and needs-review rows are left out, and a station is shown once (same link or same name). While the dashboard has no rows of a SikhNet or Gurdwara kind, nothing is shown for that kind: the built-in names have no stream, so they no longer open `https://play.sikhnet.com/radio`. Hiding the Amritvela row hides the Amritvela group. The credit card names every provider shown.

The starter list has **62 stations**: 46 from before and 16 new ones under More stations. Two of the new ones, Sikh Radio and AKJ.Org Radio, start in **needs review** because Node's link check could not reach them (see LISTEN-SOURCES), so the app shows **60**.

## How each station plays (the same rule everywhere)

`linkPlay` (`src/listen/logic.ts`) on the Listen tab and `rowAction` (`src/radio/logic.ts`) on the Radio screen use the same rule. The dashboard's **In the app** line under each row says which one applies.

| The row has | With Radio on | With Radio off |
| --- | --- | --- |
| an official **https** `stream` (the address the station's own page publishes) | **Plays here**: tap plays it in the player bar; tap again pauses | opens its site |
| no stream, but an official https `embed` player the broadcaster allows to be framed | **Official player here**: tap shows the station's own player in a card, and the listener presses its play button | opens its site |
| neither (or only an http stream) | **not listed** (30 Nov 2026) | not listed |
| kind Amritvela | opens the in-app Amritvela screen (needs `feat_amritvela`) | the same |

- **https only.** The server sends `stream` and `embed` to the app only when they are https (`publicRow` in `backend/listenseed.js`), and the app checks again. An http stream (Amrit Bani, Desi Radio, AKJ, Baani.Net, the DSGMC page) stays in the dashboard, and the row is not listed in the app.
- **The listener connects straight to the broadcaster.** The app uses its existing audio player (`expo-audio`; on the web the browser's own `<audio>`). Nothing is downloaded, recorded, stored or proxied by our server, and `streamFrom` / `embedFrom` (where an address was published) stay in the dashboard. All verified streams are Icecast or Shoutcast MP3/AAC, so no HLS library is needed.
- **The listener starts it.** Nothing plays on opening a screen. The embed frame gets no autoplay permission (web) and the WebView needs a tap to play (phones). Opening an embed pauses the player bar, so two sounds never play at once. No Gurbani is looped as decoration.

## The player bar

It is the same shared player as Listen (`src/listen/PlayerProvider.tsx`), so it **keeps playing while the listener moves between screens**, with lock-screen controls.

- **Full player** (Listen tab, and the top of the Radio screen while a station plays): LIVE RADIO, the station name, its note, Play / Pause, Volume and the sleep timer. No button leads to the station's site (owner, 31 Dec 2026); who provides it is on the Credits page, and there is no More options, as live radio has nothing more to choose. The sleep timer works as before.
- **Mini player** (other screens): name, state, Play / Pause, Save, Volume and Close. Tapping it opens the Listen tab, or the Radio screen when Listen is off.
- **If the stream fails** (blocked, offline, refused, or no start within 20 s), the bar says plainly: *This station is not playing here right now. It may be off air, or the connection was blocked. Try again in a little while.* It offers **Try again**. An embed frame that does not load in 20 s shows the same kind of message.

## Failure count (dashboard)

Each failure is reported once per attempt to `POST /api/listen/failed { list, id, reason }` (`src/listen/report.ts`, `backend/listenfail.js`). The server counts it only while `feat_radio` is on, and only for a shown row that really plays in the app. The same address counts once every 10 minutes per row, and at most 60 times a day. `reason` is one word: timeout, network, refused, notfound, format, embed or other. `DATA_DIR/listen-failures.json` stores only counts, the last date and reason words: no address, device or account.

In **Radio stations** (and Kirtan library), each row shows *In the app (Radio on): plays in the app player bar · failed in the app 3 times, last 2026-11-26* with **Clear**, from `GET /api/admin/listen-failures` and `DELETE /api/admin/listen-failures/:list/:id`. Use **Check link** to see the current HTTP result.

## The hourly check

Once an hour the server asks every station the app shows for its first moment of sound (2 KB), three at a time, then closes the connection (`backend/radiocheck.js`, asked for by the owner on 24 Dec 2026). It uses the redirect and private-address rules of Check link (`backend/linkcheck.js`). Nothing is recorded, kept or passed on.

| Answer | Means | Counts |
| --- | --- | --- |
| Sound, a playlist, or Shoutcast's old greeting | Answering | sets the count to zero and brings the station back |
| HTTP 404, 410, 500, 502, 504 or 52x; nobody listening at the address; a web name that does not exist; an expired or wrong certificate; a web page or text instead of sound; an answer that closes with no sound | Dead | one failure |
| HTTP 401, 403, 429, 451, 503; a time limit (15 s); a dropped connection; a certificate chain this server cannot follow | No clear answer: it may still play for listeners | nothing |

- **A station is left out of the app after 3 failures in a row, over more than an hour**, and comes back at the first good answer. Phones ask again every ten minutes at most, when a page opens. Only the silent sound quality of a station goes; its other qualities stay.
- **When no station answers, or more than half of the listed ones fail at once, nothing is counted**: the server's own internet is probably down. The other side of this: 10 of the starter stations share one SikhNet server, so if only that one fails they all stay in the list, and the dashboard says why.
- **YouTube channels are not checked.** Only YouTube's own player can say whether a channel is live, so that is still learned from listeners (two reports hide it for an hour, as before). A row with a single YouTube video is asked of YouTube's public oEmbed address: 404 means the video is gone.
- **The owner's list is never written**: not its status, approval or review. A hidden station is not asked. One the owner shows by hand (Show), or keeps with **Show anyway**, is checked but never hidden, until **Let the check hide it** is pressed.
- The dashboard's Radio stations page says for each station Answering, Failed N times, Hidden or No clear answer, and when it was checked. **Check now** runs a round at once.
- The state is in `DATA_DIR/radio-check.json`. A damaged file starts again from nothing, an edited address starts from zero, and if no check has run for six hours nothing stays hidden. The first round is five minutes after a start. `RADIO_CHECK=off` stops the timer.

Tests: `npm run test:radio-check` (a server on the same machine stands in for the stations; no outside address is asked).

## Kirtan tab and other lists

The **Kirtan** tab of Listen follows the same rule: a Kirtan library row with an official https `stream` plays in the bar, and one with an `embed` shows the player. The starter Kirtan rows are archive, playlist and artist pages with no single stream, so they keep opening their site, labelled Opens official site. **Paath audio** has its own switch (`feat_paath_audio`), approval and reader, and this change leaves it as it was.

## Permission

Playing an official stream in the app still uses the broadcaster's audio. Every starter row's permission note says **owner to ask**. The owner should get written permission from each broadcaster (SikhNet, SGPC and the stations under More stations) and note it in the row. Any station can be hidden at once in the dashboard.

## Files

- `app/radio.tsx`: the screen. Streams play through `useListen`, embeds show in `EmbedCard` (no button to the station's site).
- `src/radio/logic.ts`: names, words, groups, `rowAction`, `stationItem`, `playsHere` (`openRow` was removed). Plain TypeScript with no runtime imports.
- `src/listen/logic.ts`: `linkPlay`, `linkToItem`, `PLAY_TEXT`, `failReason`. `src/listen/hooks.ts`: `useRadioRows`. `src/listen/NowPlaying.tsx` and `MiniPlayer.tsx`: the player bar. `src/listen/EmbedCard.tsx`, `OfficialEmbed.tsx` (WebView), `OfficialEmbed.web.tsx` (iframe). `src/listen/report.ts`.
- `backend/listenseed.js`: fields (`stream`, `streamFrom`, `embed`, `embedFrom`), what the app may read, and the starter checks. `backend/listenfail.js`: the failure count. `backend/server.js`: `/api/radio`, `/api/listen/failed` and `/api/admin/listen-failures`. `backend/admin.html`: the In the app line, Clear, and the switch description.

Tests: `npm run test:radio-inapp`, which runs `backend/listenfail.test.js` (also in `npm test --prefix backend`), `npm run test:radio` (25) and `npm run test:listen` (11). They cover the groups, the in-app rule (stream, embed, site, Amritvela, https only, off when Radio is off), the same key and words on both screens, the starter counts, no address typed into the code, no autoplay, the player bar with no button to the station's site, the failure report and count (Radio off, rows that do not play, the 10-minute limit, no addresses kept, Clear), and `/api/content` without Radio stations.

## Every station tested (1 December 2026)

Each stream address in the live data folder (`DATA_DIR/radio.json`, 62 rows, 50 with a stream) was played for 8 seconds
with ffmpeg on this PC; the rows with no stream were looked up on the station's own page. Nothing was recorded or kept.

**Shown to users (24/7 rows), all play inside the app: 16 stations.**

| Station | How it plays | Result |
| --- | --- | --- |
| 9 SikhNet channels (All Gurbani Styles, Western, Classical Raag, Simran, Sri Akhand Paath Sahib, SGGS in English, The Classics, Katha Punjabi, Stories) | our player, radio.sikhnet.com | 9 of 9 played 8 s |
| Dukh Nivaran Sahib (Surrey) | our player, radio.sikhnet.com | played |
| SGPC Live Kirtan 24 / 48 / 128 kbps | our player, live.sgpc.net | fail in ffmpeg (the server's certificate chain is incomplete), **play in Chromium** (C-2 audit, 14 of 14). Risk on Android, not tested on a phone |
| SGPC Live Kirtan (YouTube) | YouTube's official player, the channel's live stream (channel id `UCYn6UEtQ771a_OWSiNBoG8w`) | embed answers 200; plays only while SGPC is live |
| Harman Radio | our player | played |
| Gurbani Kirtan 24/7 | our player, **new**: `https://gurbanikirtan.radioca.st/start.mp3` (the station's own site uses TuneIn's player s239511; TuneIn's public tune listing names this direct stream) | played. Its TuneIn embed is no longer needed |

**Shown rows that do not play, so they are now hidden from users (reason):**

| Station | Reason |
| --- | --- |
| Desi Radio | only an **http** stream (`http://desi.canstream.co.uk:8001/live.mp3`, plays, but the https form fails). The app plays https only (an https web page and Android block http audio) |
| Baani.Net Kirtan Radio | its stream (`radio.baani.net:8019/stream`) does not answer (connection timed out); the site's own player uses the same address |

**Hidden or needs-review rows (owner to ask; not shown, tested anyway):** 29 of 36 streams play. Fail: 7 SikhNet Gurdwara
channels answer **404** (Takhat Sachkhand Sri Hazur Sahib, Dasmesh Darbar, Sri Guru Singh Sabha Malton, Khalsa Care
Foundation, Sikh Temple Riverside, Sikh Community Gurdwara) or error (Guru Nanak Dwara). Panjab Radio now has its stream
(`https://lunar.citrus3.com:2020/stream/panjabgermany`, played) in the starter list, still hidden. Amrit Bani (http stream
does not answer), AKJ.Org, DSGMC Bangla Sahib, Sikh Channel and RED FM have no https stream; Hazur Sahib live and Amritvela
are YouTube channels (YouTube's player would play them if the owner shows them).

The live data folder is not changed by this job. To give the live list the two new streams, edit the two rows in the
dashboard (Radio stations) or reload the starter rows.

## Checked again on 2 December 2026 (owner request v5, part 1.5)

`node scripts/radio/probe-streams.cjs` asks every stream in the starter list (`src/data/seed/radio.json`) for its first
bytes (status, content type, redirects, https) and runs each through the one resolver (`backend/mediaresolve.js`). Nothing
is played, recorded or kept. Result: **16 stations play inside the app**, 2 are hidden.

| Station | Resolver | Answer | Type | Redirects | https |
| --- | --- | --- | --- | --- | --- |
| 9 SikhNet channels | native-audio | 200 | audio/mpeg | 0 | yes |
| Dukh Nivaran Sahib (Surrey) | native-audio | 200 | audio/mpeg | 0 | yes |
| SGPC Live Kirtan 24 kbps (`live.sgpc.net:8444/;`) | native-audio | 200 | audio/aacp (Shoutcast) | 0 | yes |
| SGPC Live Kirtan 48 kbps (`:8442/;`) | native-audio | 200 | audio/aacp | 0 | yes |
| SGPC Live Kirtan 128 kbps (`:8443/;`) | native-audio | 200 | audio/aacp | 0 | yes |
| SGPC Live Kirtan (YouTube) | official-embed (youtube-nocookie) | - | live embed | - | yes |
| Harman Radio | native-audio | 200 | audio/mpeg | 0 | yes |
| Gurbani Kirtan 24/7 | native-audio | 200 | audio/mpeg | 0 | yes |
| Desi Radio | blocked: only an http stream; its https address has a certificate for another name | - | - | - | no |
| Baani.Net Kirtan Radio | blocked: only an http stream, which did not answer | - | - | - | no |

Every stream the app plays is https; none redirects. The two hidden stations are in the dashboard under **Cannot play
inside**, with their reason. They come back by themselves once the broadcaster publishes an https stream and the row is
edited.

### Retry and the message

A station that fails is tried again by itself twice, 4 seconds apart (`STATION_RETRIES`, `STATION_RETRY_MS` in
`src/listen/logic.ts`). While it does, the player says "This station is not playing right now. Trying again…". If it still
fails, the player says "This station is not playing right now", explains it may be off air, and offers Try again. No button
opens the station's site. Recordings are not retried by themselves.

### SGPC streams on Android: the cause and the fix

The cause: `live.sgpc.net` serves a certificate that chains to **emSign Root CA - G1** (eMudhra, India). That root is in
Mozilla's list, which Node, Chrome and Firefox trust, so the streams play there. It is **not** in every phone's store: it
is missing on older Android versions (and on Windows' own store, which is why ffmpeg failed on 1 December). On such a phone
the TLS handshake fails before any sound arrives, and the app shows the station as not playing.

The fix, in configuration only, is `plugins/withRadioNetwork.js`, an Expo config plugin listed in `app.json`:

- It writes `res/xml/network_security_config.xml`, which trusts the phone's own roots plus the emSign root, **for
  `live.sgpc.net` only**.
- It copies the root certificate (`assets/certs/emsign-root-ca-g1.pem`, public, no key, checked by its SHA-256 fingerprint
  in `backend/cannotplay.test.js`) into `res/raw`.
- It sets `android:networkSecurityConfig` and keeps `usesCleartextTraffic="false"`: plain http stays off everywhere.

It applies at `npx expo prebuild` or an EAS build; Expo Go cannot use it. **Needs the owner:** build the Android app and
play the three SGPC streams on an older phone (docs/PHONE-TEST.md, Radio). If SGPC ever fixes its certificate chain, the
plugin does no harm. Apple's root list includes emSign roots, so iOS should need nothing; that is also unchecked
on a real iPhone.
