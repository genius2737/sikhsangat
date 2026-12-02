# Audit follow-up

What is left from `docs/AUDIT-REPORT.md` after the `feature/audit-fixes` branch. Two kinds of item:

- **Needs the owner:** a decision only the owner can make (content of Gurbani or Punjabi, licences, dates agreed with the Gurdwara, product direction). Each has the question and a suggested answer.
- **Deferred:** engineering work that is safe to do later. Most are Low items that are more than a one-line change.

Every feature stays off by default. Nothing here blocks the MVP (Hukamnama, Nitnem, Simran, Sakhis).

## Needs the owner

### H4. Learning and voice content still needs a native speaker
- **Status:** needs-owner. The dashboard now warns, next to the Learn Punjabi switch, how many Learn rows are still "needs review" (`GET /api/admin/review`).
- **Question:** Who checks the 182 `learn_words`, 72 `learn_sentences` and 8 `learn_passages`, the Hindi in `src/voice/scripts.ts`, the Family Tree relation names and the Subliminal Affirmation Punjabi lines, and by when?
- **Suggested answer:** One Punjabi speaker for Learn, Family Tree and Subliminal Affirmation, and one native Hindi speaker for the Voice Tutor. Mark each row "checked" in the dashboard as it is done. Keep `feat_games`, `feat_familytree`, `feat_affirmations` and `feat_voice` off in production until then.

### M12. Calendar dates for 2026–2027
- **Status:** needs-owner. Fixed in code: Home "Next up" now shows only checked dates, and the "STARTER DATE: VERIFY BEFORE PUBLISHING" wording is out of the seed notes and is hidden from people if typed into a note.
- **Question:** Which dates does your sangat observe for each Gurpurab in 2026–2027, including Guru Nanak Dev Ji's Gurpurab?
- **Suggested answer:** Get the list from the Gurdwara committee, enter each one as `YYYY-MM-DD` in the dashboard under Calendar, and set Checked to "yes". Then switch `feat_calendar` on.

### H1 (follow-on). Background sounds and the Silent mode
- **Fixed in code:** Kirtan, Paath, Katha and Dhadi Library headings, the dashboard kirtan list and any track whose title names a Bani are never offered as a background sound, and an old saved choice is dropped on load. With today's Library this means **no** background sound is offered. The picker says so, and Subliminal Affirmation plays without one.
- **Question 1:** Should Subliminal Affirmation have background sounds at all? If so, from where?
- **Suggested answer:** Yes, but only from a small, separately licensed, non-Gurbani collection (rain, river, birds, a plain tanpura drone). Get written permission, or record your own, and add it as its own Library heading. Do not ask SikhLive.com for this: their permission covers streaming in the Library, not use as a backing track.
- **Question 2:** Should the experimental "Silent (subliminal)" mode ship?
- **Suggested answer:** No. Remove it before `feat_affirmations` is switched on. A barely audible voice under another sound sits badly with the app's calm, open tone and with the "no claims" rule.

### M4 (follow-on). The Fateh greeting and the Ardas line in personal lists
- **Fixed in code:** The Mool Mantar typed in English letters (ik oankaar, sat naam, karta purakh, nirbhau nirvair, akaal moorat, ajooni saibhang, gur prasad) is now caught like the Gurmukhi.
- **Question:** Should a person be allowed to put "ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਹਿ" or "Nanak naam chardi kala, tere bhane sarbat da bhala" in their own affirmation list? Today the first is blocked (it contains the Gurmantar), and the second is accepted.
- **Suggested answer:** Keep both out of looped lists, and point to Simran for Naam. Ask a Granthi or the Gurdwara committee to confirm. If they agree, add the Ardas line to the check in `src/affirmations/logic.ts`.

### M5 (follow-on). Library "artists" that are Shabad titles
- **Fixed in code:** Recordings filed under a category ("Path Sahib") now show the reciter from the link (for example "Giani Ram Singh Ji"), when the file is loaded, without a re-import. Reader chips show the reciter first.
- **Question:** "Aaisi Marni Jo Mare", "Aisi Preet Karo", "AMRIT NAAM NI…" and similar are Shabad titles in the artist column. Who are the real artists?
- **Suggested answer:** Map each one in `backend/library-artists.json` (`aliases`) to the real ragi, or to "Various" when unknown, then re-import. Someone who knows the recordings should check the list. A script cannot tell a title from a name.

