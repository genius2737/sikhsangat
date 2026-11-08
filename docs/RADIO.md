# Radio (`feat_radio`)

A list of plain station names in three groups. Each row is a big button that sends the person to the station's own home: the SikhNet radio website, or the Amritvela app. The app plays nothing itself.

**Off by default.** `feat_radio` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`). Switch it on in the dashboard (App settings). While it is off, the More card is hidden and `/radio` says "not switched on".

This is separate from the existing Listen tab (`feat_listen`), which plays licensed URLs the owner adds in the dashboard. Radio does not touch Listen.

## What it shows

- A short intro in our own words.
- **SikhNet channels** (10): All Gurbani Styles, Western - Non Traditional, Classical Raag, Simran, Sri Akhand Paath Sahib, Siri Guru Granth Sahib in English, The Classics, Gurbani Katha - Punjabi, Gurbani Katha - English, Stories.
- **Live Gurdwara channels** (31): Sri Harimandir Sahib through Sikh DharamSal of San Antonio (the full list is `GURDWARA_CHANNELS` in `src/radio/logic.ts`).
- **Amritvela** (1): Amritvela live kirtan, which opens the Amritvela app. This group is the ready-made `RADIO_GROUP` from `src/amritvela/logic.ts`, and it is shown only when `feat_amritvela` is on too.
- Credit: *Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.*

Each row is at least 56 px high, with a screen-reader label made of the station name and its note.

## What a tap does

1. A short note opens with the station name and **Plays on the SikhNet website.** (or **Plays in the Amritvela app.** for the Amritvela row), with **Continue** and **Not now**.
2. **Continue** calls `Linking.openURL`:
   - SikhNet and Gurdwara rows: `https://play.sikhnet.com/radio` in the phone's browser. Every station opens the same page; the person picks the channel there.
   - Amritvela row: `openAmritvela` from `src/amritvela/logic.ts` (`market://` then https on Android, https on iOS and web). The package id is not retyped in Radio.
3. If nothing opens, a plain line says so (for SikhNet, it gives the address to type in).

## What it never does

No stream addresses. Nothing is scraped, embedded (no WebView or iframe), proxied through our server, downloaded or stored. No text, logo or photos are copied from SikhNet or Amritvela; the station names are plain names and the icons are plain Ionicons glyphs. Before any in-app playback we need written permission and official stream addresses from SikhNet (see `docs/AUDIT-FOLLOWUP.md`).

## Files

- `app/radio.tsx`: the screen. It hands the Amritvela group and link helper to the logic.
- `src/radio/logic.ts`: station names, words, groups, `openRow`. Plain TypeScript, no React Native.
- Wiring: `backend/server.js` (switch), `backend/admin.html` (description), `src/content.tsx` (default), `app/(tabs)/more.tsx` (card), `app/_layout.tsx` (title), `backend/test.js` (switch is listed and off).

Tests: `npm run test:radio` (15): the groups, names and order; unique ids; the note and label on every row; the Amritvela row reusing the Amritvela group and helper, and following `feat_amritvela`; the one SikhNet address on every platform; the failure words; no stream, embed, storage or proxy code and no retyped Amritvela link; the note shown before Continue; the switch off by default everywhere; and the dashboard script still parsing.
