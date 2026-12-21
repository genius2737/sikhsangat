# KIRAT-REPORT

Branch `feature/kirat-section`. Last updated 22 Dec 2026. Feature page: `docs/KIRAT.md`.

## Done

- **Backend** (`backend/kirat.js`, wired in `backend/server.js`): post rules and length limits, plain-text storage and output,
  hidden until approved, 45-day job posts, reports, rate limiting on posting and reporting, pruning of rejected and long-ended
  posts, no private fields in public answers, nothing typed in the server log.
- **Switch** `feat_kirat`: in the dashboard's settings list, `MVP_ON` (on by default, as CLAUDE.md asks of a finished feature)
  and the app's `DEFAULT_CONFIG`. Off: the tile is gone and the server answers 404.
- **Dashboard** (`backend/admin.html`): a **Kirat** page (People group) with a waiting count: approve, reject (with a note),
  edit, delete, dismiss reports, views for Waiting, Reported, Public, Ended, Rejected, All, search and a kind filter; a
  Feature check row (`backend/adminpreview.js`) with the waiting and reported counts.
- **App**: `app/kirat/index.tsx` (tabs Jobs, Businesses and Services, Requests; search; kind, category and city filters; paging;
  empty, offline and error states), `app/kirat/[id].tsx` (detail, copy contact, Share, Report), `app/kirat/post.tsx` (the form with
  per-field messages and the required consent box), `src/kirat/logic.ts` (rules and words), the More tile, the layout entries.
- **Tests, in `cd backend && npm test`** (101 commands, all pass) and `npm run test:kirat`: `backend/kirat.test.js` (rules, public
  API, admin API, hidden-until-approved, expiry, reports, rate limits, escaping, no private fields, logs) and
  `src/kirat/logic.test.mjs` (the app agrees with the server, screens follow the rules). Typecheck passes.
- Existing tests were **extended, never loosened**: `src/more/sections.test.mjs` lists `/kirat` among the tiles.

## Decisions to know about

1. **Call, WhatsApp and email buttons copy the detail; they do not open the phone, WhatsApp or the email app.** The app's owner
   rule (29 and 30 Nov 2026; `scripts/links/no-direct-open.test.mjs`) forbids anything that opens another app, and the task
   forbids loosening a test. The buttons are real (they copy and say so) and the numbers are selectable text. For one-tap
   calling the owner must approve a documented exception in that test; nothing was done about it.
2. **Job posts end 45 days after approval**, not after submission, so a post that waits for approval is not already used up.
3. **The Family tree tile moved** from "Sikh history and life" to "Your things" (the section test allows eight tiles at most). It
   is kept on the phone only, so it fits there.
4. Reports never hide a post on their own (a stranger could take a post down); the admin sees reported posts first.
5. The More tile uses the existing `business` drawing (a new picture was not needed).

## Left to do

- **Phone**: nothing was run on a phone or in a browser by me for the Kirat screens except what `scripts/smoke-web.mjs` opened
  (see "Web checks" below). Please try on a phone: the form with the in-app keyboard (`TextBox`), the paging, the filter rows,
  the consent box, Share, the copy buttons, the screen at 1024 px and wider with the side menu, dark mode, large text.
- **Admin**: approve a first real post in the dashboard (Kirat page) and look at the edit dialog in a real browser.
- **Owner decision**: one-tap call, WhatsApp and email (see Decision 1), and whether to keep Kirat on by default.
- **Policy**: who reads posts, how fast, and what is refused. The form tells people that posts are read "usually within a few
  days"; make that true or change the words (`TEXT.formIntro`).
- `scripts/dead-controls-sweep.mjs` and the other browser journeys were not extended with the Kirat routes (not run here).

## Needs a native Punjabi or Hindi reader

Punjabi and Hindi appear only for the More tile (`src/chrome/strings.ts`, switch `feat_chrome_i18n`); they are drafts and should
be added to the native-reader pack (`docs/NATIVE-READER-PACK.html`):

| English | Punjabi draft | Hindi draft |
| --- | --- | --- |
| Kirat | ਕਿਰਤ | किरत |
| Jobs, Businesses, Services | ਨੌਕਰੀਆਂ, ਕਾਰੋਬਾਰ, ਸੇਵਾਵਾਂ | नौकरियाँ, कारोबार, सेवाएँ |

The Kirat screens themselves (tabs, form, messages, report reasons, categories) are English only. Translating them needs
a native reader to check the words; the app has no way yet to show an untranslated screen with a notice.

## Web checks (browser suites)

`node scripts/smoke-web.mjs` (builds the web app and opens every route, including `/kirat`, `/kirat/post` and `/kirat/smoke0000`):
**115 routes passed**. `smoke-web.mjs` needed a sample id for the new dynamic route `kirat/[id]` (added; no check loosened).
The other browser journeys (Playwright) were not run here. There is no `OVERNIGHT-REPORT.md` in this folder, so no other failing
check was known; the backend suite (101 commands) and the typecheck pass.
