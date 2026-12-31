# What the website loads before it shows anything (critique H1, 24 December 2026)

Every opening waits for one script. What a plain `import` reaches from `app/` is in it; what is read with `import()` is a file of its own, loaded when it is asked for. The SikhNet Play links (3 MB) were already read that way.

| Loaded only when needed | Where | When |
|---|---|---|
| Starter lists that `/api/content` also sends (sakhis, Gurus, Learn words, harmonium lessons, Vyakhya and more) | `src/data/starter.ts` | no answer from the server and no saved copy, or an answer that lacks a list |
| Baby names | `src/names/hooks.ts` | Baby names, Saved with a shortlisted name, Search |
| Starter links of Kirtan, Katha, Videos, Speeches, Dhadi, Paath, History, Amritvela | `src/officiallinks/hooks.ts` | that list is opened, has no saved copy, and the server has not answered in 2 seconds |
| The Punjabi and Hindi words of the screens (every table whose key is the English sentence) | `src/words/all.ts`, through `src/words/words.ts` | the app language is Punjabi or Hindi, or is changed to one; a page's own Punjabi or Hindi chip (Daily Hukamnama); a reminder written in one |
| Learn Gurmukhi, Learn Harmonium | `src/page/LazyPage.tsx`, `src/learn/allPages.ts`, `src/harmonium/allPages.ts` | one of their pages is opened |
| Every other screen that is not opened every day, in 18 parts | `routes/`, `src/page/areas/` | one screen of the part is opened |
| The kirtan lines under the player with their practice tools | `src/listen/NowPlaying.tsx` | a Library recording plays, and its words are shown |
| The harmonium keys on that card | `src/library/KirtanHarmonium.tsx` | Play harmonium along is turned on |
| The Kirtan library on the Listen tab | `app/(tabs)/listen.tsx` | that half of Listen is opened |
| The Voice Tutor's scripts | `src/voice/useScripts.ts` | a lesson is open and the tutor is on |
| The words of the welcome tour | `src/onboarding/loadTexts.ts` | the tour, Welcome, or the note before a phone prompt |

- A new page of Learn or Harmonium: write it in `src/<part>/pages/`, name it in `allPages.ts`, and give it a route file like the others in `app/<part>/`.
- `npm run test:lazy` fails when a plain import puts one of these back.

## Where a screen lives (24 December 2026)

