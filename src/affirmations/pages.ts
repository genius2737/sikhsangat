// Which pages the faint words may show on (H17). The rule is an allow list: a page not named in OPEN_PAGES never shows them,
// so a new page is safe until someone has looked at it. Pure, tested by ./pages.test.mjs, which walks every file in app/ and
// fails for a page that is on neither list.
//
// ADDING A PAGE: put its address in OPEN_PAGES only if it can never show Gurbani in any script, a kirtan or shabad title,
// a Gurbani word lesson, or text the owner writes that may quote Gurbani. Otherwise put it in CLOSED_PAGES.
// If it plays sound with a player of its own (YouTube, SoundCloud, an instrument, a letter's sound), OWN_SOUND must cover it.
// The address is the file's path in app/ without the "(tabs)" folder and "index", with [id] kept as written.
export const OPEN_PAGES = [
  '/more', '/account', '/feedback', '/privacy', '/credits', '/calendar', '/names', '/news', '/news-gallery',
  '/gurdwaras', '/historic-gurdwaras', '/my-gurdwaras', '/gurdwara-map',
  '/familytree', '/familytree/edit', '/familytree/person', '/familytree/tree',
  '/kirat', '/kirat/[id]', '/kirat/mine', '/kirat/post', '/professionals', '/professionals/register', '/professionals/mine', '/seva', '/seva/board',
  '/affirmations', '/affirmations/background', '/affirmations/list', '/affirmations/lists', '/affirmations/settings', '/affirmations/voice',
] as const;

export const CLOSED_PAGES = [
  // Gurbani, or a line of it: Home has the Hukamnama line, Settings and the introduction a sample
  '/', '/settings', '/onboarding', '/sggs', '/hukamnama', '/daily-hukamnama', '/daily-quote', '/status-cards', '/sangrand', '/nitnem', '/simran',
  '/bani/[id]', '/sehaj-paath', '/paath', '/paath/bani', '/paath/mynitnem', '/pothi', '/pothi/gutka', '/pothi/list', '/pothi/shabad', '/gutkas', '/rakhya', '/rakhya/list', '/rakhya/shabad', '/rakhya/rakhiya',
  '/granths', '/granths/banis', '/granths/folder', '/granths/keertan', '/granths/read', '/granths/rehat', '/granths/source', '/granths/sidhgosht',
  '/amritvela', '/amritvela-routine', '/amritvela-routine/read', '/alarm', '/vyakhya', '/vyakhya/topic',
  '/search', '/ask', '/favorites', '/saved-page', '/view',
  // kirtan: its players and lists (a shabad's title is its first line)
  '/listen', '/radio', '/player', '/kirtan-library', '/kirtan-karaoke', '/sing/[id]', '/library', '/library/album', '/library/artist', '/library/artists',
  '/library/karaoke', '/library/saved', '/my-library', '/sikhnet-play', '/dhadi', '/katha', '/speeches', '/videos', '/meditative',
  // the Gurus, sakhis and Sikh history: they may quote Gurbani
  '/gurus', '/guru/[id]', '/sakhis', '/sakhi/[id]', '/personalities', '/topics', '/topic/[id]', '/questions', '/journeys', '/pictures', '/about-sikhism', '/history', '/terms', '/news-item',
  // lessons with Gurbani words and shabads, and with sound
  '/gurmukhi', '/learn', '/learn/barakhadi', '/learn/course', '/learn/letters', '/learn/level', '/learn/missed', '/learn/placement', '/learn/play',
  '/learn/progress', '/learn/record', '/learn/speak', '/learn/step', '/learn/talk', '/voice',
  '/harmonium', '/harmonium/day', '/harmonium/days', '/harmonium/drone', '/harmonium/game', '/harmonium/game-play', '/harmonium/glossary',
  '/harmonium/instrument', '/harmonium/key', '/harmonium/lesson', '/harmonium/missed', '/harmonium/play', '/harmonium/practice', '/harmonium/shabad',
  '/harmonium/shabads', '/harmonium/step', '/harmonium/tutor', '/harmonium/tutor-play',
  // the affirmation player shows its own words; the last ones are only passed through
  '/affirmations/play', '/welcome', '/oauthredirect', '/+not-found',
] as const;

const KNOWN: string[] = [...OPEN_PAGES, ...CLOSED_PAGES];
const parts = (p: string) => p.split('/').filter(Boolean);
// The page an address belongs to ("/kirat/k12" is "/kirat/[id]"), or null when no list names it.
export function pageOf(path: string): string | null {
  const clean = '/' + parts(String(path || '/').split(/[?#]/)[0]).join('/');
  if (KNOWN.includes(clean)) return clean;
  const want = parts(clean);
  return KNOWN.find((k) => { const have = parts(k); return have.length === want.length && have.every((s, i) => s === want[i] || /^\[.+\]$/.test(s)); }) ?? null;
}
const open = new Set<string>(OPEN_PAGES);
export const pageAllowed = (path: string) => { const p = pageOf(path); return p !== null && open.has(p); };

// Pages with players of their own, which the shared kirtan player does not know about: the background voice keeps quiet there
// (H16). The first part of the address covers a whole section.
export const OWN_SOUND = [
  '/amritvela', '/harmonium', '/learn', '/gurmukhi', '/voice', '/listen', '/radio', '/player', '/kirtan-karaoke', '/library/karaoke', '/sing',
  '/sangrand', '/view', '/affirmations/play', '/gurdwara-map', // the map was shown at /view before, and keeps its quiet
] as const;
export const ownSound = (path: string) => {
  const clean = '/' + parts(String(path || '/').split(/[?#]/)[0]).join('/');
  return OWN_SOUND.some((x) => clean === x || clean.startsWith(x + '/'));
};

// The file in app/ -> its address, for the test.
export const pageOfFile = (file: string) => '/' + file.replace(/\\/g, '/').replace(/\.tsx$/, '').split('/').filter((s) => !/^\(.+\)$/.test(s) && s !== 'index').join('/');
