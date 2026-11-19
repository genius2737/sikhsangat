# Play / Preview in the dashboard

The owner can listen to what the app plays without leaving `/admin` (behind the existing login).

## Where

- **Library (SikhLive)** → new **Tracks** card: every track (Kirtan and Shabad included, shown in the app or not), 50 at a time from `GET /api/admin/library/tracks?q=&heading=&noaudio=1&secure=1&offset=&limit=`.
- **Radio stations**, **Kirtan library**, **Vyakhya: katha links**: a Play column in the list, drawn 200 rows at a time with Show more (the list's own paging).
- **Amritvela (YouTube)**: new nav item with the app's two official embeds (live stream, latest uploads).

Each list shows `N playable · M not playable here` and a **No audio link** filter that lists only the rows with nothing to play (no link, a bad link, a page-only link, or plain http on an https dashboard).

## How each row plays (`backend/adminplay.js`, same rules as the app)

| Kind | Plays as |
| --- | --- |
| Library track, Kirtan library, Radio | the http(s) link streams in the browser's own `<audio>` (`preload="none"`) |
| Vyakhya | a direct `.mp3/.m4a/...` file streams; an album page or written vyakhya shows **Open source** |
| Amritvela | YouTube's official embed (`autoplay=0`), never a stream address |

One player bar at the bottom: title, artist or source with credit, Play / Pause, a seek bar when the source reports a length (live radio has none), **Open source**, and Close. If the browser cannot play the link (blocked, broken, http on https), it says so and leaves Open source.

Kirtan tracks with line timings of grade A or B (`GET /api/admin/library/track/:id/lines`) show the lines under the player and light the one being sung; others say they have no timings (or that their grade is too low).

## Rules kept

- Nothing is downloaded, stored, copied or proxied: the server returns only links and text; the browser plays straight from the source. The dashboard CSP allows `media-src https: http:` and `frame-src https://www.youtube.com` only.
- Nothing loads until Play is pressed. No public app code, API or switch changed.

Tests: `npm run test:admin-play` (also in `npm test --prefix backend`).
