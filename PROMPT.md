# Master prompt: build a Sikh companion app with backend and admin dashboard

Paste this to an AI coding assistant.

Note (23 Dec 2026): this is the original brief the app was started from, kept for the record. The app now goes well beyond it: Expo SDK 57, 125 on/off feature switches plus 7 review switches, many more dashboard lists, and the Library, Kirtan library, Sehaj Paath, Learn Harmonium and the TV app. For what exists today, see README.md, docs/FEATURE-SWITCHES.md and docs/OWNER-GUIDE.md. The tabs (Home, Nitnem, Listen, Simran, More), the public endpoints `GET /api/content` and `GET /api/version`, and the sync rules below still match the code.

---
Build an original mobile app for Sikh daily practice, with a backend and a desktop admin dashboard. Do not copy any existing app's name, text, images, icons, audio or layout.

**Mobile app (Expo SDK latest, React Native, TypeScript, expo-router)**
Tabs: Home, Nitnem, Listen, Simran, More. Features: daily Hukamnama; Nitnem banis; Guru Granth Sahib by Ang; a reader with font size, English and Roman toggles, larivaar, auto-scroll, resume position and favourites; radio and kirtan player with background audio; simran counter with daily goal and haptics; sakhis; the ten Gurus; Sikh calendar; Gurdwara finder (OpenStreetMap Overpass); Learn Gurmukhi; baby names; daily Hukamnama reminder notification; dark mode; settings persisted locally.
Gurbani text comes from the BaniDB API with attribution and a local cache. Map the response defensively and show friendly errors.

**Backend**
Small Node server with no heavy dependencies. Public endpoints: GET /api/content (everything plus config and a version number), GET /api/version. Admin endpoints behind a password-based signed token with rate limiting: CRUD per collection (sakhis, gurus, radio, kirtan, events, names, announcements) and GET/PUT config. Validate and trim all input, write files atomically, seed from bundled JSON on first run.

**Desktop admin dashboard**
A single static page served by the backend. Login, a sidebar of collections, table view, add/edit dialog generated from a schema, delete with confirmation, and an App settings page (app name, tagline, accent colour, maintenance banner, one on/off toggle per feature). Works in light and dark mode.

**Sync**
The app fetches /api/content on launch and every few minutes, caches it, and falls back to bundled seed data offline. Hidden features disappear from tabs and menus. Admin changes must show up in the app without a new release.

**Rules**
All written content is original. Audio URLs are supplied by the owner and must be licensed. Provide README, a licensing note, and state plainly what was not run or verified.
---
