# Radio (`feat_radio`)

A list of plain station names in three groups. Each row is a big button that sends the person to the station's own home: the SikhNet radio website, or the in-app Amritvela screen. The Radio screen plays nothing itself.

**Off by default.** `feat_radio` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). Switch it on in the dashboard (App settings). While it is off, the More card is hidden and `/radio` says "not switched on".

This is separate from the existing Listen tab (`feat_listen`), which plays licensed URLs the owner adds in the dashboard. Radio does not touch Listen.

## Where the stations come from

Since `feature/admin-lists` the stations come from the dashboard list **Radio stations** (`content.radio`, rows set to open the official page; see `docs/LISTEN-SOURCES.md`). The starter list adds an **SGPC Gurbani radio** group at the top (the three SGPC Live Kirtan pages, and SGPC's live kirtan on its YouTube channel, which moved here from the Kirtan library: live feeds are Radio stations only) and gives every SikhNet and Gurdwara row its own play.sikhnet.com page, its place and its Gurmukhi name where there is one. Hidden and needs-review rows are left out, and a station is shown once. While the dashboard has no rows of a SikhNet or Gurdwara kind, the built-in names below are shown and open `https://play.sikhnet.com/radio`, as before. Hiding the Amritvela row hides the Amritvela group. The credit names SGPC too when its group is shown.

## What it shows

- A short intro in our own words.
- **SikhNet channels** (10): All Gurbani Styles, Western - Non Traditional, Classical Raag, Simran, Sri Akhand Paath Sahib, Siri Guru Granth Sahib in English, The Classics, Gurbani Katha - Punjabi, Gurbani Katha - English, Stories.
- **Live Gurdwara channels** (31): Sri Harimandir Sahib through Sikh DharamSal of San Antonio (the full list is `GURDWARA_CHANNELS` in `src/radio/logic.ts`).
- **Amritvela** (1): Amritvela live kirtan, which opens the in-app Amritvela screen, where the trust's YouTube channel plays in YouTube's official player (see `docs/AMRITVELA.md`). This group is the ready-made `RADIO_GROUP` from `src/amritvela/logic.ts`, and it is shown only when `feat_amritvela` is on too.
- Credit: *Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.*

Each row is at least 56 px high, with a screen-reader label made of the station name and its note.

## What a tap does

- **Amritvela row:** goes straight to the Amritvela screen (`SCREEN_HREF`, `/amritvela`, from `src/amritvela/logic.ts`, via `router.push`). No note, because the person stays in the app.
- **SikhNet and Gurdwara rows:**
  1. A short note opens with the station name and **Plays on the SikhNet website.**, with **Continue** and **Not now**.
  2. **Continue** calls `Linking.openURL` with `https://play.sikhnet.com/radio` in the phone's browser. Every station opens the same page; the person picks the channel there.
  3. If it does not open, a plain line says so and gives the address to type in.

`rowAction(row, parts)` in `src/radio/logic.ts` decides which of the two a tap does.

## What it never does

No stream addresses. The Radio screen itself scrapes, embeds (no WebView or iframe), proxies, downloads and stores nothing. The Amritvela screen it opens uses YouTube's official embedded player only. No text, logo or photos are copied from SikhNet or Amritvela; the station names are plain names and the icons are plain Ionicons glyphs. Before any in-app playback we need written permission and official stream addresses from SikhNet (see `docs/AUDIT-FOLLOWUP.md`). The dashboard keeps the stream address each station's own page publishes in a dashboard-only `stream` field, so the owner can listen with Play (docs/ADMIN-PLAY.md, docs/LISTEN-SOURCES.md). The app never receives it, and this screen still opens the official page.

## Files

- `app/radio.tsx`: the screen. It hands the Amritvela group and screen address to the logic.
- `src/radio/logic.ts`: station names, words, groups, `rowAction`, `openRow`. Plain TypeScript, no React Native.
- Wiring: `backend/server.js` (switch), `backend/admin.html` (description), `src/content.tsx` (default), `app/(tabs)/more.tsx` (card), `app/_layout.tsx` (title), `backend/test.js` (switch is listed and off).

Tests: `npm run test:radio` (16): the groups, names and order; unique ids; the note and label on every row; the Amritvela row reusing the Amritvela group, following `feat_amritvela` and opening the in-app Amritvela screen with no link; SikhNet rows showing their note first; the one SikhNet address on every platform; the failure words; no stream, embed, storage or proxy code and no retyped Amritvela link or screen address; the note shown before Continue; the switch off by default everywhere; and the dashboard script still parsing.
