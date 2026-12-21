# WORKER-REPORT: Kirat extra tabs

Branch `feature/anhad-kiratextra`. Feature page: `docs/KIRAT.md` (section "Extra tabs"). Kirat itself was already in this
branch (`KIRAT-REPORT.md`), so this part extends it. Same switch `feat_kirat`; nothing new to flip on.

## Done

- **Backend** (`backend/kirat.js`): kinds `seva-offer`, `seva-request`, `satsang`, `ardas-request`; tabs Seva, Satsang, Ardas;
  seva categories; per-kind validation, plain-text cleaning, duplicate check, public shape (an ardas request shows a first name
  or none, never a contact or place), approval-only visibility, 45-day end for seva and ardas, satsang ends after its date,
  satsang list soonest first, approve refused for a satsang whose date has gone, admin edit drops fields a kind does not have.
  Reports, rate limits, pruning and the 404 while off are the existing ones (shared).
- **Dashboard** (`backend/admin.html`): the Kirat page shows the new kinds (date and venue for a satsang, "shown as" for an
  ardas request, no contact line for it); the edit dialog shows only the fields of the chosen kind; rules text and the switch
  description updated. `backend/server.js`: only the switch's label text.
- **App**: `src/kirat/logic.ts` (kinds, tabs, seva categories, per-kind draft check and payload, date helpers, whoText/whenText),
  `app/kirat/index.tsx` (six tabs, category row per tab, notes), `app/kirat/[id].tsx` (no contact block for ardas), `app/kirat/post.tsx`
  (fields per kind: first name and anonymous box; venue, date, time; seva category).
- **Tests**: new `backend/kirat-extra.test.js` (in `npm test` and `npm run test:kirat`); `src/kirat/logic.test.mjs` extended
  (app and server refuse the same drafts, same fields; no donation, payment, booking or family directory words).
- Existing assertions were **updated, not loosened**, only where the lists grew: tabs 3 to 6 and types 5 to 9 in `backend/kirat.test.js`
  and `src/kirat/logic.test.mjs`. Every other existing assertion is unchanged and passes (public keys for the old kinds are identical).
  I also lengthened the test servers' start-up wait in `backend/kirat.test.js` (5 s to 60 s) because the server took about 23 s to start on this machine.

## Left to do

- **Phone/browser**: not run. Please try the three new forms with the in-app keyboard (`TextBox`), the six scrolling tabs, the
  date and time boxes (typed as 2027-01-15 and 18:30; there is no date picker package installed, so a picker would need a new
  package), dark mode, large text, and the dashboard edit dialog switching between kinds.
- **Policy**: who reads ardas requests and how fast; the form's "usually within a few days" (`TEXT.formIntro`) must be true.
  Satsang end time uses UTC date plus 36 hours (shown the whole day anywhere); owner may prefer another rule.
- `scripts/smoke-web.mjs` and the Playwright journeys were not run here.

## Needs a native Punjabi or Hindi reader

The new tabs and forms are English only, like the rest of the Kirat screens (the app has no way yet to show an untranslated
screen with a notice, and strings for Kirat live in `src/kirat/logic.ts`, not the i18n files). Words that need translating and
checking by a native reader: Seva, Satsang, Ardas, Ardas request, Seva offered, Seva needed, the seva categories, "Post without my
name (anonymous)", "Your first name", the notes `sevaNote`, `satsangNote`, `ardasNote`, and the form hints in `TEXT`. No Punjabi or
Hindi draft was typed, to avoid unverified religious wording.

## Checks run

- `node backend/kirat.test.js`, `node backend/kirat-extra.test.js`, `node src/kirat/logic.test.mjs`: pass.
- `npm run typecheck`: passes (it takes about 15 minutes on this machine).
- `cd backend && npm test` did NOT run to the end here: a test before the Kirat ones (the search test, port 4733) and
  `structure.test.js` fail with `ECONNREFUSED` because their servers need about 23 s to start on this machine and those tests wait
  only 5 s. I did not touch them (not my part). `adminprobe.test.js` passes. Please run the full suite on a faster machine.
