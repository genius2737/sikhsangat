# What the website loads before it shows anything (critique H1, 24 December 2026)

Every opening waits for one script. What a plain `import` reaches from `app/` is in it; what is read with `import()` is a file of its own, loaded when it is asked for. The SikhNet Play links (3 MB) were already read that way.

| Loaded only when needed | Where | When |
|---|---|---|
| Starter lists that `/api/content` also sends (sakhis, Gurus, Learn words, harmonium lessons, Vyakhya and more) | `src/data/starter.ts` | no answer from the server and no saved copy, or an answer that lacks a list |
| Baby names | `src/names/hooks.ts` | Baby names, Saved with a shortlisted name, Search |
| Starter links of Kirtan, Katha, Videos, Speeches, Dhadi, Paath, History, Amritvela | `src/officiallinks/hooks.ts` | that list is opened, has no saved copy, and the server has not answered in 2 seconds |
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

## To measure after a build (not done: the packages are not installed where this was written)

1. `npx expo export -p web`: the size of each file in `dist/_expo/static/js/web`, plain and gzipped. There should be a main file, one for Learn, one for Harmonium and one for each list. If a shared `__common` file appears, see what is in it: it is loaded at the start.
2. Open `/`, `/learn`, `/harmonium`, `/names` and `/katha` with an empty cache on a slow connection: the time to the first drawing, and that each page opens.
3. With the offline switch (`feat_web_offline`) on: a part never opened online is not there offline. It says so and offers Try again.

Largest left in the first script: the Punjabi and Hindi words of every screen, about a quarter of it. They are read in for an English reader too (`src/chrome/strings.ts`, `src/listen/words.ts` and others).
