# Positive affirmations for Windows (offline)

A small program for Windows 10 and 11. It needs nothing installed and no internet. Nothing is sent anywhere.

**To get it:** Positive affirmations in the app, on a computer, has **Download for Windows**: the server makes the .zip from this folder
(`backend/affirmwindows.js`). The steps people see are in `how-to-start.json`.

**To use:** double-click `Start-Affirmations.cmd`, then press the big **Start**. Keep the files together.

The window has one big Start, the line that is on now, the moving bars of the voice, and five choices: which words (or your own lines),
language, voice, how often, how clear. **More choices** has the rest: which voice and how loud, where on the screen, size, letters, colour,
a soft panel, how long a line stays and how slowly it fades, and music of your own. A change is used at once. There are buttons to put an
icon on the desktop and to **start with the computer**. The settings are kept in `%APPDATA%\SangatSaathiAffirmations\settings.json`.

The voice reads the line in the language chosen (English, Punjabi or Hindi; with English and Punjabi together, the English one). A Punjabi or Hindi line is read only by a Windows voice of that language; when the computer has none, the window says so and the line is only shown. The voice can be: heard (5 to 60 percent), Very soft, Whisper, or **Completely silent**, which moves the line up above what
grown-up ears hear (`Silent.cs`; why and how: `docs/RAKHYA.md`, Completely silent). The window says what it is and that a benefit is not proven.

Safe limits that cannot be changed: a line stays at least 3 seconds, fades take at least 1 second, a new line comes at
least 4 seconds after the last, and the words are never brighter than 40 percent. Nothing flashes. No sped-up sound. Gurbani is never used
as looping text: your own lines with Gurbani marks are left out. No claim is made that it changes the mind or the body.

The same lines as the app (`lines.json`, made by `node desktop/affirmations/make-lines.mjs` from `src/affirmations/words.ts`).
The Punjabi and Hindi lines are first drafts that no native reader has checked yet.

**Test (`.github/workflows/affirm-windows.yml` runs it on a real Windows, and presses every button with `-Shots`):** `powershell -File Affirmations.ps1 -SelfTest` prints `SELF TEST OK`.
Compared with the Android app: `docs/subliminal-compare.md`. It is our own design and code; no other app's text or look is copied.
