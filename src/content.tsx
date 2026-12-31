// Loads admin-managed content from the backend, caches it, and falls back to bundled seed data.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, Platform } from 'react-native';
import { apiBase } from './apiBase';
import { CONTENT_REFRESH_MS, CONTENT_SLOW_LINE_MS, CONTENT_TIMEOUT_MS, dueForRefresh, fetchJsonWithin, newestOnly, retryDelay } from './offline/load';
import events from './data/seed/events.json';
import radio from './data/seed/radio.json';
import kirtan from './data/seed/kirtan.json';
import { mergeContent, needsStarter } from './contentMerge';
import { firstWaitMs, isHome, lazy } from './offline/lazy';
import { firstPage } from './offline/firstPage';
import { phoneLang } from './onboarding/logic';
import { phoneLanguages } from './onboarding/phoneLang';
import type { Word } from './page/waitRules';
import { setOwnWords } from './words/own';

// Set EXPO_PUBLIC_API_URL in .env (e.g. https://your-server.com). Empty = offline/bundled mode.
export const API_URL = apiBase(process.env.EXPO_PUBLIC_API_URL, typeof window !== 'undefined' ? window.location?.origin : undefined);

export type Config = Record<string, string>;
export type Content = {
  version: number;
  config: Config;
  gurus: any[]; sakhis: any[]; names: any[]; events: any[]; radio: any[]; kirtan: any[]; announcements: any[];
  learn_words: any[]; learn_sentences: any[]; learn_passages: any[]; // Learn Gurmukhi / Punjabi, cleaned in src/learn/logic.ts
  harmonium_lessons: any[]; harmonium_exercises: any[]; harmonium_melodies: any[]; // Learn Harmonium, cleaned in src/harmonium/logic.ts
  vyakhya: any[]; sources: any[]; // Vyakhya links and their sources, cleaned in src/vyakhya/logic.ts
  affirm_lines: any[]; // Positive affirmations: the owner's own lines from the dashboard, cleaned in src/affirmations/everywhere.ts
  pangti_lines: any[]; // Which lines may stand alone on a card, from the dashboard, cleaned in src/dailyquote/alone.ts
  city_gurdwaras: any[]; // The owner's own checked Gurdwaras by city, from the dashboard, cleaned in src/gurdwaras/checked.ts
  bani_audio: any[]; // Paath audio: approved links to official players, cleaned in src/paath/logic.ts
  // Sections waiting for review (owner request v4, part 2; backend/review.js), cleaned in src/review/logic.ts. They come
  // only from the server, which sends them once their switch shows them: the app carries none of them itself.
  historic_gurdwaras: any[]; personalities: any[]; sikh_terms: any[]; about_sikhism: any[];
  guru_facts: any[]; pictures: any[]; questions: any[]; journeys: any[]; topics: any[]; // the same, cleaned in src/discover/logic.ts
  words?: unknown; // the owner's own words (dashboard, App words), only the changed ones; read in by src/words/own.ts
};

// Switched on for good (matches ALWAYS_ON in backend/server.js): on() reads these as on whatever a copy of the settings says.
export const ALWAYS_ON = ['feat_inapp_links', 'feat_inpage_play', 'feat_inapp_external_player', 'feat_web_hide_pages', 'feat_sikhnet_links', 'feat_stay_in_app'];

