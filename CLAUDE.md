# Project notes for Claude Code

Sangat Saathi: Expo (React Native, TypeScript, expo-router) app + zero-dependency Node backend + admin dashboard (`backend/admin.html`).

- App code: `app/` (screens), `src/` (store, ui, content, api). Backend: `backend/`. Starter content: `src/data/seed/*.json`.
- Design source of truth: the Design canvas (cream #F5EFE4, navy #12303F, marigold #F2B134; Fraunces + DM Sans + Noto Sans Gurmukhi). Follow docs/DESIGN-RULES.md: 48px min touch targets, Gurmukhi line height at least 1.9, no shadows or gradients, no emoji, no streaks, never a sacred symbol as decoration.
- MVP features on by default: Hukamnama, Nitnem, Simran, Sakhis. Everything else is behind `feat_*` flags (see `MVP_ON` in backend/server.js and DEFAULT_CONFIG in src/content.tsx). A feature branch finishes the feature, then flips its flag on.
- Workflow: branch from `develop` as `feature/<name>`, open a PR into `develop`. `main` only gets merges from `develop`. See CONTRIBUTING.md.
- Text boxes: use `TextBox` from `@/keyboard/Keyboard` (same props as `TextInput`), never React Native's `TextInput`; a `Modal` with a text box wraps its content in `KeyboardArea`. See docs/KEYBOARD.md.
- Before committing: `cd backend && npm test` and `npm run typecheck`.
- Never copy text, images or audio from other apps. Gurbani comes from BaniDB. Audio URLs must be licensed. Do not commit secrets or `backend/data/`.
- Unverified: BaniDB response mappers (src/api/banidb.ts) and bani ids (src/data/nitnem.ts). Check against the live API.
