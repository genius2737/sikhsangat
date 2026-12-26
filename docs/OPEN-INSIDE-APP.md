# Everything opens inside the app (owner request D, 29 Nov 2026; made strict on 30 Nov 2026)

**30 Nov 2026: NOTHING may send the person out of our app.** This overrides the earlier allowance for
"(leaves the app)" buttons. There is no button, link or frame anywhere in the app or the dashboard that opens another
website, another browser tab or another app. The section "30 Nov 2026 changes" below lists what changed; the older
text after it is kept as the record of request D, with its "leaves the app" parts replaced.

## 24 Dec 2026 changes (owner: every link opens inside the app; on the web, embed where the site allows it)

- The website now frames another site's page when that site's own headers allow it: the sites in
  `src/links/webFrame.ts` (checked 24 Dec 2026), and only after the server's header check (`/api/framecheck`) answers
  "allowed" for that page. The website CSP's `frame-src` adds exactly those sites. The frame uses the shared sandbox.
  This replaces the 2 Dec rule that the website never frames another site's page. That rule still holds for every
  site not on the list.
- A site that refuses gets a card saying so plainly, with no button that leaves the app. On Credits, the row says it.
- Every remaining case, with its reason: docs/links-still-not-opening.md and docs/links-not-inapp.csv.

## 19 Dec 2026 changes (owner: every link plays inside our app, never their site or app)

The owner reports he has the permissions for this content.

- **SikhNet Play and SikhLive.com pages are our own Recordings screen.** `app/view.tsx` shows every such link (track,
  album, playlist, collection and artist pages on play.sikhnet.com; every .htm, .html or folder page on sikhlive.com)
  as `src/pageaudio/Recordings.tsx`. The server reads the page once (`GET /api/page-audio?url=`, `backend/pageaudio.js`):
  for SikhNet the page's own data block, where each track row carries its audio address
  (www.sikhnet.com/gurbani/audio/play/<n>); for SikhLive every audio or video file the page links or embeds, and every
  YouTube video on it. The recordings play in the app's own player (Play all, queue, mini player); a video file plays
  on the same screen; a YouTube video in YouTube's official player inside the app; the page's albums and sub-pages open
  as more Recordings screens. Only names and addresses are read (kept 6 hours); no audio is fetched or stored by us.
- **When a page cannot be read:** the screen says so, with Try again, "Show the page in the app" (phones: the in-app
  viewer) and a search of the app for the title. Never a way out.
