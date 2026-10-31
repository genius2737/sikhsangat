# Privacy policy template

Fill in the `[brackets]`, delete the notes in *italics* and any section for a feature that is not in your release, then publish the result at a public URL (GitHub Pages, your website). Use the same URL in Google Play and App Store Connect. This is a plain template, not legal advice. If you have users in a region with specific rules (for example the EU/UK under GDPR, or children under 13), have it checked.

*Keep this policy in step with the app. If you add accounts, analytics, crash reporting, ads or push notifications, this text and the store data answers (`docs/STORE-CHECKLIST.md`) must change first.*

---

# Privacy Policy for Sangat Saathi

**Last updated:** [date]

Sangat Saathi ("the app") is made by [your name or organisation] ("we"). This policy explains what happens to your information when you use the app.

## The short version

- You do not need an account. We do not ask for your name, email or phone number.
- What you save in the app (favourites, reading progress, Simran counts, reminders, settings) stays **on your phone**.
- We do not use analytics, advertising or tracking, and we do not sell or share personal data.
- If you use the Gurdwara finder, your location is used once to search for nearby Gurdwaras and is not stored.

## Information stored on your device

The app saves the following on your phone only, using the phone's app storage:

- Settings, such as text size, dark mode, and which translations to show
- Favourites and where you stopped reading
- Simran counts, daily goals and an optional note you write
- Reminder times and the reminder message you choose
- Learn Gurmukhi progress *(delete if not in this release)*
- Recently played radio or kirtan *(delete if not in this release)*
- A saved copy of downloaded Gurbani and app content, so the app works offline

We cannot see this information. It is removed when you uninstall the app or clear the app's storage in your phone's settings.

## Information the app downloads

To show content, the app connects to:

- **BaniDB** (`api.banidb.com`) for Gurbani text and the daily Hukamnama.
- **Our content server** (`[https://api.example.com]`) for stories, settings and other app content.
- *(If Radio & Kirtan is in this release)* **Audio stream providers** chosen by us, when you press play.

These requests do not contain your saved information. Like any website, these servers receive your device's IP address and basic technical details (such as the type of request) because that is needed to send the content back. Our content server does not keep logs of these requests. [*If your hosting provider or proxy keeps access logs, say so here and for how long.*] BaniDB and audio providers have their own privacy policies.

## Save my progress online (optional account)

*(Delete this section, and keep "No accounts or sign-in" below, if `feat_accounts` is off in this release.)*

You can choose to make an account to carry your Learn Harmonium and Learn Punjabi progress to a new phone. You do not need one: without it, everything stays on your phone. If you make one, our server keeps:

- the username you choose (it can be an email address; we never write to it),
- your password and a recovery code, stored only in scrambled form (scrypt hashes) that cannot be turned back into the password,
- your learning progress: lessons and steps done, scores, and mistakes to practise.

We never receive your Family Tree, recordings, settings or anything else on your phone. No emails are sent. Your progress is sent only while you are signed in. You can download everything we keep (**Download my data**) or delete your account and everything in it (**Delete my account**) from the app at any time. [*Say how long backups of the server are kept, if any.*]

## Location (Gurdwara finder)

*(Delete this section if the Gurdwara finder is not in this release.)*

The app asks for your location only when you tap **Find nearby** in the Gurdwara finder. If you allow it:

- The app reads your current location once.
- It rounds those coordinates to about 100 m and sends them to the **Overpass API**, a public service for **OpenStreetMap** map data, to find Gurdwaras within the distance you choose (5, 15 or 30 km). If that service does not answer, the same request goes to a mirror of it run by **private.coffee**.
- The results are shown on screen. The last results are saved on your phone so they show next time, without your location. Your location is not saved by the app and is not sent to us.

If you search by city name instead, the app sends that name (not your location) to **Nominatim**, OpenStreetMap's place search, to find the city.

You can say no, or turn off location access for the app at any time in your phone's settings. The rest of the app works without it. Tapping Directions opens your phone's maps app (Apple Maps on iPhone), or the OpenStreetMap website if no maps app opens. Each has its own privacy policy.

## Notifications

If you turn on reminders (for example Hukamnama or Amrit Vela), the app schedules them on your phone. They are not sent from a server and no notification ID is shared with us. You can turn them off in the app or in your phone's settings.

## What we do not do

- No accounts or sign-in *(if Save my progress online is in this release: "No account is needed; the optional one holds learning progress only")*
- No analytics, crash-reporting or advertising tools
- No tracking across other apps or websites
- No selling or renting of data

## Children

The app has no accounts, ads or chat, and does not knowingly collect personal information from anyone, including children. [*If you list the app for children under 13 in Google Play, also follow Google's Families policy.*]

## Security

All connections the app makes use HTTPS. Information saved in the app stays in the app's private storage on your phone.

## Your choices and rights

Because we do not hold personal data about you, there is nothing for us to access, correct or delete. You control the information on your phone: clear the app's storage or uninstall the app to remove it. If you have a question or a request, contact us (below) and we will answer.

## Changes to this policy

If the app starts handling information differently, we will update this page and the "Last updated" date before that version is released.

## Contact

[Your name or organisation]
[Email address]
[Postal address, if required where you live]
