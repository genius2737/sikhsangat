# Store checklist (Google Play and Apple App Store)

> **Out of date (23 Dec 2026):** the Data safety answers below say no data is collected except by the Gurdwara finder
> and that there are no accounts. Since then the finder, Radio and recorder codes are on by default. Use
> docs/release/RELEASE-CHECKLIST.md, docs/release/DATA-SAFETY.md and docs/release/PRIVACY-POLICY.md instead.

Store rules change. Check each item against the Play Console and App Store Connect screens when you fill them in. The data answers below match the code as of this branch (MVP: Hukamnama, Nitnem, Simran, Sakhis; other features behind `feat_*` switches that the admin can turn on remotely).

## Before either store

- [ ] Real app id in `app.json`: set to `com.sangatsaathi.app` on 2 Dec 2026; **the owner confirms it** (docs/STORE-SETUP.md). It cannot change after the first upload.
- [x] App icon and adaptive icon in `app.json` (2 Dec 2026: `assets/icon.png`, `assets/adaptive-icon.png`; docs/STORE-SETUP.md).
- Listing text, current data-safety notes and the privacy policy draft: docs/STORE-SETUP.md.
- [ ] Production backend live on HTTPS and `EXPO_PUBLIC_API_URL` set for the `production` EAS environment (`docs/DEPLOY.md`, section 9).
- [ ] Privacy policy published at a public URL (fill in `docs/PRIVACY-TEMPLATE.md`, host it on GitHub Pages or your website). Both stores require it, because the app can ask for location.
- [ ] Support email address and a simple support web page.
- [ ] A Punjabi speaker and a knowledgeable member of the Sangat have reviewed the text (see the open items in `docs/CHANGELOG.md`).
- [ ] Every feature switch you plan to turn on after launch is answered for below. If a feature will never ship in this version, remove its permission from `app.json` (location for the Gurdwara finder, background audio for Radio & Kirtan).

## Content must be original and licensed

- Everything in the store listing (name, icon, screenshots, feature graphic, descriptions) and in the app must be your own work or clearly licensed to you. Do not copy text, images, icons, audio, logos, layouts or names from other Sikh apps or websites (see `CONTENT_LICENSING.md`).
- Gurbani text comes from the BaniDB API at runtime. Keep the BaniDB credit (Settings and the readers) and follow BaniDB's terms.
- Gurdwara finder data comes from OpenStreetMap via Overpass. Keep "© OpenStreetMap contributors".
- Radio and kirtan URLs: only streams you own or have written permission to use. Keep that permission on file; stores ask for proof when a rights owner complains.
- Screenshots must show the real app. Do not put other apps' artwork or third-party logos in them.
- Apple asks "Does your app contain, show, or access third-party content?" Answer **Yes** and be ready to show you have the rights (BaniDB terms, OSM licence, audio permissions).
- No ads next to Gurbani.

## Names and text

| Field | Google Play | Apple |
|---|---|---|
| App name | up to 30 characters ("Sangat Saathi") | up to 30 characters |
| Short line | Short description, up to 80 | Subtitle, up to 30 |
| Long text | Full description, up to 4000 | Description, up to 4000; Promotional text, up to 170 (changeable without review) |
| Keywords | (none, uses the text) | Keywords, up to 100 characters, comma separated |
| Category | Books & Reference or Lifestyle | Reference or Lifestyle |

Do not use other apps' names or "Sikh World"-style names in the title or keywords.

## Graphics

### Google Play
- [ ] App icon: 512 × 512 PNG (32-bit), up to 1 MB. Play adds the rounded corners and shadow; do not add them yourself.
- [ ] Feature graphic: 1024 × 500 JPG or 24-bit PNG (no transparency).
- [ ] Phone screenshots: 2 to 8, JPG or 24-bit PNG, each side between 320 and 3840 px, long side no more than twice the short side. 1080 × 1920 or 1080 × 2400 portrait works. At least 4 at 1080 px or more help the app get featured.
- [ ] Tablet screenshots (7" and 10"): optional, add them if you want tablet users to see the app as tablet-ready.
- [ ] In the app: adaptive icon foreground (1024 × 1024 PNG, logo inside the middle ~66%) and a background colour (cream `#F5EFE4` fits the design).

### Apple
- [ ] App icon: 1024 × 1024 PNG, no transparency, no rounded corners (Apple adds them). Set it in `app.json` (`icon` / `ios.icon`).
- [ ] iPhone screenshots, 6.9" display: 1320 × 2868 or 1290 × 2796 portrait. 1 to 10. Apple scales these down for smaller iPhones.
- [ ] iPad screenshots, 13" display: 2064 × 2752 or 2048 × 2732 portrait. **Required** because `app.json` has `"supportsTablet": true`. If you don't want to support iPad yet, set it to `false` before the first submission instead.
- [ ] Optional app preview video (15 to 30 s).

Take screenshots in both light and dark mode if you like, but all from the real build.

## Content rating

- **Google Play**: fill in the IARC questionnaire (Policy → App content → Content rating). For this app the honest answers are: no violence, no sexual content, no bad language, no drugs, no gambling, no user-to-user chat or user-generated content shared with others, no purchases. Location: the app can share the user's location with a third party for search (Gurdwara finder), answer that question **Yes** if `feat_gurdwaras` may be on. Expected result: Everyone / PEGI 3 / USK 0.
- **Apple**: age rating questionnaire in App Store Connect. Same answers ("None" for every content type, no unrestricted web access, no user-generated content). Expected result: 4+.
- Religious content is not itself a rating factor in either store.
- **Target audience (Play)**: if you include ages under 13, Google's Families policy applies (stricter rules on data and on any SDKs). The app has no ads and no analytics, so it can meet them, but the simplest choice is 13 and over unless children are a goal.