// MVP: only these features are on by default (matches backend/server.js).
const DEFAULT_CONFIG: Config = {
  appName: 'Sangat Saathi', tagline: 'Your companion on the path', accent: '#E3C06E', maintenance: '',
  how_video_en: '', how_video_hi: '', how_video_pa: '', // the film "See how the app works", a link for each language: Home shows it once all three are here (src/howto/video.ts)
  feat_hukamnama: 'on', feat_nitnem: 'on', feat_simran: 'on', feat_sakhis: 'on',
  feat_sggs: 'on', feat_sehaj: 'on', feat_sehaj_speed_fix: 'off', feat_gurus: 'on', feat_gurdwaras: 'on', feat_names: 'on',
  // Shipped and on by default: the Kirtan library (Listen > Kirtan and More), Katha and Videos (docs/MEDIA-FOLDERS.md), and
  // the one Sikh History folder (Home and More; docs/SIKH-HISTORY.md).
  feat_kirtan_library: 'on', feat_kirtan_local: 'on', feat_katha: 'on', feat_videos: 'on', feat_history: 'on',
  feat_listen: 'on', feat_calendar: 'off', feat_gurmukhi: 'on', feat_library: 'on', feat_games: 'off', feat_harmonium: 'off', feat_familytree: 'off', feat_pothi: 'off', feat_affirmations: 'on', feat_accounts: 'off', feat_social_login: 'off', feat_points: 'off', feat_voice: 'off', feat_amritvela: 'on', feat_radio: 'on', feat_radio_volume: 'off', feat_admin_volume: 'off', feat_vyakhya: 'off', feat_feedback: 'off', feat_kirat: 'on', feat_professionals: 'on', feat_sources: 'on', feat_search: 'off', feat_paath_audio: 'on', feat_bani_folders: 'off', feat_my_nitnem: 'off', feat_keyboard: 'off', feat_keypads: 'off', feat_three_scripts: 'on', feat_gutkas_pothi: 'on', feat_sikhnet_links: 'on', feat_amritvela_local: 'off', feat_fav_folders: 'off', feat_nitnem_folder: 'off', feat_clean_names: 'on', feat_gurmukhi_sound: 'on', feat_bani_audio_fix: 'on', feat_granths_regroup: 'on', // Gurmukhi, Roman and Devanagari lines with meanings, switchable in the reader and Nitnem
  feat_easy_mode: 'off', // changes nothing since 24 Dec 2026: Easy mode is each person's own choice, in Settings and the tour (src/easy)
  feat_display_settings: 'off', // Settings > Display: app and translation text size, line spacing, Home sections, layout, reading width, theme, motion (src/display)
  feat_home_nitnem_now: 'off', // Nitnem for this time of day on Home (morning, evening or night banis; needs Nitnem on)
  feat_home_today: 'on', // Today block on Home: date, Nanakshahi month, the next checked Calendar day, first line of today's Hukamnama, the morning banis; on since 21 Dec 2026
  feat_amritvela_routine: 'on', // Amritvela routine: the person's own morning Nitnem in order (and simran minutes), walked one bani after another, resumed where stopped today; opened by the Gurbani alarm, on Home in the morning and on the Amritvela screen; on since 21 Dec 2026
  // gapsA, off by default (src/home/liveKirtan.ts, src/review/panjTakht.ts).
  feat_home_live_kirtan: 'off', // Live kirtan on Home: a row each for Radio and Amritvela Trust, each only while its screen is on
  feat_home_dasam: 'off', // Dasam Granth tile in Home's Explore, opening the Dasam Bani source screen; needs Granths and Banis
  feat_panj_takht: 'off', // Panj Takht chip on Historical Gurdwaras: the five Takht entries already written, nothing new
  feat_nitnem_ardas: 'on', // Ardas in the Nitnem list (opens the Ardas from BaniDB, as Gutkas does); on since 21 Dec 2026
  feat_desktop_menu: 'on', // Wide screens (1024 px and wider, website or tablet held sideways): side menu instead of the bottom bar, wider columns
  feat_desktop_layout: 'off', // Desktop layout on the website: from 900 px the side menu, no bottom bar, text lines of about 720 px at most; below 900 px unchanged (src/layout.ts desktopLayout, docs/DESKTOP-LAYOUT.md)
  feat_meditative: 'on', // Meditative Gurbani: calm simran and shabads in folders (docs/OFFICIAL-LINKS.md)
  feat_rakhya: 'on', // Sankat Mochan Shabad, with Rakhiya de Shabad (docs/RAKHYA.md)
  feat_names_hukam_letter: 'on', // On since 2026-12-21 (14 Dec review). Baby names: a button that picks the first letter of today's Hukamnama (Naam Karan)
  feat_names_layout: 'off', // Baby names new layout: filters in one card, removable filter chips, a card per letter, a clearer name sheet (docs/BABY-NAMES.md)
  feat_seva_private_diary: 'off', // Seva page: hide points and streak, show private diary wording
  feat_reminders_fix: 'on', // Calendar reminders that work: set, list, edit, delete, repeat yearly, on the day or 1 day before, phone and web, Nitnem daily reminder
  feat_seek10: 'off', // Back 10 s / Forward 10 s on the mini player and the reader's audio bar (the full player has them already)
  feat_lockscreen_controls: 'on', // web: Play, Pause, Next, Previous, title and ragi on the lock screen / notification (browser Media Session); on since 20 Dec
  feat_repeat_all: 'off',
  feat_kirtan_alarm: 'on', // Gurbani alarm: a weekly wake-up notification that opens the player and starts a chosen kirtan
  feat_calendar_nanakshahi: 'off', // Nanakshahi date and month list on the Calendar (2003 Nanakshahi date and months, and every event of the month shown; needs Calendar on)
  feat_calendar_layout: 'off', // Calendar layout: next-event hero, month grid on a card, date tiles on event rows (same dates; needs Calendar on)
  feat_practice_score: 'off',
  feat_sing_guide: 'on', // Tune guide in kirtan karaoke: the ragi's own notes for the lit line, your note while you sing (needs the PC tune files)
  feat_sing_turns: 'on', // Sing after the ragi in kirtan karaoke: the ragi sings a line, the app pauses, you sing it back
  feat_sing_slow: 'on', // Practice speed in kirtan karaoke: 75% or 90% with the pitch kept (takes are recorded at normal speed)
  feat_sing_backing: 'on', // Music only in Sing Kirtan: the backing track without the ragi's voice (needs the PC's singbacking files)
  feat_local_library: 'on', // The owner's private local library (Settings > Owner): his own recordings by ragi, played after he signs in with the dashboard password
  feat_sing_log: 'on', // Practice log in kirtan karaoke: your tune-guide and turns sessions, kept on this phone only
  feat_resume_listening: 'on', // Continue card on Home and Listen resumes the last track at its saved position (kept on this phone only)
  feat_harmonium_tutor_landscape: 'off',
  feat_harm_tutor_core: 'off', // Learn Harmonium: typing-tutor engine and lesson plan (src/harmonium/tutor); the tutor screen uses it under feat_harm_tutor, so this switch changes nothing
  feat_harm_tutor: 'on', // Learn Harmonium: the tutor screen (levels, next key glows, accuracy and speed, results, progress); needs Learn Harmonium
  feat_harm_teacher: 'on', // Learn Harmonium: the teacher guide in the tutor (greeting, next lesson and why, feedback after each round; fixed rules, offline); needs the tutor
  feat_harm_drawn: 'off', // Learn Harmonium: the playing screens show a drawn harmonium (wood, bellows, stops) around the keys (src/harmonium/tutor)
  feat_harm_course: 'on', // Learn Harmonium: a 30-day course, one short lesson a day, each opens after the one before (src/harmcourse); needs Learn Harmonium
  feat_harm_game: 'on', // Learn Harmonium: the falling notes timing game (alankars and shabad lines, six speeds, score and best record on the phone); needs Learn Harmonium
  feat_harm_reed_sound: 'off', // Learn Harmonium: the richer synthesised reed sound (three reeds, bellows attack and release, seamless loop; scripts/make-harmonium-sounds.js); needs Learn Harmonium
  feat_harm_home: 'off', // Learn Harmonium home: progress, tutor tip, entries to the other Learn Harmonium parts, daily reminder, Punjabi and Hindi
  feat_gurdwara_details: 'on', // Gurdwara finder: a details panel per place with directions (in-app OpenStreetMap), and phone / website when OpenStreetMap has them
  feat_gurdwara_google_map: 'on', gurdwara_map_first: 'google', // Gurdwara map screen: Google's own map, area search and directions beside OpenStreetMap, and which opens first (src/gurdwaras/maps.ts)
  feat_gurdwara_follow: 'on', // Gurdwara finder: Follow and Mark visited on each place, and My Gurdwaras (kept on this phone only)
  feat_share_card: 'off',
  // Always on since 19 Dec 2026 (owner request: every link plays or opens inside the app). ALWAYS_ON below keeps them on
  // even when a saved or older server copy of the settings says off.
  feat_stay_in_app: 'on', // nothing opens outside the app: no button anywhere opens another site or app
  feat_inapp_links: 'on', // links open inside the app: media plays in our player, SikhNet Play and SikhLive.com pages as our Recordings screen (src/pageaudio), other pages in the viewer
  feat_web_hide_pages: 'on', // website only: link rows it can neither play nor show are left out and counted (src/inpage webDeadEnd); the phone app lists them all
  feat_inpage_play: 'on', // Play on each row with an official embedded player, loaded on the same page after the press (src/inpage)
  feat_inapp_external_player: 'on', // SoundCloud links play inside our own player screen (src/inapp/logic.ts)
  feat_path_side_pane: 'on', // Sections side pane in every bani reader: jump to any ashtpadi / pauri / shabad, search by first letters, resume
  feat_reader_find: 'off', // Find in this text (search the open bani, Ang or Hukamnama and jump to the line)
  feat_voice_paath: 'off', // Voice Paath: read aloud, each word of the line lights as it is matched (needs a phone speech recogniser; see src/voicepaath/recognizer.ts)
  feat_reader_small_player: 'off', // the reader's player can be folded to one small bar
  feat_list_search: 'off', // search inside Sehaj Paath, Amrit Keertan, Karaoke and News
  feat_barakhadi: 'on',
  feat_learn_roomy: 'off', // Roomy Learn layout: more space, taller rows, Today on one card, settings folded (Learn Gurmukhi screens)
  feat_learn_gurmukhi_v2: 'on', // Learn Gurmukhi / Punjabi as one path: the step-by-step course leads, passing a unit opens its game level, help to add a Punjabi voice
  feat_speak: 'on', // Learn Gurmukhi / Punjabi: Speak Punjabi, short talking lessons on the phone (src/learn/speak.ts, docs/SPEAK-PUNJABI.md)
  feat_harmonium_shabads: 'on', // Learn Harmonium: shabads with notes worked out from Library recordings, marked until a teacher checks them
  feat_gurmukhi_record: 'on', // Learn Gurmukhi: a recorder the owner chose records each letter, sign and word in the app
  feat_harm_drone: 'on', // Learn Harmonium: Drone and practice (tanpura-style drone, sargam pattern trainer, check my note); needs Learn Harmonium
  feat_harmonium_course_v2: 'on', // Learn Harmonium: chapters H11 to H13 (taal, your own Sa and singing, daily riyaz), held notes checked, honest labels
  feat_harm_guided: 'on', // Learn Harmonium: Demo then your turn, Learn (the light waits), Play along at 0.25x to 1x, sargam with Western names, fit all keys, finger numbers on the alankar drills
  feat_search_scopes: 'off', // search everywhere or only in this section, a box in every long list (src/search/scopes.ts)
  feat_search_firstletter: 'off', // Guru Granth Sahib: find a shabad by the first letter of each word, a word or an Ang number, with a row of letters (src/search/firstletter.ts)
  feat_download_manager: 'on', // Downloads screen in Saved (sizes, storage used, delete all, retry) and Download only on Wi-Fi; phone app only
  feat_a11y_pass: 'off',
  feat_simran_timer: 'off', // Timed Simran (choose minutes, start and pause, see the time against today's goal)
  feat_design_polish: 'on', // Home hero and quick tiles, skeleton loading, paper reading page, refined tab bar (job 121)
  feat_credits_page: 'on', // the Credits page and its rows in More and Settings (job 122)
  feat_gurus_layout: 'off', // Gurus list and Guru pages in raised cards (src/gurus/GuruCards.tsx); words from the Guru rows only, no pictures
  feat_reduced_motion: 'off',
  feat_keep_awake: 'off', // Keep screen on while reading (the screen does not sleep while a bani, Ang or Hukamnama is open; each person can turn it off in Settings)
  feat_titles_i18n: 'off', // track, album, folder, ragi and raag titles in Punjabi or Hindi (src/titles); needs a native reader
  feat_chrome_i18n: 'on', // Punjabi and Hindi words on the tab bar, Home, More, Simran and Listen (src/chrome/strings.ts); needs a native reader
  feat_header_i18n: 'off', // screen names in the top bar in Punjabi or Hindi (src/chrome/headerTitles.ts); needs feat_chrome_i18n and a native reader
  feat_daily_hukamnama: 'off', // Today's Hukamnama with SGPC's audio link (needs the server: the record per date is made there)
  feat_radio_regions: 'on',
  feat_karaoke_scripts: 'on', // karaoke in three languages: Hindi words, Roman words, English and Hindi meaning under each Gurmukhi line, from BaniDB
  feat_daily_quote: 'on', // Pangti of the day as a card or wallpaper (from Today's Hukamnama on our server, else straight from BaniDB)
  feat_quote_meaning_toggle: 'on', // Pangti of the day: letters and meanings chosen on the page (src/reading); what the line has no meaning in is said
  feat_saved_quotes: 'off', // Pangti of the day: a Save button on the card and a Saved quotes list on the Saved screen (kept on this phone)
  feat_design_saved: 'off', // Saved screen layout: a summary card, filter pills by kind, a heading with icon and count over each section
  feat_meaning_by_section: 'off', // Settings: a meaning language for the Pangti of the day and one for Nitnem, apart from the shared reading choice
  feat_meanings_punjabi: 'off', // Punjabi meaning first, then Hindi and English, with a switch for each (karaoke rows and reader)
  feat_karaoke_library: 'off', // word by word karaoke opens from the Library and any timed track; tracks without verified timing say so
  feat_admin_search: 'off', feat_admin_parity: 'off', // the dashboard's Admin search; the app itself has no use for it
  feat_admin_tree_more: 'off', // the owner's renames, hides and order for Dasam Bani, Vaaran, Rehitnamas, Sakhis, Gurus and Learn (src/structure/more.ts)
  feat_audio_clean: 'off', // the dashboard's Audio clean review page (A and B); the app itself has no use for it
  feat_web_offline: 'off', // the website keeps its app shell for offline, an offline banner, and a 5 s limit with a clear message (src/offline)
  feat_news: 'off', feat_news_alerts: 'on', feat_hukamnama_alert: 'on', feat_sikh_news: 'off', // News headlines, alerts for new stories and for the day's Hukamnama (docs/NEWS.md), and Sikh-only filtering with five categories
  feat_ask_pages: 'on', // Ask Sangat Saathi, free: answers with the words of the app's own approved pages, found on the phone (src/ask/find.ts)
  feat_ask_ai: 'off', // Ask Sangat Saathi; the server also reports it off while it has no ASK_AI_KEY
  feat_preview_stamp: 'off', // preview server only: the build line at the foot of the screen (src/PreviewStamp.tsx)
  feat_hide_dev_notes: 'off', // release: developer notes hidden from everyone, even with ?debug=1; codes and file names read as plain words (src/devnotes, docs/DEV-NOTES.md)
  feat_speeches: 'off', feat_dhadi: 'off', // Speeches, Dhadi Vaar and SikhSong: their own folders
  // Waiting for review (backend/review.js): the server sends 'review' only from the preview build, 'on' once approved.
  feat_sakhis_more: 'off', feat_historic_gurdwaras: 'off', feat_personalities: 'off', feat_sikh_terms: 'off',
  feat_guru_facts: 'off', feat_pictures: 'off', feat_questions: 'off', feat_journeys: 'off', feat_topics: 'off',
  feat_onboarding: 'off', onboarding_welcome: 'once', // welcome tour and Welcome screen (src/onboarding); onboarding_welcome 'signedout' shows Welcome on every start while signed out
  feat_bg_voice: 'on', // a calm voice reads the active lines quietly in the background; Run all day on Android (src/affirmations/BackgroundVoice.tsx)
  feat_affirm_everywhere: 'off', // faint background affirmations on every screen, from the owner's own list (src/affirmations/BackgroundLayer.tsx)
  feat_sync_saved_simran: 'on', // Save my progress online also keeps Saved items and Simran counts (docs/ACCOUNTS.md); needs feat_accounts
  feat_affirm_edit: 'on', // change the ready affirmation lists and your own: edit, reorder, switch lines off, duplicate, reset; synced with an account (docs/AFFIRMATIONS.md)
  feat_affirm_layout: 'off', // Affirmations layout: each group on a paper card, the player's controls grouped and labelled, the words on a quiet panel (src/affirmations/layout.tsx)
  feat_affirm_small_window: 'on', // Affirmations on a computer: one Start on the website, in a small always-on-top window (Chrome, Edge) or in the page (src/affirmations/ComputerCard.tsx)
  feat_affirm_windows: 'on', // Affirmations program for Windows: its download on Positive affirmations (backend/affirmwindows.js)
  feat_about_sikhism: 'off', feat_sangrand: 'off', feat_gatka_turban: 'off',
  feat_silent_sound: 'on', // Normal sound or Silent for every recording of the player (docs/SILENT-SOUND.md)
  feat_howto: 'on', // "How this works" on every page: slides that move by themselves and show what each button does (src/howto)
  feat_more_used: 'on', // "You open most" at the top of More: the tiles this person opens most, counted on the device only (src/more/used.ts)
  feat_status_cards: 'on', // Status cards: one to four Gurbani lines with their Ang as a picture, today's Hukamnama's closing lines first (today, Gurpurab, Shaheedi, Shukrana, Sukh, Dukh Bhanjan), with the person's name and photo, shared or saved (src/statuscards)
};
// The lists /api/content sends. They start empty here: the starter copies are a file of their own (src/data/starter.ts), loaded
// only when there is neither an answer nor a saved copy (H1). The baby names, which it does not send, are the same
// (src/names/hooks.ts). The calendar's days, the stations and the kirtan rows stay: Home and the player use them at once.
const SENT = ['gurus', 'sakhis', 'announcements', 'learn_words', 'learn_sentences', 'learn_passages',
  'harmonium_lessons', 'harmonium_exercises', 'harmonium_melodies', 'vyakhya', 'sources', 'bani_audio'] as const;
