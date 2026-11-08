# Amritvela Trust (`feat_amritvela`)

A screen where people can watch Amritvela Trust's own YouTube channel, **AMRITVELA TRUST LIVE** (https://youtube.com/@amritvelatrustlive), inside Sangat Saathi, without installing the Amritvela app. The channel streams every day (Sukhmani Sahib path and live kirtan). It plays in YouTube's official embedded player only.

**Off by default.** `feat_amritvela` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). The owner is obtaining Amritvela Trust's permission (see `docs/AUDIT-FOLLOWUP.md`); switch it on in the dashboard (App settings) once that permission is in writing. While it is off, the More card is hidden and `/amritvela` says "not switched on yet".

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

Tests: `npm run test:amritvela` (24): the channel id and uploads id; official embeds only and none autoplays; the player page (live first, uploads as the fallback, live only when YouTube says so, no playback call, no other address, its script parses); message reading and mode changes; the live/recent words; the phone player's base address and which addresses stay inside; Open on YouTube and the app links; the words and credit; the Radio row; no stream, download, storage or proxy code; iframe on web and WebView on phones; Watch first and the player only after the tap; big, named buttons; and the switch off by default everywhere.
