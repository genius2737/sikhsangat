# Security review of public input

Scope: every backend route that takes input from the public (Kirat posts and reports, Feedback, Sign up and Sign in, Listen
failures, Ask, News and reminder push sign-ups, the recorder page, file and audio paths) and the dashboard sign-in.
Method: read the code, then probe a live server (`backend/security.test.js` keeps the probes as a test).

## What was checked

| Area | Result |
|---|---|
| Admin sign-in | Compared with `timingSafeEqual`. 10 wrong passwords per address and 100 in all lock sign-in for 15 minutes (the right password is refused while locked). With the default `change-me` password, sign-in works only from this computer, not through a tunnel or proxy. Tokens are HMAC-signed, last 12 hours, and "Sign out everywhere" rotates the secret. Forged, stretched, empty and other-scheme tokens were all refused. |
| Admin routes without a token | `/api/admin/*` is checked once, before any admin route. 40 admin paths with GET, POST, PUT and DELETE all answered 401. Unknown admin paths also answer 401. |
| Kirat posts | Type, category and every text field are checked on the server. Too-long text is refused, not cut. Phone (7 to 15 digits), email and consent are checked. Unknown fields are dropped. Tags and angle brackets are removed. Body limit 14 KB. Per address: 40 tries an hour, 5 posts an hour, 12 a day. At most 300 pending and 5000 stored. No address or device is kept. |
| Kirat reports | Reason must be listed, note at most 300 characters and plain text. 15 an hour and 40 a day per address, once per post per address, at most 50 per post. A pending, rejected or ended post cannot be reported or opened. |
| Pending and rejected posts | Never in the list, the search, `GET /posts/:id` or `/api/content`. The public view (`publicPost`) lists the published fields one by one, so status, consent, reject reason, times and reports can never leak. Search matches only shown fields (not the hidden contact fields). Rejected posts are deleted after 30 days. |
| Output escaping | The server stores and sends plain text. The dashboard escapes every Kirat, Feedback and report field with `esc()`. The dashboard page has a nonce-only script policy, `frame-ancestors 'none'`, nosniff and no referrer. The Feedback CSV defuses cells that start with `=`, `+`, `-`, `@`. Replies from Kirat carry `no-store` and `nosniff`. |
| Feedback | Same rules: category list, 1000 characters, plain text, 8 KB body, 10 an hour and 30 a day per address, nothing stored about the sender. |
| Accounts | Names, passwords and recovery codes are stored only as scrypt hashes. Wrong tries are counted per name, per code and per address, and an unknown name gets the same answer as a wrong password. Sync needs a token before the 8 MB body is read. |
| Other public POSTs | Listen failures (counted only for shown rows, deduplicated, 60 a day), Ask (per person limits and a daily cap), News and reminder push (endpoints must be on a known push service, so the server never posts elsewhere), recorder (code, lock after wrong codes, size limit). 12 odd bodies (`[]`, `null`, numbers, `__proto__`, objects where text is expected) on 13 public POST routes gave only 4xx answers. |
| File paths | `..%2f` in the font, Sehaj, kirtan-local, Amritvela, saved-pages, recorder and Kirat id paths never returned a file. The font route allows five fixed names. |
| Private fields in public replies | `/api/content` and `/api/bani_audio` carry no permission note, proof, password or secret. A pending post and a feedback message appear in no public reply. |
| Logs | Request bodies are never logged. A test checks that posts, contacts and passwords are not in the server log. |

## What was fixed

1. **Limits could be walked round with IPv6.** Every per-address limit (sign-in, sign-up, Kirat, Feedback, reports, Listen
   failures, Ask, reminders) counted the full address. A home or phone connection normally holds a whole /64, that is 2^64
   addresses, so one person could send unlimited posts or guess passwords without ever being counted twice. `clientIp`
   now returns the /64 prefix for an IPv6 address (`backend/clientip.js`). IPv4, IPv4-in-IPv6 and `::1` are unchanged, so the
   "default password works on this computer only" rule still works. Tests: `backend/security.test.js` (same /64 is one
   person, another /64 is another, short `::` forms, zone ids, text that is not an address).
2. **Listen failure counter grew without end.** The per-address daily list in `backend/listenfail.js` was never cleaned (the
   ten-minute list was). It now forgets addresses that have nothing in the last day once it passes 20000 entries
   (`pruneDaily`). Test: `backend/security.test.js`.

New test file: `backend/security.test.js` (added to `npm test`). It also keeps the admin-without-token sweep, forged-token,
odd-body, private-field, path-climbing, header and sign-in-lock checks as a guard for later changes.

## What remains (owner decisions, not changed)

- **Set `TRUST_PROXY=1` behind Caddy.** Without it, every visitor shares the proxy's address, so ten wrong admin passwords,
  or five Kirat posts, from anyone would lock everybody. `docs/DEPLOY.md` covers the setting. Check it on the live server.
- **Sign-in lock can be used against the owner.** 100 wrong tries from any addresses lock admin sign-in for everyone for 15
  minutes. This is the owner's chosen trade-off (stops guessing from many addresses). If it ever happens, wait 15 minutes
  or restart the server. Use a long, random `ADMIN_PASSWORD`.
- **Kirat fills up.** 300 pending posts stop new posts (503). A person with many addresses can still fill the queue. The
  admin should clear the Pending page daily, or lower the number if it is abused.
- **Duplicate check tells a sender that a post exists.** A repeat of the same title, kind and contact answers 409, even
  when the first one is still pending. It reveals nothing but that someone sent that title with that contact. The test
  suite expects the 409, so it was left as it is.
- **Links in posts.** Posts are plain text, but a description can contain a web address or phone number that a reader may
  tap. The admin reads every post before approval, so check the links there. Reports of "Spam or a scam" appear under
  Reported.
- **Public replies are open to any website (CORS `*`).** Sign-in uses a bearer token, not cookies, so another website cannot
  use someone's sign-in. Keep it that way: do not add cookie sign-in to the dashboard without CSRF protection.
- **Not reviewed here:** the Expo app, BaniDB mappers, the paid Ask AI key handling and host-level settings (firewall,
  HTTPS certificates, backups of `backend/data`). These need a check on the live server.
