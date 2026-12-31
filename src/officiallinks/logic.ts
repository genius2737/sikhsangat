// Official links (SikhNet Play and SikhLive.com): deep links to each source's own page, with credit, one list per folder:
// Kirtan library, Katha, Videos, Speeches, Dhadi Vaar and SikhSong, Paath and History (docs/MEDIA-FOLDERS.md). The rows come from GET /api/links/:list
// (backend/officiallinks.js), with the bundled starter list until the first answer. A tap opens the official site; a
// row with an official https stream address plays in the app's player bar. Nothing is downloaded, stored or copied.
// Plain TypeScript with no React Native imports, so `npm run test:official-links` can load it in Node.
import { resolveMedia } from '../links/embed.ts';
import { plainName } from '../links/videoWords.ts';
// The one style for a person's name, as in the Kirtan library, the Library and Vyakhya.
import { shownName } from '../../backend/ragidisplay.js';
import { opensAsRecordings } from '../pageaudio/logic.ts';
import { writtenDate } from '../chrome/dates.ts';

export type ListId = 'kirtan_links' | 'katha_links' | 'videos_links' | 'speeches_links' | 'dhadi_links' | 'paath_links' | 'history_links' | 'amritvela_links' | 'rakhya_links' | 'meditative_links';
export type LinkRow = { id: string; title: string; section: string; group: string; site: string; url: string; credit: string; stream?: string; year?: string; event?: string; duration?: string; shabad?: string };

// Copies of LISTS in backend/officiallinks.js (the tests check they match): the switch and the sections of each list.
export const LISTS: Record<ListId, { flag: string; sections: string[] }> = {
  kirtan_links: { flag: 'sources', sections: ['Listen', 'Simran', 'Browse by artist'] },
  katha_links: { flag: 'katha', sections: ['Katha', 'Browse by orator', 'Kirtan with katha'] },
  videos_links: { flag: 'videos', sections: ['Videos', 'Gatka', 'Turban tying'] }, // Gatka and Turban tying: only when the server sends them (feat_gatka_turban)
  speeches_links: { flag: 'speeches', sections: ['Speeches'] },
  dhadi_links: { flag: 'dhadi', sections: ['Dhadi Vaar', 'SikhSong'] },
  paath_links: { flag: 'sources', sections: ['Paath'] },
  history_links: { flag: 'history', sections: ['The 10 Guru Sahib', 'Gurus family and early Sikhs', 'Early Gursikhs', 'Chronology', 'Bhakti movement and Bhagats', 'Sikh life', 'Warriors and martyrs'] },
  amritvela_links: { flag: 'amritvela', sections: ['SikhNet', 'Apple Music', 'YouTube', 'SoundCloud', 'Other sites'] },
  rakhya_links: { flag: 'rakhya', sections: ['All together', 'One shabad'] },
  meditative_links: { flag: 'meditative', sections: ['Meditative Gurbani'] },
};

