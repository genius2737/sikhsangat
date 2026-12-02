# Play inventory (owner request v5, part 1.1)

Every play, listen, watch, radio and "open" path in the app, the website, the TV page and the dashboard, with where it lives and its status.

The rule is **everything plays inside our own app or site**. Nothing opens a browser, another app or a new tab. A source that cannot play inside is hidden from public lists, or shown as a page to read, and is listed in the dashboard under **Cannot play inside** (`GET /api/admin/cannot-play`, `backend/cannotplay.js`).

The one resolver is `backend/mediaresolve.js`, used by the app through `src/links/embed.ts`, by the dashboard (inlined into admin.html) and by the server's CSP. Every media address gets one of these kinds:

| Kind | Meaning | Played by |
|---|---|---|
| `native-audio` | An https audio file or stream | The app's own player (expo-audio, `src/listen/PlayerProvider.tsx`), or `<audio>` on the dashboard |
| `native-video` | An https video file | The app's own player |
| `official-embed` | A provider's official player on the allowlist | A sandboxed frame or WebView |
| `blocked` | Anything else | Nobody: hidden, or shown as "Read the page here" |

The embed allowlist has four entries and nothing else:

- `https://www.youtube-nocookie.com/embed/...`
- `https://w.soundcloud.com/player/...`
- `https://open.spotify.com/embed/...`
- `https://embed.music.apple.com/...`

A YouTube address is always rewritten to youtube-nocookie. Vimeo and every other player are blocked. The OpenStreetMap embed is allowed as a map, not as media.

Status key:

- **fixed**: changed in this branch.
- **already fine**: met the rule before this branch.
- **blocked**: the source cannot play inside, so it is not offered.

## App (phone and website)

