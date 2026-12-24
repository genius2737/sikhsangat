# Data safety answers (Google Play) and App Privacy (Apple)

Worked out on 23 December 2026 from the code on branch `feature/more-release`. Each row names the file it was checked
in. These answers must match docs/release/PRIVACY-POLICY.md. They replace the "Data safety answers" table in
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
| Device location rounded to about 100 m (3 decimal places), once per Gurdwara search after the person taps and allows | `overpass-api.de`, else `overpass.private.coffee` (OpenStreetMap search; not our server) | Location: **Precise location** (100 m is finer than Google's 3 km² line), and **Approximate location** because the manifest asks for coarse too | Collected: Yes. Shared: Yes (a third party receives it; see note 1) | Optional | App functionality | Yes | src/gurdwaras/logic.ts, hooks.ts |
| A town name the person types in the Gurdwara finder | `nominatim.openstreetmap.org` | Location: Approximate location (a typed place) | Collected: Yes. Shared: Yes | Optional | App functionality | Yes | src/gurdwaras/logic.ts (NOMINATIM) |
| Which radio or kirtan item failed to play and one reason word | our server, counts only | App info and performance: **Diagnostics** | Collected: Yes. Shared: No | Required (sent automatically when playback fails; note 2) | App functionality | No (a count is kept) | src/listen/report.ts, backend/listenfail.js |
| A Kirat post (on since 22 December 2026; added here 24 December): title, words, town, country, the contact name, phone, WhatsApp or email its author types, up to 4 photos, a video link; for an Ardas request a first name or none | our server; once approved, everyone using Kirat | Personal info: **Name, Email address, Phone number, Other info**; Photos: **Photos**; App activity: **Other user-generated content** | Collected: Yes. Shared: No (made public by its author; owner to confirm) | Optional | App functionality | No (deleted by its author, or 30 days after it ends or is refused) | src/kirat/logic.ts, src/kirat/photos.ts, backend/kirat.js |
| A voice recording of one letter or word, only from a person the owner gave a recorder code, after they press send | our server; once approved it is played to every user of Learn Gurmukhi with the recorder's name | Audio: **Voice or sound recordings** | Collected: Yes. Shared: No (note 3) | Optional | App functionality | No (kept until removed) | src/gurmukhi/recordApi.ts, backend/gurmukhisound.js |

Not collected in Part A (stays on the phone): favourites, progress, Simran counts, reminders, alarm times, downloads,
Sing Kirtan and Learn Gurmukhi recordings made without a code, settings (checked in the AsyncStorage keys of each
feature and the microphone text in app.json).

Content requests (BaniDB, our `/api/content` and lists, radio streams, official players, OpenStreetMap map pages) carry
no user data. The IP address each server sees is not "collected" by the app for Play's form; our server keeps no request
log (backend/server.js has no request logging). The feedback and Ask rate limits hold the address in memory only.

**Notes**

1. Google exempts a transfer to a third party that the person starts and expects. The location notice in the app names
   both Overpass servers before the search (`LOCATION_NOTICE`), so "Shared: No" can be argued. Answering **Yes** is the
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
| Do you provide a way for users to request that their data is deleted? | **Yes**. A recorder can delete their own recording in the app (app/learn/record.tsx, removeTake); anyone can ask by email (address in the privacy policy). Location is never stored. |
| Data types | Location: Precise and Approximate. Personal info: Name, Email address, Phone number, Other info (Kirat posts). Photos (Kirat posts). App activity: Other user-generated content (Kirat posts). Audio: Voice or sound recordings. App info and performance: Diagnostics. |
| Account creation | "My app does not allow users to create an account" (accounts are off; change this with Part B) |
| Independent security review | No |

## Part B: in the build, off by default

Answer these only for the switches that will be on. Each "Yes" adds to Part A.

| Switch | Data | Where | Play data type | Collected / Shared | Optional | Purpose | Stored | Checked in |
|---|---|---|---|---|---|---|---|---|
| `feat_feedback` | Message text, category, optional name or contact, screen name, app version, language | our server | Personal info: Name, Email address (if a contact is given); App activity: Other user-generated content; App info and performance: Diagnostics | Collected, not shared | Optional | App functionality, Developer communications | Until the owner deletes it | app/feedback.tsx, backend/feedback.js |
| `feat_ask_ai` | The question; on thumbs-down also the answer and source names | our server, then Anthropic (Claude API) to write the answer | App activity: Other user-generated content (and "Messages: Other in-app messages" if Play asks) | Collected; **Shared: Yes** unless you treat Anthropic as a service provider acting for you (Play allows "No" for service providers) | Optional | App functionality | Question not kept; thumbs-down kept until deleted | app/ask.tsx, src/ask/logic.ts, backend/ask.js |
| `feat_news_alerts` | Expo push token, or the browser's push subscription | our server (and Expo's push service to deliver) | Device or other IDs | Collected, not shared (Expo delivers as a service provider) | Optional | App functionality | While alerts are on | src/news/push.ts, backend/newspush.js |
| `feat_accounts` | Username (may be an email address), password and recovery code as hashes, learning progress, Saved items, Simran counts | our server | Personal info: User IDs (and Email address if used as username); App activity: Other user-generated content, Other actions | Collected, not shared | Optional | App functionality, Account management | Until deleted in the app | src/accounts/sync.ts, backend/accounts.js |
| `feat_social_login` | An account number from Google or Apple | our server | Personal info: User IDs | Collected, not shared | Optional | Account management | With the account | src/accounts/social.ts, backend/sociallogin.js |
| `feat_points` | Points events (what was done, when); nickname and country if the person joins the leaderboard | our server; nickname shown to other users | App activity: App interactions, Other actions; Personal info: Name (nickname) | Collected, not shared | Optional | App functionality | With the account | src/points/store.ts, backend/pointsapi.js |
| `feat_affirmations` (Send to TV) | A copy of one affirmation list (name and lines) under the 6-character code the TV shows | our server, read by that TV | App activity: Other user-generated content | Collected, not shared | Optional | App functionality | 30 days after its last change, then deleted | src/affirmations/tv.ts, backend/tvsync.js |
| `feat_familytree` | Photos the person picks | stays on the phone | not collected | - | - | - | - | src/familytree/files.ts |
| `feat_harmonium` (Listen to me) | Microphone sound, analysed on the phone, never recorded | stays on the phone | not collected | - | - | - | - | app.json microphone text |

