# What the website loads before it shows anything (critique H1, 24 December 2026)

Every opening waits for one script. What a plain `import` reaches from `app/` is in it; what is read with `import()` is a file of its own, loaded when it is asked for. The SikhNet Play links (3 MB) were already read that way.

| Loaded only when needed | Where | When |
|---|---|---|
| Starter lists that `/api/content` also sends (sakhis, Gurus, Learn words, harmonium lessons, Vyakhya and more) | `src/data/starter.ts` | no answer from the server and no saved copy, or an answer that lacks a list |
| Baby names | `src/names/hooks.ts` | Baby names, Saved with a shortlisted name, Search |
| Starter links of Kirtan, Katha, Videos, Speeches, Dhadi, Paath, History, Amritvela | `src/officiallinks/hooks.ts` | that list is opened, has no saved copy, and the server has not answered in 2 seconds |
| The Punjabi and Hindi words of the screens (every table whose key is the English sentence) | `src/words/all.ts`, through `src/words/words.ts` | the app language is Punjabi or Hindi, or is changed to one; a page's own Punjabi or Hindi chip (Daily Hukamnama); a reminder written in one |
| Learn Gurmukhi, Learn Harmonium | `src/page/LazyPage.tsx`, `src/learn/allPages.ts`, `src/harmonium/allPages.ts` | one of their pages is opened |

- A new page of Learn or Harmonium: write it in `src/<part>/pages/`, name it in `allPages.ts`, and give it a route file like the others in `app/<part>/`.
- `npm run test:lazy` fails when a plain import puts one of these back.
- `asyncRoutes` of expo-router (a file for every route) is not switched on. As far as we know it does not read `unstable_settings`, and `app/_layout.tsx` needs it: a page opened by a shared link has Home under it, for Back. Try it only with a build at hand and `scripts/links/deep-link-back.test.mjs` in mind.

## To measure after a build

1. `npx expo export -p web`: the size of each file in `dist/_expo/static/js/web`, plain and gzipped. There should be a main file, one for Learn, one for Harmonium and one for each list. If a shared `__common` file appears, see what is in it: it is loaded at the start.
2. Open `/`, `/learn`, `/harmonium`, `/names` and `/katha` with an empty cache on a slow connection: the time to the first drawing, and that each page opens.
3. With the offline switch (`feat_web_offline`) on: a part never opened online is not there offline. It says so and offers Try again.

## The Punjabi and Hindi words (24 December 2026)

- The tables stay in the files they were written in (`src/chrome/pageStrings.ts`, `src/listen/words.ts` and others). `src/words/all.ts` names them, and is the only file that imports them; the app calls the same functions (`chromeText`, `saidIn`, `alarmText` and so on) from `src/words/words.ts`. A new line in a table needs nothing else. A new table of this kind needs a line in `all.ts` and a function in `words.ts`.
- An English reader never asks for the file. For a Punjabi or Hindi reader it is asked for as soon as the app starts, and the splash stays until it is read in (`src/words/useShownLang.ts`, `src/onboarding/store.tsx`), so the first page is in their language.
- It does not come (no internet, a slow line): at once after a failure, or after 6 seconds, the page opens in English. It is asked for again after 2, 5, 15, 30 and then every 60 seconds, and when the browser is online again; the page then turns by itself.
- Settings and the welcome tour: the page stays in the language it is in while the other is read in, and a line under the buttons says so. The choice is saved at once.
- Both languages are one file. The two stand on the same line of every table, so one file for each would mean writing the tables twice. For a Punjabi or Hindi reader the start is still smaller than it was (table below).
- On a phone the file is in the app: nothing is asked from the internet.
- The offline switch (`feat_web_offline`) keeps the file like every other file under `/_expo/static/`, once it was used.
- Icons: `import Ionicons from '@expo/vector-icons/Ionicons'`. From `'@expo/vector-icons'` the name lists of all fifteen icon sets came with it, about 400 KB.

### Measured (the same way before and after: `npx expo export --platform web`, gzip -9; first drawing in jsdom)

| | Before (b913ee5e) | After |
|---|---|---|
| First script (`entry-*.js`) | 6,552,361 bytes, 1,599,269 pressed | 4,657,923 bytes, 1,240,720 pressed |
| Words file (`all-*.js`) | in the first script | 1,474,089 bytes, 220,753 pressed |
| All scripts before the first drawing, English reader (`/`, `/nitnem`, `/settings`: the same for each) | 3 files, 6,568,428 bytes, 1,606,386 pressed | 3 files, 4,674,370 bytes, 1,250,065 pressed |
| The same, Punjabi or Hindi reader | 3 files, 6,568,428 bytes, 1,606,386 pressed | 4 files, 6,148,544 bytes, 1,470,292 pressed |
| Node, processor time to compile and run the first script, median of 5, taken twice on a busy computer | 688 and 676 ms | 660 and 566 ms |

The shared file (`__common`, 12 KB) and the loader (4 KB) are in the sums and did not change. This is the change of the words and the icons alone, before the rarely used screens were taken out too.

Left in the first script on purpose: the days of the Calendar, the stations and the kirtan rows (`src/content.tsx`, 164 KB, 18 KB pressed): Home, the player and the phone's reminders read them at once. `src/search/logic.ts` (62 KB, 16 KB pressed) is also read by the search button and by Recently opened. Tables that hold their English too (`{ en, pa, hi }`: reminders, Seva, search, reader sections, about 8% of the script) come with their screen.
