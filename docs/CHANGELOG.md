# Changelog

## Small things that were missed (3 January 2027, `job-fx`)

- **Completely silent says the same everywhere.** The short words under it said that grown-up ears do not hear it and that children and pets hear only something faint. They now say what the warning says: most adults do not hear it;
  children, young people, dogs and cats may, pets often clearly; the phone at least 1 metre from everyone, 2 at night, never under a pillow; stop if anyone hears it or feels unwell; no study has shown that it helps. Sankat Mochan
  Shabad, Positive affirmations, their slides and the Windows program. The sound itself is unchanged.
- **The Hukamnama is asked for from 05:30 IST**, before the reminder of 06:00 rings; the later tries stay. While SGPC or BaniDB still has yesterday's, nothing of it is used.
- **Audio clean and the older Hukamnama timing script use `L:\Gurbani App Data`**, no folder on C: or D:. Audio clean makes its folder for the recordings the first time.
- **Tests:** thirteen test files that nothing ran are in the list now, and `scripts/ci/listed.test.mjs` fails when a test file is in no list.

## Sankat Mochan Shabad: each shabad once (2 January 2027, `job-sm`)

- **The same shabad no longer stands two, three or four times in a list.** Under a need, in search, in My paath and in Saved it is there once, with what it is read for; the numbers count it once.
- **Its page has every need and every way of reading**, each with its book and number. The others stand behind one line, "Other ways of reading", so that Play stays near. The person presses the one they do; the repeat, the count and the reminder follow. Nothing was taken out: old links,
  counts, goals, reminders and hearts stay. The collections keep their book's own numbers and order.
- A reminder of Prabh Kai Simran opens its shabad when it is pressed; it opened the first page before.

## No buttons to the page a recording came from (31 December 2026, `duet/easier-learning`)

- **Taken out everywhere, at the owner's word:** "Open the page it came from" and "Open on site" in the player, the site sign on the small player, and "Open original page" under the Library's
  recordings. Live radio has nothing left under More options, so that button is not there for a station. Every source is named on the Credits page, with Sikh-History.com, Meditative Mind
  and the channels of the Granth recordings added.
## More: what you open most comes first (31 December 2026, `job-r`)

- **You open most.** A part of the app that a person opens three times moves from its group to the top of More, the most used first, at most six. It counts from Home, Search and links too, not on Back, a
  reload or inside the same part. An ended habit sinks again. Counted on the device only and never sent; Settings, Text size and appearance, clears it. Until then More is as it was. Switch: `feat_more_used` (on).

## Positive affirmations in Punjabi and Hindi (31 December 2026, `duet/easier-learning`)

- **All 100 ready lines are in Punjabi and Hindi**, and a Punjabi or Hindi page shows and speaks them in that language. A phone without such a voice says so and shows the line. Lines a person wrote are never changed.
  In the dashboard: App words has every line, the owner's own lines have a Punjabi and a Hindi box, and the preview has a language choice. The Windows program has Hindi too. Drafts until a native reader has checked them.

## Baby names: meanings in Punjabi and Hindi (31 December 2026, `duet/easier-learning`)

- **All 1,018 names have a short meaning in Punjabi and in Hindi.** The list, the name page, sharing and Search show it in the app's language, with where the name comes from, and a search for ਬਹਾਦਰ or
  बहादुर finds the names that mean it. In the dashboard each name has both meanings to edit. A running server fills them in by itself at its next start. Drafts until a native reader has checked them.

## How this works, on every page (30 December 2026, `duet/easier-learning`)

- **One press on "How this works"** at the top of a page opens slides that move by themselves: each shows one button of the page, a finger that presses it, and what happens, in English, Punjabi
  and Hindi: 145 pages, about 1,000 slides. Stop, back, next and "See it again" are there. Afterwards the question mark in the top bar opens the same. Drawn by the app, so there are no picture files. Switch: `feat_howto` (on).
- **"See how the app works" on Home**: a video of the whole app inside the app, in Punjabi, Hindi or English. Nothing shows until the three YouTube links are in the dashboard (App settings). See
  docs/HOW-THIS-WORKS.md.

## Android 1.0.17, build 20 (29 December 2026, `duet/apk`)

- **Drop-down lists on Android showed only the last choice** once that one had been picked (all lists of the app). Every choice is there again.
- **Sankat Mochan**: four boxes (Times, Repeat with, Speed, How loud) in place of the crowd of buttons; anything changed while it plays goes on from the same place. Reminder: one switch, then Time and Day.

## Extra and double buttons (29 December 2026)

- **One button for each thing on a page.** Taken out, each because another on the same page does the same: the gear on More (Settings has its tile), View all on Home (More and Nitnem are
  tabs), the bani in Nitnem now that the picture's button already opens, the All recordings tab of the Kirtan library (See all recordings stays), Back inside the Kirtan library and
  SikhNet Play where the top bar has the arrow, Post in an empty Kirat list, the lower Back to today's of an earlier Hukamnama, and in Learn Gurmukhi and Learn Harmonium the second
  Practice what I missed, placement check, Open the shabads, Play the harmonium and Start level. No page, feature or switch is gone.

## Meditative Gurbani (29 December 2026)

- **A new page, Meditative Gurbani**, in More and on Listen: 70 calm recordings in five folders (Naam Simran, Mool Mantar, Japji Sahib by pauri, Shabads for peace, Shabads of protection and praise). They
  play inside the app in YouTube's own player. 49 of the owner's own recordings (simran, Mool Mantar, shabads) stand in four more folders as plain sound. Dashboard list: Meditative Gurbani: recordings. Switch: `feat_meditative` (on).

## Letters and meanings (29 December 2026, `work-e`)

- **The Gurmukhi is back** on phones where a slip had hidden it: once, by itself, with the other choices kept. Pressing Gurmukhi no longer hides it without asking.
- **Shahmukhi is taken out**; the letters are Gurmukhi, Hindi letters and **English letters** (called Roman before). The buttons **All three** and **None** are gone.

## Lists that scroll, and paath audio with the Granths (29 December 2026, `work-a`)

- **An open drop-down list always fits in the window and scrolls to its last row**, by wheel, scrollbar, finger and keys, also while a search is typed. On a page that is itself
  a long list, it had no scroller on the website (`src/page/Modal.web.tsx`). The arrow keys, End and Enter work from its search box too.
- **Library artists** stand on their page, with a search box above when there are many, in place of one closed box.
- **More**: Paath audio, and Nitnem and Paths, are in Gurbani and reading. The Library (katha, dhadi, Sikh songs) is a row of the Kirtan library and of Listen. No switch or address changed.

## Android 1.0.9, build 12 (28 December 2026, `duet/apk`): more sakhis, the raags, Share

- **20 more sakhis of Guru Nanak Dev Ji** (s37 to s56, 56 in all), in English, Punjabi and Hindi, in our own words, each with its source. All wait for the owner in the Review queue.
- **Raags and their Angs** on the Guru Granth Sahib screen: all 31, one tap opens the first Ang.
- **Share** on every Know Sikhi page and on every picture (a picture is shared as its own page on Wikimedia Commons, with its maker and licence).

## Android 1.0.9, build 11 (28 December 2026, `duet/apk`): Know Sikhi, 63 pages

- **Know Sikhi** (Sikh History): short pages about people, places, beliefs, practices, days, history and books, each with a line that says it all, facts at a glance, the
  years and short parts. In English, Punjabi and Hindi, in our own words, with sources. All wait for the owner in the Review queue. Switch: `feat_topics`.
- **Names in our own texts open a card** over the page (a picture, a line, "Open the full page"), on Gurdwaras, Gurus, personalities, questions, About Sikhism and sakhis.
  Never in Gurbani, and only to a page of this app that is approved.

## Android app 1.0.9 (27 December 2026, `duet/apk`): what other Sikh apps had and we did not