With accounts on, change **Account creation** to "Username and password" (and "OAuth" if Google or Apple sign-in is on),
and give the in-app deletion path (account screen, Delete my account) plus a web address where people can ask for
deletion without the app: Play requires that web address for apps with accounts.

## Apple App Privacy

| Question | Part A answer |
|---|---|
| Do you or your third-party partners collect data from this app? | Yes |
| Location | Precise Location and Coarse Location. Used for App Functionality. Not linked to the user. Not used for tracking. |
| Audio Data | Only from invited recorders. App Functionality. Linked to the user: No (a recorder name chosen by the owner, no account). Not tracking. |
| Diagnostics: Other Diagnostic Data | Playback failure counts. App Functionality. Not linked. Not tracking. |
| Tracking (App Tracking Transparency) | No tracking: no ATT prompt needed. |

Part B on Apple: Feedback and Ask add "User Content: Other User Content" (not linked), news alerts add "Identifiers:
Device ID" (not linked), accounts add "Identifiers: User ID" and "User Content" **linked to the user**. Apple already
requires in-app account deletion, which the app has.

## Before you switch on a feature

1. Find it in Part B.
2. Update Play Console > App content > Data safety, and App Store Connect > App Privacy.
3. Move its section in the privacy policy from "only if switched on" to live, change the date, publish.
4. Then switch it on in the dashboard.
