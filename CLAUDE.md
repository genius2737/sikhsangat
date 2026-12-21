# Project notes for Claude Code

Sangat Saathi: Expo (React Native, TypeScript, expo-router) app + zero-dependency Node backend + admin dashboard (`backend/admin.html`).

- App code: `app/` (screens), `src/` (store, ui, content, api). Backend: `backend/`. Starter content: `src/data/seed/*.json`.
- Design source of truth: DESIGN.md and `src/theme.ts` (cream paper #F5EFE4, soft gold #E3C06E, deep navy ink #172A3D; night navy dark mode; Tiro Gurmukhi + Mukta Mahee + Mukta, bundled in assets/fonts). Screens take colours, type, space and motion from `@/ui` / `@/theme`, icons from `@/art/Icon`, pictures from `src/art`. Follow docs/DESIGN-RULES.md: 48px min touch targets, Gurmukhi line height at least 1.9, no gradients, one calm shadow only for floating sheets, no emoji, streaks only as the gentle lit diya of docs/DESIGN-RULES.md, never a sacred symbol as decoration.
- Imagery: no figurative Guru imagery and no picture of any Sikh historical figure. Devotee (faceless, heads covered, respectful), architecture and object illustrations are allowed in the one fine-line style of `src/art` (see DESIGN.md, Illustration). Never Guru Granth Sahib Ji as a decorative object.
- MVP features on by default: Hukamnama, Nitnem, Simran, Sakhis. Everything else is behind `feat_*` flags (see `MVP_ON` in backend/server.js and DEFAULT_CONFIG in src/content.tsx). A feature branch finishes the feature, then flips its flag on.
- Workflow: branch from `develop` as `feature/<name>`, open a PR into `develop`. `main` only gets merges from `develop`. See CONTRIBUTING.md.
- Text boxes: use `TextBox` from `@/keyboard/Keyboard` (same props as `TextInput`), never React Native's `TextInput`; a `Modal` with a text box wraps its content in `KeyboardArea`. See docs/KEYBOARD.md.
- Before committing: `cd backend && npm test` and `npm run typecheck`.
- Never copy text, images or audio from other apps. Gurbani comes from BaniDB. Audio URLs must be licensed. Do not commit secrets or `backend/data/`.
- Unverified: BaniDB response mappers (src/api/banidb.ts) and bani ids (src/data/nitnem.ts). Check against the live API.
