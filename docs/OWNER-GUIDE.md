# Owner guide (plain English)

This guide is for the owner of Sangat Saathi. You do not need to be a programmer to follow it. Every command here was
checked against the code on 23 Dec 2026. Where something could not be checked, it says so.

## 1. The three parts

- **The phone app** (and the same app as a website). It shows Gurbani, Nitnem, Simran, kirtan and the rest.
- **The backend.** A small program on a computer or server. It keeps the content lists and the feature switches, and
  sends them to every phone.
- **The dashboard** at `/admin`. A web page served by the backend, where you change the content and the switches.

Phones ask the backend for new content when the app opens and every 5 minutes after that. A change you save in the
dashboard reaches phones within about 5 minutes, with no new app release. With no backend set, the app runs on the
content that ships inside it.

## 2. Start the backend on your PC

You need Node.js 22 (version 22.18 or newer) installed. Open **PowerShell** and type these three lines, one at a time.
Change the folder to where the project is on your PC, and choose your own long password:

```
cd "<your project folder>\backend"
$env:ADMIN_PASSWORD = "a-long-password-only-you-know"
node server.js
```

When it works, the window says:

```
Sangat Saathi backend on http://localhost:4000  (dashboard: /admin)
```

Leave that window open. Closing it stops the backend. To stop it on purpose, click in the window and press Ctrl+C.

Good to know:
- If you skip the password line, the password is `change-me`, and the dashboard then lets you sign in only from this
  same PC. That protects you if you forget, but always set a real password on a server.
- All your content and switches are saved as files in the `backend\data` folder. **Back this folder up.** It is never
  put into git.
- If port 4000 is busy, add `$env:PORT = "4001"` before `node server.js`, and use 4001 in the address below.
- Other settings (the AI key for Ask Sangat Saathi, push keys, audio folders) are listed in `.env.example` with a
  short note each. The backend does not read that file: you set them the same way as the password.

## 3. Open the dashboard

1. With the backend running, open a browser on the same PC.
2. Go to **http://localhost:4000/admin**
3. Leave the name empty and sign in with the password you chose. A sign-in lasts 12 hours. After 10 wrong passwords the
   device that typed them waits up to 15 minutes. A browser you have signed in with before is never kept out by others.

What you can do there:
- **Overview** (the first page): which lists fail to play in the app and how often, recordings that are missing on the
  server (Sehaj Paath among them), and what waits for you.
- **Helpers** (under App; only you see it): make a name and password for each person who helps you. They sign in with
  both. Nobody can read a password back, so set a new one if it is forgotten. Your own password stays as it is.
- **Changes**: who changed what, and when, with **Undo** for the lists, the settings, Seva points, Kirat, news, feedback,
  the welcome texts and imports. Right after a change, Undo also shows at the foot of the page for one minute. **History**
  on the pages of points, Kirat, news, feedback and welcome texts opens Changes for that page, or for one post, message or
  news item. If somebody changed the same thing again since, Undo changes nothing and says so. What a person wrote (a
  deleted message, a Kirat post, a photo, a nickname) can be put back for 24 hours, then the copy is deleted; tick "for good" when
  somebody asked you to delete it, and no copy is kept. What people change or delete themselves cannot be undone here. An
  alert that went to phones cannot be taken back. Of large imports the last 10 can be undone.
- **Text size** and **Language** (foot of the menu). Punjabi is ready for the Review queue page only, as a draft.
- **Content lists** (left menu): add, edit or delete sakhis, Gurus, radio stations, kirtan, calendar days, baby
  names, announcements, Learn and Harmonium content, official links and more.
- **App words** (under Names): change any word the app shows, in English, Punjabi or Hindi, the names of the Granths and
  banis among them. The original stays beside yours, with **Back to the original**. See docs/APP-WORDS.md.
- **App settings**: the feature switches (see section 5), the app name, the accent colour and a maintenance banner.
  Press **Save settings** after a change. Only what you changed is saved, and you are told when somebody else changed the
  same setting meanwhile.
- **Feature check**: one row per switch, with a live test of what a phone would get (OK, Empty, Off or Error).
- **App screens (Preview)** and the **Preview** button on each row: see an item the way the app shows it.

## 4. Rebuild the preview

There are two kinds of preview.

