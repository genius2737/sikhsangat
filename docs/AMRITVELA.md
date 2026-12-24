# Amritvela: the routine (`feat_amritvela_routine`) and Amritvela Trust (`feat_amritvela`)

## My Amritvela Nitnem (`feat_amritvela_routine`, on since 21 Dec 2026)

From the 14 Dec review: "The Amritvela screen is one trust's channel. There is no Amritvela routine, alarm or Nitnem start."

- **The routine.** The banis of the person's morning Nitnem, in their order, from the app's own bani list
  (`src/data/nitnem.ts`, BaniDB ids; nothing else can be added): by default the usual morning five, Japji Sahib, Jaap Sahib,
  Tav Prasad Savaiye, Chaupai Sahib and Anand Sahib. Any of the seven Nitnem banis, and Ardas while the Nitnem tab lists
  it (`feat_nitnem_ardas`), can be added, removed (one always stays) and moved up or down. An optional simran step of
  5, 10, 15 or 30 minutes goes before or after the banis. **Back to the usual five** resets it. Kept on the phone only
  (`sangat-saathi:amritvela-routine:v1`).
- **Start** opens the first step. A bani opens in the same reader as the Nitnem tab (Listen and Vyakhya panels too), with a
  step bar above it (Step 2 of 5, how many are done today, Stop, Skip) and, at its end, **Next** (named with the next
  bani) or **Finish** on the last step, and **Stop for now**. Ardas opens with the Gutkas reader's text and key, as the
  Nitnem tab opens it. The simran step is a quiet timer of the chosen minutes that counts only while its screen is open
  and the app is in front, keeps the screen on, and keeps its time for today.
- **Read today.** Next at the end of a bani, or reaching its end in the reader, marks it read today in the same store the
  Nitnem tab uses (`src/readerState.ts`), so a bani read on the Nitnem tab is done in the routine too, and the other way.
- **Resume.** The step last opened today is kept. **Resume** opens it again, passing over a step already read elsewhere;
  when every later step is done but one was skipped, Resume goes back to that one. "Today's Amritvela is complete" is
  said only when every step is done today. A new day starts from the top. **Read again from the start** walks it again.
- **Where it shows.** The Amritvela screen (above the trust's channel, always), Home from 2 AM until noon (the card with
  Start or Resume, the steps and how many are done), and its own screen `/amritvela-routine` (the list, the editor).
- **The Gurbani alarm.** Settings > Gurbani alarm > **Open my Amritvela routine**. With a kirtan chosen, tapping the
  alarm starts the kirtan and shows a button to the routine (the kirtan keeps playing while you read). With no kirtan
  (**Wake with no kirtan**), the alarm rings for the routine alone and a tap opens it straight away. The notification then
  says "Your Amritvela Nitnem. Tap to start." If the routine is later switched off in the dashboard, an alarm set only for
  it says so on the alarm screen and points to Settings to choose a kirtan.
- **Words.** English, with Punjabi and Hindi drafts that have NOT been read by a native speaker:
  `src/amritvela/routineStrings.ts` and `docs/NATIVE-CHECK-AMRITVELA-ROUTINE.csv`; the alarm's new words are in
  `src/alarm/strings.ts` and `docs/NATIVE-CHECK-ALARM.csv`. No Gurbani is written in the code; bani names are BaniDB's.
- **Files.** `src/amritvela/routine.ts` (pure rules), `routineStore.ts`, `RoutineCard.tsx`, `useRoutineText.ts`,
  `app/amritvela-routine/index.tsx` and `read.tsx`, `BaniView` in `app/bani/[id].tsx`, `alarmPlan` in `src/alarm/logic.ts`.
- **Tests.** `npm run test:amritvela-routine` (also in `npm test --prefix backend`): the default five and their ids, the
  order with simran first or last, storage, done from the Read today store, Start and Resume (passing over, coming back
  to a skipped step, another day), the walk in order, simran time, editing, morning hours, the alarm's plan, the wiring,
  and a draft for every word.

## Home: today at a glance (`feat_home_today`, on since 21 Dec 2026)

