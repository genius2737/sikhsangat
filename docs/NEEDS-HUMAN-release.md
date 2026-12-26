# Needs a person: release readiness (worker "release", 23 December 2026)

Everything here was left for a person on purpose: it needs a real phone, a native reader, or the owner's decision. None
of it was guessed. The documents are in docs/release (start with RELEASE-CHECKLIST.md).

## Native Punjabi and Hindi readers

- **Punjabi (pa) and Hindi (hi) Play listings: drafts since 27 December 2026** (docs/release/PLAY-LISTING.md), not read by anybody yet. A store listing is public text, and the owner's rules
  ask for no guessed translations. A native reader writes or checks the Punjabi and Hindi versions of the app name line,
  the short description (80 characters) and the full description in docs/release/PLAY-LISTING.md, keeping to what the
  English says. Do not use machine translation for these. Count characters with `[...text].length` in Node, because
  Gurmukhi and Devanagari vowel signs are separate characters.
- Whether the app name stays in Roman letters in those listings, or is written in Gurmukhi / Devanagari as well, is the
  reader's and owner's call.
- The app's own Punjabi and Hindi labels (`feat_chrome_i18n`, on) are already marked in the code as needing a native
  reader. Screenshots for a Punjabi or Hindi listing should wait until they are read.

## Owner decisions

1. **App id.** Confirm `com.sangatsaathi.app`, or give a domain-based id, before the first upload. It can never change
   afterwards. (Checklist section 1. Not changed in app.json.)
2. **Icon.** Keep the current marigold ring, or use the new mark in docs/release/art. (Checklist section 2.)
3. **Remote switches and the store forms.** Declare in Play's Data safety form only what is on now (Part A of
   DATA-SAFETY.md), or also every off-by-default feature you may switch on during this release (Part B). Switching a
   feature on without updating the form first breaks Play's User Data policy.
4. **`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`** is added to every Android build by plugins/withBgVoice.js, though only
   the background voice (off) uses it. Play restricts this permission. Decide: have a developer remove it for this
   release, or keep it and justify it in Play Console. (Checklist section 5.)
5. **The Khanda on the Home hero** (src/home/PolishHero.tsx, on by default) against the project rule "never a sacred
   symbol as decoration". Decide before screenshots are taken. (Checklist section 6.)
6. **Ask Sangat Saathi's provider.** If Ask is switched on, decide whether Anthropic is declared as "shared" or as a
   service provider in the Data safety form, and link Anthropic's terms in the privacy policy.
7. **Privacy policy: read and approve the draft, and give its missing details.** They are one list, `OWNER_DETAILS` in
   src/privacy/policy.ts: date of publishing, publisher name, contact email, postal address if needed, website address,
   answer time in days, and whether the hosting company keeps access logs (the app's server keeps none). Until one is
   given, the page leaves out the sentence that needs it, so today the page has no contact address.
8. **In-app privacy policy link.** Done 24 December 2026: the page is `/privacy`, linked from Settings, Save my progress
   online and Credits. The website's `/privacy` address is the one to give the stores, once the owner has approved it.
9. **Kirat in the store forms.** Kirat is on by default and collects names, phone numbers, emails and photos. It was
   missing from DATA-SAFETY.md Part A; the rows are there now, for the owner to confirm.

## Test run on this Windows worktree (23 Dec 2026)

`npm run typecheck` passed. `cd backend && npm test` ran everything and reported three failing files, all in code this
work did not touch (this branch changes only docs), and all caused by the Windows checkout rather than the code:

- `src/debug.test.mjs` and `src/gurus/logic.test.mjs`: git's `core.autocrlf=true` gives the files CRLF line ends here.
  The tests' patterns expect `\n` (and the comment stripper's `.*$` stops at `\r`). Checked with Node: the same patterns
  match once `\r\n` becomes `\n`.
- `src/affirmations/edit.test.mjs` builds a path with `new URL(import.meta.url).pathname`, which on Windows gives
  `\L:\Gurbani%20App%20Data\...` (leading slash and `%20` for the space), so it cannot find `app/affirmations/list.tsx`.
  `fileURLToPath` would fix it; that test belongs to another feature and was not changed here.

A developer should confirm these pass on a Linux or LF checkout (CI) before release, and decide whether to add a
`.gitattributes` with `eol=lf` so Windows checkouts behave the same.

## Real phone checks (Android, production build from Play's internal track)

- The new icon, if chosen: home screen, drawer, round-mask launcher, dark mode, themed icons (Android 13+).
- The splash: the mark is centred, sharp, and the paper colour matches the first screen with no flash.
- **Gurbani alarm on Android 14 or newer.** `SCHEDULE_EXACT_ALARM` is not granted to new installs there. Set the alarm
  two minutes ahead, lock the phone and wait: does it ring on time? Settings > Gurbani alarm now warns
  "This alarm may ring late" when the phone does not allow exact alarms, with the steps to allow it (`src/alarm/exact.ts`,
  `exactAlarmsAllowed` in modules/sangat-bgvoice, not compiled yet). Check that the warning shows, and goes after allowing it.
- The foreground-service notification shows while radio or kirtan plays with the screen off, and Stop works. Record a
  short screen video of this: Play may ask for it in the foreground service declaration.
- The Gurdwara finder shows the location notice before the system prompt, and works after "Only this time".
- Check the merged Android manifest for photo or storage permissions from expo-image-picker (checklist section 5).
- Every sentence of the English full description in PLAY-LISTING.md matches what the build shows (each feature named
  there is on by default in the code, but its data, such as the tune guide files or the kirtan library, must be on the
  live server).