const BUNDLED: Content = {
  version: 0, config: DEFAULT_CONFIG, events, radio, kirtan, names: [],
  historic_gurdwaras: [], personalities: [], sikh_terms: [], about_sikhism: [], guru_facts: [], pictures: [], questions: [], journeys: [], topics: [], affirm_lines: [], pangti_lines: [], city_gurdwaras: [],
  gurus: [], sakhis: [], announcements: [], learn_words: [], learn_sentences: [], learn_passages: [],
  harmonium_lessons: [], harmonium_exercises: [], harmonium_melodies: [], vyakhya: [], sources: [], bani_audio: [],
};
const starter = lazy<Partial<Content>>(() => import('./data/starter'));
// What the app itself carries, with the starter lists read in. If they cannot be had (the website, offline): without them.
const withStarter = (): Promise<Content> => starter.get().then((s) => ({ ...BUNDLED, ...s }), () => BUNDLED);
// An answer or a saved copy, over the starter lists only where it lacks one (an older server).
const read = async (raw: unknown): Promise<Content> => mergeContent(needsStarter(raw, SENT) ? await withStarter() : BUNDLED, raw);
const CACHE_KEY = 'sangat-saathi:content:v1';
const START_ALONE_MS = 400;
// What is switched on as the app itself carries it, whatever the server has said since (src/page/FirstWait.tsx).
export const starterOn = (f: string): boolean => ALWAYS_ON.includes(`feat_${f}`) || (DEFAULT_CONFIG['feat_' + f] ?? 'on') !== 'off';