### Amritvela Trust: permission to show their YouTube channel in the app
- **Status (29 Nov 2026):** permission reported by the owner: he states the trust has given it, and `feat_amritvela` is now on by default (see `docs/AMRITVELA.md`). Still open: what written proof he keeps and what it covers. Earlier status: owner was obtaining permission. `feat_amritvela` now shows the trust's own YouTube channel (AMRITVELA TRUST LIVE, `@amritvelatrustlive`) inside the app, in YouTube's official embedded player only: the live stream when there is one, otherwise the channel's latest uploads (see `docs/AMRITVELA.md`). No stream address is used; nothing is scraped, downloaded, stored or proxied, and nothing autoplays. **On a server where the dashboard settings were ever saved, the saved value (off) still applies: switch Amritvela on under App settings there.**
- **Question:** The owner is obtaining permission from Amritvela Trust to show their YouTube channel inside Sangat Saathi. Has it been given in writing?
- **Suggested answer (updated 29 Nov 2026):** the owner reports permission and the switch is on by default. Keep the trust's written reply next to `CONTENT_LICENSING.md` and record what it covers. Events, photos, downloads or anything beyond the official embeds need their own permission.

### SikhNet radio: permission and official stream addresses
- **Status:** needs-owner. Today `feat_radio` only lists station names and opens SikhNet's own radio website in the phone browser (see `docs/RADIO.md`). No stream address is used and nothing is played, embedded, proxied or stored in our app.
- **Question:** May Sangat Saathi play SikhNet radio channels and the live Gurdwara channels inside the app, and which official stream addresses may we use?
- **Suggested answer:** Ask SikhNet in writing for permission and for official stream addresses before any in-app playback. Ask too whether each live Gurdwara channel needs the Gurdwara's own permission. File the reply next to `CONTENT_LICENSING.md`. Until then keep Radio a link to the SikhNet website only.

### Vyakhya: a granthi to verify each link
- **Status:** needs-owner. `feat_vyakhya` (off by default) lists katha links for each Nitnem bani and for Guru Granth Sahib by Ang range (see `docs/VYAKHYA.md`). The 120 starter rows in `src/data/seed/vyakhya.json` were made by `npm run seed:vyakhya` from folder, file and page names only, and every one is marked "needs review". Nobody has listened to them yet.
- **Question:** Will a granthi listen to (or read) each linked item and confirm that it really is katha of that bani or those Angs, by that speaker, and fit to offer in the app?
- **Suggested answer:** In the dashboard, open Vyakhya: katha links. For each row, play or open the link, check the bani or Angs, the speaker's name and the language, then set "Checked by a granthi?" to checked (or hidden). Things to look at closely: the Ang ranges of the Gurmat Veechar series are the archive's own folder names (for example a folder "Ang 43 to 52" whose first file starts at Ang 42); the SikhNet album "Katha Sri Guru Granth Sahib" (Giani Thakur Singh) is listed for Ang 1 to 1429 because its track names run that far, which needs checking for gaps; similar speaker names (Giani Thakur Singh, Giani Thakur Singh Ji, Giani Thakur Singh (Patiala wale)) were left as each source wrote them and may be one person. The dashboard's App settings warns how many rows still need review. Switch Vyakhya on only after this is done.

### Vyakhya: permission from each source
- **Status:** owner is obtaining permission. We act only as a mediator: links to each source with its name and the speaker on every item. Direct audio links (Gurmat Veechar, SikhLive.com) stream from the source in the app's player and are never downloaded, stored or proxied; SikhNet Play albums open in SikhNet's own player; Sri Guru Granth Darpan is only a link to its page for each Ang, and none of its text is copied. Each source's permission status is kept in the dashboard (Vyakhya: sources), and it never reaches the app.
- **Question:** Have SikhNet Play (play.sikhnet.com), Gurmat Veechar (gurmatveechar.com) and Sri Guru Granth Darpan (gurugranthdarpan.net) each agreed in writing to be linked this way, and does the SikhLive.com permission for the Library also cover its katha tracks?
- **Suggested answer:** Ask each source in writing, saying exactly what the app does (a link, or streaming their own audio address from their server, with their name shown). When a reply comes, set Permission to approved with the date and a short note in Vyakhya: sources, and file the reply next to `CONTENT_LICENSING.md`. If a source says no, set "Hide everything from this source" to yes: all its rows leave the app at once. Keep `feat_vyakhya` off until the sources whose rows are shown have agreed.

