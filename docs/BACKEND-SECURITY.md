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

## Checked and fine as it is

- **Admin sign-in limits**: at most 10 wrong passwords per address and 100 for everyone together in 15 minutes (`throttled()`). The address map is pruned. `X-Forwarded-For` is believed only with `TRUST_PROXY=1` and only from a private or local peer.
- **Default password**: with no `ADMIN_PASSWORD` (or `change-me`), sign-in works only from this computer at `localhost`. It is refused with any forwarding header or another Host, so a tunnel cannot use it. The Docker image refuses to start without a real password.
- **Tokens**: `<expiry>.<HMAC-SHA256>`, 12 hours, compared with `timingSafeEqual`. "Sign out everywhere" makes a new key. Made-up, short and wrong-signature tokens are refused (tested).
- **CORS `*`**: admin calls use a `Bearer` token the dashboard sends itself, not a cookie, so another site cannot act as the signed-in owner. The one cookie (the TV page's notice acknowledgement) grants nothing.
- **Body size**: 1 MB by default (import 20 MB, bulk credits 2 MB). Too large answers 413. Bad JSON answers a plain `Invalid JSON` (never Node's message, which quotes the input). `null` or a bare value is refused.
- **Path traversal**: the font, Sehaj, Amritvela, our own kirtan copies, Gurmukhi sound and saved pages routes only serve names from an allow-list or an index. The TV page resolves the path and checks it stays inside its folder. Encoded `../` attempts on each route answer 4xx with nothing internal (tested).
- **Public write routes** (accounts, points, TV codes, feedback, Gurmukhi sound, listen failures, Ask, news, reminders) each have their own per-address limits and body caps.
- **Dashboard page**: `X-Frame-Options: DENY`, `nosniff`, `Referrer-Policy: no-referrer`, `no-store`.

## Left as is, with the reason

- Gurmukhi sound clips and news photos get a fresh name (a hash or random id) and are written before their index entry. A crash leaves an unlisted file, never a broken listed one. Clips now use `writeAtomic` anyway. News photos were left alone.
- Other modules (accounts, feedback, points, TV, pothi and others) already wrote `file.tmp` and then renamed it. Their fixed `.tmp` name is safe because each server writes synchronously, one request at a time.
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
