# Play / Preview in the dashboard

The owner can listen to what the app plays without leaving `/admin` (behind the existing login).

## Where

Every list whose rows can be played has a **Play** button in the row, right beside **Preview** and in the same style. Preview, Edit and Delete are unchanged. A row with nothing to play has no Play button (a small "No audio" badge instead).

- **Radio stations**, **Kirtan library**, **Vyakhya: katha links**, **Paath audio**, **Harmonium: melodies**, **Harmonium: exercises**, **TV: affirmation lists**: Play sits in the row's actions, before Preview, Edit and Delete. Lists draw 200 rows at a time with Show more.
- **Library (SikhLive)** → **Tracks** card: every track (Kirtan and Shabad included, shown in the app or not), 50 at a time from `GET /api/admin/library/tracks?q=&heading=&noaudio=1&secure=1&offset=&limit=`.
- **Kirtan library by raga**, **Kirtan Pothi tracks**, **Amritvela (YouTube)** (the app's two official embeds: live stream, latest uploads).
- **Search** results (when `feat_admin_search` is on): Play beside Preview, by the rule of the hit's own list.

The lists with Play are one table in `backend/adminplay.js` (`LIST_KINDS` for the editable lists, `PLAY_PAGES` for the other pages). The dashboard draws its buttons from it, and **Feature check** → **Play in list rows** lists every list in the dashboard, whether its rows have Play, how it plays, and how many rows have a Play button now.

Each audio list shows `N playable · M not playable here` and a **No audio link** filter that lists only the rows with nothing to play here (no link, a bad link, a page-only link, or plain http on an https dashboard). The Harmonium and TV lists call the same filter **Nothing to play**.

## How each row plays (`backend/adminplay.js`, same rules as the app)

| Kind | Plays as |
| --- | --- |
| Library track, Kirtan library, Radio | the http(s) link streams in the browser's own `<audio>` (`preload="none"`) |
| Radio and Kirtan rows set to open the official page | the source's own page, in a new tab (the button says **Play (new tab)**) |
| Vyakhya | a direct `.mp3/.m4a/...` file streams; an album page or written vyakhya opens the source in a new tab |
| Paath audio | a direct audio file streams; a YouTube video shows in YouTube's own embed in the bar; any other page opens in a new tab |
| Amritvela | YouTube's official embed (`autoplay=0`) in the bar, never a stream address |
| Harmonium: melodies and exercises | the app's own harmonium sound, made in the browser from the notation (no sound file) |
| TV: affirmation lists | the TV app's flashes in the bar, with its limits (at most 3 a second, soft fades, capped sound, 10-minute cap) and the same warning as the Preview before the first run |

## The player bar

One bar at the bottom of the dashboard, on every page: the name, artist or source with credit, Play / Pause, a seek bar when the source reports a length (live radio has none), **Open source**, and **Stop** (stops and closes the bar). Pressing Play plays at once, on the same page; Play on another row switches to it; a second press on the playing row pauses it (or stops sound made in the browser). Esc stops harmonium or flashes. If the browser cannot play the link (blocked, broken, http on https), the bar says so and leaves Open source. A row that opens a new tab also shows its name in the bar, with Open source in case the browser blocked the tab.

Kirtan tracks with line timings of grade A or B (`GET /api/admin/library/track/:id/lines`) show the lines under the player and light the one being sung; others say they have no timings (or that their grade is too low).

Every Play is a plain button: Tab reaches it (then Preview), Enter or Space presses it.

## Rules kept

- Nothing is downloaded, stored, copied or proxied: the server returns only links and text; the browser plays straight from the source. The dashboard CSP allows `media-src https: http: blob:` and `frame-src https://www.youtube.com` only (`blob:` is for the Audio clean page, which plays files from the owner's own PC in the browser; see docs/AUDIO-CLEAN.md).
- Nothing loads until Play is pressed. No public app code, API or switch changed.

Tests: `npm run test:admin-play`: `backend/adminplay.test.js` (the rules, the Play button, the list of lists; also in `npm test --prefix backend`) and `backend/adminplay.browser.test.mjs` (headless Chromium: Play beside Preview, plays at once in the bar, switches rows, new tab for official pages, Harmonium, TV flashes, Library, Amritvela, Search, Feature check, Tab and Enter; the audio is answered inside the browser, so nothing reaches the server; `ADMIN_PLAY_SKIP_BROWSER=1` skips it).
