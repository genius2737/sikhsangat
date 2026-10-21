# Handoff: Gurdwara finder (`feature/gurdwaras`)

No feature switch changed. `feat_gurdwaras` is still off, so the Home tile and More card stay hidden until it is turned on in the admin (or in `MVP_ON` / `DEFAULT_CONFIG`).

## What changed
- **Logic** (`src/gurdwaras/logic.ts`, no React Native imports):
  - Overpass query `amenity=place_of_worship` + `religion=sikh` around the search point. The point sent to the server is rounded to 3 decimals (about 100 m). Exact distances are worked out on the phone.
  - Fetching: 35 s client timeout (`[timeout:30]` on the server). The main server is `overpass-api.de`. If it fails fast (busy, 429, 5xx or a dropped connection), there is one retry after 1.5 s. Then the mirror `overpass.private.coffee` is tried. A timeout skips the retry, so the worst case is about 70 s, and the screen shows "Trying another map server…" meanwhile. A 200 answer with a `runtime error` remark counts as busy, not as "none found". Both URLs are in `OVERPASS`.
  - Parsing: results are sorted by distance (at most 60). A Gurdwara mapped both as a point and as a building (same name, within 200 m) is shown once. The name falls back to `name:en`, then `name:pa`, then "Gurdwara (no name on the map)". The address comes from `addr:*`.
  - City search through Nominatim. It has a descriptive `User-Agent` and runs only when Search is pressed (no autocomplete). Requests are at least 1.1 s apart, and answers are cached for the session. `limit=1`, English labels.
  - Friendly error text for offline, busy, timeout and not-found.
  - Directions use `geo:lat,lon?q=lat,lon(Name)` on Android and `https://maps.apple.com/?daddr=…` on iOS. The OSM page is the fallback. No Google APIs.
  - Share text contains the Gurdwara name, address, OSM link and credit. It never includes the user's position.
- **Hooks** (`src/gurdwaras/hooks.ts`):
  - Saved results are stored under `sangat-saathi:gurdwaras:last:v1`. Each stores places (name, alt name, address, coordinates, distance), radius, a label ("your location" or the city name) and the time. The search origin is never stored.
  - Permission is checked without prompting. `locate()` uses Balanced accuracy and falls back to the last known position (up to 10 min old) after 15 s.
  - Also here: opening Directions and Share.
- **Screen** (`app/gurdwaras.tsx`, `src/gurdwaras/PlaceCard.tsx`):
  - Radius pills 5 / 15 / 30 km. Changing the radius re-runs the last search.
  - "Find nearby" shows an explanation card first (unless permission is already granted). The card has Continue and "Type a city instead".
  - A denied permission opens the city search. A permanently blocked one also shows "Open Settings". Location services being off, or no fix, are explained.
  - When there is no new search, the saved results are shown with a label ("Saved today at 09:05 · within 15 km of Leeds"). An empty search never replaces saved results.
  - The empty state offers "Search within 30 km".
  - "Map data © OpenStreetMap contributors" is always shown and links to /copyright.
- **Tests**: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/gurdwaras/logic.test.mjs` runs 13 offline tests. Add `--live` to query the real servers (Southall: 10 found within 5 km, nearest 400 m, on 2026-10-22).

## Notes
- From the dev machine, `overpass-api.de` took 18–28 s per query on 2026-10-22. The mirrors `private.coffee` and `kumi.systems` timed out from that network. On a phone the speed may be different. If the mirror is unreliable, change `OVERPASS[1]`.
- The app already had `expo-location`, its plugin entry and permission text, so `app.json` and `package.json` were not changed.

## Changes needed in files this branch may not edit
1. **`docs/CHANGELOG.md`**: when this merges, add a `## Gurdwara finder (feature/gurdwaras)` section that summarises the list above.
2. **Permission text (optional)**: the same text, "Used only to find Gurdwaras near you.", is in two places in `app.json`: `ios.infoPlist.NSLocationWhenInUseUsageDescription` and the `expo-location` plugin. If it changes, change both together. For example: "Sangat Saathi uses your location only when you tap Find nearby, to search for Gurdwaras around you. It is not saved." This needs a native rebuild.
3. **`ACCESS_FINE_LOCATION`** in `app.json` is not needed, because the finder uses Balanced accuracy. Removing it is optional. Keep it if another feature needs precise location.
4. **Turning it on**: when the device test passes, set `feat_gurdwaras` to `on` in the admin. Only add it to `MVP_ON` (backend) and `DEFAULT_CONFIG` (`src/content.tsx`) if it should be on by default.

## Not checked on a device yet
The permission prompt and the explanation card, "Don't ask again" on Android, Directions opening Google Maps / Apple Maps, the Share sheet, offline viewing of saved results (airplane mode), keyboard over the city box, and large system font.