// Our own words. OPENS is the same as PLAY_TEXT.opensSite in src/listen/logic.ts (the tests check it).
export const TEXT = {
  opens: 'Read the page here',
  plays: 'Plays here',
  search: 'Search names',
  all: 'All',
  none: 'Nothing matches.',
  // Gatka and Turban tying switched on, but no video published yet (owner v5, part 2.2): each video needs its maker's
  // permission or a licence first, so the list starts empty. Nothing is invented to fill it.
  reviewEmpty: 'No Gatka or Turban tying videos yet. A video is added here only after its maker gives permission.',
  showAll: 'Show all',
  showLess: 'Show less',
  failed: 'The browser could not be opened on this device. You can visit this address yourself:',
  offline: 'Saved copy: the list could not be refreshed.',
  kathaTitle: 'Katha',
  kathaIntro: 'Gurbani explained by many speakers, and kirtan with katha. Press a name to hear its recordings.',
  kathaOff: 'Katha is not switched on in this version of the app.',
  videosTitle: 'Videos',
  videosIntro: 'Videos of the Golden Temple, katha and Sikh songs. Press a name to watch.',
  videosOff: 'Videos is not switched on in this version of the app.',
  meditativeTitle: 'Meditative Gurbani',
  meditativeIntro: 'Calm simran and shabads to sit with. Open a folder and press a name to play it.',
  meditativeOff: 'Meditative Gurbani is not switched on in this version of the app.',
  speechesTitle: 'Speeches',
  speechesIntro: 'Speeches and interviews to hear or watch, by speaker. Press a name to open them.',
  speechesOff: 'Speeches is not switched on in this version of the app.',
  dhadiTitle: 'Dhadi Vaar and SikhSong',
  dhadiIntro: 'Dhadi vaaran by every jatha, and Sikh songs by singer. Press a name to hear its recordings.',
  dhadiOff: 'Dhadi Vaar and SikhSong is not switched on in this version of the app.',
  historyTitle: 'Sikh History',
  historyIntro: 'The 10 Guru Sahib, the Gurus’ family and early Sikhs, early Gursikhs, the chronology by date, the Bhakti movement and the Bhagats, Sikh life, warriors and martyrs. Each topic opens its page on the official site, listed on the SikhLive.com History menu.',
  // The website cannot show the history pages themselves, so its intro speaks only of what it shows (20 Dec 2026).
  historyIntroWeb: 'The lives of the 10 Guru Sahib, written for this app.',
  // Website, once Sikh History pages are saved in the app (src/savedpages, 20 Dec 2026).
  historyIntroSaved: 'The lives of the 10 Guru Sahib, written for this app, and Sikh History topics: the Gurus’ family and early Sikhs, Sikh life, warriors and martyrs. Each topic opens a copy of its page saved in the app, with its site named.',
  historyOff: 'Sikh History is not switched on in this version of the app.',
  historyGurus: 'The 10 Guru Sahib in this app',
  historyGurusDetail: 'The timeline of the Gurus’ lives, written for this app',
  kirtanHeading: 'More kirtan by name',
  paathHeading: 'More paath recordings',
  amritvelaHeading: 'Recordings',
  amritvelaIntro: 'Recordings of Bhai Gurpreet Singh (Rinku Veer Ji). Press a name to hear it.',
} as const;

