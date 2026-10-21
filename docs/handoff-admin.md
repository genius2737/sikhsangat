# Handoff: feature/admin-dashboard

Scope: everything under `backend/`. Nothing outside `backend/` changed except this file. `MVP_ON`, feature defaults and collection fields are unchanged.

## New endpoints

All admin endpoints need `Authorization: Bearer <token>`. Errors are `400 { error, field? }`, where `field` is the field key when validation fails.

| Method | Path | Body | Returns |
|---|---|---|---|
| `GET` | `/api/admin/stats` | none | `{ version, counts: { <collection>: n }, config }` |
| `PUT` | `/api/admin/:collection/order` | JSON array of every id in the new order | the reordered rows. Only for `gurus`, `radio`, `kirtan`. 400 if any id is missing, duplicated or unknown |
| `GET` | `/api/admin/export` | none | `{ format: "sangat-saathi-content", exportedAt, version, config, collections: { <collection>: rows } }` |
| `POST` | `/api/admin/import` | an export file (limit 20 MB) | `{ ok, counts, config: bool }` |
| `POST` | `/api/admin/logout-all` | none | `{ ok }`. Rotates the signing secret, so every token stops working, including the caller's |

`GET /api/admin/schema` also returns `mvpOn`, `orderable` and `collectionFeature` now. The existing keys are unchanged.

Import rules:
- Every row goes through `clean()`, the same rules as normal saves. Unknown fields are dropped.
- Ids are kept if they match `[A-Za-z0-9_-]{1,40}`; otherwise a new id is made. Duplicate ids are rejected.
- `config` goes through `cleanConfig()`.
- Everything is validated before anything is written, so a bad file changes nothing.
- Collections missing from the file are left alone. Config is replaced only if the file has a `config` key.
- An unknown collection name is rejected.

## server.js structure changes (for other branches)

- **`ORDERABLE`** and **`COLLECTION_FEATURE`** are new maps right after `SCHEMA`. If your branch adds a collection, add it to `COLLECTION_FEATURE` (to get a status dot in the sidebar) and to `ORDERABLE` if the app shows it in stored order. I kept them out of the `SCHEMA` entries so your field edits won't conflict with mine.
- **`saveConfig(input)`** is split. **`cleanConfig(input)`** validates and returns the object; `saveConfig` calls it and writes. Same behaviour as before.
- **`fieldError(key, msg)`** builds validation errors. `clean()` and `cleanConfig()` use it, and the top-level catch adds `field` to the 400 response. New validation rules should use it so the dashboard can show the error next to the right field.
- **`clean()`** now rejects a body that isn't an object (`Expected an object`).
- **`body(req, limit)`** takes an optional size limit. Parse errors now return `Invalid JSON` instead of Node's message, because that message quotes the input, which might be a password.
- **`SECRET`** is now `let`, and **`rotateSecret()`** replaces it and `data/.secret`.
- **`newId()`** helper. POST uses it as well.
- **`sendAdmin(res)`** serves `admin.html` with a per-request CSP nonce added to `<script>` tags, plus `X-Frame-Options: DENY`, `nosniff`, `no-referrer` and `no-store`.
- Route order in the admin block: login, then the auth check, then `logout-all`, `schema`, `stats`, `config`, `export`, `import`, `:collection/order`, then the existing collection CRUD.

## admin.html notes

- Single static page, no build step, and no inline `on*=` attributes (the CSP would block them). Attach handlers from the script.
- `FEATURE_INFO` near the top of the script holds the one-line descriptions on App settings. When a branch adds a `feat_*` flag, add a line there. Flags without one still show, just with no description.
- MVP vs Extras grouping comes from `MVP_ON` (via `schema.mvpOn`). Flipping a flag into `MVP_ON` moves it to the MVP group automatically.
- Any config field whose options are exactly `on`/`off` shows as a switch. Other config fields show in Branding.
- The table shows the first three non-textarea fields of a collection.
- The theme choice is kept in `localStorage`; the token stays in `sessionStorage` as before.

## For the app (no change needed)

- The app can show `gurus`, `radio` and `kirtan` in the order `/api/content` returns them. The admin controls that order now.
- `/api/content` and `/api/version` are unchanged. A reorder or import bumps `version` like any other save, so the existing refresh picks it up.

## Verified

- `cd backend && npm test`: 39 checks pass. There are new ones for every endpoint above, plus field errors, no echo of bad JSON, the CSP header, rate limiting, and a check that passwords never show up in server logs.
- `npm run typecheck` passes.
- Headless Chrome run, using a throwaway script outside the repo, at 1400 px and 600 px, light and dark:
  - login
  - add with field errors, the unsaved-change guard on Escape, and save with Ctrl+Enter
  - a server-side URL error shown next to its field
  - search, and sorting both directions
  - reorder with the up and down arrows (checked against the API)
  - delete with confirmation
  - export download, then importing that file back
  - a rejected import that leaves content unchanged
  - App settings: grouping, the live accent preview, the guard when leaving with unsaved changes, and saving
  - sign out everywhere

  No horizontal page scroll at either width, and no CSP violations or script errors.
