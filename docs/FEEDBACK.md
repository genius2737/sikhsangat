# Send feedback (`feat_feedback`)

A way for granthi ji and reviewers to suggest changes from inside the app: a Gurbani or text mistake, a kirtan that does not play, a translation, a bug or an idea. The owner reads it in the dashboard's **Feedback** inbox.

**Off by default.** `feat_feedback` is not in `MVP_ON` (`backend/server.js`) and is `'off'` in `DEFAULT_CONFIG` (`src/content.tsx`), with the same `'on'` / `'off'` values as the other switches. Switch it on in the dashboard (App settings, Extras). While it is off, nothing about it shows in the app, `/feedback` says it is not available, and `POST /api/feedback` answers 404 and stores nothing. It also needs the app to be built with a server (`EXPO_PUBLIC_API_URL`).

## In the app

- **More** → Help and about → **Send feedback**.
- A small **Send feedback** link at the bottom of each main screen: Home, Nitnem, a Nitnem bani, Listen, Simran, Hukamnama, Guru Granth Sahib (and each Ang), Sakhis and The Gurus. The link is `src/feedback/FeedbackLink.tsx`; it renders nothing while the switch is off.
- The screen (`app/feedback.tsx`):
  - **What is it about?** Gurbani or text mistake, Kirtan or audio problem, Translation or meaning, Bug, Idea.
  - **Your message**, at most 1000 characters (a counter shows how many are used).
  - **Your name or contact (optional)**, at most 120 characters, only if they would like a reply.
  - A privacy note that says exactly what is sent (below).
  - After sending: a thank-you message, and **Send another**.

## What is sent, and what is not

`buildPayload` in `src/feedback/logic.ts` builds the whole request:

| Field | From |
|---|---|
| `category` | the person's choice |
| `text` | what they typed (plain text) |
| `contact` | what they typed, or empty |
| `screen` | the screen they came from, one of a fixed list (`SCREENS`), else `other` |
| `appVersion` | the app version (`app.json`) |
| `language` | the phone's language, two or three letters only (`en`, `pa`, `hi`); the country part is left out |

Never sent or stored: device identifiers, location, account details, the internet address. The server uses the address only in memory to rate limit, and does not write it anywhere. Request bodies are never logged.

## Server (`backend/feedback.js`)

- `GET /api/feedback`: `{ on, categories, maxText, maxContact }` while on, 404 while off (used by Feature check).
- `POST /api/feedback`: checks everything again (category from the list, message 1 to 1000 characters, contact up to 120; too long is refused rather than cut), keeps plain text only (HTML tags and angle brackets removed, line breaks kept), drops unknown fields, and stores the message in `DATA_DIR/feedback.json` (never committed). Answers 201 with the thank-you message.
- Limits: a body of at most 8 KB; 10 messages an hour and 30 a day from one address (429 after that); at most 5000 messages kept (the oldest Done one goes first).

## Dashboard: Feedback inbox

`/admin` (same sign-in) → **Feedback**. The menu shows the number of **New** messages and a dot for the switch.

- Newest first. Each message shows its status, category, time, screen, app version, language, the text and the name or contact.
- Status buttons: **New**, **Seen**, **Done**. **Delete** removes a message. A copy is kept for 24 hours so that Undo (Changes, or History on this page) can put it back, then it is deleted; tick "for good" when someone asked for the deletion, and no copy is kept.
- Filters by category and by status; counts of new, seen and done at the top.
- **Export CSV**: the messages shown (same filters), UTF-8 for Excel and Gurmukhi. Cells that a spreadsheet would run as a formula start with an apostrophe.
- Feedback is not part of **Export all content** (that file is content to import elsewhere).
- Admin API: `GET /api/admin/feedback?category=&status=`, `GET /api/admin/feedback/export.csv?category=&status=`, `PUT /api/admin/feedback/:id { status }`, `DELETE /api/admin/feedback/:id` (`?forever=1`: no copy for Undo).

## Tests

`npm run test:feedback` (both files below). `node backend/feedback.test.js` is also part of `npm test`.

- `backend/feedback.test.js`: cleaning, limits, the off switch, the inbox (order, statuses, filters, counts, CSV, delete), sign-in required, nothing stored beyond the agreed fields, rate limit, and nothing typed in the server log.
- `src/feedback/logic.test.mjs`: the app's categories and limits match the server, the payload holds only the agreed fields and the server accepts it, the language never includes the country, and every main screen has the link behind the switch.
