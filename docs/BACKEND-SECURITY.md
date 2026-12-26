# Backend security and robustness review

Review of `backend/` (server.js and the modules it routes to), December 2026. Every fix below has a check in
`backend/backendsecurity.test.js` (part of `npm test`). Each check was run against the old `server.js` and failed, then
passed with the fix. Earlier audits are in docs/AUDIT-REPORT.md and docs/AUDIT-FOLLOWUP.md; deployment rules are in
docs/DEPLOY.md.

## Fixed

| # | Problem | Severity | Fix |
|---|---------|----------|-----|
| 1 | **Admin tokens could be forged when `DATA_DIR/.secret` was empty.** The key was written with a plain `writeFileSync`, so a crash or full disk mid-write could leave an empty file. The server then signed tokens with an empty HMAC key, so anyone could make a valid admin token (`<time>.<HMAC('', time)>`). The test confirmed the old server accepted such a token with status 200. | High | A key shorter than 32 characters is replaced with a new random one at start (with a warning in the log). The key is now always written atomically. |
| 2 | **Names every object has were treated as collections.** `SCHEMA[name]` was true for `constructor`, `__proto__`, `toString` and similar names. A signed-in `GET /api/admin/constructor` answered 200, `POST` tried to clean a row against a schema that does not exist, and the data folder could get a `constructor.json` file. `GET /api/toString` reached the official links code. An import file could name `constructor` as a collection. | Medium | `isCollection()` and `isLinkList()` accept only the object's own keys. Used by the public list route, the admin collection routes and import. These names now answer a plain 404, and import refuses them as `Unknown collection`. |
| 3 | **A password sent as a list was accepted.** `String(['pw'])` is `'pw'`, so `{"password": ["<the password>"]}` signed in. It was not a bypass (you still needed the password), but the login accepted input that is not text. | Low | Only a string can be a password. Anything else counts as a wrong password and is rate limited like one. |
| 4 | **Errors leaked internal details and used the wrong status.** The catch-all answered every throw with 400 and `e.message`. A damaged data file returned `Unexpected end of JSON input`, a file error could return its full path (`ENOENT ... C:\...\data\x.json`), and a TypeError showed engine text. | Medium | `backend/httperror.js`: errors raised on purpose (a message written for people, or one with a `field` or `status`) are shown as before, and 413 and 429 keep their codes. Anything else (TypeError, SyntaxError, system errors with a `code`) answers `500 Something went wrong on the server` and the stack goes to the server log only. If the answer had already started, the connection is closed instead of crashing on a second `writeHead`. |
| 5 | **Data files were written without a temporary file in several places.** `config.json`, `version.json` (6 places in 4 files), a new collection's first copy from seed, `.secret`, the reminders VAPID key and Gurmukhi sound clips were all written in place. A crash mid-write could leave half a file. A half-written `config.json` breaks every request until someone fixes it by hand. | Medium | `backend/atomicjson.js` `writeAtomic()` writes to a uniquely named temporary file beside the target, then renames it over the target. If the write fails, it removes the temporary file and leaves the old file whole. `writeVersion()` does the same for `version.json`. The test fails if a plain `writeFileSync` comes back in server.js, gurmukhisound.js, linksmove.js, shabadnotes.js or remindpush.js. |
| 6 | **Dot segments in addresses.** The URL parser silently resolves `%2e%2e`, so `/api/admin/%2e%2e/%2e%2e` reached `/` (the dashboard page) and not the route a proxy or a log would show. This was not a file traversal, because every file route checks names against a list, but it is a route-confusion risk behind a path-based proxy rule. | Low | Any address with a `.` or `..` segment, written plainly or as `%2e`, answers `404 not found` before any route is chosen. |
| 7 | **`//` as the request address** made `new URL()` throw, which ended up in the error handler. | Low | It now gets a clean `400 Bad address`. |
| 8 | **No `X-Content-Type-Options` on JSON answers.** Fonts, the dashboard and audio already had it. JSON answers did not. | Low | `send()` and `sendCached()` add `X-Content-Type-Options: nosniff`. |
| 9 | **A short `ADMIN_PASSWORD` gave no warning.** Only the default `change-me` was warned about. | Low | Any password under 12 characters is warned about in the log at every start. It still works, because the owner chose it. |

