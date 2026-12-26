# Dummy-button audit (job "dummy", 22 Dec 2026)

I audited every screen in `app/` and every component in `src/`, looking for buttons, links, switches, tabs, menu items and
cards that look finished but are not. That means: an empty handler, a TODO, a `console.log`, a coming-soon alert, a
route with no screen, mock data shown as real, and `feat_*` switches that are on but lead to an unfinished screen.

Out of scope: the harmonium files (`app/harmonium/*`, `src/harmonium/*`, anything with `harm` in the path). Other jobs
own them. The guard script below skips them too, so it does not block that work. A later pass can add them by
removing `OWNED_ELSEWHERE` from the script.

## How it was checked

Each check ran over the real code. Counts are from the final run.

| Check | How | Result |
|---|---|---|
| Controls with no action | Every opening tag of `Pressable`, `Touchable*`, `ArchTile`, `Button`, `Pill` was read whole (multi-line tags, braces balanced) and checked for `onPress`, `onLongPress` or `href` | 729 controls, none without an action |
| Empty handlers | `onPress` / `onChange` / `onValueChange` / ... given `() => {}`, `null`, `undefined` or `noop`; also `const x = () => {}` handlers | None in screens. The empty functions that do exist are platform stubs: `primeBoost` (native; boosting is web only), `primeMic` (native), `useFollowPhone` (web), and cleanup placeholders that get reassigned (`let cancel = () => {}`) |
| Dead routes | Every quoted `/path` in `app/` and `src/` (about 450) was compared with the screen files. `router.push/replace/navigate`, `href` and `pathname` are checked by the script | All resolve. `/player` and `/browse/artist-directory` are path checks on SoundCloud and SikhNet addresses, not routes. `/api/...`, `/signin` and the like are server paths |
| Layout screens with no file | Every `<Stack.Screen name>` and `<Tabs.Screen name>` in both layouts | All 77 have a file |
| Placeholders | `TODO`, `FIXME`, `XXX`, "coming soon", "not implemented", lorem ipsum, `console.log/info/debug` (comments stripped) | None. "Please check back soon" appears only in true empty states (nothing published yet), which is correct |
| Coming-soon alerts | `Alert.alert` with coming-soon wording | None |
| Mock data | `mock*`, `fake*`, `dummy*`, `sample*` identifiers, John/Jane Doe, example.com, hard-coded content arrays in screens, invented counts (listeners, ratings) | None. The const arrays in screens are UI choices (filters, zoom steps, weekdays), not content |
| Switch wiring | Every switch the app reads (`on('x')`, `'feat_x'`, and `*FLAG` constants such as `FLAG.about`, `LIST_SEARCH_FLAG`) was compared with the backend fields (`server.js` and `review.js`) and `DEFAULT_CONFIG` | 119 switches read, all defined in both. Note that `useContent().on()` treats an unknown switch as on, so a misspelled switch would be silently always on. The script now guards against this |
| On-by-default switches | All 64 in `MVP_ON` have a dashboard field. Each More, Home, Settings and Explore entry is gated by its own switch (and by `API_URL` where it needs the server). Each screen opened while its switch is off shows a plain "turned off" note, not a broken screen | No switch is on that leads to an unfinished screen. The three that are on in the backend but off in `DEFAULT_CONFIG` (`feat_kirtan_raag_list`, `feat_kirtan_local`, `feat_saved_pages`) are server-side only and never read by the app |
| Settings toggles | Every `setSetting('key')` (24 keys) was checked for at least one reader | All are read (for example, `simranBreath` drives the breathing ring and `smallPlayer` drives the reader audio bar) |
| Web-silent dialogs | `Alert.alert` draws nothing on React Native web, so a message there is lost on the website | One bug, fixed (below). `src/Reader.tsx` is safe: it returns early on the web and uses `confirmAction`. `src/ask.ts` is the helper itself |

## Items found and what I did

