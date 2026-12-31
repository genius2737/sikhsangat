# Privacy policy draft (English)

Drafted 23 December 2026 from the code on branch `feature/more-release`. Every statement below was checked against the
file named in the note under it. The notes in *italics* and the "Checked in" lines are for the owner: delete them before
publishing. Fill in each `[bracket]`. This is a plain-language draft, not legal advice; have it checked if the app will
have users where special rules apply (EU or UK GDPR, children under 13, California).

Which features are on decides which sections stay. The live server turns features on and off (`MVP_ON` in
`backend/server.js`). Sections marked **(on at launch)** describe features on by default today. Sections marked
**(only if switched on)** describe code that is in the app but off by default: delete them, or keep them if you may
switch the feature on during this release (see docs/release/DATA-SAFETY.md, "Before you switch on a feature").

This replaces nothing yet: docs/PRIVACY-TEMPLATE.md is the older draft. Two statements in it are no longer true and are
corrected here: Ask Sangat Saathi does keep a question when the person presses thumbs-down, and recordings made with a
recorder code are sent to the server.

**In the app (24 December 2026).** The same policy is now a page inside the app (`/privacy`: app/privacy.tsx, words in
src/privacy/policy.ts), linked from Settings, Save my progress online and Credits. It is still a draft for the owner's
approval. The page leaves out features that are switched off, and any sentence whose bracket below is not filled in. The
owner's details go in one list, `OWNER_DETAILS` in src/privacy/policy.ts: date of publishing, name, email, postal
address, website address, answer time in days, and one sentence about the hosting company's access logs if it keeps any.
On the website the page's own address is the public address the stores ask for.

Checking every statement against the code again on 24 December 2026 changed these: Kirat (on since 22 December) does ask
for contact details and sends photos, and had no section; words typed in a search are sent to BaniDB or our server; a
phone's own backup may hold a copy of what is on the device; the microphone is also used by Learn Harmonium and Positive
affirmations; an account also keeps the person's own affirmation lists.

Writing the page in Punjabi and Hindi on 24 December 2026 (src/privacy/translations.ts: drafts, not read by a native
speaker; the English is the text that counts) found four English statements that did not match the code, now corrected
here and on the page: Send feedback has an optional box for a name or contact (app/feedback.tsx); a playback report also
keeps its time and reason word (backend/listenfail.js, KEEP); a recorder can take a recording out only until it is
approved unless the code may publish, and the sound file stays in the server's folder (backend/gurmukhisound.js); the
board also shows the streak (backend/pointsapi.js).

---

# Privacy Policy for Sangat Saathi

**Last updated:** [date of publishing]

