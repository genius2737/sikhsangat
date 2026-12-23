# Feature switches (feat_*)

Every `feat_*` switch in the repo, with its default, the file that reads it, and a one-line purpose.

## How defaults work

- Switches are set in the admin dashboard and stored in `config.json`. Missing values fall back to `CONFIG_DEFAULT` in `backend/server.js`.
- `CONFIG_FIELDS` (`backend/server.js`) lists each switch with its label. A switch is `on` by default only if it is in `MVP_ON` (same file). Every other `CONFIG_FIELDS` switch is `off`.
- Review-gated switches come from `FLAGS` in `backend/review.js`. Their default is `review`: shown only in the preview build (`REVIEW_BUILD=1`), never to public users. Set `on` once approved.
- The app reads the switch values from the `config` part of `GET /api/content` (`src/content.tsx`). The dashboard reads and saves them with `GET` and `PUT /api/admin/config`. Backend readers check `config.feat_*` directly.
- The app also keeps its own fallback in `DEFAULT_CONFIG` (`src/content.tsx`). It is used before the server config arrives. Its `on()` helper treats a missing `feat_*` key as `on`, so a switch absent from the server config is shown. Keep both lists in step when a switch's default changes.

## Defaults on (70)

Checked against `MVP_ON` in `backend/server.js` on 23 Dec 2026. The comments next to `MVP_ON` give the date each one was switched on.

`feat_hukamnama`, `feat_nitnem`, `feat_simran`, `feat_sakhis`, `feat_sggs`, `feat_gurus`, `feat_gurdwaras`, `feat_names`, `feat_kirat`, `feat_harm_course`, `feat_harm_tutor`, `feat_kirtan_library`, `feat_katha`, `feat_videos`, `feat_history`, `feat_nitnem_ardas`, `feat_amritvela_routine`, `feat_home_today`, `feat_sehaj`, `feat_amritvela`, `feat_sing_guide`, `feat_sing_turns`, `feat_sing_slow`, `feat_sing_log`, `feat_sing_backing`, `feat_web_hide_pages`, `feat_kirtan_raag_list`, `feat_kirtan_local`, `feat_sync_saved_simran`, `feat_harmonium_course_v2`, `feat_learn_gurmukhi_v2`, `feat_gurmukhi_sound`, `feat_harmonium_shabads`, `feat_gurmukhi_record`, `feat_chrome_i18n`, `feat_inapp_links`, `feat_inapp_external_player`, `feat_inpage_play`, `feat_sikhnet_links`, `feat_harm_game`, `feat_harm_guided`, `feat_stay_in_app`, `feat_bani_audio_fix`, `feat_paath_audio`, `feat_clean_names`, `feat_affirm_edit`, `feat_reminders_fix`, `feat_saved_pages`, `feat_desktop_menu`, `feat_path_side_pane`, `feat_sources`, `feat_gutkas_pothi`, `feat_granths_regroup`, `feat_design_polish`, `feat_credits_page`, `feat_daily_quote`, `feat_gurmukhi`, `feat_barakhadi`, `feat_gurdwara_details`, `feat_gurdwara_follow`, `feat_names_hukam_letter`, `feat_lockscreen_controls`, `feat_resume_listening`, `feat_kirtan_alarm`, `feat_radio_regions`, `feat_download_manager`, `feat_bg_voice`, `feat_listen`, `feat_radio`, `feat_library`.

Each still does nothing while its parent section is off or its data is missing (for example `feat_harmonium_shabads` while `feat_harmonium` is off, or `feat_bg_voice` while `feat_affirm_everywhere` is off).

## Switch list (128 on/off switches, plus the 7 review switches)

"Read by" gives the main file(s) that check the switch. `backend/server.js` defines every switch and its default.

