# Handoff: Listen (`feature/listen`)

No feature switch changed. `feat_listen` is still off, so the Listen tab and the Home card stay hidden until the owner turns it on. No audio or stream URLs were added. The app plays only what the owner adds in the admin dashboard (Radio stations, Kirtan library).

## What changed
- **One shared player** (`src/listen/PlayerProvider.tsx`, `useListen()`): a single `expo-audio` player (v57.0.5, API checked in `node_modules/expo-audio/build`) mounted in `app/_layout.tsx` around the stack.
  - Audio mode: `playsInSilentMode`, `shouldPlayInBackground`, `interruptionMode: 'doNotMix'`.
  - Lock screen and notification controls: `player.setActiveForLockScreen(true, { title, artist, albumTitle }, …)`. Radio uses `isLiveStream`. Kirtan shows seek ±15 s. `stop()` clears them. On Android the first play asks for the notification permission, which Android 13+ needs for media controls.
  - States: `idle | loading | playing | buffering | paused | error`. If a stream hasn't started after 20 s, it counts as an error. Buffering for more than 15 s shows "taking a while" and a Try again button. Native errors become plain messages (`friendlyError()`), and the raw text is shown as small print. Pausing or playing from the lock screen, headphones or a phone call is reflected in the app.
  - Radio always reconnects on play, so it plays the live point rather than stale buffer. Kirtan resumes where it paused.
  - Sleep timer: 15, 30 or 60 minutes. It is checked every second, on every native status update (these keep arriving in the background while audio plays) and when the app returns to the foreground. That way a delayed JS timer can't keep audio running.
  - Remembers the last item and the last segment under its own key `sangat-saathi:listen:v1`. The saved item plays only if it is still in the admin's content, so a removed link never comes back.
- **Listen tab** (`app/(tabs)/listen.tsx`): Radio and Kirtan segments. Each has an empty state that says where the owner adds licensed links. Kirtan has a title search plus Theme and Artist filter pills (shown only when there are two or more values). A full now-playing card (`src/listen/NowPlaying.tsx`) holds the error, retry, seek and sleep-timer controls.
- **Mini player** (`src/listen/MiniPlayer.tsx`): floats above the tab bar, or above the bottom edge on stack screens. It stays across tabs and is hidden on the Listen tab. It has play/pause/retry and close, and tapping it opens Listen.
- **`src/listen/ContinueListening.tsx`**: a Home card (mint) for the last item played, with a play/pause button. It renders nothing when `feat_listen` is off, when nothing has been played, or when the item was removed.
- **Backend**: radio and kirtan have an optional `license` field ("where the permission came from"). Its label carries the warning, and a `hint` property carries the longer text. `backend/test.js` checks it's in the schema, optional, trimmed and visible to the app.
- **Tests**: `src/listen/logic.test.mjs` (item cleaning, filters, phase, error text, timer text, saved-state parsing). Run with `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/listen/logic.test.mjs` (Node 22.18+).

## Changes needed in files this branch may not edit
1. **Home, `app/(tabs)/index.tsx`**: show the card. Add `import ContinueListening from '@/listen/ContinueListening';` and place `<ContinueListening />` near the Continue reading card. It hides itself when Listen is off.
2. **`backend/admin.html` line 514**: show the license warning under the field. After `${fieldHtml(x, row && row[x.key], 'f' + n)}`, insert
   `${x.hint ? `<p class="hint" id="f${n}-hint">${esc(x.hint)}</p>` : ''}`
   Optionally also add `aria-describedby="f${n}-hint"` in `fieldHtml`. Until then the warning shows in the field label.
3. **`src/ui.tsx` `Screen`**: give scrolling screens room under the mini player. `import { useMiniPlayerSpace } from './listen/placement';` (this file doesn't import `@/ui`, so there's no cycle). Then, in `Screen`, `const extra = useMiniPlayerSpace();` and `paddingBottom: 48 + extra`. Screens with their own ScrollView (Simran, Reader) can do the same.
4. **`app.json`**: no change is required. The `expo-audio` plugin is already listed and defaults to `enableBackgroundPlayback: true` (iOS `UIBackgroundModes: audio`, Android foreground media-playback service), and `UIBackgroundModes: ["audio"]` is already in `ios.infoPlist`. To make it explicit, replace `"expo-audio"` with `["expo-audio", { "enableBackgroundPlayback": true }]`. Any plugin change needs a new native build.
5. **`package.json`**: optional script `"test:listen": "node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/listen/logic.test.mjs"`.
6. **`docs/CHANGELOG.md`**: add a `## Listen (feature/listen)` section from the list above when this merges.
7. **`app/(tabs)/_layout.tsx`**: if the tab bar height changes, update `tabBarHeight` in `src/listen/placement.ts` to match.

## Not checked on a device yet
- Background playback, lock-screen controls and the Android media notification need a development build (`npx expo run:ios` / `run:android` or EAS). Expo Go can't show them reliably.
- iOS with the silent switch on. Android 13+ notification permission prompt on first play.
- Sleep timer firing with the screen locked.
- Mini player position on phones with and without a home indicator.