- **Removed, so nothing leaves:** "Open on SoundCloud" and "Open on SikhNet" (`src/inapp/openOutside.ts`) and "Open the
  website" (`src/links/external.ts`). The web viewer's card offers a search of the app instead. SikhNet pages are no
  longer framed on the website (the CSP's extra frame-src is gone).
- **On for good:** `feat_inapp_links`, `feat_inpage_play`, `feat_inapp_external_player`, `feat_web_hide_pages`,
  `feat_sikhnet_links` (docs/FEATURE-SWITCHES.md, Always on).
- A SikhNet audio play address (www.sikhnet.com/gurbani/audio/play/<n>) is now native audio in `backend/mediaresolve.js`.
- Still not inside the app on the website: pages on other sites (sikh-history.com, gurmatveechar.com,
  gurugranthdarpan.net, news papers) that are reading pages, because a website cannot show another site's page that
  refuses to be framed. The phone app shows them in its own viewer.

## 2 Dec 2026 changes (owner request v5, part 1)

- **One resolver.** `backend/mediaresolve.js` decides for every media address: native-audio, native-video, official-embed
  or blocked. The app (`src/links/embed.ts`), the dashboard and the server CSPs all use it. docs/PLAY-INVENTORY.md lists
  every play path with its file and status.
- **Embed allowlist, and nothing else:** `www.youtube-nocookie.com/embed`, `w.soundcloud.com/player`, `open.spotify.com/embed`,
  `embed.music.apple.com`. YouTube addresses become youtube-nocookie. Vimeo and other players are blocked. The OpenStreetMap
  embed stays as a map.
- **Frames:** every media frame has `sandbox="allow-scripts allow-same-origin allow-presentation"` and
  `referrerpolicy="strict-origin-when-cross-origin"`.
- **CSP:** the website installs a meta CSP; the dashboard and TV page send one. In each, `frame-src` is the allowlist plus the
  map and `media-src` is `'self' https: blob: data:`. As a result, **the website no longer frames any other site's page**:
  the web viewer always shows our card (title, source, story text where we have it).
- **Phone WebViews** (viewer, official embed, Amritvela players) refuse new windows (`setSupportMultipleWindows={false}`).
  `onShouldStartLoadWithRequest` lets an embed load only its own player address and its sub-frames.
  `originWhitelist` stays `['*']` on purpose: react-native-webview hands any address *outside* that list to the phone,
  meaning another app, which is the opposite of what we want. The tight list is therefore enforced in
  `onShouldStartLoadWithRequest` (`embedMayLoad` in the resolver). The "open in browser" paths were removed from these
  players.
- **"Read the page here".** Link rows that are pages, not media (about 1,900 in the starter lists), stay as pages by the
  owner's choice. Their button says "Read the page here", and they open in the in-app viewer. They are listed in the
  dashboard's **Cannot play inside** report.
- **Radio:** "Open original page" was removed from the player. A failing station retries twice, then says "This station is
  not playing right now" (docs/RADIO.md).

## 30 Nov 2026 changes

| Before (29 Nov) | Now |
| --- | --- |
| The web viewer's card for a page that forbids framing had "Open <site> (leaves the app)" | The card has **no button**. Rows whose site forbids framing are **hidden on the web** (`WEB_HIDDEN_HOSTS`, `shownOn` in `src/links/logic.ts`, applied in the shared links list). They still open inside the phone app's own viewer. |
| The phone viewer offered "Open in <app> (leaves the app)" for phone, email, SMS, WhatsApp and store links inside a page | A card says the link would open another app and was **not opened**; only OK |
| `openLink` handed `tel:` and `mailto:` to the phone | Not opened (returns false); `leaveApp` is **deleted** |
| Amritvela: "Open on YouTube", "Open on SoundCloud", "Open the Amritvela app" (store), the SoundCloud automatic station | **Removed.** "More from the trust" now plays each channel or album in its provider's official player inside the app (YouTube channel uploads with Live now, SoundCloud widget, Apple Music embed). The automatic station has no player (oEmbed 404), so it is no longer listed |
| Any YouTube, SoundCloud, Apple Music, Spotify, Vimeo or OpenStreetMap link opened that site's page | The viewer shows the provider's **official embed player** instead (`src/links/embed.ts`), on phones and the web. Nothing is downloaded; nothing autoplays |
| Gurdwaras "Directions" opened the maps app | **Map** and **Directions** (since 26 Dec 2026): Google's own map and OpenStreetMap's, one tap apart, on our Gurdwara map screen inside the app (`app/gurdwara-map.tsx`) |
| "Open Settings" buttons (Gurdwaras location, harmonium microphone, reminders) opened the phone's Settings app | Written steps instead |
| Family tree "Call" handed the number to the dialler | The number is shown as selectable text |
| Family tree Print opened a new browser window (web) | Prints from a hidden frame inside the page |
| Station embed frames on the web allowed popups (`allow-popups-to-escape-sandbox`) | Sandbox without popups or top navigation |
| Radio rows with only a website: a note, then the site | **Not listed** (docs/RADIO.md). The radio embed card lost "Open on site" |
| Dashboard: 7 "Open source" links and the player's link mode opened new tabs | They open the **in-dashboard viewer** (a frame when the site allows it, otherwise the address to copy) |

### Before and after counts (30 Nov 2026)

| | Before | After |
| --- | --- | --- |
| Ways out of the app in the code (`leaveApp`, `Linking.openURL`, `Linking.openSettings`, `window.open`, `geo:`) | 3 leaveApp buttons + 2 Amritvela buttons + Directions + 3 Settings buttons + Call + print window + tel/mailto = **12** | **0** |
| "Open on YouTube / SoundCloud / app" style buttons | 3 (Amritvela) + Open on site in the radio embed card | **0** |
| Dashboard links opening a new tab | 7 + the player's link mode | **0** |
| Frames allowed to open popups | 1 (station embed, web) | **0** |
| Links that play in an official embed player instead of a page | 0 | every YouTube / SoundCloud / Apple Music / Spotify / Vimeo / OpenStreetMap link (live data: 6 YouTube station links, 4 Amritvela rows) |
| Items hidden from users on the web (site forbids framing or refuses the check) | 0 (they had the leave button) | 122 Sikh History pages (sikh-history.com); radio rows of akj.org, redfm.ca, punjabiradiousa.com, sikhradio.com are hidden anyway (no https stream or not shown) |
| Radio stations listed that only opened a website | 2 shown (Desi Radio, Baani.Net) | 0 |

### What the phone app can show that the web cannot

On phones every page opens in the app's own WebView, where a site's framing block does not apply. So the phone app
shows, and the web does not: the **122 Sikh History pages** (sikh-history.com refuses our check, status 403), and pages
of akj.org, redfm.ca and punjabiradiousa.com (X-Frame-Options SAMEORIGIN) and sikhradio.com (no answer) if a row ever
links them. Probe run 1 Dec 2026 (`node scripts/links/inventory.cjs --probe`): every other site in the data allows
framing (sikhlive.com, play.sikhnet.com, sgpc.net, kirtan.sgpc.net, the three news papers, gurmatveechar.com,
gurugranthdarpan.net and the radio sites). youtube.com pages forbid framing, but YouTube links now play in YouTube's
embed player, which allows it.

**For the owner:** Sikh History on the web shows only the app's own Gurus timeline. Options: our own cited articles
(drafts in `docs/history-drafts/`, not published), or ask sikh-history.com for permission to be framed.

### Left as is (not a link out of the app)

- **Share** buttons (Sakhis, Gurdwaras) open the phone's own share sheet, where the person picks where to send the text.
  It does not open a website or a link; it is the person's own choice. If the owner wants these removed too, say so.
- Downloads of the person's own files (progress, family tree backup, a karaoke take): saved by the browser, no page opens.
- A news alert tap opens our own viewer (a path inside the app).
- The dashboard's "Open in app" opens Sangat Saathi itself (`sangatsaathi://`).

---

## The rule

Every outside link, whether it is in the code, the starter data, the live data or a row the owner adds in the
dashboard, goes through one function, `openLink` (`src/links/open.ts`). It opens the best allowed way, in this order:

1. **Our own screen**, where we have our own or licensed content. Examples: the Gurus timeline, Gurbani from BaniDB,
   and Library audio, which plays in our player.
2. **The provider's official player**: YouTube and SoundCloud embeds (Amritvela), a station's stream in our player,
   or a station's own player frame (Listen, Radio).
3. **The in-app viewer** (`app/view.tsx`): our header with **Back**, the page title, and a line "From <source>. Not
   made by Sangat Saathi.", then the page:
   - **Phones (Android, iOS)**: the page in a WebView inside the app. Web pages stay in it wherever they lead. Every
     address goes through the app's own check (`originWhitelist ['*']`). Without that, react-native-webview would
     hand addresses outside its list straight to the phone; the first version had this bug, found in review. A link to
     another app is not opened by itself: a card says so. Only a phone number, email, SMS, WhatsApp or store link
     gets a labelled "Open in … (leaves the app)" button; `javascript:`, `file:`, `intent:` and unknown kinds never do.
     Android Back goes back a page inside the viewer first.
   - The line under the header always names the page's real site, for example "From SGPC (sgpc.net)". A name given
     in the link itself is shown only next to the real address, so a made-up link cannot pass a page off as
     someone else's.
   - **Web**: the page is shown in a frame only when the site's own headers allow other sites to frame it. Our server
     checks this (`GET /api/framecheck`, `backend/framecheck.js`) by reading only the response headers
     (`X-Frame-Options`, `Content-Security-Policy: frame-ancestors`). It never reads or keeps the page. It only
     checks sites named in the owner's published content lists (the dashboard lists and the starter data), never
     sites from feedback, logs or other files anyone can write to. Every redirect must also go to such a site. Only
     ports 80 and 443 are used. Addresses on this machine or a private network are refused, IPv4-mapped and NAT64
     IPv6 forms included, and the checked address is the one connected to. A failed check is kept 10 minutes; an
     answer is kept 12 hours. Otherwise the app shows **its own card**: "This page cannot be
     shown inside the app here … We respect that, so the page is not copied or shown here." Since 30 Nov 2026 the card
     has **no button**, and rows of such sites are hidden on the web.

(20 Dec 2026: the one exception is the four sites whose pages the owner has permission to copy, SikhNet, Gurmat Veechar,
Sri Guru Granth Darpan and sikh-history.com. Their pages are saved on the server and shown in the app's own reader, on
the website too; see docs/SAVED-PAGES.md.)
A site's framing block is never worked around. There is no proxy, no scraping, and no copying of another site's text,
images or audio. The web frame cannot move the app itself or open new windows (it is sandboxed without
`allow-top-navigation` or `allow-popups`).

Since 30 Nov 2026 nothing leaves the app (see the table at the top).

## Automated check

`scripts/links/no-direct-open.test.mjs` (in `npm run test:links` and in backend `npm test`) fails when anything in
`app/`, `src/` or `public/` contains any of these:

- `Linking.openURL`, in any form (`Linking['openURL']`, a destructured `openURL`)
- `window.open`
- `openBrowserAsync`
- `clients.openWindow`
- `location.href =`, `location.assign()` or `location.replace()`
- an `<a href>`, or an outside `href` on any element (`<Link>`, `<Text>`)
- `target="_blank"`
- a created `<a>` element

It also fails if any WebView lacks `originWhitelist ['*']` with its own address check, since that is the one way a
page could open another app by itself.

The only exceptions are listed in the test, with a reason each:
- the opener itself;
- the family tree's print window;
- the three downloads of the person's own files (progress, family tree, a karaoke take);
- the news alert worker, which opens our viewer.

An exception that is no longer used also fails the test, so the list cannot go stale. It also fails if `leaveApp` is
used on a screen with no labelled button. The check tests itself on sample lines, so a broken pattern cannot pass
silently. It reads one line at a time, so a call split across lines in an unusual way could still slip past; code
review is still needed.

Rows added in the dashboard need nothing extra: every screen opens rows through `openLink`, so a new row follows
the rule automatically. `npm run test:links-web` checks this with dashboard-style rows served by the API.

## Before and after (counts)

| | Before | After |
| --- | --- | --- |
| Direct outside opens in screens (`Linking.openURL`, `window.open`, `clients.openWindow`) | **25 calls in 22 files**, plus 1 in the news alert worker | **0** (4 allowed lines: 3 in the opener, 1 print window) |
| Page links in the live data (all screens), opened in the browser | 5,838 | 0 opened in the browser; all 5,838 open in the in-app viewer |
| News alert taps (phone and web) | opened the paper's page in the browser | open the in-app viewer |
| Links in player frames (YouTube, SoundCloud, station frames) that lead elsewhere | opened in the browser | open the in-app viewer on top |

Live data folder, read 2026-11-29: 10,669 links. Of these, 5,838 are pages, 4,829 are audio the app plays itself
(not outside links), and 2 are player frames. The starter data has 2,277 more links.

### Every place that opened an outside link (before), and now

| Screen | What | Count | Sites | Before (web / phone) | Now |
| --- | --- | --- | --- | --- | --- |
| Sikh History | topic pages | 123 | sikh-history.com 122, sikhlive.com 1 | new tab / browser | viewer |
| Katha | pages | 35 | sikhlive.com, play.sikhnet.com | new tab / browser | viewer |
| Listen > Kirtan, Kirtan library | portals | 43 | play.sikhnet.com, sikhlive.com | new tab / browser | viewer |
| Listen > Kirtan list | official kirtan pages | 10 | play.sikhnet.com, kirtan.sgpc.net | new tab / browser | viewer |
| Dhadi Vaar and SikhSong | pages | 370 | sikhlive.com | new tab / browser | viewer |
| Speeches / Videos | pages | 22 / 23 | sikhlive.com | new tab / browser | viewer |
| Paath audio | official pages and players | 111 + 9 | sikhlive.com, play.sikhnet.com | new tab / browser | viewer |
| Vyakhya | written vyakhya pages | 120 | gurmatveechar.com, gurugranthdarpan.net, sikhlive.com, play.sikhnet.com | new tab / browser | viewer |
| Granths and sources | source pages | 4 | as named | new tab / browser | viewer |
| Radio, Listen > Radio | station pages (rows without a stream) | 62 | 17 sites | new tab / browser | viewer (streams still play in our player; 2 station frames) |
| News | paper pages | 127 | rozanaspokesman.com, sgpc.net, nawanzamana.in, sikhsiyasatnews.net | new tab / browser | viewer |
| Library, player card, mini player | "Open on site" for a recording | 4,779 | sikhlive.com | new tab / browser | viewer |
| Today's Hukamnama | the source credit page | 1 | sgpc.net | new tab / browser | viewer |
| Amritvela | YouTube channel; SoundCloud profile; links inside the players | 3 + | youtube.com, soundcloud.com | YouTube app or browser | viewer; the app-store button stays a labelled way out |
| Gurdwaras | OpenStreetMap credit; Directions | 1 + each place | openstreetmap.org; maps app | browser; maps app | credit in the viewer; Directions stays the maps app (labelled) |
| Family tree | Call | per person | phone | phone dialler | phone dialler (unchanged) |
| News alerts | tap on an alert | per alert | the paper | browser | viewer |

### Sites that cannot be shown inside the app on the web

These were checked on 2026-11-29 with one sample page per site (`node scripts/links/inventory.cjs --probe`). The app
asks again for each page when it is opened.

| Site | Links | Web answer | What the person sees on the web |
| --- | --- | --- | --- |
| sikh-history.com | 122 (Sikh History) | refuses automated checks (403), so **unknown** | our card + "Open Sikh History (sikh-history.com) (leaves the app)" |
| youtube.com (station pages) | 3 (Radio) | blocked (`X-Frame-Options: SAMEORIGIN`) | our card + labelled button |
| akj.org | 1 (Radio) | blocked (`SAMEORIGIN`) | our card + labelled button |
| redfm.ca | 1 (Radio) | blocked (`SAMEORIGIN`, `frame-ancestors 'self'`) | our card + labelled button |
| punjabiradiousa.com | 1 (Radio) | refused (403), unknown | our card + labelled button |
| sikhradio.com | 1 (Radio) | no answer to the check, unknown | our card + labelled button |

All other sites (sikhlive.com, play.sikhnet.com, gurmatveechar.com, the news papers, sgpc.net and the other radio
sites) sent no framing block, so on the web their pages show inside the app. On phones every page shows inside the
app in the WebView, because a framing block applies only to frames in other web pages, not to an app's own browser
view.

**Options for the owner** (pick per site):

1. **Sikh History**: write our own short, cited articles (drafts in `docs/history-drafts/`, not published). This is
   option (a), our own screen, and works everywhere.
2. Ask a site for permission to frame its pages, or for its own embed. If it then allows it in its headers, the app
   frames it with no change.
3. Keep the card. It is honest and works, but on the web it leaves the app.
4. Hide a row on the web only (it would need a new per-row setting in the dashboard; not built).

## Not covered / honest limits

- **No phone was used.** The phone viewer (WebView) is type-checked and follows the same rules as the existing
  Amritvela WebView, but it has not been opened on a device.
- The web frame check reads headers at the time of the tap. A page can still refuse to work inside a frame in other
  ways (a script that breaks out, a sign-in wall). The app does not detect that.
- A frame shows the other site's page as that site serves it. We do not change, copy or store it.
- The dashboard (`backend/admin.html`) is the owner's tool, not the app. Its "Open source" links still open a new
  tab on purpose.
- Signed out and signed in see the same thing: no screen changes how links open by account. The browser test runs
  signed out. The admin-added case is tested with dashboard-style rows served by the API, **not** by signing in to
  the dashboard and adding a row. That journey has not been tested.
- Android: plain `http://` pages may not load in a release build (Android blocks unencrypted pages by default). The
  "did not load" card then offers the labelled way out. A file a page offers for download is handled by the phone's
  WebView as it normally does; the app does not block downloads.

## Job 102: feat_inapp_links (off by default)

With the switch on: direct audio and video links play in the app player (`playMedia`, `src/links/plan.ts`); on the website a page that cannot be shown inside the app has one button, **Open the website** (`src/links/external.ts`, the only `window.open`), and its row is no longer hidden. Off: everything above is unchanged. Table of every link: notes\102-links-open-in-app.md.

## 20 Dec 2026: no way out inside phone pages

A check of the whole app after PR #12 (54 screens on the website preview: no link points outside the app, no
`target=_blank`, no other site framed) found ways out that never reach `onShouldStartLoadWithRequest` in a phone WebView.
They are closed for every WebView by `src/links/noWayOut.ts` (`useNoWayOut`, required by scripts/links/no-direct-open):

