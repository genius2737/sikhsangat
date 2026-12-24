# What the website loads before it shows anything (critique H1, 24 December 2026)

Every opening waits for one script. What a plain `import` reaches from `app/` is in it; what is read with `import()` is a file of its own, loaded when it is asked for. The SikhNet Play links (3 MB) were already read that way.

| Loaded only when needed | Where | When |
|---|---|---|
| Starter lists that `/api/content` also sends (sakhis, Gurus, Learn words, harmonium lessons, Vyakhya and more) | `src/data/starter.ts` | no answer from the server and no saved copy, or an answer that lacks a list |
| Baby names | `src/names/hooks.ts` | Baby names, Saved with a shortlisted name, Search |
| Starter links of Kirtan, Katha, Videos, Speeches, Dhadi, Paath, History, Amritvela | `src/officiallinks/hooks.ts` | that list is opened, has no saved copy, and the server has not answered in 2 seconds |
| Learn Gurmukhi, Learn Harmonium | `src/page/LazyPage.tsx`, `src/learn/allPages.ts`, `src/harmonium/allPages.ts` | one of their pages is opened |

- A new page of Learn or Harmonium: write it in `src/<part>/pages/`, name it in `allPages.ts`, and give it a route file like the others in `app/<part>/`.
- `npm run test:lazy` fails when a plain import puts one of these back.
- `asyncRoutes` of expo-router (a file for every route) is not switched on. As far as we know it does not read `unstable_settings`, and `app/_layout.tsx` needs it: a page opened by a shared link has Home under it, for Back. Try it only with a build at hand and `scripts/links/deep-link-back.test.mjs` in mind.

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

1. `npx expo export -p web`: the size of each file in `dist/_expo/static/js/web`, plain and gzipped. There should be a main file, one for Learn, one for Harmonium and one for each list. If a shared `__common` file appears, see what is in it: it is loaded at the start.
2. Open `/`, `/learn`, `/harmonium`, `/names` and `/katha` with an empty cache on a slow connection: the time to the first drawing, and that each page opens.
3. With the offline switch (`feat_web_offline`) on: a part never opened online is not there offline. It says so and offers Try again.

Largest left in the first script: the Punjabi and Hindi words of every screen, about a quarter of it. They are read in for an English reader too (`src/chrome/strings.ts`, `src/listen/words.ts` and others).
