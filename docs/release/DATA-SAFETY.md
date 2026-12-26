# Data safety answers (Google Play) and App Privacy (Apple)

Worked out on 23 December 2026 from the code on branch `feature/more-release`. Each row names the file it was checked
in. **Checked again on 24 December 2026** against every `fetch` in `src/` and `app/`, every address of the backend that
takes something from the app, and the switches that are on (`MVP_ON`); what changed is listed at the end.
These answers must match docs/release/PRIVACY-POLICY.md. They replace the "Data safety answers" table in
docs/STORE-CHECKLIST.md, which still says no data is collected and was written before the Gurdwara finder, Radio and the
recorder codes were switched on by default.

## Which features count

The live server decides what is on (`MVP_ON` in `backend/server.js`), and the owner can switch a feature on from the
dashboard **without a new build**. Google's form describes what the app does, so:

- **Part A** below is what the app sends with the features on by default today. Answer at least this.
- **Part B** is code that is in the build but off by default. Before switching any of these on, update the Play form,
  Apple's App Privacy answers and the privacy policy first. The safer choice is to declare Part B now for every feature
  you may switch on during this release (owner decision, listed in docs/NEEDS-HUMAN-release.md).

What the app never does, in any configuration (checked in `package.json` dependencies and every `fetch` call in `src/`
and `app/`): no advertising SDK, no analytics SDK, no crash reporter, no advertising ID, no contacts, calendar, SMS, call
log, health, financial or file data, no tracking across apps.

## Part A: on by default

