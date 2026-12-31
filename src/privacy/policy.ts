// The words of the Privacy policy page (app/privacy.tsx). Pure, so the tests read it in plain node.
//
// DRAFT FOR THE OWNER'S APPROVAL. This is the draft of docs/release/PRIVACY-POLICY.md, with every statement checked
// again in the code on 24 December 2026; the file each one was checked in is named in a "Checked in" comment beside it. It is plain
// words, not legal advice, and nobody has approved it yet. When a feature starts to handle information in another way,
// change this file and the .md together.
//
// The Punjabi and Hindi are in ./translations.ts, keyed by the English sentence as it stands here: DRAFTS of 24 December
// 2026 that no native speaker has read. The page says so and offers the English, which is the text that counts. Change a
// sentence here and its Punjabi and Hindi must be written again (policy.test.mjs fails until they are).
//
// WHAT THE OWNER STILL HAS TO FILL IN is all in OWNER_DETAILS, here and nowhere else. A detail that is still empty is
// never shown and never guessed: the sentence that needs it is left out, and a visitor never sees a bracket or a blank.
import type { Lang } from '../onboarding/logic.ts';
import { policyLine } from './translations.ts';

export type OwnerDetails = {
  publishedOn: string; // the day the owner publishes the policy, in words: '2 January 2027' (the "Last updated" line)
  owner: string; // who publishes the app: the owner's or the organisation's name, as in Play Console and App Store Connect
  email: string; // the address people write to about their information (both stores ask for one)
  postal: string; // a postal address, only where the law or a store asks for one
  website: string; // the address of the website version, https://...
  answerDays: string; // within how many days a request is answered: '30'
  serverLogs: string; // one full sentence, only if the hosting company keeps access logs: what, and for how long
};
export const OWNER_DETAILS: OwnerDetails = { publishedOn: '', owner: '', email: '', postal: '', website: '', answerDays: '', serverLogs: '' };

export type PolicySection = { id: string; title: string; paras: string[]; points?: string[]; after?: string[] };

