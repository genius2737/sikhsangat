# Kirat quality check (22 Dec 2026)

A review of the whole Kirat flow (jobs, businesses, services, requests, and the Seva, Satsang and Ardas tabs on the same
switch). Code read: `backend/kirat.js`, `backend/server.js` (wiring, body reader, import and export), `backend/admin.html`
(Kirat page), `src/kirat/logic.ts`, `app/kirat/*`. The Kirat code came from `feature/anhad-kiratextra` (554b30c) and was
brought onto this branch file by file (commit 920cb2a, identical tree), because this worker may not merge or cherry-pick.

Tests: `backend/kirat-qa.test.js` (new, 45 checks), new groups at the end of `src/kirat/logic.test.mjs`, and updated
expectations in `backend/kirat.test.js` and `backend/kirat-extra.test.js` where the behaviour was tightened on purpose (list
items no longer hold contacts; a stored post holds the hash of its owner key). No check was loosened or removed.

## Findings and fixes

| # | Area | What was wrong | Fix | Test |
| --- | --- | --- | --- | --- |
| 1 | Owner edit and delete | There was none. An author could not correct or take down their own post. Businesses, services and requests never end, so a phone number stayed public until the admin noticed. | A new post answers with a 48-character `ownerKey`; the app keeps it on the phone (`src/kirat/mine.ts`); the server stores only its SHA-256 (compared in constant time). `POST /api/kirat/mine`, `PUT /api/kirat/posts/:id`, `POST /api/kirat/posts/:id/delete`. A change is checked like a new post and **waits for approval again**; status, times and the owner hash cannot be sent in. A wrong key answers exactly like a missing post. 30 owner actions an hour per address. App: **My posts** screen (from Kirat and from the thank-you screen) with state, Open, Change and Delete (asks first, in the screen). | `kirat-qa.test.js` (owner flow), `logic.test.mjs` (keys kept, reply parsing, edit draft round trip, screens) |
| 2 | Phone numbers shown and protected | `GET /api/kirat/posts` returned phone, WhatsApp and email for every item, 50 a page: anyone could download every number on the board in a few requests. The list cards never even showed them. | List items carry no phone, WhatsApp or email (`listItem`). They come only with one post (`GET /api/kirat/posts/:id`), limited to 120 an hour per address; the post screen explains the limit. Search never looked inside numbers (now tested). | `kirat-qa.test.js` (every tab, search, the limit), `kirat.test.js`, `kirat-extra.test.js`, `logic.test.mjs` |
| 3 | Expiry | Ended and rejected posts were deleted only when the server started or something was saved, so a quiet server kept contact details of long-ended posts in `kirat.json`. | `pruneNow` runs at most once an hour on any Kirat request. `routes()` takes a `clock` for testing. | `kirat-qa.test.js` (a moved clock, no restart) |
| 4 | The form's promise | The form told every non-satsang author "This post is shown for 45 days". Businesses, services and requests do not end. | `endsNoteFor(type)` follows the server's expiry rule: 45 days for jobs, seva and ardas; the date for a satsang; "stays until you delete it in My posts" for the rest. | `logic.test.mjs` (checked against `expiryFor` for every kind) |
| 5 | Empty and error states | A failed **Show more** said nothing. A failed first page (for example after changing a filter) kept showing the previous filter's posts under the error. | A failed first page clears the list; a failed next page shows a message and the button says Try again. | `logic.test.mjs` (screen source) |
| 6 | Admin | `GET /api/admin/kirat` would have sent each post's owner hash to the dashboard. | `adminItem` leaves it out. Dashboard rules text says authors can change or delete their own posts. | `kirat-qa.test.js` |

## Checked and found sound (no change)

- **Approval before anything is shown.** A new post is `pending`; the list, search, the post's own address and Report all
  treat pending, rejected and ended posts as not there (`kirat.test.js`, `kirat-extra.test.js`). An owner edit sends it back
  to pending (new).
- **Report or flag.** Four reasons, an optional note up to 300 characters, plain text, no internet address stored, one report
  per post per address a day, 15 an hour and 40 a day per address, at most 50 kept per post. The admin has a Reported view and
  Dismiss reports. Reports do not hide a post by themselves (on purpose: a stranger could take a post down).
- **Spam and abuse limits.** 40 form tries an hour per address before anything is read; 5 stored posts an hour and 12 a day;
  the same post twice is refused (409); at most 300 waiting and 5000 in all. Body at most 14 000 bytes. Limits are in memory
  only, so a restart resets them (acceptable for one small server; noted below).
- **Input validation and length limits.** Every field is checked on the server with the same rules as the app (field-for-field
  parity tests). Too-long text is refused, not cut. Markup, angle brackets, control and direction characters are removed on
  the way in and again on the way out. Unknown fields are dropped. Phone 7 to 15 digits; email checked; consent must be `true`.
- **Ardas requests** collect no contact, place or category, and refuse phone numbers or email addresses typed in the words.
- **Filters and search.** Tab, kind, category, city (case-folded), country, words (every word must match, only shown fields).
  Unknown tab, kind or category is refused. Page size capped at 50.
- **Contact is never opened in another app**: the post screen copies it (owner rule), and the details are selectable text.
- **No import, no collected phone numbers.** There is no import from WhatsApp groups or anywhere else. The dashboard cannot
  create posts (`POST /api/admin/kirat` is a 404); Import all content refuses a `kirat` collection; Export all content holds no
  posts; no seed file of posts ships; the app has no contacts, SMS or WhatsApp package and asks for no such permission; the
  Kirat screens never read the clipboard, contacts or files; `backend/kirat.js` fetches nothing. All of this is now a test.
- **Logs.** Request bodies are never logged; the tests check that no post, contact or owner key reaches the server log.

## Left as it is, on purpose or for a person

- An author who loses their phone (or clears the app's data) loses the key and can no longer change or delete their posts in
  the app; the screen says so and points to Report. Accounts were left out of Kirat on purpose.
- A determined harvester with many addresses can still read posts one by one (120 an hour each). Only a sign-in wall would
  stop that, which Kirat does not have; contact details are published with the author's explicit consent.
- Rate limits reset when the server restarts.
- Whether the words of the new screens (My posts, the edit mode) read well, and how they look on a real phone, needs a person:
  see `docs/NEEDS-HUMAN-kiratqa.md`.