### Also from the report
- **SikhLive.com permission:** file the written permission next to `CONTENT_LICENSING.md`.
- **Sakhi and Guru texts:** have a person run a plagiarism spot-check on the 10 sakhis and 10 guru summaries before release.
- **Production `.env`:** with the `https` profile, set `TRUST_PROXY=1` (now `0` by default; see M2 and `docs/DEPLOY.md`).

## Deferred

| Item | Why it was not done here | Suggested next step |
|---|---|---|
| M3 npm audit | `node-forge` was fixed (`npm audit fix`, 1.4.0 → 1.4.2). `feature/cleanup` ran `npm audit fix` again (no `--force`): Expo 57 patch updates (`expo` 57.0.32, `@expo/cli` 57.0.33, `expo-router` 57.0.30) removed **zod** and **deepmerge** from the tree. 13 → 7 findings. The rest need a breaking upgrade; see "Breaking upgrades left" below. | Do the SDK 58 upgrade on its own branch, test on phones, then run `npm audit` again. |
| L2 Future birth year | The 4-digit check runs before the future-date rule; reordering touches date parsing used in several places. | Accept any 4-digit year in the format check and let `futureDate` answer. Add a test. |
| L3 Empty harmonium recording | Needs a new message and state in the instrument screen. | Show "Nothing was recorded. Press some keys while recording." |
| L4 "Start: Calm" opens paused | Product choice: start playing, or rename the card. | Rename to "Open: Calm", or start playing when sound is allowed. |
| L5 Dead ends | Three separate screens plus a new `app/+not-found.tsx`. | Add the Home button page and `router.canGoBack() ? back() : replace(parent)`. |
| L6 Bad ids say "Check your connection" | Needs id checks and telling 404 apart from offline in two loaders. | Validate ids before fetching; show "This Bani/Shabad was not found". |
| L8 Backend error details | **Fixed:** a `null` body gets a plain 400, and `GET /api/announcements` leaves out drafts. **Left:** answer 413 before closing an oversized request, and compare HMACs in `safeEq`. | Small backend change with tests. |
| L10 Hukamnama first load | Needs a cache-first loader and a phone to measure. | Show the cached Hukamnama at once, refresh in the background. |
| L11 Admin tap targets | CSS change across the dashboard. | `min-height: 44px` on buttons, nav and sort headers under 600 px. |
| L12 Same icon for different features | Choosing icons is a small design choice. | Pick one icon per feature in the Design canvas, then update the tiles. |
| L13 Chip rows give no scroll hint | Needs a shared edge-fade component. | Add an edge fade, or wrap the chips. |
| L14 Harmonium keys hidden from screen readers on web | Web-only accessibility path in `Keyboard.tsx`. | On web, always expose the keys as buttons. |
| L15 Account screen repeats its intro | Layout change in `app/account.tsx`. | One screen name; show the intro only on the first view. |
| L16 Licences | Informational. No change needed. | Keep the OFL font notices in an About/Credits screen when one is added. |

## Breaking upgrades left (npm audit, after `feature/cleanup`)

`npm audit` lists 7 findings (4 moderate, 3 high). They all live in build tools or in the router's query-string parser. Each fix needs a breaking upgrade, so none were forced. The Expo SDK stays on 57.

| Package (severity) | Pulled in by | Why no override | Risk until fixed |
|---|---|---|---|
| `decode-uri-component` 0.2.2 (high, DoS on malformed `%` input) | `expo-router` 57 → `query-string` 7 | The only patched version (0.5.1) is ESM-only, and `query-string` 7 loads it with `require()`. An npm override would break URL parsing in the router. | Low. It parses the app's own deep links and web URLs on the person's own device. A crafted link could freeze the tab or app; no data is exposed. Fixed by `expo-router` 58 (Expo SDK 58). |
| `query-string`, `expo-router` (high) | same chain | Same as above. | Same as above. |
| `glob` 13.0.7, `minimatch` 10.2.6 (moderate, DoS / AbortSignal) | `expo` → `@expo/fingerprint` | Not in the list of safe overrides. `npm audit fix --force` would install `expo@53`, a downgrade of the whole SDK. | Very low. Build-time only: they scan the project's own files when Expo makes a build fingerprint. Not in the app bundle. |
| `@expo/fingerprint`, `expo` (moderate) | same chain | Same as above. | Same as above. |

Next step: the Expo SDK 58 upgrade on its own branch, tested on phones.