| Data sent off the phone | Where it goes | Play data type | Collected / Shared | Required or optional | Purpose | Ephemeral | Checked in |
|---|---|---|---|---|---|---|---|
| Device location rounded to about 1 km (2 decimal places), once per Gurdwara search after the person taps and allows; rounded to about 100 m (3 decimal places) only when our server does not answer and the phone asks the map itself | our server, which asks `overpass-api.de` or `overpass.private.coffee` for the area; else those two directly | Location: **Precise location** (both are finer than Google's 3 km² line), and **Approximate location** because the manifest asks for coarse too | Collected: Yes. Shared: Yes (a third party receives the area; see note 1) | Optional | App functionality | Yes (our server keeps the map's answer for an area, never who asked: backend/gurdwarafind.js) | src/gurdwaras/find.ts, src/gurdwaras/logic.ts, src/gurdwaras/hooks.ts |
| Google map of a Gurdwara, a town or the area around the person (rounded to about 1 km), and for directions the typed start or the device location rounded to about 100 m (added 26 December 2026) | `www.google.com` (Google's own map in a frame), after a note the person reads first | Location: **Precise location** and **Approximate location** | Collected: Yes. Shared: Yes (Google) | Optional | App functionality | Yes for us (nothing is kept by the app or our server) | app/gurdwara-map.tsx, src/gurdwaras/maps.ts, backend/mediaresolve.js |
| A town name the person types in the Gurdwara finder, when it is not one the app knows | our server, which asks `nominatim.openstreetmap.org`; else that search directly | Location: Approximate location (a typed place) | Collected: Yes. Shared: Yes | Optional | App functionality | Yes (our server may keep where a town is, never who asked) | src/gurdwaras/find.ts (findTown), backend/gurdwarafind.js |
| Words typed in a search: Gurbani search, and the search boxes of the app's own lists (Library, Kirtan library, Baby names, Kirat with its town) | `api.banidb.com` for Gurbani, our server for its own lists | App activity: **In-app search history** | Collected: Yes. Shared: Yes for BaniDB (a third party receives them; note 1 fits here too) | Optional | App functionality | Yes (nothing is kept by our server; backend/server.js writes no search down) | src/api/banidb.ts, src/pothi/api.ts, src/search, src/kirtanlibrary/hooks.ts, app/kirat/index.tsx |
| Which recording failed to play (Radio, Kirtan, Library, Sehaj Paath, Daily Hukamnama, Amritvela, Vyakhya and the link lists) and one reason word; never a person's private library or an outside page | our server, counts only | App info and performance: **Diagnostics** | Collected: Yes. Shared: No | Required (sent automatically when playback fails; note 2) | App functionality | No (a count is kept) | src/listen/report.ts, backend/listenfail.js |
| A Kirat post (on since 22 December 2026; added here 24 December): title, words, town, country, the contact name, phone, WhatsApp or email its author types, up to 4 photos, a video link; for an Ardas request a first name or none | our server; once approved, everyone using Kirat | Personal info: **Name, Email address, Phone number, Other info**; Photos: **Photos**; App activity: **Other user-generated content** | Collected: Yes. Shared: No (made public by its author; owner to confirm) | Optional | App functionality | No (deleted by its author, or 30 days after it ends or is refused) | app/kirat/post.tsx, src/kirat/photos.ts, src/kirat/logic.ts, backend/kirat.js |
| A Professionals entry (added 25 December 2026): name, profession, city, years of experience, languages, phone number and registration number, typed by the person, with a box agreeing that all but the registration number are shown to everyone | our server; once the owner approves it, everyone using Professionals (the registration number is for the owner only and is never shown) | Personal info: **Name, Phone number, Other info** | Collected: Yes. Shared: No (made public by its author; owner to confirm) | Optional | App functionality, Fraud prevention, security and compliance | Yes: in My entry, on the phone that sent it (the phone keeps a key, the server only its hash); the owner can edit, hide or delete it in the dashboard, and one not approved is deleted after 30 days | app/professionals/register.tsx, app/professionals/mine.tsx, src/professionals/logic.ts, backend/professionals.js |
| A report about a Kirat post: the reason and a short note the person may add | our server, read by the owner and helpers | App activity: **Other user-generated content** | Collected: Yes. Shared: No | Optional | App functionality, Fraud prevention, security and compliance | No (kept until the post is deleted or the report is dismissed) | app/kirat/[id].tsx, backend/kirat.js |
| News alerts and the Hukamnama alert (on since 26 December 2026; nothing is sent until a person switches one on): the phone's Expo push token, or the browser's push subscription; which papers they chose and what they hide on the News page; quiet at night or not; time zone; app language | our server, and Expo's push service (then Google or Apple) to deliver | **Device or other IDs**; App activity: **Other actions** (the choice of papers) | Collected: Yes. Shared: No (Expo delivers as a service provider) | Optional | App functionality | No (kept while an alert is on, deleted when all are off or when the push service says the device is gone) | src/alerts/store.ts, backend/alerts.js, backend/newspush.js |
| A voice recording of one letter or word, only from a person the owner gave a recorder code, after they press send | our server; once approved it is played to every user of Learn Gurmukhi with the recorder's name | Audio: **Voice or sound recordings** | Collected: Yes. Shared: No (note 3) | Optional | App functionality | No (kept until removed) | src/gurmukhi/recordApi.ts, backend/gurmukhisound.js |
| A copy of one affirmation list (its name and lines), only when the person types the code their TV shows and presses Send (Positive affirmations, `feat_affirmations`, on since 26 December 2026) | our server, read by that TV; deleted 30 days after its last change | App activity: **Other user-generated content** | Collected: Yes. Shared: No | Optional | App functionality | No | src/affirmations/tv.ts, backend/tvsync.js |

**Saved and Simran in sync, accounts and server reminders** (they were unclear here before). Saving Saved items and Simran
counts to an account has its switch on (`feat_sync_saved_simran`), but it does nothing without an account, and accounts are
off (`feat_accounts`), so today nothing of it leaves the phone: it belongs to Part B with accounts. Reminders are made by the
phone itself in the Android and iPhone app; only the **website** has them sent by our server (src/calendar/remindStore.ts, backend/remindpush.js),
and store forms are about the store app, not the website. The owner's own page My private library (app/my-library.tsx) sends
the dashboard password to our server to sign in; it is for the owner alone and holds no user's data.

Not collected in Part A (stays on the phone): favourites, progress, Simran counts, reminders, alarm times, downloads,
Sing Kirtan and Learn Gurmukhi recordings made without a code, settings (checked in the AsyncStorage keys of each
feature and the microphone text in app.json).

Content requests (BaniDB, our `/api/content` and lists, radio streams, official players, OpenStreetMap map pages) carry
no user data besides the words of a search (the row above). When a page or a recording from one of the app's lists is opened,
its address may be sent to our server to find its saved copy, its audio, or whether it can be shown inside the app
(`/api/saved-pages`, `/api/page-audio`, `/api/framecheck`); nothing about the person goes with it and it is not kept. The IP address each server sees is not "collected" by the app for Play's form; our server keeps no request
log (backend/server.js has no request logging; an error line names the page asked for, never who asked). The limits against
abuse (sign-in, Kirat, feedback, Ask, failure counts) hold the address in memory only, and a restart forgets it.

**Notes**

1. Google exempts a transfer to a third party that the person starts and expects. The location notice in the app names
   our server and both Overpass servers before the search (`LOCATION_NOTICE`), and the note before the first Google map names Google, so "Shared: No" can be argued. Answering **Yes** is the
   safe choice and costs nothing.
2. A failure report holds no user or device data at all. Declaring it as Diagnostics is the cautious answer; leaving it
   out can be argued because it describes content, not the person. Keep it declared unless Play's help says otherwise.
3. Approved recordings are heard by other users, chosen by the owner. They are not passed to another company, so this
   is not "sharing" in Play's sense; it is the purpose the recorder agreed to (`consent: true`).

4. Reminders and the alarm are scheduled by the phone app itself, so nothing about them is sent. Only the website sends a
   reminder's time, title and the browser's push subscription to our server (`feat_reminders_fix`, backend/remindpush.js,
   src/calendar/remindStore.ts syncWebPush). The store forms are about the phone app; the privacy policy covers the website.

### Part A answers, question by question

| Play Console question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes** |
| Is all of the user data collected by your app encrypted in transit? | **Yes**. Every address is https and the Android build turns plain http off (plugins/withRadioNetwork.js). The production `EXPO_PUBLIC_API_URL` must be https. |
| Do you provide a way for users to request that their data is deleted? | **Yes**. The author of a Kirat post can delete it in My posts, on the phone that sent it (app/kirat/mine.tsx), and a person listed in Professionals their entry in My entry (app/professionals/mine.tsx); a recorder can delete their own recording in the app (app/learn/record.tsx, removeTake); anyone can ask by email (address in the privacy policy). Location is never stored. |
| Data types | Location: Precise and Approximate. Personal info: Name, Email address, Phone number, Other info (Kirat posts). Photos (Kirat posts). App activity: Other user-generated content (Kirat posts and reports, an affirmation list sent to a TV), In-app search history, Other actions (papers chosen for alerts). Audio: Voice or sound recordings. App info and performance: Diagnostics. Device or other IDs (the push address of someone who switched an alert on). |
| Account creation | "My app does not allow users to create an account" (accounts are off; change this with Part B) |
| Independent security review | No |

## Part B: in the build, off by default

Answer these only for the switches that will be on. Each "Yes" adds to Part A.

| Switch | Data | Where | Play data type | Collected / Shared | Optional | Purpose | Stored | Checked in |
|---|---|---|---|---|---|---|---|---|
| `feat_feedback` | Message text, category, optional name or contact, screen name, app version, language | our server | Personal info: Name, Email address (if a contact is given); App activity: Other user-generated content; App info and performance: Diagnostics | Collected, not shared | Optional | App functionality, Developer communications | Until the owner deletes it | app/feedback.tsx, backend/feedback.js |
| `feat_ask_ai` | The question; on thumbs-down also the answer and source names | our server, then Anthropic (Claude API) to write the answer | App activity: Other user-generated content (and "Messages: Other in-app messages" if Play asks) | Collected; **Shared: Yes** unless you treat Anthropic as a service provider acting for you (Play allows "No" for service providers) | Optional | App functionality | Question not kept; thumbs-down kept until deleted | app/ask.tsx, src/ask/logic.ts, backend/ask.js |
| `feat_accounts` | Username (may be an email address), password and recovery code as hashes, learning progress, the person's own affirmation lists, Saved items and Simran counts (`feat_sync_saved_simran`, already on) | our server | Personal info: User IDs (and Email address if used as username); App activity: Other user-generated content, Other actions | Collected, not shared | Optional | App functionality, Account management | Until deleted in the app | src/accounts/sync.ts, backend/accounts.js |
| `feat_social_login` | An account number from Google or Apple | our server | Personal info: User IDs | Collected, not shared | Optional | Account management | With the account | src/accounts/social.ts, backend/sociallogin.js |
| `feat_points` | Points events (what was done, when); nickname and country if the person joins the leaderboard | our server; nickname shown to other users | App activity: App interactions, Other actions; Personal info: Name (nickname) | Collected, not shared | Optional | App functionality | With the account | src/points/store.ts, backend/pointsapi.js |
| `feat_familytree` | Photos the person picks | stays on the phone | not collected | - | - | - | - | src/familytree/files.ts |
| `feat_harmonium` (Listen to me) | Microphone sound, analysed on the phone, never recorded | stays on the phone | not collected | - | - | - | - | app.json microphone text |

With accounts on, change **Account creation** to "Username and password" (and "OAuth" if Google or Apple sign-in is on),
and give the in-app deletion path (account screen, Delete my account) plus a web address where people can ask for
deletion without the app: Play requires that web address for apps with accounts.

## Apple App Privacy

| Question | Part A answer |
|---|---|
| Do you or your third-party partners collect data from this app? | Yes |
| Contact Info: Name, Email Address, Phone Number, Other User Contact Info (WhatsApp) | Only what a person types in a Kirat post, to be shown there. App Functionality. Linked to the user: Yes (it names them). Not tracking. |
| User Content: Photos or Videos, Other User Content | Kirat posts and reports about them. App Functionality. Linked: Yes for a post with contact details. Not tracking. |
| Search History | Words typed in a search, sent to BaniDB or our server to answer it. App Functionality. Not linked. Not tracking. Not kept by our server. |
| Location | Precise Location and Coarse Location. Used for App Functionality. Not linked to the user. Not used for tracking. |
| Audio Data | Only from invited recorders. App Functionality. Linked to the user: No (a recorder name chosen by the owner, no account). Not tracking. |
| Identifiers: Device ID | The push token of a phone whose owner switched a news or Hukamnama alert on. App Functionality. Not linked. Not tracking. |
| Diagnostics: Other Diagnostic Data | Playback failure counts. App Functionality. Not linked. Not tracking. |
| Tracking (App Tracking Transparency) | No tracking: no ATT prompt needed. |

Part B on Apple: Feedback and Ask add "User Content: Other User Content" (not linked), accounts add "Identifiers: User ID" and "User Content" **linked to the user**. Apple already
requires in-app account deletion, which the app has.

## Before you switch on a feature

1. Find it in Part B.
2. Update Play Console > App content > Data safety, and App Store Connect > App Privacy.
3. Move its section in the privacy policy from "only if switched on" to live, change the date, publish.
4. Then switch it on in the dashboard.

## Changed on 26 December 2026

- News alerts moved from Part B to Part A, together with the new Hukamnama alert: both are on by default, and send nothing until a
  person switches one on.

## What the check of 24 December 2026 changed

- Added: words typed in a search, reports about a Kirat post, and the Kirat and search rows of Apple's form (they were only in
  Google's part, or missing).
- Corrected: failures are now counted for every list that plays, not only Radio and Kirtan. The row says so.
- Corrected: how Saved and Simran in sync, accounts and server reminders stand today, and that an account also keeps the
  person's own affirmation lists.
- Corrected: deleting. A Kirat post can be deleted by its author in the app.

**Decisions only the owner can make** (nothing was decided here; a proposed answer to each, with the reason, is in
[docs/owner-pack/data-safety-answers.md](../owner-pack/data-safety-answers.md)):

1. Declare Part B now, for every feature that may be switched on during this release, or only when each is switched on.
2. "Shared: Yes" or "No" for location, searches and Kirat posts (notes 1 and 3). Yes is the careful answer.
3. Keep or drop the battery permission (`REQUEST_IGNORE_BATTERY_OPTIMIZATIONS`). It is in every build, but only the
   background voice uses it, which needs Positive affirmations on every screen (`feat_affirm_everywhere`), off by default. Google often questions it
   (docs/release/RELEASE-CHECKLIST.md, section 5).
4. Whether a Kirat post, once public, counts as shared by the app or published by its author.

