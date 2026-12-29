# Links that still do not open inside the app (24 Dec 2026)

Every row is listed in `docs/links-not-inapp.csv` (1,510 rows), built by `node --no-warnings scripts/links-csv.mjs
<server> <dataDir>` from the live data (read only, a scratch copy served on this PC). The CSV now covers every list:
the eight official link lists, Radio, News, Vyakhya and Sources. No approval status, data file, test or Gurbani text was
changed.

## What changed in this job

- **Website: pages show inside the app where the site allows it.** `src/links/webFrame.ts` lists the 19 sites whose own
  headers allowed framing on 24 Dec 2026 (`node scripts/links/inventory.cjs --probe`, headers only): sikhlive.com,
  gurmatveechar.com, gurugranthdarpan.net, kirtan.sgpc.net, five news sites and the radio stations' sites. The website
  CSP adds exactly those sites to `frame-src` (no wildcard). The web viewer (`src/links/Viewer.web.tsx`) asks the server
  again (`/api/framecheck`) each time a page opens. It frames the page only when the answer is "allowed", using the shared
  sandbox (no popups, no top navigation). Otherwise its card states the reason in plain words.
- Rows of those sites are no longer left out on the website (Vyakhya's 5 Guru Granth Darpan rows, the sources pages,
  news links, station sites in the player).
- Credits: on the website, a source link the website cannot show is replaced by a plain line saying why. It used to vanish.
- Phones: unchanged. Every page already opens in the app's own viewer (`react-native-webview`, `src/links/Viewer.tsx`).
- New test: `src/links/webFrame.test.mjs` (in `npm run test:links` and backend `npm test`).

## Why lists look short (checked against the live data)

No list is cut short by the app's code. I checked:
- the section tabs: no live row sits in a section without a tab;
- the "first 8 rows, Show all" rule;
- the Radio grouping: all 15 served stations are drawn;
- the web filters.

The short lists come from the data and the server:

| List | In the app | Why the rest are missing | Who can fix it |
| --- | --- | --- | --- |
| Kirtan links | 43 of 1,250 starter rows | 1,207 newer starter rows were never loaded into the live server. A server that has already run gets new starter rows only from `npm run seed:links` (a dry run on a copy shows +1,207). They are online audio, so they need the owner's approval once loaded. | Owner: run `npm run seed:links` on the server, then approve |
| Katha links | 35 of 83 | Same: +48 | Owner, as above |
| Dhadi Vaar | 370 of 401 | Same: +31 | Owner, as above |
| Paath links | 111 of 113 | Same: +2 | Owner, as above |
| History | 1 of 123 | 122 sikh-history.com rows are "needs review" in the live data | Owner approval |
| Amritvela | 287 of 304 | 17 rows "needs review" | Owner approval |
| Videos | 23 of 29 | 6 YouTube rows "needs review" (Gatka, Turban tying) | Owner approval |
| Radio | 15 of 53 | 37 "hidden" and 1 "needs review"; these statuses come from the starter data itself. 9 starter stations are not in the live file at all (removed earlier on the server). | Owner approval |
| Paath recordings (bani_audio) | 0 of 9 | No permission recorded yet: the server shows approved rows only | Owner permission |

## Still not inside the app, with the reason

| Rows | Where | Reason |
| --- | --- | --- |
| 11 News items (sgpc.net) | Website | SGPC now sends X-Frame-Options, so it refuses to be shown inside other websites (it allowed it on 1 Dec). The website shows the paper's headline card. The phone app opens the page in its own viewer. |
| 4 News items (unitedsikhs.org) | Website | The site refuses framing. Headline card on the website; phone viewer. |
| 122 History pages (sikh-history.com) | Website (and held back) | The site answers automated checks with HTTP 403, so its framing headers cannot be read. The app's saved copies (docs/SAVED-PAGES.md) are its route in. The rows are "needs review". |
| **Solved 29 Dec 2026, see the end.** 24 SikhLive video and speech pages (21 Videos, 3 Speeches) | Everywhere | The page's only player is the old Flash player (.swf/.flv). Nothing plays it any more, including the site itself. The app says so. |
| JioSaavn, Deezer, Amazon Music (1 Amritvela row each) | Website (and held back) | Each site refuses framing and has no player on the app's allowed list. Phone viewer only. |
| akj.org, redfm.ca (station sites) | Website | Refuse framing (X-Frame-Options). Not listed: neither station has an https stream. |
| punjabiradiousa.com, sikhradio.com | Website | One returned 403 and the other's certificate failed, so neither could be checked. Both are held back. |
| play.sikhnet.com/radio/... station pages | Website | Station pages, not recordings. The stream itself plays in the app's player; only the "station's site" link is left out on the website. |
| One Guru Granth Darpan page | Website | The frame check answered "could not be checked" (the page returned an error). The card says so. |

## Not done, and why

- No approval status was changed and no seed was loaded into the live data: new online audio rows wait for the owner.
- Rows of sites that refuse framing are still left out of the official link lists on the website, with the existing
  count line ("N more pages open inside the Sangat Saathi phone app"). Showing each one as a row with a note would
  break `scripts/links-web.test.mjs`, which requires those rows to stay off the website. That test was left as it is.
- History on the website still lists only pages the app keeps a saved copy of. Its one live SikhLive row is
  therefore not listed there, though the site allows framing. `src/inpage/logic.test.mjs` pins that exact filter line,
  so it was left unchanged. The phone app lists the row.
- Two backend tests were already failing before this job and still fail. Neither reads any file this job changed.
  `scripts/test-audit83.mjs` expects the old wording of the Try again button in `src/listen/NowPlaying.tsx`.
  `src/paath/audio.test.mjs` expects the old untranslated button label in the paath player. Every other backend test
  passes.
- The framed pages were checked by header reads only. No browser test was run against a real framed site (the
  website preview test, `npm run test:links-web`, needs a web build and was not run here). A site can still break out of
  a frame with its own script; the sandbox stops it from navigating our page or opening windows.
- No phone was used.

## 29 Dec 2026: the dead video pages are out

- Every SikhLive.com row of Speeches, Katha, Dhadi, Kirtan and Paath was read again with the app's own reader
  (`backend/pageaudio.js`), and the first recording of each was asked for: 555 answered. Katha, Dhadi, Kirtan and Paath have
  no dead page. In Speeches, 13 more pages were dead: their player is a YouTube video that YouTube has taken away.
- The 27 shown YouTube videos of Amritvela all answer and may be embedded. SikhNet Play pages were not asked that day.
- Out: 23 Videos rows and 17 Speeches rows. In: 42 and 14 YouTube videos. `backend/deadlinks.js` does the same on a server
  that already has its own list, once, and keeps what it took out in `<list>-dead.json`.
- To check the YouTube rows again: `node scripts/links/youtube-check.mjs videos_links speeches_links` (`--write` sets a
  dead one to "needs review").
