# Radio (`feat_radio`)

Radio stations in groups. With Radio on, a station that publishes an official https stream **plays inside the app**, in the app's own player bar. A station with no stream but an official embed player that allows framing shows that player in a frame. Every other station opens its own site, and its row says **Opens official site**. The Amritvela row opens the in-app Amritvela screen.

**Off by default.** `feat_radio` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). Switch it on in the dashboard (App settings). While it is off, the More card is hidden, `/radio` says "not switched on", and the Listen tab opens every station on its own site, as before. No in-app play happens with Radio off, and the failure count refuses reports.

## Where the stations come from

The stations come from the dashboard list **Radio stations** (rows set to open the official page; see `docs/LISTEN-SOURCES.md`). The app reads them from `GET /api/radio`: shown rows only, gzip and ETag. The phone keeps a copy for offline use, and the bundled starter list is used until the server first answers (`useRadioRows` in `src/listen/hooks.ts`). They left `/api/content` in this change, like the Kirtan library before them, because `/api/content` must stay under 150 KB (`backend/test.js`).

Groups, in order: **SGPC Gurbani radio**, **SikhNet channels**, **Live Gurdwara channels**, **More stations** (kind `Other`), and **Amritvela**. Hidden and needs-review rows are left out, and a station is shown once (same link or same name). While the dashboard has no rows of a SikhNet or Gurdwara kind, the built-in names show and open `https://play.sikhnet.com/radio`. Hiding the Amritvela row hides the Amritvela group. The credit card names every provider shown.

The starter list has **62 stations**: 46 from before and 16 new ones under More stations. Two of the new ones, Sikh Radio and AKJ.Org Radio, start in **needs review** because Node's link check could not reach them (see LISTEN-SOURCES), so the app shows **60**.

## How each station plays (the same rule everywhere)

`linkPlay` (`src/listen/logic.ts`) on the Listen tab and `rowAction` (`src/radio/logic.ts`) on the Radio screen use the same rule. The dashboard's **In the app** line under each row says which one applies.

| The row has | With Radio on | With Radio off |
| --- | --- | --- |
| an official **https** `stream` (the address the station's own page publishes) | **Plays here**: tap plays it in the player bar; tap again pauses | opens its site |
| no stream, but an official https `embed` player the broadcaster allows to be framed | **Official player here**: tap shows the station's own player in a card, and the listener presses its play button | opens its site |
| neither (or only an http stream) | **Opens official site**: a short note, then the site in the browser | the same |
| kind Amritvela | opens the in-app Amritvela screen (needs `feat_amritvela`) | the same |

- **https only.** The server sends `stream` and `embed` to the app only when they are https (`publicRow` in `backend/listenseed.js`), and the app checks again. An http stream (Amrit Bani, Desi Radio, AKJ, Baani.Net, the DSGMC page) stays in the dashboard, and the row opens the site.
- **The listener connects straight to the broadcaster.** The app uses its existing audio player (`expo-audio`; on the web the browser's own `<audio>`). Nothing is downloaded, recorded, stored or proxied by our server, and `streamFrom` / `embedFrom` (where an address was published) stay in the dashboard. All verified streams are Icecast or Shoutcast MP3/AAC, so no HLS library is needed.
- **The listener starts it.** Nothing plays on opening a screen. The embed frame gets no autoplay permission (web) and the WebView needs a tap to play (phones). Opening an embed pauses the player bar, so two sounds never play at once. No Gurbani is looped as decoration.

## The player bar

It is the same shared player as Listen (`src/listen/PlayerProvider.tsx`), so it **keeps playing while the listener moves between screens**, with lock-screen controls.

- **Full player** (Listen tab, and the top of the Radio screen while a station plays): LIVE RADIO, the station name, its note, Play / Pause, **Source: \<credit\>** and a small **Open on site** button. The sleep timer works as before.
- **Mini player** (other screens): name, state or Source line, Play / Pause, an **Open on site** icon and Close. Tapping it opens the Listen tab, or the Radio screen when Listen is off.
- **If the stream fails** (blocked, offline, refused, or no start within 20 s), the bar says plainly: *This station is not playing here right now. It may be off air, or the connection was blocked. You can listen on its own site.* It offers **Open on site** and **Try again**. An embed frame that does not load in 20 s shows the same kind of message.

## Failure count (dashboard)

Each failure is reported once per attempt to `POST /api/listen/failed { list, id, reason }` (`src/listen/report.ts`, `backend/listenfail.js`). The server counts it only while `feat_radio` is on, and only for a shown row that really plays in the app. The same address counts once every 10 minutes per row, and at most 60 times a day. `reason` is one word: timeout, network, refused, notfound, format, embed or other. `DATA_DIR/listen-failures.json` stores only counts, the last date and reason words: no address, device or account.

In **Radio stations** (and Kirtan library), each row shows *In the app (Radio on): plays in the app player bar · failed in the app 3 times, last 2026-11-26* with **Clear**, from `GET /api/admin/listen-failures` and `DELETE /api/admin/listen-failures/:list/:id`. Use **Check link** to see the current HTTP result.

## Kirtan tab and other lists

The **Kirtan** tab of Listen follows the same rule: a Kirtan library row with an official https `stream` plays in the bar, and one with an `embed` shows the player. The starter Kirtan rows are archive, playlist and artist pages with no single stream, so they keep opening their site, labelled Opens official site. **Paath audio** has its own switch (`feat_paath_audio`), approval and reader, and this change leaves it as it was.

## Permission

Playing an official stream in the app still uses the broadcaster's audio. Every starter row's permission note says **owner to ask**. The owner should get written permission from each broadcaster (SikhNet, SGPC and the stations under More stations) and note it in the row. Any station can be hidden at once in the dashboard.

## Files

- `app/radio.tsx`: the screen. Streams play through `useListen`, embeds show in `EmbedCard`, and other rows show the note and open the site.
- `src/radio/logic.ts`: names, words, groups, `rowAction`, `stationItem`, `openRow`. Plain TypeScript with no runtime imports.
- `src/listen/logic.ts`: `linkPlay`, `linkToItem`, `PLAY_TEXT`, `failReason`. `src/listen/hooks.ts`: `useRadioRows`. `src/listen/NowPlaying.tsx` and `MiniPlayer.tsx`: Source line and Open on site. `src/listen/EmbedCard.tsx`, `OfficialEmbed.tsx` (WebView), `OfficialEmbed.web.tsx` (iframe). `src/listen/report.ts`.
- `backend/listenseed.js`: fields (`stream`, `streamFrom`, `embed`, `embedFrom`), what the app may read, and the starter checks. `backend/listenfail.js`: the failure count. `backend/server.js`: `/api/radio`, `/api/listen/failed` and `/api/admin/listen-failures`. `backend/admin.html`: the In the app line, Clear, and the switch description.

Tests: `npm run test:radio-inapp`, which runs `backend/listenfail.test.js` (also in `npm test --prefix backend`), `npm run test:radio` (25) and `npm run test:listen` (11). They cover the groups, the in-app rule (stream, embed, site, Amritvela, https only, off when Radio is off), the same key and words on both screens, the starter counts, no address typed into the code, no autoplay, the player bar's Source line and Open on site, the failure report and count (Radio off, rows that do not play, the 10-minute limit, no addresses kept, Clear), and `/api/content` without Radio stations.