// `on(flag)` is useContent().on. `server` says whether this build has our server (API_URL): without it nothing below
// that needs it is ever sent. A section about a feature that is switched off is left out, so the page never describes
// something the person cannot find.
export function policy(on: (flag: string) => boolean, server: boolean, d: OwnerDetails = OWNER_DETAILS, lang: Lang = 'en'): PolicySection[] {
  const has = (v: string) => typeof v === 'string' && v.trim().length > 0;
  const t = (en: string, values?: Record<string, string>) => policyLine(lang, en, values); // the sentence in the page's language
  const online = (flag: string) => server && on(flag); // features that need our server
  const accounts = online('accounts');
  const kirat = online('kirat');
  const pros = online('professionals');
  const pick = (...lines: (string | false)[]) => lines.filter((l): l is string => !!l);
  const out: PolicySection[] = [];
  const said = (lines?: string[]) => (lines?.length ? lines.map((x) => t(x)) : undefined);
  // Every line goes through t() here; one put together from several sentences went through it sentence by sentence.
  const add = (show: boolean, s: PolicySection) => { if (show) out.push({ ...s, title: t(s.title), paras: said(s.paras) ?? [], points: said(s.points), after: said(s.after) }); };

  // Checked in: app.json (nothing tracks), package.json (no advertising, analytics or crash package), app/kirat/post.tsx.
  add(true, {
    id: 'short', title: 'In short', paras: [],
    points: pick(
      accounts ? 'You do not need an account. An account is only for saving your progress online.' : 'You do not need an account.',
      [
        kirat && pros ? 'We ask for contact details only if you choose to post on Kirat or list yourself in Professionals, because people use them to reach you.'
          : kirat ? 'We ask for contact details only if you choose to post on Kirat, because people use them to reach you.'
            : pros ? 'We ask for contact details only if you choose to list yourself in Professionals, because people use them to reach you.'
              : 'The app does not ask for your name, email address or phone number.',
        online('feedback') && 'Send feedback has a box for your name or contact, which you can leave empty.', // app/feedback.tsx
      ].filter((x): x is string => !!x).map((x) => t(x)).join(' '),
      'What you save in the app stays on your device, unless you choose one of the features described below that send it.',
      'The app has no advertising, no analytics and no crash reporting, and it does not follow you across other apps or websites. We do not sell personal information.',
    ),
  });

  // Checked in: the AsyncStorage keys of src/store.tsx and of each feature; src/gurdwaras/hooks.ts (SAVED_KEY holds
  // places, never the search origin) and mineHooks.ts; src/search/hooks.ts (HISTORY_KEY); src/kirat/mine.ts; src/professionals/mine.ts. The backup
  // sentence: app.json does not switch Android's own app backup off (android.allowBackup is not set).
  add(true, {
    id: 'device', title: 'What stays on your device', paras: ['The app keeps these in its own storage on your phone or in your browser:'],
    points: pick(
      'settings, such as text size, language, translations and dark mode',
      'favourites, saved Hukamnamas, recent searches, and where you stopped reading or listening',
      on('more_used') && 'how often you open each part of the app, so that what you open most stands first in More', // src/more/usedStore.ts
      'Simran counts and goals, reminders and alarm times',
      (on('gurmukhi') || on('harmonium')) && 'your progress and practice in Learn',
      'recordings you download to listen offline, and recordings of your own voice',
      on('gurdwaras') && 'the last Gurdwaras found, and the Gurdwaras you follow or have visited (the places, never where you were)',
      on('familytree') && 'your family tree and its photos',
      kirat && 'the list of Kirat posts you sent from this device, with the key that lets you change or delete them',
      pros && 'the entry you sent to Professionals from this device, with the key that lets you change or remove it',
    ),
    after: pick(
      'They are removed when you uninstall the app or clear its storage. If your phone makes its own backup, for example to Google or iCloud, that backup may hold a copy, under your phone’s settings.',
      on('familytree') && 'A family tree backup file is made, and shared, only when you ask for it.', // src/familytree/files.ts
    ),
  });

  // Checked in: src/api/banidb.ts and src/search (the words searched are in the address), src/content.tsx,
  // src/kirtanlibrary/logic.ts and src/kirat/logic.ts (q=), backend/server.js (no request logging), backend/clientip.js and
  // the limiter() of accounts, feedback, kirat, points, listenfail, tvsync, news and gurmukhisound (in memory only),
  // src/links/embed.ts, src/inapp/logic.ts, src/gurdwaras/logic.ts (openstreetmap.org), plugins/withRadioNetwork.js.
  add(true, {
    id: 'sources', title: 'Where the app gets its content',
    paras: ['To show and play content, the app asks these services for it. Like any request on the internet, each one receives your device’s IP address so that it can answer.'],
    points: pick(
      'BaniDB, for Gurbani text and translations. When you search Gurbani, the words you type are sent to BaniDB.',
      server && ['Our own server, for lists, settings and other content. When you search a list that is kept there, the words you type are sent to it. It does not keep a record of requests. To stop misuse it counts how often an IP address asks, in memory only.', d.serverLogs.trim()].filter(Boolean).map((x) => t(x)).join(' '),
      'The place that holds what you play. Audio and video come from the broadcaster, SikhLive.com, SGPC, SikhNet or our own server, or from the official YouTube, SoundCloud, Spotify or Apple Music players shown inside the app. Some pages also open inside the app. These services may use cookies under their own privacy policies.',
      on('gurdwaras') && 'OpenStreetMap, for maps and directions shown inside the app.',
      on('gurdwaras') && on('gurdwara_google_map') && 'Google, for the map and directions you open for a Gurdwara.',
    ),
  });

  // Checked in: src/gurdwaras/logic.ts (OVERPASS, NOMINATIM, coarse, LOCATION_NOTICE), src/gurdwaras/find.ts (
  // findNear, findTown), backend/gurdwarafind.js (areas and towns only), src/gurdwaras/hooks.ts, app/gurdwara-map.tsx and
  // src/gurdwaras/maps.ts (what Google's map is asked, and the note before it).
  add(on('gurdwaras'), {
    id: 'gurdwaras', title: 'Finding Gurdwaras near you',
    paras: [
      ...(server ? [
        'Only when you ask for Gurdwaras near you, and allow it, the app reads your approximate location. It rounds it to about 1 km and sends that area to our server, which asks OpenStreetMap and keeps only what the map answers for that area, never who asked. If our server does not answer, the app sends that same area to the OpenStreetMap search service at overpass-api.de, or to overpass.private.coffee, a community copy that OpenStreetMap does not run.',
        'If you type a town that the app does not know, its name is sent to our server, which asks OpenStreetMap’s place search, nominatim.openstreetmap.org. If our server does not answer, the app asks that search itself. Our server may keep where a town is, never who asked, and your own location is not saved.',
      ] : [
        'Only when you ask for Gurdwaras near you, and allow it, the app reads your approximate location. It rounds it to about 1 km and sends that area to the OpenStreetMap search service at overpass-api.de. If that does not answer, the same search goes to overpass.private.coffee, a community copy that OpenStreetMap does not run.',
        'If you type a town instead, its name is sent to OpenStreetMap’s place search, nominatim.openstreetmap.org. Your location is not saved and is never sent to our server.',
      ]),
      ...(on('gurdwara_google_map') ? ['When you open the Google map of a Gurdwara, a town or the area around you (rounded to about 1 km), Google receives that place and your IP address. If you ask it for directions, Google also receives the start you type, or your approximate place, rounded to about 1 km. The app says this before the first Google map, and Google handles it under its own privacy policy.'] : []),
    ],
  });

  // Checked in: src/kirat/logic.ts (payload), src/kirat/photos.ts, backend/kirat.js (cleanPost, prune: KEEP_AFTER_DAYS,
  // JOB_DAYS, the photo's hidden location removed, ownerHash, reports hold no address).
  add(kirat, {
    id: 'kirat', title: 'Kirat posts',
    paras: [
      'If you post on Kirat, your words, town, photos and the contact details you type are sent to our server. We check each post first. Once it is approved, anyone using Kirat can see it, with your contact details, as you agree on the form. An Ardas request holds no contact details, and can have no name.',
      'Where a photo was taken is removed from it. Job, seva and Ardas posts end 45 days after approval, and a satsang ends after its date. An ended post, or one that was not approved, is deleted 30 days later. Other posts stay until they are deleted. You can delete your own post at any time in My posts, on the device that sent it. If you report a post, only the reason and your note are kept.',
    ],
  });

  // Checked in: app/professionals/register.tsx (consent: true), src/professionals/logic.ts (payload), backend/professionals.js
  // (pending until approved, publicItem without the phone, the registration number never public, no end date; dueAt:
  // KEEP_AFTER_DAYS for a rejected one), app/professionals/mine.tsx and src/professionals/mine.ts (the key).
  add(pros, {
    id: 'professionals', title: 'Punjabi and Sikh Professionals',
    paras: [
      'If you list yourself, your name, profession, city, years of experience, languages, phone number and registration number are sent to our server. We look at each entry first. Once it is approved, anyone using the app can see it, and can ask for its phone number, as you agree on the form. The registration number is only for us to check and is never shown.',
      'An entry stays until you, or we, delete it. One that is not approved is deleted 30 days later.',
      ...pick('You can change or remove your entry at any time in My entry, on the device that sent it. A changed entry is checked again, and is hidden until then.', online('feedback') && 'From another device, ask us with Send feedback in the app.'),
    ],
  });

  // Checked in: src/listen/report.ts, backend/listenfail.js.
  add(online('radio') || online('kirtan_library') || online('library') || online('sehaj'), {
    id: 'playback', title: 'When something does not play',
    paras: ['If a radio station or a recording from one of the app’s lists fails to play, the app tells our server which one it was and a word for why, for example “timeout”. Nothing about you or your device is in the report. Only a count, the times and those words are kept, so that broken links can be mended.'],
  });

  // Checked in: src/gurmukhi/recordApi.ts (consent: true), app/learn/record.tsx, backend/gurmukhisound.js.
  add(online('gurmukhi_record'), {
    id: 'recorder', title: 'Recording letters with a recorder code',
    paras: ['A few people are given a code to help record the sounds of Gurmukhi. If you enter such a code, agree, and send a recording, it goes to our server and is played to learners in the app with the name given with your code. You can take your own recording out in the app until it is approved; after that, only if your code lets you publish. The sound file itself may stay on our server. Without a code, nothing you record is sent.'],
  });

  // Checked in: src/accounts/sync.ts, backend/accounts.js (scrypt hashes, 30-day sessions as hashes), backend/progress.js
  // (what is kept), backend/sociallogin.js (the provider's subject id only), app/account.tsx (download, delete).
  add(accounts, {
    id: 'account', title: 'Saving your progress online',
    paras: [
      [
        'If you make an account, our server keeps the username you choose, your password and recovery code (only in a scrambled form that cannot be read back), and your progress in Learn.',
        on('affirm_edit') && 'It also keeps your own affirmation lists.',
        on('sync_saved_simran') && 'It also keeps your Saved items and your Simran count for each day.',
        'We send no emails, even if your username is an email address.',
      ].filter((x): x is string => !!x).map((x) => t(x)).join(' '),
      ...(on('social_login') ? ['If you sign in with Google or Apple, we keep only an account number made for this app, never your name, email or photo.'] : []),
      'You can download everything kept for you, or delete the account and all of it, on the same screen.',
    ],
  });

  // Checked in: src/points/store.ts, backend/pointsapi.js (PUT /profile { optIn, nickname, country? }; the board lists only
  // people who opted in; leaving hides the entry at once), backend/accounts.js (deleting the account deletes them).
  add(online('points'), {
    id: 'points', title: 'Seva and streak',
    paras: ['Your diary of paath and simran stays on your device while you are signed out. Signed in, it is kept with your account. Other people see it only if you join the board: then they see the nickname you pick, your country if you add one, your points and your streak. You can leave the board at any time, and your entry is hidden at once.'],
  });

  // Checked in: app/feedback.tsx, backend/feedback.js (the stored fields; the address is never stored).
  add(online('feedback'), {
    id: 'feedback', title: 'Send feedback',
    paras: ['Your message, its subject, a name or contact if you add one, the screen you came from, the app version and the language are sent to our server and read there. They are kept until they are deleted.'],
  });

  // Checked in: src/ask/find.ts (no network), src/ask/speech.ts (the phone's own speech screen; only the words come back).
  add(on('ask_pages') && !online('ask_ai'), {
    id: 'ask-pages', title: 'Ask Sangat Saathi',
    paras: ['The answer to your question is found on your device, in the pages of this app. The question is not sent to us and not kept. If you press Speak, the voice typing of your phone or browser (often Google’s) hears you and gives the app only your words; its maker’s own privacy policy covers that.'],
  });

  // Checked in: app/ask.tsx, src/ask/logic.ts (thumbsDownBody), backend/ask.js (ANTHROPIC_URL; counts in memory only).
  add(online('ask_ai'), {
    id: 'ask', title: 'Ask Sangat Saathi',
    paras: ['Your question goes to our server, which looks for sources, in BaniDB too, and sends the question with them to Anthropic’s Claude, an AI service, to write the answer. We do not keep questions. If you mark an answer as wrong, that question, the answer and the names of its sources are kept in our feedback inbox so that it can be put right.'],
  });

  // Checked in: src/alerts/store.ts (what is sent), backend/alerts.js (what is kept: choose()), backend/newspush.js (Web Push
  // is encrypted for the browser, RFC 8291; Expo is given the words). Tested by backend/alerts.test.js.
  add((online('news') && on('news_alerts')) || online('hukamnama_alert'), {
    id: 'news', title: 'News and Hukamnama alerts',
    paras: [
      'If you ask to be told of new stories or of the day’s Hukamnama, our server keeps an anonymous address for your device or browser, what you chose (the papers, and what you hide on the News page), your time zone, your language, and up to where you have been told, so that nothing comes twice. All of it is deleted when you turn the alerts off.',
      'On their way they pass through the notification service of your browser (Google, Mozilla, Microsoft or Apple), which cannot read them, or in the phone app through Expo and then Google or Apple.',
    ],
  });

  // Checked in: src/affirmations/tv.ts, backend/tvsync.js (KEEP_DAYS = 30).
  add(online('affirmations'), {
    id: 'tv', title: 'Send to TV',
    paras: ['If you send an affirmation list to your TV, a copy of its name and lines is kept on our server under the code your TV shows. Nothing links it to you. It is deleted 30 days after its last change.'],
  });

  // Checked in: src/notifications.ts and src/alarm/schedule.ts (scheduled on the device), src/calendar/remindStore.ts
  // (syncWebPush runs on the website only), backend/remindpush.js.
  add(true, {
    id: 'reminders', title: 'Reminders',
    paras: [
      'In the phone app, reminders and alarms are set on your device and do not come from a server.',
      ...(online('reminders_fix') && on('calendar') ? ['On the website, calendar reminders are sent by our server at their time, so it keeps an anonymous address for your browser, with the time and words of each reminder, until you remove them.'] : []),
    ],
  });

  // Checked in: app.json (permissions and the reasons shown), plugins/withBgVoice.js and withOverlay.js, src/harmonium/mic.ts,
  // src/library/KirtanSing.tsx, src/gurmukhi/clipRecorder.ts, src/affirmations/components.tsx, src/kirat/photos.ts.
  add(true, {
    id: 'permissions', title: 'What the app asks your phone for', paras: ['You can say no to any of these. The rest of the app keeps working.'],
    points: pick(
      on('gurdwaras') && 'Approximate location: only to find Gurdwaras near you, or the way to one, when you ask.',
      'Notifications and alarms: for the reminders and alerts you set.',
      'Microphone: only when you choose something that listens or records, such as Sing Kirtan or Learn. What it hears stays on your device, unless you send a recording with a recorder code.',
      kirat && on('familytree') ? 'Photos: only the ones you choose, for a Kirat post or your family tree.'
        : kirat ? 'Photos: only the ones you choose, for a Kirat post.'
          : on('familytree') && 'Photos: only the ones you choose, for your family tree.',
      on('affirm_everywhere') && 'Showing over other apps (Android): only if you switch on affirmations over other apps.',
    ),
  });

  // Checked in: src/kirat (contact is by phone, WhatsApp or email, outside the app: there is no chat), package.json.
  add(true, { id: 'children', title: 'Children', paras: ['The app has no advertising and no chat, and we do not knowingly collect personal information from children.'] });

  // Checked in: plugins/withRadioNetwork.js (cleartextTrafficPermitted="false"); every address in src/ is https.
  add(true, { id: 'security', title: 'Security', paras: ['The app connects only over secure (https) addresses. What stays on your device is kept in the app’s own storage.'] });

  const write = has(d.email) ? t('To ask about your information, or to have something you sent us deleted, write to {email}.', { email: d.email.trim() })
    : online('feedback') ? t('To ask about your information, or to have something you sent us deleted, use Send feedback in the app.') : '';
  add(true, {
    id: 'choices', title: 'Your choices',
    paras: [
      'Clear the app’s storage, or uninstall it, to remove everything kept on your device.',
      ...pick(
        accounts && kirat ? 'You can delete an account on its own screen, and a Kirat post in My posts.'
          : accounts ? 'You can delete an account on its own screen.'
            : kirat && 'You can delete a Kirat post in My posts.',
      ),
      // Checked in: backend/changelog.js (Undo keeps a person's own words for 24 hours), backend/adminpeople.js (the owner's choice of no copy).
      ...pick((kirat || pros || accounts || online('feedback')) && 'When we delete something you sent us, a copy can stay on our server for up to 24 hours, so that a mistake can be put right. Then it is gone. When you delete it yourself, no copy is kept.'),
      ...(write ? [[write, has(d.answerDays) && t('We answer within {days} days.', { days: d.answerDays.trim() })].filter(Boolean).join(' ')] : []),
    ],
  });
  add(true, { id: 'changes', title: 'Changes to this policy', paras: ['If the app starts to handle information in another way, this page changes with it.'] });
  // Shown only once the owner has filled in who to write to.
  add(has(d.email) || has(d.postal), { id: 'contact', title: 'Contact', paras: pick(has(d.owner) && d.owner.trim(), has(d.email) && d.email.trim(), has(d.postal) && d.postal.trim()) });
  return out;
}

// The lines above the first heading.
export function policyIntro(d: OwnerDetails = OWNER_DETAILS, lang: Lang = 'en'): string[] {
  const t = (en: string, values?: Record<string, string>) => policyLine(lang, en, values);
  const v = (x: string) => (typeof x === 'string' ? x.trim() : '');
  const about = v(d.website)
    ? t('This page says what happens to your information when you use Sangat Saathi on a phone or tablet, or on our website, {website}.', { website: v(d.website) })
    : t('This page says what happens to your information when you use Sangat Saathi on a phone or tablet, or on our website.');
  return [
    ...(v(d.publishedOn) ? [t('Last updated {date}.', { date: v(d.publishedOn) })] : []),
    [v(d.owner) && t('Sangat Saathi is made by {owner}.', { owner: v(d.owner) }), about].filter(Boolean).join(' '),
  ];
}

/** The details the owner has not given yet, by name (for the test and the owner's list, never shown to a visitor). */
export const missingOwnerDetails = (d: OwnerDetails = OWNER_DETAILS): (keyof OwnerDetails)[] => (Object.keys(d) as (keyof OwnerDetails)[]).filter((k) => !d[k].trim());