// The short first answer (/api/content/start: the settings, the owner's words, the notes on Home; about 3 KB), so that a first
// opening draws with the right rows without waiting for the lists. The website's page asks for it itself, before this script
// has come (public/index.html). null: no such answer; the whole one, or the wait, decides as before.
async function askStart(): Promise<Record<string, unknown> | null> {
  const page = typeof window === 'undefined' ? undefined : (window as unknown as { __ssStart?: Promise<unknown>; location?: Location });
  const early = page?.location?.origin === API_URL ? page.__ssStart : undefined;
  const good = (v: unknown) => (v && typeof v === 'object' && typeof (v as { config?: unknown }).config === 'object' && (v as { config?: unknown }).config ? (v as Record<string, unknown>) : null);
  return good(await early?.catch(() => null)) ?? good(await fetchJsonWithin(`${API_URL}/api/content/start`, { timeoutMs: CONTENT_TIMEOUT_MS }).catch(() => null));
}

// `word`: whether what is switched on is known yet; `lists`: whether the starter lists are read in (src/page/waitRules.ts).
type Ctx = { content: Content; refresh: () => Promise<void>; online: boolean; on: (feature: string) => boolean; word: Word; lists: Word };
const C = createContext<Ctx>({ content: BUNDLED, refresh: async () => {}, online: false, on: () => true, word: 'in', lists: 'in' });

