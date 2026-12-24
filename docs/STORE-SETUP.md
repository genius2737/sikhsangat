# Store setup (owner request v5, part 2.7)

This is the groundwork for Google Play and the App Store. The step-by-step checklist is still docs/STORE-CHECKLIST.md;
this page holds what was added for it on 2 December 2026: the app ids, the icon, the privacy policy draft, the data-safety
notes for the app as it is now, and the listing text.

## 1. App ids: needs the owner

`app.json` now uses **`com.sangatsaathi.app`** for both `android.package` and `ios.bundleIdentifier` (it was
`com.yourname.sangatsaathi`).

- **The owner must confirm this before the first upload.** An id can never change after the first upload to either
  store. If the owner has a domain, a reverse-domain id (for example `org.<domain>.sangatsaathi`) is also fine.
- Check that no other app already uses it: Play Console shows this when the app is created.
- Old docs and tests still mention `com.yourname...` in examples (docs/DEPLOY.md, docs/STORE-CHECKLIST.md,
  docs/handoff-wiring3.md). Those are examples only; `app.json` is what counts.

## 2. Icon

- `assets/icon.png` (1024 x 1024): a marigold ring with a navy centre on warm paper (#F5EFE4), the same plain mark as the
  splash screen. It has no lettering, no sacred symbol and no photo, and it is our own drawing. It is made by
  `node scripts/icons/make-icons.cjs`.
- `assets/adaptive-icon.png`: the Android adaptive foreground, transparent, with the ring inside the middle 66% safe
  zone. The background colour is #F5EFE4.
- `assets/favicon.png` (48 x 48) for the website.
- For Play, export a 512 x 512 copy of `icon.png` for the store listing. Play adds the rounded corners itself.
- The dashboard's brand mark was the Ik Onkar sign used as a logo. It is now a plain "S" (owner rule 6).

## 3. Privacy policy

docs/PRIVACY-TEMPLATE.md is now a current draft. It covers the BaniDB and server requests, the official players, the
Gurdwara finder, feedback, Ask Sangat Saathi, news alerts, playback problem reports and the optional account. The owner
fills in the brackets, deletes sections for features that are off in the release, and publishes it at an https address
on the same domain as the website. Both stores need that address.

## 4. Data safety notes (Google Play) and App Privacy (Apple)

See docs/release/DATA-SAFETY.md: every answer, checked against the code on 24 December 2026. The shorter table that stood
here had no Kirat, no searches and no reports, so it was taken out.

## 5. Listing text (our own words)

**App name (30 max):** Sangat Saathi

**Short description, Play (80 max):** Gurbani, Nitnem, Hukamnama and Simran, with kirtan and Sikh learning in one place.

**Subtitle, Apple (30 max):** Gurbani, Nitnem and Simran

**Full description (4000 max):**

> Sangat Saathi is a quiet companion for daily Sikh practice.
>
> Read the daily Hukamnama and your Nitnem banis in Gurmukhi, with transliteration and meanings. Gurbani text comes from
> BaniDB. Keep count of your Simran, set your own reminders for Amritvela and Nitnem, and pick up reading where you
> stopped.
>
> Listen to live kirtan and Gurbani radio from official broadcasters, inside the app. Read Sakhis and the lives of the
> Gurus, written in plain words and checked against the sources they name.
>
> There are no ads and no account to make. What you save stays on your phone.
>
> Some sections are added over time, once they have been checked.

**Keywords, Apple (100 max):** gurbani,nitnem,hukamnama,simran,sikh,kirtan,paath,gurmukhi,punjabi,sakhi

**Category:** Books and Reference (Play), Reference (Apple).

Rules kept: no other app's name in the title or keywords; no emoji; no sacred symbol as an icon or decoration;
screenshots only from the real app.

## 6. Still to do (owner)

- Confirm the app id (section 1).
- Publish the privacy policy and enter its address in both stores.
- Take screenshots from a real build.
- Answer the content rating questionnaires (docs/STORE-CHECKLIST.md, "Content rating").
- Play: a new personal developer account needs a closed test with at least 12 testers for 14 days before production.
