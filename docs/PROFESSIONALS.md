# Punjabi and Sikh Professionals (`feat_professionals`)

A directory in More (Sikh history and life) where advocates, doctors, chartered accountants and other professionals list
themselves, and the sangat searches by profession and city. Code: `backend/professionals.js`, `app/professionals/`,
`src/professionals/logic.ts`, the dashboard page **Professionals** (`backend/admin.html`).

- **Register** (app): name, profession (chosen from the list), city, years of experience, languages, phone, registration number
  (bar council, medical council, ICAI and so on), and a box agreeing that everything except the registration number is shown.
- **Nothing shows before approval.** The server stores a new entry as waiting. The public API never returns a waiting, rejected
  or hidden entry.
- **My entry** (app, `app/professionals/mine.tsx`): the server gives a key once, when an entry is sent; the phone keeps it
  (`src/professionals/mine.ts`) and the server stores only its SHA-256. With it the person sees where the entry stands, changes it
  (it then waits for approval again) or removes it for good. Entries sent before 26 December 2026 have no key: the owner
  changes or deletes those in the dashboard when asked.
- **Search**: by name, city or profession, typed in English, Punjabi or Hindi (`backend/searchkey.js`).
- **Not approved**: deleted for good 30 days after Reject.
- **Phone**: only in one entry's own answer (60 an hour per address; visitors nobody names, behind a tunnel without PROXY_KEY, together at most 300 different entries an hour), never in a list page. The registration number is never sent to
  the public: the owner checks it before pressing Approve. This app verifies nobody, and the screen says so.
- **Dashboard** (all of it in the dashboard, nothing needs a code change): approve, reject, hide, show again, edit every field,
  delete (Undo for 24 hours, or "for good"), search, and **edit the list of professions** (English, Punjabi, Hindi per line; a
  profession that still has people cannot be removed). Professions start as advocate, doctor, chartered accountant, engineer, teacher,
  architect, dentist, company secretary, financial adviser, counsellor.
- Stored in `DATA_DIR/professionals.json` (never committed). Request bodies are never logged. Limits for one address in an hour: 5 new
  entries stored, 40 tries (a mistyped form counts only here), 60 phone numbers opened, 60 looks at or changes to one's own entry.
- On by default (`MVP_ON`), in step with `DEFAULT_CONFIG` in `src/content.tsx`. Switched off, the tile is gone and the server answers 404.
- **Still to do by a person**: the Punjabi and Hindi lines are first drafts that no native reader has checked
  (`src/professionals/logic.ts`, and the dashboard's Punjabi in `backend/adminwordspage.js`); an owner decision whether phone
  numbers should be shown at all, and a legal read of the consent wording; try the screens on a phone.
