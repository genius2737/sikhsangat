# Save my progress online (`feat_accounts`)

Optional accounts so a learner can carry **Learn Harmonium** and **Learn Gurmukhi / Punjabi** progress (lessons done, mastery
scores, mistakes to practise) to a new phone. Off by default: switch it on in the dashboard under App settings > Extras.

- **Optional.** The app works fully without an account. Progress is kept on the phone, and nothing leaves it unless
  the person signs in on the Save my progress online screen (Settings, or More).
- **Free.** Uses the existing zero-dependency Node backend and its JSON files. No paid service, no email is ever sent.
- **Learning progress only.** The Family Tree is never synced (personal details about relatives stay on the phone),
  and neither are recordings, reading positions, reminders or settings (drone, sound, age group, slow mode).

## For people using the app

1. **Make an account**: a username (or an email address, used only as a name) and a password of at least 8 characters.
   A short privacy notice is shown first and must be ticked.
2. A **recovery code** (like `ABCD-EFGH-JKLM-NPQR`) is shown once. It is the only way back in after a forgotten password,
   because no email is sent. Using it sets a new password, signs out every phone and shows a new code.
3. While signed in, progress is saved when the account screen opens, with **Save now**, and when the app goes to the
   background. On a new phone, sign in and the progress comes back.
4. **Download my data** shares a file with everything saved online. **Delete my account** (asks for the password)
   removes the account, its sign-ins and its saved progress. Progress on the phone is not touched.

When the switch is turned off, nobody can make an account or save, but people can still sign in to download or delete.

## Sign in with Google or Apple (`feat_social_login`)

Another way into the same account, off by default. Keys and setup: `docs/LOGIN-SETUP.md`. The server checks the ID token
(`backend/sociallogin.js`) and keeps only the subject id. A username account can add or remove Google and Apple; the
only way in cannot be removed. An account made this way has no password or recovery code, and is deleted after a fresh
sign-in with the same provider. If the phone already has progress when someone signs in with Google or Apple, nothing is
sent or changed until they press **Add this phone's progress**. The dashboard shows only how many accounts use each
method.

## Merge rule

When a phone and the server differ (`backend/progress.js`, used by both so they always agree):

- lessons, steps and levels: the **furthest** reached is kept, and a step done on either copy stays done;
- each item (a letter, word, piece or game item): the **best mastery** is kept (higher review box, mastered flag, best
  score, most tries);
- mistakes to practise are counted as **changes since the last sync**. The phone keeps the copy it last received (its
  *base*) and sends it with its own, so a mistake practised away on one phone does not come back from the other, and new
  slips from both phones are kept.

The phone merges once more with the server's answer, so progress made while the answer was on its way is not lost.

## Server

Files in `DATA_DIR` (never committed): `accounts.json` (usernames, scrypt hashes of the password and of the recovery
code, each with its own random salt), `account-sessions.json` (SHA-256 of each sign-in token, with its expiry; tokens
last 30 days, `ACCOUNT_SESSION_MS` changes it), and `progress/<id>.json` (the merged progress only).

- Wrong passwords or codes: 5 for one username in 15 minutes lock it for 15 minutes (30 from one address, whatever
  the name). 10 new accounts an hour from one address. An unknown username takes as long to refuse as a wrong password.
  The counters are kept in memory, so a server restart clears them.
- The dashboard's **Accounts** page shows counts only. It never sees usernames, passwords, codes or progress.
- Endpoints are listed at the top of `backend/accounts.js`.

## Tests

`backend/sociallogin.test.js`: token checks with the tests' own signing key (valid, expired, wrong audience, replay),
the routes, the merge of phone progress, deletion.

`backend/accounts.test.js` (part of `npm test --prefix backend`): merge rule, sign-up, sign-in, wrong password, lockout,
token expiry, recovery, sync merge across two phones, Family Tree never stored, download, delete, admin counts only.
`npm run test:accounts`: the phone's side (what is sent and written back, settings kept, form checks, words).

## To do before switching on

- Publish the accounts section of `docs/PRIVACY-TEMPLATE.md` and update the store answers (`docs/STORE-CHECKLIST.md`).
- The Punjabi labels (`PA` in `src/accounts/strings.ts`) are marked `needs-review` until a Punjabi speaker has read them.
- The server must be on HTTPS (see `docs/DEPLOY.md`), and `DATA_DIR` backed up like the rest of the content.
- Try it on two real phones: sign up on one, sign in on the other, and check the lessons and missed notes come across.
