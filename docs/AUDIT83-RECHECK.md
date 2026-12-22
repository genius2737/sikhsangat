# Audit 83 recheck

Each item from the earlier audit, checked against the current code on branch `feature/more4-audit83` (22 Dec 2026).
Regression checks for every item are in `scripts/test-audit83.mjs` (`npm run test:audit83`).

| Item | Result |
| --- | --- |
| (a) Tracks with no word timing return 404 and show red errors | Already fixed |
| (b) Uncaught wake-lock error when leaving the Pothi shabad screen | Already fixed |
| (c) A failing radio stream shows a red error | Already fixed |
| (d) Affirmations buttons that look live but do nothing | Already fixed |
| (e) Loading lasts 10 to 15 s before an error when BaniDB is blocked | Already fixed, behind `feat_web_offline` (off) |
| (f) `/granths/index` shows an English not-found page | Already fixed |
| (g) SoundCloud embed errors in the console | No app-side cause found; needs a real-browser check |
| (h) The website has no offline page | Fixed now (one remaining gap) |

## (a) Word timing 404s: already fixed
`GET /api/library/track/:id/words` and `/lines` now answer **200 `{ id, none: true }`** for a known track that has no
timing. Only an unknown track gets a 404 (`backend/server.js`, the `parts[4] === 'words'` and `'lines'` routes). The
app reads `none` as "no timing" (`parseWords` and `parseKirtanLines` return null). `useWordsState` and
`useKirtanLinesState` in `src/library/hooks.ts` keep that answer for the session, so a track is asked only once.
Pitch and sing-words answer the same way. Existing tests: `backend/kirtan-sync.test.js` ("a kirtan line file is never
served as word timings", 200 + `none`) and `backend/sehaj.test.js` ("no timings: 200 with none").

The first play of a library track still asks once. The client cannot skip that ask from the track lists, because a
missing `karaoke` field there means both "no timing" and "not told" (for example, saved and bani-list tracks). The
answer is a quiet 200, not a red error.

## (b) Wake lock on the Pothi shabad screen: already fixed
`app/pothi/shabad.tsx` uses `useSafeKeepAwake('pothi-shabad')` (`src/safeKeepAwake.ts`, A83-018). Both
`activateKeepAwakeAsync` and `deactivateKeepAwake` are caught. After a refusal the lock is asked for again on the next
tap. The other direct user, `src/simran/hooks.ts`, also catches both.

## (c) Radio stream failure: already fixed
A failing station is retried by itself (`STATION_RETRIES` = 2, 4 s apart, `src/listen/logic.ts`). While that runs,
`NowPlaying` shows "This station is not playing right now. Trying again…". Afterwards it shows the plain message
`PLAY_TEXT.failed` and a **Try again** button (`src/listen/NowPlaying.tsx`). The radio list row says "Couldn't play ·
tap to retry". Rejected `play()` promises are swallowed (`PlayerProvider.tsx`). Existing tests: `src/listen/player.test.mjs`
(autoRetry) and `src/listen/logic.test.mjs` (friendlyError).

## (d) Affirmations dead buttons: already fixed
- **Create** in My lists is greyed until a name is typed, and "Type a name first." shows under it (`app/affirmations/lists.tsx`).
- **Quieter / Louder** (`Volume` in `src/affirmations/components.tsx`) are greyed, with the reason shown and read out,
  when there is no voice ("Choose a voice first.") or no background sound ("Choose a background sound first."). They are
  also greyed at 0% and at the safe maximum.
- The Background voice steppers (`app/affirmations/voice.tsx`) all change a real setting and are greyed at their limits.
  The background mix only shows when a background sound is chosen.
Existing test: `src/affirmations/reason.test.mjs`.

## (e) Slow error when BaniDB is blocked: already fixed, behind a switch
With `feat_web_offline` on (website only), every BaniDB request makes one try with a **5 s** limit
(`FAST_TIMEOUT_MS`, `src/api/retry.ts`). A time-out carries code `slow`, and the reader then says "This is taking too long.
Check your connection, then tap Retry." (`loadMessage`, `src/offline/logic.ts`; `problemOf` in `src/sources/logic.ts`).
The switch is off by default, as new features must be. With it off, the older behaviour stays: 10 s, two retries.
Existing tests: `src/api/retry.test.mjs` and `src/offline/logic.test.mjs`.

## (f) `/granths/index`: already fixed
`app/+not-found.tsx` redirects any address ending in `/index` to its parent screen, so `/granths/index` opens Granths
(A83-015).

## (g) SoundCloud console errors: no app-side cause found
I read the code; I did not run it in a browser here.
- Both web players (`src/inapp/SoundCloudPlayer.web.tsx` and `src/amritvela/SoundPlayer.web.tsx`) frame only
  `https://w.soundcloud.com/player`. The site CSP `frame-src` allows that address (`EMBED_ORIGINS`,
  `backend/mediaresolve.js`).
- The sandbox includes `allow-same-origin`, so messages with target `https://w.soundcloud.com` reach the frame.
- Messages are sent only after the frame's `load` event or its `ready` event. The playback buttons are disabled while
  loading.
Any errors left come from SoundCloud's own scripts inside its cross-origin frame. The app cannot change or silence those.
One expected kind: "Blocked opening … in a sandboxed frame" when someone taps SoundCloud's logo, because popups are
not allowed on purpose (owner v5, part 1.3). This needs a check in a real browser: see `docs/NEEDS-HUMAN-audit83.md`.

## (h) Website offline page: fixed now
With `feat_web_offline` on, `public/app-sw.js` already kept the app shell, so the site opens offline with our offline
banner. It still fell back to the browser's own error page (`Response.error()`) when no copy of the app had been kept
yet. That happens when the switch went on while offline, or when the browser cleared the copy.

**Fixed:** that case now gets our own page, built inside the worker. Nothing is fetched for it. It says "You are offline",
"Sangat Saathi needs the internet to open this time. Connect to the internet, then tap Try again.", and has a 48 px
**Try again** button. It uses cream and navy, and night navy in dark mode. It has no gradient, no emoji and no symbol,
and is sent as a 503 that is never cached. A kept app copy still wins. No new package was added. With the switch off,
nothing changes (no worker is registered). Test: `scripts/test-audit83.mjs`.