## Second review (23 Dec 2026): writes that wait for a body

An independent pass over the same code, with every test run again. Each fix below has a check that failed on the
old code and passes now: `backend/racewrites.test.js` (new, part of `npm test`), `backend/backendsecurity.test.js`
and `backend/linkcheck.test.js`.

| # | Problem | Severity | Fix |
|---|---------|----------|-----|
| 10 | **Lost updates.** Many routes read what was stored, then waited for the request body, then saved. Anything saved by another request while that body was still arriving was written over: a row added to a content list at the same time disappeared, a deleted row came back, a settings change was undone by a Review queue switch, a Kirtan Pothi link change was lost (`review(links.read(), await body)` reads the file before the body arrives). A recorder code taken back could become valid again when another code was changed or made at the same moment. | Medium | Each route now reads the stored data after the body has arrived: content lists (`/api/admin/:collection` POST and PUT), Review queue switch, Pothi links, Gurmukhi sound recorder codes and clip approval, News sources. |
| 11 | **Changes landed on the wrong row.** The Feedback inbox and News (your own items and gallery captions) found the row's position before the body arrived. If another item was deleted meanwhile, the change went to the next item, or made a new item with no id. | Medium | The row is found again by its id after the body arrives; 404 if it is gone. Kirat edits and rejects, and TV list edits, also answer 404 now when the post or list was deleted meanwhile (before, they answered 200 although nothing was kept). |
| 12 | **Data written back after Delete account.** A progress sync (up to 8 MB) or a points profile change that was still arriving when the person deleted their account wrote the progress file back, and the points change answered 400 with Node's internal message. | Medium | Both check that the account is still signed in once the body has arrived, and answer 401 if not. Nothing is written. |
| 13 | **Clip approved unheard.** If a recorder sent a new recording while the owner's Approve was on its way, the old one was approved and the new one was lost. | Low | Approve now reads the index after the body. If the recording changed meanwhile, it asks the owner to listen to the new one first. |
| 14 | **Wrong admin passwords could go uncounted.** When more than 10,000 addresses had tried to sign in, another sign-in could remove this address's entry while its body was arriving. The wrong password then caused a 500 and was counted neither per address nor in the overall limit. | Low | The wrong try is always counted. |
| 15 | **Saves failed on Windows.** A rename over a file another program holds open for a moment (virus scanner, search indexer, backup) fails with `EPERM`. Seen in this review: a settings save answered 500 during `npm test` (adminaudit.test.js). | Medium (Windows) | `writeAtomic` tries such a rename again a few times (about 0.6 s in all) before giving up. The old file stays whole either way. Library settings, artist credits, title map and attached bani recordings now use `writeAtomic` too. |
| 16 | **Accounts and points still leaked internal errors.** Fix 4 covered server.js, but accounts.js and pointsapi.js catch their own errors and answered `e.message`: a file error on Save my progress online showed the full path of the data folder (tested: `EEXIST: file already exists, mkdir 'C:\...\progress'`), and an engine error showed Node's text. | Medium | Both use `httperror.describe`: messages written for people are kept, anything else is a plain 500 and the stack goes to the log. The News and App structure admin routes still show such text, to the signed-in owner only. |
| 17 | **Check link reached some private addresses.** The dashboard's Check link had its own, shorter list of private addresses, so NAT64 (`64:ff9b::`), site-local (`fec0::`) and 198.18.0.0/15 addresses were fetched. | Low (admin only) | It uses the frame check's `privateAddress`. |

Checked in this pass and fine: admin token signing and expiry, sign-in limits, CORS with Bearer tokens, body size
limits, JSON parse errors, `isCollection` own-key check, import validation, path checks on every file route (font,
Sehaj, Amritvela, own kirtan copies, saved pages and pictures, TV page, Gurmukhi sound), push endpoints (known push
services only), framecheck and pageaudio address checks (lookup inside the connection, redirects checked), account
passwords (scrypt, timing-safe, separate limits for codes), the dashboard's HTML escaping (`esc()`) and its
nonce-only script policy.

## Third review (26 Dec 2026): files that could not be read, and what was added since 24 Dec

