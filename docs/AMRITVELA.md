# Amritvela Trust (`feat_amritvela`)

A small screen that points people to the official Amritvela app of Amritvela Trust (Bhai Sahib Gurpreet Singh Ji, Mumbai Waale). It is a link out, nothing more.

**Off by default.** `feat_amritvela` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). Switch it on in the dashboard (App settings). While it is off, the More card is hidden and `/amritvela` says "not switched on yet".

## What it shows

- Title **Amritvela Trust**, subtitle **Bhai Sahib Gurpreet Singh Ji (Mumbai Waale)**.
- A short description in our own words: the trust shares its daily live kirtan samagam, event news, kirtan videos and photos in its own official app.
- The note **Plays in the Amritvela app.**, shown above the button so it is read before opening.
- One big button (56 px high, named for screen readers), **Open the Amritvela app**.
- Credit: *Amritvela is provided by Amritvela Trust. We are not affiliated with them.*
- If no store link opens, a plain line asks the person to search for "Amritvela" in their app store.

## Links

| Platform | Tried in order |
|---|---|
| Android | `market://details?id=in.codeaxis.www.amritvelatrust`, then `https://play.google.com/store/apps/details?id=in.codeaxis.www.amritvelatrust` |
| iOS, web | the `https://play.google.com/...` link only |

`openAmritvela(os, open)` in `src/amritvela/logic.ts` tries them with `Linking.openURL`.

## What it never does

We copy no text, photos, logo, video or audio from Amritvela or the Play Store, and use no stream address. Nothing is scraped, embedded, proxied, downloaded or stored. The icon is a plain Ionicons glyph. Before showing their live stream, events, videos or photos inside our app, we need written permission from the trust (see `docs/AUDIT-FOLLOWUP.md`).

## Radio screen

`RADIO_GROUP` in `src/amritvela/logic.ts` is a ready-made third group for the Radio screen: **Amritvela**, with one row, **Amritvela live kirtan** (opens the Amritvela app), using the same link and note. The Radio feature (`src/radio`) was not on `develop` when this branch was made, so the group is not shown anywhere yet. When Radio lands, render `RADIO_GROUP` as its third group and call `openAmritvela` on tap, behind `on('amritvela')`.

## Files

- `app/amritvela.tsx`: the screen.
- `src/amritvela/logic.ts`: links, words, `openAmritvela`, `RADIO_GROUP`.
- Wiring: `backend/server.js` (switch), `backend/admin.html` (description), `src/content.tsx` (default), `app/(tabs)/more.tsx` (card), `app/_layout.tsx` (title).

Tests: `npm run test:amritvela` (12): the links and their order per platform, the Android fallback, the words, the Radio row, no stream/embed/storage code, the accessible button with the note before it, and the switch being off by default everywhere.