| # | Where | What was wrong | What I did |
|---|---|---|---|
| 1 | `app/daily-quote.tsx` (Pangti of the day, on by default), Save picture / Save and share | When making the picture failed, the message went through `Alert.alert`. That shows nothing on the website, so pressing the button silently did nothing | It now uses `tell` from `src/ask.ts`, which falls back to the browser's own alert on the web. Removed the unused `Alert` import |
| 2 | `scripts/dummy-audit.test.mjs` (draft) | It flagged the word `todo` in `app/learn/record.tsx` (the "Not recorded yet" filter's key), which is real code, not a placeholder. It also only knew switches written as `'feat_x'`, missing `on('x')` and `*FLAG` constants. And it was not run by any npm script | Fixed (see below) |

Nothing else was found. Earlier jobs had already made sure of the following:
- No screen has a disabled stand-in button.
- Every outside link goes through `openLink` (`scripts/links/no-direct-open.test.mjs`).
- Share falls back to copying on the web (`src/share.ts`).
- Empty lists say so plainly.
- Ways in that are not set up are hidden, not greyed out (`app/welcome.tsx`).

Seen but not changed, because it is not a dummy control and is outside this task: `app/onboarding.tsx` has one
hard-coded Gurbani line (`SAMPLE`), shown only so the text size can be judged. Its comment says it is as BaniDB gives
it, but I did not check it against the live API here. It should be checked, or fetched from BaniDB like other Gurbani.

## The guard: `scripts/dummy-audit.test.mjs`

This is plain Node with no packages. It runs at the end of `cd backend && npm test` (and so also from the root
`npm test`), or on its own with `node scripts/dummy-audit.test.mjs`. It fails on any of these:

1. **dead route**: a `router.push` / `replace` / `navigate`, `href` or `pathname` to a screen that has no file.
2. **empty handler**: an `on*` prop given an empty function, `null`, `undefined` or `noop`.
3. **placeholder**: `TODO` / `FIXME` / `XXX` (capitals), "coming soon", "not implemented", lorem ipsum, or
   `console.log/info/debug` in code (comments are ignored).
4. **alert stand-in**: an `Alert.alert` with coming-soon or not-available-yet wording.
5. **mock data**: `mockData`, `fakeUsers`, `dummyList`, `sampleItems`, "John Doe" and the like.
6. **switch lead**: a switch the app reads that no backend field defines, or that `DEFAULT_CONFIG` leaves out (it would
   be always on). Also an `MVP_ON` entry with no dashboard field.
7. **no action**: a `Pressable` / `Touchable*` / `ArchTile` / `Button` / `Pill` with no `onPress`, `onLongPress` or `href`.
8. **web-silent**: `Alert.alert` outside the listed, web-safe exceptions. Use `tell` / `confirmAction` from `src/ask.ts`.
9. **dead screen**: a layout `<Stack.Screen name>` / `<Tabs.Screen name>` with no file behind it.

Each allowed exception is listed in the script with its reason. An exception that is no longer needed also fails, so
the list cannot go stale.

I checked that every rule fires. A throwaway screen with one example of each kind gave 11 failures:
- a mock array
- a `console.log`
- an empty `onPress`
- a `TODO` in the text
- a dead route
- a coming-soon `Alert.alert`, which hit three rules (placeholder, alert stand-in, web-silent)
- a `Pressable` with no action
- an undefined switch, which hit two rules (no backend field, missing from `DEFAULT_CONFIG`)

A throwaway layout naming a missing screen gave the dead-screen failure. Both probes were deleted afterwards, and
the clean tree passes.

## Swept again (26 Dec 2026, 390 px)

`scripts/dead-controls-sweep.mjs` (now with the Professionals, Kirat, Sidh Gosht and harmonium game screens it left out) pressed
1,202 controls on 146 screens, BaniDB answered by the stored samples. No page threw. One control did nothing: Settings,
Display, **Reset to default** while nothing was changed; it is greyed then. The rest it lists are right: a verse is copied by
a long press, Previous on the first line starts it again, the time boxes take typing, and the harmonium in an upright
window is under its own "turn sideways" cover.