From the same review: "Home: no date, no Gurpurab, no Sangrand, no Amritvela on the first screen; no preview of today's
Hukamnama line." Home now shows, under the picture: today's date with the Nanakshahi date beside it (`calendarLine`,
`src/review/sangrand.ts`, worked out by the app); **Next up**, the next day of the Calendar (Gurpurab, Sangrand,
Puranmashi and the rest; a main day not yet confirmed says so, `homeNextUp` in `src/home/today.ts`), shown even
while `feat_calendar` is off, as plain information with no Calendar link then; and the first Gurbani line of today's
Hukamnama with its Ang (`loadCurrent`, BaniDB text), or "Read today's Hukamnama" when that line may not stand alone. In the morning, the routine card follows.

# Amritvela Trust (`feat_amritvela`)

A screen where people can watch Amritvela Trust's own YouTube channel, **AMRITVELA TRUST LIVE** (https://youtube.com/@amritvelatrustlive), inside Sangat Saathi, without installing the Amritvela app. The channel streams every day (Sukhmani Sahib path and live kirtan). It plays in YouTube's official embedded player only.

**On by default since 29 Nov 2026.** Permission reported by the owner on 29 Nov 2026: the owner states that Amritvela Trust has given permission. `feat_amritvela` is in `MVP_ON` (`backend/server.js`) and `'on'` in `DEFAULT_CONFIG` (`src/content.tsx`); the dashboard (App settings) can still switch it off, and then the More card is hidden and `/amritvela` says it is not switched on.

**Still to record (owner):** what written proof of the permission he keeps (letter, email, message; from whom; date) and what it covers (YouTube and SoundCloud embeds, outside links, any downloads or use in our own Library). These terms are not known to this job and are not invented here. File the proof next to `CONTENT_LICENSING.md`.

**Downloads are not done.** No recording, artwork or text is downloaded, scraped, copied, cached or re-hosted. Putting the trust's recordings in the app's own Library would need that use covered by the permission, and the original files supplied by the trust.

## Audio: the trust's SoundCloud account (added 29 Nov 2026)

- Account: https://soundcloud.com/amritvelatrustofficial, SoundCloud user `695814632`, "Bhai Gurpreet Singh (Rinku Veerji) Amritvela Trust". **Checked it is the trust's own** on 2026-11-29 with SoundCloud's public oEmbed endpoint: the profile's own description lists as its official links the same YouTube channel id (`UCsWEj3uf31iAF_STEvO3A2A`) and the same Play Store app (`in.codeaxis.www.amritvelatrust`) this screen already used. **Embedding works**: oEmbed returned SoundCloud's official widget for the account.
- On the screen, a card **Listen: kirtan on SoundCloud** with a **Listen** button (56 px). Only after the tap, `soundcloudHtml()` (`src/amritvela/logic.ts`) loads SoundCloud's official widget (`https://w.soundcloud.com/player/`, `auto_play=false`, `download=false`, `buying=false`, `sharing=false`) and its Widget API (`https://w.soundcloud.com/player/api.js`), used only to hear READY or ERROR. It never calls `play()`. After 12 s with no READY, or on ERROR, the card says the player could not be shown, with **Try again**; **Open on SoundCloud** is always there.
- Holders: `src/amritvela/SoundPlayer.web.tsx` (iframe, messages only from its own frame) and `src/amritvela/SoundPlayer.tsx` (WebView, `mediaPlaybackRequiresUserAction`, `incognito`, no cache; only the player page and the widget load inside, anything else opens outside).
- SoundCloud's automatic **artist station** (https://soundcloud.com/discover/sets/artist-stations:695814632, the owner's link) is made by SoundCloud and may mix in other artists. It is **not** embedded (oEmbed answers 404 for it) and **not** called the trust's library: it is only an outside link labelled "SoundCloud station (automatic)". Its page opened (HTTP 200) on 2026-11-29.

## More from the trust (outside links)

Plain links, each opened on 2026-11-29: YouTube AMRITVELA TRUST LIVE; YouTube **Amritvela TV (24x7)** (`UC2AHnxSbmtaKrk74noBMv-Q`, listed as official on the trust's SoundCloud profile); the SoundCloud account; **Apple Music** artist 1731451338 (Apple's lookup API gives this artist for the albums, each credited and (P) to "Bhai Gurpreet Singh Rinku Veerji Amritvela Trust"); the SoundCloud station (automatic). Each row is a 44 px link with a name that says it opens outside the app.

## Recordings: links list `amritvela_links` (added 2 Dec 2026)