- the iPhone long-press preview and sheet (Open in Safari, Share): `allowsLinkPreview={false}` and the touch callout off
  in every frame;
- phone numbers, addresses and dates as system links (Call, Message, Maps): `dataDetectorTypes="none"`;
- the text-selection menu (Share, Search Web, other apps): one item, Copy, in the app's language.

In the page viewer (`src/links/Viewer.tsx`): a tapped link to another host is loaded by the app (iOS hands a tapped
link to an installed app, never a load the app starts); links the app plays (`takenByApp`) go to `openLink` from a tap,
a new-window link or a page's own button (at most once in 3 s per address and once a second in all); on Android
official player frames (`isPlayerFrame`) load in their page. SikhNet Play's home and radio pages open the app's own
SikhNet Play and Radio screens (`appScreen`). A SikhNet or SikhLive page that the site no longer has says so (page-audio
404, reason gone) and offers no Try again.

On the website a page of another site (a news story, Gurmat Veechar's or Guru Granth Darpan's pages) is never framed or
copied: its card offers a search of the app. On phones the same page opens inside the app's viewer.

## 20 Dec 2026: the website leaves out what it cannot show

Owner: nothing on the website may end on the "cannot be shown here" card. `deadOnWeb` (src/links/plan.ts) says when a
link is another site's own page (not an audio or video file, an official player or map, a SikhNet Play or SikhLive.com
page, or SikhNet Play's home or radio page); `isDeadHere` (src/links/useWebDead.ts) applies it on the website, and a page
the app keeps its own saved copy of (`setSavedCopyCheck`) is not dead. Left out on the website, kept in the phone app:
History's page rows (the Gurus timeline stays), Guru Granth Darpan's written vyakhya, source pages on Credits, Daily
Hukamnama and the map credit (their text stays), Kirtan library entries that open a page (server: `web=1`), Listen and
Paath rows that open a page, a station's own site in the player, a gurdwara's website and directions, and the owner's
own news item's link. Newspaper rows stay (owner: "news paper is fine"); they show the story card, and a web news
alert opens the News screen.

## Google's map (owner, 25 Dec 2026)

The Gurdwara map screen (`app/gurdwara-map.tsx`) shows Google's own keyless map. `backend/mediaresolve.js` builds and checks
the only four addresses allowed (`googleMap`, `isGoogleMapEmbed`): a place, `gurdwara near <town>`, `gurdwara` around a
point, and directions, each with `output=embed`. Google answers them with a redirect to `/maps/embed?origin=mfe&pb=...`
(seen on 26 Dec 2026) and shows the map **only inside a frame**.

- **Website:** a sandboxed frame (no popups, no top navigation). The Content-Security-Policy adds `https://www.google.com/maps`
  and `https://www.google.com/maps/embed`, nothing else of Google's. It is not in `CSP_FRAME_SRC`, so the dashboard and
  `/tv` cannot show it.
- **Phones:** the WebView loads our own small page that holds the frame (`src/gurdwaras/googleFrame.ts`), and
  `googleMapMayLoad` refuses every other address: a larger map, a place page, a sign-in, the Maps app.
- **When it does not load:** a plain message, Try again, and OpenStreetMap's map in its place.