| Path | File:line | Status | Notes |
|---|---|---|---|
| Listen tab: radio and kirtan play | `app/(tabs)/listen.tsx:42`, `:74` | fixed | The resolver decides: an https stream goes to the app's player; an allowed embed goes to `EmbedCard`. A station with neither is hidden (see Radio below). The "Open original page" button was removed. |
| Radio screen | `app/radio.tsx:44` | fixed | Same as Listen. Stream must be https. A failure retries twice by itself, then shows "This station is not playing right now". |
| Station retry | `src/listen/PlayerProvider.tsx:246` | fixed | `STATION_RETRIES` = 2, `STATION_RETRY_MS` = 4000 (`src/listen/logic.ts`). |
| Now playing and mini player, source credit | `src/listen/NowPlaying.tsx:181`, `src/listen/MiniPlayer.tsx:69` | already fine | The credit opens our in-app viewer (`openLink`), never a browser. |
| Official embed (phone) | `src/listen/OfficialEmbed.tsx:22` | fixed | Refuses a non-allowlisted address. `onShouldStartLoadWithRequest` lets through only the player's own address and its sub-frames (`embedMayLoad`). `setSupportMultipleWindows` is false and `javaScriptCanOpenWindowsAutomatically` is false. There is no "open in browser". |
| Official embed (web) | `src/listen/OfficialEmbed.web.tsx:27` | fixed | `sandbox="allow-scripts allow-same-origin allow-presentation"` and `referrerpolicy="strict-origin-when-cross-origin"`. |
| Embed card | `src/listen/EmbedCard.tsx:41` | fixed | Uses OfficialEmbed. |
| In-app viewer, official player | `app/view.tsx:86` | fixed | The resolver's official embed. |
| In-app viewer, page (phone) | `src/links/Viewer.tsx:48` | already fine | WebView. A tap to another site stays in the viewer; a new-window request is refused. |
| In-app viewer, page (web) | `src/links/Viewer.web.tsx` | fixed | The website never frames another site's page (the CSP allows only the four players and the map). It shows our card: title, source, and the story text where we have it. |
| Amritvela live (phone) | `src/amritvela/Player.tsx:30` | fixed | Our small player page in a WebView, with the YouTube IFrame API on youtube-nocookie. Any address other than the player is dropped. |
| Amritvela live (web) | `src/amritvela/Player.web.tsx:33` | fixed | Sandboxed frame. |
| Amritvela SoundCloud (phone, web) | `src/amritvela/SoundPlayer.tsx:28`, `SoundPlayer.web.tsx:44` | fixed | As above. |
| Amritvela links row | `app/amritvela.tsx:35` | already fine | In-app viewer. |
| Daily Hukamnama audio | `app/daily-hukamnama.tsx:91` | already fine | The app's player. The credit page goes to the in-app viewer (`:153`). |
| Kirtan library | `src/kirtanlibrary/KirtanLibraryView.tsx:61`, `:66` | fixed | `tapAction`: play, embed, or "Read the page here". |
| Official link lists (Kirtan, Katha, Videos, Speeches, Dhadi, Paath, Sikh History) | `src/officiallinks/OfficialLinks.tsx:37`, `:42` | fixed | Button text is "Plays here" or "Read the page here". Page rows stay as pages (the owner's choice). |
| Kirtan karaoke | `app/kirtan-karaoke.tsx:24` | already fine | Only rows that play in the app's player. |
| Vyakhya | `src/vyakhya/Panel.tsx:89`, `:93` | already fine | The app's player, or the in-app viewer. |
| Paath and Library pages | `src/paath/components.tsx:12`, `src/library/components.tsx:32` | already fine | In-app viewer. |
| Reader, Pothi play-along, karaoke takes | `src/Reader.tsx:323`, `app/pothi/shabad.tsx:193`, `src/library/KirtanSing.tsx:40` | already fine | The app's player and bundled files. |
| Affirmations, voice, harmonium | `src/affirmations/player.ts:28`, `src/voice/components.tsx:115`, `src/harmonium/audio.ts:22` | already fine | Bundled or locally recorded audio. |
| News and alerts | `app/news.tsx:57`, `app/news-item.tsx:34`, `src/news/push.ts:91`, `src/notifications.ts:280` | already fine | In-app viewer. |
| Historic Gurdwaras map, Gurdwara finder | `app/historic-gurdwaras.tsx:70`, `src/gurdwaras/hooks.ts:60` | already fine | The OpenStreetMap embed in the viewer. |
| Website CSP | `app/_layout.tsx:24`, `src/links/csp.web.ts` | fixed | A meta CSP is installed: `frame-src` is the allowlist plus the map; `media-src` is `'self' https: blob: data:`. |
| Family tree print frame | `src/familytree/files.ts:64` | already fine | Not media: a same-origin frame used to print. |
| Any `Linking.openURL`, `window.open`, `target=_blank` | none | already fine | `scripts/links/no-direct-open.test.mjs` fails the build if one appears. |

## Radio: 16 stations play inside, 2 are hidden

Checked live on 2 December 2026 with `node scripts/radio/probe-streams.cjs`. See docs/RADIO.md for the full table.

| Station | Status | Why |
|---|---|---|
| SikhNet stations, SGPC Amritsar live kirtan (3 streams), Harman Radio, Gurbani Kirtan 24/7 and the rest of the list | plays inside (15 https streams) | They answer 200 with an audio content type over https. |
| SGPC YouTube live | plays inside | The youtube-nocookie embed. |
| **Desi Radio** | **blocked** | It publishes only `http://desi.canstream.co.uk:8001/live.mp3`. Its https address has a certificate for another name, so the browser and phone refuse it. Plain http is off in the app and blocked as mixed content on the https website. |
| **Baani.Net Kirtan Radio** | **blocked** | It publishes only `http://radio.baani.net:8019/stream`. That address was unreachable when checked, and it is http-only. |

## Sikh History: 122 pages hidden on the website by design

The 122 Sikh History rows point at sikh-history.com. That site answers 403 to automatic checks and does not allow framing. Since the website never frames another site, these rows are hidden on the website (`WEB_HIDDEN_HOSTS` in `src/links/logic.ts`). This is by design, not our bug. On the phone they show as "Read the page here" and open in the in-app WebView viewer.

## TV page

| Path | File:line | Status | Notes |
|---|---|---|---|
| TV Gurbani display | `tv/app/index.html` | already fine | No media players. The only navigation is `location.replace` from `/tv` to `/tv/` (same origin, allowed by the scan test). |
| TV page headers | `backend/tvgate.js` | fixed | CSP `frame-src` and `media-src` follow the allowlist. |
| Debug box | `tv/app/index.html` | fixed | Off by default; shown only with `?debug=1`. |

## Dashboard (admin.html)

| Path | File:line | Status | Notes |
|---|---|---|---|
| Player: audio | `backend/admin.html` (`playerAudio`) | already fine | `<audio>` in the page. |
| Player: embed | `backend/admin.html` (`info.mode === 'embed'`) | fixed | Allowlist only, sandboxed, with a referrer policy. |
| Page reader | `backend/admin.html` (`framecheck`) | fixed | Frames only an allowed player or the map. Any other page shows its address and our card, never a new tab. |
| Links rows | `backend/adminplay.js` (`links` case) | fixed | An official-embed row plays in the embed player. |
| Dashboard CSP | `backend/server.js` | fixed | `media-src` (plus `http:` for local test files) and `frame-src` from the resolver. |
| Cannot play inside | `backend/admin.html` (`showCannotPlay`) | new | Every source that cannot play inside, with a reason. |

## Tests

- `backend/mediaresolve.test.js`: resolver unit tests for YouTube, SoundCloud, Spotify, Apple Music, an unknown host, a direct mp3, an http URL, Vimeo and maps.
- `backend/cannotplay.test.js`: the report, the 2 hidden stations, the 16 playing stations, the 122 history rows, the Android network config and the CSP.
- `scripts/links/no-direct-open.test.mjs`: a static scan. It checks for no `Linking.openURL`, `window.open` or `target=_blank`; every frame is sandboxed without popups; WebViews refuse new windows; and no youtube.com/embed is used.
- `scripts/links-web.test.mjs`: a browser test. It clicks play and open controls on the website and asserts there is no popup, no new tab and no navigation to another origin.

## What cannot be checked without a phone or TV

- Whether the SGPC streams now play on Android phones that lack the emSign root, which is the network security config fix. It needs an Android build.
- The WebView's handling of a tap inside the YouTube or SoundCloud player (the "Watch on YouTube" logo, share buttons) on Android and iOS. The code refuses the navigation, but only a phone shows what the person sees.
- Background play, the lock screen and notification controls for radio.
- Auto-retry behaviour on a real mobile network that drops.
- The TV page on a real TV browser.

docs/PHONE-TEST.md has the checklist.