- **Ask Sangat Saathi, free.** Type or speak any question about Sikhi in English, Punjabi or Hindi (also Punjabi in English letters). The answer is found on the phone, in the words of the app's own approved pages, with the page and its sources. No key, no cost, nothing sent. It says so when it has no answer. Switch: `feat_ask_pages` (on).
- **Everyone sees at once:** Gurbani in **Shahmukhi letters** (BaniDB's own, chosen under Letters and meanings); the **Dasam Bani list** with 16 banis in place of 3, each
  page opened on BaniDB; **Listen to simran** on the Simran page (SikhNet's Simran channel, already in Radio); a **clearer order** of More, Explore on Home and More to listen.
- **Waiting for the owner in the Review queue** (nothing shows until it is approved and its switch is on): 18 new sakhis (s19 to s36); facts about each Guru; 24 pictures
  (ten old paintings of the Gurus, fourteen photos of Gurdwaras, each with its maker and licence); 23 common questions; 18 stops of the journeys of Guru Nanak Dev Ji with a map.
- **The prominent shrines** (owner's list of 27 December): 12 of 14 were there; Sri Darbar Sahib, Dera Baba Nanak and Gurdwara Sri Hemkund Sahib are new and wait too. On Historical
  Gurdwaras an opened one now shows its photo (once approved) and leads to the page of its Guru. The five Takhts as a group: the switch `feat_panj_takht`, still off.
- A sakhi can be **heard** when a recording is added in the dashboard with the name of its reader. Never a computer voice.
- The server sends the pictures itself (`backend/pictures.js`): a phone never asks another site. New Punjabi and Hindi lines are drafts for a native reader.
- Old and new order side by side, and where each part is: docs/SIKH-WORLD-GAPS.md, last section.

## Android app 1.0.8 (27 December 2026, `duet/apk`): Speak Punjabi

- **New in Learn Gurmukhi / Punjabi:** ten short lessons to learn to talk: meeting someone, home, not understanding, family, tea, shop, the way, phone, my day,
  inviting. Hear a line, say it, hear yourself, say it from its meaning, change one word, then a small talk. Hard lines come back the same day.
- Free and on the phone: its own Punjabi voice and the recorder the app already had. Nothing a person says is sent or marked by a computer.
- Dashboard: **Learn: speaking lines** holds all 144 lines, each waiting for a Punjabi speaker. Switch: `feat_speak`. See docs/SPEAK-PUNJABI.md.
- All ten lessons were pressed through in a real browser, in three languages (`npm run test:speak-web`). Free version only, by the owner's choice: no paid voice and no AI tutor.

## Android app 1.0.7 (27 December 2026, `duet/apk`)

- **Previous pressed twice** on the lock screen, a headset or in the app always goes to the recording before. On a slow or locked phone the second press could
  start the same recording once more: two presses that reached the app late and together were taken for one press sent twice (seen on the Android 16 emulator,
  once in nine tries), or the player's new place had not arrived yet. The phone now says when each press was made.
- **Learn Harmonium:** some keys could stay silent after a few harmonium pages, or right away with the drone on. Android gives an app 40 sound tracks, and the 37
  waiting keys of every page opened before still held theirs. Now 24 keys wait, the others get their sound when pressed, and leaving a page frees all at once.
  The same freeing for the drone page and the recorded letters.
- The phone check presses Previous on the lock screen, and Off for the background voice, three times instead of once.
- **TV app:** the limit of three words in a second is counted from the moment a word is really on the screen, so it also holds on a slow TV when a speed is
  forced far too fast. The three speeds a person can choose (a word every 4.5, 7 or 10 seconds) were never near it.

## Android app 1.0.4 (27 December 2026, `duet/apk`): after the checking round

Every button on 226 pages of the joined app was pressed in a browser (23,303 presses), and two reviewers who had not written it read the changes. Fixed:

- **Directions** to a Gurdwara read the location only after a press, never from an address or a reload.
- **Kirtan library:** every source on screen is credited at the end of the page, and the player names it for every kind of recording.
- **Guided play** in Learn Harmonium led to a missing page; it opens the exercises.
- **Sidh Gosht:** "Go to" opens the right pauri in the Granths reader.
- **The reader's bar** keeps its words in Punjabi and Hindi on a phone. The largest text size no longer cuts words on eight pages.
- **Family tree:** a wrong date is shown instead of Save doing nothing. **Kirat:** the time can be written in Punjabi and Hindi words.
- Reminders name the day in the reader's language; a search in Saved no longer hides things after its box is gone; pages with nothing published are not offered.

## Android app 1.0.3 (27 December 2026, `duet/apk`): the four jobs joined

The easier app, the easier learning pages and the recordings for the Vaaran and the Granths (three parts below) are joined with the Android work. Found on the
emulators and fixed:

- **Learn Harmonium could close the app on a phone:** forty waiting keys each kept about 4 MB of sound ready. A key repeats its sound only while it is held now.
- **The background voice** still came back when kirtan was paused within a second or two. After anything but a call or a spoken direction it now waits for Play.
- **A call did not stop the recording after a jump** (Back, Forward, the bar) or a slow moment: the sound was given back to the phone and not asked for again.
- **Turn off in the background voice's notification** said "Stop", in English, once the voice had started, and Pause was English too. The app's own words stay now.
- **A search box held the page still** when the thumb that scrolls started on it (Android 14 and 16): its text needed a little more room than the box had, so the box scrolled instead.

## Android app 1.0.2 (27 December 2026, `duet/apk`)

The first full Android builds were used on emulators (Android 12, 14, 16). Faults found there and fixed: kirtan, paath and radio
went on through a phone call once they had been paused and played again from the lock screen or a headset (the phone was not asked
for the sound); the background voice came back by itself when kirtan was paused; and **Turn off** was missing in its notification
on Android 13 and newer. A push to `duet/apk` builds the APK on GitHub and opens every page of the app once
(`scripts/phone/screens-check.mjs`). Tried on emulators, not on a real phone.

## The whole app made easier to use (27 Dec, `duet/easy-to-use`)

What people came for stands first on every page; the seldom used choices are behind one row. No feature, switch or saved data was removed. New Punjabi and Hindi are drafts.

- **Gurdwaras:** one press for those near me, a city box that stays, one Directions button on each card. The location is read only after a press.
- **Home, Settings, search, the tour:** fewer choices at once, plain words, Next always visible, a question before a reset. Easy mode's Home says how to get back.
- **Reading:** Text size first in the bar, the rest under More; the next bani or Ang at the end of one; Go to pauri; empty lists and bad links offer a next step.
- **Listening:** one large live kirtan card, five daily controls in the player, Sing along for karaoke, plain titles, Continue listening plays with one press.
- **Calendar, Simran, names, family tree, affirmations, News, Kirat, Professionals:** passed days fold away, Undo after a delete or a new start, the list before the notes, forms that say what is missing.

## Recordings for the Vaaran and the Granths, waiting for approval (27 Dec, `duet/vaar-audio`)

No switch was changed, and nothing new is shown in the app until the owner approves it.

- **New dashboard list, Vaaran and Granth audio:** 223 recordings found for texts that had none: Bhai Gurdas Ji's Vaaran 1 to 40 by two readers, every page of
  Dasam Bani, Bhai Nand Lal Ji, the Rehatname and some banis. All pending. Play, Preview, Approve, and "Approve these N" for one voice at a time, with Undo.
- **In the app** an approved one stands above its text and in Paath audio, says when it is sung or not the whole text, and plays inside the app.
- **Paath audio rows:** the player now names the recording and its reciter; a direct audio address has the Play mark and no longer says there is no player.
- New starter recordings reach a server that already has data by themselves, always pending. A dashboard list with long filters no longer runs off the page.
- docs/PAATH-AUDIO.md, docs/bani-audio-missing.md, docs/BANI-RECORDINGS.md; `npm run test:granth-audio`. New Punjabi and Hindi are drafts for a native reader.

## Learn Gurmukhi / Punjabi and Learn Harmonium made easier (27 Dec, `duet/easier-learning`)

No lesson, game, switch or saved progress was removed or changed. All new Punjabi and Hindi are drafts for a native reader.

- **One next step** on both homes: a large card with one button. The steps stand in parts that open, and everything else is in one row, More practice.
- **Gurmukhi lessons:** the letter large, Hear it, and a small question to try at once under every letter, vowel sign, sign and word page (not marked). Back and Next never move; long text waits behind Read more. Never on the Gurbani steps.
- **Harmonium lessons:** hear it, see the keys, then play, with the buttons just above the keyboard. The app offers to play it again slowly after four slips.
- **Letters page:** the 35 letters come first and a tap plays the letter; scores and sharing are lower down.
- **Other pages** (30-day course, tutor, exercises, playing, missed notes, Painti Akhri, levels, placement, progress): the button to begin comes first, long notes later.
- **Fixed:** the exercise "Octaves" could not be finished by little learners, seniors or in Easy mode, because the second key never counted.
- **After the separate review, fixed:** "See all in Learn" from Search shows the words it found at the top again, and a lesson found there opens that lesson. Tapping a letter or a Painti Akhri box no longer pushes the boxes away from the finger. Stopping the placement check halfway no longer opens a level that was only half answered. The two Gurbani steps have no large heading in Gurmukhi on the home card. On Learn Harmonium the chapters stand above the scores and the reminder. A finished harmonium step keeps Previous step and Quick reminder, and with the phone sideways the bar names the step.

## The list of 25 December finished as far as a computer can (27 Dec, `fix/finish-27dec`)

No switch was turned off. All new Punjabi and Hindi are drafts for a native reader.

- **One Hukamnama page:** the recordings, katha, earlier days, Sangrand and the alert stand around the day's shabad; old links lead there.
- **More:** four near-copy tiles joined: Today's Hukamnama into Hukamnama, Status cards into Pangti of the day, Vyakhya into Katha, the Gurus into Sikh History. Search finds the old names.
- **Location:** only the approximate place is asked for; distances say "about 3 km". **Battery:** the first store release asks for no battery permission (`extra.askBattery` in app.json brings it back).
- **Dashboard in Punjabi throughout:** long explanations, switches, confirms, messages, server answers, table rows and logs; a test stops new English lines (`scripts/words/dash.test.mjs`).
- **Phone screens** in Punjabi and Hindi, light, dark and at the largest text: calendar notes, place names, credits and search results in the chosen language; no doubled headings; larivaar breaks only between words; verse marks stay whole; Seva follows the phone's own day.
- **Wide screens** (tablet and computer): lists and tiles use the width, dialogs open in the middle, the keyboard ring is clear, the path pane was used on every kind of text.
- **Historical Gurdwaras:** 11 map points corrected (Muktsar was 20 km off), docs/MAP-POINTS.md; servers that hold the untouched rows get them.
- **Readers' file:** App words gives a Punjabi or Hindi reader one file and loads the answers back, with Undo. **Daily copy:** the server keeps a copy of the owner's work each day, the last 14, and Overview offers the newest.
- **Saved banis** nobody opens are renewed from BaniDB on Wi-Fi before they are 90 days old.
- **Papers ready to use:** docs/owner-pack.

## A ragi's parts under his own name, and second copies taken off (26 Dec, `fix/parts-dropdown`)

On a bani's page (Asa di Vaar and every other), each ragi with more than one recording is a drop-down: open him and Part 1,
Part 2 and so on are inside, playing on in that order; one is open at a time. Bhai Gurmail Singh's files are named 1, 1, 2, 2
but are four different recordings (30:37, 30:01, 32:48, 29:06), so none was removed: they are Part 1 to Part 4 everywhere.
`backend/scripts/remove-copies.js` takes 24 true copies off the lists (same reader, same bani, same length to a thousandth of a
second); Kirtan library > Removed restores any of them. `npm run test:paath-parts-web`.

## Everything left open, finished and reviewed (26 Dec, `fix/complete-26dec`)

- **App words:** any word of the app, the names of Granths and banis too, is changed in the dashboard (Names, App words;
  docs/APP-WORDS.md). Text that comes from BaniDB is never touched.
- **Alerts:** a news alert for the papers a person picks and one for the daily Hukamnama, quiet from 22:00 to 06:00 and
  limited per day (docs/NEWS.md). They survive an internet cut, a wrong clock and a lost file, and no story is sent twice.
- **Gurdwaras:** search goes through our own server, spelling mistakes are understood, and Google's map and directions open
  inside the app; the dashboard has a page for it.
- **Reading:** letters and meanings (Punjabi, Hindi, English) are chosen on the page, one, two or all three, and kept for
  every page (docs/READING-LANGUAGES.md). Our recordings are offered on every reading page that has one
  (docs/BANI-RECORDINGS.md). Affirmations run on a computer in a small window or as the Windows program.
- **Professionals:** My entry can be changed or removed from the same phone, search works in three scripts, and Show more
  goes past the first twenty.
- **Server:** a damaged data file is kept and never written over; Approve in News answers 409 when the story changed after
  it was read; visitors the server cannot tell apart share a wider limit, so one busy person does not lock out the rest
  (docs/BACKEND-SECURITY.md).
- **Updates:** `metro.config.js` names the build cache after our babel plugins and the server address, so a rebuild on the
  PC never mixes old and new pieces. `backend/scripts/switch-on.js` switches on what was saved as off, old settings kept.
- **Credit:** under the lines, a meaning is credited by its translator's name, not BaniDB's short key.

## The dashboard in Punjabi on every page, and every kind of button pressed (25 Dec)

The language button now puts the menu, headings, buttons, labels and common messages of every page in Punjabi (drafts,
`backend/adminwordspage.js`); what the owner typed is never changed. `npm run test:admin-press` presses one of each kind of
button on every page in a real browser: 915 kinds, no error, in English and in Punjabi (docs/DASHBOARD-BUTTONS.md).

## Next and Previous on the phone's lock screen and headsets

For everything that plays from a list, on Android and iPhone, by a small native helper (`modules/sangat-track-buttons`)
and no new package. Not tried on a phone yet: it needs new builds and the list in docs/LOCK-SCREEN.md.
## Undo and History for points, Kirat, news, feedback, welcome texts and imports (`duet/todo`)

Every change the dashboard makes in these six parts is in Changes in plain words, with an Undo that puts back exactly what
was there or says why it cannot. History buttons on their pages open Changes for that part or one item. What a person wrote
is kept for Undo for 24 hours at most, apart from the log (`backend/undostore.js`, docs/BACKEND-SECURITY.md). Undo of a change
that deleted several rows at once now puts them back in their right places.

## The server and the dashboard after the critique of 24 December (`fix/critique-I`)

The server answers every request (a plain "back soon" when it cannot) and goes on after an error; `keepalive.js` starts it
again if it stops; big answers are built once and not for every visitor; `loadtest.test.js` sends 50 visitors at once
(docs/DEPLOY.md, section 12). `webstatic.js` and `public/_headers` let browsers keep the hashed script for a year. Only the
dashboard's own page may use it (`ADMIN_ORIGINS` for more), and each device is slowed down by its own wrong passwords only.
Each helper has a name and password (Helpers), every change is written down with a name and time and can mostly be undone
(Changes), and App settings saves only what was changed and never over somebody else's newer change. The first page shows
what fails to play in every list. The Review queue is in Punjabi as a draft. The store answers match the code
(docs/release/DATA-SAFETY.md).

## Kirat: searchable lists, Other, photos and a video link (`feature/ka-kirat`, `feat_kirat`)

Every chooser in Kirat (what you want to post, the category, and the board's kind, category and city filters) is now one compact line that opens a searchable list instead of blocks of buttons. Each of the kind and category lists ends with Other, which opens a box to type your own name; it is kept on the phone and offered next time, offered to everyone once a post using it is approved, and the owner can see and remove saved names on the dashboard's Kirat page. A post can carry up to 4 photos (JPEG, PNG or WebP, 3 MB each, checked by their bytes on the server, location data removed, shown only once the post is approved) and an optional YouTube or Vimeo link that opens in the app's own viewer. See `docs/KIRAT.md`.

## Positive affirmations: one name, Edit on every line, over other apps (`feature/ka-affirm`)

The feature is called **Positive affirmations** everywhere (More, search, the TV, the dashboard, the microphone reason, the top bar). Every affirmation, the built-in ones too, has a labelled **Edit** button beside it, in the list and in the player; changes save as you type, the first change to a ready list makes your own version, and **Restore original** puts one line (or the whole list) back. On the Android app the words can also show briefly over other apps and the background voice carries on after the app is closed: a local Expo module (`modules/sangat-bgvoice`), the "Display over other apps" permission (`plugins/withOverlay.js`) asked for in plain words first, and the foreground service with its visible notification and Stop button. The safety limits and the photosensitivity notice are unchanged. On the web and on iPhone the screens say it works only in the Android app. `eas.json` sets `EXPO_PUBLIC_API_URL` for the preview build. Tests: `npm run test:affirm-overlay`, `npm run test:affirm-edit`. Notes: `docs/AFFIRMATIONS.md`. Not tried on a real phone.

## Kirat quality check (`feature/more2-kiratqa`)

Authors can now change or delete their own Kirat posts from **My posts**, with a key kept on their phone (no account); a changed post waits for approval again. Phone numbers, WhatsApp numbers and email addresses are no longer in Kirat lists, only on a post itself, which can be opened at most 120 times an hour per address, so the board cannot be harvested. Ended posts are deleted within the hour while the server runs. The form no longer tells business, service and request authors that their post ends after 45 days. A failed Show more says so, and a failed reload no longer shows the previous filter's posts. Findings and tests: `docs/KIRAT-QA.md`. Test: `npm run test:kirat`.

## Kirat: jobs, businesses and services (`feature/kirat-section`, `feat_kirat`, on)

A new section in More (Gurmukhi ਕਿਰਤ, "Jobs, Businesses, Services"): tabs for Jobs, Businesses and Services, and Requests, with search and city, category and kind filters, a detail screen (copy the phone, WhatsApp or email, Share, Report) and a form to post. Every post stays hidden until it is approved in the dashboard's new Kirat page (approve, reject, edit, delete, reports); a job post ends 45 days after approval. The server checks and limits every field, strips markup, rate limits posting and reporting, and never sends private fields. No sample posts. The Family tree tile moved to "Your things" to make room. See `docs/KIRAT.md`.

## Amritvela routine and Home at a glance (`feature/amritvela-routine`, `feat_amritvela_routine` and `feat_home_today`, on)

My Amritvela Nitnem: the person picks the banis of their morning Nitnem and their order (the usual five by default) and simran minutes; Start walks through them one after another in the Nitnem reader, with Next at the end of each, progress, Stop and Resume where they stopped today; each bani finished is Read today on the Nitnem tab too. The Gurbani alarm can open it (a kirtan is then optional). It shows on the Amritvela screen and on Home in the morning. Home's Today block is on: the Nanakshahi date beside today's date, the next checked Calendar day, and the first line of today's Hukamnama. Notes: `docs/AMRITVELA.md`. Test: `npm run test:amritvela-routine`. Punjabi and Hindi words are drafts (`docs/NATIVE-CHECK-AMRITVELA-ROUTINE.csv`).

## Gurdwara card details and Baby names Naam Karan letter (round 3, `feature/gurdwara-and-name-details`)

From the 14 Dec review. Gurdwara cards now show, straight on the card, the address (every `addr:*` tag OpenStreetMap has, including district and state), the timings in plain words ("Mo-Su 05:00-21:00" reads "Every day: 05:00 to 21:00"; anything unusual is shown exactly as the map has it) and langar only when a `langar` tag says so (never assumed). A Directions button opens OpenStreetMap's route page inside the app (left out on the website, which cannot show it), and a Contact button shows the phone number (text to copy; `contact:mobile` too) and the website, opened inside the app. The map viewer's line says "OpenStreetMap's own map", never "player" or "press play" (now tested). Baby names: "Use today's Hukamnama letter" is switched on (`feat_names_hukam_letter`); it takes the first letter of the first Gurbani line after the raag heading and the Mool Mantar opening, filters the names, and shows that line with its Ang. The letter row always shows all 31 letters a name can begin with (quieter when no names start with one yet), and a search with no names shows one note under the list instead of a big empty picture under the search box. The names list has no Gurbani line or Ang per name, so none is shown. New words are drafts in `docs/NATIVE-CHECK-217.csv`. Tests: `npm run test:gurdwaras`, `test:names`, `test:links`, `test:chrome-i18n` (all now in the backend chain). Undo: revert the merge.

## Listening jobs of the 14 Dec list on (`feature/listening-jobs`)

Also on by default since 20 Dec (owner: "Merge and switch on"): the sections they sit in, the Listen tab (`feat_listen`), Radio (`feat_radio`) and the Library (`feat_library`). Tests that checked a switched-off section now switch it off themselves first.

On by default: lock-screen controls on the website (`feat_lockscreen_controls`), Continue where I left off (`feat_resume_listening`), the Gurbani alarm (`feat_kirtan_alarm`, phone app), radio regions and favourites (`feat_radio_regions`), the download manager (`feat_download_manager`, phone app) and the background voice (`feat_bg_voice`). Each still needs its section on (Listen, Radio, Library; Background affirmations for the voice). Fixed on the way: the Continue card now plays Kirtan library, Library, Sehaj Paath and vyakhya recordings again (the position keeps a small https copy of the item; a removed recording never comes back; a Library copy saved for offline plays from the phone); the website's lock-screen position bar is set again after a seek or a pause; the alarm's picker offered only Listen rows, which today are all official pages, so nothing could be chosen: it now lists live stations with an official stream and searches the whole Kirtan library, and keeps how to play the choice; the alarm's words are in Punjabi and Hindi (drafts, `docs/NATIVE-CHECK-ALARM.csv`); the website shows a note instead of an alarm that cannot ring; switching the alarm off in the dashboard cancels what is scheduled; the alarm is no longer re-made on every content refresh; downloads waiting for Wi-Fi are kept and start by themselves on Wi-Fi (or when the rule is switched off), one at a time. `GET /api/kirtan-removed` also lists removed Kirtan library list rows (`lists`).

## Arrows on sideways rows (job 80, `feature/80-scroll-rows`)

Every sideways row (listen-along recordings, filters, pickers, tabs) is one `ScrollRow`: arrows and a fade only while there is more, the chosen chip kept in view, arrow keys on the web. Long chips are smaller and cut to one line, with the whole name for screen readers, on hover and on long press. The family tree canvas and the harmonium keyboard keep their own scrolling. No switch: a fix to existing rows. Test: `npm run test:scroll-row`, and the "Sideways rows" journey. Undo: revert the merge.

## Seva and streak (job 68, `feature/68-streak-leaderboard-ui`, `feat_points`, off)

A Seva and streak screen (a lit diya, today, points with every part explained, a calendar) and a sangat leaderboard by nickname, in Punjabi, English and Hindi. A bani counts when read to the end after its shortest time, a mala at every 108; offline and guest records are kept on the phone. Dashboard page Seva points: formula, weights, calculator, leaderboard with search, hide, remove, season reset and CSV. The design rules now allow gentle streaks (owner, 9 December).

## Redesign cleanup (job 71, `feature/redesign-71-cleanup`)

Rules and code agree: no emoji left (Learn words, the dashboard's word form, the admin keyboard key); touch targets 48 px in the app and 44 px in the dashboard (tick boxes included); every reading column is the `column` token. One `StateNote` (`src/page/parts.tsx`) for every empty, switched-off, loading and error state; knowledge pages say nothing is published yet, not "connect to the internet". The Affirmation player follows the app theme in dark. Tabs are one scrolling row. The reader's bottom bar uses one language; "1 ਰਿਕਾਰਡਿੰਗ". The page title shows once (News, About Sikhism, Historical Gurdwaras). A verse's closing mark joins the last word (display only). Dashboard: the menu is seven groups with a "Find a page" box, and Feature check tests public addresses through the server (`POST /api/admin/probe`) so the console stays clean. Tests: design rules (hex, system colour scheme, radius floor, 640, touch 48 / 44) now run in `npm test` and `test:theme`; `src/learn/rows.test.mjs` renders the shared Learn rows; smoke tests match the new tab bar and fonts.

## Card and box shapes (job 70, `feature/redesign-70-card-shapes`)

No sharp corners anywhere. Entries (More, Home, Nitnem, Paath, Granths, Learn) are arch-top tiles from one shared `ArchTile` / `ArchGrid` in `src/ui.tsx`; cards and list blocks are raised paper cards (16 px corners, a thin line and a 3 px bottom edge, no shadow); buttons are 14 px soft rectangles, not pills; chips, tabs and fields 12; sheets 24; marks 8. Every radius and the edge are tokens in `src/theme.ts` and the dashboard has the same scale as CSS variables. Behaviour and feature switches are unchanged. Test: `node scripts/test-design-rules.mjs`. Undo: revert the PR.

## Karaoke from the Library (`feat_karaoke_library`, off by default)

Open karaoke from the Library and any timed track; timing that was not checked by ear says so. This is PR #110
again, after its revert, now with its Feature check row. Test: `npm run test:karaoke-library`.

## Learn Gurmukhi / Punjabi: one section (`feature/learn-merge`)

Learn Gurmukhi and Learn Punjabi are now one section, **Learn Gurmukhi / Punjabi**: one entry on Home, More and search, with Alphabet and sounds first, then the course and levels. `/gurmukhi` redirects to `/learn/letters`. Letters progress moves to `sangat-saathi:learn:letters:v1`. `feat_games` switches the whole section; `feat_gurmukhi` alone shows only the letters. Both are still off by default. `docs/LEARN-PUNJABI.md` is now `docs/LEARN-GURMUKHI-PUNJABI.md`.

## Dashboard add, edit and delete checked (`fix/dashboard-edit-checks`)

Tried on a copy of the preview data in a temp folder, in a real browser at 1280 and 360 px, and through the API on all 29 lists. Add, edit, save, delete, cancel, reload and ordering all worked. Two small faults fixed:

- A request over the size limit (1 MB; 20 MB for import) now gets a plain "Request too large" (413) that the dashboard shows. It used to cut the connection, which looked like "Failed to fetch".
- A field sent as a list or object (not possible from the dashboard, only from a script) is refused; it used to be saved as "[object Object]".

Tests: `npm run test:admin-edit` (API and browser).

## Four small fixes (`fix/polish-small-bugs`)

- Artist page opened with no artist in the address: says "Nothing here right now" instead of spinning for ever.
- Album page with no name: the line under the title is "190 tracks", not " - 190 tracks".
- Wide website windows: pages sit in a centred column (960 px at most); phones are unchanged.
- Videos page on the website: no longer says other pages open inside the app (they are hidden there); the phone app text is unchanged.

## Bugs found testing every screen (`fix/overnight-screen-bugs`)

- Bottom tabs from 768 px wide: the label stays under the icon; the highlight used to cover it.
- Amritvela, Watch while the channel is not live: recent videos now show (it said the video could not be shown).
- Website on a plain http server (a preview on this PC): the server’s own recordings play (Sehaj Paath did not).
- A screen without a title of its own says Sangat Saathi, not its file name.
- Dashboard on a phone: choosing a page in the menu brings the page up; the Library page no longer scrolls sideways at 360 px.

## Mehnga Singh paath timing checks (`feature/mehnga-qa`)

Why recordings did not pass, two opt-in decoding fixes (5 s context, opening-line match) and a listen list. Nothing
published; tolerances unchanged. docs/MEHNGA-QA.md.

## Word timing, second attempt (`feature/kirtan-timing-v2`)

No kirtan method passed and no full run was started. Added: a correction mode on the review pages, a 30-clip listening
sheet, a scorer for what is checked by ear, and the experiments in `scripts/timing/v2`. A chunking defect that loses
words in recited banis was found; its fix is opt-in (`TIMING_CONTEXT_S=5`) because its pilot failed. Tolerances
unchanged; nothing was checked by ear. Notes: docs/TIMING-V2.md.

## Kirtan word timing with separated vocals (`feature/kirtan-timing`)

`scripts/timing/run-kirtan.ps1` times the kirtan recordings with the voice separated first (Demucs htdemucs), after the
paath-only run finishes. Same checks and tiers; what fails stays unverified. The 5-track pilot passed none.
Notes: docs/TIMING-FULL-RUN.md.

## Sehaj Paath audio in the app and in the timing run (`feature/mehnga-audio`)

The 143 link rows now play the owner's copies of Giani Mehnga Singh's recordings inside the app, through the new
`GET /api/sehaj/audio/<file>` (folder `SEHAJ_AUDIO_DIR`). Licence note names the GurmatVeechar.com source folder. The
timing inventory has all 143 with audio and BaniDB text by Ang; `-PlainPaathOnly` includes them. Tolerances unchanged.

## Sehaj Paath - Giani Mehnga Singh (`feature/sehaj-mehnga-singh`)

143 entries under their exact SikhNet names in Guru Granth Sahib, each opening its Ang text; the Ang reader lists the
recording(s) of that Ang. Link rows only: SikhNet offers no download for these tracks. New switch `feat_sehaj`,
on. Notes: docs/SEHAJ-PAATH.md.

## Louder boost for quiet recordings (`feature/louder`)

A "Louder boost" switch in the Volume panel, off by default. When on, the sound is led through +6 dB of gain, a
compressor and a hard ceiling that no sample passes. Off, the player is not touched. A server that does not let the
page read its audio is left as it was (so it is never silenced), and the panel says it cannot be boosted.

Limits: the website only (computer and Android browsers), not the phone app, iPhone or iPad. Not tried on a real phone
or judged by ear, and playing with the screen off while it is on is not tested. Tests: `npm run test:volume`,
`npm run test:louder-web`.

## TV notice works with no JavaScript (`feature/tv-gate-noscript`)

On a real LG TV the "Before you start" notice showed with a focus ring on OK, but OK did nothing. The notice was
`hidden` in the HTML and only the app's script could show it, so the script did run there: every /tv script parses as
ES5 (checked with acorn), so a parse failure was not the cause. The app cancelled the browser's own press and relied
on its own handler; which event that TV failed to deliver cannot be seen without the TV (the new debug box will show
it). The native form no longer depends on it. Notes: docs/TV.md, "The Before you start notice".

- **Native form**: OK, I understand is a `<form method="get" action="/tv">` submit with `autofocus`, so Enter, the
  remote's OK and a click press it with no script at all. Hint under it: "Press OK on your remote."
- **Server** (`backend/tvgate.js`, `GET /tv`): `?ack=1` sets `tv_ack=1` (1 year, SameSite=Lax) and renders without the
  notice; with the cookie it stays away, without it it is back. The warning text is unchanged, word for word.
- **Debug box**: an inline ES5 script shows any error, failed file and `js:ok build:<id>` at the bottom of the screen.
  Off by default; only `?debug=1` shows it.
- **Caching**: the page is `no-store`; `copy-app.js` gives JS and CSS content-hashed names.
- **Tests**: `backend/tvgate.test.js` and `tv/tests/gate.test.mjs` (JavaScript disabled, a broken app.js, JavaScript on).

## One Sikh History folder (`feature/history-one-screen`)

The owner saw only the 10 Gurus: History was switched off, had no Home entry, and 122 of its 123 topics were in
*needs review* (Sikh-History.com answers 403 to automated checks). Notes and the full audit: docs/SIKH-HISTORY.md.

- **App**: one **Sikh History** folder on Home (Explore) and in More (beside Gurus), `feat_history` **on by default**.
  Seven sections with counts: The 10 Guru Sahib 12 (the app's own Gurus timeline first), Gurus family and early Sikhs 10,
  Early Gursikhs 23, Chronology 37 (by date, with the year), Bhakti movement and Bhagats 6, Sikh life 12 (part 1, 2 and
  3, as the SikhLive.com History menu numbers them; it has no part 4), Warriors and martyrs 23. Links only, with credit.
- **Shown rule**: a row whose own page refuses automated checks may be shown when a live official menu lists it
  (`LIVE_CHECK`); a bare 403 is still never shown. All 122 topics are on the live SikhLive.com History menu.
- **Dashboard**: **Sikh History: official links**, the Section filter with the seven sections, a Year field.
- **Servers that already ran**: renamed sections move at start with their seed record, so `npm run seed:links`
  refreshes untouched rows; the owner's edits are kept.

## TV: Run continuously, start with the TV, screen care (`feature/tv-continuous`)

The owner wants the TV affirmations to run all day, from the moment the TV or set-top box turns on, without harming the
TV. Built on the TV subtle mode (#84). Notes: docs/TV.md, Running all day.

- **Run continuously** (a Timer choice): never stops by itself; keeps the screen awake (Samsung `tizen.power`, the
  Screen Wake Lock, asked again when the TV lets it go; Android TV's keep-screen-on); carries on by itself after a
  reload, a crash or a power-on; plays without the network and picks up edited lists; a watchdog restarts the words if
  a timer is lost. Back, red and Stop always stop it.
- **Start when the TV turns on** (Android TV app): a boot receiver, on by default with no prompt, after the app has been
  opened once; a plain note with the Display over other apps steps; the app reports whether the last power-on started
  it, was blocked, or was never announced by the box (some Jio and Android TV boxes block it). LG and Samsung steps in
  docs/TV.md, not promised. If the WebView's renderer crashes, the app rebuilds its screen.
- **Screen care**: black session screen (OLED safe); the words cover the whole screen in 20 places; the bar disappears
  after 10 seconds; "Paused" and the sleep note move. **Sleep timer** (Off, 1, 2, 4, 8 hours) and **gentle dim at
  night** (half as visible 22:00 to 06:00, eased). Safety rules unchanged.
- **Soak test** (`npm run test:tv-soak`): 24 hours in compressed time plus real time, memory, nodes, listeners and CPU.
- Tests: the subtle-mode tests brought up to date, continuous mode in the logic, browser and Android bridge tests.

## TV subtle mode: small, faint words, your own lists, Quiet voice (`feature/tv-subtle-mode`)

The words on the TV were far too big. The TV app (LG, Samsung, a TV's browser at `/tv`, and the Android TV app) now uses
the phone app's Silent-mode engine and look by default. Notes: docs/TV.md and docs/TV-ANDROID.md.

- **Subtle by default**: letters 3.5% of the screen's height, 25% visible, a 0.6 s fade in, 1.5 s shown, 0.6 s fade out,
  one word at a time in 9 changing places, the phone app's speeds (10, 7 or 4.5 s). **Size**, **Visibility** and
  **Speed** with the remote, with a preview. Safety rules unchanged: at most 3 a second, soft fades, the warning, Back
  and red stop.
- **Silent stays silent**: nothing is played. **Quiet voice** (Web Speech) is optional, starts at 5% and is capped at
  35%; the soft tone is off unless turned on. The settings screen and the docs say sound plays only while the page is
  open and cannot be mixed into another app.
- **My affirmations**: make, rename, reorder and delete lists, and add, edit, reorder and delete affirmations on the TV,
  with an on-screen English, Hindi and Punjabi keyboard (the in-app keyboard's layouts) or a USB keyboard. Kept on the
  TV. Send to TV from the phone still works, and a sent list can be copied into My affirmations.
- **Over other apps**: a web page cannot; the app and docs say so. On Android TV only, an **experimental** Over other
  apps mode (`SYSTEM_ALERT_WINDOW`), off by default, checks whether the TV allows it, says so plainly if not, and has a
  Stop button (and red). Not yet tried on a real Android TV or Jio box.
- The dashboard's TV preview follows the new modes and timing.

## Listen > Kirtan is the Kirtan library (`feature/listen-kirtan-library`)

The owner opened Listen > Kirtan and the dashboard's Kirtan library and saw only the 10 portal rows. Now both show the
recorded tracks. Notes: docs/KIRTAN-LIBRARY.md.

- **App, Listen > Kirtan**: the Kirtan library itself (the same view and data as More > Kirtan library): the first ten
  tracks with Play in the player bar, By raga, By ragi, By source, All recordings (3,218), search, the Karaoke filter,
  and the 10 Portals as a short section at the bottom. *More to listen* links Katha and Videos.
- **Dashboard**: one sidebar item, **Kirtan library**, with the entry count. It opens the page with every track (Play,
  Preview, Check link, Karaoke badge, 50 a page, the filters side by side so tracks are on the first screen); the
  Portals have their own section below the tracks (*Portals (10) below* jumps there) and their own filter (*Portals
  only*). **Edit the Portals** opens the list, which links back.
- **On by default**: `feat_kirtan_library`, `feat_katha` and `feat_videos` are in `MVP_ON` and on in the app's
  `DEFAULT_CONFIG`. Saved App settings keep their value. Katha and Videos open from More and from Listen.
- Checked in a browser at 1365 x 768 (Playwright Chromium, web build against a local server with the 3,208 tracks):
  Listen > Kirtan shows tracks with Play (Play starts the player bar), the Karaoke filter and the Portals; the dashboard's
  Kirtan library shows tracks first. `test:admin-play` reaches the Portals list through *Edit the Portals*.
- Tests: `npm run test:listen-kirtan-library` (also in `npm test --prefix backend`); the Kirtan library and official
  links server tests now expect the three switches on in a new install.

## Media folders: one folder each, with every ragi, jatha and orator (`feature/media-folders`)

The owner asked for separate folders, each with its own dashboard list, Check link and Play or Open on the first screen.
Seven folders, seven lists, **2015 official links** (1893 shown; the 122 Sikh-History.com topics still wait in needs
review). Rows were moved, not copied: the earlier links, credits and switches are kept. Notes: docs/MEDIA-FOLDERS.md.

- **Kirtan library** (`feat_sources`): 1250, kirtan only. Browse by artist now has every ragi and jatha: 54 from the
  SikhLive.com kirtan index A to Z and 1153 from the SikhNet Play Artists Directory (grouped A to Z), each linking that
  artist's own page.
- **Katha** (`feat_katha`): 83. New section Browse by orator (70): the 12 katha vachaks and the katha index letters moved
  there, and 48 orators from the SikhNet Play Artists Directory. Kirtan with katha 8.
- **Videos** (`feat_videos`): 23, its own folder now.
- **Speeches** (new folder, `feat_speeches`, off): 22.
- **Dhadi Vaar and SikhSong** (new folder, `feat_dhadi`, off): 401 in two sections: Dhadi Vaar 351 (the 320 vaar pages and
  31 SikhNet Play dhadi jathas and kavishars) and SikhSong 50.
- **Paath** (`feat_sources`): 113, with SikhNet Play's two paath artists. The SikhLive.com Paath page has no Sikh life part:
  every paath page was already listed.
- **History** (new folder, `feat_history`, off): 123 in six sections (Sikh Gurus, Early Gursikhs, the Bhakti movement and
  the Bhagats, the chronology, Sikh life and times, warriors and martyrs). It opens the existing Gurus timeline for the
  Gurus; no second Gurus history. It left the Gurus screen, which now links to it.
- Videos and more (`media_links`) was split into Videos, Speeches and Dhadi Vaar and SikhSong. A server that already ran
  moves its stored rows at start, the owner's edits kept (`backend/linksmove.js`); then `npm run seed:links` adds the new rows.
- Every new link answered one headers-only check on 2026-11-26. No track list, audio or video is copied, stored or proxied;
  license field: owner to ask. Tests: `npm run test:official-links`.

## SikhNet Play and SikhLive.com: official links in every part of the app (`feature/sikhnet-sikhlive-sources`)

The owner asked that SikhNet Play (play.sikhnet.com/browse) and SikhLive.com (every main menu section) be covered. They are,
as **727 deep links to the sources' own pages**, with credit, in five dashboard lists. Nothing is downloaded, stored or copied:
no track list, audio or video. Every row's license field says owner to ask.

- **Kirtan library** (`feat_sources`): 43 links under Official collections: SikhNet's 24 kirtan and simran collections, the
  Artists Directory, and SikhLive.com's Kirtan page, artist index A to Z (16 letters) and Single Tracks & All Albums. Kirtan only.
- **Katha** (new screen in More, `feat_katha`, off): 35 links: SikhNet's Katha, English Katha, Podcasts, Audio Books;
  SikhLive.com's Katha page, katha artists A to Z (10 letters), 12 katha vachaks and 8 Kirtan with katha artists.
- **Videos and more** (new screen in More, `feat_videos`, off): 415 links in four sections: Videos 23, Speeches 22,
  Dhadi Vaar 320 (26 jathas and kavishars, every vaar page), SikhSong 50.
- **Paath** (the existing Paath audio screen, `feat_sources`): 111 links: SikhNet's Gurbani Paath, Banis, Artist Nitnem, and
  SikhLive.com's Paath page with 107 paath pages by 23 readers.
- **Sikh history** (the existing Gurus screen, `feat_sources`): the SikhLive.com History menu and its 122 topics (Sikh Gurus,
  early Gursikhs, chronology, the Bhakti movement and the Bhagats including Bhagat Jaidev, warriors, martyrs). Those topics are on
  Sikh-History.com, which refuses automated checks (HTTP 403), so they wait in **needs review** for the owner to confirm.
- **Radio**: SikhLive.com's live channels are SikhNet radio and SGPC's Golden Temple live, both already Radio stations: none added.
- **Dashboard**: five lists with Section and Status filters, and Play (official page in a new tab), Preview, Check link, Edit
  and Delete on every row, on the first screen at 1365 px and on a phone. Feature check rows for the two new switches.
  `npm run seed:links` adds the starter rows to a server that already ran.
- Every link answered a check on 2026-11-26 except the Sikh-History.com topics (above).

Notes: docs/OFFICIAL-LINKS.md. Tests: `npm run test:official-links` (also in the Play-visible browser test and the Feature check test).

## Kirtan library with Play (`feature/kirtan-play`)

The Kirtan library showed only its 10 starter portal links, because the Library's kirtan tracks were added only while the Library screen (`feat_library`, off) was on too. Now it is a real library with Play, still behind `feat_kirtan_library` (off by default).

- **Filled from the Library**: every shown *Kirtan and Shabads* track (3,208 on the current data), grouped by raga where the data has it (120 now: 57 by the Pothi Shabad's Ang, 63 by the title) and by ragi (75), with search and filters by raga, ragi and **source** (new). The Karaoke filter stays. No audio is copied: each entry keeps its official link and its credit.
- **Play in our own player bar** (the same player as Radio) for every entry with an official direct https audio address: all 3,208 tracks. A list row plays only when it has the official `stream` address or is set to play in-app with a direct audio file; anything else says **Opens official player** and opens the source's own page (the 10 portals). Nothing is downloaded, stored or proxied by the server.
- **Karaoke**: tracks with grade A or B line timings (230 now; the count grows by itself as the batch deploys more) show the badge. It plays the track and opens the new karaoke screen (`app/kirtan-karaoke.tsx`, the player card with the lines lit in time). The lines (`/api/library/track/:id/lines`) are served while only the Kirtan library is on; the rest of the Library stays off.
- **Portals** at the top: the 10 starter links (SGPC and SikhNet pages and playlists), in the owner's order.
- **Fast**: pages of 50 with Show more; the API never sends more than 100 entries at once, and the Portals come with the first page only.
- **Dashboard, Kirtan library by raga**: the counter *3,208 playable in the bar · 10 open official player · 0 no link* (and the karaoke count), the Portals table first, Play, Preview and **Check link** on every row, a **Check links on this page** button, and Source and How it plays filters.
- API: `GET /api/kirtan-library` takes `source=` and `play=` (`bar`, `official`), and returns `play`, `sources` and `portals` (first page). Entries carry `play`. An entry with no link is never sent to the app; the dashboard counts it as *no link*.

Notes: docs/KIRTAN-LIBRARY.md. Tests: `npm run test:kirtan-library`.

## Radio keeps only 24/7 stations (`feature/radio-24h-only`)

The owner wants Radio to list only stations that broadcast 24 hours a day, 7 days a week. Each of the 62 starter stations was checked on its official site or player page (2026-11-26); nothing was guessed.

- **18 shown, 42 hidden, 2 needs review.** Shown: 9 SikhNet channels, Dukh Nivaran Sahib (Surrey), Harman Radio, Gurbani Kirtan 24/7, Desi Radio, Baani.Net Kirtan Radio and the 4 SGPC Sri Harmandir Sahib live kirtan rows (always kept, owner decision). Hidden stations are not deleted: each has `twentyFourSeven: false` and a `twentyFourSevenNote` with the reason and source. Every station now has `twentyFourSeven` true or false.
- **`npm run seed:radio`** never switches a hidden station back to shown, and new stations get `twentyFourSeven` stored. The starter-list check refuses a non-24/7 station set to shown.
- **Dashboard, Radio stations**: a counter ("18 shown, 42 hidden, 2 needs review"), the Status filter **Hidden (not 24h)**, and a **Show** button on each hidden station to put it back in the app with one click. The 24/7 fields are in the edit form (true / false is stored as a JSON boolean).
- **The app** lists only shown stations, as before; the 24/7 fields stay in the dashboard.

Notes: docs/LISTEN-SOURCES.md. Tests: `npm run test:radio-24h` (`backend/radio24h.test.js`, also in `npm test --prefix backend`).

## Play always on screen in the dashboard (`feature/admin-play-visible`)

On a normal 1365 px laptop window, the Play button of Radio stations and the other editable lists sat past the right edge of the table, so it looked as if Play did not work in the dashboard. It now stays on screen without scrolling sideways:

- **Editable lists** (Radio stations, Kirtan library, Paath audio, Vyakhya, Harmonium, TV lists): the actions cell sticks to the right edge of the table, and its buttons wrap onto two lines. Text columns are cut shorter below 1500 px, and the 4th and later columns are hidden there. At phone width each row is a card with its buttons under the name, the 3rd and later columns are hidden, and the search and filters wrap instead of widening the page.
- **Library (SikhLive)**: the Tracks card moved to the top. **Kirtan library by raga**: the entries come before the counts. **Vyakhya**: the coverage card moved under the list. On Kirtan library by raga and Kirtan Pothi tracks, the explanation moved under the table.
- Play, Preview, Check link, Edit and Delete work as before. No app code or API changed.

Tests: `backend/adminplayvisible.browser.test.mjs`, part of `npm run test:admin-play`. It uses headless Chromium at 1365 x 768 and 390 x 844, on every list with Play. Notes: docs/ADMIN-PLAY.md.

## Radio plays inside the app, and 16 more stations (`feature/radio-inapp-play`)

With **Radio** switched on (`feat_radio`, still off by default), Listen > Radio and the Radio screen no longer only send each station to its broadcaster's site:

- **A station with an official https stream plays in the app's own player bar.** That is 49 shown starter stations: 41 SikhNet channels, 3 SGPC Live Kirtan and 5 of the new stations. The bar shows Play / Pause, the station name, **Source: <credit>** and a small **Open on site** button, and it keeps playing while the listener moves between screens. The address is the one the station's own page publishes (the verified list from `feature/radio-play-fix`, plus the new stations). The listener connects straight to the broadcaster: nothing is downloaded, recorded, stored or proxied by our server, and nothing plays until the listener taps.
- **A station with no stream but an official embed player that allows framing** (new field `embed`, with `embedFrom`) shows that player in a card, in an iframe on the web or a WebView on phones. The listener presses its own play button. That covers Panjab Radio and Gurbani Kirtan 24/7.
- **Every other station keeps opening its own site**, labelled **Opens official site**. That includes http-only streams and YouTube channels. With Radio off, everything opens its site, as before.
- **If a stream fails**, the bar says so plainly and offers Open on site and Try again. The failure is counted (`POST /api/listen/failed`, `backend/listenfail.js`: once every 10 minutes per address and row, counts and a reason word only). The dashboard shows it under each Radio and Kirtan row, beside how the row plays in the app, with **Clear**.
- The Kirtan tab follows the same rule for Kirtan library rows with an official stream or embed. The starter rows have none, so they open their site.
- **16 more stations** under **More stations** in the starter list, each checked on its own official site: Sikh Radio, My Punjabi Radio (Gurbani Radio and Nitnem Radio), Harman Radio, Radio India, Punjabi Radio USA, Panjab Radio, Gurbani Kirtan 24/7, Amrit Bani Radio, Desi Radio, AKJ.Org Radio, Baani.Net Kirtan Radio, DSGMC Live Audio Kirtan of Gurdwara Bangla Sahib, Takhat Sachkhand Sri Hazur Sahib live, Sikh Channel and RED FM Canada. The list now has **62 stations, 60 shown**: Sikh Radio and AKJ.Org Radio start in needs review because Node's link check could not reach them. Existing servers get them with `npm run seed:radio`, which uses stable ids, so there are no duplicates.
- **Radio stations moved out of `/api/content`** to `GET /api/radio` (gzip, ETag, cached on the phone, bundled list until it answers), as the Kirtan library did. With the new rows, `/api/content` would have been 156 KB, over its 150 KB limit. It is now 138 KB.

Notes: `docs/RADIO.md` and `docs/LISTEN-SOURCES.md`. Tests: `npm run test:radio-inapp` (`backend/listenfail.test.js`, also in `npm test --prefix backend`, plus the Radio and Listen logic tests).

## Radio Play in the dashboard (`feature/radio-play-fix`)

In the dashboard's **Radio stations** list, 45 of 46 stations used to read "not playable here". The starter SikhNet and Gurdwara rows link the channel's page, and that page was the only link they had. Now every station has Play:

- **44 stations stream in the player bar** from the official stream address their own page publishes. These are the 41 SikhNet channel pages on play.sikhnet.com (each page's player data names its stream on radio.sikhnet.com) and the 3 SGPC Live Kirtan pages on sgpc.net (each page's own `<audio>` player, on live.sgpc.net). The address goes in a new dashboard-only field, **stream**. A second field, **streamFrom**, records where it is published and when (2026-11-26). The Amritvela row still plays YouTube's official embed. The SGPC YouTube channel has no published stream, so its Play opens the channel in a new tab.
- The app is unchanged: the Radio screen still opens each station's official page, exactly as before. `stream` and `streamFrom` are never sent to the app (`/api/content`, `/api/radio`, `/api/bani_audio`). The permission note stays "owner to ask".
- **Paath audio**: the five SikhNet Play *track* pages publish the track's own audio address, so those rows stream in the bar too. Playlist and album pages open their official player in a new tab.
- A row with no stream plays as the app opens it, on the official page in a new tab. Its button now says **Play (official player, new tab)**.
- Every list with Play now shows **N playable in the bar · M open official player · K no link**, instead of "playable · not playable here". This covers Radio stations, Kirtan library, Vyakhya, Paath audio, Library tracks and Amritvela. **No audio link** now lists only the rows with no usable link at all.
- **Check link** on every row of those lists, and **Check all links** beside the count. They call the new `POST /api/admin/check-links` (`backend/linkcheck.js`, admin only, at most 10 links a request). It reads only the status line and headers, then drops the connection, so a live stream is never downloaded. It follows redirects and refuses links to this machine or a private network. The result shows under the row's buttons, for example `Stream: HTTP 200 · audio/mpeg · Page: HTTP 200`. Results are not saved.
- Existing servers get the streams with `npm run seed:radio`, which refreshes starter rows nobody edited. For edited rows and Paath audio rows, add them with Edit (the addresses are in docs/LISTEN-SOURCES.md).

Tests: `npm run test:link-check` (`backend/linkcheck.test.js`, also in `npm test --prefix backend`), plus new cases in `backend/adminplay.test.js`, `backend/listenseed.test.js` and `backend/adminplay.browser.test.mjs`.

## Today's Hukamnama (`feature/daily-hukamnama`)

A new screen, **More → Today's Hukamnama**, behind `feat_daily_hukamnama` (off by default). It shows the daily Hukamnama of Sachkhand Sri Harmandir Sahib with its date and Ang. **Play** streams the Hukamnama Audio and **Katha** the Katha Audio, both from SGPC's own links and with SGPC named; if the audio fails, the text stays. The text is in Gurmukhi with Punjabi, English or Hindi (transliteration too). An archive of earlier days is included. While the switch is on, Home's **Read now** opens it.

The server (`backend/dailyhukamnama.js`) runs at 06:00 IST, with retries at 06:30, 07:00 and 08:00 while the day is not complete. Each run makes one request to <https://hs.sgpc.net/index.php> and reads only the date, the Ang and the links labelled Hukamnama Audio and Katha Audio, by parsing; file names are never guessed (the page names them day-month-year). The text comes from BaniDB's daily hukamnama for the same date; SGPC's Punjabi and English text is never copied. Each date is saved in `DATA_DIR/hukamnama/<date>.json`, and these files form the archive. Audio is never downloaded, stored or proxied by the server.

Karaoke is made on the owner's PC. `scripts\daily-hukamnama.ps1` runs from Task Scheduler at 06:15, repeating until 08:15, and `-Register` sets the task up. It downloads the audio to `D:\Claude\hukamnama`, aligns the BaniDB lines with the wordsync tools in `C:\SGGS_Work\wordsync` and grades the result. It writes only the line timings file for the date (the kirtan timings format, id `hukamnama-<date>`), then deletes the audio and logs. With grade A or B timings the lines light in time with the audio; otherwise Follow along lights them at a reading pace.

The dashboard has a **Daily Hukamnama** page: every saved day with its links, Ang check and karaoke grade, a Refetch for any date, and the attempt log. It also gets a Feature check row. New endpoints: `GET /api/hukamnama/today`, `/api/hukamnama/YYYY-MM-DD`, `/api/hukamnama/archive`, `GET /api/admin/hukamnama[/YYYY-MM-DD]` and `POST /api/admin/hukamnama/refetch`. Permission from SGPC to link their audio is the owner's job. Notes: `docs/DAILY-HUKAMNAMA.md`. Tests: `npm run test:daily-hukamnama` (a saved sample page, no network).

## News and news alerts (`feature/news`)

A **News** screen (behind `feat_news`, off by default) shows headlines from Punjabi and Sikh papers whose feeds were checked as live: SGPC (official), Rozana Spokesman, Nawan Zamana and Sikh Siyasat News. Ajit, Jagbani, Punjabi Tribune and Punjabi Jagran have no feed, and Sikh24's feed has had nothing new since 2021, so they are left out. Only headlines are kept: title, short snippet, link, source and time. No article text and no images are kept, and every item opens the paper's own page and names the paper. The server reads each feed every 30 minutes, politely. **Alerts** (behind `feat_news_alerts`, off by default): a small Anthropic model (`ASK_AI_KEY`, `ASK_AI_NEWS_MODEL`) picks only official Akal Takht, SGPC or Darbar Sahib announcements, Gurpurab or Sangrand date changes, emergencies and major community events. An alert needs the official source or 2 papers. The alert text is the paper's own headline and name, never AI text. Guardrails: at most 2 a day, quiet hours 22:00 to 06:00 IST, no duplicates, a 10 minute cancel window, Pause all and an audit log. The dashboard page **News and alerts** has Approve, Reject and Send now, and source switches. Delivery is Expo push and Web Push (VAPID, plain Node), with keys from environment variables only. The app keeps its choices on the phone, and only an anonymous push token, which can be deleted, goes to the server. Notes: `docs/NEWS.md`. Tests: `npm run test:news`.

## Audio clean (`feature/audio-clean`)

A standalone PC tool, `scripts/audio-clean/audio-clean.cjs` (never part of the server), makes clearer copies of audio the owner holds (owner-permitted recordings and the app's own sounds) from `D:\Claude\own-audio` into `D:\Claude\clean`. One gentle ffmpeg chain: highpass 80 Hz, lowpass 12 kHz, light `afftdn`, two-pass linear `loudnorm`; no pitch, speed, tempo, formant or voice effects (any other filter is refused). Originals are only read. Per file, a copy whose length moved more than 0.5 percent or whose voice band lost its share is deleted and the original kept. A report, `audio-clean-report.csv`, gives before and after loudness, noise floor and voice band. Link-only audio (kirtan, katha, radio) is never opened, fetched or processed; the tool has no network code. In the dashboard, **Audio clean (A/B)** (behind `feat_audio_clean`, off by default; a Feature check row) opens both folders from the PC in the browser, plays A (before) and B (after), and records Approve or Reject per file, downloaded as a decisions file for the tool's `apply` step. Nothing is uploaded to or stored on the server; the dashboard CSP gains `media-src blob:` for the local players. Notes: `docs/AUDIO-CLEAN.md`. Tests: `npm run test:audio-clean`.

## Play beside Preview in every list row (`feature/admin-play-inline`)

Admin dashboard only. Every list whose rows can be played now has **Play** in the row, right beside **Preview** and in the same style: Radio stations, Kirtan library, Kirtan library by raga, Library (SikhLive) tracks, Kirtan Pothi tracks, Amritvela (YouTube), Paath audio, Vyakhya: katha links, Harmonium: melodies and exercises, TV: affirmation lists, and the Search results. Before, the editable lists had Play in a separate first column, and a row that could not play showed a misleading "Preview" button there. Now a row with nothing to play has no Play button. Preview, Edit and Delete are unchanged.

Play plays at once in the player bar at the bottom, on the same page. The bar shows the name and has a **Stop** button (it replaces the close ✕). Play on another row switches to it. Rows that can only open the official page say **Play (new tab)** and open it in a new tab. Harmonium rows play the app's own harmonium sound, made in the browser. TV lists flash in the bar with the TV app's limits, after the same warning as the Preview. Audio is still links or official players only: nothing is downloaded, stored or proxied. **Feature check** gets a **Play in list rows** table: every list, whether its rows have Play, how it plays, and how many rows have Play now. Notes: `docs/ADMIN-PLAY.md`. Tests: `npm run test:admin-play` (adds a headless browser test).

## Ask Sangat Saathi (`feature/ask-ai`)

New screen: More → **Ask Sangat Saathi**, behind `feat_ask_ai` (off by default). It also stays hidden while the server has no `ASK_AI_KEY`. A question in English, Punjabi or Hindi gets a short answer in the same language. The answer is written only from sources the server finds first: Gurbani lines from BaniDB (all sources, each labelled, shown exactly as BaniDB gives them), the Vyakhya list, Sakhis, Gurus, the calendar, and the BaniDB banis and sources. Every source is cited, and a tap opens it. With no source, no model is asked: the answer says so and suggests asking a granthi or a Gurdwara.

The model is called through the Anthropic Messages API with a server-side key. The model is `ASK_AI_MODEL`, default `claude-opus-5-5`. Fixed rules keep answers to the sources, with no invented meanings, no political or sectarian takes, and no medical, legal or fortune advice. Each answer has a note that it can be wrong, and a thumbs down goes to the Feedback inbox. A per-person daily limit and a daily cap for everyone are set in the dashboard. There is a timeout and a short answer size. Only counts are stored.

The dashboard has an Ask Sangat Saathi page with the switch, the limits, usage counts and a Preview, plus a Feature check row. `POST /api/ask`, `POST /api/ask/feedback`, `GET /api/admin/ask` and `POST /api/admin/ask/preview` are new. `npm run test:ask-ai` uses a fake model. See docs/ASK-AI.md.

## In-app keyboard (`feature/input-keyboard`)

New: an on-screen keyboard with English (QWERTY), Hindi (InScript style, matras and conjuncts) and Punjabi (Gurmukhi, with matras, adhak, tippi, bindi and the nukta letters) keys, behind `feat_keyboard` (off by default). A language key cycles EN, HI, PA; Shift, numbers and symbols, Delete, Space and Enter. **Phonetic** typing turns English letters into Gurmukhi or Devanagari while typing (`vaahiguroo` gives ਵਾਹਿਗੁਰੂ). See docs/KEYBOARD.md.

**Every text box.** All screens now use one `TextBox` (src/keyboard/Keyboard.tsx) in place of React Native's `TextInput`; while the switch is off it is exactly a `TextInput`. While on, a globe in each box opens the panel, and Settings → Typing can make the in-app keyboard the keyboard for every box (the phone's own keyboard stays the default). The last language is remembered on the phone only.

**Dashboard.** The same keys (one copy, backend/keyboard.js) on every text box of the admin dashboard, on a desktop and on a phone; the switch has a row on the Feature check page.

**Text and fonts.** Everything typed is Unicode NFC, so it saves and searches like BaniDB text (Search's typo tolerance included). Gurmukhi text in a box uses Noto Sans Gurmukhi and Hindi text the new Noto Sans Devanagari (`@expo-google-fonts/noto-sans-devanagari`).

**Tests.** `npm run test:keyboard` (layouts, Phonetic, edits, search, source checks, the server, and the dashboard in a real browser); `npm run test:smoke` types into the web app with the switch on.

## Admin search (`feature/admin-search`)

The dashboard gets one search box for all app data, behind `feat_admin_search` (off by default). The box at the top of the menu (shortcut /) searches every list at once: every collection, Library tracks, Kirtan Pothi, Feedback, Accounts (counts only), every BaniDB bani and the BaniDB sources. It uses the app's own matcher, so case, accents and small typos are forgiven and Gurmukhi, roman and Hindi typing all work. Results are grouped by list with a count each. A click opens the list and the item for editing, and Play and Preview work right in the results. Each list keeps its own filter as a smaller second box. The search runs on the server only, keeps no history, and never searches account names. `GET /api/admin/search?q=&limit=`; Feature check has a row for it. See docs/ADMIN-SEARCH.md.

## Kirtan library by raga and by ragi (`feature/kirtan-library`)

New screen: More → **Kirtan library**, behind `feat_kirtan_library` (off by default). It lists the recorded kirtan collection by raga or by ragi, with counts. The ragas are the 31 of Sri Guru Granth Sahib, in SGGS order, with their Ang ranges from BaniDB (checked with Shabad OS). It has search and Punjabi, English and Hindi labels, and covers the Kirtan library list plus the Library's kirtan tracks.

**Linking tracks to a raga.** A Library track gets its raga from the Ang of the Kirtan Pothi Shabad it is attached to, or else from its own title. The title only counts when it names exactly one of the 31 ragas; nothing is guessed. On the current Library this links 120 tracks (57 by Ang, 63 by title).

**List rows.** Kirtan library rows gain Raga, Ang, Shabad id and Source fields. The starter list is now 10 official SGPC and SikhNet archives, ragi pages and playlists (all HTTP 200 on 2026-11-20).

**Live feeds.** The SGPC YouTube live channel moved to Radio stations. `npm run seed:kirtan` takes the old row out (only if untouched), and live feeds are refused in the Kirtan library, never shown there and never duplicated.

**Not in /api/content.** The Kirtan library list moved out of `/api/content` to `GET /api/kirtan`, which keeps content under 150 KB.

**New endpoints.** `GET /api/kirtan-library` serves the app; `GET /api/admin/kirtan-library` serves the dashboard.

**Dashboard.** New page **Kirtan library by raga**: counts per raga and per ragi, a grouped view, filters, search, paging, and Play and Preview on every entry. The Feature check gets a row for the new switch.

**Audio.** Links or the official player only: no audio is downloaded, stored or proxied, and credit is on every row.

**Karaoke.** Library tracks with kirtan line timings graded A or B show a Karaoke badge, and there is a Karaoke only filter. The timings come from the same wordsync files `deploy-kirtan` copies. The badge plays the track and opens the existing karaoke view (the Library player card with the lines lit). The dashboard shows the same badge and filter.

**Play and Preview in the dashboard.** Kirtan Pothi tracks gets Play and Preview on every track row. Amritvela (YouTube) gets a Preview of how it looks in the app. Library (SikhLive) already had both. All of them use the shared player bar. Kirtan Pothi tracks and Amritvela get a green dot in the sidebar, and the Feature check rows list Play and Preview.

Notes: `docs/KIRTAN-LIBRARY.md`. Tests: `npm run test:kirtan-library`.

## Search (`feature/global-search`)

New switch `feat_search` (off by default): a search button in the top bar of the main screens opens one search for the whole app. Results show while typing, typo tolerant, ignoring case and accents, in Gurmukhi, roman or Hindi letters, with synonyms in English, Punjabi and Hindi, grouped by type with the best group first: screens, all 104 BaniDB banis (each with its BaniDB source label), Gurbani lines from BaniDB with a source filter (All, G, D, B, S, N, A, R; online), Library tracks by title, artist and collection, baby names, sakhis, gurus, calendar days, Vyakhya and radio stations. When the text clearly names a screen or bani (Harmonium, Nitnem, Chandi di Vaar, Dasam Granth, Settings…) it is the first row and Enter opens it; with `feat_sources` on, Dasam Granth and each other Granths and Banis source open their own entry there. Local content works offline; the index is built on the first search. Recent searches, recently opened screens and a Continue where you left off row stay on the phone only, never sent to our server; remove one or clear all. Labels in English, Punjabi and Hindi (Punjabi and Hindi need review). Dashboard Feature check row. Notes: `docs/SEARCH.md`. Tests: `npm run test:search`.

## Granths and Banis (`feature/bani-sources`)

New switch `feat_sources` (off by default): one Granths and Banis place for every text the public BaniDB API serves, each under its own label (Sri Guru Granth Sahib Ji, Dasam Bani pages 1 to 1428 with Bachittar Natak and Zafarnama as pages, Chandi di Vaar, all 104 BaniDB banis in folders in BaniDB order with Nitnem in its daily order, Bhai Gurdas Ji and Bhai Gurdas Singh Ji Vaaran, Bhai Nand Lal Ji, Amrit Keertan, Rehitnamas and the Rehat Maryada texts), one first-letter search with a source filter and the source on every result, labels in Punjabi, English and Hindi, meanings and transliterations only where BaniDB has them, versions where they differ, Follow along at a reading pace, and offline copies of what was read; nothing is copied to the server and the Nitnem and Guru Granth Sahib screens are unchanged. The dashboard Feature check compares BaniDB's bani count with the app and lists folder placements for a granthi to confirm. Notes: `docs/BANI-SOURCES.md`. Tests: `npm run test:sources`.

## Paath audio (`feature/paath-audio`, `feat_paath_audio`, off)

Every bani gets a **Listen** panel that opens approved recordings on their official player (SikhNet Play, Amritvela Trust, official channels), with the reciter and source named, and a **Paath audio** screen in More lists them in the same folders as the banis (Nitnem, Sukhmani Sahib, Dasam Bani, ...). Karaoke: the existing word sync where a Library recording has graded A or B word timings; otherwise **Follow along**, a line highlight at an adjustable speed (20 to 150 words a minute, no audio needed), or a recording's own line times started together with its player. Labels in Punjabi, English and Hindi. New dashboard list **Paath audio** (`bani_audio`) with Add, Edit, Delete, reorder, Play, Preview and an Approve toggle; only approved rows reach the app. Seeded with nine checked SikhNet Play pages, all pending. Links only: no audio is downloaded, stored or proxied. Notes: `docs/PAATH-AUDIO.md`. Tests: `npm run test:paath`.

## Radio stations and Kirtan library lists (`feature/admin-lists`)

The dashboard lists Radio stations and Kirtan library are no longer empty: 45 stations (the 10 SikhNet channels and 31 Live Gurdwara channels the Radio screen already offered, each with its own play.sikhnet.com page; SGPC's three Live Kirtan pages from Sri Harmandir Sahib; the Amritvela Trust channel) and 2 kirtan sources (SGPC's official YouTube channel and its kirtan portal), each with roman and Gurmukhi name, official link, credit, kind, status, permission note "owner to ask" and a link check (all 47 answered HTTP 200 on 2026-11-20). Every row links the source's own page or official player; no audio is downloaded, stored or proxied. The owner can play (Play / Preview), edit, hide and reorder them; the app leaves out hidden and needs-review rows, and the Radio screen and Listen tab show each source once. `npm run seed:radio` and `npm run seed:kirtan` add them to a running server without changing or bringing back what the owner edited or deleted; `npm run check:listen-links` re-checks the links and marks dead ones needs review (never deleting them). Notes and sources: `docs/LISTEN-SOURCES.md`. Tests: `npm run test:listen-lists`, `npm run test:radio`, `npm run test:listen`.

## Kirtan Pothi filled from the Library (`feature/pothi-fill`)

`npm run seed:pothi` fills the Kirtan Pothi from the Library. It attaches a track to its Shabad only when the kirtan line sync graded it A or B. Everything else waits as "Needs review" in the dashboard, with one-click Accept and Reject: kirtan sync grade C, and track titles that match a Shabad's first or Rahao line by 80% or more (checked against the SGGS line index from BaniDB). Nothing waiting is ever shown in the app. Running it again changes nothing, and it never changes or brings back anything the owner edited, removed or rejected. Shabads get a BaniDB source tag: G for these matches, and the owner can set any other source in the dashboard, such as Amrit Keertan (A) or Dasam Bani (D, always shown on its own). The Library has no Amrit Kirtan collection, so none is guessed. The app's Kirtan Pothi screen adds **Shabads with kirtan**, with a source filter. The dashboard Pothi page gets status and source filters, search and paging. The dashboard Library tracks list gets a clear "1–50 of 4,779" count, a pager above and below with Go to page, and a Shown in the app filter, so all 4,066 shown tracks can be paged through. Text only: no audio is downloaded, stored or proxied. Notes: `docs/KIRTAN-POTHI.md`. Tests: `npm run test:pothi`.

## Harmonium opens sideways (`feature/harmonium-landscape`)

The Harmonium's playing screens (free play, a piece, a lesson step with keys, Practice what I missed) now lock to landscape the moment they open on Android and iOS, and go back to upright when the person leaves, presses Back, the app goes to the background or the screen fails, so no other screen stays sideways (`expo-screen-orientation`, already a dependency and in Expo Go: no new store build). On the web the browser lock is tried where allowed, otherwise an overlay asks to turn the phone (with full screen where supported, Play upright anyway and Back). New landscape layout: a small top bar (Back, title, Settings to show or hide the controls and lesson), the key row across the whole width inside the safe-area insets, every key at least 44 points wide (all 22 white keys when they fit, otherwise whole keys with the strip), taller keys, multi-touch unchanged, and no browser scrolling or zoom on the keys. Sound engine, lessons and exercises unchanged. Notes: `docs/HARMONIUM.md`. Tests: `npm run test:harmonium-landscape`.

## Sikh calendar 2026 and 2027 (`feature/calendar`)

The Calendar gets 184 days for 2026 and 2027: Prakash Purab, Jyoti Jot and Gurgaddi of all ten Gurus, Gurta Gaddi and first Prakash of Guru Granth Sahib Ji, Vaisakhi, Bandi Chhor Divas, Hola Mohalla, Maghi, Shaheedi days (Guru Arjan Dev Ji, Guru Tegh Bahadur Sahib Ji, the four Sahibzade and Mata Gujri Ji, Baba Deep Singh Ji, Baba Banda Singh Bahadur), Bhagat jayantis (Ravidas, Dhanna, Kabir, Namdev), and every Sangrand, Puranmashi, Masya and Panchami, each with a Gurmukhi and roman title and a note in our own words. Fixed days follow the 2003 Nanakshahi calendar; lunar days are computed by our own sun and moon code (`src/calendar/astro.ts`, India time, sunrise at Amritsar), which reproduces every 2026 SGPC Sangrand, Puranmashi, Masya and Panchami. Where calendars differ the note gives the other (SGPC) date and the row is marked needs review for a granthi (85 rows). The app adds a type filter and a Next 10 list to the month view; reminders unchanged. Events now come from `GET /api/events` (kept out of `/api/content`, which stays under 150 KB). Dashboard: Gurmukhi title, review field, type and review filters. `npm run calendar:generate -- <year>` adds a year; `npm run seed:calendar` adds new rows to a server without touching what the owner edited or deleted. `feat_calendar` stays off until a granthi has checked the dates. Notes: `docs/CALENDAR.md`. Tests: `npm run test:calendar`.

## Send feedback (`feature/feedback`)

New switch `feat_feedback` (off by default): a Send feedback item in More and a small link on each main screen let granthi ji and reviewers report a Gurbani or text mistake, a kirtan or audio problem, a translation, a bug or an idea (up to 1000 characters, optional name or contact); the app adds only the screen, app version and phone language, with no device identifiers, location or account details, and a privacy note says so. Stored by the server in `feedback.json` as plain text, rate limited per address and size limited, with a thank-you message. The dashboard gets a Feedback inbox (New, Seen, Done, filters by category and status, a New count in the menu, CSV export) and a Feature check row. Notes: `docs/FEEDBACK.md`. Tests: `npm run test:feedback`.

## Dashboard Preview and Feature check (`feature/admin-preview`)

Every list row in the admin dashboard (and every Library track) gets a Preview button that draws the item read-only in a side panel the way the app shows it; a new App screens page previews Nitnem and Hukamnama (from BaniDB), Simran, a Learn Punjabi game round, the Gurdwara finder and the phone app's affirmation themes. Harmonium exercises and melodies play their notation with the app's own synthesised sound (made in the browser, no file fetched); Subliminal Affirmation phone themes and TV lists play with the apps' timing and safety limits (a warning first, soft fades, at most 3 flashes a second, capped volume, Stop always on screen). A new Feature check page lists every switch with its state, item count, a live test of its public API (OK, Empty, Off or Error with the HTTP status), an Open in app link and what should work. Admin-only; nothing is downloaded, stored or proxied, and the public app and switches are unchanged. Notes: `docs/ADMIN-PREVIEW.md`. Tests: `npm run test:admin-preview`.

## Dashboard Play / Preview (`feature/admin-play`)

The admin dashboard can now play what it lists: a Play / Preview button on every Library track (new Tracks card, Kirtan and Shabad included), Radio station, Kirtan library item and Vyakhya link, and a new Amritvela (YouTube) page with the app's two official embeds. One player bar at the bottom with title, artist or source and credit, Play / Pause, seek when the source allows, Open source, and a clear note when something cannot play here; Kirtan tracks with grade A or B line timings light the current line. A No audio link filter and a playable / not playable count on every list; lists draw a page at a time (50 Library tracks from the server, 200 rows with Show more elsewhere) and nothing preloads. Also fixes two dashboard wiring slips that called `.forEach` on a single element: the list filters (stopped every list from drawing) and the Artists card buttons (stopped the rest of the Library page wiring). The browser streams straight from the source: nothing is downloaded, stored or proxied. Admin-only; the public app and switches are unchanged. Notes: `docs/ADMIN-PLAY.md`. Tests: `npm run test:admin-play`.

## Baby names: 1018 names (`feature/names`)

Baby names grows from 70 to 1018 Sikh and Punjabi names (Gurbani words, Sikh history, Punjabi tradition), each with Gurmukhi, roman spelling, gender, a short meaning in our own words, its first Gurmukhi letter for Naam Karan and an origin note; the 948 new ones are marked needs review for a Punjabi speaker. The app gets search (also across roman spellings), gender and first-letter filters and pages of 50; names now come from the paged `GET /api/names` instead of `/api/content`. The dashboard filters names by review and gender. `npm run seed:names` adds them to a running server without changing or bringing back anything the owner edited or deleted. Notes and sources: `docs/BABY-NAMES.md`. Tests: `npm run test:names`, `node backend/names.test.js`.

## Subliminal Affirmation fixes (`feature/affirmations-fix`)

"Positive Words" is now called **Subliminal Affirmation** on every screen, the dashboard and the docs (switch `feat_affirmations`, route `/affirmations` and saved data unchanged, so old links and settings keep working; the TV app's labels follow). Silent mode (still Experimental and off by default) now really flashes each line and plays the same line as a barely audible voice at the same moment, over the chosen track or a soft noise bed made in code; before, it fell back to Normal without a track. Adds a photosensitivity warning before the first flash, an always-on Stop button, at most 3 flashes a second, soft fades and capped volumes. Notes: `docs/AFFIRMATIONS.md`. Tests: `npm run test:affirmations`.

## TV app for Android TV / Google TV (`feature/tv-android`)

The TV app (`tv/app`, unchanged) packaged for Android TV and Google TV in `tv-android/`: a minimal Java app (androidx.webkit only) that shows the bundled web app full screen in a WebView, offline, with no remote code and network only to the backend it was built with; D-pad, OK, Back, colour and media keys passed to the page; Back on home leaves the app; screen kept on during a session; sound without a click; INTERNET the only permission; no ads or analytics; our own icon and 320x180 banner. Scripts: `setup-android-tools.ps1` (portable JDK 17 and Android SDK into `D:\Claude\android`, no admin rights), `build-apk.ps1` (debug APK for adb), `build-aab.ps1` (signed release bundle for Play; makes the upload key outside the repo the first time), `sync-web.ps1`. Build, lint and aapt checked on Windows; not yet run on a real TV or emulator. Notes: `docs/TV-ANDROID.md`.

## TV app (`feature/tv-app`)

A separate TV app with one feature, Subliminal Affirmation, for LG webOS TVs first and Samsung Tizen second: static HTML5 files in `tv/app/` (no server needed, no accounts, works offline), packaged as `.ipk` (`tv/build-webos.ps1`, LG webOS CLI; `tv/install-webos.ps1` for a TV in Developer Mode) and `.wgt` (`tv/build-tizen.ps1`; unsigned until a Samsung certificate is set up), and served on the website at `/tv` (`rebuild.ps1` keeps it). Its own lists, modes (Flash, Whisper, Silent Experimental), timer and settings, nothing shared with the phone app. Remote only (arrows, OK, Back, colour keys) with a visible focus ring; at most 3 words a second with soft fades on dark blue, a first-run flashing warning, Stop one press away; Web Speech and a soft low-passed noise bed when the TV has them, said plainly when not. New dashboard collection TV: affirmation lists (`GET /api/tv_lists`, not in `/api/content`) and a TV codes page (counts, delete on request). Send to TV in the phone's My lists uploads a plain-text copy of a list under the 6-character code the TV shows (kept 30 days, rate limited, length limits, no accounts; `backend/tvsync.js`, `src/affirmations/tv.ts`). Tested in desktop Chromium only, not yet on a real TV. Notes: `docs/TV.md`. Tests: `npm run test:tv`.

## Kirtan sync (`feature/kirtan-sync`)

Kirtan and Shabad tracks in the Library can show the line being sung in Gurmukhi, lit in time with the audio, with the next line smaller, a Show lines switch and a text size control; tracks without a timing file play as before. Timings are made on the PC by a line-level alignment that allows lines to repeat and be skipped (`scripts/kirtan-sync/`, batch, status and deploy scripts in `C:\SGGS_Work\wordsync`), graded A, B or C, and only A or B deployable files are copied, never over a paath timing file. Sample of 10 tracks: A 3, B 1, C 6. Notes: `docs/KIRTAN-SYNC.md`. Tests: `npm run test:kirtan-sync`.

## Artists (`feature/artists`)

Every Library track shows who sang or read it: under the title in lists, in the player, the Reader and the Kirtan Pothi bars, with Unknown artist shown quietly when nobody is named (the track is never hidden). The artist is filled automatically only from what SikhLive.com states (listing, file name, title, link folder), with a source note, and can be edited per track or in bulk in the dashboard, along with a Gurmukhi spelling and an author (writers of Guru Granth Sahib only). There is a new Artists card in the Library, and an All tracks row on each artist's page. On the owner's 4,779 tracks: 4,674 with an artist, 105 without. Notes: `docs/ARTISTS.md`. Tests: `npm run test:artists`.

## Vyakhya (`feature/vyakhya`)

Vyakhya (explanation by katha) behind `feat_vyakhya` (off by default). On every Nitnem bani and in the Guru Granth Sahib reader: Path only or Path with vyakhya, where one big Listen to vyakhya button plays the path's recording (when the Library has one) and then its katha back to back, streamed by link through the app's shared player, with a speaker picker, play next, resume and a sleep timer; album pages open in the source's own player, and Read the written vyakhya is a small link to Sri Guru Granth Darpan's own page for that Ang. A Vyakhya screen in More lists the seven Nitnem banis and 35 Ang ranges by raag, with language and speaker filters and a plain note when none is listed. Dashboard: new Vyakhya: katha links and Vyakhya: sources collections (editable, importable, exportable; permission status per source, kept out of the app; a hide switch per source) and a list of the banis and Ang ranges still without audio katha. Public `GET /api/vyakhya`. 120 starter rows from our Library index, SikhNet Play, Gurmat Veechar and Sri Guru Granth Darpan (titles and links only, `npm run seed:vyakhya`), all "needs review". Links only, with speaker and source on every item: no meanings of our own, no copied text, no audio downloaded, stored or proxied, nothing autoplays. Owner questions (a granthi to verify each link, permission per source) in `docs/AUDIT-FOLLOWUP.md`. Notes: `docs/VYAKHYA.md`. Tests: `npm run test:vyakhya`.

## Amritvela player (`feature/amritvela-player`)

The Amritvela Trust screen now plays the trust's own YouTube channel, AMRITVELA TRUST LIVE (`@amritvelatrustlive`, channel id `UCsWEj3uf31iAF_STEvO3A2A`), inside the app, so people do not need to install the Amritvela app. YouTube's official embedded player only: an iframe on the web, a WebView on phones (`react-native-webview` 13.16.1 via `npx expo install`, Expo SDK 57 unchanged). The screen opens with a plain Watch button and loads the player only after the tap. It tries the live stream first (`embed/live_stream?channel=...`) and, when the channel is not live or the embed fails, shows the channel's latest uploads (`embed/videoseries?list=UU...`), saying clearly "Watching live" or "Watching a recent video". Nothing autoplays; nothing is scraped, downloaded, stored or proxied; no stream address is used. Open on YouTube stays, with a small secondary link to the Amritvela app. Credit: Amritvela is provided by Amritvela Trust. Videos play from YouTube. We are not affiliated with them. The Amritvela row on Radio now opens this screen. Still behind `feat_amritvela` (off by default); the owner is obtaining Amritvela Trust's permission (`docs/AUDIT-FOLLOWUP.md`). Notes: `docs/AMRITVELA.md`. Tests: `npm run test:amritvela` (24), `npm run test:radio` (16).

## Radio (`feature/radio`)

A Radio screen behind `feat_radio` (off by default, card in More) with plain station names in three groups: SikhNet channels (10), Live Gurdwara channels (31) and Amritvela (one row, shown when `feat_amritvela` is on too). A tap shows a short note ("Plays on the SikhNet website.") and then opens https://play.sikhnet.com/radio in the phone browser; the Amritvela row reuses the Amritvela link helper. Credit: Radio is provided by SikhNet and Amritvela Trust; we are not affiliated with them. No stream addresses, nothing scraped, embedded, proxied, downloaded or stored. Also escapes an apostrophe in the Amritvela dashboard description that stopped `backend/admin.html` from loading. Notes: `docs/RADIO.md`. Tests: `npm run test:radio` (15).

## Amritvela Trust (`feature/amritvela`)

A screen behind `feat_amritvela` (off by default, card in More) with a short description in our own words and one big button, Open the Amritvela app, that opens the trust's official app on the Play Store (`market://` first on Android, then https; https on iOS and web), with the note "Plays in the Amritvela app." and a not-affiliated credit. Nothing from Amritvela is copied, streamed, embedded or stored. A ready-made Amritvela group for the Radio screen is in `src/amritvela/logic.ts`; it is not shown yet because the Radio feature is not on `develop`. Notes: `docs/AMRITVELA.md`. Tests: `npm run test:amritvela` (12).

## Cleanup (`feature/cleanup`)

Housekeeping with no change in behaviour. Every feature stays off by default; no Gurbani, Punjabi, Hindi or calendar text changed.

- **Dependencies:** `npm audit fix` without `--force` (Expo 57 patch updates) takes zod and deepmerge out of the tree, 13 → 7 findings. The rest need Expo SDK 58; each is listed with its risk in `docs/AUDIT-FOLLOWUP.md`.
- **Logging:** no `console.log` was left in the app code (the only ones print test results in `*.test.mjs`).
- **Types:** the easy `any` types in BaniDB, Gurdwara finder, Library, harmonium mic (web) and the player are real types now. Parsers of untrusted JSON keep `any`.
- **Tests:** `npm run test:smoke` builds the web app and opens all 55 routes in headless Chromium (Playwright in a temp folder outside the repo). It fails on a page error, console error, crash or empty page.

## Audit fixes (`feature/audit-fixes`)

Fixes for the High and Medium flaws in `docs/AUDIT-REPORT.md`, plus the one-line Low ones. Every feature stays off by default. Fixed 16, deferred 14, needs the owner 2; open questions are in `docs/AUDIT-FOLLOWUP.md`.

- **Respect:** Subliminal Affirmation never uses Kirtan, Paath, Katha, Dhadi, the kirtan list or a Bani title as a background sound, and the Roman-letter Mool Mantar is refused in lists like the Gurmukhi.
- **Accounts:** a mistyped password on Delete keeps you signed in (403, not 401). Wrong passwords no longer lock the recovery code.
- **Backend:** X-Forwarded-For is believed only from a nearby proxy, and `TRUST_PROXY` defaults to 0 in Docker. "Path Sahib" Library recordings show their reciter. `GET /api/admin/review` counts unchecked Learn rows, and the dashboard warns next to the switch. A `null` body gets a plain 400, and public announcements leave out drafts.
- **App:** no owner-only text for users (Home announcement, Listen, calendar notes), and Home shows only checked dates. Whole-row switches (44 px+, named, `aria-checked`). Nothing is cut at 320 px, and no text is under 12 px. The quick check always answers a tap. "waheguru" works in Pothi word search. The Gurdwara notice names both map servers. Dates are local. The voice language reads "English (India)". A missing Pothi list is explained.
- **Tests:** new or updated cases in the backend, accounts, affirmations, calendar, pothi, learn, gurdwaras, familytree and settings suites. The settings suite also checks that no text is under 12 px and no bare `Switch` is left.

## Voice Tutor (`feature/voice-tutor`)

An optional voice that reads each step aloud in Learn Harmonium (Start here) and Learn Punjabi (course pages, game intros, coach hints), with the words on screen and the spoken sentence lit. Free, on the phone's own voice (`expo-speech`); nothing downloaded or stored on the server. Hindi (hi-IN) first, Indian English second, remembered on the phone; a note in Hindi and English when the phone has no Hindi voice. Play and Pause, Repeat, slow or normal speed, Auto-read (reads, says what to do next, then waits). Stops when the screen closes, waits while a harmonium note plays, never speaks over Listen to me. Gurbani and sacred words are never read by text-to-speech. Hear it shows only for human recordings in `assets/voice/` (none yet); `docs/VOICE-RECORDING-LIST.md` lists the 190 clips to record. Behind `feat_voice` (off by default); Hindi text marked needs-review. Notes: `docs/VOICE-TUTOR.md`. Tests: `npm run test:voice` (31).

## Subliminal Affirmation (Chardi Kala) (`feature/affirmations`)

An original affirmation player behind `feat_affirmations` (off by default). Pick a theme (calm, confidence, gratitude, health, focus, sleep, courage) and short, kind lines show one at a time with a gentle fade; speed, text size, colours and dark mode can be changed. Optional sound: the phone's voice, your own recorded voice (kept in the app's private storage) and a Library track as background sound (streamed from its link, never stored). Loop, shuffle, sleep timer, keep-screen-on, daily reminder. Write, order and save your own lists on the phone. Modes: Normal, Whisper (with an audible minimum) and an optional, clearly labelled Experimental Silent mode that is off by default. 100 original affirmations; Punjabi versions marked needs-review. No Gurbani is looped. Notes: `docs/AFFIRMATIONS.md`. Tests: `npm run test:affirmations` (22).

## Save my progress online (`feature/accounts`)

Optional accounts that carry Learn Harmonium and Learn Punjabi progress (lessons done, mastery scores, mistakes to practise) to a new phone. The app works fully without one and progress stays on the phone by default. Free: the existing backend and its JSON files, no email sending. Username (or email) and a password of 8+ characters, hashed with scrypt and a random salt; a one-time recovery code shown at sign-up; sign-ins that expire after 30 days; lockout after 5 wrong tries. Merge: furthest step and best mastery per item, and mistakes counted as changes so one practised away stays away. The Family Tree is never synced. Download my data and Delete my account in the app; the dashboard sees counts only. Behind `feat_accounts` (off by default). Notes: `docs/ACCOUNTS.md`. Tests: `backend/accounts.test.js`, `npm run test:accounts` (11).

## Design and QA review (`feature/design-qa`)

A review of the whole app as a UX designer, visual designer, accessibility expert, QA tester, performance engineer and privacy reviewer, with small safe fixes. Full report and the owner's decisions: `docs/DESIGN-QA-REVIEW.md`.

- **Bad saved data**: every saved setting is type- and range-checked on load (text size, switches, reminder time, reading positions), and content from the server or its cache keeps the bundled copy for anything that is not a list. Tests: `npm run test:settings` (17).
- **Text size in Settings** with a sample line, so it can be set before opening a bani. A− / A+ stop at the limits and say the current size to screen readers.
- **Not by colour alone**: reader toggles (English, Roman, Larivaar) show a tick when on. Small labels (tab bar, overlines, week bars) are 12 instead of 11.
- **Family tree**: a death date before the birth date, or a date still to come, is refused with a plain message; fields stop at the length that is saved.
- **Gurdwaras**: an empty city search explains what to type; a second tap while searching does nothing.
- **Speed**: themed components no longer re-render on every Simran tap or saved reading position.
- **Backend**: with the default `change-me` password, sign-in works only from the server itself; the login throttle forgets old addresses.

## Kirtan Pothi (`feature/kirtan-pothi`)

Find a Shabad (first letters on a Gurmukhi letter keyboard, words, Ang or raag), read it with BaniDB's translations (translator credited), and play along with Library tracks: the dashboard attaches tracks to a Shabad, and others are suggested from their titles. The sung line is highlighted when a track has word timings; otherwise there is auto-scroll and tap-a-line. My Gutka lists, Favourites and Recently read stay on the phone, and the text of saved Shabads is kept for reading offline. Behind `feat_pothi` (off by default). Notes: `docs/KIRTAN-POTHI.md`. Tests: `npm run test:pothi` (18), `backend/pothi.test.js`.

## Learn Harmonium: coach and Listen to me (`feature/harmonium-coach`)

A kind, rule-based coach and optional live listening for Learn Harmonium. Still behind `feat_harmonium` (off by default). On the phone only: no AI service, no paid API, no network, nothing recorded or uploaded. Full notes: `docs/HARMONIUM.md`.

- **Coach**: a wrong key gets a specific hint ("You pressed Ga. The next note is Re, the white key just left of Ga."); after 2 misses the key blinks and the note is replayed slowly; after 3, **Show me** plays it slowly, then you try again. Short encouragement, and a kind recap.
- **Practice what I missed**: misses are counted per note and step; a short round of the most missed notes takes them off the list.
- **Listen to me**: sing or play a real harmonium near the phone; it says correct, a bit low or a bit high and which way to move (Now you try, Practice what I missed, Play freely). Uses expo-audio's microphone stream (no new package) and a small pure-JS pitch detector; the browser's Web Audio on web. Asks for the microphone with a plain reason; everything works with the keys if refused.
- **Tests**: `src/harmonium/coach.test.mjs` (`npm run test:harmonium-coach`, 16 tests).

## Learn Punjabi: adaptive games (`feature/adaptive-games`)

Every Learn Punjabi game now adapts by itself, behind `feat_games` (off by default). Five tiers from Gentle to Expert: doing well brings quicker bubbles, more choices, look-alike wrong answers (from the coach's table), fewer hints and then no help; struggling makes it easier again. A score is kept on the phone for every letter, sign, word and game. An item is mastered at 90% over at least 10 answers at Expert; the learner is then asked "You are doing great, shall we move on to the next step?" (Yes / Keep practising here, remembered), and new items only come in after Yes. Mastered items come back about once in five questions. Level up messages, and a new **My progress** screen. No network, no AI service. Notes: `docs/ADAPTIVE-GAMES.md`. Tests: `npm run test:adapt` (28).

## Learn Punjabi: coach (`feature/punjabi-coach`)

A rule-based coach in every Learn Punjabi question, behind `feat_games` (off by default). On a miss it says what was picked and how to tell the two apart (a table of look-alike and sound-alike letters and signs, one tip each, needs review); after 2 misses it shows the letter large with its example word, after 3 it offers Show me. Missed letters come back in **Practice what I missed**. On the phone only: no network, no AI service. Notes and reviewer checklist: `docs/PUNJABI-COACH.md`. Tests: `npm run test:coach` (25).

## Learn Punjabi: step by step from zero (`feature/punjabi-tutor`)

A course inside Learn Punjabi that takes a complete beginner from "What is Gurmukhi?" to reading the Mool Mantar word by word. Still behind `feat_games` (off by default). Full notes and the reviewer checklist: `docs/LEARN-GURMUKHI-PUNJABI.md`.

- **27 numbered steps** that open in order: Gurmukhi itself; Ura, Aira, Eri; the 35 letters in rows of five (sound in English letters, an everyday word, a writing guide); the ten vowel signs one at a time; bindi, tippi, addak, pairin; joining letters; everyday words; Gurbani words (Waheguru first); the Mool Mantar word by word.
- **Each step**: big-text pages with every new term explained, Back / Repeat / Next, a quick check (3 in 4 to pass, a calm "Not yet" otherwise), then Play a game with only what has been learned so far. Weak items come back in later checks and on a Time to review card. Progress is saved on the phone; everything works offline. No audio files (Hear it uses the phone's own voice when it has Punjabi).
- **New game**: Sign Mixer (pick the vowel sign that makes the sound), also in the main Games list.
- **Family tree**: the English name is now the only required name; the Gurmukhi name moved behind an optional **Add name in Gurmukhi** button.
- **Content**: all original, all marked needs review. The Mool Mantar text was checked against BaniDB.
- **Tests**: `src/learn/course.test.mjs` (`npm run test:course`, 23 tests: course order, all 35 letters in groups of 4-5, what a word needs, nothing shown before it is taught, checks and games limited to learned items, passing, unlocking, saved data, weak items returning, the Mool Mantar text). `test:learn` updated for the new game; `test:familytree` has a test for the required English name.

## Learn Harmonium: Start here tutor (`feature/harmonium-tutor`)

Lessons H1 to H10 become one guided course for a complete beginner, **Start here**: 27 numbered steps in ten chapters that open one after another. Still behind `feat_harmonium`, which stays off. Full notes: `docs/HARMONIUM.md`.

- **Each step**: a short explanation in big, plain text with a drawn keyboard lighting the keys involved (or a drawn harmonium for its parts), new words explained right there, a **Listen** button, **Now you try** (the next key glows; a wrong key only brings a gentle hint such as "That was Ga. The glowing key is a little to the left"; no fail screens), then a one-line recap. **Back**, **Repeat** and **Quick reminder** on every step.
- **Order**: what a harmonium is and its parts (bellows, keys, stops, drone); how to sit and pump; finding middle Sa; Sa Re Ga Ma Pa Dha Ni (English letters and Gurmukhi); white and black keys (shuddh, komal, tivra); scale up and down (aroh, avroh); finger numbers, 3-note and 5-note patterns; the drone; counting 4 beats, long notes and the metronome; tiny original exercises; reading and playing along with a line of sargam.
- **Words**: a plain-English glossary (25 words, Learn Harmonium > Words). A test checks that every word is explained in the step where a learner first meets it. All Gurmukhi is marked `needs review`.
- **Progress**: finished steps are saved on the phone (`steps` in `sangat-saathi:harmonium:v1`; old saved data loads unchanged). Everything is in the app: works offline, no new audio (Listen uses the existing key sounds).
- **Content**: the lesson rows are now chapter intros, and the exercises and tunes moved to the chapter they practise (each chapter's Extra practice). No new pieces.
- **Tests**: `src/harmonium/course.test.mjs` (`npm run test:harmonium-start`, renamed from `test:harmonium-tutor` on 23 Dec 2026 when the tutor screen took that name, 17 tests: chapter order, every step complete, notation in range, words explained first time, steps open in order and cannot be skipped, saved data cleaned, hints, easy mode, parts, ticks and pumping, counting, the drawing, nothing fetched). `logic.test.mjs` updated for the new chapter mapping.
- **Not verified**: nothing run on a real phone. Checked in a desktop browser with the switch on locally: home with Start here, step 1 (a wrong key gave the hint, the right key gave the recap), step 2 parts, step 3 ticks, step 4 pump strokes, progress kept after a reload, the glossary; no console errors. Steps 5 to 27 were not clicked through.

## Learn Harmonium (`feature/harmonium`)

A playable harmonium and ten lessons, from the first note to simple tunes, and a practice instrument for singing and kirtan. Off by default (`feat_harmonium`, not in `MVP_ON`; `'off'` in `DEFAULT_CONFIG`); the app hides the entry while it is off. Full notes and the real-phone checklist: `docs/HARMONIUM.md`.

- **Instrument**: three-octave scrollable keyboard (37 keys, 64 px white and 45 px black keys, larger for little learners and seniors), every finger followed at once, slide between keys; key names Sargam (komal underlined, tivra marked, octave dots), Western or none; a Sa selector (scale changer, G to F sharp: the sound moves, the keys stay); Sa and Pa drone; bellows volume with an optional pump mode; metronome with clap guides for Dadra, Rupak, Keherva and Teentaal. Players are opened ahead of time so a key press only starts a loop. Goes quiet in the background; pauses Listen. The two playing screens may turn sideways.
- **Sound**: `scripts/make-harmonium-sounds.js` (`npm run sounds:harmonium`) synthesises every note (additive synthesis, two beating reeds, crossfaded seamless loop) into `assets/harmonium/` (48 notes and 2 clicks, 1.6 MB) and writes `src/harmonium/sounds.ts`. No samples, no downloads. How to replace them with real recordings of the same names is in `docs/HARMONIUM.md`.
- **Lessons H1 to H10**, with Learn Punjabi's age groups (one shared answer) and the same kind of on-phone progress and streak: meet the harmonium, Sa to Sa, fingers and alankars, reading sargam, komal and tivra, keeping time, first tunes (Listen / Waiting / Slow), singing with the drone, chords and drones, free practice with recording. A lesson passes when its pieces are played in order; wrong keys are only slips, slow mode is forgiving by half a beat. Seniors and little learners never get a timed mode. The app never judges singing or pitch.
- **Recording**: the keys you played (not the microphone), on the phone only, play back, delete with a confirm step, delete all.
- **Backend and dashboard**: collections `harmonium_lessons`, `harmonium_exercises`, `harmonium_melodies` with SCHEMA checks (notation via `backend/harmonium.js`, tempo, whole taal cycles, lesson codes once each, tools), a required licence field, a "Whose tune is this?" field and a rights warning on the list and form (no notation of existing songs or shabads). Exercises and melodies can be reordered. Import and export include them. Schema `unique` and `notice` are new, generic options.
- **Content**: 10 lessons, 47 exercises (15 alankars), 12 tunes, all written for this app.
- **Dependency**: `expo-screen-orientation` (`npx expo install`). `app.json` orientation is now `default`; the root layout locks the rest of the app upright.
- **Other**: the mini player hides on the two harmonium playing screens.
- **Tests**: `src/harmonium/logic.test.mjs` (`npm run test:harmonium`, 25 tests: note-to-key mapping and Sa shifting, every key has a sound file, touch geometry, sargam parsing and errors, the dashboard check agreeing with the app, melody timing, metronome drift, taal guide, play-along matching and timing, age feel, bellows, seed content, lesson unlocking, bad saved data and recordings). `backend/test.js` checks the default switch, seed counts, notation, taal, tempo, rights, licence, unique lesson codes, import and export.
- **Not verified**: nothing run on a real phone (latency, multi-touch, drone loops, background, landscape, screen readers). Checked in a desktop browser with the switch on locally: home and age question, lesson H1, playing "Find middle Sa" to a pass with simulated mouse presses, progress saved, the free-play screen, recording two notes, saving and deleting it.

## Family tree (`feature/family-tree`)

Build your own family tree on the phone, from one person down through any number of generations. Off by default (`feat_familytree`, not in `MVP_ON`; `'off'` in `DEFAULT_CONFIG`); the app hides the entry while it is off. Full notes and the reviewer checklist: `docs/FAMILY-TREE.md`.

- **App**: More > Family tree and a Home tile. My trees (with a privacy note: everything stays on this phone, no server, no account, no uploads), new tree from one person, rename, delete. Tree view with generations as rows, children grouped under their parents, spouses beside them, fold and open any branch, pinch or Bigger/Smaller to zoom, search by name, Gurmukhi, nickname or village. Person page: photo, names, years, place, phone with Call, relation name, big Add son / daughter / husband or wife / father / mother / brother / sister buttons, family lists with unlink, a dated contact history, edit, draw the tree from here, see relations from here, remove. Add or edit screen with "choose someone already in the tree". Large text and High contrast switches.
- **Rules**: at most two parents, no loops (nobody can be their own ancestor), several spouses, one known parent allowed, siblings worked out from parents (a parent with no name joins them when none is known).
- **Relation names**: dada, dadi, nana, nani, taya/chacha (by birth year), bua, mama, masi, their spouses, cousins, nephews and nieces, grandchildren, in-laws and step family, in Gurmukhi and Roman letters with an English path, from any person's point of view. All marked for review by a Punjabi speaker.
- **Backup**: save a backup file (JSON, no photos) through the share sheet or a download, open one back as a new tree (checked and repaired), print or save a PDF (`expo-print`). Phones are left off the printed page unless switched on. No cloud.
- **Big trees**: rows are virtualised and a wide generation draws only the cards near the screen (`feature/family-tree-visible`); trees over 80 people open with deep branches folded. Tested with 500 people.
- **Dependencies**: `expo-image-picker` (gallery only; camera and microphone permissions blocked), `expo-document-picker`, `expo-sharing`, `expo-print`, installed with `npx expo install`.
- **Backend and dashboard**: `feat_familytree` switch in App settings with a description. No server data: the backend never sees a tree.
- **Tests**: `src/familytree/logic.test.mjs` (`npm run test:familytree`, 27 tests: relation rules, loop prevention, relation names, layout and folding, 500 people, search, import and export, saved data, printable page). `backend/test.js` checks the switch is off and not MVP.
- **Not verified**: pinch zoom, gallery, share sheet, PDF and file opening on a real Android phone or iPhone. The relation names need a Punjabi speaker.

## Learn Punjabi: levels and bubble games (`feature/punjabi-games`)

Ten levels and five games for reading, writing, understanding and speaking Punjabi in Gurmukhi, for ages 4 to 60+. Off by default (`feat_games`, not in `MVP_ON`; `'off'` in `DEFAULT_CONFIG`); the app hides the entry while it is off. Full notes and the reviewer checklist: `docs/LEARN-GURMUKHI-PUNJABI.md`.

- **App**: More > Learn Punjabi and a Home tile. Asks who is learning on first open (Little learners, Kids, Teens, Adults, Seniors; stored on the phone only, no account). Today card (streak that forgives one missed day, answers today, reviews due, kind message), a ten-level map, the games, settings (learner, easy mode, calm motion, optional stopwatch, placement check, clear progress).
- **Levels**: sounds, letters, vowel signs, special signs, words by theme, sentences, reading with tap-for-meaning, tracing, spelling and dictation, mastery review with spaced repetition. 80% of the last 20 answers opens the next level; earlier levels stay open; a short placement check can open more.
- **Games**: Letter Pop, Word Builder, Sentence Bubbles, Match Pairs, Trace It. Hints, calm retries, no timers by default, no ads, offline. Speak uses the phone's Punjabi voice when it has one, then a self-rating that is never marked. Tracing is a coarse coverage check, not handwriting recognition.
- **Backend and dashboard**: new collections `learn_words`, `learn_sentences`, `learn_passages` with SCHEMA checks (Gurmukhi only, one emoji, word bubbles that add up to the sentence, passage lines that match, glossary format), a "Checked by a Punjabi speaker?" field, export and import. Field `check` functions now get the whole row.
- **Content**: 182 words, 72 sentences, 8 passages, all original and all `needs review`. Letter data gains base sounds, vowel sign spellings, the special signs and the pair bindi letters.
- **Dependency**: `expo-speech` (installed with `npx expo install`).
- **Tests**: `src/learn/logic.test.mjs` (`npm run test:learn`, 30 tests: answer checking, scrambles never solved, unlocking, age settings, spaced repetition, streak, bad saved data, placement, tracing, seed content). `backend/test.js` checks the default switch, the seed counts and review marks, and the new field rules.
- **Not verified**: text to speech and tracing on a real phone; screen readers with Gurmukhi bubbles. The content needs a Punjabi speaker (checklist in `docs/LEARN-GURMUKHI-PUNJABI.md`).

## Library from SikhLive.com (`feature/sikhlive-library`)

Browse and stream SikhLive.com audio (permission from SikhLive). Text and links only; the app streams each https link. Off by default like the other new switches (`feat_library`, not in `MVP_ON`; `'off'` in `DEFAULT_CONFIG`).

- **Import**: `node scripts/import-library.js <csv> [--dry-run]` (repo root or `backend/`) reads Heading, Artist, Album, Title, AudioUrl, SourcePage, Credit, LicenceNote, Approved and writes `DATA_DIR/library.json`. Cleaning in `backend/library.js`: trim; artist names merged with `backend/library-artists.json` (names only) and trailing numbers stripped ("Harjinder Singh 3"); case and spacing variants folded; track numbers, "(SikhLive.Com)" tags and "_2" copy marks stripped from titles; a blank title taken from the file name; only `https://sikhlive.com` links; duplicate links dropped; id = first 12 hex of SHA-1 of AudioUrl. `approved` is true for every heading except Sikh Songs. Every track is checked against `LIBRARY_SCHEMA` on import and whenever the server loads the file. The real CSV: 4,779 rows, 4,779 tracks, 252 artists, 4,066 shown (713 Sikh Songs off).
- **Public API** (approved tracks only, gzip, ETag, 1-minute cache): `GET /api/library/headings`, `/artists?heading=`, `/albums?artist=&heading=`, `/tracks?heading=&artist=&album=&q=&offset=&limit=` (50 at most, search on title/artist/album, best matches first), `/track/:id`. 404 while `feat_library` is off. `/api/content` is unchanged.
- **Dashboard**: a **Library (SikhLive)** page (`GET`/`PUT /api/admin/library`): switch headings or artists on/off (artist wins over heading, "Default" goes back to the import), counts shown/total, a licence note per source (the Credit value) that replaces the CSV note in the app. Stored in `DATA_DIR/library-settings.json`, kept across imports.
- **App**: More > Library (when `feat_library` is on and the build has `EXPO_PUBLIC_API_URL`): heading cards, artists (with a name filter), albums, tracks 50 at a time, search across everything. Track row: title, artist, grey "Source: SikhLive.com" and "Open original page". Player: new `library` kind in the shared player; play/pause, next/previous within the album (and plays on to the next track), a draggable seek bar (`src/listen/SeekBar.tsx`, screen-reader adjustable), lock-screen/background playback as for kirtan. "Save for offline" (`expo-file-system`, Android/iPhone only) downloads one track on tap, shows saved state, plays the local copy, and can be deleted; saved tracks are listed under Saved for offline. Errors: no internet, "This track is not available" with Open original page, loading spinners.
- **Dependencies**: `expo-file-system` (already in the tree via Expo), and `react-dom` + `react-native-web` for the web preview (`npm run web`, port 8082). Installed with `npx expo install`; expo-doctor passes.
- **Tests**: `backend/test.js` imports a fixture CSV through the script and checks cleaning, Sikh Songs off, approved-only filtering, paging (60 tracks: 50 + 10, limit capped), search, the dashboard switches and licence note, settings kept across re-import, a refused bad file and the feature switch. `src/library/logic.test.mjs` (`npm run test:library`) checks parsers, paging, the queue, error text and the saved-for-offline list.
- **Not done**: Home "Continue listening" still shows only radio and kirtan. Next/previous covers the tracks loaded so far in an album (50 at a time). The licence note in the CSV says "permission email sent" for 3,208 Kirtan rows; set the real note per source in the dashboard.

## Wiring 3 handoff items (`feature/wiring-3`)

Does the open items from `docs/handoff-wiring2.md` and `docs/handoff-enable.md` (both deleted). What is still open is in `docs/handoff-wiring3.md`. No feature switch changed and no schema field changed.

- **Mini player**: `Screen` (`src/ui.tsx`) and the Simran tab add `useMiniPlayerSpace()` to their bottom padding, so the mini player no longer covers the last row.
- **Calendar reminders**: `/calendar` is an allowed notification route and both `scheduleOnce` calls in `src/calendar/hooks.ts` pass it, so a tapped calendar reminder opens the Calendar (it opened Hukamnama).
- **Simran colours**: WeekBars and BreathRing use the theme accent (`t.accent` + alpha) instead of fixed marigold, so they follow the admin's accent.
- **Home**: a Baby names tile in Explore when `feat_names` is on.
- **Settings**: "Reset reading progress" now clears every reader position and "Read today" mark (`clearReaderState()` in `src/readerState.ts`) and the old-build scroll offsets (`clearProgress()` in `src/store.tsx`), instead of saving a top-of-page position for each key. The confirm text says the ticks are cleared.
- **BaniDB**: removed the unused `getAng()` and `searchFirstLetters()`.
- **Backend**: the default accent is `#F2B134` (was `#B7791F`) and the error says "Accent must look like #F2B134". With `TRUST_PROXY=1` the login throttle counts the last `X-Forwarded-For` entry (the one Caddy adds), so 10 bad passwords lock out that client, not every admin; `docker-compose.yml` sets it. Without it the header is ignored.
- **Admin**: schema `hint`s (calendar dates, audio licence) show under their field in the edit dialog, linked with `aria-describedby`. The feature descriptions for Guru Granth Sahib, The Gurus, Gurdwaras and Baby names match what was built.
- **Tests**: `backend/test.js` checks the default accent, that `X-Forwarded-For` is ignored without `TRUST_PROXY`, and (on a second server with `TRUST_PROXY=1`) that a locked-out client doesn't block others. Root `npm test` runs the backend suite (which runs all 8 app test files); `test:reader`, `test:calendar`, `test:gurdwaras`, `test:gurus`, `test:listen`, `test:names` and `test:sakhis` run one file each.
- **Docs**: `docs/SETUP.md` warns that `cp .env.docker.example .env` overwrites the app's `.env`, explains `BACKEND_BIND=0.0.0.0` for testing from a phone and links `docs/DEPLOY.md`. `docs/PRIVACY-TEMPLATE.md` describes the Gurdwara finder as built (rounding to about 100 m, 5/15/30 km, the `private.coffee` mirror, Nominatim city search, saved results without your position, directions in the maps app). README mentions `TRUST_PROXY`.
- **app.json**: `ios.infoPlist.ITSAppUsesNonExemptEncryption: false`.
- **Repo**: deleted the stray root file `.txt | Measure-Object -Line`.
- Already done before this branch (checked, no change): the Gurdwara finder rounds coordinates to 3 decimals (`roundCoord` in `src/gurdwaras/logic.ts`), and `cd backend && npm test` already ran every app test file.

## Four more features on by default (`feature/enable-features`)

- **On by default now**: Guru Granth Sahib (`feat_sggs`), The Gurus (`feat_gurus`), Gurdwaras (`feat_gurdwaras`) and Baby names (`feat_names`), in both `MVP_ON` (`backend/server.js`) and `DEFAULT_CONFIG` (`src/content.tsx`). The dashboard lists them under "MVP features".
- **Still off**: Listen (no licensed audio yet), Calendar (starter dates unverified) and Learn Gurmukhi (letters need review by a Punjabi speaker). The owner can switch them on from **App settings**.
- **Existing servers**: a server that has saved settings before keeps its saved switches in `backend/data/config.json`, so the four features stay off there until switched on in the dashboard. New servers and the app without a backend use the new defaults.
- **Tests**: `backend/test.js` checks the full default set (eight on, three off) and that the schema's `mvpOn` includes `feat_names` but not `feat_listen`.
- **README**: feature list, test and type-check commands, a "Switching features on" section, a Screenshots note and an updated "What is not verified".
- Still open: the content checks for The Gurus and Baby names listed below, and the items in `docs/handoff-enable.md`.

## Integration wiring 2 (`feature/integration-wiring-2`)

Wires together the twelve branches below. Their handoff notes were deleted after this merge; what they contained is summarised under each branch. Items still open (they live in files this branch couldn't edit) are in `docs/handoff-wiring2.md`. No feature switch changed and no schema field changed.

- **Home**: "Next up" (calendar) after the Hukamnama card; "Continue from Ang N" once an Ang has been read, shown before or after the Simran / Continue reading row depending on which was read more recently; a progress bar (and "34% read" for screen readers) on Continue reading while a bani is part-read; "Continue listening" after that row; "Story of the day" before Explore. Each card hides itself when its feature is off (`feat_calendar`, `feat_sggs`, `feat_listen`, `feat_sakhis`). NextUp also keeps calendar reminders in step, since Home is always mounted.
- **Saved**: grouped under Nitnem, Hukamnama, Guru Granth Sahib, Stories, Baby names and Other, each with its own icon. Angs open on that Ang (`/sggs?ang=N`) and sort in book order; stories open their detail screen ("Story (no longer available)" if deleted); names open the names screen ("Baby name (removed)" if deleted); old Hukamnamas show their date and say they open today's. Unknown keys are listed but not tappable. Before, `sakhi:` and `name:` keys showed as "Hukamnama" / "Ang n5" and opened `/sggs`.
- **Settings**: "Reset reading progress" (with a confirm) sends every reader position, including old-build scroll offsets, back to the top; "Read today" ticks are kept. Simran goal pills come from `GOALS`, and a custom goal shows "Custom goal: N (change it on the Simran tab)".
- **Notifications**: `app/_layout.tsx` calls `syncRemindersOnStart()` on every start and `listenForNotificationTaps()` in `Shell`, so a tapped reminder opens Hukamnama (Amrit Vela opens Nitnem), including the tap that launched the app.
- **Tests**: `cd backend && npm test` now also runs every app test file (`scripts/test-*.mjs`, `src/**/*.test.mjs`, 8 files today, Node 22.18+) and fails if any fails.

## Summaries of the branch handoff notes

### Accent colour (`fix/accent-color`)
- `useTheme()` follows the admin's accent (`accentPalette()` in `src/ui.tsx`; a copy is in `backend/admin.html`, keep both in sync; tests pin `#8B0000` → `#B45B5B` with white text and `#FFFF00` → `#CCCC00`). Only `#RRGGBB` is accepted; empty, invalid or the old `#B7791F` mean the design marigold `#F2B134`. Text on the accent reaches 4.5:1, the accent on navy and dark 3:1. `DEFAULT_CONFIG.accent` is `#F2B134`. The admin has a live light/dark preview.
- Open: the server default is still `#B7791F`; Simran's WeekBars and BreathRing hard-code marigold.

### Calendar (`feature/calendar`, `feat_calendar` off)
- Events take MM-DD (every year) or YYYY-MM-DD (one year), validated per field by a generic `check()` in `clean()`; new `category` (Gurpurab, Historical, Other) and `checked` fields; starter events say "Date to be verified".
- `src/calendar/` logic (tested), month grid with coloured dots and a legend, Upcoming list, detail sheet, reminder switches (8 AM the day before, ids `calendar:<id>`, saved under `sangat-saathi:calendar:reminders:v1`, resynced when content changes), Home `NextUp` card.
- Open: reminder taps open Hukamnama until `/calendar` is added to `ROUTES`; the admin doesn't show `hint`. iOS keeps at most 64 pending notifications.

### Go-live prep (`feature/docker-deploy`)
- Dockerfile owns `/data`, has a healthcheck and refuses an empty or `change-me` password; Compose binds `127.0.0.1` (`BACKEND_BIND`) with an optional Caddy HTTPS profile; `eas.json` preview APK and production AAB; `docs/DEPLOY.md`, `STORE-CHECKLIST.md`, `PRIVACY-TEMPLATE.md`.
- Docker was not built or run. Open: `app.json` ids, icons and permissions; login throttle behind a proxy; `docs/SETUP.md` notes; the stray root file.

### Gurdwara finder (`feature/gurdwaras`, `feat_gurdwaras` off)
- Overpass search (`amenity=place_of_worship` + `religion=sikh`) with the point rounded to about 100 m, one retry then the `private.coffee` mirror, 35 s timeout, de-duplicated results sorted by distance (max 60); Nominatim city search only on Search, at least 1.1 s apart, cached; directions through `geo:` / Apple Maps; share text never includes your position.
- Saved results under `sangat-saathi:gurdwaras:last:v1` (no search origin); radius pills 5/15/30 km; an explanation card before the permission prompt, city search when denied, "Open Settings" when blocked; OSM credit always shown. 13 offline tests (`--live` for the real servers).

### Ten Gurus (`feature/gurus`, `feat_gurus` off)
- Optional `born`, `place`, `summary` and `teachings` fields; seed written in our own words; Guru Tegh Bahadur Sahib Ji's gurgaddi is 1664, so the guruships run back to back from 1469 to 1708. Timeline strip, numbered cards with life bars, a detail page with facts, teachings, related sakhis (when `feat_sakhis` is on) and previous / next.
- To verify: birth dates (Julian, Bikrami and Nanakshahi differ), dates shown without "approx.", ages at gurgaddi, birthplace spellings, the Shah Jahan medicine tradition, and the "Standardised the Gurmukhi script" wording.

### Listen (`feature/listen`, `feat_listen` off)
- One shared `expo-audio` player (`useListen()`) with background play, lock-screen controls, clear states, 20 s start and 15 s buffering timeouts, friendly errors, live radio reconnect, kirtan resume, a 15/30/60 min sleep timer, and the last item under `sangat-saathi:listen:v1` (played only if still in the content). Listen tab with Radio and Kirtan, search and filters; mini player; Home `ContinueListening`. Optional `license` field on radio and kirtan. No audio URLs added.
- Not checked on a device: background playback, lock screen, the silent switch, the sleep timer while locked.

### Baby names (`feature/baby-names`, `feat_names` off)
- Search, All / My shortlist, gender pills (Boys and Girls include unisex), an A to Z strip, a detail sheet with share; the shortlist uses favourites `name:<id>`. New optional `gurmukhi` and `pronunciation` fields; 70 seed names.
- To review: Chardi Kala, Satnam, Inderpal, Karamjit, Sukhmani, Ekam, compound meanings, Gurmukhi spellings and genders.

### Nitnem reader (`feature/nitnem-reader`)
- `src/readerState.ts` (`sangat-saathi:reader:v1`) keeps the position per reader key by verse and ratio (max 200), "read today" per local day (60 days) and the auto-scroll speed. The Reader resumes accurately, keeps the same verse on screen across size and toggle changes, marks a bani read at the end, has Slow / Medium / Fast auto-scroll that stops at the end, and copies a verse on long-press (`expo-clipboard`). Nitnem shows "Read today: n of 7" and progress per bani. Hukamnama and SGGS get the same behaviour.

### Notifications (`feature/notifications`)
- Local only. Daily Hukamnama and optional Amrit Vela reminders (own time and message, max 120 characters) under `sangat-saathi:reminders:v1`, with fixed ids so there are no duplicates; an Android channel before asking; permission help with "Open settings"; a test notification; tap handling (`/hukamnama`, `/nitnem`); and `scheduleOnce` / `cancel` helpers for other features. The time picker is built from plain buttons. Test on a development build.

### Sakhis (`feature/sakhis`)
- Optional `lesson` field, set on every seed story; three new retellings (s8 Mata Khivi's Kitchen, s9 First the Langar, s10 The Long Beard). Search, filter pills by person, reading time, a detail screen with text size, Save (`sakhi:<id>`), Share, "What it teaches" and previous / next; Story of the day on Home. Story text size under `sangat-saathi:sakhis:textSize`.

### SGGS reader (`feature/sggs-reader`, `feat_sggs` off)
- Checked against the live BaniDB API on 2026-10-21 (Ang 1431 quietly returns 1430, so the app checks the range). `src/sggsState.ts` keeps the last Ang and the last 20 Angs for offline reading; an index with Continue, a jump field, Gurmukhi first-letter search and bookmarks; a navigator with a slider; a one-time respect note; `/sggs?ang=700` opens an Ang directly. Bookmarks are the store's `ang:` favourites.

### Simran (`feature/simran`)
- `todayKey()` uses the local date (before, taps before 05:30 IST counted for the previous day). Store v2 with `migrate()`, a goal saved per day, `resetSimranToday()`, Undo, Add 10, custom goals (1 to 100,000), a streak, 7-day bars, an optional note and breathing ring (off with Reduce Motion), and saving when the app goes to the background. `npm run test:simran`.

## Integration wiring (`feature/integration-wiring`)

Finishes the cross-branch items from the four handoff notes below, which were deleted after this merge. No feature switch changed.

- **Nitnem titles**: `src/data/nitnem.ts` has a `gurmukhi` title per bani, copied from BaniDB's `gurmukhiUni`. The Nitnem screen uses it, and its local `GURMUKHI_TITLE` map is gone. `scripts/check-banidb.js` now checks these titles against the live API too.
- **One design system for Learn Gurmukhi**: `GURMUKHI_FONT` is `fonts.gurmukhi` (Noto Sans Gurmukhi). The screens use `GText`, `ProgressBar`, `type` and `radius` from `src/ui.tsx`, with no `fontWeight` on custom fonts. Practice answers were both marigold in dark mode. Right and wrong now also differ by tint and icon.
- **Hukamnama**: `Reader` takes an optional `header`. The Hukamnama date · Ang line and the offline note are shown there, using the shared type styles.
- **Reader Retry** used to leave the error message on screen after a successful retry. It now reloads properly.
- **Last read**: the store has `lastRead: { [readerKey]: ms }`, set when text loads and when scroll progress is saved. Home's "Continue reading" card opens the bani you read most recently and shows when ("Read 5 min ago"). Older saved progress without a time still works.
- **Cache cleanup**: `removeOldCache()` runs at start and deletes the unused `banidb:hukam:<date>` and `banidb:bani:<id>` keys.

### Still open
- Favourites saved under the old Anand Sahib id (`bani:21` now opens Rehras Sahib). This only needs a migration if builds with the old ids reached users.
- The admin's `accent` setting is saved but the app doesn't use it. The palette lives in `src/ui.tsx`.
- A Punjabi speaker should review the Learn Gurmukhi letter names and example words (list below).
- Not yet checked on a native device: splash-to-fonts, switch colours, tab bar height with a home indicator, and one Gurmukhi practice round.

## Earlier branches (summarised from their handoff notes)

### Design system (`feature/design-system`)
- Restyled the whole app to the approved design: cream / navy / marigold; Fraunces, DM Sans and Noto Sans Gurmukhi, loaded in `app/_layout.tsx` with the splash held until fonts are ready (or fail). The splash config needs a native rebuild.
- `src/ui.tsx` kept every old export and added palette keys (`reader`, `icon`, `onAccent`, `mint`, `sand`, `navy`, `onNavy`, `onNavySub`, `track`), `fonts`, `type`, `typo()`, and the components `IconChip`, `SectionTitle`, `GText`, `ListGroup`, `ListItem`, `ProgressBar`. Rules: `primary` always pairs with `onPrimary`; never put white text on `accent`; `icon` is only for icons; no `fontWeight` with custom families; touch targets are at least 44px.
- Behaviour the design needed: Nitnem time-of-day filter, Simran goal pills, Home "Continue reading" card, Reader bottom bar (Auto-scroll, Save), Sakhi reading time.
- Found that the app didn't bundle from a clean install because `babel-preset-expo` was missing at the top level. Since fixed on develop (`babel-preset-expo` in devDependencies).

### BaniDB data layer (`feature/hukamnama-banidb`)
- Checked against the live API on 2026-10-21. `node scripts/check-banidb.js` re-checks it, with samples in `scripts/samples/`.
- Fixed: the Hukamnama mapper (it showed blank rows), bani responses that mixed every recension (`getBani(id, length = 's')`, default SGPC), bani verse ids, the Nitnem ids (Anand Sahib 10, Rehras Sahib 21), the Hukamnama cache key (local date, not UTC), and fetching (10 s timeout, one retry, empty results never overwrite the cache).
- Added `getHukamnamaWithMeta({ force? })` → `{ verses, fromCache, date, ang, shabadIds, fetchedAt }`, with one cached copy under `banidb:hukam:latest`.
- Ideas for later: a recension setting passed to `getBani`, and pull-to-refresh on Hukamnama using `{ force: true }`.

### Admin dashboard (`feature/admin-dashboard`)
- New admin endpoints: `stats`, `:collection/order` (gurus, radio, kirtan), `export`, `import` (validated in full before anything is written), and `logout-all` (rotates the signing secret). `schema` also returns `mvpOn`, `orderable` and `collectionFeature`.
- `server.js`: `ORDERABLE` and `COLLECTION_FEATURE` maps, `cleanConfig()` split from `saveConfig()`, and `fieldError()` for per-field 400s. JSON parse errors no longer echo the input. The admin page is served with a per-request CSP nonce and security headers.
- `admin.html`: `FEATURE_INFO` holds the flag descriptions (add one for each new `feat_*`), MVP/Extras grouping comes from `MVP_ON`, and there are no inline `on*=` handlers (the CSP blocks them).
- The app needed no changes. A reorder or import bumps `version`.

### Learn Gurmukhi (`feature/gurmukhi`)
- Checked and typed the 35 letters and 9 vowel signs (`src/data/gurmukhi.ts`). Fixed several names (oorha, airha, eerhi, nganga, njanja, naana, vava). Letter pairs with the same name are told apart by Roman reading and sound.
- New: progress saved under `sangat-saathi:gurmukhi:v1`, a letter grid, a letter detail view, and a 10-question practice quiz. `feat_gurmukhi` is still off.
- Needs review by a Punjabi speaker: name spellings, the missing example words for ਙ and ਞ, the example spellings (ਖਿੜਕੀ, ਤਿੱਤਲੀ, ਟਾਹਣੀ, ਠੋਡੀ, ਕੱਪੜਾ, ਭਾਂਡਾ, ਮੀਂਹ, ਏਥੇ, ਵੇਲਾ, ਮੇਜ਼), and the simplified tonal sounds. No audio yet; any future audio must be licensed.
