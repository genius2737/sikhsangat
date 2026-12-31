# Kirat (feat_kirat)

Kirat (Gurmukhi: the four letters U+0A15 U+0A3F U+0A30 U+0A24), subtitle "Jobs, Businesses, Services". A community board where
people find work, hire, list a business or a service, or ask for a service. On by default (22 Dec 2026). It is a tile in
More, in "Sikh history and life". Code: `backend/kirat.js`, `src/kirat/logic.ts`, `app/kirat/` (`index`, `[id]`, `post`).

## What people see

- One drop-down, **What to see** (owner, 31 Dec 2026; it was a row of tabs): **Jobs** (hiring, or looking for work), **Businesses and Services**, **Requests**, **Seva**, **Satsang**, **Ardas**.
- Search, and filters for the kind of post, the category and the city. The city list shows only cities that have a live post.
- A post opens to its detail screen: title, kind, category, place, when it was posted, when a job post ends, the description,
  the contact details, **Share** and **Report this post**.
- **Post to Kirat** asks first which form (`FORMS` in `src/kirat/logic.ts` and `backend/kirat.js`, kept the same by a test):
  - **I am hiring**: a worker for a job (`hiring`), or someone to do a service for me (`request`).
  - **I am looking for work**: a job (`seeking`), customers for my service (`service`) or my business (`business`), or Other in the person's own words.
  - **Seva, satsang or ardas**: `seva-offer`, `seva-request`, `satsang`, `ardas-request`, or Other.
  Each opens at `/kirat/post?type=<kind>` with its own title, question and examples. Nothing about a stored post changed. A post being
  changed can still become any kind. The dashboard groups the kinds under the same forms, and can show one whole form (`form=` in the admin list).
- A form holds: kind, title, description, category, city, country, contact (name, phone, WhatsApp, email: at least one
  of the last three) and a **required** box agreeing that anyone using Kirat can see the contact details. Each field shows
  its own clear message.
- A list with no posts says so and offers to post. There are no sample or made-up posts anywhere.

### Call, WhatsApp and email

Sangat Saathi never opens another app (owner rule of 29 and 30 Nov 2026, enforced by `scripts/links/no-direct-open.test.mjs`).
So the contact buttons **copy** the phone number, the WhatsApp number or the email address, say so, and the person pastes it
in their phone, WhatsApp or email app. The details are also selectable text. If the owner wants one tap to call, that needs
an owner decision and a documented exception in that test; it was not done here (see `KIRAT-REPORT.md`).

## The rules (all checked on the server)

| Rule | Value |
| --- | --- |
| Kinds | hiring, seeking (looking for work), business, service, request |
| Title | 3 to 100 characters |
| Description | 10 to 1500 characters |
| City, country | 2 to 60 characters |
| Contact name | up to 80 (optional) |
| Phone, WhatsApp | 7 to 15 digits, up to 25 characters |
| Email | a normal address, up to 120 characters |
| Contact | at least one of phone, WhatsApp, email |
| Consent | must be `true` |
| Body | at most 14 000 bytes |

Text is plain: tags and angle brackets are removed and control or direction characters become spaces, before it is stored
and again before it is sent out. Over-long text is refused, not cut. Unknown fields are dropped.

- **Hidden until approved.** A new post is `pending`. The public API returns only approved posts that have not ended. A
  pending, rejected or ended post is a 404, also by its address, and cannot be reported.
- **Job posts end after 45 days** (hiring and looking for work), counted from the day the admin approves the post. Other kinds
  do not end. Approving an ended job post again renews it for 45 days.
- **Deleted for good:** a rejected post 30 days after it was rejected, and a job post 30 days after it ended (with their
  reports), so contact details do not linger.
- **Rate limits** (per address, kept in memory only): 40 tries an hour on the form, and at most 5 stored posts an hour and 12
  a day; 15 reports an hour and 40 a day, and one report per post per address a day. At most 300 posts may wait for approval at
  once (then the form says it is busy), 5000 in all.
- **No private fields in public answers.** A post opened by its address has: id, type, tab, title, description, category,
  city, country, contact name, phone, WhatsApp, email, postedAt, expiresAt. A **list** item has the same but **no phone,
  WhatsApp or email** (the cards never showed them), and opening posts is limited to 120 an hour per address, so the board
  cannot be harvested for phone numbers. Never the status, consent flag, times of creation, reject reason, reports, owner key
  or any address. Replies are `no-store` and `nosniff`. Nothing about the author is kept beyond what they typed.
