# Play / Preview in the dashboard

The owner can listen to what the app plays without leaving `/admin` (behind the existing login).

## Where

Every list whose rows can be played has a **Play** button in the row, right beside **Preview** and in the same style. Preview, Edit and Delete are unchanged. A row with nothing to play has no Play button (a small "No audio" badge instead).

- **Radio stations**, **Kirtan library**, **Vyakhya: katha links**, **Paath audio**, **Harmonium: melodies**, **Harmonium: exercises**, **TV: affirmation lists**: Play sits in the row's actions, before Preview, Edit and Delete. Lists draw 200 rows at a time with Show more.
- **Library (SikhLive)** → **Tracks** card: every track (Kirtan and Shabad included, shown in the app or not), 50 at a time from `GET /api/admin/library/tracks?q=&heading=&noaudio=1&secure=1&offset=&limit=`.
- **Kirtan library by raga**, **Kirtan Pothi tracks**, **Amritvela (YouTube)** (the app's two official embeds: live stream, latest uploads).
- **Search** results (when `feat_admin_search` is on): Play beside Preview, by the rule of the hit's own list.

### Play stays on screen

Play must be visible without scrolling sideways, on a 1365 x 768 laptop window and on a phone:

- **Editable lists**: the actions cell (Play, Preview, Check link, Edit, Delete, and Approve on Paath audio) sticks to the right edge of the table. Its buttons wrap onto two lines rather than widen it. The text columns give way first: below 1500 px wide they are cut shorter and the 4th and later columns are hidden; they stay in Preview and Edit. At phone width (820 px and less) each row is a card: the order arrows and the name, one more column, then the buttons. The 3rd and later columns are hidden, and the list's search and filters wrap.
- **Library (SikhLive)**: the Tracks card comes first, before Headings, Licence notes and Artists.
- **Kirtan library by raga**: the entries come first and the counts per raga and per ragi follow them. **Vyakhya**: the "Still without audio katha" card is under the list. On Kirtan library by raga and Kirtan Pothi tracks, the explanation is under the table.
- Play already sat in the first column on Library tracks, Kirtan library by raga, Kirtan Pothi tracks and Amritvela.

`backend/adminplayvisible.browser.test.mjs` opens every list at 1365 x 768 and at 390 x 844 in headless Chromium. It checks that the first row's Play is inside the window, is not covered by anything (the point at its centre is the button), is in the first screen, and that the page never scrolls sideways. It also checks this with the Preview panel open and with the player bar open, and that every button of a radio row with very long text is on screen. Set `ADMIN_PLAY_SHOTS=<folder outside the repo>` to save a screenshot of each list.

The lists with Play are one table in `backend/adminplay.js` (`LIST_KINDS` for the editable lists, `PLAY_PAGES` for the other pages). The dashboard draws its buttons from it, and **Feature check** → **Play in list rows** lists every list in the dashboard, whether its rows have Play, how it plays, and how many rows have a Play button now.

Each audio list shows `N playable in the bar · M open official player · K no link` and a **No audio link** filter that lists only the rows with no usable link at all (no link, or one that is not a web address). Rows that open the official player (a page-only link, or plain http on an https dashboard) still have Play; they are counted in the middle number. The Harmonium and TV lists call the same filter **Nothing to play**. `playWhere(info)` in `backend/adminplay.js` decides which of the three a row is: `bar`, `official` or `none`.

## Check link

Every row of Radio stations, Kirtan library, Vyakhya, Paath audio, Library tracks and Amritvela has a **Check link** button after Preview. **Check all links** beside the count checks every row the list shows: the filtered rows, or for Library tracks the 50 on the page. Each row's result shows under its buttons, one entry per link. The links are the stream or audio address Play uses, then the official page, for example `Stream: HTTP 200 · audio/mpeg · Page: HTTP 200` or `Stream: HTTP 404 · text/html`. A SikhNet Gurdwara channel that is off air answers 404 until it goes live again. Results stay in the page and are not saved.

The check runs on the server, `POST /api/admin/check-links { urls }` (`backend/linkcheck.js`; admin only, 1 to 10 links a request, the dashboard sends 3 requests at a time). It makes one GET per link with `Range: bytes=0-0`, reads only the status line and headers, and drops the connection. A page body or a live stream is never read, kept or passed on. It follows up to 5 redirects, reports the last address, and refuses links to this machine or a private network, including after a redirect or DNS lookup. To record results in the list itself, use `npm run check:listen-links` (docs/LISTEN-SOURCES.md).

## How each row plays (`backend/adminplay.js`, same rules as the app)

| Kind | Plays as |
| --- | --- |
| Library track, Kirtan library, Radio | the http(s) link streams in the browser's own `<audio>` (`preload="none"`) |
| Radio, Kirtan and Paath audio rows with a **stream** (the official stream or audio address the source's own page publishes; dashboard only) | that address streams in the bar; **Open source** is the official page |
| Radio and Kirtan rows set to open the official page, with no stream | the source's own page, exactly as the app opens it, in a new tab (the button says **Play (official player, new tab)**) |
| Vyakhya | a direct `.mp3/.m4a/...` file streams; an album page or written vyakhya opens the source in a new tab |
| Paath audio | its stream, or a direct audio file, streams; a YouTube video shows in YouTube's own embed in the bar; any other page opens in a new tab |

The starter Radio stations: 51 of 62 play in the bar. That is 50 streams (the 41 SikhNet channels, the 3 SGPC Live Kirtan pages and 6 of the More stations) plus the Amritvela row, which shows YouTube's embed. The other 11 open their official page in a new tab: the SGPC YouTube channel, the two stations with an official embed player (`embed`, which the app shows in a frame) and eight stations with no https stream. `stream` holds only an address the source's own page publishes, never one guessed, and `streamFrom` says where and when. With Radio on (`feat_radio`), the app gets https `stream` and `embed` addresses and plays them itself; `streamFrom` and `embedFrom` stay here. Under each Radio and Kirtan row, **In the app (Radio on)** says how the row plays in the app and how often it failed there, with **Clear** (docs/RADIO.md). **Check link** also checks the embed player.
| Amritvela | YouTube's official embed (`autoplay=0`) in the bar, never a stream address |
| Harmonium: melodies and exercises | the app's own harmonium sound, made in the browser from the notation (no sound file) |
| TV: affirmation lists | the TV app's flashes in the bar, with its limits (at most 3 a second, soft fades, capped sound, 10-minute cap) and the same warning as the Preview before the first run |

## The player bar

One bar at the bottom of the dashboard, on every page: the name, artist or source with credit, Play / Pause, a seek bar when the source reports a length (live radio has none), **Open source**, and **Stop** (stops and closes the bar). Pressing Play plays at once, on the same page; Play on another row switches to it; a second press on the playing row pauses it (or stops sound made in the browser). Esc stops harmonium or flashes. If the browser cannot play the link (blocked, broken, http on https), the bar says so and leaves Open source. A row that opens a new tab also shows its name in the bar, with Open source in case the browser blocked the tab.

Kirtan tracks with line timings of grade A or B (`GET /api/admin/library/track/:id/lines`) show the lines under the player and light the one being sung; others say they have no timings (or that their grade is too low).

Every Play is a plain button: Tab reaches it (then Preview), Enter or Space presses it.

## Rules kept

- Nothing is downloaded, stored, copied or proxied: the server returns only links and text; the browser plays straight from the source. The dashboard CSP allows `media-src https: http: blob:` and `frame-src https://www.youtube.com` only (`blob:` is for the Audio clean page, which plays files from the owner's own PC in the browser; see docs/AUDIO-CLEAN.md).
- Nothing loads until Play (or Check link) is pressed. No public app code, API or switch changed: the app's Radio screen still opens each station's official page.

Tests: `npm run test:admin-play`: `backend/adminplay.test.js` (the rules, the Play button, the list of lists; also in `npm test --prefix backend`) and `backend/adminplay.browser.test.mjs` (headless Chromium: Play beside Preview, plays at once in the bar, switches rows, new tab for official pages, Harmonium, TV flashes, Library, Amritvela, Search, Feature check, Tab and Enter; the audio is answered inside the browser, so nothing reaches the server; `ADMIN_PLAY_SKIP_BROWSER=1` skips it) and `backend/adminplayvisible.browser.test.mjs` (Play on screen at 1365 x 768 and at phone width, above; the same switch skips it).
