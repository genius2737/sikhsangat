# Release checklist: Sangat Saathi 1.0.0 (Google Play first, App Store after)

Written 23 December 2026 from the code on branch `feature/more-release`. Tick each box on the real Play Console and App
Store Connect screens: store rules change, so check the wording there. Items that need a person (a phone, a native reader,
the owner's decision) are also listed in docs/NEEDS-HUMAN-release.md.

Files in this folder:

| File | What it is |
|---|---|
| `art/icon.svg` | Store icon and iOS icon, full square on paper (export 1024 and 512) |
| `art/adaptive-foreground.svg` | Android adaptive icon foreground, see-through |
| `art/monochrome.svg` | Android 13+ themed icon layer |
| `art/splash.svg` | Splash mark, see-through, edge to edge |
| `art/feature-graphic.svg` | Play feature graphic, 1024 x 500 |
| `PLAY-LISTING.md` | Play name, short and full description, release notes |
| `PRIVACY-POLICY.md` | Privacy policy draft, every statement traced to a file |
| `DATA-SAFETY.md` | Play Data safety and Apple App Privacy answers |
| `README.md` | The design of the mark and how to export it |

## 1. App identity (proposals only: nothing here was changed)

`app.json` today: name **Sangat Saathi**, slug `sangat-saathi`, scheme `sangatsaathi`, version `1.0.0`,
`android.package` and `ios.bundleIdentifier` both **`com.sangatsaathi.app`**. `eas.json` takes build numbers from EAS
(`appVersionSource: remote`, `autoIncrement: true` for production).

- [ ] **Owner confirms the app id before the first upload. It can never change afterwards on either store.**
  - Proposal A (keep): `com.sangatsaathi.app`. Valid and readable. By convention a reverse-domain id suggests the
    owner controls `sangatsaathi.com`; Play only checks that no other app uses it, so it works even without the domain.
  - Proposal B (if the owner has a domain, for example `example.org`): `org.example.sangatsaathi` for both stores.
  - Whatever is chosen, use the same id for Android and iOS, and change it in `app.json` only on the owner's word.
- [ ] Version stays `1.0.0` for the first release; raise `version` in `app.json` for each later release (build numbers
  are raised by EAS).
- [ ] `app.json` has no `extra.eas.projectId` yet. Run `eas init` once (it writes it). News alerts need it for the push
  token (src/alerts/store.ts `projectId()`), and EAS builds need the project linked.

## 2. Icon and splash

The current `assets/icon.png` (marigold ring, navy centre) was drawn by `scripts/icons/make-icons.cjs`. The new mark in
`art/` keeps the same paper and navy and adds the ring of lights (see README.md). The owner picks one.

- [ ] Owner chooses: keep the current icon, or use `art/`.
- [ ] If `art/`: export the PNGs (README.md, "Export") and replace `assets/icon.png` (1024, from `icon.svg`),
  `assets/adaptive-icon.png` (1024, from `adaptive-foreground.svg`), `assets/splash-icon.png` (1024, from
  `splash.svg`). Same file names, so `app.json` needs no change.
- [ ] Optional: add the themed icon. Export `monochrome.svg` to `assets/monochrome-icon.png` and add
  `"monochromeImage": "./assets/monochrome-icon.png"` under `android.adaptiveIcon` in `app.json`.
- [ ] Play icon 512 x 512 PNG from `icon.svg`, no rounded corners (Play adds them).
- [ ] Feature graphic 1024 x 500 PNG or JPG from `feature-graphic.svg`, no transparency.
- [ ] Look at the icon on a real phone: home screen, app drawer, a round-mask launcher, dark mode, and Android 13+ with
  themed icons on.

## 3. Privacy policy

- [ ] Fill in the brackets in `PRIVACY-POLICY.md`, delete the owner notes and the sections for features that stay off.
- [ ] Publish it at a public https address (owner's site or GitHub Pages). Enter it in Play Console (App content >
  Privacy policy) and App Store Connect.
- [ ] The policy is inside the app since 24 December 2026 (`/privacy`, linked from Settings, Save my progress online and
  Credits), as a draft for the owner's approval. Fill in `OWNER_DETAILS` in src/privacy/policy.ts.
  Play's User Data policy asks for the policy inside the app as well as at the public address.

## 4. Data safety and app content (Play Console > Policy > App content)

- [ ] Data safety: answer from `DATA-SAFETY.md`, Part A, plus Part B for any switch that may be turned on.
- [ ] Ads: **No**.
- [ ] App access: all features work without a login. (If accounts are on: still optional; say so.)
- [ ] Content rating (IARC): no violence, sexual content, bad language, drugs, gambling or purchases. User-generated
  content shared with others: **Yes**, because Kirat is on: people post words, photos and contact details that others see.
  (Only with Kirat, and Points with the leaderboard, switched off is it No.) Play then also asks for: rules people agree
  to before posting, a way to report a post (there is one) and a check by the owner (every post waits for approval). Location shared with a third party: **Yes** (Gurdwara finder). Expected result: Everyone / PEGI 3.
- [ ] Target audience: **13 and over** unless the owner wants to follow the Families policy.
- [ ] News app: No. Government app: No. Financial features: No. Health: No.
- [ ] Religious content is allowed; keep the listing respectful and factual (no claims of blessings or results).

## 5. Permissions the build will ask Play about

The Android manifest comes from `app.json` permissions plus the plugins. Check the merged manifest of the production
build (`npx expo prebuild -p android`, then `android/app/src/main/AndroidManifest.xml`, or the AAB in Play's App bundle
explorer) and answer each declaration Play asks for.

| Permission | From | Used by | Play needs |
|---|---|---|---|
| `ACCESS_FINE_LOCATION`, `ACCESS_COARSE_LOCATION` | app.json, expo-location | Gurdwara finder and directions to a Gurdwara, foreground only | Data safety (done). No background location is asked. |
| `POST_NOTIFICATIONS` | app.json | Reminders, Gurbani alarm | Nothing extra |
| `SCHEDULE_EXACT_ALARM` | app.json | Gurbani alarm (feat_kirtan_alarm, on) | On Android 14+ this is off for new installs until the person allows it in system settings. **Phone test:** does the alarm still ring on time, or does the app need to send the person to that setting? (NEEDS-HUMAN) |
| `RECORD_AUDIO` | expo-audio plugin | Sing Kirtan takes, Learn Gurmukhi recordings | Data safety: Audio only for recorder codes (done) |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, `WAKE_LOCK` | plugins/withBgVoice.js, expo-audio | Background audio (radio, kirtan) and the background voice | **Foreground service declaration** in App content: "media playback the user starts, with a media notification and Stop". Play may ask for a short video. |
| `REQUEST_IGNORE_BATTERY_OPTIMIZATIONS` | plugins/withBgVoice.js, **added to every build** | Only Run all day in the background voice (`feat_bg_voice` on, but it needs `feat_affirm_everywhere`, off) | **Risk.** Play restricts this permission to a short list of use cases, and a reading/listening app is not one. Recommended: a developer removes it from `PERMISSIONS` in withBgVoice.js (and its use in modules/sangat-bgvoice) for this release, or confirms in Play's policy that the use qualifies. Owner decision. **What stops working without it:** one button. In Background voice > Run all day > Permissions, "Battery optimisation: Open settings" could no longer open Android's own question. The person can still take the app out of battery saving by hand in the phone's settings, and the row still shows whether that is done. On a phone that saves battery hard, Run all day may be stopped until they do. Nothing else uses it: the Gurbani alarm, reminders, radio, kirtan and the ordinary background voice do not. |
| Photo access | expo-image-picker plugin (`cameraPermission: false`) | Family tree photos (off) | Check whether the merged manifest has `READ_MEDIA_IMAGES` or storage permissions. If it does, Play asks for a Photo and video permissions declaration; the Android photo picker normally needs none. |
| `SYSTEM_ALERT_WINDOW` | plugins/withOverlay.js, **in `app.json` plugins now** | Positive affirmations over other apps (Android, `feat_affirm_everywhere` off, and the person must switch it on) | **Risk.** Play treats this as a restricted permission: justify it in the App content form (a feature the person switches on, explained first, never asked in the background, no accessibility service). Not verified on a real phone. Read docs/OVERLAY-PLAY-POLICY.md. If a store build must not have it, take `./plugins/withOverlay` out of the plugin list. |

- [ ] iOS: `UIBackgroundModes: audio` is right because Radio and Kirtan are on. `usesAppleSignIn: true` adds the Sign in
  with Apple entitlement while `feat_social_login` is off; Apple accepts an unused entitlement, but if social login will
  not ship, the owner may remove it before the iOS build.
- [ ] iOS: `ITSAppUsesNonExemptEncryption: false` is set: the export-compliance question is skipped.

## 6. Content, credits and licences

- [ ] BaniDB credit is shown: "Gurbani text and translations courtesy of BaniDB (banidb.com), shown as given."
  (src/credits/records.ts, the Credits page). Keep it. The BaniDB logo waits for the owner to confirm BaniDB's terms.
- [ ] OpenStreetMap credit is shown: "Map data © OpenStreetMap contributors" on the Gurdwara finder
  (src/gurdwaras/PlaceCard.tsx) and in shared results. Keep it.
- [ ] Every radio stream and kirtan source in the release has written permission on file (CONTENT_LICENSING.md;
  src/credits/records.ts lists SikhLive.com with a written Yes; SGPC Hukamnama audio has none and is not listed).
- [ ] Unverified items named in CLAUDE.md: the BaniDB response mappers (src/api/banidb.ts) and bani ids
  (src/data/nitnem.ts). Check against the live API on the release build before submitting.
- [ ] **Design rule check before screenshots:** the Home hero (src/home/PolishHero.tsx, `feat_design_polish`, on)
  draws the Khanda beside the greeting, and the Credits page credits it. CLAUDE.md and docs/DESIGN-RULES.md say never a
  sacred symbol as decoration. The owner decides whether this use is respectful placement or decoration; if decoration,
  a developer removes it before screenshots are taken. (Not changed here: outside this task.)
- [ ] Punjabi and Hindi words in the app (`feat_chrome_i18n`, on) are marked as needing a native reader in the code.
  Have them read before release, or switch the feature off.

## 7. Build and test

- [ ] Production backend live on https with a strong `ADMIN_PASSWORD`; `EXPO_PUBLIC_API_URL` set for the `production`
  EAS environment (docs/DEPLOY.md).
- [ ] `npm run typecheck` and `cd backend && npm test` pass on the release commit.
- [ ] `eas build -p android --profile production` (AAB). Check in Play Console that its target API level meets Play's
  current requirement (Expo SDK 57 sets it; Play shows a warning if it is too low).
- [ ] Install from Play's internal testing track on at least two real phones (one Android 14 or newer). Walk the
  phone checks in docs/NEEDS-HUMAN-release.md.
- [ ] Settings shows the app is connected to the live server.
- [ ] Turn on airplane mode: the bundled content (Nitnem list, Sakhis, saved items) still opens.

## 8. Play account steps

- [ ] A new personal developer account must run a **closed test with at least 12 testers for 14 days** before it can
  apply for production. Start this early.
- [ ] Store listing: name, short and full description and release notes from `PLAY-LISTING.md`; icon, feature
  graphic, 2 to 8 phone screenshots from the real build.
- [ ] Contact details: support email (required), website (optional).
- [ ] Translated listings (Punjabi, Hindi): only after a native reader writes or checks them.

## 9. After release

- [ ] Before switching on any `feat_*` from the dashboard, follow "Before you switch on a feature" in DATA-SAFETY.md.
- [ ] Keep docs/release in step with the app: any new `fetch` that sends user data changes DATA-SAFETY.md and
  PRIVACY-POLICY.md first.
