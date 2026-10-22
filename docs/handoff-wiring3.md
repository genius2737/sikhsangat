# Handoff: wiring 3 (`feature/wiring-3`)

This branch did the open items from `docs/handoff-wiring2.md` and `docs/handoff-enable.md` (both deleted; what was done is in `docs/CHANGELOG.md`). These are still open. Checked against the code on 2026-10-22. No feature switch changed.

## App code

1. **Old Hukamnama favourites.** Saved Hukamnamas are keyed `hukamnama:<date>`, but `/hukamnama` only shows today's. Saved labels them "Hukamnama, 22 Oct 2026 · Opens today's Hukamnama". To open the saved day, the Hukamnama screen needs a `date` param and a BaniDB call for that date (check the endpoint against the live API first).
2. **`store.progress`** is only an old-build fallback. Drop it, `setProgress` and `clearProgress` once those builds are gone (and the fallback in `src/Reader.tsx`).
3. **Reader bottom padding.** `Screen` and Simran now leave room for the mini player (`useMiniPlayerSpace()`). `src/Reader.tsx` has its own `ScrollView` and can do the same if its last verse ends up under the mini player.

## Backend and admin

4. **Existing servers keep old data.** `backend/data/sakhis.json` and `gurus.json` are copied from the seed only once. On a server that already ran, add the new sakhis (s8 to s10), lessons and Guru fields via the dashboard or Export / Import.
5. **Existing servers keep old switches.** A server that has saved settings keeps its saved feature switches and accent. Switch on Guru Granth Sahib, The Gurus, Gurdwaras and Baby names in **App settings** (see README, "Switching features on").
6. **Empty accent.** The server still rejects an empty accent (the tests expect that). The admin form shows the marigold as a placeholder; mapping `''` to `#F2B134` in `cleanConfig` is optional and would need the test in `backend/test.js` changed.

## Repo, build and docs

7. **`app.json` before the first store build**: final `ios.bundleIdentifier` / `android.package` (replace `com.yourname.sangatsaathi`); add `icon` and `android.adaptiveIcon` once original artwork exists (no `assets/` folder yet); run `eas init` and commit `extra.eas.projectId`. If Listen won't ship, remove `UIBackgroundModes: ["audio"]`. Keep the location permissions and the `expo-location` plugin (Gurdwaras ships). `ACCESS_FINE_LOCATION` isn't needed by the finder (Balanced accuracy), but the `expo-location` plugin adds it anyway; to drop it, add it to `android.blockedPermissions`. If the location text changes, change both copies (`NSLocationWhenInUseUsageDescription` and the plugin). Optional: `["expo-audio", { "enableBackgroundPlayback": true }]`.
8. **Docker** was never built or run (no Docker on the dev machine). Build once per `docs/DEPLOY.md` steps 5 and 7, and check that a wrong password through Caddy only locks out that client (`TRUST_PROXY=1`).

## Content to review before switching features on
- Calendar starter dates are placeholders ("STARTER DATE: VERIFY"); lunar Gurpurabs need yearly dates; set "Date checked" to yes.
- Gurus: birth dates, Guru Tegh Bahadur's gurgaddi 1664, ages, birthplace spellings (full list in the CHANGELOG).
- Baby names: Chardi Kala, Satnam, Inderpal, Karamjit, Sukhmani, Ekam, compound meanings, Gurmukhi spellings, genders.
- Notification and calendar reminder wording (Amrit Vela, "Take a moment to remember.") by a Punjabi speaker.
- No sakhis yet for Guru Angad, Arjan, Har Rai, Tegh Bahadur or Gobind Singh Ji, so their "Related sakhis" stays hidden.
