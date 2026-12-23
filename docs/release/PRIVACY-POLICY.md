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

---

# Privacy Policy for Sangat Saathi

**Last updated:** [date of publishing]

Sangat Saathi ("the app") is made by [owner's name or organisation] ("we"). This policy explains what happens to your
information when you use the app on a phone or tablet, or on our website at [https://web address].

## In short

- You do not need an account. The app does not ask for your name, email address or phone number.
- What you save in the app (favourites, reading and listening progress, Simran counts, reminders, settings, downloads,
  your recordings) stays on your device.
- The app has no advertising, no analytics and no crash-reporting tools, and it does not track you across other apps or
  websites. We do not sell personal data.
- A few features send information when you use them. Each one is described below.

## Information kept only on your device

The app keeps these in its own private storage on your device. We cannot see them.

- settings, such as text size, theme, script and translation choices
- favourites, saved Hukamnamas and where you stopped reading or listening
- Simran counts and goals, and your Amritvela routine
- reminder and alarm times
- Learn Gurmukhi progress and the practice log of Sing Kirtan
- audio you download to listen offline
- recordings of your own voice made in Sing Kirtan or Learn Gurmukhi (unless you use a recorder code, see below)
- the last Gurdwara search results (Gurdwara names, distances and map points, never your own location)

They are removed when you uninstall the app or clear its storage.

> *Checked in: src/store.tsx and the AsyncStorage keys of each feature; src/gurdwaras/hooks.ts (SAVED_KEY holds
> places, never the search origin); app.json microphone text.*

## Where the app gets its content

To show content, the app connects to these services. The requests carry none of your saved information, but like any
internet request each service receives your device's IP address so it can send the answer back.

- **BaniDB** (`api.banidb.com`) for Gurbani text and translations. Gurbani text and translations courtesy of BaniDB.
- **Our server** (`[https://api address]`) for Sakhis, lists, settings and other app content. Our server does not keep
  a log of requests. [*If your hosting company keeps access logs, say so here and for how long.*]
- **The source of what you play.** When you press play, audio or video streams from the broadcaster or official player
  that holds it: radio stations' own https streams, SikhLive.com (streamed with permission), or the official YouTube
  (`youtube-nocookie.com`), SoundCloud, Spotify or Apple Music players shown inside the app. Some pages also open inside
  the app's own viewer. These services receive your IP address and may use cookies under their own privacy policies.
- **OpenStreetMap** for maps and directions shown inside the app. Map data © OpenStreetMap contributors.

> *Checked in: src/api/banidb.ts, src/content.tsx (`/api/content`), backend/server.js (no request logging),
> src/links/embed.ts, src/inapp/logic.ts, src/credits/records.ts, src/gurdwaras/PlaceCard.tsx.*

## Features that send information, only when you use them

**Gurdwara finder (on at launch).** Only when you tap to find Gurdwaras near you and allow location access, the app reads
your location once. It rounds it to about 100 metres and sends that area to the OpenStreetMap search service at
`overpass-api.de`; if that does not answer, the same search goes to its community mirror at `overpass.private.coffee`,
which is not run by OpenStreetMap. If you type a town instead, the name is sent to OpenStreetMap's place search
(`nominatim.openstreetmap.org`). Your location is not saved and is never sent to our server.

> *Checked in: src/gurdwaras/logic.ts (OVERPASS, NOMINATIM, roundCoord, LOCATION_NOTICE), src/gurdwaras/hooks.ts.*

**Playback problem reports (on at launch).** When a radio station or kirtan recording fails to play, the app tells our
server which list and which item failed and one word for why (for example "timeout"). Nothing about you or your device is
included. Our server keeps only a count per item, so the owner can fix broken links.

> *Checked in: src/listen/report.ts, backend/listenfail.js.*

**Recording letters with a recorder code (on at launch, only for invited people).** The owner may give a recorder code to
a person who helps record the sounds of Gurmukhi letters and words. If you enter such a code and choose to send a
recording, the recording is sent to our server with your agreement. Once approved, it is played to everyone in Learn
Gurmukhi, with the name the owner gave your code. You can delete your own recording in the app at any time. Without a
code, nothing you record leaves your device.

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

**News alerts (only if switched on).** If you turn on alerts, your device's push token (or, on the website, the
browser's push subscription) is kept on our server so it can send at most two alerts a day. It is deleted when you turn
alerts off.

> *Checked in: src/news/push.ts, backend/newspush.js.*

**Save my progress online (only if switched on).** If you make an account, our server keeps the username you choose,
your password and a recovery code (stored only as one-way hashes), and your learning progress, Saved items and Simran
counts. You can delete your account and everything saved with it from the account screen. **Sign in with Google or
Apple** (only if switched on) keeps only an account number that Google or Apple makes for this app, never your name,
email or photo.

> *Checked in: src/accounts/sync.ts, backend/accounts.js, backend/sociallogin.js, docs/ACCOUNTS.md.*

**Points and the Seva page (only if switched on).** Needs an account. A record of what you do in the app that earns
points (for example a paath or a mala finished) is kept with your account on our server. Only if you choose to join the
leaderboard, the nickname you pick (and a country, if you add one) is shown to other people with your points. You can
leave the leaderboard at any time and your entry is hidden at once.

> *Checked in: src/points/store.ts, backend/pointsapi.js (`PUT /profile { optIn, nickname, country? }`; leaderboard
> lists only people who opted in).*

**Send to TV (only if switched on).** If you send an affirmation list to your TV, a copy of that list (its name and
lines) is kept on our server under the code your TV shows, so the TV can read it. Nothing links it to you. It is deleted
30 days after its last change, or at once when you delete it.

> *Checked in: src/affirmations/tv.ts, backend/tvsync.js (KEEP_DAYS = 30).*

**Family tree photos (only if switched on).** A photo you choose for a person in your family tree is copied into the
app's storage on your device. It is not sent anywhere.

> *Checked in: app.json image-picker text, src/familytree/files.ts.*

## Notifications and alarms

Reminders, the Amritvela routine and the Gurbani alarm are scheduled on your device and do not come from a server. On
the website only, browser reminders are sent by our server at their time: for this the browser's push subscription and
each reminder's time and title are kept on our server until the reminder is removed. You can turn reminders off in the
app or in your device settings.

> *Checked in: src/notifications.ts, src/alarm, src/calendar/remindStore.ts (syncWebPush runs on the website only),
> backend/remindpush.js.*

## Permissions the app asks for

- **Location**, only for the Gurdwara finder, only when you use it.
- **Notifications**, for reminders and the Gurbani alarm you set.
- **Microphone**, only when you choose a feature that listens or records (Sing Kirtan, Learn Gurmukhi). Recordings stay on
  your device unless you send them with a recorder code.
- **Alarms and reminders**, so the Gurbani alarm rings on time.
- **Photos** (only if the family tree is switched on), to choose a photo for a person.

You can refuse any of these; the rest of the app keeps working.

## Children

The app has no ads and no chat, and we do not knowingly collect personal information from children. [*Keep the app's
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
