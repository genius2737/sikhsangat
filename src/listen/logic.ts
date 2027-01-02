// Pure helpers for the Listen feature (no React, no native modules), so they run under plain Node tests.
// Every playable URL comes from the admin dashboard (content.radio / content.kirtan) or the Library (SikhLive.com links
// from the backend); nothing is bundled and nothing is downloaded, each link is streamed.
// Rows the dashboard sets to open the official page (the starter Radio and Kirtan lists: SikhNet, SGPC, Amritvela Trust)
// are never played here: they are links (linkItems) that open the source's own page or player, with credit.
import { embedFor, isAllowedEmbed, resolveMedia } from '../links/embed.ts';
import { plainName, stationName } from '../links/videoWords.ts';
import { rowName } from '../officiallinks/rowName.ts';
import { writtenDate } from '../chrome/dates.ts';
import { sameTr, type Tr } from './say.ts';

// 'library' tracks, 'vyakhya' katha and the 'sehaj' paath play like kirtan recordings (seekable, resumable); only radio
// is live. 'hukamnama' (the day's shabad and its katha) and 'sangrand' have their own pages (src/listen/home.ts).
export const KINDS = ['radio', 'kirtan', 'library', 'vyakhya', 'sehaj', 'amritvela', 'hukamnama', 'sangrand'] as const;
export type ListenKind = (typeof KINDS)[number];
export const isRecording = (kind: ListenKind) => kind !== 'radio';

export type ListenItem = {
  key: string; // `${kind}:${id}`, stable across content refreshes
  id: string;
  kind: ListenKind;
  title: string;
  artist: string;
  theme: string;
  note: string;
  gurmukhi?: string; // a radio station's name in Gurmukhi, when the owner gave one
  url: string;
  license: string;
  page?: string; // the source's own page, kept to know where it is from; no button opens it (owner, 31 Dec 2026)
  credit?: string; // library: "Source: SikhLive.com" (vyakhya: the speaker and source)
  artistGurmukhi?: string; // library: the Gurmukhi spelling of the artist, when the owner added one
  author?: string; // library: whose bani it is (single Shabads only)
  // Radio and Kirtan rows set to open the official page that play their official stream here (feat_radio): the row,
  // so a failure to play can be counted for the dashboard (POST /api/listen/failed, backend/listenfail.js).
  report?: { list: 'radio' | 'kirtan'; id: string };
  // The page inside this app it was started from ("/view?url=..."), when its kind has no page of its own (home.ts).
  home?: string;
};

export const ALL = 'All';
export const SLEEP_MINUTES = [15, 30, 60] as const;
// A stream that hasn't started after this long is reported as failed; buffering this long offers a retry.
export const LOAD_TIMEOUT_MS = 20000;
export const STALL_MS = 15000;
// A radio station that fails is tried again by itself this many times, a few seconds apart, before the plain message
// shows (owner v5, part 1.5). Recordings are not: a broken file stays broken.
export const STATION_RETRIES = 2;
export const STATION_RETRY_MS = 4000;
export const autoRetry = (kind: ListenKind, tries: number) => kind === 'radio' && tries < STATION_RETRIES;
// The automatic tries made so far, per station. Only the player's own tries count up; every start the listener asks for
// (a tap on Play, on the row, on Try again, in the mini player) starts the count afresh, so a station that failed earlier
// is again tried STATION_RETRIES times by itself (audio audit, Dec 2026: Play after a failure used to give no retries).
export type StationTries = { key: string; n: number };
export const NO_TRIES: StationTries = { key: '', n: 0 };
export const triesOf = (t: StationTries, key: string) => (t.key === key ? t.n : 0);
export const triesAfterStart = (t: StationTries, auto: boolean): StationTries => (auto ? t : NO_TRIES);

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());
export const isPlayableUrl = (u: string) => /^https?:\/\/\S+$/i.test(u);

