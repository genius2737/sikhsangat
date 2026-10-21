# Sangat Saathi

An original Sikh companion app (React Native + Expo) with its own backend and a desktop admin dashboard.

```
sangat-saathi/
  app/            screens (expo-router)
  src/            store, theme, content loader, BaniDB client, reader
  src/data/seed/  starter content, shared by the app (offline fallback) and the backend (first run)
  backend/        server.js (no dependencies) + admin.html (the desktop dashboard)
```

## 1. Run the backend + admin dashboard (desktop)
Needs Node 18+. No install step.
```
cd backend
ADMIN_PASSWORD=choose-a-strong-one node server.js
```
Open http://localhost:4000/admin and sign in. From there you can add, edit and delete sakhis, gurus, radio stations, kirtan, calendar events, baby names and announcements, and under **App settings** switch features on or off, rename the app, change the accent colour and show a maintenance banner.
Data is stored as JSON files in `backend/data/` (back this folder up). Set `DATA_DIR` to move it.

## 2. Run the mobile app
```
npm install
npx expo install --fix      # aligns package versions with your Expo SDK
cp .env.example .env        # set EXPO_PUBLIC_API_URL to your server
npx expo start
```
On a real phone use your computer's LAN address, not `localhost`. Without `EXPO_PUBLIC_API_URL` the app runs on the bundled content.
The app refreshes content on launch and every 5 minutes, caches it, and works offline.

## 3. Deploy for real use
- Host `backend/` on any Node host (Render, Railway, Fly.io, a VPS) with a **persistent disk** for `DATA_DIR`, and put HTTPS in front of it. iOS and Android block plain http in release builds.
- Set a strong `ADMIN_PASSWORD`. Login is rate-limited and tokens expire after 12 hours.
- Build the app with EAS: `npm i -g eas-cli && eas build`. Replace the bundle ids in `app.json` and add your own icon and splash.

## What is not verified
This project was written without being able to install packages or run the app. The backend was run and tested. The app was not type-checked or launched: expect to fix small version or type issues on first run. Check the BaniDB response mappers in `src/api/banidb.ts` and the bani ids in `src/data/nitnem.ts` against the live API.

## Not included on purpose
No third-party audio, images or text is bundled. See CONTENT_LICENSING.md.
