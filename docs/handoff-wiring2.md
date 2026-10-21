# Handoff: integration wiring 2 (`feature/integration-wiring-2`)

This branch could edit only `app/(tabs)/index.tsx`, `app/favorites.tsx`, `app/settings.tsx`, `app/_layout.tsx`, `backend/test.js` and `docs/CHANGELOG.md`. Everything below was asked for in the earlier handoff notes (now deleted, summarised in `docs/CHANGELOG.md`) and is still open because it lives in other files. Each item was checked against the code on 2026-10-22. No feature switch changed.

## App code

1. **Calendar reminder taps open Hukamnama.** `src/notifications.ts` line 32:
   ```ts
   const ROUTES = ['/hukamnama', '/nitnem', '/calendar'] as const;
   ```
   then in `src/calendar/hooks.ts` add `url: '/calendar'` to both `scheduleOnce({ ... })` calls.
2. **`clearReaderState()` in `src/readerState.ts`.** Settings' "Reset reading progress" currently moves every saved position to the top with `savePosition()`, because there is no clear. That works, but keeps the "Read today" ticks and leaves 200 tiny entries. Add:
   ```ts
   // Forget every saved position and "read today" mark. The speed is kept.
   export async function clearReaderState() {
     await loadReaderState();
     update((s) => ({ ...s, pos: {}, read: {} }));
   }
   ```
   Then in `app/settings.tsx` replace the body of `resetReadingProgress(legacy)` with `await clearReaderState();` only if the store's old `progress` offsets are also cleared (Reader falls back to them when a key has no position; see `src/Reader.tsx:67`). That needs a `clearProgress()` action in `src/store.tsx` (`setState((s) => ({ ...s, progress: {} }))`). Until both exist, keep the current code.
3. **Simran colours ignore the admin accent.**
   - `src/simran/WeekBars.tsx:21`: `'rgba(242,177,52,0.45)'` → `t.accent + '73'`.
   - `src/simran/BreathRing.tsx:28`: `'rgba(242,177,52,0.10)'` → `t.accent + '1A'`, `'rgba(242,177,52,0.28)'` → `t.accent + '47'`; add `const t = useTheme();` in that component.
4. **Room under the mini player.** `src/ui.tsx` `Screen` (line 206 uses `paddingBottom: 48`): `import { useMiniPlayerSpace } from './listen/placement';`, then `const extra = useMiniPlayerSpace();` and `paddingBottom: 48 + extra`. Simran and Reader have their own ScrollView and can do the same.
5. **Unused BaniDB helpers.** `getAng()` and `searchFirstLetters()` in `src/api/banidb.ts` (line 152 and the `getAng` above it) have no callers. Delete in a cleanup branch.
6. **Old Hukamnama favourites.** Saved Hukamnamas are keyed `hukamnama:<date>`, but `/hukamnama` only shows today's. Saved now labels them "Hukamnama, 22 Oct 2026 · Opens today's Hukamnama". To open the saved day, the Hukamnama screen would need a `date` param and a BaniDB call for that date.
7. **`store.progress`** is only an old-build fallback. Drop it (and `setProgress`) once those builds are gone. `todayKey()` already uses the local date (fixed by the Simran branch).

## Backend and admin

8. **Accent default.** `backend/server.js` line 125: `'#B7791F'` → `'#F2B134'`; line 135: message → `'Accent must look like #F2B134'`. Optional: map `''` to `'#F2B134'` before the regex in `cleanConfig`.
9. **Login throttle behind Caddy.** `backend/server.js` line 270 uses `req.socket.remoteAddress`, so behind the proxy 10 bad passwords lock out every admin. Replace with:
   ```js
   // Behind a reverse proxy (Caddy), the client address is the last X-Forwarded-For entry, which the proxy adds.
   const fwd = process.env.TRUST_PROXY === '1' ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : '';
   const ip = fwd || req.socket.remoteAddress || '';
   ```
   and add `TRUST_PROXY: "1"` under `backend.environment` in `docker-compose.yml`. Add a test in `backend/test.js` for both cases.
10. **Field hints in the admin.** Schema fields carry `hint` (calendar dates, radio/kirtan licence), but `backend/admin.html` doesn't show it. After `${fieldHtml(x, row && row[x.key], 'f' + n)}` in the edit dialog add
    ```js
    ${x.hint ? `<p class="hint" id="f${n}-hint">${esc(x.hint)}</p>` : ''}
    ```
    and `aria-describedby="f${n}-hint"` on that field in `fieldHtml`.
11. **Gurus feature text.** `backend/admin.html` line 270, `FEATURE_INFO.feat_gurus`: `'The ten Gurus: timeline, life summaries, key teachings and related sakhis.'`
12. **Existing servers keep old data.** `backend/data/sakhis.json` and `gurus.json` are copied from the seed only once. On a server that already ran, add the new sakhis (s8 to s10), lessons and Guru fields via the dashboard or Export / Import.

## Repo, build and docs

13. **Stray file at the repo root**: `.txt | Measure-Object -Line` (a PowerShell redirect accident with a `git diff` inside). `git rm ".txt | Measure-Object -Line"` on a cleanup branch.
14. **`package.json` scripts** (optional now, because `cd backend && npm test` runs every test file): `test:gurus`, `test:names`, `test:listen` (`node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/<name>/logic.test.mjs`) and `test:reader` (`node scripts/test-reader.mjs`).
15. **`app.json` before the first store build**: final `ios.bundleIdentifier` / `android.package` (replace `com.yourname.sangatsaathi`); add `icon` and `android.adaptiveIcon` once original artwork exists (no `assets/` folder yet); `ios.infoPlist.ITSAppUsesNonExemptEncryption: false`; run `eas init` and commit `extra.eas.projectId`. If Listen won't ship, remove `UIBackgroundModes: ["audio"]`; if Gurdwaras won't ship, remove the location permissions and the `expo-location` plugin. `ACCESS_FINE_LOCATION` isn't needed by the finder (Balanced accuracy, coordinates rounded to ~100 m). If the location text changes, change both copies (`NSLocationWhenInUseUsageDescription` and the plugin). Optional: `["expo-audio", { "enableBackgroundPlayback": true }]`.
16. **`docs/SETUP.md`**: Docker section should say `BACKEND_BIND=0.0.0.0` to reach the backend from a phone, warn that `cp .env.docker.example .env` overwrites the app's `.env`, and link `docs/DEPLOY.md`.
17. **Docker** was never built or run (no Docker on the dev machine). Build once per `docs/DEPLOY.md` steps 5 and 7.

## Content to review before switching features on
- Calendar starter dates are placeholders ("STARTER DATE: VERIFY"); lunar Gurpurabs need yearly dates; set "Date checked" to yes.
- Gurus: birth dates, Guru Tegh Bahadur's gurgaddi 1664, ages, birthplace spellings (full list in the CHANGELOG).
- Baby names: Chardi Kala, Satnam, Inderpal, Karamjit, Sukhmani, Ekam, compound meanings, Gurmukhi spellings, genders.
- Notification and calendar reminder wording (Amrit Vela, "Take a moment to remember.") by a Punjabi speaker.
- No sakhis yet for Guru Angad, Arjan, Har Rai, Tegh Bahadur or Gobind Singh Ji, so their "Related sakhis" stays hidden.