Under **Recordings** on the screen: links to recordings of Bhai Gurpreet Singh (Rinku Veer Ji), each with the date or event its title gives, its duration where the source gives one, the source site and address. Links only. Starter list `src/data/seed/amritvela_links.json` (`npm run seed:links`, safe to run again), dashboard list **Amritvela Trust: links**, same switch as the screen.

- Licence note on every row: "Amritvela Trust". The owner said on 24 Dec 2026 that the permission is given and that no permission wording is wanted (it read "Permission pending from Amritvela Trust" from 2 Dec 2026).
- **Open question for the owner:** the section above and the screen's credit line record the trust's permission as *reported* on 29 Nov 2026. This list says *pending*. Neither wording was changed to match the other.
- Duplicates: a row is left out when its address is already listed (here or in another list), or its name and duration match a row already listed.
- Players: YouTube, SoundCloud, Spotify and Apple Music addresses use the official embeds (`backend/mediaresolve.js`). SikhNet, JioSaavn, Deezer and Amazon pages say **Read the page here**.
- **Waiting for review** (not shown until the owner shows them): every SoundCloud row (SoundCloud's robots.txt bars AI agents, so none was opened; the addresses and names are from web search), uploads by other accounts, and the Spotify, JioSaavn, Deezer and Amazon rows.
- Not complete: SoundCloud and the YouTube channel could not be listed track by track. No Trust website that answers was found.

### Downloaded audio: none

Downloads were allowed only where a source shows its own Download button or link. SikhNet Play showed none (2 Dec 2026), SoundCloud could not be checked, and nothing is ever taken from YouTube. `I:\Gurbani App Data\audio-library\amritvela\MANIFEST.csv` lists each link as `skipped-no-download`. That folder is outside the repo and the app; nothing serves it. It must stay unserved until the owner writes "permission received" in `PERMISSION.txt` inside it.

## The channel

| | |
|---|---|
| Handle | `amritvelatrustlive` |
| Name | AMRITVELA TRUST LIVE |
| Channel id | `UCsWEj3uf31iAF_STEvO3A2A` |
| Uploads playlist | `UUsWEj3uf31iAF_STEvO3A2A` (the channel id with `UC` changed to `UU`) |

The id was found by opening the channel page in headless Chromium (Playwright, installed in a temp folder outside the repo). The page's canonical link, its `itemprop="identifier"` and its RSS link all name the same id. It is kept as `CHANNEL_ID` in `src/amritvela/logic.ts`.

## What it shows

1. Title **Amritvela Trust**, subtitle **Bhai Sahib Gurpreet Singh Ji (Mumbai Waale)**, and a short description in our own words.
2. A plain **Watch** button (56 px, named for screen readers), with the line "The player loads when you tap Watch. Nothing plays until you press play." Nothing from YouTube loads before this tap, so the screen opens fast.
3. After the tap, the player, with a line above it that says clearly what it is:
   - **Watching live**: "This is the channel's live stream right now."
   - **Watching a recent video**: "The channel is not live right now, so these are its latest videos."
   - While it checks: "Loading the YouTube player / Checking whether the channel is live now."
   - If neither can be shown: "The video could not be shown here / You can watch it on YouTube instead.", with **Try again**.
   The line is a polite live region, so screen readers hear the change.
4. **Open on YouTube** (56 px), always there. It opens `https://www.youtube.com/@amritvelatrustlive` (the YouTube app if installed). It becomes the main button when the player fails.
5. A small secondary link, **Open the Amritvela app** (a 44 px target), which opens the trust's app on the Play Store (`market://` first on Android, then https; https on iOS and web).
6. Credit: *Amritvela is provided by Amritvela Trust. Videos play from YouTube. We are not affiliated with them.*

## How the player works

`playerHtml()` in `src/amritvela/logic.ts` builds a small page of our own that holds YouTube's official embed:

1. It loads `https://www.youtube.com/embed/live_stream?channel=UCsWEj3uf31iAF_STEvO3A2A` and YouTube's iframe player API (`https://www.youtube.com/iframe_api`).
2. When the player is ready, it asks the player for its video data. If YouTube says the video is live (`isLive === true`), it reports **live**.
3. If it is not live (when the channel is off air, the live embed shows the last stream with `isLive: false`), if the embed reports an error, or if nothing is ready after 12 seconds, it swaps to the uploads embed `https://www.youtube.com/embed/videoseries?list=UUsWEj3uf31iAF_STEvO3A2A` and reports **recent**.
4. If that fails too, it reports **failed**.

Both embeds use `autoplay=0`, and the page never calls `playVideo`, so nothing plays until the person presses YouTube's own play button. `playsinline=1` keeps it in the page on iPhone.

| Platform | Holder | Notes |
|---|---|---|
| Web | `src/amritvela/Player.web.tsx`: an `<iframe srcDoc>` | Messages are accepted only from that iframe's window. |
| Android, iOS | `src/amritvela/Player.tsx`: `react-native-webview` | `source={{ html, baseUrl: 'https://<app id>' }}`, as YouTube asks WebView embeds to identify the app. `mediaPlaybackRequiresUserAction`, `allowsInlineMediaPlayback`, `incognito`, `cacheEnabled={false}`. Only the player page and `https://www.youtube.com/embed/...` load inside; any other top-level link (such as YouTube's own "Watch on YouTube") opens in the YouTube app or browser. |

`react-native-webview` 13.16.1 was added with `npx expo install`, which picked the version for Expo SDK 57; the SDK did not change.

Checked in headless Chromium on 2026-11-09 (02:24 IST, channel off air): the live embed loaded the last stream with `isLive: false`, the page switched to the uploads player and reported **recent**, and the uploads player showed the channel's latest video. The phone WebView has not yet been tried on a real device.

## What it never does

Official YouTube embed only. No stream address (no `.m3u8`, `googlevideo` or similar), and nothing is scraped, downloaded, stored or proxied through our server. Nothing autoplays. We copy no text, logo or photos from Amritvela or YouTube: the words are our own and the icons are plain Ionicons glyphs. Events, photos or anything beyond the YouTube embed need their own permission from the trust.

## Radio screen

`RADIO_GROUP` and `SCREEN_HREF` (`/amritvela`) in `src/amritvela/logic.ts` give the Radio screen its third group, **Amritvela**, with one row, **Amritvela live kirtan** (Opens the Amritvela screen). A tap goes straight to this screen; there is no "leaving the app" note, because the person stays in the app. The row is shown only when `on('amritvela')` is also true. See `docs/RADIO.md`.

## Files

- `app/amritvela.tsx`: the screen.
- `src/amritvela/logic.ts`: the channel id, embed addresses, words, `playerHtml`, `readMessage`, `nextMode`, `modeText`, `playerBaseUrl`, `isPlayerAddress`, `openYouTube`, `openAmritvela`, `RADIO_GROUP`, `SCREEN_HREF`.
- `src/amritvela/Player.web.tsx` (iframe) and `src/amritvela/Player.tsx` (WebView).
- Wiring: `backend/server.js` (switch), `backend/admin.html` (description), `src/content.tsx` (default), `app/(tabs)/more.tsx` (card), `app/_layout.tsx` (title), `app/radio.tsx` (Radio row).

**Servers with saved settings:** the backend keeps the dashboard's saved settings over the defaults, so on a server where App settings were ever saved, `feat_amritvela` stays off until it is switched on there (dashboard, App settings). New servers get it on.

**Web player (since the review of 29 Nov 2026):** on the web, SoundCloud's widget is embedded directly as its own cross-origin frame and the app speaks its message protocol (asks for the ready and error events only), so no SoundCloud script runs with the app's origin. Phones keep the small page with the Widget API inside a WebView, whose sub-frames may only be SoundCloud's own. The automatic station is listed under its own heading, "Made by SoundCloud, not the trust".

Tests: `npm run test:amritvela` (29): SoundCloud widget settings, its page (READY/ERROR only, no play call, only widget addresses), messages, modes and phone addresses, the outside links (the station labelled automatic); the channel id and uploads id; official embeds only and none autoplays; the player page (live first, uploads as the fallback, live only when YouTube says so, no playback call, no other address, its script parses); message reading and mode changes; the live/recent words; the phone player's base address and which addresses stay inside; Open on YouTube and the app links; the words and credit; the Radio row; no stream, download, storage or proxy code; iframe on web and WebView on phones; Watch first and the player only after the tap; big, named buttons; and the switch on by default everywhere, with the permission recorded.
