# Admin dashboard audit (/admin)

Date: 22 Dec 2026. Branch: `feature/more2-admin`. Proof: `backend/adminaudit.test.js` (38 checks, part of `npm test`).
It starts the real server on a throw-away data folder, drives the same `/api/admin/*` routes the dashboard uses, then
reads `/api/content` the way the app does. It also reads the app's source and `backend/admin.html`.

## What was checked, and the result

| Area | Result | How it is proved |
| --- | --- | --- |
| Every `feat_` switch is listed | Yes. 142 settings, including 132 `feat_` switches: 119 on/off, 7 with "review", 6 always on. 64 are on by default. No switch is listed twice. | Schema test. Every `on('x')` in `app/` and `src/` has a `feat_x` in the dashboard. |
| No switch is a dummy | Yes. Every switch is read by the app (`on()` or the `feat_` name), or by the server (`feat_saved_pages`, `feat_kirtan_local`, `feat_kirtan_raag_list` gate server routes and files). | Source scan in the test. |
| A switch really changes the app after a content reload | Yes, for all 119 on/off switches, one at a time: saved, then `/api/content` shows the new value, the content version does not go back, and it is put back. One switch changes nothing else. | `every on/off switch really changes what the app is sent`. The app fetches `/api/content` at start, every 5 minutes, after a failed fetch (3, 10, 30 s), and on pull-to-refresh where a screen offers it (`src/content.tsx`). `on()` reads the merged config (`src/contentMerge.ts`). |
| Review switches | `on` and `off` reach the app. `review` is sent as `off` by a public server, so only a preview server shows it. | Review test. |
| Always-on links | Stay on whatever is sent. | Test. |
| Ask Sangat Saathi | Stays off in the app while the server has no `ASK_AI_KEY`, even with its switch on. | Test. |
| Bundled defaults agree with the server | Yes. `DEFAULT_CONFIG` in `src/content.tsx` has the same on-by-default features as `MVP_ON` (the three server-only switches aside). | Test. |
| App name, tagline, accent colour, maintenance banner | All reach `/api/content`. An empty banner clears it. An empty app name keeps the app's own name. Home draws the banner, name and tagline; `src/ui.tsx` builds the palette from `accent`. | Tests and source checks. |
| Bad values | A bad accent colour (5 bad forms tried) and a switch value that is not listed are refused with `400` and the field named, and nothing is saved. Broken JSON gives `400` with a message. An unknown content type or row gives `404`. | Tests. |
| Announcements | Add, edit, hide ("Show in app? no") and delete all reach the app. A missing title is refused, naming the field. A second delete says "not found". | Tests. |
| Every content type is editable | Yes, 30 of 30: each is listed, gets a new row (a copy of a real row, so it passes the same checks), has a text field changed and read back, and the row is deleted. Harmonium lessons (H1 to H10, each used once) are changed in place and put back. Every list the app receives in `/api/content` has a dashboard page. | `every content type in the dashboard menu can be listed, added, changed and deleted`. |
| Sign in | A wrong or missing password gives `401` "Wrong password" and no token. After 10 wrong passwords in 15 minutes from one address, sign-in gives `429` "Too many attempts. Try later.", even with the right password. A session already signed in keeps working. With the default password, sign-in works only on the server itself. | Tests (the default-password rule is in `server.js`). |
| Sign out | "Sign out" forgets the token in this browser. "Sign out everywhere" asks first, then changes the server secret, so every old token stops working. A new sign-in works. No token or a bad token gives `401` "Unauthorized", and the page then shows "Session expired. Please sign in again." | Tests and source checks. |
| Error messages in the page | Sign-in errors show under the password box. Save errors show in the save bar, mark the field and move focus to it. A lost connection says "Could not reach the server". | Source checks. |
| Dummy controls | None found. Every button with an id in the page has a handler, or is a form's submit, or is a link whose address the code sets. | A scan of `admin.html`, then the leftovers read by hand. |

## Problems found and fixed

1. **Silent bounce after sign-in.** If the dashboard's first load (`/api/admin/schema`) failed for any reason other than
   an expired session (server restarting, network drop, server error), `boot()` went back to the sign-in box with no
   message, so the right password looked like it did nothing. Now it says "The dashboard could not load: <reason>".
2. **Always-on links shown as a one-choice dropdown under "Waiting for review".** The 6 always-on links (`ALWAYS_ON`)
   have the single option `on`. App settings put them under the review heading ("review: only a preview server shows
   it..."), each as a dropdown with nothing else to pick. They now have their own "Always on" card, shown as text, with a
   hidden value so a save still sends them.
3. **The audit test itself.** One assertion compared a value with itself, so it could never fail. It was removed. The
   content-type check now must pass for every type: before, it skipped 14 types whose sample data failed validation.
   The test was added to `npm test`.
4. **`npm test` failed on a Windows checkout, before any admin change.** Three tests read files in a way that only works
   on Linux or macOS. `src/debug.test.mjs` and `src/gurus/logic.test.mjs` matched `\n` against CRLF files, so they now
   change CRLF to LF on read, as git stores the files. `src/affirmations/edit.test.mjs` built a path from `URL.pathname`
   (`L:\L:\Gurbani%20App...`) and now uses `fileURLToPath`. No assertion was changed or removed.

## Known limits (not changed)

- "Sign out" in one browser forgets that browser's token. The token stays valid on the server until it runs out
  (12 hours). To end every session at once, use "Sign out everywhere". Tokens are signed and keep no server-side state.
- The app sees a change at its next content fetch: at start, within 5 minutes, or on pull-to-refresh. It is not pushed.
- These checks read `admin.html` and call the API. Nobody has clicked through the page in a real browser in this audit
  (Playwright is not installed here). See `docs/NEEDS-HUMAN-admin.md`.