- **The author's own posts (My posts).** No account: a new post answers with an `ownerKey` that the app keeps on the phone
  (`src/kirat/mine.ts`); the server stores only its SHA-256. With it the author sees where each post stands (waiting, public,
  ended, not approved), changes it (it is checked like a new post and **waits for approval again**) or deletes it for good
  with its reports. A wrong key answers exactly like a post that is not there. Edits and deletes: 30 an hour per address.
- **Undo in the dashboard.** What an admin does to a post (approve, reject, edit, dismiss reports, delete, remove a saved
  name) can be taken back under Changes for 24 hours, photos and reports too. The copy for that is kept apart from the change
  log (docs/BACKEND-SECURITY.md) and never longer than the post itself would have been. When the author changes or deletes the
  post, the copy goes at once, also when the dashboard had deleted the post first, so nobody can bring it back. Delete with
  "for good" ticked keeps no copy (`DELETE ...?forever=1`).
- **Ended posts are deleted while the server runs**, checked every hour, not only when it starts.
- Request bodies are never logged.

## API

Public (404 while the switch is off):

- `GET /api/kirat`: tabs, types, forms, categories, report reasons and limits.
- `GET /api/kirat/posts?tab=&type=&category=&city=&country=&q=&offset=&limit=`: `{ items, total, offset, limit, cities }` (20 a page, at most 50).
- `GET /api/kirat/posts/:id` (with its contact; 429 after 120 an hour per address)
- `POST /api/kirat/posts`: 201 `{ ok, message, id, ownerKey }`; 400 with `{ error, field }`; 409 for the same post twice; 429; 503 when full.
- `POST /api/kirat/posts/:id/report` `{ reason, note? }`: reasons are spam, wrong, offensive, other.
- `POST /api/kirat/mine` `{ posts: [{ id, key }] }` (at most 30): `{ items: [{ id, state, post? }] }`, state `waiting`, `public`, `ended`, `not-approved` or `gone`.
- `PUT /api/kirat/posts/:id` `{ key, ...fields, consent: true }`: the author's change; the post waits for approval again.
- `POST /api/kirat/posts/:id/delete` `{ key }`: the author deletes the post.

Admin (dashboard sign-in; the **Kirat** page in the People group):

- `GET /api/admin/kirat?status=pending|reported|approved|expired|rejected|all&type=&form=&q=`
- `POST /api/admin/kirat/:id/approve` and `/reject` `{ reason? }`, `POST .../clear-reports`
- `PUT /api/admin/kirat/:id` edits any field with the same rules (status and times cannot be changed this way)
- `DELETE /api/admin/kirat/:id`

The menu shows the number of posts waiting and the Feature check lists the switch with the waiting and reported counts.
Reports show under each post (reason, note, time); **Reported** is a view of its own. Posts are kept in
`DATA_DIR/kirat.json` (mode 600, never committed) and are not part of Export all content.

## Extra tabs: Seva, Satsang, Ardas (same switch `feat_kirat`)

Three more tabs, after Jobs, Businesses and Services, and Requests. They use the same API, the same plain-text rules, the
same rate limits, the same report button and the same admin page. **Nothing is public until an admin approves it.**

| Kind (`type`) | Tab | What it holds | Ends |
| --- | --- | --- | --- |
| `seva-offer` (Seva offered), `seva-request` (Seva needed) | Seva | title, description, a seva category (langar, upkeep, driving, visiting, errands, teaching, repairs, care, other), city, country, contact, consent | 45 days after approval |
| `satsang` | Satsang | title, description, venue (3 to 120), date `YYYY-MM-DD`, optional time `HH:MM`, city, country, contact, consent | after its date (see below) |
| `ardas-request` | Ardas | title, description, a **first name only** (letters, no spaces) or `anonymous: true`, consent | 45 days after approval |

- **Ardas requests** collect no phone, email, place or category. The first name has letters only (no spaces, digits or
  symbols), 2 to 30 characters; an anonymous request keeps no name at all. Phone numbers and email addresses in the title or
  description are refused (the words are shown to everyone). The public API never returns a contact or place for one, even if a
  stored file held it, and the app drops them again when reading. The admin reads every request before approving it.
- **Satsang** is public until its date has passed: it ends 36 hours after midnight (UTC) of its date, so it is still shown on
  the day itself anywhere in the world. A new satsang cannot be dated in the past (yesterday is allowed, for time zones) or more
  than 366 days ahead. An admin cannot approve a satsang whose date has gone (edit the date first). The list shows the soonest
  first. Approved satsangs that ended are deleted 30 days later, like other ending posts.
