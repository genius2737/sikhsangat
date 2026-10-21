# Handoff: go-live prep (`feature/docker-deploy`)

## Done on this branch

- `backend/Dockerfile`: creates `/data` owned by `node` before `VOLUME` (before this, a fresh named volume was root-owned and the non-root server could not write its data or `.secret`), adds a `HEALTHCHECK` on `GET /api/version`, and refuses to start when `ADMIN_PASSWORD` is empty or `change-me`.
- `docker-compose.yml`: port 4000 bound to `127.0.0.1` by default (`BACKEND_BIND` to change it), and an optional `caddy` service (`--profile https`) that gets HTTPS for `DOMAIN` and waits for the backend to be healthy.
- `.env.docker.example`: `DOMAIN` and `BACKEND_BIND` added. `.dockerignore`: keeps `.env.*`, `.expo`, `dist`, `scripts`, `docs` out of the image.
- `eas.json`: `preview` (Android APK, internal) and `production` (Android AAB, auto-increment build number).
- Docs: `docs/DEPLOY.md`, `docs/STORE-CHECKLIST.md`, `docs/PRIVACY-TEMPLATE.md`.
- No feature switch changed. No secrets in any file.

**Docker is not installed on the computer this was done on, so the image was not built and Compose / Caddy were not run.** The start-up password check and the health-check command were tested with Node directly, and `cd backend && npm test` passes. Build and run it once on a machine with Docker (`docs/DEPLOY.md`, steps 5 and 7).

## Changes needed in files this branch may not edit

### 1. `app.json` (before the first store build)

- Replace `com.yourname.sangatsaathi` in `ios.bundleIdentifier` and `android.package` with the final id. It cannot change after the first upload.
- There is no icon at all yet (no `assets/` folder). Add original artwork and:
  ```json
  "icon": "./assets/icon.png",
  "android": { "adaptiveIcon": { "foregroundImage": "./assets/adaptive-icon.png", "backgroundColor": "#F5EFE4" } }
  ```
  (`icon.png` 1024 × 1024, no transparency; `adaptive-icon.png` 1024 × 1024 with the logo inside the middle ~66%.) Merge the `adaptiveIcon` key into the existing `android` object.
- Add to `ios.infoPlist`: `"ITSAppUsesNonExemptEncryption": false` (the app only uses system HTTPS; this skips the export compliance question on each upload).
- If Radio & Kirtan (`feat_listen`) will not ship in the first release, remove `"UIBackgroundModes": ["audio"]` from `ios.infoPlist`; Apple can reject an unused background mode.
- If the Gurdwara finder (`feat_gurdwaras`) will not ship, remove `ACCESS_COARSE_LOCATION`, `ACCESS_FINE_LOCATION` and the `expo-location` plugin. The store data answers then become "no data collected".
- `eas init` will add `extra.eas.projectId` (and `owner`) to `app.json`. Commit that.

### 2. `app/gurdwaras.tsx` (optional, simpler store answers)

The finder sends exact coordinates to Overpass. For a 15 km search, coarse location is enough:
- `Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Low })`
- round the coordinates before building the query, e.g. `const lat = Math.round(coords.latitude * 100) / 100` (about 1 km), same for longitude
- then drop `ACCESS_FINE_LOCATION` from `app.json`.

With that, Play's data safety form can say "Approximate location" only.

### 3. `backend/server.js`: login throttle behind a proxy

`throttled(ip)` uses `req.socket.remoteAddress`. Behind Caddy that is always Caddy's address, so 10 wrong passwords from anyone lock out every admin for 15 minutes. Suggested change at the start of the login branch (`parts[2] === 'login'`):

```js
// Behind a reverse proxy (Caddy), the client address is the last X-Forwarded-For entry, which the proxy adds.
const fwd = process.env.TRUST_PROXY === '1' ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() : '';
const ip = fwd || req.socket.remoteAddress || '';
```

Then add `TRUST_PROXY: "1"` under `backend.environment` in `docker-compose.yml` (this branch can do that once the server change is merged; without it the setting does nothing). Only set it when port 4000 is not reachable directly, otherwise clients can fake the header. A test in `backend/test.js` for both cases would be good.

### 4. Stray file on `develop`

The repo root has a file named `.txt | Measure-Object -Line` (it came in with the `develop` merge). It holds the output of a `git diff` with conflict markers for `app.json`, from a PowerShell command typed into the wrong place. Delete it with `git rm ".txt | Measure-Object -Line"` on a branch that owns repo cleanup.

### 5. `docs/SETUP.md` (small)

- Section 5 (Docker): to reach the Docker backend from a phone on the same Wi-Fi, add `BACKEND_BIND=0.0.0.0` to `.env`. The default is now `127.0.0.1`.
- `cp .env.docker.example .env` overwrites the app's `.env` (`EXPO_PUBLIC_API_URL`). Suggest appending `ADMIN_PASSWORD=...` to the existing `.env` instead.
- Link to `docs/DEPLOY.md` for going live.

## Test on your phone

1. `npm install -g eas-cli`, `eas login`, `eas init`, then set `EXPO_PUBLIC_API_URL` for the `preview` environment (`docs/DEPLOY.md`, section 9).
2. `eas build -p android --profile preview`, open the link on an Android phone and install the APK.
3. First launch: splash, then fonts load (no flash of system font). Hukamnama, Nitnem, Simran and Sakhis open.
4. Settings says "Connected. Tap to refresh." Change a sakhi in the admin dashboard, pull to refresh on Sakhis, and see the change.
5. Turn on airplane mode, restart the app: saved content and the cached Hukamnama still show.
6. Set a Hukamnama reminder a few minutes ahead, close the app, and check it arrives (and asks for notification permission first on Android 13+).
7. Simran counts and favourites survive closing and reopening the app.
8. Dark mode, large system font, and the tab bar with gesture navigation.
