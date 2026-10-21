# Handoff: admin accent colour (`fix/accent-color`)

The admin's **Accent colour** setting now changes the app, in light and dark mode. No feature switch changed.

## What changed
- `src/ui.tsx`: `useTheme()` reads `config.accent` from `useContent()` and returns `accentPalette(base, isDark, accent)`. Every screen already using `t.accent`, `t.onAccent`, `t.icon`, `t.sand` (and in dark mode `t.primary` / `t.onPrimary`) follows the admin colour. Palettes are cached per mode and accent.
  - **Validation**: `cleanAccent()` accepts `#RRGGBB` only. An empty, malformed or missing value, or the old backend default `#B7791F`, means the design marigold `#F2B134`. With the default, the palettes are returned unchanged, so the default look is exactly the same as before.
  - **Readability**: text on the accent is navy or white, whichever contrasts more. The fill is then lightened or darkened until that text reaches **4.5:1**. The accent is also used as text and icons on the navy hero cards and on the dark background, so it is kept at **3:1** or better there. In light mode it also stays at least 1.5:1 on cream, about what the design's marigold has. Light-mode `icon` is a deeper shade of the accent, 3:1 on cream, white cards and `sand`. `sand` is a tint of the accent.
  - New exports: `DEFAULT_ACCENT`, `cleanAccent`, `contrast`, `textOn`, `accentPalette`.
- `src/content.tsx`: `DEFAULT_CONFIG.accent` is now `#F2B134` (offline/bundled mode uses the design colour).
- `backend/admin.html`: the live preview runs a copy of `accentPalette()`. It shows a light phone (navy hero with the button, a card, a chip) and a dark strip, plus a line saying which colour the app uses and whether it was adjusted. An empty field saves as `#F2B134`. A stored `#B7791F` is shown as `#F2B134`.
- `backend/test.js`: invalid or empty accents are rejected with `field: 'accent'`, a rejected save leaves the old value, a valid accent reaches `/api/content`, and the admin's rules give readable colours for 300+ accents and match the app's known outputs.

**Keep the two copies in sync**: `accentPalette` in `src/ui.tsx` and in `backend/admin.html`. The test pins two known outputs (`#8B0000` → `#B45B5B` with white text, `#FFFF00` → `#CCCC00`). If you change the rules, change both copies and those values.

## Needs wiring in files this branch may not edit
1. **`backend/server.js` line 111**: change the accent default from `'#B7791F'` to `'#F2B134'`, and the message on line 121 to `'Accent must look like #F2B134'`. Until then, the app and admin treat `#B7791F` as "not set". Once it's done, `LEGACY_DEFAULT` / `LEGACY_ACCENT` can stay as a migration for configs already saved with it.
2. **`backend/server.js` (optional)**: `cleanConfig` rejects an empty accent with a 400. The admin now sends the default instead. If other clients should be able to clear it, map `''` to the default before the regex check.
3. **`src/simran/WeekBars.tsx:21`**: unmet-day bars use the hard-coded `'rgba(242,177,52,0.45)'`. Use the accent: `` backgroundColor: d.met ? t.accent : t.accent + '73' `` (`73` hex ≈ 0.45 alpha).
4. **`src/simran/BreathRing.tsx:28`**: `'rgba(242,177,52,0.10)'` / `'rgba(242,177,52,0.28)'` → `t.accent + '1A'` and `t.accent + '47'` (needs `const t = useTheme()` there).
5. **`app.json`**: the notification icon colour `#C26A0A` is fixed at build time and can't follow a runtime setting. That's fine as it is.

## Not checked
- Not run on a device or simulator. Typecheck, backend tests, and a 10,000-case comparison of the app and admin copies all pass.
- The admin preview has not been checked visually in a browser.