export function ContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<Content>(BUNDLED);
  const [online, setOnline] = useState(false);
  // Nothing is drawn until the saved copy is read or, without one, the first answer or 1 to 2 seconds of waiting for it
  // (firstWaitMs). The bundled defaults have many features off, so a page that needs a switch still waits for the answer
  // inside the app (`word`, src/page/FirstWait.tsx): it never says 'not switched on' and then changes its mind. The ask has
  // one 8 s limit for the answer and its body together (fetchJsonWithin).
  const [known, setKnown] = useState(false);
  const [word, setWord] = useState<Word>(API_URL ? 'asking' : 'in');
  const [lists, setLists] = useState<Word>('asking');
  const answered = useRef(false); // the server has answered since the app was opened
  const begun = useRef<Record<string, unknown> | null>(null); // the short first answer, while the whole one is on its way
  const failed = useRef(0);
  const retry = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const asks = useRef(newestOnly()).current;
  const lastAsk = useRef(0);

  // Job 81: a failed ask is tried again soon (a restarting backend: src/offline/load.ts retryDelay), not only at the
  // next five-minute reload. A failure keeps whatever is shown (the saved copy or the bundled content).
  const refresh = useCallback(async () => {
    if (!API_URL) return;
    const me = asks.ask();
    lastAsk.current = Date.now();
    try {
      const data = await fetchJsonWithin(`${API_URL}/api/content`, { timeoutMs: CONTENT_TIMEOUT_MS, longer: () => (begun.current ? CONTENT_SLOW_LINE_MS : 0) });
      if (!asks.isLatest(me)) return; // a newer ask was made meanwhile: its answer (or the next one) wins
      const next = await read(data);
      if (!asks.isLatest(me)) return;
      answered.current = true;
      setContent(next);
      setWord('in');
      setLists('in');
      setOnline(true);
      failed.current = 0;
      clearTimeout(retry.current);
      AsyncStorage.setItem(CACHE_KEY, JSON.stringify(data)).catch(() => {});
    } catch {
      if (!asks.isLatest(me)) return;
      setWord((w) => (w === 'in' ? w : 'none'));
      setOnline(false);
      clearTimeout(retry.current);
      const wait = retryDelay(failed.current);
      if (wait != null) { failed.current++; retry.current = setTimeout(refresh, wait); }
    }
  }, [asks]);

  useEffect(() => {
    let live = true;
    (async () => {
      const saved = await AsyncStorage.getItem(CACHE_KEY).then((s) => (s ? read(JSON.parse(s)) : null)).catch(() => null);
      if (!live) return;
      if (saved) { setContent(saved); setWord('in'); setLists('in'); setKnown(true); }
      if (saved) { refresh(); return; }
      // A first opening: the server's answer, or after the wait the starter content, which the answer then replaces.
      const path = typeof window !== 'undefined' ? window.location?.pathname : null;
      let timer: ReturnType<typeof setTimeout> | undefined;
      // The settings alone are enough to draw with; the lists follow. Late, they are still taken in, unless the whole answer was sooner.
      // Once they are here the lists wait for the first page, so its words and letters have the line to themselves. No settings
      // within START_ALONE_MS: the whole answer is asked for as well, and whichever is first is drawn with.
      let begin: (() => void) | undefined;
      const start = new Promise<void>((r) => { begin = r; });
      const settings = API_URL ? askStart().then((s) => { if (!live || !s || answered.current) return false; begun.current = s; setContent((c) => mergeContent(c, s)); begin?.(); return true; }) : Promise.resolve(false);
      const ask = Promise.race([settings, new Promise<boolean>((r) => setTimeout(() => r(false), START_ALONE_MS))]).then((short) => (short ? firstPage(CONTENT_TIMEOUT_MS) : undefined)).then(refresh);
      if (API_URL) await Promise.race([ask, start, new Promise((r) => { timer = setTimeout(r, firstWaitMs(path, CONTENT_TIMEOUT_MS, phoneLang(phoneLanguages()) !== 'en')); })]);
      clearTimeout(timer);
      if (!answered.current) {
        // On a phone the starter lists are there at once; Home on the website (and every page of a build with no
        // server) draws after half a second even if they are still coming. A page that needs them waits for them itself (src/page/FirstWait.tsx), so no other page is kept.
        // With the settings here the website waits for the server's own lists, on their way already, and reads the starter ones only when those do not come.
        const lists = begun.current && Platform.OS === 'web' ? ask.then(() => (answered.current ? BUNDLED : withStarter())) : withStarter();
        const own = lists.then((c) => { if (live && !answered.current) { setContent(begun.current ? mergeContent(c, begun.current) : c); setLists((l) => (l === 'in' || starter.now() ? 'in' : 'none')); } });
        if (!begun.current && (isHome(path) || !API_URL)) await Promise.race([own, new Promise((r) => { timer = setTimeout(r, 500); })]);
        clearTimeout(timer);
      }
      if (live) setKnown(true);
    })();
    const id = setInterval(refresh, CONTENT_REFRESH_MS);
    // Phones pause timers in the background: back in the front after five minutes or more, ask at once.
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active' && dueForRefresh(lastAsk.current, Date.now())) { failed.current = 0; refresh(); }
    });
    return () => { live = false; clearInterval(id); clearTimeout(retry.current); sub.remove(); };
  }, [refresh]);

  const on = useCallback((f: string) => ALWAYS_ON.includes(`feat_${f}`) || (content.config['feat_' + f] ?? 'on') !== 'off', [content]);
  // Before any screen is drawn with this content, so the saved copy shows the owner's words too, with no internet.
  useMemo(() => setOwnWords(content.words), [content]);
  const value = useMemo(() => ({ content, refresh, online, on, word, lists }), [content, refresh, online, on, word, lists]);
  return <C.Provider value={value}>{known ? children : null}</C.Provider>;
}
export const useContent = () => useContext(C);