| Switch | Default | Read by | Purpose |
|---|---|---|---|
| `feat_hukamnama` | on | `backend/server.js`, `src/content.tsx` | Hukamnama screen and today's hukamnama. |
| `feat_nitnem` | on | `backend/server.js`, `src/content.tsx` | Nitnem prayers section. |
| `feat_simran` | on | `backend/server.js`, `src/content.tsx` | Simran counter with a daily goal. |
| `feat_sakhis` | on | `backend/server.js`, `src/content.tsx` | Sakhis (stories of the Gurus). |
| `feat_sggs` | on | `app/sggs.tsx`, `backend/server.js` | Guru Granth Sahib reader. |
| `feat_gurus` | on | `app/gurus.tsx`, `backend/server.js` | Timeline and summaries of the ten Gurus. |
| `feat_gurdwaras` | on | `app/gurdwaras.tsx`, `backend/server.js` | Gurdwara finder. |
| `feat_names` | on | `backend/server.js`, `src/content.tsx` | Baby names. |
| `feat_names_hukam_letter` | on (21 Dec 2026) | `app/names.tsx`, `src/names/logic.ts` | Baby names: "Use today's Hukamnama letter" picks the first letter of the first Gurbani line of the current Hukamnama (after the raag and mahalla headings and the Mool Mantar opening), filters the names by it, and shows that line and its Ang. An older (offline) copy says its date. |
| `feat_names_layout` | off | `app/names.tsx`, `src/names/Layout.tsx`, `src/names/NameDetail.tsx`, `src/names/logic.ts` | Baby names new layout: centred in the reading column; search, gender, first letter and the Hukamnama letter button in one card with labels; the count and one removable chip per filter above the list (Clear all with two or more); a raised card per first letter; the name sheet with gender and first letter as chips, the meaning in a sand card, origin and pronunciation in one card, the buttons side by side. Off keeps the old layout. |
| `feat_kirtan_library` | on | `backend/kirtanlibrary.js`, `app/kirtan-library.tsx` | Kirtan library by raga and by ragi. |
| `feat_katha` | on | `app/katha.tsx`, `backend/officiallinks.js` | Katha: official SikhNet and SikhLive.com links. |
| `feat_videos` | on | `app/videos.tsx`, `backend/officiallinks.js` | Videos: official SikhLive.com links. |
| `feat_history` | on | `app/history.tsx`, `backend/officiallinks.js` | Sikh History folder. |
| `feat_amritvela` | on | `src/amritvela/logic.ts`, `backend/server.js` | Amritvela Trust channel in the official YouTube player. |
| `feat_amritvela_routine` | on (21 Dec 2026) | `src/amritvela/routine.ts`, `app/amritvela-routine/` | Amritvela routine: the person's own morning Nitnem in order (the usual five by default) and simran minutes, walked one bani after another in the reader, resumed where stopped today; the Gurbani alarm can open it; on Home in the morning and on the Amritvela screen. Kept on the phone. See `docs/AMRITVELA.md`. |
| `feat_home_today` | on (21 Dec 2026) | `src/home/TodayBlock.tsx`, `app/(tabs)/index.tsx` | Today block on Home: the Nanakshahi date beside today's date, the next checked Calendar day (even while Calendar is off, with no Calendar link then), the first line of today's Hukamnama. |
| `feat_listen` | on (20 Dec 2026) | `app/(tabs)/listen.tsx`, `src/listen/logic.ts` | Radio and Kirtan on the Listen tab. |
| `feat_header_i18n` | off | `src/chrome/headerTitles.ts`, `src/chrome/useChrome.ts`, `app/_layout.tsx` | Screen names in the top bar in Punjabi or Hindi (Search, Settings, Sangrand, Library and the rest). Needs `feat_chrome_i18n`. Names already on Home or More keep their words; the rest are drafts not yet read by a native speaker (`docs/NATIVE-CHECK-HEADER-TITLES.csv`). Names in `PENDING_NATIVE` stay English. |
| `feat_home_live_kirtan` | off | `src/home/liveKirtan.ts`, `app/(tabs)/index.tsx` | Live kirtan on Home (gapsA): a row for Radio and one for Amritvela Trust, in the listening group, one tap to open. Each row shows only while `feat_radio` or `feat_amritvela` is on. |
| `feat_home_dasam` | off | `src/home/liveKirtan.ts`, `app/(tabs)/index.tsx` | Dasam Granth tile in Home's Explore (gapsA), opening the existing Dasam Bani source screen (`app/granths/source.tsx`, src D). Needs `feat_sources`. |
| `feat_panj_takht` | off | `src/review/panjTakht.ts`, `app/historic-gurdwaras.tsx` | Panj Takht chip on Historical Gurdwaras (gapsA): the entries already written for the five Takhts, found by id. Writes no text; a missing entry is left out (docs/NEEDS-HUMAN-gapsA.md). Needs `feat_historic_gurdwaras`. |
| `feat_calendar` | off | `backend/server.js`, `src/content.tsx` | Calendar of Gurpurabs and events, with reminders. |
| `feat_gurmukhi` | on (20 Dec 2026) | `backend/server.js`, `src/content.tsx` | Learn Gurmukhi letter by letter. |
| `feat_library` | on (20 Dec 2026) | `backend/pothi.js`, `backend/server.js` | Library screen (SikhLive.com audio). |
| `feat_games` | off | `backend/server.js`, `src/content.tsx` | Learn Punjabi levels and games. |
| `feat_harmonium` | off | `backend/harmonium.js`, `backend/server.js` | Learn Harmonium. |
| `feat_familytree` | off | `backend/server.js`, `src/content.tsx` | Family tree, kept on the phone only. |
| `feat_pothi` | off | `backend/pothi.js`, `backend/server.js` | Kirtan Pothi: find a shabad, read along with its kirtan. |
| `feat_nitnem_folder` | off | `src/favourites/nitnem*.ts(x)` | Nitnem folder with ragis: Add to Nitnem folder in the bani reader and the player, ragi shown, reorder, play the whole folder in order, resume. Needs `feat_fav_folders` and `feat_library`. Kept on the phone. |
| `feat_fav_folders` | off | `src/favourites/`, `app/favorites.tsx` | Favourites with folders: a heart on every kind of item, folder picker, rename, delete with undo, move, sort, search, export and import. Kept on the phone. |
| `feat_design_saved` | off | `app/favorites.tsx`, `src/favourites/savedLayout.ts` | Saved screen layout: a summary card with how many items of each kind are saved, filter pills (All, each kind with its count, Saved quotes), an icon and count by each section heading. Only while `feat_fav_folders` is off (the folders view has its own pills). Off: the plain list as before. |
| `feat_affirmations` | off | `backend/server.js`, `src/content.tsx` | Subliminal affirmations. |
| `feat_affirm_edit` | on (20 Dec 2026) | `app/affirmations/list.tsx`, `app/affirmations/play.tsx`, `src/affirmations/logic.ts` | Change affirmation lists: every line of a ready list (Calm, Confidence, Sleep and the rest) can be changed in place with the pencil, switched off, reordered or removed, and lines added; the first change makes your own version and the original comes back with one tap. Change the words on the player; New list always on the Affirmations screen. |
| `feat_affirm_layout` | off | `src/affirmations/layout.tsx`, `app/affirmations/index.tsx`, `app/affirmations/play.tsx`, `app/affirmations/settings.tsx` | Affirmations layout: themes, your lists and Sound and look each on one paper card with a round icon seat by each theme; every group of Sound and look on its own card; the player's Speed, Text size and More grouped under small labels and the words on a quiet panel. Every control, notice, photosensitivity warning and safety limit is unchanged. |
| `feat_reminders_fix` | on (20 Dec 2026) | `src/calendar/remindStore.ts`, `backend/remindpush.js`, `public/news-sw.js` | Calendar reminders: set, edit, delete, yearly, on the day or 1 day before, test reminder. Phone: scheduled notifications that arrive with the app closed. Web: the server sends each reminder at its time by Web Push, so it arrives with the page closed (keys from VAPID_* in the environment, else made once in DATA_DIR/remind-vapid.json). |
| `feat_accounts` | off | `app/account.tsx`, `backend/accounts.js` | Optional accounts to save progress online. |
| `feat_sync_saved_simran` | on | `src/accounts/mirror.ts`, `src/accounts/sync.ts`, `backend/progress.js` | Save my progress online also keeps Saved items (with folders and titles) and Simran counts per day. Needs `feat_accounts`. Settings stay on the phone. |
| `feat_voice` | off | `backend/server.js`, `src/content.tsx` | Voice Tutor: lessons read aloud in Hindi. |
| `feat_radio` | on (20 Dec 2026) | `app/(tabs)/listen.tsx`, `src/radio/logic.ts` | Radio stations (official https streams or the station's own site). |
| `feat_sikhnet_links` | always on (19 Dec 2026) | `app/sikhnet-play.tsx`, `app/view.tsx` | SikhNet Play catalogue: each track opens our Recordings screen and plays in the app player (`src/pageaudio`). |
| `feat_vyakhya` | off | `backend/vyakhya.js`, `app/bani/[id].tsx` | Vyakhya: katha links by bani and Ang. |
| `feat_points` | off | `backend/points.js`, `backend/pointsapi.js`, `src/points` | Points, streak and opt-in leaderboard, worked out on the server (docs/POINTS-FORMULA.md). App: `/seva` and `/seva/board`, counted from the bani reader and Simran. Dashboard: Seva points. |
| `feat_feedback` | off | `app/feedback.tsx`, `backend/feedback.js` | Send feedback to the reviewers. |
| `feat_kirat` | on (22 Dec 2026) | `app/kirat/`, `src/kirat/logic.ts`, `backend/kirat.js` | Kirat: jobs, businesses, services and requests posted by the sangat; hidden until approved in the dashboard (`docs/KIRAT.md`). |
| `feat_social_login` | off | `src/accounts/social.ts`, `backend/sociallogin.js`, `backend/accounts.js` | Sign in with Google (and Apple on iPhone) into the same account. Needs the keys (`docs/LOGIN-SETUP.md`) and `feat_accounts`. |
| `feat_onboarding` | off | `app/onboarding.tsx`, `app/welcome.tsx`, `src/onboarding`, `backend/onboarding.js` | First-launch tour, Welcome screen (guest, username, and Google and Apple only once their keys are on the server), permission explainers, Welcome texts in the dashboard. `onboarding_welcome` (once or signedout) says when Welcome returns. |
| `feat_search` | off | `app/search.tsx`, `src/search/logic.ts` | One search for the whole app. |
| `feat_search_firstletter` | off | `src/search/firstletter.ts`, `src/sggs/ShabadSearch.tsx`, `app/sggs.tsx` | Find a shabad in Guru Granth Sahib by the first letter of each word, a word, or an Ang number; a row of Gurmukhi letters to tap. Voice search left out (no speech recognition installed). |
| `feat_sources` | on (20 Dec 2026) | `app/granths/index.tsx`, `backend/officiallinks.js` | Granths and Banis: every BaniDB source. |
| `feat_speeches` | off | `app/speeches.tsx`, `backend/officiallinks.js` | Speeches: official SikhLive.com links. |
| `feat_dhadi` | off | `app/dhadi.tsx`, `backend/officiallinks.js` | Dhadi Vaar and SikhSong: official links. |
| `feat_paath_audio` | on (since 21 Dec 2026) | `backend/paathaudio.js`, `app/paath/index.tsx` | Paath audio: listen on the official player, and follow along. |
| `feat_granths_regroup` | on (20 Dec 2026) | `backend/structure.js`, `app/granths`, `app/gutkas/index.tsx`, `backend/admin.html` | Granths only; Banis and Amrit Keertan inside Gutkas and Pothi Sahib; App structure editor. Needs `feat_sources` and `feat_gutkas_pothi`. |
| `feat_gutkas_pothi` | on (20 Dec 2026) | `app/gutkas/index.tsx`, `app/(tabs)/more.tsx` | Gutkas and Pothi Sahib: Nitnem, Aarti, Ardas and Laavan, Sukhmani Sahib, every BaniDB bani in folders (Dasam Bani, Vaaran, Baarah Maha, Other banis, Saloks, Banis by raag, Savaiye), Amrit Keertan, pothis. |
| `feat_path_side_pane` | on (20 Dec 2026) | `src/Reader.tsx`, `src/reader/SectionsPane.tsx` | Sections pane in every bani reader: jump to any ashtpadi, pauri or shabad, first-letter search, join at a section number, continue from here. A column from 1280 px, a sheet on a phone. |
| `feat_design_polish` | on (20 Dec 2026) | `src/theme.ts`, `src/home/PolishHero.tsx`, `src/nitnem/PolishRows.tsx` | The Duet design: cream, navy and marigold palettes, Home hero with the CC0 Khanda, Nitnem hero and numbered rows, Hukamnama loading and not-here-yet states. |
| `feat_credits_page` | on (20 Dec 2026) | `app/credits.tsx`, `src/credits/records.ts` | Credits page (pictures, drawings, fonts, Gurbani and audio sources, each with its licence), linked from More and Settings. |
| `feat_gurus_layout` | off | `src/gurus/GuruCards.tsx`, `src/gurus/cards.ts`, `app/gurus.tsx`, `app/guru/[id].tsx` | Gurus layout in raised cards: the timeline in a card with a key, the Gurus in one card with number seats, a Guru's page opening with facts at a glance, key teachings in one card, Previous and Next as cards. Words only from the Guru rows; no pictures, no symbols. Needs `feat_gurus`. Off: both screens as before. |
| `feat_guru_images` | off | `src/gurus/GuruPortrait.tsx` | Guru pictures, only those with a clear licence that the owner approves by eye; none is approved, so a text card shows. |
| `feat_daily_quote` | on (20 Dec 2026) | `app/daily-quote.tsx`, `src/dailyquote/logic.ts` | Pangti of the day: one line of today's Hukamnama as a card or wallpaper, with a daily reminder. The day comes from `loadCurrent` (`src/dailyhukamnama/current.ts`), like both Hukamnama screens, so all three show one day; an earlier day is labelled with its date. |
| `feat_barakhadi` | on (20 Dec 2026) | `app/learn/barakhadi.tsx`, `src/learn/barakhadi.ts` | Barakhadi chart in Learn Gurmukhi: each consonant with every vowel sign, and a practice round. Needs `feat_gurmukhi`. |
| `feat_gurdwara_details` | on (20 Dec 2026) | `src/gurdwaras/PlaceCard.tsx` | Gurdwara finder: each card shows the address, the timings in plain words and langar when OpenStreetMap has those tags (langar only when a tag says so), a Directions button (OpenStreetMap's route page inside the app; left out on the website, which cannot show that page), and a Contact button with the phone number (text to read and copy) and the website (opened inside the app) when the map has them. |
| `feat_bani_audio_fix` | on (20 Dec 2026) | `backend/baniaudio.js`, `app/bani/[id].tsx`, `backend/admin.html` | Bani audio fix: untimed Approved recordings on a bani page, an honest no-audio line, Bani audio gaps form in the dashboard; the text moves along with an untimed recording (`src/library/roughFollow.ts`). Serves a bani's recordings with the Library screen off. |
| `feat_daily_hukamnama` | off | `backend/dailyhukamnama.js`, `app/daily-hukamnama.tsx` | Today's Hukamnama: SGPC audio link with credit, text, archive. |
| `feat_keyboard` | off | `src/keyboard/Keyboard.tsx`, `app/_layout.tsx` | In-app keyboard (English, Hindi, Punjabi) on text boxes. |
| `feat_web_offline` | off | `public/app-sw.js`, `src/offline`, `src/api/retry.ts` | Website only: a small service worker keeps the app shell for offline, an offline banner, and a 5 second limit with a clear message and Retry. |
| `feat_keypads` | off | `src/keyboard/LangSwitcher.tsx`, `app/pothi/index.tsx` | Punjabi, English and Hindi switcher on the Pothi and every in-app keyboard. |
| `feat_admin_search` | off | `backend/adminsearch.js`, `backend/server.js` | Dashboard: one search box for every list. |
| `feat_admin_parity` | off | `backend/admin.html`, `backend/rowhide.js`, `backend/server.js` | Dashboard: Kirtan library search, grade and sort; table search; Hide / Show for tracks and rows. |
| `feat_admin_tree_more` | off | `backend/structuremore.js`, `backend/admintreemore.js`, `src/structure/more.ts` | App structure editor: More sections (Dasam Bani page, Vaaran, Rehitnamas, Sakhis, Gurus, Learn) to rename, hide and reorder; Amrit Keertan shabads read-only. Needs `feat_granths_regroup`. See docs/ADMIN-TREE.md. |
| `feat_audio_clean` | off | `backend/audiocleanpage.js`, `backend/server.js` | Dashboard: A and B review page for cleaned audio. |
| `feat_ask_ai` | off | `backend/ask.js`, `app/ask.tsx` | Ask Sangat Saathi (answers with citations; needs `ASK_AI_KEY`). |
| `feat_preview_stamp` | off | `backend/server.js`, `src/PreviewStamp.tsx`, `backend/admin.html` | Preview only: "Built ..., commit ..." at the foot of the app and dashboard (needs `PREVIEW_BUILD_INFO` on the server). |
| `feat_news` | off | `backend/news.js`, `app/news.tsx` | News headlines from Punjabi and Sikh papers. |
| `feat_news_alerts` | off | `backend/newspush.js`, `backend/news.js` | News alerts, at most 2 a day (needs `ASK_AI_KEY` and a push key). |
| `feat_sakhis_more` | review | `backend/review.js`, `app/sakhis.tsx` | Punjabi and Hindi sakhis, and the new sakhis. |
| `feat_historic_gurdwaras` | review | `backend/review.js`, `app/historic-gurdwaras.tsx` | Historical Gurdwaras of India and Pakistan. |
| `feat_personalities` | review | `backend/review.js`, `app/personalities.tsx` | Sikh personalities and martyrs. |
| `feat_sikh_terms` | review | `backend/review.js`, `app/terms.tsx` | Sikh terms and meanings. |
| `feat_about_sikhism` | review | `backend/review.js`, `app/about-sikhism.tsx` | About Sikhism introduction. |
| `feat_sangrand` | review | `backend/review.js`, `app/sangrand.tsx` | Sangrand Hukamnama on the Hukamnama screen. |
| `feat_gatka_turban` | review | `backend/review.js`, `src/officiallinks/logic.ts` | Gatka and turban tying videos (official embeds, with credit). |
| `feat_web_hide_pages` | always on (19 Dec 2026) | `src/inpage/logic.ts`, `src/officiallinks/webPages.ts` | Website only: link rows it can neither play nor show are left out of the lists and Search, with one line counting them; History keeps every row; the phone app lists them all |
| `feat_inpage_play` | always on (19 Dec 2026) | `src/inpage/` | Play button on rows with an official embedded player, on the same page; rows without one say so (docs/INAPP-PLAYER.md) |
| `feat_stay_in_app` | always on (19 Dec 2026) | `backend/server.js`, `src/content.tsx` (ALWAYS_ON) | Nothing opens outside the app: the Open the website, Open on SoundCloud and Open on SikhNet buttons are removed from the code, so the switch only records the rule; a link that cannot play or show here says so, with Try again and Back |
| `feat_saved_pages` | on (20 Dec 2026) | `backend/savedpages.js`, `app/saved-page.tsx`, `src/savedpages` | Saved pages: SikhNet, Gurmat Veechar, Sri Guru Granth Darpan and sikh-history.com pages saved on the server by `npm run pages:save` open in the app's own reader, with the site named; on the website their rows show only when saved (docs/SAVED-PAGES.md). Off: `/api/saved-pages` answers 404 and links work as before |
| `feat_inapp_external_player` | always on (19 Dec 2026) | `app/view.tsx`, `src/inapp/` | SoundCloud (Amritvela) links play inside our own player screen; a track that cannot play says so, with Try again (docs/INAPP-PLAYER.md) |
| `feat_clean_names` | on (20 Dec 2026) | `src/raginame/logic.ts`, `src/kirtanlibrary/logic.ts`, `src/library/components.tsx`, `src/listen/ragi.ts` | One clean display name per ragi (title kept, spellings merged, bani kept apart), people grouped with a count, Unknown ragi when blank. Every name is shown in one style by the server too (`backend/ragidisplay.js`, all 92 library names checked against their SikhLive.com folders); names the owner chose in the dashboard stay. |
| `feat_sing_guide` | on | `backend/singpitch.js`, `src/library/KirtanTune.tsx` | Tune guide in kirtan karaoke: the ragi's own notes for the lit line, your note with Listen to me, and how much was on the tune. Needs the tune files made on the PC (docs/KARAOKE-PRACTICE.md, Tune guide). |
| `feat_sing_turns` | on | `src/library/KirtanTurns.tsx` | Sing after the ragi: the ragi sings a line, the recording pauses for your turn, then the next line plays. |
| `feat_sing_slow` | on | `src/library/KirtanSpeed.tsx`, `src/listen/PlayerProvider.tsx` | Practice speed 75% or 90% with the pitch kept; takes are recorded at normal speed. |
| `feat_sing_backing` | on | `backend/server.js` (backing route), `src/library/KirtanBacking.tsx` | Music only in Sing Kirtan: the recording without the ragi's voice (harmonium, tabla and the rest), made on the PC with `sing-prep.ps1 -Backing`. |
| `feat_sing_log` | on | `src/library/practiceLog.ts`, `src/library/KirtanLog.tsx` | Practice log of tune-guide and turns sessions, kept on the phone only, with Clear. |
| `feat_kirtan_raag_list` | on | `backend/kirtanraags.js` | Kirtan library raag list: more recorded kirtan sorted by raga from the checked `kirtan-raags.json` (made by `npm run raag:list`); with no file, the library stays as it is |
| `feat_harmonium_shabads` | on | `src/harmonium/useShabads.ts`, `backend/shabadnotes.js` | Shabads in Learn Harmonium: notes for about five well-known shabads worked out from Library recordings' tune guides, marked "to be checked by a teacher" until checked in the dashboard (Harmonium shabads); needs `feat_harmonium` |
| `feat_harm_course` | on | `src/harmcourse/`, `app/harmonium/days.tsx`, `app/harmonium/day.tsx` | Learn Harmonium 30-day course: 30 short lessons, one opens after the one before, 4 checkpoints, progress on the phone; needs `feat_harmonium` |
| `feat_harm_game` | on | `src/harmonium/game.ts`, `app/harmonium/game.tsx`, `app/harmonium/game-play.tsx` | Falling notes timing game in Learn Harmonium: alankars and shabad lines that already have notes, six speeds, score, accuracy, result and a best score kept on the phone, works offline; needs `feat_harmonium` (shabad lines also need `feat_harmonium_shabads`) |
| `feat_harm_reed_sound` | off | `scripts/make-harmonium-sounds.js` (reed section), `assets/harmonium/reed/`, `src/harmonium/envelope.ts`, `src/harmonium/audio.ts`, `droneAudio.ts`, `src/library/exportTake.ts` | Richer reed sound in Learn Harmonium, still synthesised (not recorded): three reeds per key (main, a second tuned a little sharp, a bass reed an octave below from about D3), bellows air, a curved attack and release with the short sound of the key opening and closing, and loops that are seamless by construction; the keys, the drone screen and exported takes all use it; needs `feat_harmonium`. See docs/HARMONIUM.md |
| `feat_harm_drone` | on | `src/harmonium/drone.ts`, `droneAudio.ts`, `droneUi.tsx`, `app/harmonium/drone.tsx` | Learn Harmonium: Drone and practice (tanpura-style drone with a choice of Sa and volume, alankar pattern trainer at an adjustable tempo, microphone check of a sung note); needs `feat_harmonium` |
| `feat_harmonium_course_v2` | on | `src/harmonium/` | Learn Harmonium toward kirtan: chapters H11 to H13 (taal, your own Sa and singing, daily riyaz); needs `feat_harmonium` |
| `feat_harm_home` | off | `src/harmhome/`, `app/harmonium/index.tsx` | Learn Harmonium home: progress card (days, time practised, best game score, streak), tutor tip, entries to the other Learn Harmonium parts (each only while its own `feat_harm_*` switch is `on`), daily practice reminder, home in Punjabi and Hindi; needs `feat_harmonium` |
| `feat_harm_guided` | on (22 Dec 2026) | `src/harmonium/guided.ts`, `src/harmonium/GuidedUi.tsx`, `app/harmonium/play.tsx` | Guided keyboard: Demo plays the piece first then it is your turn, Learn lights the next key and waits, Play along at 0.25x to 1x, sargam with the Western name beside it, fit all keys or scroll, finger numbers on the alankar drills only (to be checked by a teacher). Offline; choices kept on the phone; needs `feat_harmonium` |
| `feat_learn_roomy` | off | `src/learn/logic.ts` (`learnSpace`), `src/learn/components.tsx`, `app/learn/index.tsx` | Roomy Learn layout: more space between sections, taller rows and game buttons, a little more English line height on every Learn screen; on the Learn home today's step on one card and settings folded behind one row; most room for little learners and seniors; needs `feat_gurmukhi` |
| `feat_learn_gurmukhi_v2` | on | `src/learn/`, `src/gurmukhi/` | Learn Gurmukhi / Punjabi as one path: the course leads, passing a unit opens its game level; needs `feat_gurmukhi` |
| `feat_gurmukhi_record` | on | `app/learn/record.tsx`, `backend/gurmukhisound.js` | Record the letters in the app or on the website with a recorder code made in Gurmukhi sounds (Recorders); a code that may publish puts recordings straight into the course, others wait for Approve; needs `feat_gurmukhi_sound` |
| `feat_gurmukhi_sound` | on | `src/gurmukhi/useSound.ts`, `backend/gurmukhisound.js` | Tap a letter, sign or word to hear it: the owner's approved recording, else the phone's Punjabi voice (labelled computer voice), else nothing |
| `feat_chrome_i18n` | on | `src/chrome/strings.ts` | Punjabi and Hindi words on the tab bar, Home, More, Simran and Listen (not yet read by a native reader) |
| `feat_inapp_links` | always on (19 Dec 2026) | `src/links/open.ts`, `src/links/plan.ts` | Links open inside the app: media plays in our player, SikhNet Play and SikhLive.com pages as our Recordings screen (`src/pageaudio`), other pages in the viewer |

### Switches added to this list on 23 Dec 2026

These were in `CONFIG_FIELDS` but missing from the table above. The purpose is the switch's own label in the dashboard, and "Read by" names two files that check the switch (found by searching the code).

| Switch | Default | Read by | Purpose |
|---|---|---|---|
| `feat_kirtan_alarm` | on | `app/alarm.tsx`, `app/settings.tsx` | Gurbani alarm (a wake-up notification that starts a chosen kirtan; Settings) |
| `feat_resume_listening` | on | `src/listen/ContinueListening.tsx`, `src/listen/PlayerProvider.tsx` | Continue where I left off (the last track resumes at its saved position, on this phone only) |
| `feat_sehaj` | on | `app/sehaj-paath.tsx`, `app/sggs.tsx` | Sehaj Paath - Giani Mehnga Singh (in Guru Granth Sahib; plays the files in SEHAJ_AUDIO_DIR) |
| `feat_sehaj_speed_fix` | off | `backend/sehaj.js`, `backend/adminpreview.js` | Sehaj Paath corrected speed (plays the copies in SEHAJ_CORRECTED_DIR; their word timing is scaled, not verified) |
| `feat_karaoke_library` | off | `app/library/karaoke.tsx`, `src/library/karaokeLabel.ts` | Karaoke from the Library and any timed track (not verified label) |
| `feat_titles_i18n` | off | `app/library/artists.tsx`, `src/titles/logic.ts` | Track, album, folder, ragi and raag titles in the chosen language (Punjabi and Hindi titles not read by a native speaker yet) |
| `feat_karaoke_scripts` | off | `src/library/hooks.ts`, `src/library/KirtanLines.tsx` | Karaoke in three languages (Hindi and Roman words, English and Hindi meaning under each line) |
| `feat_meanings_punjabi` | off | `src/library/KirtanLines.tsx`, `src/library/kirtanPrefs.ts` | Punjabi meaning first, then Hindi and English, with a switch for each (needs Karaoke in three languages or Three scripts) |
| `feat_share_card` | off | `app/_layout.tsx`, `src/Reader.tsx` | Share as a picture (long-press a verse, then Share picture; and a button on Learn Gurmukhi progress; makes a card with the app name) |
| `feat_list_search` | off | `app/granths/keertan.tsx`, `app/kirtan-karaoke.tsx` | Search in long lists (Sehaj Paath by Ang, Amrit Keertan, Karaoke recordings, News headlines) |
| `feat_search_scopes` | off | `app/calendar.tsx`, `app/granths/banis.tsx` | Two search modes (everywhere, or only in this section) with a search box in every long list |
| `feat_affirm_everywhere` | off | `app/affirmations/background.tsx`, `app/_layout.tsx` | Background affirmations on every screen (faint lines from your own list, with a photosensitivity notice; never over Gurbani text, kirtan or text boxes) |
| `feat_bg_voice` | on | `app/affirmations/voice.tsx`, `app/_layout.tsx` | Background voice for affirmations (a calm voice at a low audible volume, only after the person presses Start; Run all day on Android; needs Background affirmations on every screen) |
| `feat_amritvela_local` | off | `src/amritvela/local.ts`, `src/amritvela/LocalRecordings.tsx` | Amritvela Trust local recordings (plays only files the owner approved one by one in Amritvela (local); needs Amritvela Trust on; folder AMRITVELA_LOCAL_DIR) |
| `feat_radio_volume` | off | `app/radio.tsx`, `src/listen/EmbedCard.tsx` | Radio volume (the app's Volume on every Radio station player: streams, and YouTube station players on the web) |
| `feat_radio_regions` | on | `app/radio.tsx`, `src/radio/hooks.ts` | Radio regions and favourites (stations grouped by region and kind, a star to keep favourites first, and a Recently played row) |
| `feat_admin_volume` | off | `backend/adminpreview.js`, `backend/admin.html` | Dashboard player volume (a volume slider and Mute in the player bar, including the Kirtan library) |
| `feat_kirtan_local` | on | `src/kirtanlibrary/logic.ts`, `backend/kirtanlocal.js` | Our own kirtan copies (the downloads sorted by ragi with npm run kirtan:sort, listed in kirtan-local.json; they play from this server, and the outside link of the same Shabad by the same ragi leaves the Kirtan library) |
| `feat_bani_folders` | off | `app/paath/bani.tsx`, `app/paath/index.tsx` | One folder per bani in Paath audio (every reciter version inside; needs Paath audio on) |
| `feat_my_nitnem` | off | `app/paath/mynitnem.tsx`, `src/favourites/nitnemStrings.ts` | My Nitnem recordings (the person keeps a list of Nitnem recordings, by bani and reciter; needs Paath audio on) |
| `feat_easy_mode` | off | `app/(tabs)/index.tsx`, `src/easy/EasyHome.tsx` | Easy Home (a short Home with a few big buttons for elders and first-time users; the full Home stays under Everything else) |
| `feat_display_settings` | off | `app/settings.tsx`, `src/display/context.ts` | Display settings (each person chooses text sizes, line spacing, the Home sections and their order, layout, reading width, theme and motion, under Settings, Display) |
| `feat_home_nitnem_now` | off | `src/nitnem/now.ts`, `src/home/NitnemNow.tsx` | Nitnem for this time of day on Home (morning, evening or night banis with a View all link; needs Nitnem on) |
| `feat_nitnem_ardas` | on | `app/(tabs)/nitnem.tsx`, `src/amritvela/routine.ts` | Ardas in the Nitnem list (opens the Ardas from BaniDB) |
| `feat_desktop_menu` | on | `app/(tabs)/_layout.tsx`, `app/_layout.tsx` | Wide screens (1024 px and wider, website or tablet held sideways): side menu instead of the bottom bar, wider reading column |
| `feat_seva_private_diary` | off | `src/points/diary.ts`, `backend/adminpreview.js` | Seva page: hide points and streak, show private diary wording |
| `feat_seek10` | off | `src/listen/SeekTen.tsx`, `backend/adminpreview.js` | Back 10 s and Forward 10 s buttons on the mini player and the reader audio bar |
| `feat_lockscreen_controls` | on | `src/listen/mediaSession.ts`, `src/listen/PlayerProvider.tsx` | Lock-screen and notification controls on the website (Play, Pause, Next, Previous, title and ragi) |
| `feat_repeat_all` | off | `src/listen/PlayerProvider.tsx`, `src/listen/queue.ts` | Repeat all (the player can loop the whole list; Next and Previous wrap round) |
| `feat_download_manager` | on | `app/library/saved.tsx`, `src/library/logic.ts` | Download manager (Saved shows sizes and storage used, Delete all, Retry, and Download only on Wi-Fi; phone app only) |
| `feat_calendar_nanakshahi` | off | `app/calendar.tsx`, `src/calendar/nanakshahi.ts` | Nanakshahi date and month list on the Calendar (2003 Nanakshahi date and months, and every event of the month shown; needs Calendar on) |
| `feat_calendar_layout` | off | `app/calendar.tsx`, `src/calendar/Layout.tsx` | Calendar layout (the next event in a navy card with its countdown, the month grid on a paper card, a date tile on each event row; same dates; needs Calendar on) |
| `feat_practice_score` | off | `src/library/KirtanSing.tsx`, `src/library/practiceScore.ts` | Practice score (word accuracy of a sing-along take, in Library karaoke) |
| `feat_harm_drawn` | off | `src/harmonium/tutor/frame.ts`, `src/harmonium/tutor/DrawnHarmonium.tsx`, `src/harmonium/screens.tsx` | Drawn harmonium on every playing screen, upright and sideways: wooden case, bellows that open while keys sound, a row of brass stops (drawing only), ivory and ebony keys, several fingers at once, the next key glowing with its finger number, buttons in the wooden ends to move the keys when not all fit; drawn in code, no picture files; needs `feat_harmonium` |
| `feat_harmonium_tutor_landscape` | off | `src/harmonium/coach.ts`, `src/harmonium/screens.tsx` | Harmonium tutor in landscape (a Tutor button on the sideways playing screens: says which key to press next and what a wrong key was) |
| `feat_harm_tutor_core` | off | `src/harmonium/tutor/engine.ts`, `src/harmonium/tutor/lessons.ts` | Harmonium typing-tutor engine and lesson plan: next key with hand and finger, right or wrong, timing, accuracy, notes a minute, weak notes practised again, 15 levels from the first note to two practice melodies written for this app. Logic and tests (`npm run test:harmonium-tutor-core`). The tutor screen uses it under its own switch, `feat_harm_tutor`, so this switch changes nothing; needs `feat_harmonium` |
| `feat_harm_tutor` | on (23 Dec 2026) | `src/harmonium/tutor/screens.tsx`, `src/harmonium/tutor/store.ts`, `app/harmonium/tutor.tsx`, `app/harmonium/tutor-play.tsx` | Harmonium tutor screen: the 15 levels, guided practice with the next key glowing (hand and finger), live accuracy and notes a minute, results with weak notes, a weak-notes practice round, progress on the phone only (`npm run test:harmonium-tutor`). Linked from Learn Harmonium > Practice. Uses the engine and lessons of `feat_harm_tutor_core` (that switch is not needed for it); shown on the drawn harmonium while `feat_harm_drawn` is on. Needs `feat_harmonium` |
| `feat_harm_teacher` | on (24 Dec 2026) | `src/harmonium/tutor/teacher.ts`, `src/harmonium/tutor/teacherStore.ts`, `src/harmonium/tutor/screens.tsx` | Harmonium teacher guide in the tutor: a greeting, the next lesson picked from the levels passed and the weak notes saved on the phone (what to practise, why and how, with one button to start it), weak notes practised first after a try that did not pass, a warm-up on the level before after several tries, and feedback after each round (what went well, what to work on, the next step). Fixed rules on the phone, no online service and no key (`npm run test:harmonium-teacher`). Needs `feat_harmonium` and `feat_harm_tutor` |
| `feat_simran_timer` | off | `src/simran/logic.ts`, `src/simran/Timer.tsx` | Timed Simran (choose minutes, start and pause, see the time against today's goal) |
| `feat_reader_find` | off | `src/reader/find.ts`, `src/reader/FindPanel.tsx` | Find in this text (search the open bani, Ang or Hukamnama and jump to the line) |
| `feat_reader_small_player` | off | `src/library/ReaderAudio.tsx`, `src/settings.ts` | Small player in the reader (the listener can fold the player under the text to one small bar; the choice is remembered) |
| `feat_three_scripts` | off | `src/library/rowsLogic.ts`, `src/Reader.tsx` | Three scripts in the reader and Nitnem (Gurmukhi, Roman, Devanagari, with BaniDB meanings) |
| `feat_a11y_pass` | off | `app/_layout.tsx`, `src/a11y.ts` | Accessibility pass (screen-reader labels, Punjabi language tag on Gurmukhi text, visible keyboard focus) |
| `feat_reduced_motion` | off | `app/_layout.tsx`, `src/a11y.ts` | Reduced motion (no page transitions, animated scrolling or pulsing when the device asks for it) |
| `feat_keep_awake` | off | `src/Reader.tsx`, `src/settings.ts` | Keep screen on while reading (the screen does not sleep while a bani, Ang or Hukamnama is open; each person can turn it off in Settings) |
| `feat_sikh_news` | off | `src/news/logic.ts`, `backend/adminpreview.js` | Sikh news only (needs News on: keeps only Sikh, Sikhi, Gurdwara and SGPC stories, in five categories, with no repeats) |

## Always on (19 Dec 2026)

The owner asked that every link play or open inside the app, with no off switch. `ALWAYS_ON` in `backend/server.js` and
`src/content.tsx` keeps `feat_inapp_links`, `feat_inpage_play`, `feat_inapp_external_player`, `feat_web_hide_pages`,
`feat_sikhnet_links` and `feat_stay_in_app` on, even where a saved `config.json` or an older copy of the settings says off. The dashboard
offers only "on" for them.