| # | Problem | Severity | Fix |
|---|---------|----------|-----|
| 18 | **A damaged data file was written over.** Accounts, Professionals, Kirat, feedback, points, news, TV codes, reminders, settings and most other stores count a file they cannot read as empty. The next save then replaced everything that was still in it: one new sign-up could wipe every account. | High | `writeAtomic` looks at the file before the first save, and whenever somebody else changed it: what is not JSON is copied to `<file>.damaged-<time>` first (only the server's account may read it), the log says so without a word of its contents, and the dashboard's Overview names the files. A file that could not be opened at all (locked, no rights) is never saved over until the server has started again. |
| 19 | **Saves could still fail on Windows** (fix 15 covered only some modules). | Medium (Windows) | Every module saves its JSON through `writeAtomic` now, with the repeated rename. The test fails when any module writes a data file directly. |
| 20 | **A crash in the middle of a save left its temporary file**, with everything in the store, for good. | Low | Temporary files older than a minute are deleted before a file's first save. |
| 21 | **A person listed in Professionals could not change or remove their own entry**, and a rejected one was kept for ever with its phone number. | Medium | A key on the phone, as in Kirat (only its SHA-256 on the server), My entry in the app, and 30 days for a rejected entry. |
| 22 | **Five mistyped forms used up the hourly limit** of Professionals, ten that of Send feedback. | Low | A try with a mistake counts only against a larger limit of its own. |
| 23 | **A computer clock put back** kept a copy for Undo longer than 24 hours, stopped the hourly station check until that time came again, and kept stations hidden. | Low | A time further away than possible counts as over. |

A `.damaged-` copy may hold phone numbers of people who ask for deletion later. After it was looked at, move it out of the
data folder. A person's own file (points, progress) takes its damaged copies with it when the account is deleted.

## Checked and fine as it is

- **Admin sign-in limits** (`backend/signinlimit.js`): 10 wrong passwords per device in 15 minutes. A browser that has signed in before carries a signed note and has its own count; any other device is counted by its address. No count for everyone together can lock the owner out; under attack unknown devices wait 3 seconds per try. `X-Forwarded-For` is believed only from a proxy next to the server with `TRUST_PROXY=1`, and `X-Sangat-Visitor` only with the shared `PROXY_KEY`.
- **Helpers** (`backend/helpers.js`): each has a name and a scrypt-hashed password in `DATA_DIR/admin-helpers.json`, made by the owner. A helper's token is signed over a number that changes with a new password, Switch off or Remove, so those end their sign-ins at once. Helpers, Import, Sign out everywhere and the private library answer only the owner.
- **Change log** (`backend/changelog.js`): `DATA_DIR/admin-log.jsonl`, one line per change with name, time and words made from the address, the item and the names of fields (the title too for lists and news, which are public), never a person's own words; the rows before and after a list, settings, news or welcome text change are kept for Undo. No password, token, phone number, message, nickname or account id is written to it. Back it up with the rest of the data folder.
- **Copies kept for Undo** (`backend/undostore.js`): what a person wrote (a deleted feedback message, a Kirat post with its photos, a nickname) and large imports are kept apart from the log, in `DATA_DIR/admin-undo/` (folder 0700, files 0600, one gzip file per change, written whole or not at all, its checksum tested before use). A person's words: 24 hours at most, never longer than the post itself would have been kept, at most 300; deleted at once when the author changes or deletes the post, the person changes their points profile or deletes the account, or the dashboard deletes "for good". Large changes: the last 10, 300 MB in all. No address of the server sends these files; the Changes page gets only the words of the line and until when Undo works. Undo asks the same as before: a helper their own changes only, imports the owner only.
- **Web pages that may use /api/admin** (`backend/adminorigin.js`): the dashboard's own page only (Sec-Fetch-Site, or Origin equal to Host), plus `ADMIN_ORIGINS`. Every other website gets a 403 and no `Access-Control-Allow-Origin`.
- **Default password**: with no `ADMIN_PASSWORD` (or `change-me`), sign-in works only from this computer at `localhost`. It is refused with any forwarding header or another Host, so a tunnel cannot use it. The Docker image refuses to start without a real password.
- **Tokens**: `<expiry>.<HMAC-SHA256>`, 12 hours, compared with `timingSafeEqual`. "Sign out everywhere" makes a new key. Made-up, short and wrong-signature tokens are refused (tested).
- **CORS `*`** is for the public addresses only since 24 Dec 2026 (the dashboard's: next to the sign-in limits above). Admin calls use a `Bearer` token the dashboard sends itself, not a cookie, so another site cannot act as the signed-in owner. The one cookie (the TV page's notice acknowledgement) grants nothing.
- **Body size**: 1 MB by default (import 20 MB, bulk credits 2 MB). Too large answers 413. Bad JSON answers a plain `Invalid JSON` (never Node's message, which quotes the input). `null` or a bare value is refused.
- **Path traversal**: the font, Sehaj, Amritvela, our own kirtan copies, Gurmukhi sound and saved pages routes only serve names from an allow-list or an index. The TV page resolves the path and checks it stays inside its folder. Encoded `../` attempts on each route answer 4xx with nothing internal (tested).
- **Public write routes** (accounts, points, TV codes, feedback, Gurmukhi sound, listen failures, Ask, news, reminders) each have their own per-address limits and body caps. Visitors who all arrive under one shared address (the Worker without `PROXY_KEY`, a proxy on this computer) are counted as one group with a ceiling ten times as wide (`backend/clientip.js`); `PROXY_KEY` on the server and in the Worker (docs/examples/worker-proxy.mjs) counts each one alone.
- **Dashboard page**: `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer`, `no-store`.

## Left as is, with the reason

- Gurmukhi sound clips and news photos get a fresh name (a hash or random id) and are written before their index entry. A crash leaves an unlisted file, never a broken listed one. Clips now use `writeAtomic` anyway. News photos were left alone.
- The new 500 answer applies only to real faults. A route that used to answer 400 because of an internal TypeError on odd input now answers 500 and logs the stack. That is the honest answer, and the log entry shows where the input check is missing.

## Test portability (Windows checkouts)

With `core.autocrlf=true`, a Windows checkout has CRLF line ends while git stores LF. Three app tests failed there
for that reason alone, before any change in this review: `src/debug.test.mjs` (its comment stripper `.*$` stops at
`\r`, so comments were scanned as code), `src/gurus/logic.test.mjs` (a pattern with `\n`), and
`src/affirmations/edit.test.mjs` (`URL.pathname` gives `/L:/...%20...` on Windows). They now read files with LF
line ends and use `fileURLToPath`. What they check is unchanged.

`backend/pothi.test.js` and two server starts in `backend/test.js` waited a fixed 1.2 seconds for the server to start. On a busy PC that was sometimes too
short, and the test failed with `fetch failed`. Start times measured here varied from 0.2 to 1.2 seconds, the same
with and without this review's changes. Each now waits until its server answers (up to 60 seconds), like
`accounts.test.js`.

## For the owner

1. **Set a strong `ADMIN_PASSWORD`** on the server: at least 12 characters, ideally a random value (`openssl rand -base64 24`, see docs/DEPLOY.md) or four or five unrelated words. The server now warns at start if it is shorter.
2. After deploying this change, look at the server log once for `DATA_DIR/.secret was empty or too short`. If it appears, the old key could have been used to forge tokens. Change `ADMIN_PASSWORD` too, to be safe.
3. Watch the log for lines ending in `failed:` with a stack trace. Each one is an input the server does not check properly yet, and should be reported as a bug.
4. Keep `TRUST_PROXY=1` only behind Caddy with `BACKEND_BIND=127.0.0.1` (docs/DEPLOY.md). Otherwise the sign-in limits can be dodged.
5. (Second review, done 26 Dec 2026) Every module saves its JSON files through `writeAtomic` now (fix 19).
6. (Second review) News photos are still written in place (`news.js`, gallery upload), as noted above. A crash
   mid-write leaves a broken photo that is listed. It is rare and only the owner uploads photos.
7. (Second review) Many settings are read from disk on every request (`loadConfig()` several times per request, the
   Library's settings, the hidden rows). This is correct, but it costs time on a busy server. Worth measuring once the
   app has real traffic, before anything is changed.
