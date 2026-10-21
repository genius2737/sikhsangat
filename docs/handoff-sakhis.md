# Handoff: Sakhis (`feature/sakhis`)

No feature switch changed (`feat_sakhis` is already on in the MVP).

## What changed
- **Schema**: the sakhis entry of `SCHEMA` in `backend/server.js` has a new optional `lesson` field ("What it teaches (optional)", textarea). The admin dashboard builds its form from the schema, so the field shows up there with no change to `admin.html`. `backend/test.js` checks it is optional, trimmed, can be cleared and reaches `/api/content`.
- **Seed** (`src/data/seed/sakhis.json`): every story has a `lesson`. Three new stories, written in our own words and each opening with "This is a retelling in our own words.": `s8` Mata Khivi's Kitchen, `s9` First the Langar (Guru Amar Das Ji), `s10` The Long Beard (Guru Ram Das Ji).
- **Logic** (`src/sakhis/logic.ts`, no React Native imports): cleaning admin rows (`toSakhis`, skips rows with no id, title or body), filter pills built from the `guru` field, search (every word must match title, person, summary, lesson or body), previous/next, story of the day, paragraphs (blank lines in the admin textarea), share text, text size steps. Tests: `node --disable-warning=MODULE_TYPELESS_PACKAGE_JSON src/sakhis/logic.test.mjs` (Node 22.18+).
- **Hooks** (`src/sakhis/hooks.ts`): `useSakhis()` reads `useContent()`; `useSakhiTextSize()` keeps the story text size under its own AsyncStorage key `sangat-saathi:sakhis:textSize`, separate from the Gurbani `fontSize` in the store.
- **List** (`app/sakhis.tsx`): search box in the navy header, filter pills (All + each person in the data), cards with title, person, one-line summary, reading time and a bookmark icon when saved, empty state with "Show all stories". Pull to refresh calls `refresh()` from `src/content.tsx` (only when `EXPO_PUBLIC_API_URL` is set).
- **Detail** (`app/sakhi/[id].tsx`): person, serif title, reading time; buttons for smaller/larger text (15 to 25 px, line height 1.65x), Save and Share; body in paragraphs; a "What it teaches" box when `lesson` is set; Previous/Next cards (they replace the screen, so Back still goes to the list); "All stories". Unknown ids show a short message and a link back.
- **Save**: uses the existing `toggleFav` / `isFav` with the key `sakhi:<id>`.
- **Share**: React Native `Share.share` with plain text: title (person), the body, "What it teaches: …", "Shared from Sangat Saathi".
- **Story of the day** (`src/home/StoryOfTheDay.tsx`): a sand card, default export `StoryOfTheDay`, no props. It picks `list[localDayNumber % list.length]` from the device's local date, re-reads the date when Home regains focus, and renders nothing when `feat_sakhis` is off or there are no stories. Adding or removing a story shifts which story a given day shows; that is expected.

## Changes needed in files this branch may not edit
1. **`app/(tabs)/index.tsx` (Home)**: show the card. Add the import
   `import StoryOfTheDay from '@/home/StoryOfTheDay';`
   and put `<StoryOfTheDay />` on its own line just before `<SectionTitle title="Explore" />`. The component already checks `on('sakhis')`, so no extra condition is needed.
2. **`app/favorites.tsx` (Saved)**: saved stories are stored as `sakhi:<id>`. Today they would fall through to "Hukamnama" and open `/sggs`. Suggested:
   - import `useSakhis` from `@/sakhis/hooks` and call `const sakhis = useSakhis();` in the component;
   - in `open()`, before the final `else`: `else if (kind === 'sakhi') router.push({ pathname: '/sakhi/[id]', params: { id: v } });`
   - in `label()`: `kind === 'sakhi' ? sakhis.find((s) => s.id === v)?.title || 'Story (no longer available)' : …`
   - use the `book-outline` icon instead of `bookmark` for these rows (optional), and change the empty text to "Tap “Save” inside any reader or story."
   A story deleted in the admin keeps its `sakhi:<id>` key; tapping it opens the detail screen's "This story isn't available" message, which links back to the list.
3. **`docs/CHANGELOG.md`**: add a `## Sakhis (feature/sakhis)` section summarising the list above when this merges.
4. **Existing servers**: `backend/data/sakhis.json` is only created from the seed when it doesn't exist, so a server that already ran keeps the old seven stories without lessons. Either add `s8` to `s10` and the lessons in the dashboard, import them with Export/Import, or (on a test server only) delete `backend/data/sakhis.json` and restart.

## Not checked on a device yet
Share sheet text on Android and iOS, keyboard over the search box, pull to refresh with a backend, text size buttons with large system font, and the Story of the day turning over after midnight.
