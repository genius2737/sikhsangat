# Handoff: enable features (`feature/enable-features`)

This branch could edit only `MVP_ON` in `backend/server.js`, `DEFAULT_CONFIG` in `src/content.tsx`, `backend/test.js`, `README.md` and `docs/CHANGELOG.md`. It turned on `feat_sggs`, `feat_gurus`, `feat_gurdwaras` and `feat_names` by default. These changes, in other files, follow from that. Checked against the code on 2026-10-22.

1. **No Baby names tile on Home.** `app/(tabs)/index.tsx`, in the Explore `<Row>` after the Gurmukhi tile (line 143), add:
   ```tsx
   {on('names') ? <Tile icon="happy" label="Baby names" href="/names" /> : null}
   ```
   Today Baby names is reachable only from More (`app/(tabs)/more.tsx:35`). The other three features already have Home tiles.
2. **Dashboard text for the newly default features.** `backend/admin.html` `FEATURE_INFO` (lines 268 to 274) is older than the features:
   - `feat_sggs`: `'Read Sri Guru Granth Sahib Ji by Ang, with bookmarks, first-letter search and recent Angs offline.'`
   - `feat_gurus`: `'The ten Gurus: timeline, life summaries, key teachings and related sakhis.'` (same as handoff-wiring2 item 11)
   - `feat_gurdwaras`: `'Find Gurdwaras near you or in a city (OpenStreetMap), with directions. Asks for location.'` (there is no map; it is a list)
   - `feat_names`: `'Baby names with meanings, Gurmukhi, pronunciation and a shortlist.'`
3. **`app.json`: keep location.** `docs/handoff-wiring2.md` item 15 says to remove the location permissions and the `expo-location` plugin if Gurdwaras won't ship. It now ships, so keep them. Removing `ACCESS_FINE_LOCATION` from `android.permissions` is still fine (the finder uses Balanced accuracy).
4. **Privacy template is out of date for Gurdwaras.** `docs/PRIVACY-TEMPLATE.md` lines 50 to 56 should match what the finder does (see the Gurdwaras entry in `docs/CHANGELOG.md`):
   - line 53: the coordinates are rounded to about 100 m before sending; the search radius is 5, 15 or 30 km (not only 15); if Overpass fails, the same request goes to the `private.coffee` Overpass mirror.
   - add: searching by city name sends that name (not your location) to **Nominatim**, OpenStreetMap's place search.
   - line 54: the last results are saved on the phone (`sangat-saathi:gurdwaras:last:v1`) without your position.
   - line 56: directions open the phone's maps app (`geo:` / Apple Maps), not the OpenStreetMap website.
5. **Existing servers.** No code change needed, but on any server that has saved settings, switch the four features on in **App settings** (see README, "Switching features on").
