# Design and QA review

Branch `feature/design-qa`, October 2026. The whole app was reviewed six times over, each time from one expert's point of view. Clear problems were fixed in small, safe changes. Anything that is a product or store choice is left for the owner, in the numbered list at the end.

The review covered the MVP screens (Home, Hukamnama, Nitnem, Simran, Sakhis), the screens that are on by default (Guru Granth Sahib, Gurus, Gurdwaras, Baby names), Settings and More, the shared UI kit (`src/ui.tsx`), the store and saved data, `app.json`, the backend (`backend/server.js`) and its admin sign-in. Features behind switches that are off (Learn Punjabi, Learn Harmonium, Family tree, Library, Listen, Calendar, Gurmukhi) got a lighter pass, mainly on input checks and saved data.

## 1. UX designer: a first-time beginner, including elders

**Checked**
- First open: Home greets the user, shows today's Hukamnama card with one clear **Read now** button, then Simran and **Start reading** (the first Nitnem bani). Nothing to sign up for, no setup screens. The next action is always obvious.
- Tabs: Home, Nitnem, Simran, More. Labels are words, not only icons.
- Loading: the reader shows a spinner; the Gurdwara finder says what it is doing ("Finding your location…", "Searching OpenStreetMap…").
- Errors and offline: the reader says "Could not load. Check your connection and try again." with **Retry**; the Hukamnama says when it is showing the last saved copy; Guru Granth Sahib search explains it needs the internet; Settings says whether the server can be reached. Bundled content (Sakhis, Gurus, names) works with no network at all.
- Empty states: Saved, bookmarked Angs and Gurdwara results each say what to do next.

**Fixed**
- **Text size could only be changed inside a bani.** An elder who finds the text too small had to open a bani first and find A−/A+. Settings → Reading now starts with **Gurbani text size**, a large sample word (ਵਾਹਿਗੁਰੂ), A− / A+ and Reset. It is the same setting the reader uses.
- **Gurdwara search by city did nothing when the box was empty.** It now says "Type the name of a city or town first, for example Southall or Amritsar."
- **Tapping Find nearby or Search again while a search was running started a second search.** The buttons are now disabled while busy, and a second tap is ignored.

## 2. Visual designer: calm, consistent, respectful

**Checked**
- One palette everywhere (cream, navy, marigold; tokens in `src/ui.tsx`), the admin accent is contrast-checked before use, dark mode has its own tuned palette.
- One set of components (Card, Button, Pill, ListItem, Tile) with the same radius, borders and spacing; Ionicons only, in the deep marigold icon colour.
- The look is quiet: no ads, no badges, no busy animation; the Simran breathing ring is optional and off with Reduce Motion.