## Google Play: Data safety answers

How the app behaves (checked in the code):
- No accounts, no sign-in, no analytics, crash reporting or ad SDKs.
- Favourites, reading progress, Simran counts, reminders, Gurmukhi progress, listening history and settings are stored **only on the phone** (AsyncStorage). They are never sent anywhere.
- The app downloads Gurbani from `api.banidb.com` and content from your backend (`/api/content`). These requests carry no user data; the servers see the phone's IP address as with any web request. Your backend does not log requests.
- Reminders are **local** notifications scheduled on the phone. No push token is created or sent.
- **Gurdwara finder** (`feat_gurdwaras`, off in the MVP): after the user taps "Find nearby" and grants permission, the current coordinates are sent once to the Overpass API (OpenStreetMap) to search within 15 km. Nothing is stored; the results are not saved.
- **Radio & Kirtan** (`feat_listen`, off in the MVP): streams audio from the URLs the admin adds. The stream host sees the IP address.
- **Save my progress online** (`feat_accounts`, off by default): an optional account (username or email, password) that stores Learn Harmonium and Learn Gurmukhi / Punjabi progress on your backend. If it is on in a release, change the answers below: Personal info > Name / User IDs (and Email address if people may use one) and App activity > Other user-generated content (learning progress) are **collected, not shared, optional, for App functionality and Account management**; deletion: **Yes, in the app (Delete my account)**; Account creation: **username and password**. Apple: User ID and Other User Content, **linked to the user's identity**, not used for tracking; Apple also requires in-app account deletion, which the app has. See `docs/ACCOUNTS.md`.

Answers:

| Question | Answer |
|---|---|
| Does your app collect or share any of the required user data types? | **Yes**, only because of the Gurdwara finder. (If you remove the location permission and the finder from this release, the answer becomes **No**.) |
| Location → Approximate location | Collected: Yes. Shared: Yes (Overpass / OpenStreetMap, to run the search). |
| Location → Precise location | Collected: Yes. Shared: Yes. (The app asks for fine location and sends exact coordinates. Switching to coarse only and rounding the coordinates would let you answer No here.) |
| Is this data processed ephemerally? | Yes |
| Is collection required or optional? | Optional (users choose to use the finder and can refuse permission) |
| Why is it collected / shared? | App functionality |
| All other data types (personal info, financial, health, messages, photos, audio, files, calendar, contacts, app activity, web browsing, app info and performance, device or other IDs) | Not collected |
| Is all data encrypted in transit? | Yes (all requests are HTTPS; the production API URL must be HTTPS) |
| Do you provide a way for users to request that their data is deleted? | No account data exists. Say that data stays on the device and is removed by uninstalling the app or clearing its storage. |
| Account creation | The app doesn't allow users to create an account |

Other Play Console items:
- [ ] **Ads**: No ads.
- [ ] **App access**: All functionality is available without special access.
- [ ] **Foreground service** declaration: if the Console asks about `FOREGROUND_SERVICE_MEDIA_PLAYBACK` (added by the expo-audio background playback setup), describe it as "plays radio and kirtan audio the user started, with a media notification". Short screen recording may be requested.
- [ ] **Notifications** permission (`POST_NOTIFICATIONS`): used for daily reminders the user sets up.
- [ ] **News app / Government app / Financial features / Health**: No.
- [ ] New personal developer accounts must run a **closed test with at least 12 testers for 14 days** before they can apply for production. Plan for this. Use the `preview` APK for informal testing and an internal or closed testing track with the `production` AAB.

## Apple: App Privacy ("nutrition label")

| Question | Answer |
|---|---|
| Do you or your third-party partners collect data from this app? | **Yes** if the Gurdwara finder may be on; otherwise **No** ("Data Not Collected") |
| Data types | Location → Precise Location and Coarse Location |
| Use | App Functionality |
| Linked to the user's identity? | No |
| Used for tracking? | No |

Other App Store Connect items:
- [ ] **Encryption** (export compliance): the app only uses HTTPS through the system. Answer that it uses only exempt encryption. Adding `"ITSAppUsesNonExemptEncryption": false` to `ios.infoPlist` in `app.json` skips this question on every upload (see `docs/handoff-deploy.md`).
- [ ] **Sign-in**: not required; tell the reviewer "No account needed".
- [ ] **Background audio**: only keep `UIBackgroundModes: audio` if Radio & Kirtan is in the build; otherwise review may reject it as unused.
- [ ] **Review notes**: explain that Gurbani text comes from BaniDB, that some sections are switched on from the admin dashboard, and that the app works offline with bundled content.
- [ ] **Minimum functionality (guideline 4.2)**: make sure the build shows real, useful content even if your server is down (the bundled starter content does this).

## Before you press submit

- [ ] Install the `production` build (Play internal testing / TestFlight) on a real phone and go through `docs/handoff-deploy.md` → "Test on your phone".
- [ ] Settings says "Connected" (it reached the live API).
- [ ] The privacy policy URL opens and matches the answers above.
- [ ] Version number in `app.json` raised for this release.
