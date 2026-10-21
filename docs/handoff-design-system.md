# Handoff: feature/design-system

Restyles the whole app to the approved design (cream / navy / marigold; Fraunces, DM Sans, Noto Sans Gurmukhi). The only behaviour changes are the ones the design itself needs (listed below). No feature flags were changed.

## What changed

| Area | Files |
|---|---|
| Fonts and splash | `package.json`, `package-lock.json`, `app.json`, `app/_layout.tsx` |
| Design system | `src/ui.tsx` |
| Tab bar | `app/(tabs)/_layout.tsx`: 84px bar (plus the bottom safe area on phones with a home indicator), 11px DM Sans labels, marigold pill behind the active icon |
| Home | `app/(tabs)/index.tsx`: Fraunces greeting and app name, mint announcement strip, navy Hukamnama card with a marigold "Read now" button, Simran and Continue reading cards, Explore tiles |
| Nitnem | `app/(tabs)/nitnem.tsx`: All / Morning / Evening / Night filter pills, cards with a tinted Gurmukhi chip and a chevron |
| Simran | `app/(tabs)/simran.tsx`: navy screen, marigold counter with a soft ring, progress bar, goal pills |
| Reader | `src/Reader.tsx`: reader cream page, Noto Sans Gurmukhi at 1.75 line height, a scrolling pill toolbar (text size, English, Roman, Larivaar) and a bottom bar (Auto-scroll, Save) |
| More | `app/(tabs)/more.tsx`: 2-column feature cards with IconChips, plus a list group (Saved, Settings) |
| Sakhis | `app/sakhis.tsx`, `app/sakhi/[id].tsx`: navy header block, serif title, reading time |
| Other screens | settings, favorites, listen, sggs, calendar, gurus, names, gurdwaras: tokens and fonts, plus a fix for `Text` with no colour that showed black in dark mode |

### New packages
`expo-font`, `expo-splash-screen`, `@expo-google-fonts/fraunces`, `@expo-google-fonts/dm-sans`, `@expo-google-fonts/noto-sans-gurmukhi` (installed with `npx expo install`). `app.json` gets the `expo-font` and `expo-splash-screen` plugins (cream splash, dark splash `#0C1718`), and the notification colour is now deep marigold `#C26A0A`. A native rebuild is needed for the splash config. Expo Go works without one.

Fonts load in `app/_layout.tsx`. The splash stays up until they finish. If they fail to load, the app falls back to system fonts instead of hanging.

## `src/ui.tsx`: what other sessions need to know

Every existing export and prop still works: `light`, `dark`, `Palette`, `useTheme`, `Screen`, `Card`, `H`, `P`, `Tile`, `Button`, `Pill`, `Row`. Everything new is additive and optional.

**Palette.** The original keys (`bg card ink sub line primary accent onPrimary`) are still there with the new values. New keys: `reader` (reader cream), `icon` (deep marigold, **icons only**, not for text), `onAccent` (navy text on marigold), `mint`, `sand`, `navy`, `onNavy`, `onNavySub`, `track`.
- `primary` is navy in light mode and marigold in dark mode. Always pair it with `onPrimary`.
- Never put white text on `accent`. Use `onAccent`.

**Typography.**
- `fonts`: family names (`serif`, `serifBold`, `serifItalic`, `body`, `medium`, `bold`, `gurmukhi`, `gurmukhiBold`).
- `type`: ready styles (`display`, `title`, `heading`, `body`, `bodyStrong`, `label`, `small`, `overline`, `gurmukhi`).
- `typo(variant, text?)`: the variant's style, switched to Noto Sans Gurmukhi automatically when `text` contains Gurmukhi. `H` and `P` already do this.
- Don't set `fontWeight` with these families. Each weight is its own family, and on Android `fontWeight` breaks custom fonts.
- `appFonts`: the map passed to `useFonts`. If you need another weight, add it here.

**Components.**
- New props: `Screen` `top` / `bg` / `style`, `Card` `tone` (`'default' | 'navy' | 'mint' | 'sand'`) / `accessibilityLabel`, `H` `style`, `Button` `tone="accent"` / `icon` / `style`, `Pill` `icon` / `accessibilityLabel` (and `label=""` for an icon-only pill), `Row` `gap` / `style`.
- `Card tone="navy"` turns `H`, `P` and ghost `Button` text cream automatically.
- New exports: `IconChip`, `SectionTitle`, `GText` (Gurmukhi text), `ListGroup`, `ListItem`, `ProgressBar`, `readingTime`, `useLightStatusBar`, `hasGurmukhi`, `radius`, `MIN_TOUCH` (44), `IconName`, `Tone`, `TypeVariant`.
- Every pressable in ui.tsx is at least 44x44. Pills are 44 tall, buttons 48.

## Behaviour changes the design needed
- **Nitnem** has a local filter (All / Morning / Evening / Night). It's screen state only and isn't saved.
- **Simran** has goal pills that set `settings.simranGoal`, the same setting the Settings screen already changes.
- **Home** has a "Continue reading" card that opens the last Nitnem bani in `state.progress`, or Japji Sahib if there is none.
- **Reader**: Auto-scroll and Save moved from the toolbar to a bottom bar. The star characters are now bookmark icons.
- **Sakhis**: reading time is estimated at about 200 words a minute.

## Requests for other sessions (files I may not edit)
- **Session B (`src/data/nitnem.ts`)**: please add a `gurmukhi` title field to each bani. Until then, `app/(tabs)/nitnem.tsx` has a small display-only map (`GURMUKHI_TITLE`) keyed by the English title. Once your field lands, switch to `b.gurmukhi` and delete the map. If you rename a title, the chip falls back to a book icon.
- **Session D (`app/gurmukhi.tsx`)**: the big letters use a plain `Text` without the Gurmukhi font. Please use `<GText size={34}>` (or `style={{ fontFamily: fonts.gurmukhi }}`) from `@/ui`. The rest of that screen already picks up the new styles through `Card`, `H` and `P`.
- **Store (`src/store.tsx`, unowned)**: "Continue reading" would be more accurate with a `lastRead: { key, at }` field. `progress` has no timestamps, so for now the card uses insertion order.
- **Content (`src/content.tsx`)**: `DEFAULT_CONFIG.accent` (`#B7791F`) isn't read by the UI. The palette lives in `ui.tsx`.
- **Backend / admin (Session C)**: no changes needed.

## Existing problem found (all branches, not caused by this one)
**The app does not bundle from a clean `npm install`.** `babel.config.js` uses `babel-preset-expo`, but the lockfile from `e50c266` installs it only under `node_modules/expo/node_modules/` (`.npmrc` has `legacy-peer-deps=true`), so Metro fails with `Cannot find module 'babel-preset-expo'`. The fix is `npx expo install babel-preset-expo --dev` (54.0.x), done once on `develop`. I didn't change it here because this branch may only touch package.json for font packages.

## Verification
- `npm run typecheck` passes.
- Checked in an Expo **web** preview at 390x844, in light and dark mode: Home, Nitnem, Simran, the Reader (Japji Sahib, live BaniDB), More, Settings, and the Sakhis list and detail. For that preview only, I installed `babel-preset-expo`, `react-dom`, `react-native-web` and `@expo/metro-runtime` with `--no-save`. They are not in package.json or the lockfile.
- Web only: Simran shows an error overlay ("Wake Lock permission request denied") from the existing `useKeepAwake()`. Native isn't affected.
- Not run on a native iOS or Android device or simulator from this branch. Still to check there: the splash-to-fonts handoff, the switch thumb colours, and the tab bar height on phones with a home indicator.
