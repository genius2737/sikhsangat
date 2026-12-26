# Positive affirmations for Windows (offline)

A small program for Windows 10 and 11. It needs nothing installed and no internet. Nothing is sent anywhere.

**To get it:** Positive affirmations in the app, on a computer, has **Download for Windows**: the server makes the .zip from this folder
(`backend/affirmwindows.js`). The steps people see are in `how-to-start.json`.

**To use:** double-click `Start-Affirmations.cmd`, then press the big **Start**. Keep the files together.

What you can set: theme (or your own lines), language (English, Punjabi or both), position (top, middle, low, anywhere),
font and size, colour, how faint, seconds between lines, seconds each line stays, seconds to fade, a soft panel behind the
words, a voice that says the line aloud with its own volume, a sound file of your own with its own volume, and **start with
Windows**. The settings are kept in `%APPDATA%\SangatSaathiAffirmations\settings.json`.

Safe limits that cannot be changed: a line stays at least 3 seconds, fades take at least 1 second, a new line comes at
least 4 seconds after the last, and the words are never brighter than 40 percent. Nothing flashes. The voice is an ordinary
audible voice (5 to 60 percent). No hidden, ultrasonic or sped-up sound. Gurbani is never used as looping text: your own
lines with Gurbani marks are left out. No claim is made that it changes the mind or the body.

The same lines as the app (`lines.json`, made by `node desktop/affirmations/make-lines.mjs` from `src/affirmations/words.ts`).
The Punjabi lines are first drafts that no Punjabi reader has checked yet.

**Test (changes nothing on screen):** `powershell -File Affirmations.ps1 -SelfTest` prints `SELF TEST OK`.
Compared with the Android app: `docs/subliminal-compare.md`. It is our own design and code; no other app's text or look is copied.