// The page each list is on, named in its search box ("Search in Videos"). The words of its title in the top bar.
export const PAGE_NAMES: Record<ListId, { en: string; pa: string; hi: string }> = {
  kirtan_links: { en: 'Kirtan', pa: 'ਕੀਰਤਨ', hi: 'कीर्तन' },
  katha_links: { en: 'Katha', pa: 'ਕਥਾ', hi: 'कथा' },
  videos_links: { en: 'Videos', pa: 'ਵੀਡੀਓ', hi: 'वीडियो' },
  speeches_links: { en: 'Speeches', pa: 'ਭਾਸ਼ਣ', hi: 'भाषण' },
  dhadi_links: { en: 'Dhadi Vaar and SikhSong', pa: 'ਢਾਡੀ ਵਾਰ ਅਤੇ ਸਿੱਖ ਗੀਤ', hi: 'ढाडी वार और सिख गीत' },
  paath_links: { en: 'Paath audio', pa: 'ਪਾਠ ਆਡੀਓ', hi: 'पाठ ऑडियो' },
  history_links: { en: 'Sikh History', pa: 'ਸਿੱਖ ਇਤਿਹਾਸ', hi: 'सिख इतिहास' },
  amritvela_links: { en: 'Amritvela Trust', pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ', hi: 'अमृत वेला ट्रस्ट' },
  rakhya_links: { en: 'Sankat Mochan Shabad', pa: 'ਸੰਕਟ ਮੋਚਨ ਸ਼ਬਦ', hi: 'संकट मोचन शबद' },
  meditative_links: { en: 'Meditative Gurbani', pa: 'ਧਿਆਨ ਲਈ ਗੁਰਬਾਣੀ', hi: 'ध्यान के लिए गुरबाणी' },
};

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const isHttps = (u: string) => /^https:\/\/\S+$/i.test(u);

// The artists and orators in one spelling style ("Hazuri Ragi" and "Hazoori Raagi" are both "Hazoori Ragi"). Only in the
// lists of people, and only a name with Singh or Kaur in it (or a Hazoori jatha): any other title stays exactly as its source gives it.
// Rows that are no one's name but plain words are said in the app language; a name stays as its source writes it.
const PLAIN = ['Katha', 'English Katha', 'Podcasts', 'Audio Books', 'Single Tracks', 'Remix Albums'];
export function rowName(title: string, ct: (en: string, vars?: Record<string, string>) => string): string {
  const by = /^Katha artists: (\S)$/.exec(title);
  return by ? ct('Katha artists: {l}', { l: by[1] }) : PLAIN.includes(title) ? ct(title) : title;
}
const PEOPLE = ['Browse by artist', 'Browse by orator'];
export const personTitle = (section: string, title: string) => (PEOPLE.includes(section) && /\b(singh|kaur|hazuri)\b/i.test(title) ? shownName(title) || title : title);

// One of our own recordings plays from the server this app talks to, whatever address its row was saved with (as in src/library/logic.ts).
const OWN = /^https:\/\/[a-z0-9.-]+(?::\d{1,5})?(\/api\/kirtan-local\/[0-9a-f]{16})$/i;
const here = (u: string, server: string) => { const m = /^https:/i.test(server) ? OWN.exec(u) : null; return m ? server.replace(/\/+$/, '') + m[1] : u; };

// The answer cleaned: rows without a name or an https link left out; a stream only when it is https.
export function cleanRows(raw: unknown, server = ''): LinkRow[] {
  const items = raw && typeof raw === 'object' && !Array.isArray(raw) ? (raw as { items?: unknown }).items : raw;
  const out: LinkRow[] = [];
  const seen = new Set<string>();
  for (const x of Array.isArray(items) ? items : []) {
    if (!x || typeof x !== 'object') continue;
    const r = x as Record<string, unknown>;
    if (['hidden', 'needs review'].includes(str(r.status))) continue; // the bundled list still has the owner's statuses
    const title = str(r.title), link = str(r.url), url = here(link, server), id = str(r.id) || url;
    if (!title || !isHttps(link) || seen.has(id)) continue;
    seen.add(id);
    const stream = str(r.stream);
    const shabad = str(r.shabad);
    const year = str(r.year), event = str(r.event), duration = str(r.duration);
    out.push({ id, title: personTitle(str(r.section), title), section: str(r.section), group: str(r.group), site: str(r.site), url, credit: str(r.credit), ...(isHttps(stream) ? { stream: here(stream, server) } : {}), ...(shabad ? { shabad } : {}), ...(year ? { year } : {}), ...(event ? { event } : {}), ...(duration ? { duration } : {}) });
  }
  return out;
}

// The sections of a list that have rows, in the list's own order.
// keepEmpty: sections shown even with no rows (one with its own content at the top, such as History's Gurus timeline).
export const sectionsOf = (list: ListId, rows: LinkRow[], keepEmpty: string[] = []) => LISTS[list].sections.filter((s) => keepEmpty.includes(s) || rows.some((r) => r.section === s));
// How many rows each section has (the counts on the section tabs).
export const sectionCounts = (rows: LinkRow[]): Record<string, number> => {
  const out: Record<string, number> = {};
  for (const r of rows) out[r.section] = (out[r.section] || 0) + 1;
  return out;
};
// What a section is called on the page: the videos of the Amritvela list are "Videos" (the dashboard keeps the list's own name).
export const sectionName = (s: string) => (s === 'YouTube' ? 'Videos' : s);
export const sectionLabel = (s: string, n: number) => `${s} · ${n}`;

// Every word of the search in the name, sub-section or site (case and accents ignored).
const fold = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');
export function matches(r: LinkRow, q: string) {
  const words = fold(q).split(/\s+/).filter(Boolean);
  const hay = fold(`${r.title} ${r.group} ${r.site} ${r.event || ''}`);
  return words.every((w) => hay.includes(w));
}

export type Group = { name: string; rows: LinkRow[] };
// Rows of one section ('' for all), grouped by sub-section in the order they first appear (the source's own order).
export function groupsOf(rows: LinkRow[], section: string, q = ''): Group[] {
  const out: Group[] = [];
  const at = new Map<string, Group>();
  for (const r of rows) {
    if (section && r.section !== section) continue;
    if (q.trim() && !matches(r, q)) continue;
    const name = r.group || r.section;
    let g = at.get(name);
    if (!g) { g = { name, rows: [] }; at.set(name, g); out.push(g); }
    g.rows.push(r);
  }
  return out;
}

// A long group shows its first rows with Show all (dhadi jathas have up to 95 vaaran).
export const FIRST_ROWS = 8;
// While searching, every group's matches are listed (the section tabs are set aside), so the rows drawn share one
// budget: a one-letter search of the 1,250 kirtan links matched all of them in 29 groups and drew every row on each
// key press (docs/OFFLINE-AUDIT.md, slow renders). Each group still shows at most FIRST_ROWS until it is opened, and
// once SEARCH_ROWS rows are drawn the later groups show their heading and Show all only.
export const SEARCH_ROWS = 60;

// The rows each group draws: all when the person opened it, else its first rows. `more` is how many it holds back,
// for its Show all button (0: no button).
export function plan<T>(groups: { name: string; rows: T[] }[], opened: Record<string, boolean>, searching: boolean): { shown: T[]; more: number }[] {
  let left = searching ? SEARCH_ROWS : Infinity;
  return groups.map((g) => {
    if (opened[g.name]) { left -= g.rows.length; return { shown: g.rows, more: 0 }; }
    const n = Math.max(0, Math.min(g.rows.length, FIRST_ROWS, left));
    left -= n;
    return { shown: g.rows.slice(0, n), more: g.rows.length - n };
  });
}

// What a tap does (owner request v5, part 1.2, resolved by backend/mediaresolve.js): an official https stream plays in
// the app's player bar; an address with an allowed official embed (YouTube, SoundCloud, Spotify, Apple Music) plays in
// that player inside the app; anything else is a page, not something we can play: it is read in the app's own page
// viewer and never called Play (owner's choice, 2 Dec 2026). The dashboard lists those rows under Cannot play inside.
export const tapAction = (r: LinkRow): 'play' | 'embed' | 'open' => (r.stream && isHttps(r.stream) ? 'play' : resolveMedia(r.url).kind === 'official-embed' ? 'embed' : 'open');
// A SikhNet Play or SikhLive.com page plays its recordings in the app's own player (src/pageaudio), so it says Plays here.
// asPage: the row is a reading page (Sikh History), opened as the page itself.
export const buttonText = (r: LinkRow, asPage = false) => (tapAction(r) === 'open' && (asPage || !opensAsRecordings(r.url)) ? TEXT.opens : TEXT.plays);
// "Released 19 Feb 2024", "20 Oct 2020, Chaliya 2020 Day 1", "Oct 2020": the date and these words of ours in the app language;
// any other event stays as the source wrote it.
export function eventIn(event: string | undefined, ct: (en: string, v?: Record<string, string | number>) => string, lang: string): string {
  if (!event || lang === 'en') return event || '';
  return event.split(', ').map((p) => {
    const released = /^Released (.+)$/.exec(p), chaliya = /^Chaliya(?: (\d{4}))?(?: Day (\d+))?$/.exec(p);
    if (released) return ct('Released {date}', { date: writtenDate(released[1], lang) });
    if (chaliya) return [ct('Chaliya'), chaliya[1], chaliya[2] ? ct('Day {n}', { n: chaliya[2] }) : ''].filter(Boolean).join(' ');
    return writtenDate(p, lang) === p ? ct(p) : writtenDate(p, lang);
  }).join(', ');
}
export const detailOf = (r: LinkRow) => [r.year || '', r.event || '', r.duration || '', r.group && r.group !== r.section ? r.group : '', plainName(r.site)].filter(Boolean).join(' · ');

// The screen that shows each list, for Open player and Continue listening (src/listen/home.ts).
export const HOME: Record<ListId, string> = {
  kirtan_links: '/kirtan-library', katha_links: '/katha', videos_links: '/videos', speeches_links: '/speeches',
  dhadi_links: '/dhadi', paath_links: '/paath', history_links: '/history', amritvela_links: '/amritvela', rakhya_links: '/rakhya',
  meditative_links: '/meditative',
};
// The player's item for a row with a stream (the same shape as src/listen/logic.ts ListenItem).
export function toPlayerItem(r: LinkRow, list?: ListId) {
  return {
    key: `links:${r.id}`, id: r.id, kind: 'kirtan' as const, title: r.title, artist: r.group, theme: r.section, note: '',
    url: String(r.stream || ''), license: '', page: r.url, credit: r.credit ? `Source: ${r.credit}` : '', ...(list ? { home: HOME[list] } : {}),
  };
}

// The credit line under a list: every source that has a row, named once.
export function creditLine(rows: LinkRow[]): string {
  const who = [...new Set(rows.map((r) => plainName(r.credit)).filter(Boolean))];
  if (!who.length) return '';
  const list = who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who[who.length - 1]}` : who[0];
  return `Links to ${list}. Each is shown inside the app, with credit. We are not affiliated with them.`;
}

// The bundled starter rows the app may show before the server answers: shown rows only, the app's fields only.
// Sections behind a review switch (feat_gatka_turban, backend/review.js) come only from the server, which sends them
// once the switch shows them; the bundled starter list never shows them.
export const REVIEW_SECTIONS = ['Gatka', 'Turban tying'];
export function bundled(rows: unknown): LinkRow[] {
  // Our own recordings (Meditative Gurbani) come only from the server, which knows whether it holds the file.
  return cleanRows(rows).filter((r) => !REVIEW_SECTIONS.includes(r.section) && !/\/api\/kirtan-local\//.test(r.url));
}
