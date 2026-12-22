# Kirat (feat_kirat)

Kirat (Gurmukhi: the four letters U+0A15 U+0A3F U+0A30 U+0A24), subtitle "Jobs, Businesses, Services". A community board where
people find work, hire, list a business or a service, or ask for a service. On by default (22 Dec 2026). It is a tile in
More, in "Sikh history and life". Code: `backend/kirat.js`, `src/kirat/logic.ts`, `app/kirat/` (`index`, `[id]`, `post`).

## What people see

- Three tabs: **Jobs** (hiring, or looking for work), **Businesses and Services**, **Requests**.
- Search, and filters for the kind of post, the category and the city. The city list shows only cities that have a live post.
- A post opens to its detail screen: title, kind, category, place, when it was posted, when a job post ends, the description,
  the contact details, **Share** and **Report this post**.
- **Post to Kirat**: kind, title, description, category, city, country, contact (name, phone, WhatsApp, email: at least one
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
- **No private fields in public answers.** A public post has: id, type, tab, title, description, category, city, country,
  contact name, phone, WhatsApp, email, postedAt, expiresAt. Never the status, consent flag, times of creation, reject reason,
  reports or any address. Replies are `no-store` and `nosniff`. Nothing about the author is kept beyond what they typed.
- Request bodies are never logged.

## API

Public (404 while the switch is off):

- `GET /api/kirat`: tabs, types, categories, report reasons and limits.
- `GET /api/kirat/posts?tab=&type=&category=&city=&country=&q=&offset=&limit=`: `{ items, total, offset, limit, cities }` (20 a page, at most 50).
- `GET /api/kirat/posts/:id`
- `POST /api/kirat/posts`: 201 and a thank-you; 400 with `{ error, field }`; 409 for the same post twice; 429; 503 when full.
- `POST /api/kirat/posts/:id/report` `{ reason, note? }`: reasons are spam, wrong, offensive, other.

Admin (dashboard sign-in; the **Kirat** page in the People group):

- `GET /api/admin/kirat?status=pending|reported|approved|expired|rejected|all&type=&q=`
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

## Tests

`npm run test:kirat`, also part of `cd backend && npm test`: `backend/kirat.test.js` (rules, API, admin, expiry, rate limits,
logs), `backend/kirat-extra.test.js` (seva, satsang and ardas: rules, public shape, approval, expiry by date, reports, admin
edits, rate limit) and `src/kirat/logic.test.mjs` (the app agrees with the server; screens exist and follow the rules).

## Not done on purpose

No photos, no payments, no messages inside the app, no accounts. Reports do not hide a post by themselves (a stranger could
use that to take a post down); the admin decides.