- The screens are in `app/`, as before. The addresses are the thin files in `routes/`, which is expo-router's folder now (`"root": "routes"` in `app.json`). Each file of `app/` has one of the same name there; the test checks it.
- An everyday screen (Home, the tabs, the bani reader, today's Hukamnama, the player) is passed on plainly: `export { default } from '../app/hukamnama';`. It is in the first script.
- Any other screen names its part: `export default lazyPage(() => reading((m) => m.gurus));`. The parts are the files in `src/page/areas/`, and `src/page/areas.web.ts` reads them with `import()`. The phone apps use `src/page/areas.ts`, which hands a part over at once, so nothing on a phone waits or needs the network.
- A new screen: write it in `app/`, name it in the part it belongs to, and give it a file in `routes/`. A page that `app/_layout.tsx` gives no name takes one as the second argument of `lazyPage`: it stands in the top bar while the page loads.
- What two parts share is not loaded with them: the build puts it into `__common`, which everybody loads at the start. So a part holds the screens that share code, and the test lists the shared files over 14 KB.
- `import Ionicons from '@expo/vector-icons/Ionicons'`, never `{ Ionicons } from '@expo/vector-icons'`: that form brings the maps of 18 other icon sets (about 420 KB) into the first script.
- `asyncRoutes` of expo-router (a file for every route) is not switched on. As far as we know it does not read `unstable_settings`, and `app/_layout.tsx` needs it: a page opened by a shared link has Home under it, for Back. Try it only with a build at hand and `scripts/links/deep-link-back.test.mjs` in mind.

## To measure after a build
## Measured on 24 December 2026
## The first wait: what a page shows before the server has answered (24 December 2026)

Which parts of the app are switched on comes from the server. A phone that has been here before has a saved copy and draws at once. On a first opening there is none, only the starter settings the app carries (`DEFAULT_CONFIG` in `src/content.tsx`), and those have many pages off. A page other than Home therefore stayed behind the splash for up to 8 seconds, so as not to say "not switched on" and then change its mind.

Now the splash goes after 1 second at most without an answer (2 on Home and on the pages made of rows that come and go with the switches, and on a phone set to Punjabi or Hindi, whose words can change with the answer). Fonts may keep it up to 2 seconds in all, as before. Then:

| The page | What it shows | Examples |
|---|---|---|
| has no switch, or the starter settings have it on | itself, at once; parts that need the answer fill in when it comes | Nitnem, a bani, Kirtan library, Kirat, Privacy |
| the starter settings have it off | its name and Back in the top bar and "Loading", until the answer. Never "not switched on" first | Calendar, News, Learn Harmonium, Kirtan Pothi, Search |
| draws a starter list (Sakhis, the Gurus), or one row of it | "Loading" until the list is read in; a story the list lacks waits for the answer | `/sakhis`, `/sakhi/s11` |

- No answer (refused, or none in 8 seconds): a page that needs one says that it could not be loaded, with Try again and Go to Home. It opens by itself when a later try is answered. It does not say "not switched on", because the app does not know that. Learn shows its letters, which the starter settings have on.
- A page once drawn is not taken away and drawn again, so what was typed or opened on it stays.
- One case is left as it was on Home: a page the starter settings have ON and the owner has switched OFF shows its content for a moment on a first opening, when the answer takes longer than the wait. It then says "not switched on".
- The rules are in `src/page/waitRules.ts` (one line for each page), the drawing in `src/page/FirstWait.tsx`, the seconds in `src/offline/lazy.ts`. **A new page behind a switch that is off by default needs a line in `waitRules.ts`**; `npm run test:lazy` fails until it has one.
- The phone app follows the same rules. It cannot know the address that early, so it always waits 2 seconds, and then a page opened from a link waits inside the app too. Not tried on a phone.

### Measured before and after

Seconds from asking the server to the first sight of the page, on a FIRST opening. "Before" is the build of `b913ee5e`, "after" the build with this change. Test server: Calendar and Learn switched on (the starter settings have them off), the Gurus switched off (the starter settings have them on).

| Page | Server answers | Before | After |
|---|---|---|---|
| `/` | at once | 0 | 0 |
| | after 3 s, after 20 s, never | 2 | 2 |
| `/nitnem`, `/bani/2`, `/kirtan-library`, `/sakhis` | at once | 0 | 0 |
| | after 3 s | 3 | **1** |
| | after 20 s, never | 8 | **1** |
| `/privacy` | at once | 0 | 0 |
| | after 3 s | 3 | **2** |
| | after 20 s, never | 8 | **2** |
| `/learn` (off in the app, on at the server) | at once | 0 | 0 |
| | after 3 s | 3, splash until then | the page's name at **1**, the lessons at 3 |
| | after 20 s, never | 8, splash until then | the page's name at **1**, the letters at 8 |
| `/calendar` (off in the app, on at the server) | at once | 0 | 0 |
| | after 3 s | 3, splash until then | the page's name at **1**, the calendar at 3 |
| | after 20 s, never | 8, then "not switched on" (untrue) | the page's name at **1**, at 8 "could not be loaded" with Try again |
| `/gurus` (on in the app, off at the server) | at once | "not switched on" at 0 | the same |
| | after 3 s | "not switched on" at 3 | the Gurus at 1, "not switched on" at 3 |
| | after 20 s, never | the Gurus at 8 | the Gurus at **1** |

With a server that refuses at once every page draws at 0, as before; Calendar then says "could not be loaded" and not "not switched on". On a REPEAT visit (a saved copy of the settings) every page draws at 0 in all five cases, before and after. "After 20 s" is the same as "never", because an ask is given up after 8 seconds.

**How:** the real web build in jsdom (a page without a screen, in Node) with a clock of its own that moves on only when the page has nothing left to do. So this is the waiting alone: work, drawing and loading count as 0, and every run gives the same number (`/` run 5 times on a first opening, each other case twice, all equal; median and worst are therefore the same). It is not the time of a phone or a browser, which adds the download and the start of the script, and the fonts (the splash waits up to 2 seconds for them, at the same time). With the ordinary clock, on a computer at ten times its load, `/nitnem` with no answer took 8.8 and 9.9 seconds before, 2.4 and 3.0 after (two runs each): too noisy for a table. The scripts need jsdom, which the project does not have, so they are not in the repo.

## To measure after a build (not done: the packages are not installed where this was written)

The real web build of b913ee5e (before) and of the build with the parts (after, still with the word tables in it), run in jsdom on one computer: no real browser, no phone. "First script" is every script the page names: the runtime, `__common` and the main file.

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

Left in the first script on purpose: the days of the Calendar, the stations and the kirtan rows (`src/content.tsx`, 164 KB, 18 KB pressed): Home, the player and the phone's reminders read them at once. `src/search/logic.ts` (62 KB, 16 KB pressed) is also read by the search button and by Recently opened. Tables that hold their English too (`{ en, pa, hi }`: reminders, Seva, search, reader sections) are read in with the code that uses them.
| | Before | After |
|---|---|---|
| First script, plain | 6,568,428 bytes | 4,532,481 bytes (31% less) |
| First script, gzipped | 1,606,386 bytes | 1,059,677 bytes (34% less) |
| Scripts before the first drawing at `/` and `/nitnem`, gzipped | 1,606,386 | 1,059,677 |
| at `/learn` | 1,657,436 | 1,110,720 |
| at `/familytree` | 1,606,386 | 1,096,510 |
| at `/calendar` | 1,606,386 | 1,068,052 |
| Node reads the first script (compile, middle of 5) | 197 ms | 133 ms |
| Node runs it (middle of 5) | 546 ms | 535 ms |
| Both | 729 ms | 680 ms |

The largest gains: 18 icon sets nobody uses (about 420 KB), Learn Harmonium's rules behind the player (134 KB), the Voice Tutor's scripts (113 KB), Family tree (149 KB), Positive affirmations (117 KB, and 76 KB of its words), Kirat (80 KB), the account pages (120 KB).

In `__common`, loaded at the start because two parts share it (227 KB plain, 71 KB gzipped): mostly the lesson rules of Learn (`src/learn/logic.ts`, `src/data/course.ts`, `src/data/gurmukhi.ts`), `src/kirtanlibrary/logic.ts` and the Voice Tutor's bar.

Not measured: the time on a real phone and a slow line. With the offline switch (`feat_web_offline`) on, a part never opened online is not there offline: it says so and offers Try again. Before, one opening kept every screen but Learn and Harmonium.

Largest left in the first script in that build: the Punjabi and Hindi words of every screen, about a third of it. They are read in for an English reader too (`src/chrome/strings.ts`, `src/listen/words.ts` and others).

## The first opening on slow mobile data (31 December 2026)

Measured with a phone's speed (4x slower processor) on slow 4G (1,600 kbit/s, 150 ms), nothing kept from before. Seconds until the app shows: English 10.4 to 7.4, Punjabi 14.8 to 9.4, Hindi 14.8 to 9.5. On slow 3G, English 29.2 to 24.9. Nothing was taken out.

- **Letters.** `public/assets/web-fonts/*.woff2` are the same letters as the app's ttf files, packed smaller. `public/index.html` names them, so expo-font finds them there, and a browser takes only the ones a page uses. The ttf files stay as the second choice. After changing a font: `pip install fonttools brotli`, then `python3 scripts/fonts/web-fonts.py`. `scripts/test-design-rules.mjs` checks that they match.
- **The short starting answer.** `GET /api/content/start` (2 to 3 KB) has the settings, the words and the short lists that the first page needs. `public/index.html` asks for it at once, only when nothing is kept on the device. The whole `/api/content` is asked for after the first page is drawn (`src/offline/firstPage.ts`), or at once if the short answer does not come. A new list needed on the first page goes in `START_LISTS` in `backend/server.js`.
- **Reminders.** A browser has no phone reminders, so the website takes `src/phoneNotifications.web.ts` in place of the expo-notifications package. The phone app is unchanged. Import from `@/phoneNotifications`, never from the package.
- **Sankat Mochan.** The first script needs only the counts (`src/rakhya/practice.ts`). The list of shabads is in the `pothi` part, and so is the Saved page, which shows them. If a page of another part imports `src/rakhya/storage.ts`, everybody loads the list again; `src/offline/lazy.test.mjs` watches the first script.