**a. The shared preview (the link you send to reviewers).** It is made by PowerShell scripts that sit next to the app's
data, outside the project folder: `update-preview.ps1`, `preview-refresher.ps1` and `preview-common.ps1` in
`I:\Gurbani App Data` (docs/PREVIEW-AUTO.md). To rebuild it by hand, open PowerShell in that folder and run:

```
.\update-preview.ps1
```

It takes the newest code, adds every open pull request that still passes the checks, builds the website, restarts the
preview (backend on port 4001, website on port 8090, public links) and writes `PREVIEW-LINK.txt` (the links and that
run's dashboard password) and `PREVIEW-READY.md` (what went in, and what was left out and why). If the build fails,
the old preview keeps running. `-LocalOnly` skips the public links. `preview-refresher.ps1` does the same every 8 hours.

*Not checked by this guide:* those scripts are outside the project, so their exact place and options were taken from
docs/PREVIEW-AUTO.md and could not be opened from here. Note that `scripts/autostart/autostart.config.json` also names
`I:\Gurbani App Data`, while this copy of the project is on `L:`.

**b. A quick look on your own PC.** In PowerShell, in the project folder (not `backend`):

```
npm install
npm run web
```

Then open http://localhost:8082. To have it use your own backend, first copy `.env.example` to `.env` and set
`EXPO_PUBLIC_API_URL=http://localhost:4000`.

## 5. The feature switches (`feat_...`)

Every feature has a switch in **App settings**. There are three kinds:

- **On / off switches** (125). 64 are on by default. They are listed under **MVP features** and **Extras**.
- **Review switches** (7, for example Historical Gurdwaras and Sikh terms). Their values are `review`, `on` and `off`.
  `review` means: shown only on the preview server (started with `REVIEW_BUILD=1`), never to the public. Set `on`
  once you have approved the section.
- **Always on** (6 link switches, so every link plays or opens inside the app). They cannot be switched off.

How to change one:
1. Open **App settings**, flip the switch, press **Save settings**.
2. Phones show the change the next time they refresh (when the app opens, or within 5 minutes).
3. Switching a feature off only hides it. Nothing anyone saved on their phone is deleted.

One thing to watch: when you press **Save settings**, every switch is written to `backend\data\config.json`. After that,
your saved values win, even if a later code update changes a default. So after an update, check App settings for
features that are now meant to be on (for example Listen, Radio and Library, on by default since 20 Dec 2026).

Many switches only matter when their main section is on. For example, the Harmonium shabads do nothing while Learn
Harmonium is off. The full list, with each default and what it does, is in docs/FEATURE-SWITCHES.md.

## 6. What is finished (on by default)

These are built, covered by automated tests, and switched on:

- Hukamnama, Nitnem (with Ardas at the end), your own Amritvela routine, Simran with a daily goal.
- Sakhis, the ten Gurus, Sikh History.
- Guru Granth Sahib by Ang, Sehaj Paath (Giani Mehnga Singh), Gutkas and Pothi Sahib, every bani BaniDB lists, a
  sections pane in each reader.
- Listen: Radio (official streams and players), Kirtan, the Library (SikhLive.com), the Kirtan library by raga and
  ragi, Katha, Videos and Paath audio. Every link plays or opens inside the app.
- Kirtan karaoke tools: tune guide, sing after the ragi, slower practice, music only, practice log.
- Learn Gurmukhi letters with sounds and the Painti Akhri chart.
- Gurdwara finder (OpenStreetMap), Baby names (with today's Hukamnama letter).
- Pangti of the day, the Today block on Home, calendar reminders, the Gurbani alarm, the Credits page, and a side
  menu on wide screens.

Gurbani text always comes from BaniDB. On 23 Dec 2026 the live BaniDB check (`node scripts/check-banidb.js`) passed
for every screen it covers and for all 8 Nitnem banis.

## 7. Built, but off until someone checks them

| Feature | Switch | What it waits for |
|---|---|---|
| Calendar | `feat_calendar` | Dates confirmed with your Gurdwara committee and marked Checked in the dashboard |
| Learn Gurmukhi / Punjabi (whole section with games) | `feat_games` | A Punjabi speaker checks the words, sentences and passages |
| Family tree | `feat_familytree` | A Punjabi speaker checks the relation names |
| Learn Harmonium | `feat_harmonium` | The real-phone checklist in docs/HARMONIUM.md |
| Positive affirmations (affirmations) | `feat_affirmations` | Your decisions in docs/AUDIT-FOLLOWUP.md (background sounds, Silent mode) |
| Hear your lessons (before: Voice Tutor) | `feat_voice` | A native Hindi reader checks the scripts |
| Ask Sangat Saathi | `feat_ask_ai` | An AI key (`ASK_AI_KEY`) on the server; hidden in the app without it |
| News | `feat_news` | Your review. Its alerts (`feat_news_alerts`) are on already and start with News; nothing to set up |
| Today's Hukamnama with SGPC audio | `feat_daily_hukamnama` | Your review, and asking SGPC for permission to link their audio (docs/DAILY-HUKAMNAMA.md) |
| Accounts, Points, Feedback, Welcome tour, Search, Kirtan Pothi and others | see docs/FEATURE-SWITCHES.md | Your review |

## 8. Not tested on a real phone

No test on a real phone or tablet has been recorded for this app. Everything was checked with automated tests and in
a web browser on a PC. These parts behave differently on a phone and still need a person with a phone to try them
(the checklist is docs/PHONE-TEST.md, and a test APK is built with `eas build --platform android --profile preview`):

- Audio that keeps playing with the screen off, and the lock-screen controls.
- Notifications: calendar reminders, the Gurbani alarm, the Pangti of the day reminder.
- The location question in the Gurdwara finder.
- The microphone: Listen to me, Sing along, recording letters, karaoke recording, export and the share sheet.
- Learn Harmonium: many fingers at once, delay between key and sound, playing sideways.
- Radio from SGPC (its certificate fix works only in a built app, not in Expo Go).
- Save for offline and the download manager.
- The splash screen, and the in-app keyboard (off by default).

## 9. Standing weak spots

Things that are known and not yet fixed. None of them is hidden; each is written down in the docs named.

1. **No phone test yet** (section 8).
2. **Punjabi and Hindi words not read by a native speaker.** The Punjabi and Hindi words on the main screens are on,
   but nobody who reads them natively has checked them yet. The same goes for the Learn content and translated titles
   (docs/AUDIT-FOLLOWUP.md, H4).
3. **Permissions not yet on file.** Radio stations and official link rows say "owner to ask". The written proof from
   Amritvela Trust and GurmatVeechar.com (Sehaj Paath) is not in the project (CONTENT_LICENSING.md).
4. **Calendar dates are not confirmed**, so Calendar stays off (docs/AUDIT-FOLLOWUP.md, M12).
5. **Docker is untested.** No recorded check has built or run the Docker files. Use `node server.js` until someone tries
   Docker on a test server.
6. **Three test files fail on this Windows PC** but not because of the app: the files were checked out with Windows
   line endings, and one test builds a file path in a way Windows does not accept. Details and the fix are in
   docs/NEEDS-HUMAN-docs.md.
7. **The BaniDB check script is out of date**: it still expects 7 Nitnem banis and prints one FAIL, because Ardas made
   8. The BaniDB data itself passed.
8. **The two known-failing browser checks** for karaoke playback pass now (26 Dec 2026), so `scripts/ci/known-failing.json`
   is empty.
9. **A Khanda drawing is shown on Home and on the Guru pages** (public domain, credited). The project rules say "never
   a sacred symbol as decoration". Please decide whether it stays.
10. **Two colours for the dark navy text**: the code uses #12303F and DESIGN.md says #172A3D. Please say which is right.
11. **Branches**: GitHub now has only `gurbani-consolidated` as the main branch. The old `develop` and `main` are gone,
    while CONTRIBUTING.md still describes them.
12. **Library artist names**: some "artists" are really Shabad titles and need the right ragi (docs/AUDIT-FOLLOWUP.md,
    M5). Harmonium shabad notes are marked "to be checked by a teacher".

## 10. Where to read more

- README.md: the short technical overview.
- docs/SETUP.md: installing the tools once.
- docs/FEATURE-SWITCHES.md: every switch.
- docs/DEPLOY.md: putting the backend on a real server with HTTPS.
- docs/PHONE-TEST.md: building a test APK and the phone checklist.
- docs/AUDIT-FOLLOWUP.md: the questions only you can answer.
- CONTENT_LICENSING.md: where content comes from and what permission each source needs.
