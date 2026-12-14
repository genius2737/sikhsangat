# Feature gap audit: sikhworld.app vs Sangat Saathi (develop)

Date: 2026-12-07. Job 46. Nothing was built. Feature ideas only: no text, image, icon or design was copied.
Source: the public home page of sikhworld.app (the subpages were not read, so their detail is unverified).
Our side: `develop` at f80d713 (the app routes, `feat_*` switches, `backend/server.js` MVP_ON, `docs/`).
An earlier overlap list is in `docs/SIKH-WORLD-GAPS.md` (owner request v4); this file is a fresh check.

## What sikhworld.app offers (plain words)

Free, no sign-in, web plus phone app.
1. Daily Nitnem banis with audio and word-by-word text.
2. Daily Hukamnama from Darbar Sahib.
3. Full Guru Granth Sahib and Dasam Granth reading.
4. Shabad Kirtan, about 2,500 shabads, browsed by theme.
5. Guided Naam Simran with a daily goal.
6. 100 sakhis of Guru Nanak, narrated in English, Hindi and Punjabi.
7. Page on the ten Gurus.
8. Nanakshahi calendar.
9. Learn Gurmukhi.
10. Sikh baby name finder.
11. Phone: live 24/7 kirtan radio.
12. Phone: Hukamnama as a daily notification.
13. Phone: alarm that wakes you to kirtan.
14. Privacy, terms and contact pages.

## Features we have

| Their feature | Ours | Status |
|---|---|---|
| Nitnem with audio, word-by-word | Nitnem + Paath audio with word light-up and Follow along (`feat_nitnem`, `feat_paath_audio`) | have (Nitnem on by default; Paath audio off) |
| Daily Hukamnama | Hukamnama and Today's Hukamnama with Play/Katha (`feat_hukamnama` on, `feat_daily_hukamnama` off) | have |
| Guru Granth Sahib, Dasam Granth | Reader for SGGS plus Dasam source (`feat_sggs`, `feat_sources`) | have |
| Shabad kirtan | Kirtan library, Kirtan Pothi, karaoke practice (`feat_kirtan_library` on, `feat_pothi`, `feat_library`) | have |
| Naam Simran with goal | Simran tab: goals, custom goal, streak, 7-day bars (`feat_simran` on) | have |
| Guru sakhis | 18 sakhis in English, Punjabi, Hindi (`feat_sakhis` on, `feat_sakhis_more` review) | have (18, not 100) |
| Ten Gurus | Gurus screen and Sikh History (`feat_gurus`, `feat_history` on) | have |
| Nanakshahi calendar | Calendar (`feat_calendar`, off until dates are checked) | have, off |
| Learn Gurmukhi | Gurmukhi screen and Learn Punjabi course with games (`feat_gurmukhi`, `feat_games`) | have |
| Baby names | Names, 1,018 entries (`feat_names` on) | have |
| Live kirtan radio | Radio stations and Amritvela live (`feat_radio` off, `feat_amritvela` on) | have (radio off) |
| Hukamnama notification | Local reminders for Hukamnama and Amrit Vela (`src/notifications.ts`) | have |
| Privacy, terms, contact | Terms screen, Feedback (`feat_feedback`) | have |

We also have things they do not list: Harmonium, Voice Tutor, Ask Sangat Saathi, Family Tree, Affirmations,
Dhadi vaars, Katha, Videos, Speeches, Gurdwaras and Historic Gurdwaras, News and alerts, in-app keyboard, accounts,
TV app.

## Features we are missing

| Missing | Original-design suggestion | Size |
|---|---|---|
| Wake-up alarm that plays kirtan (ours is a silent-text reminder) | "Wake to Kirtan": an alarm time that starts a chosen Library or radio track, with a gentle volume rise and a snooze-to-simran option | large |
| Browse shabads by theme (we browse by ragi, raga and source) | Add a theme tag per kirtan shabad (peace, gratitude, Naam, Guru, ...) and theme chips on the Kirtan library | medium |
| 100 Guru Nanak sakhis (we have 18 across all Gurus) | Grow the Sakhis folder in batches with sources and "needs review" marks, starting with the Janamsakhi stories | large |
| Sakhi narration in audio (all three languages) | A Listen button per sakhi using our own recorded or licensed voice; read-aloud highlight of the paragraph | large |
| Guided simran session (we count taps) | "Sit with Simran": a timer session with a slow breathing ring, soft bell at the end, and a minutes-based goal beside taps | small |
| Public website version of the app | A web build of Home, Nitnem, Hukamnama and Calendar for sharing links and search engines | large |
| Dasam Granth as a full reader (we link to the source) | Check the Dasam reader depth in BaniDB; add Ang navigation like the SGGS reader | medium |
| Per-feature privacy page inside the app | A "Privacy and contact" screen listing what is stored (use `docs/PRIVACY-TEMPLATE.md`) | small |

Notes on how sure I am: the sakhi count, the lack of theme browse and the alarm gap come from reading our code and
docs. Their feature list comes only from the home page, so "missing" could shrink after reading their subpages.

## Not gaps (already ours but switched off, so users cannot see them yet)

`feat_radio`, `feat_calendar`, `feat_daily_hukamnama`, `feat_paath_audio`, `feat_library`, `feat_games`. Turning these
on is an owner decision after the review items in `docs/AUDIT-FOLLOWUP.md`.
