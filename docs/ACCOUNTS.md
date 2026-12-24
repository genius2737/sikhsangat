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

## Saved items and Simran (`feat_sync_saved_simran`)

Off by default, and needs `feat_accounts`. While it is on, the account also keeps:

- **Saved items:** the keys saved, the folders holding them and the titles the phone cannot look up (never Gurbani text);
- **Simran:** each phone's count for each day. A day's goal, the Simran timer and Simran settings stay on each phone.

Both live in the app's main store (`sangat-saathi:v1`), which also holds settings and reading positions and is still
never synced. The phone keeps a copy of just these parts under `sangat-saathi:sync:saved:v1` and
`sangat-saathi:sync:simran:v1` (`src/accounts/mirror.ts`, `src/accounts/useSyncSavedSimran.ts`), and those copies sync
like any other section, but only once that hook is ready to put the answer into the app. While the switch is off, the
phone neither reads, sends nor writes them, and the server leaves them out of what a phone sends (what it already
holds stays, for Download my data and Delete) and says so in `skipped`, so the phone leaves its own copy as it is.

Merge rule:

- **Saved items and folders:** a three-way merge with the base. What either phone added stays; what this phone took off
  since its last sync goes everywhere. With no base (the first sync with an account) the two lists are joined, so
  nothing is lost; a new phone's untouched example folders (Nitnem, Kirtan) do not bring back example folders deleted or
  renamed elsewhere. A folder deleted on one phone while another put something in it is kept. The account's order is
  kept, with this phone's new items after it. A folder renamed on this phone keeps the new name; two folders of the
  same name made on two phones become one.
- **Simran:** each phone keeps its own taps for each day (a counter per phone, with an `at` that grows when it changes),
  and the day shows the sum over phones. A phone only ever sends its own counts as totals, so a copy sent twice (an
  answer lost on a bad connection) or signing out and in again never counts anything twice, and an older copy of a phone
  never wins over a newer one. Counts already on a phone when it first syncs are that phone's own and are added to the
  other phones' counts. A phone that has not counted yet still shows the other phones' counts after its first sync.
  Reset today notes, for every phone known on this one, how many of its taps are cleared (`clear`); a phone's taps
  count above the highest such note. So Reset today clears the day on every phone, two phones resetting the same day
  never take off more than was there, and taps made after a reset (even on a phone that had not heard of it yet) still
  count. Undo takes off this phone's own taps only. The app keeps `simranOthers` (the other phones' part of each day)
  and `simranResets` (when Reset today was pressed) beside `simran`. At most 20 phones per account are kept (the most
  recently changed), each with its last 1,000 days.
- **Seva points** (`feat_points`) credit only this phone's own Simran taps, so a mala is never credited twice.
- **Phone id:** the id is also written in the cache folder, which backups leave out. A phone restored from another's
  backup (or one whose cache was cleared) gets a new id, and the counts already shown count as another phone's, so no
  tap is sent twice under one id. After a cleared cache, the earlier taps of that day can no longer be undone.
- **Limits:** a phone holds at most 50 folders and 5,000 saved items. When two phones together have more, the account
  keeps its last copy (the joined list is never cut) and the account screen says the saved items could not be saved.
- **Size:** Saved (1 MB) and Simran (0.5 MB) have their own limits, apart from learning progress (1.5 MB). A copy over
  its limit is left out of that sync (the account keeps its last one, and the phone keeps its base for it), so learning
  progress always still saves.

Signing out now keeps the phone's base (with the account it belongs to), so signing in to the same account again goes on
from it: an item taken off on another phone meanwhile stays off, and mistakes to practise are not counted twice. Any
other account, or Delete my account, starts without one. Leaving an account (signing out, deleting it, or the first sync
with another account) also takes the other phones' Simran counts off this phone, so they never reach another account.
Saved items stay on the phone, like learning progress.

Tests: `npm run test:sync-saved-simran`, and the sync checks in `backend/accounts.test.js`.

Also fixed with it: a section behind a switch that is off (affirmation lists while `feat_affirm_edit` is off) is no
longer written over the phone's own copy after a sync.

## Server

Files in `DATA_DIR` (never committed): `accounts.json` (usernames, scrypt hashes of the password and of the recovery
code, each with its own random salt), `account-sessions.json` (SHA-256 of each sign-in token, with its expiry; tokens
last 30 days, `ACCOUNT_SESSION_MS` changes it), and `progress/<id>.json` (the merged progress only).

- Wrong passwords or codes: 5 for one username from one address in 15 minutes make that address wait (30 from one address, whatever
  the name), so a stranger's guesses do not lock the person out. Guesses for one name spread over many addresses stop at 50;
  an address the person usually signs in from is not held back by that. 10 new accounts an hour from one address. An unknown username takes as long to refuse as a wrong password.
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