Sangat Saathi ("the app") is made by [owner's name or organisation] ("we"). This policy explains what happens to your
information when you use the app on a phone or tablet, or on our website at [https://web address].

## In short

- You do not need an account. We ask for contact details only if you choose to post on Kirat or list yourself in Professionals, because people use them to
  reach you. Send feedback has a box for your name or contact, which you can leave empty.
- What you save in the app (favourites, reading and listening progress, Simran counts, reminders, settings, downloads,
  your recordings) stays on your device.
- The app has no advertising, no analytics and no crash-reporting tools, and it does not track you across other apps or
  websites. We do not sell personal data.
- A few features send information when you use them. Each one is described below.

## Information kept only on your device

The app keeps these in its own private storage on your device. We cannot see them.

- settings, such as text size, theme, script and translation choices
- favourites, saved Hukamnamas and where you stopped reading or listening
- how often you open each part of the app, so that what you open most stands first in More (feat_more_used)
- Simran counts and goals, and your Amritvela routine
- reminder and alarm times
- Learn Gurmukhi progress and the practice log of Sing Kirtan
- audio you download to listen offline
- recordings of your own voice made in Sing Kirtan, Learn Gurmukhi or Positive affirmations (unless you use a recorder code, see below)
- the last Gurdwara search results (Gurdwara names, distances and map points, never your own location)

They are removed when you uninstall the app or clear its storage. If your phone makes its own backup, for example to
Google or iCloud, that backup may hold a copy, under your phone's settings.

> *Checked in: src/store.tsx and the AsyncStorage keys of each feature; src/more/usedStore.ts; src/gurdwaras/hooks.ts (SAVED_KEY holds
> places, never the search origin); app.json microphone text.*

## Where the app gets its content

To show content, the app connects to these services. The requests carry none of your saved information. Words you type in
a search are sent to the service that is searched (BaniDB for Gurbani, our server for its own lists). Like any internet
request, each service receives your device's IP address so it can send the answer back.

- **BaniDB** (`api.banidb.com`) for Gurbani text and translations. Gurbani text and translations courtesy of BaniDB.
- **Our server** (`[https://api address]`) for Sakhis, lists, settings and other app content. Our server does not keep
  a log of requests. [*If your hosting company keeps access logs, say so here and for how long.*]
- **The source of what you play.** When you press play, audio or video streams from the broadcaster or official player
  that holds it: radio stations' own https streams, SikhLive.com (streamed with permission), or the official YouTube
  (`youtube-nocookie.com`), SoundCloud, Spotify or Apple Music players shown inside the app. Some pages also open inside
  the app's own viewer. These services receive your IP address and may use cookies under their own privacy policies.
- **OpenStreetMap** for maps and directions shown inside the app. Map data © OpenStreetMap contributors.
- **Google**, for the map and directions you open for a Gurdwara, in Google's own frame.

> *Checked in: src/api/banidb.ts, src/content.tsx (`/api/content`), backend/server.js (no request logging),
> src/links/embed.ts, src/inapp/logic.ts, src/credits/records.ts, src/gurdwaras/PlaceCard.tsx.*

## Features that send information, only when you use them

**Gurdwara finder (on at launch).** Only when you tap to find Gurdwaras near you and allow location access, the app reads
your approximate location once. It rounds it to about 1 km and sends that area to our server, which asks OpenStreetMap
(`overpass-api.de`, or its community mirror `overpass.private.coffee`, which is not run by OpenStreetMap) and keeps only
what the map answers for that area, never who asked. If our server does not answer, the app sends that same area
to those two services itself. If you type a town that the app does not know, its name is sent to our
server, which asks OpenStreetMap's place search (`nominatim.openstreetmap.org`), or the app asks that search itself. Our
server may keep where a town is, never who asked. Your own location is not saved.

**Google map (on since 26 December 2026).** When you open the Google map of a Gurdwara, a town or the area around you
(rounded to about 1 km), Google receives that place and your IP address. If you ask it for directions, Google also
receives the start you type, or your approximate place, rounded to about 1 km. The app says this before the first Google
map. Google handles it under its own privacy policy. You can use the OpenStreetMap map instead.

> *Checked in: src/gurdwaras/logic.ts (OVERPASS, NOMINATIM, coarse, LOCATION_NOTICE), src/gurdwaras/find.ts,
> backend/gurdwarafind.js (areas and towns only, no visitor), src/gurdwaras/hooks.ts, app/gurdwara-map.tsx, src/gurdwaras/maps.ts.*

**Punjabi and Sikh Professionals (on since 25 December 2026).** If you list yourself, your name, profession, city, years of
experience, languages, phone number and registration number are sent to our server. We look at each entry first. Once it
is approved, anyone using the app can see it, and can ask for its phone number, as you agree on the form. The registration
number is only for us to check and is never shown. An entry stays until you, or we, delete it. One that is not approved
is deleted 30 days later. You can change or remove your entry at any time in My entry, on the device that sent it. A
changed entry is checked again, and is hidden until then. From another device, ask us with Send feedback in the app.

**Kirat (on at launch).** If you post on Kirat, your words, town, photos and the contact details you type are sent to our
server. Each post is checked first. Once approved, anyone using Kirat can see it, with your contact details, as you agree
on the form. An Ardas request holds no contact details, and can have no name. Where a photo was taken is removed from it.
Job, seva and Ardas posts end 45 days after approval, and a satsang ends after its date. An ended post, or one that was
not approved, is deleted 30 days later; other posts stay until they are deleted. You can delete your own post at any time
in My posts, on the device that sent it. A report about a post keeps only the reason and the note.

> *Checked in: src/kirat/logic.ts, src/kirat/photos.ts, backend/kirat.js (JOB_DAYS, KEEP_AFTER_DAYS, prune).*

**Playback problem reports (on at launch).** When a radio station or a recording from one of the app's lists fails to play, the app tells our
server which list and which item failed and one word for why (for example "timeout"). Nothing about you or your device is
included. Our server keeps only a count per item, with the times and reason words, so the owner can fix broken links.

> *Checked in: src/listen/report.ts, backend/listenfail.js.*

**Recording letters with a recorder code (on at launch, only for invited people).** The owner may give a recorder code to
a person who helps record the sounds of Gurmukhi letters and words. If you enter such a code and choose to send a
recording, the recording is sent to our server with your agreement. Once approved, it is played to everyone in Learn
Gurmukhi, with the name the owner gave your code. You can take your own recording out in the app until it is approved; after
that, only if your code lets you publish. The sound file itself may stay on our server. Without a code, nothing you
record leaves your device.

> *Checked in: src/gurmukhi/recordApi.ts (`consent: true`), backend/gurmukhisound.js.*

**Send feedback (only if switched on).** The message you write, the category you choose, an optional name or contact you
add, the screen you were on, the app version and the language are sent to our server, where the owner reads them. They
are kept until the owner deletes them. To have your feedback deleted, write to [email].

> *Checked in: app/feedback.tsx, backend/feedback.js (stored fields; the address is used only for a rate limit and not
> stored).*

**Ask Sangat Saathi (only if switched on).** Your question is sent to our server. Our server looks up sources (including
BaniDB) and asks Anthropic's Claude model service to write an answer from them, so your question is sent to Anthropic.
Questions are not kept on our server; only daily counts are kept to apply a daily limit. If you press thumbs-down on an
answer, that question, the answer and the names of its sources go to the owner's feedback inbox and are kept until the
owner deletes them, so the answer can be corrected. Anthropic's
handling of API data: [link to Anthropic's commercial terms and privacy policy].

> *Checked in: app/ask.tsx, src/ask/logic.ts (thumbsDownBody), backend/ask.js (ANTHROPIC_URL; per-person counts keyed
> by a salted hash of the address).*

**News and Hukamnama alerts.** If you ask to be told of new stories or of the day's Hukamnama, our server keeps an anonymous
address for your device or browser (its push token or push subscription), what you chose (the papers, and what you hide on the
News page), your time zone, your language, and up to where you have been told, so that nothing comes twice. All of it is
deleted when you turn the alerts off. On their way they pass through the notification service of your browser (Google,
Mozilla, Microsoft or Apple), which cannot read them, or in the phone app through Expo and then Google or Apple.

> *Checked in: src/alerts/store.ts, backend/alerts.js, backend/newspush.js.*

**Save my progress online (only if switched on).** If you make an account, our server keeps the username you choose,
your password and a recovery code (stored only as one-way hashes), and your learning progress, your own affirmation
lists, Saved items and Simran counts. You can delete your account and everything saved with it from the account screen. **Sign in with Google or
Apple** (only if switched on) keeps only an account number that Google or Apple makes for this app, never your name,
email or photo.

> *Checked in: src/accounts/sync.ts, backend/accounts.js, backend/sociallogin.js, docs/ACCOUNTS.md.*

**Points and the Seva page (only if switched on).** Needs an account. A record of what you do in the app that earns
points (for example a paath or a mala finished) is kept with your account on our server. Only if you choose to join the
leaderboard, the nickname you pick (and a country, if you add one), with your points and streak, is shown to other people with your points. You can
leave the leaderboard at any time and your entry is hidden at once.

> *Checked in: src/points/store.ts, backend/pointsapi.js (`PUT /profile { optIn, nickname, country? }`; leaderboard
> lists only people who opted in).*

**Send to TV.** If you send an affirmation list to your TV, a copy of that list (its name and
lines) is kept on our server under the code your TV shows, so the TV can read it. Nothing links it to you. It is deleted
30 days after its last change, or at once when you delete it.

> *Checked in: src/affirmations/tv.ts, backend/tvsync.js (KEEP_DAYS = 30).*

**Family tree photos (only if switched on).** A photo you choose for a person in your family tree is copied into the
app's storage on your device. It is not sent anywhere.

> *Checked in: app.json image-picker text, src/familytree/files.ts.*

## Notifications and alarms

Reminders, the Amritvela routine and the Gurbani alarm are scheduled on your device and do not come from a server (news and
Hukamnama alerts do, see above). On
the website only, browser reminders are sent by our server at their time: for this the browser's push subscription and
each reminder's time and title are kept on our server until the reminder is removed. You can turn reminders off in the
app or in your device settings.

> *Checked in: src/notifications.ts, src/alarm, src/calendar/remindStore.ts (syncWebPush runs on the website only),
> backend/remindpush.js.*

## Permissions the app asks for

- **Approximate location** (never your exact one), only to find Gurdwaras near you, or the way to one, only when you ask.
- **Notifications**, for the reminders, alerts and Gurbani alarm you set.
- **Microphone**, only when you choose a feature that listens or records (Sing Kirtan, Learn Gurmukhi,
  Learn Harmonium, Positive affirmations). Recordings stay on your device unless you send them with a recorder code.
- **Alarms and reminders**, so the Gurbani alarm rings on time.
- **Photos**, only the ones you choose, for a Kirat post or (if the family tree is switched on) for a person in it.

You can refuse any of these; the rest of the app keeps working.

## Children

The app has no ads and no chat, and we do not knowingly collect personal information from children. People reach each other from a Kirat post by phone, WhatsApp or email, outside the app. [*Keep the app's
target audience at 13 and over in Play Console unless you also follow Google's Families policy.*]

## Security

The app connects only over https; plain http is switched off in the Android build. What you save stays in the app's
private storage on your device.

> *Checked in: plugins/withRadioNetwork.js (cleartextTrafficPermitted="false").*

## Your choices

You control what is on your device: clear the app's storage or uninstall it to remove everything. To ask about, or have
us delete, feedback you sent, a recording you sent with a recorder code, or an account, write to us at the address
below. We answer within [30] days.

## Changes to this policy

If the app starts handling information differently, we will update this page and its date before that version is
released.

## Contact

[Owner's name or organisation]
[Email address]
[Postal address, if required where you live]