- **Seva** is free service: Kirat has no donations, payments, bookings or family directory, and says so on the screens.
- Businesses, services and requests still never end; jobs still end after 45 days.
- Existing admin editing: the dialog shows the fields of the chosen kind; changing the kind removes fields the new kind does not
  have (a phone number on a post turned into an ardas request is deleted, not kept).
- `GET /api/kirat` also returns `sevaCategories`.

Words on the new tabs are English only (see `WORKER-REPORT.md` for the Punjabi and Hindi drafts that need a native reader).

## Searchable lists, Other, photos and a video link (same switch `feat_kirat`)

- **One line that opens a list.** What you want to post, the category and (on the board) the kind, category and city filters
  are each one compact line showing the choice. A tap opens a sheet with a search box (every word must match; capitals and
  accents do not matter) and the options; a tap on an option chooses it. No blocks of buttons. Code: `src/kirat/Picker.tsx`.
- **Other.** The last row of the kind list and of the category list is Other. It opens a box (2 to 40 characters, no phone
  number or email address) to type your own category, or your own kind of post. The name is kept on that phone at once and
  offered next time on that phone; it is offered to everyone once the admin **approves a post that uses it** (so a name nobody has
  read is never offered). A typed name equal to a listed one becomes the listed one. A kind typed by the person is sent as a
  service with `customType`, listed under Businesses and Services; a category is sent as `other` with `customCategory`. The
  board's category filter offers the saved names too (`custom=<name>`).
- **Saved names in the dashboard.** The Kirat page lists every saved name (category for work, seva category, kind), how many posts
  use it, and a Remove button (with a question first). A removed name is no longer offered; posts that use it keep their words.
- **Photos.** A post can carry up to 4 photos. Each is sent on its own (`POST /api/kirat/photos`, the picture's own bytes,
  `image/jpeg|png|webp`, at most 3 MB, 20 an hour and 60 a day per address). The server checks the file by its bytes, not its name
  or the type it was sent as: a real JPEG, PNG or WebP of 16 to 16000 pixels a side, not animated (SVG, GIF and everything else is
  refused). It is then rewritten **without its hidden data** (where it was taken, the camera, the time; only the turn of the picture
  is kept) and stored as a file beside `kirat.json` under a name the sender cannot pick. A photo is **only shown while its post is
  public**: the address answers 404 for a waiting, rejected or ended post, except to the post's author (their key in the
  `X-Kirat-Key` header, so the change form can show them). A photo no post lists is deleted after 2 hours; photos go when their
  post is deleted, rejected posts are deleted after 30 days, or when the author or admin takes them off. An ardas request has no
  photos or video. The dashboard shows each photo of a post (fetched with the sign-in) and can take photos off or fix the video link.
- **Video link.** Optional: a YouTube or Vimeo link only (any other address is refused). It is kept in one plain form
  (`https://www.youtube.com/watch?v=...` or `https://vimeo.com/<number>`), shown on the post screen with **Watch the video**, which
  opens it in the app's own viewer (`openLink`, never another app) and **Copy video link**, and added to Share.
- No new package: `expo-image-picker` was already a dependency (and a plugin in `app.json`).

## Tests

`npm run test:kirat`, also part of `cd backend && npm test`: `backend/kirat-media.test.js` (Other, saved names, photos, video
links) and `src/kirat/media.test.mjs` (the app agrees; the screens use the pickers), then: `backend/kirat.test.js` (rules, API, admin, expiry, rate limits,
logs), `backend/kirat-qa.test.js` (My posts, owner edit and delete, no contacts in lists, the view limit, pruning while
running, no import or phone collection; see `docs/KIRAT-QA.md`), `backend/kirat-extra.test.js` (seva, satsang and ardas: rules, public shape, approval, expiry by date, reports, admin
edits, rate limit) and `src/kirat/logic.test.mjs` (the app agrees with the server; screens exist and follow the rules).

## Not done on purpose

No payments, no messages inside the app, no accounts (an author manages their posts with the key kept on their
phone; a lost phone means asking for take-down by Report). No import of any kind: every post is typed by its author in the
app; the dashboard cannot create posts, Import all content refuses them, and the app reads no contacts, clipboard or files. Reports do not hide a post by themselves (a stranger could
use that to take a post down); the admin decides.