// Shown in the app: no status, or "shown" (same rule as isShown in backend/listenseed.js).
export const isShownRow = (r: any) => !!r && typeof r === 'object' && !['hidden', 'needs review'].includes(str(r.status));
export const opensOfficialPage = (r: any) => !!r && str(r.opens) === 'official page';

function toItem(kind: ListenKind, r: any, i: number): ListenItem | null {
  if (!r || typeof r !== 'object' || !isShownRow(r) || opensOfficialPage(r)) return null;
  const url = str(r.url);
  const title = str(kind === 'radio' ? r.name : r.title);
  if (!title || !isPlayableUrl(url)) return null;
  const id = str(r.id) || `${i}`;
  return { key: `${kind}:${id}`, id, kind, title, artist: str(r.artist), theme: str(r.theme), note: str(r.note), url, license: str(r.license) };
}

export function toItems(kind: ListenKind, rows: unknown): ListenItem[] {
  if (!Array.isArray(rows)) return [];
  return rows.map((r, i) => toItem(kind, r, i)).filter((x): x is ListenItem => !!x);
}

// ---------- links to the source's own page (Radio stations and Kirtan library rows set to "official page") ----------
// stream / embed: the official stream and embed player the source's own page publishes (https only, else ''). They
// play here only while Radio (feat_radio) is on: see linkPlay.
export type ListenLink = { key: string; id: string; kind: 'radio' | 'kirtan'; title: string; gurmukhi: string; url: string; detail: string; credit: string; amritvela: boolean; stream: string; embed: string; qualities?: ListenLink[]; quality?: string };
const httpsOnly = (u: string) => (/^https:\/\/\S+$/i.test(u) ? u : '');
// Through the one resolver (owner v5): an https audio stream, and an embed only from the four allowed official players.
const streamOnly = (u: string) => { const r = resolveMedia(u, { stream: 'any' }); return r.kind === 'native-audio' && r.https ? r.url : ''; };
const embedOnly = (u: string) => (isAllowedEmbed(u) ? u : '');
const linkUrlKey = (u: string) => u.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/#?]+$/, '');
const linkNameKey = (n: string) => n.toLowerCase().normalize('NFC').replace(/[^a-z0-9਀-੿]+/g, '');
// A station listed once per sound quality ('Radio X 128k', 'Radio X 64k', 'Radio X (High quality)') is one row with the
// qualities to choose inside it. The name without the quality is the row's name; the best quality is the one it starts on.
const QUALITY_END = /[\s\-\u2013,(\[]*\b(\d{2,3}\s*k(?:bps|b\/s)?|(?:low|medium|high|standard|best|hd)(?:\s+(?:quality|bitrate))?|(?:low|high)\s*bandwidth)\b[\s)\]]*$/i;
export const qualityOf = (title: string): { base: string; quality: string } => {
  const m = QUALITY_END.exec(title);
  return m && m.index > 0 ? { base: title.slice(0, m.index).trim(), quality: m[1].replace(/\s+/g, ' ').trim() } : { base: title, quality: '' };
};
export const qualityRank = (q: string) => { const k = /^(\d+)/.exec(q); return k ? Number(k[1]) : /low/i.test(q) ? 1 : /med|standard/i.test(q) ? 50 : /high|best|hd/i.test(q) ? 500 : 0; };
export function mergeQualities(links: ListenLink[]): ListenLink[] {
  const groups = new Map<string, ListenLink[]>();
  const order: string[] = [];
  for (const l of links) {
    const { base, quality } = qualityOf(l.title);
    const k = l.kind + '|' + (quality ? linkNameKey(base) : l.key);
    if (!groups.has(k)) { groups.set(k, []); order.push(k); }
    groups.get(k)!.push({ ...l, title: quality ? base : l.title, quality });
  }
  return order.map((k) => {
    const g = groups.get(k)!;
    if (g.length < 2) return g[0];
    const best = [...g].sort((a, b) => qualityRank(b.quality || '') - qualityRank(a.quality || ''));
    return { ...best[0], qualities: best };
  });
}
// The kinds of station in the order both screens list them.
export const RADIO_ORDER = ['Official Gurbani radio', 'SikhNet channel', 'Live Gurdwara channel', 'Other', 'Amritvela'];
// Shown rows with an https link, each source once (same link or same name), in the dashboard's order (radio: by kind).
export function linkItems(kind: 'radio' | 'kirtan', rows: unknown): ListenLink[] {
  if (!Array.isArray(rows)) return [];
  const urls = new Set<string>(), names = new Set<string>();
  const out: ListenLink[] = [];
  // Radio: Sri Harmandir Sahib (SGPC) first, then the groups in the Radio screen's order, so both screens agree
  // (critique M19; src/radio/logic.ts KIND_GROUP, stationGroups). Inside a kind the dashboard's own order stays.
  const at = (r: any) => { const k = RADIO_ORDER.indexOf(str(r && r.kind)); return k < 0 ? RADIO_ORDER.length : k; };
  const ordered = rows.map((r, i) => [r, i] as const);
  if (kind === 'radio') ordered.sort((a, b) => at(a[0]) - at(b[0]) || a[1] - b[1]);
  ordered.forEach(([r, i]: readonly [any, number]) => {
    if (!opensOfficialPage(r) || !isShownRow(r)) return;
    const title = kind === 'radio' ? stationName(str(r.name)) : str(r.title), url = str(r.url);
    if (!title || !/^https:\/\/\S+$/i.test(url)) return;
    const u = linkUrlKey(url), n = linkNameKey(title);
    if (urls.has(u) || names.has(n)) return;
    urls.add(u); names.add(n);
    const id = str(r.id) || `${i}`;
    const detail = kind === 'radio' ? plainName(str(r.note)) : [str(r.artist), str(r.theme)].filter(Boolean).join(' · ');
    out.push({ key: `${kind}-link:${id}`, id, kind, title, gurmukhi: str(kind === 'radio' ? r.name_gurmukhi : r.title_gurmukhi), url, detail,
      credit: str(r.credit), amritvela: kind === 'radio' && str(r.kind) === 'Amritvela', stream: streamOnly(str(r.stream)), embed: embedOnly(str(r.embed)) || (kind === 'radio' ? embedFor(str(r.url), { live: true })?.url || '' : '') });
  });
  return mergeQualities(out);
}
// The line under a link's title: what it is and where it opens. Who provides it is on the Credits page.
export const linkHost = (url: string) => url.replace(/^https?:\/\//i, '').replace(/^www\./, '').split('/')[0];
// tr: the app's ct() for the words in Punjabi or Hindi (src/listen/words.ts); English when left out.
export const linkSubtitle = (l: ListenLink, radioOn = false, tr: Tr = sameTr) => {
  const how = linkPlay(l, radioOn);
  const where = how === 'amritvela' ? tr('Opens the Amritvela screen') : how === 'stream' ? tr(PLAY_TEXT.playsHere) : how === 'embed' ? tr(PLAY_TEXT.embedHere) : radioOn ? tr(PLAY_TEXT.opensSite) : tr('Opens {host}', { host: linkHost(l.url) });
  return [l.detail, where].filter(Boolean).join(' · ');
};

// A track title as a person reads it: no file extension, underscores as spaces, one space between words. Never changes the data.
export const readableTitle = (title: string): string => title.replace(/\.(mp3|m4a|wav|ogg|aac)\s*$/i, '').replace(/[_]+/g, ' ').replace(/\s+/g, ' ').trim();

// ---------- in-app play of official streams (feat_radio) ----------
// How a link plays: its official https stream in the app's player bar, else its official embed player (only where the
// broadcaster allows framing; the dashboard checks that) in a frame, else its own site in the browser. With Radio off
// every link opens its site, as before. Nothing plays until the person taps; our server never touches the audio.
export type LinkPlay = 'stream' | 'embed' | 'page' | 'amritvela';
export function linkPlay(l: Pick<ListenLink, 'amritvela' | 'stream' | 'embed'>, radioOn: boolean): LinkPlay {
  if (l.amritvela) return 'amritvela';
  if (!radioOn) return 'page';
  return l.stream ? 'stream' : l.embed ? 'embed' : 'page';
}
// Our own words for the player bar and the rows.
export const PLAY_TEXT = {
  playsHere: 'Plays here',
  embedHere: 'Official player here',
  opensSite: 'Read the page here',
  embedNote: 'Press play in the picture below.',
  embedFailed: 'This station did not open. Check your internet and try again.',
  failed: 'This station is not playing right now. We tried again for you. Choose another station, or try this one again in a little while.',
  retrying: 'This station is not playing right now. Trying again…',
} as const;
// "Source: SikhNet Radio (play.sikhnet.com)": the credit line under the station name in the player.
export const sourceLine = (credit: string) => (credit ? `Source: ${credit}` : '');
// A link with an official stream, as an item for the shared player. Its key differs from the link's own key, so the
// two never mix; page is the official site (kept, never a button), and report names the row for the failure count.
// "(128 kbps on the SGPC website)" at the end of a station's note says nothing to a listener.
export const plainNote = (note: string) => note.replace(/\s*\([^()]*\bkbps\b[^()]*\)\s*$/i, '');
// The station that plays kirtan live from Sri Harmandir Sahib by its own stream: the first card of Listen and Radio.
export const isDarbarSahib = (r: { stream?: string }, name: string) => !!r.stream && /\bhari?mandir sahib\b/i.test(name);
export function linkToItem(l: ListenLink): ListenItem | null {
  if (!l.stream) return null;
  return {
    key: `${l.kind}-stream:${l.id}`, id: l.id, kind: l.kind, title: l.title, artist: '', theme: '', note: plainNote(l.detail) || (l.kind === 'radio' ? 'Live radio' : ''),
    ...(l.kind === 'radio' && l.gurmukhi ? { gurmukhi: l.gurmukhi } : {}), url: l.stream, license: '', page: l.url, credit: sourceLine(l.credit), report: { list: l.kind, id: l.id },
  };
}
// The row a failed recording belongs to, for the dashboard's count (backend/listenfail.js LISTS): the row itself for a
// station, else read from the key each list gives its items. A person's private library, an outside page and anything
// typed or pasted are never counted: they are nobody else's business and the owner has no row for them.
export type ReportRow = { list: 'radio' | 'kirtan' | 'library' | 'sehaj' | 'hukamnama' | 'amritvela' | 'vyakhya' | 'links'; id: string };
const REPORTED: Partial<Record<string, ReportRow['list']>> = Object.assign(Object.create(null), {
  radio: 'radio', kirtan: 'kirtan', library: 'library', sehaj: 'sehaj', 'daily-hukamnama': 'hukamnama', amritvela: 'amritvela', vyakhya: 'vyakhya', links: 'links',
});
export function reportOf(item: Pick<ListenItem, 'key' | 'id' | 'report'> & { url?: string }): ReportRow | undefined {
  if (item.report) return item.report;
  const list = REPORTED[item.key.slice(0, item.key.indexOf(':'))];
  if (list === 'library' && item.url !== undefined && !/^https?:/i.test(item.url)) return undefined; // a copy saved on this phone
  return list && item.id ? { list, id: item.id } : undefined;
}
// The player's raw error, as one word for the failure count (same words as backend/listenfail.js REASONS).
export function failReason(raw: string | null | undefined): string {
  const r = (raw || '').toLowerCase();
  if (r === 'timeout') return 'timeout';
  if (r === 'embed') return 'embed';
  if (r === 'offair') return 'offair';
  if (/403|401|forbidden|unauthori|cors|blocked|notallowed/.test(r)) return 'refused';
  if (/404|not found|410/.test(r)) return 'notfound';
  if (/format|codec|unsupported|decod|source error|parser/.test(r)) return 'format';
  if (/network|internet|offline|host|resolve|connect|timed out|unreachable|ssl|certificate/.test(r)) return 'network';
  return 'other';
}

// One line under the title: artist · theme for kirtan (artist · album for the library), the admin's note for radio.
// A library track with no known artist says so quietly ("Unknown artist") rather than leaving the line blank.
export const subtitle = (it: ListenItem, tr: Tr = sameTr) => (it.kind === 'radio' ? tr(it.note && it.note !== it.gurmukhi ? it.note : 'Live radio')
  : it.kind === 'library' ? [it.artist || tr('Unknown artist'), it.theme].filter(Boolean).join(' · ')
  : [it.artist, it.kind === 'sehaj' ? tr(it.theme) : it.theme].filter(Boolean).join(' · ') || tr('Kirtan'));

// A live station in the player and in the lists of Radio and Listen, in the app language: its own Gurmukhi name in Punjabi, and never the Gurmukhi name as the
// line under an English or Hindi one. A Sehaj Paath recording is named by the Angs it reads ("Ang 1 to 13"), said in the app
// language as on its own page. Everything else reads as it came.
export const stationTitle = (it: Pick<ListenItem, 'kind' | 'title' | 'gurmukhi'>, lang: string, tr: Tr = sameTr) => {
  const angs = it.kind === 'sehaj' ? /^Ang (\d+)(?: to (\d+))?$/.exec(it.title) : null;
  if (angs) return angs[2] ? tr('Ang {from} to {to}', { from: angs[1], to: angs[2] }) : tr('Ang {n}', { n: angs[1] });
  if (it.kind === 'library') return it.title;
  if (it.kind !== 'radio') return rowName(it.title, tr, { date: (d) => writtenDate(d, lang) }); // "Mool Mantar, short", "Live Recordings": plain words, as their list says them
  const title = stationName(it.title), mine = stationName(it.gurmukhi || ''), said = ` (${tr('video')})`;
  if (lang !== 'pa' || !mine) return tr(title);
  // SGPC's sound and its picture have the same words in Punjabi: the second says so, as in English and Hindi.
  return / \(video\)$/.test(title) ? mine.replace(/ \(video\)$/, '') + said : mine;
};

// Distinct non-empty values, sorted, for the filter pills.
export const facet = (items: ListenItem[], field: 'theme' | 'artist') =>
  [...new Set(items.map((i) => i[field]).filter(Boolean))].sort((a, b) => a.localeCompare(b));

export function filterKirtan(items: ListenItem[], { query = '', theme = ALL, artist = ALL }: { query?: string; theme?: string; artist?: string }) {
  const q = query.trim().toLowerCase();
  return items.filter((i) => (theme === ALL || i.theme === theme) && (artist === ALL || i.artist === artist) && (!q || i.title.toLowerCase().includes(q)));
}

// The item `step` places away from `key` in the queue (1 next, -1 previous), or null at either end or when `key` isn't in it.
export function queueStep(queue: ListenItem[], key: string | null | undefined, step: 1 | -1): ListenItem | null {
  const i = key ? queue.findIndex((q) => q.key === key) : -1;
  return i >= 0 ? queue[i + step] ?? null : null;
}

// ---------- player state ----------
export type Phase = 'idle' | 'loading' | 'playing' | 'buffering' | 'paused' | 'error';

export function phaseOf(s: { hasItem: boolean; error: string | null; want: boolean; playing: boolean; isLoaded: boolean; isBuffering: boolean }): Phase {
  if (!s.hasItem) return 'idle';
  if (s.error) return 'error';
  // expo-audio's web player says "playing" as soon as play() is called, before anything has loaded: a link that never
  // answers then sat on "Playing" for good and the loading watchdog never ran (C-2 tester). Not loaded is loading.
  if (s.playing && !s.isBuffering && s.isLoaded) return 'playing';
  if (s.want && !s.isLoaded) return 'loading';
  if (s.want) return 'buffering';
  return 'paused';
}

// What the web's sound element is really doing, put into its report. expo-audio's web player says "playing" before anything has
// loaded, and "not playing" at the very first moment of a sound that has just started (it asks for a position above 0): that
// second report was read as a pause, so the button said Paused for most of a second while the sound was heard, and a press
// on Pause in that time did nothing. ready is the element's readyState: 0 nothing yet, above 2 enough to be heard.
export function webReport<S extends { playing: boolean; isLoaded: boolean; isBuffering: boolean; didJustFinish: boolean; error?: string | null }>(s: S, media: { paused: boolean; ended: boolean; readyState: number } | undefined): S {
  if (!media || s.error || s.didJustFinish || media.paused || media.ended) return s;
  if (media.readyState > 2) return s.playing && s.isLoaded ? s : { ...s, playing: true, isLoaded: true };
  return media.readyState === 0 ? { ...s, isLoaded: false } : { ...s, isBuffering: true };
}

// A live station has no end. When its stream closes by itself it was cut off, and it used to stay silent on "Paused". One
// that had played for a while is connected again at once; one that keeps closing early only STATION_RETRIES times in a row,
// then the plain message shows.
export const DROP_FRESH_S = 30;
export function afterDrop(heard: number, before: number): { again: boolean; n: number } {
  const n = heard >= DROP_FRESH_S ? 1 : before + 1;
  return { again: n <= STATION_RETRIES, n };
}

export const phaseLabel: Record<Phase, string> = {
  idle: '',
  loading: 'Connecting…',
  playing: 'Playing',
  buffering: 'Loading…',
  paused: 'Paused',
  error: "Couldn't play",
};

// Native errors are technical; show a plain message and keep the detail for the small print.
export function friendlyError(raw: string | null | undefined, kind: ListenKind) {
  const r = (raw || '').toLowerCase();
  const network = /network|internet|offline|host|resolve|connect|timed out|unreachable/.test(r);
  // Library: anything but a connection problem means the SikhLive link is dead or moved; the person plays another one.
  // A link that never answers is not known to be gone: say it did not respond (C-3/C-4 tester).
  if (kind === 'library' && r === 'timeout') return 'This track is not responding. Try again, or play another one.';
  if (kind === 'library') return network ? "You're offline or the connection dropped. Check your internet and try again. Tracks saved for offline still play." : 'This track is not available just now. Try again later, or play another one.';
  const what = kind === 'radio' ? 'This stream' : 'This recording';
  if (r === 'timeout') return `${what} didn't start. Try again, or play another one.`;
  if (/network|internet|offline|host|resolve|connect|timed out|unreachable/.test(r)) return `${what} couldn't be reached. Check your internet connection and try again.`;
  if (/403|401|forbidden|unauthori/.test(r)) return `${what} cannot be played just now. Try again later.`;
  if (/404|not found|410/.test(r)) return `${what} was not found. Play another one, or try again later.`;
  if (/format|codec|unsupported|decod|source error|parser/.test(r)) return `${what} cannot be played on this phone. Play another one.`;
  return `${what} couldn't be played. Try again later.`;
}

// "12:05" style remaining time for the sleep timer.
export function formatRemaining(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, '0')}`;
}

// ---------- saved state ----------
export type Saved = { last: { key: string; kind: ListenKind; title: string; subtitle: string; at: number } | null; tab: ListenKind | null };
export const EMPTY_SAVED: Saved = { last: null, tab: null };

export function parseSaved(raw: string | null): Saved {
  try {
    const v = raw ? JSON.parse(raw) : null;
    const l = v && v.last;
    const last = l && typeof l.key === 'string' && KINDS.includes(l.kind) && typeof l.title === 'string'
      ? { key: l.key, kind: l.kind as ListenKind, title: l.title, subtitle: typeof l.subtitle === 'string' ? l.subtitle : '', at: Number(l.at) || 0 }
      : null;
    const tab = v && (v.tab === 'radio' || v.tab === 'kirtan') ? (v.tab as ListenKind) : null;
    return { last, tab };
  } catch {
    return EMPTY_SAVED;
  }
}

// The saved item only plays if it is still in the admin's content (a removed link never comes back).
export const resolveLast = (saved: Saved, items: ListenItem[]) => (saved.last ? items.find((i) => i.key === saved.last!.key) ?? null : null);