**Fixed**
- The smallest text in the app (tab bar labels, overline headings such as TODAY'S HUKAMNAMA, the Simran week counts) went up from 11 to 12 points, so it is no longer the hardest thing on the screen to read.
- Buttons and pills now have a proper disabled look (faded) instead of looking tappable when they do nothing.

## 3. Accessibility expert

**Checked**
- Contrast (WCAG): body grey on cream 5.4:1, on white 6.2:1, on sand 5.2:1; dark mode grey 8.1:1; cream on navy 8.6:1; icons 3.3:1 or more. All pass.
- Tap targets: the kit enforces 44 px (`MIN_TOUCH`), buttons are 48 px, reader bar buttons 48 px.
- Text scales with the phone's font size setting. The only exceptions are the harmonium key labels, which must fit on the keys.
- Screen-reader labels on cards, tiles, pills, the Simran counter ("Count, 12 of 108"), the week bars (read as one sentence) and the time pickers (adjustable).

**Fixed**
- **Reader toggles relied on colour alone.** English, Roman and Larivaar now show a tick when on, as well as the filled colour.
- A− / A+ tell screen readers the current size ("Larger text, now 26"), and are disabled at the smallest and largest size instead of silently doing nothing.
- The reader's spinner is announced as "Loading", and its error message is a live region so it is read out when it appears.
- Family tree field errors are a live region too, so a screen-reader user hears why Save did not work.
- `Button` and `Pill` report `disabled` to screen readers.

## 4. QA tester: odd inputs and edge cases

**Checked**
- Simran: undo never goes below 0, custom goals limited to 1–100,000, the day changes at local midnight, saving happens straight away when the app goes to the background (so killing the app loses nothing).
- Reader: the position is saved when leaving the screen or the app, and restored by verse, so a text size change keeps the same verse in view.
- Learn Punjabi, Harmonium and Family tree progress is written on every change, so an app killed mid-lesson resumes where it was.
- Reminders, family tree files, Simran history and Gurdwara saved results were already cleaned on load.

**Fixed (with tests)**
- **Bad saved settings could break the app.** Settings were merged from storage without checking types: a damaged value such as `fontSize: "abc"` gave `NaN` text sizes, a string `dark` turned dark mode on, an hour of 24 reached the reminder code. Every setting is now type- and range-checked (`src/settings.ts`); bad values fall back to the default. Reading offsets keep only real numbers, and duplicate favourites are removed.
- **Bad saved reader state.** A damaged position or speed on disk (for example a speed of `"fast"`) made auto-scroll add text to a number. Positions, read days and the speed are now checked when loaded (`cleanSaved` in `src/reader/position.ts`).
- **A bad server response or damaged content cache could crash screens.** `{ sakhis: null }` from the server replaced the bundled list, and screens that read it (Sakhis counts `sakhis.length`) would then crash. Content is now merged by `src/contentMerge.ts`: collections must be lists of objects, config values must be text, an empty app name keeps "Sangat Saathi", unknown keys are ignored.
- **Family tree: wrong dates.** A death date before the birth date, or a birth or death date still to come, was accepted. Both are now refused with a plain message ("The date of death is before the date of birth. Please check both."). Dates known only to the year are compared only by year, so 1950 and 1950-06 are not called out of order.
- **Family tree: very long names** were cut silently when saved. The fields now stop at the length that is kept (80 for names and places, 60 for nicknames, 30 for phone numbers).
- Tests: `npm run test:settings` (17 new), 2 new reader tests in `npm run test:reader`, 8 new date checks in `npm run test:familytree`, 2 new backend checks in `npm test --prefix backend`.

## 5. Performance engineer: a cheap Android phone

**Checked**
- Start-up: the splash stays until fonts load, then everything is bundled JSON; network refreshes happen after the first screen is shown, with an 8 second timeout.
- Long lists: verse rows are memoised; Baby names and Gurdwara lists are short; the family tree draws only the visible slice.
- Images: 1.8 MB of assets in total, no large photos bundled; family tree photos are picked by the user and stay on the phone.

**Fixed**
- **Every Simran tap re-rendered every themed component on screen.** `useTheme()` read the whole app store, so any change (a Simran tap, a saved reading position, marking a bani read) re-rendered every card, button and every memoised verse row, which defeated the memo. Dark mode now has its own small context; themed components only re-render when dark mode or the accent changes.
- The content provider's value is memoised, so screens using `useContent()` no longer re-render when nothing changed.

**Not changed (see decision 7)**: a bani is rendered as one scroll view, not a virtualised list, because the resume-by-verse logic needs every verse's layout. This is fine for Nitnem banis on mid-range phones and should be checked on a real low-end phone.

## 6. Privacy and security reviewer

**Checked**
- Permissions are asked only when needed, with a plain reason first: location only after tapping Find nearby (and an explanation card before the system prompt), notifications only when a reminder is turned on, the microphone only for Harmonium's Listen to me, photos only when adding a photo to the family tree. Camera and microphone are off for the image picker.
- Personal data stays on the phone: Simran counts, reading progress, the family tree and photos, Gurdwara results (never the search origin). Gurdwara searches send a rounded (about 100 m) location to OpenStreetMap, and the app says so. No analytics, no accounts.
- No secrets in the code: the app only gets `EXPO_PUBLIC_API_URL`; `.env` and `backend/data/` are ignored by git.
- Backend: admin password compared in constant time, sign-in throttled (10 failures per 15 minutes), signed tokens that expire after 12 hours, Sign out everywhere, request size limits, a strict Content-Security-Policy and no framing on the dashboard, Docker refuses to start with the default password.

**Fixed**
- **The default password `change-me` worked from anywhere outside Docker.** If someone ran `node server.js` on a server without setting `ADMIN_PASSWORD`, anyone on the internet could sign in with `change-me`. Now, with the default password, sign-in is accepted only from the server itself (localhost); other addresses get a message asking for `ADMIN_PASSWORD`. Local development is unchanged. Tested.
- The login throttle's memory of failed addresses now forgets old ones, so it cannot grow without end.
- `docs/DEPLOY.md` explains the new default-password rule.

## Decisions only the owner can make

1. **Fine location on Android** (done, 27 December 2026: only the approximate location is asked). `app.json` asks for `ACCESS_FINE_LOCATION`, but the finder rounds the location to about 100 m anyway. *Suggested answer:* remove it and add it to `android.blockedPermissions`, keeping only `ACCESS_COARSE_LOCATION`. The store listing then says "approximate location", which is kinder to users and to Play review. Test Find nearby on a real phone afterwards.
2. **Microphone permission while Harmonium is off.** The expo-audio plugin puts the microphone permission into the build even though Learn Harmonium is switched off, and stores ask why. *Suggested answer:* for the first store release, block `RECORD_AUDIO` (Android) and drop the iOS microphone text; add them back in the release that turns on `feat_harmonium`. *Done 20 Dec 2026:* Harmonium, Sing along and the recording features are on, so the block is gone again (`expo-image-picker` no longer has `microphonePermission: false`; `backend/appconfig.test.js` keeps it that way).
3. **App and bundle id.** It is still `com.yourname.sangatsaathi`, and it cannot be changed after the first store upload. *Suggested answer:* choose the final id now (for example `org.<your-domain>.sangatsaathi`).
4. **Which features are on at launch.** `CLAUDE.md` says the MVP is Hukamnama, Nitnem, Simran and Sakhis, but Guru Granth Sahib, Gurus, Gurdwaras and Baby names are also on by default (app and backend agree). *Suggested answer:* keep all eight on (they are finished, tested and work offline or explain why not) and update `CLAUDE.md` to say so.
5. **Dark mode.** The app has its own Dark mode switch and ignores the phone's setting, although `app.json` says `automatic`. *Suggested answer:* offer "Same as phone / Light / Dark", defaulting to Same as phone for new users and keeping the current choice for existing ones.
6. **A first-run welcome.** There is none; Home is the first screen. *Suggested answer:* keep it that way. Home already shows one obvious next step (Read today's Hukamnama). At most, add one dismissible line for new users: "New here? Start with today's Hukamnama."
7. **Very long banis on low-end phones.** Each bani is drawn in one go. *Suggested answer:* before launch, open Jaap Sahib and Rehras Sahib on a low-cost Android phone (around 2 GB RAM). If opening takes more than about a second, schedule a change to a virtualised list (a larger change than this review should make).
8. **Admin API open to other websites (CORS `*`).** The admin endpoints answer any website, which is safe today because sign-in uses a token, not a cookie, but is wider than needed. *Suggested answer:* send CORS headers only on the public `/api/*` routes, since the dashboard is served from the same server.
9. **Data credits in the store listing.** OpenStreetMap is credited in the app. *Suggested answer:* also credit OpenStreetMap and BaniDB in the store description and the privacy policy (`docs/PRIVACY-TEMPLATE.md`), and say that Gurdwara searches send an approximate location to OpenStreetMap.

## How this was checked

`npm run typecheck`, `npm test --prefix backend` (server tests and every app test file) and each `npm run test:*` script, after merging the latest `develop`. Screens were reviewed by reading the code; nothing in this branch changes navigation or content, and every change is covered by the type check and tests above. A final check on a real phone is still worth doing for decisions 1, 2 and 7.
