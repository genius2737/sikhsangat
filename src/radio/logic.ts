// Radio (feat_radio): a list of plain station names that send the person to the station's own home.
// SikhNet and live Gurdwara rows open the SikhNet radio website in the phone's browser. The Amritvela
// row opens the Amritvela screen in this app (/amritvela), where the trust's YouTube channel plays in
// YouTube's official player: the screen passes in the ready-made group and screen address exported
// from src/amritvela/logic.ts, so they are never retyped here.
// The stations come from the dashboard's Radio stations list (content.radio, rows set to open the official page): each
// row opens its own page (a SikhNet station page, an SGPC live kirtan page) in the phone's browser, with credit. A group
// the dashboard has no rows for falls back to the built-in names below, which open the SikhNet radio page. A station is
// listed once (same link or same name), and rows the owner hid or marked needs review are left out.
// In-app play: a dashboard row with an official https stream (the address the station's own page publishes) plays in
// the app's shared player bar (src/listen/PlayerProvider.tsx), straight from the broadcaster; a row with no stream but
// an official embed player the broadcaster allows to be framed shows that player (src/listen/EmbedCard.tsx). Every
// other row keeps opening its own site. The addresses come only from the dashboard (content.radio), never from here.
// Nothing is scraped, proxied, downloaded, recorded or stored, and no text, logo or photo is copied: the names below
// are plain station names, the other words are our own.
// Plain TypeScript with no React Native imports, so `npm run test:radio` can load it in Node.

import { embedFor, isAllowedEmbed, resolveMedia } from '../links/embed.ts';
import { plainName, stationName } from '../links/videoWords.ts';
// The one rule for reading a sound quality off a station's name, shared with the Listen tab (no React imports there).
import { qualityOf, qualityRank } from '../listen/logic.ts';import type { RadioLinkRow } from '../amritvela/logic';
// Types only: this file has no runtime imports, so the tests load it alone. The words for in-app play are the same as
// PLAY_TEXT in src/listen/logic.ts (the tests check that they match).
import type { ListenItem } from '../listen/logic';
const PLAY_TEXT = { playsHere: 'Plays here', embedHere: 'Official player here', opensSite: 'Read the page here' } as const;
export const IN_APP_TEXT = PLAY_TEXT;
const sourceLine = (credit: string) => (credit ? `Source: ${credit}` : '');

// What the screen hands in from src/amritvela/logic.ts (RADIO_GROUP and SCREEN_HREF).
export type AmritvelaParts = {
  group: { title: string; rows: RadioLinkRow[] };
  href: string;
};

// The one web address this feature opens. It is SikhNet's own radio page, not a stream.
export const SIKHNET_RADIO_URL = 'https://play.sikhnet.com/radio';

export type RadioTarget = 'sikhnet' | 'amritvela' | 'web';
// url: the station's own page, for rows from the dashboard (the built-in rows open SIKHNET_RADIO_URL).
// stream / embed: the official https stream or embed player from the dashboard (src/listen/logic.ts linkPlay rules).
// qualities: the same station at each sound quality, best first (the row itself is the best); quality: '128 kbps'.
export type RadioRow = { about?: string; id: string; label: string; detail: string; note: string; target: RadioTarget; accessibilityLabel: string; region?: string; url?: string; gurmukhi?: string; stream?: string; embed?: string; credit?: string; qualities?: RadioRow[]; quality?: string };
export type RadioGroup = { id: string; title: string; rows: RadioRow[] };

// All words are our own, apart from the station names.
export const TEXT = {
  title: 'Radio',
  intro: 'Gurbani kirtan, katha, live Gurdwara channels and Punjabi radio. Tap a station to listen: every station here plays inside this app.',
  sikhnetNote: 'Plays on the SikhNet website.',
  sikhnetDetail: 'Opens SikhNet radio',
  continue: 'Continue',
  cancel: 'Not now',
  credit: 'Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them.',
  failedSikhnet: 'The browser could not be opened on this device. You can visit play.sikhnet.com/radio yourself.',
  sgpcTitle: 'SGPC Gurbani radio',
  sgpcNote: 'Plays on the SGPC website.',
  sgpcDetail: 'Opens the SGPC website',
  sgpcYoutubeNote: 'Plays SGPC’s live video, here in the app.',
  sgpcYoutubeDetail: 'Opens SGPC’s live video',
  otherTitle: 'More stations',
  otherNote: 'Plays on the station’s own website.',
  otherDetail: 'Opens the station’s website',
  off: 'Radio is not switched on in this version of the app.',
} as const;

export const SIKHNET_CHANNELS = [
  'All Gurbani Styles',
  'Western - Non Traditional',
  'Classical Raag',
  'Simran',
  'Sri Akhand Paath Sahib',
  'Siri Guru Granth Sahib in English',
  'The Classics',
  'Gurbani Katha - Punjabi',
  'Gurbani Katha - English',
  'Stories',
] as const;

export const GURDWARA_CHANNELS = [
  'Sri Harimandir Sahib',
  'Gurdwara Dukh Niwaran Sahib (Ludhiana)',
  'Takhat Sachkhand Sri Hazur Sahib',
  'Gurudwara Gupatsar Sahib',
  'Gurdwara Bangla Sahib',
  'Gurdwara Sis Ganj Sahib',
  'Dasmesh Darbar',
  'Dukh Nivaran Sahib (Surrey)',
  'Fremont',
  'Dashmesh Culture Center',
  'Guru Nanak Sikh Gurdwara',
  'Gurdwara San Jose',
  'Western Singh Sabha',
  'Sukh Sagar',
  'Hacienda De Guru Ram Das',
  'Singh Sabha Washington',
  'Singh Sabha Surrey',
  'Siri Guru Singh Sabha',
  'Ontario Khalsa Darbar',
  'Nanak Naam Jahaj',
  'El Sobrante',
  'Stockton Sikh Temple',
  'Sri Guru Singh Sabha Malton',
  'Guru Nanak Dwara',
  'Gurdwara Sahib West Sacramento',
  'Gurdwara Sahib Glenwood',
  'Sikh Community Gurdwara',
  'Gurdwara Singh Sabha',
  'Khalsa Care Foundation',
  'Sikh Temple Riverside',
  'Sikh DharamSal of San Antonio',
] as const;

// "Gurdwara Bangla Sahib" -> "gurdwara-bangla-sahib", for React keys.
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const sikhnetRow = (prefix: string, label: string): RadioRow => ({
  id: `${prefix}-${slug(label)}`,
  label,
  detail: TEXT.sikhnetDetail,
  note: TEXT.sikhnetNote,
  target: 'sikhnet',
  accessibilityLabel: `${label}. ${TEXT.sikhnetNote}`,
});

export const SIKHNET_GROUPS: RadioGroup[] = [
  { id: 'sikhnet', title: 'SikhNet channels', rows: SIKHNET_CHANNELS.map((n) => sikhnetRow('sikhnet', n)) },
  { id: 'gurdwara', title: 'Live Gurdwara channels', rows: GURDWARA_CHANNELS.map((n) => sikhnetRow('gurdwara', n)) },
];

// The third group, built from the Amritvela ready-made group.
export const amritvelaGroup = (a: AmritvelaParts): RadioGroup => ({
  id: 'amritvela',
  title: a.group.title,
  rows: a.group.rows.map((r) => ({ ...r, target: 'amritvela' as const })),
});

// The groups to show, in order, when the dashboard has no stations. The Amritvela group also follows feat_amritvela.
export function visibleGroups(a: AmritvelaParts, amritvelaOn: boolean): RadioGroup[] {
  return stationGroups([], a, amritvelaOn);
}

// ---------- stations from the dashboard (content.radio) ----------
// A row as the dashboard stores it (backend/listenseed.js RADIO_FIELDS).
export type StationRow = { id?: unknown; name?: unknown; name_gurmukhi?: unknown; kind?: unknown; url?: unknown; note?: unknown; credit?: unknown; status?: unknown; opens?: unknown; stream?: unknown; embed?: unknown; region?: unknown };
type GroupId = 'sgpc' | 'sikhnet' | 'gurdwara' | 'other' | 'amritvela';
const KIND_GROUP: Record<string, GroupId> = {
  'Official Gurbani radio': 'sgpc', 'SikhNet channel': 'sikhnet', 'Live Gurdwara channel': 'gurdwara', Other: 'other', Amritvela: 'amritvela',
};
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const isHttps = (u: string) => /^https:\/\/\S+$/i.test(u);
// Shown in the app: no status, or "shown". Same rule as isShown in backend/listenseed.js.
export const isShown = (r: StationRow | null | undefined) => !!r && !['hidden', 'needs review'].includes(str(r.status));
// Same station: the same link (scheme, "www.", case and trailing slash ignored) or the same name.
export const urlKey = (u: string) => u.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/[/#?]+$/, '');
export const nameKey = (n: string) => n.toLowerCase().normalize('NFC').replace(/[^a-z0-9\u0A00-\u0A7F]+/g, '');

function stationRow(g: Exclude<GroupId, 'amritvela'>, r: StationRow): RadioRow {
  const label = stationName(str(r.name));
  const place = plainName(str(r.note));
  const sikhnet = g === 'sikhnet' || g === 'gurdwara';
  // SGPC's live kirtan is on sgpc.net and on SGPC's own YouTube channel (moved here from the Kirtan library).
  const youtube = g === 'sgpc' && /^https:\/\/(www\.)?youtube\.com\//i.test(str(r.url));
  const note = sikhnet ? TEXT.sikhnetNote : youtube ? TEXT.sgpcYoutubeNote : g === 'sgpc' ? TEXT.sgpcNote : TEXT.otherNote;
  // A YouTube channel row plays the channel's live stream in YouTube's official player (src/links/embed.ts).
  const ytEmbed = youtube ? embedFor(str(r.url), { live: true })?.url || '' : '';
  // Every address goes through the one resolver (backend/mediaresolve.js; owner v5): a stream must be an https audio
  // stream, an embed must be one of the four allowed official players. Anything else is not played or framed.
  const st = resolveMedia(str(r.stream), { stream: 'any' });
  const stream = st.kind === 'native-audio' && st.https ? st.url : '', embed = !stream ? (isAllowedEmbed(str(r.embed)) ? str(r.embed) : ytEmbed) : '';
  const opens = stream ? PLAY_TEXT.playsHere : embed ? PLAY_TEXT.embedHere
    : sikhnet ? TEXT.sikhnetDetail : youtube ? TEXT.sgpcYoutubeDetail : g === 'sgpc' ? TEXT.sgpcDetail : g === 'other' ? PLAY_TEXT.opensSite : TEXT.otherDetail;
  const detail = (g === 'gurdwara' || g === 'other') && place ? `${place} · ${opens}` : opens;
  const gm = str(r.name_gurmukhi);
  const region = (REGIONS as readonly string[]).includes(str(r.region)) ? str(r.region) : '';
  return {
    id: str(r.id) || `${g}-${slug(label)}`, label, detail, note, target: sikhnet ? 'sikhnet' : 'web', url: str(r.url),
    ...(gm ? { gurmukhi: gm } : {}), ...(region ? { region } : {}), accessibilityLabel: `${label}. ${stream ? PLAY_TEXT.playsHere : embed ? PLAY_TEXT.embedHere : note}`,
    ...(stream ? { stream } : {}), ...(embed ? { embed } : {}), ...(str(r.credit) ? { credit: str(r.credit) } : {}),
  };
}

// The groups to show, in order: SGPC Gurbani radio, SikhNet channels, Live Gurdwara channels, more stations, Amritvela.
//   - SikhNet and Live Gurdwara: the dashboard's rows of that kind; if it has none at all (shown or not), the built-in names.
//   - SGPC and more stations: only from the dashboard.
//   - Amritvela: the ready-made row (it opens the in-app screen), unless the owner hid every Amritvela row; also feat_amritvela.
// Rows set to "in-app player" are licensed streams: they play on the Listen tab, not here.
export function stationGroups(rows: unknown, a: AmritvelaParts, amritvelaOn: boolean): RadioGroup[] {
  const all = (Array.isArray(rows) ? rows : []).filter((r): r is StationRow => !!r && typeof r === 'object');
  const ours = all.filter((r) => KIND_GROUP[str(r.kind)] && str(r.opens) === 'official page');
  const has = (g: GroupId) => ours.some((r) => KIND_GROUP[str(r.kind)] === g);
  const seenUrl = new Set<string>(), seenName = new Set<string>();
  const pick = (g: Exclude<GroupId, 'amritvela'>) => ours
    .filter((r) => KIND_GROUP[str(r.kind)] === g && isShown(r) && str(r.name) && isHttps(str(r.url)))
    .filter((r) => {
      const u = urlKey(str(r.url)), n = nameKey(str(r.name));
      if (seenUrl.has(u) || seenName.has(n)) return false;
      seenUrl.add(u); seenName.add(n);
      return true;
    })
    .map((r) => stationRow(g, r))
    // Owner, 30 Nov 2026: a station is listed only when it plays inside the app, in our player (an official https
    // stream) or its official player (an embed). A row with only a website is not shown; docs/RADIO.md lists them.
    .filter(playsHere);
  const merged = (g: Exclude<GroupId, 'amritvela'>) => mergeStationQualities(pick(g));
  const out: RadioGroup[] = [];
  const sgpc = merged('sgpc');
  if (sgpc.length) out.push({ id: 'sgpc', title: TEXT.sgpcTitle, rows: sgpc });
  for (const g of SIKHNET_GROUPS) {
    const id = g.id as 'sikhnet' | 'gurdwara';
    // The built-in names (used only while the dashboard has no rows of the kind) have no stream, so none is shown.
    const rowsOf = has(id) ? merged(id) : g.rows.filter(playsHere);
    if (rowsOf.length) out.push({ ...g, rows: rowsOf });
  }
  const other = merged('other');
  if (other.length) out.push({ id: 'other', title: TEXT.otherTitle, rows: other });
  const amritvelaRows = ours.filter((r) => KIND_GROUP[str(r.kind)] === 'amritvela');
  if (amritvelaOn && (!amritvelaRows.length || amritvelaRows.some(isShown))) out.push(amritvelaGroup(a));
  // about: what kind of station it is, so the search box finds "gurdwara" or "SGPC" as well as the name.
  return out.map((g) => ({ ...g, rows: g.rows.map((r) => ({ ...r, about: g.title })) }));
}

// One station listed once per sound quality ('SGPC Live Kirtan (24 kbps)', '(48 kbps)', '(128 kbps)') becomes one row
// named without the quality, starting on the best one, with every quality to choose inside it. Rows with no quality in
// their name, and a quality that is the only one of its station, stay as they are.
export function mergeStationQualities(rows: RadioRow[]): RadioRow[] {
  const groups = new Map<string, RadioRow[]>();
  const order: string[] = [];
  for (const r of rows) {
    const { base, quality } = qualityOf(r.label);
    const k = quality ? 'q|' + nameKey(base) : 'id|' + r.id;
    if (!groups.has(k)) { groups.set(k, []); order.push(k); }
    groups.get(k)!.push(quality ? { ...r, quality } : r);
  }
  return order.map((k) => {
    const g = groups.get(k)!;
    if (g.length < 2) { const { quality: _q, ...one } = g[0]; return one; }
    const best = [...g].sort((a, b) => qualityRank(b.quality || '') - qualityRank(a.quality || ''));
    const base = qualityOf(best[0].label).base;
    return { ...best[0], label: base, accessibilityLabel: `${base}. ${best[0].stream ? PLAY_TEXT.playsHere : PLAY_TEXT.embedHere}. ${g.length} sound qualities`, qualities: best };
  });
}
// A station's own id or the id of any of its qualities (a station saved or played before the qualities were merged).
export const stationIds = (r: RadioRow): string[] => [...new Set([r.id, ...(r.qualities || []).map((q) => q.id)])];
// The quality to play: the one chosen for this station, else the station's own (best) one.
export const pickedQuality = (r: RadioRow, chosenId: string | undefined): RadioRow => r.qualities?.find((q) => q.id === chosenId) ?? r;
export const favIdsOf = (favorites: string[]): string[] => favorites.filter((k) => k.startsWith(FAV_PREFIX)).map((k) => k.slice(FAV_PREFIX.length));
// The favourite key a station's heart reads and writes: the id it was saved under (perhaps one quality's, saved before
// the qualities were merged), else the station's own, so a saved station shows as saved and is never saved twice.
export const stationFavKey = (r: RadioRow, favIds: string[]): string => FAV_PREFIX + (stationIds(r).find((id) => favIds.includes(id)) ?? r.id);
// The same for a row of the Listen tab, whose qualities are links of their own.
export const stationSaveKey = (r: { id: string; qualities?: { id: string }[] }, favorites: string[]): string => {
  const ids = [r.id, ...(r.qualities ?? []).map((q) => q.id)];
  return FAV_PREFIX + (ids.find((id) => favorites.includes(FAV_PREFIX + id)) ?? r.id);
};
// The id of the station's quality that the player has loaded now (any state), if any.
export const loadedQuality = (r: RadioRow, currentKey: string | undefined): string | undefined =>
  currentKey ? [r, ...(r.qualities || [])].find((q) => stationItem(q)?.key === currentKey)?.id : undefined;

// True when the row plays inside the app: our player (https stream) or the station's official embed player.
export const playsHere = (row: RadioRow) => !!(row.stream || row.embed);

// Who provides what is listed, for the credit card.
export function creditText(groups: RadioGroup[]): string {
  const ids = new Set(groups.map((g) => g.id));
  if (!ids.has('sgpc') && !ids.has('other')) return TEXT.credit;
  const who = [ids.has('sikhnet') || ids.has('gurdwara') ? 'SikhNet' : '', ids.has('sgpc') ? 'the SGPC (Shiromani Gurdwara Parbandhak Committee)' : '',
    ids.has('amritvela') ? 'Amritvela Trust' : '', ids.has('other') ? 'the stations named on each row' : ''].filter(Boolean);
  const list = who.length > 1 ? `${who.slice(0, -1).join(', ')} and ${who[who.length - 1]}` : who[0];
  return `Radio is provided by ${list}. We are not affiliated with them.`;
}

// ---------- Regions, kinds, favourites and Recently played (feat_radio_regions, off by default) ----------
// The region comes only from the dashboard (the Region field on a station, checked by the server against REGIONS); a
// station with none is listed under Worldwide. The kind is read from the station's own name. Favourites are saved in the
// app's Saved list as "radio:<id>"; Recently played keeps the last 10 stations played on this device only.
export const REGIONS = ['India', 'Canada', 'UK', 'USA', 'Australia'] as const;
export const WORLDWIDE = 'Worldwide';
export type RadioKind = 'kirtan' | 'katha' | 'simran';
export const KINDS: { id: RadioKind; label: string }[] = [{ id: 'kirtan', label: 'Kirtan' }, { id: 'katha', label: 'Katha' }, { id: 'simran', label: 'Simran' }];
export const RECENT_MAX = 10;
export const RECENT_KEY = 'sangat-saathi:radio-recent';
export const FAV_PREFIX = 'radio:';
export const REGION_TEXT = {
  favourites: 'Saved stations', recent: 'Recently played', all: 'All', kindLabel: 'Kind',
  empty: 'No stations of this kind yet.', star: 'Save', unstar: 'Remove from Saved',
} as const;

export function stationKind(row: Pick<RadioRow, 'label' | 'gurmukhi'>): RadioKind {
  const n = `${row.label} ${row.gurmukhi || ''}`;
  if (/katha|stories|\u0A15\u0A25\u0A3E/i.test(n)) return 'katha';
  if (/simran|\u0A38\u0A3F\u0A2E\u0A30\u0A28/i.test(n)) return 'simran';
  return 'kirtan';
}

const playable = (rows: RadioRow[]) => rows.filter((r) => r.target !== 'amritvela');
export const allStations = (groups: RadioGroup[]): RadioRow[] => playable(groups.flatMap((g) => g.rows));

// Stations by region (REGIONS order, then Worldwide), favourites first inside each, only of the chosen kind. The
// Amritvela row opens an app screen, not a station, so it keeps its own group at the end. A region with no match is left out.
export function regionGroups(groups: RadioGroup[], favIds: string[], kind: RadioKind | 'all'): RadioGroup[] {
  const fav = new Set(favIds);
  const out: RadioGroup[] = [];
  const stations = allStations(groups).filter((r) => kind === 'all' || stationKind(r) === kind);
  for (const name of [...REGIONS, WORLDWIDE]) {
    const isFav = (r: RadioRow) => stationIds(r).some((id) => fav.has(id));
    const rows = stations.filter((r) => (r.region || WORLDWIDE) === name).sort((a, b) => Number(isFav(b)) - Number(isFav(a)));
    if (rows.length) out.push({ id: `region-${slug(name)}`, title: name, rows });
  }
  return [...out, ...groups.filter((g) => g.id === 'amritvela' && kind === 'all')];
}

export const favouriteRows = (groups: RadioGroup[], favIds: string[]): RadioRow[] => {
  const fav = new Set(favIds);
  return allStations(groups).filter((r) => stationIds(r).some((id) => fav.has(id)));
};

// The saved list of recent station ids: strings only, no repeats, newest first, at most RECENT_MAX.
export const cleanRecent = (raw: unknown): string[] => [...new Set((Array.isArray(raw) ? raw : []).filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length < 200))].slice(0, RECENT_MAX);
export const pushRecent = (list: string[], id: string): string[] => cleanRecent([id, ...list]);
// Recent ids as rows still listed (a station the owner has since hidden is dropped).
export const recentRows = (groups: RadioGroup[], ids: string[]): RadioRow[] => {
  const by = new Map(allStations(groups).flatMap((r) => stationIds(r).map((id) => [id, r] as const)));
  return [...new Set(ids.map((id) => by.get(id)).filter((r): r is RadioRow => !!r))];
};

// Plain names in place of "128 kbps": the list is best first (src/listen/logic.ts mergeQualities).
export const qualityWords = (at: number, of: number) => (at === 0 ? 'Best sound' : at === of - 1 ? 'Uses the least internet' : 'Uses less internet');

// The line under a station's name without what the play mark beside it already says ("Surrey, BC, Canada").
export const aboutStation = (detail: string): string => detail.split(' · ').filter((x) => x !== PLAY_TEXT.playsHere && x !== PLAY_TEXT.embedHere).join(' · ');

// Where a tap goes. The Amritvela row goes straight to the in-app Amritvela screen (no note: the person stays in this
// app). A row with an official stream plays it in the app's player bar; one with an official embed player shows it.
// Other rows first show their note, then open the station's own site.
export function rowAction(row: RadioRow, a: AmritvelaParts): { screen: string } | { play: ListenItem } | { embed: string } | { note: string } {
  if (row.target === 'amritvela') return { screen: a.href };
  const it = stationItem(row);
  if (it) return { play: it };
  if (row.embed) return { embed: row.embed };
  return { note: row.note };
}

// A row with an official stream, as an item for the shared player (same key as the Listen tab's, so the two screens
// show the same station as playing). page: the station's own site, for Open on site; report: for the failure count.
export function stationItem(row: RadioRow): ListenItem | null {
  if (!row.stream || !isHttps(row.stream) || !row.url) return null;
  return {
    key: `radio-stream:${row.id}`, id: row.id, kind: 'radio', title: row.label, artist: '', theme: '', note: row.gurmukhi || 'Live radio',
    ...(row.gurmukhi ? { gurmukhi: row.gurmukhi } : {}),
    url: row.stream, license: '', page: row.url, credit: sourceLine(row.credit || ''), report: { list: 'radio', id: row.id },
  };
}

// (openRow and failedText, which opened a station's website, were removed on 30 Nov 2026: only stations that play
// inside the app are listed now.)

// ---------- Volume on Radio (feat_radio_volume, off by default) ----------
// 'bar': an https stream plays in the app's shared player, so the app's own Volume (src/listen/VolumeControl.tsx) is shown
// on this screen too. 'youtube': a YouTube embed on the web is set through YouTube's own player API (postMessage). 'own':
// any other station embed (SoundCloud, Spotify, Apple Music, or YouTube on a phone) has no volume the app can reach, so the
// screen says so and the provider's own control stays. 'none': the switch is off, or the row plays nothing here.
export type RadioVolumeMode = 'none' | 'bar' | 'youtube' | 'own';
export function radioVolumeMode(flagOn: boolean, row: Pick<RadioRow, 'stream' | 'embed'>, os: string): RadioVolumeMode {
  if (!flagOn) return 'none';
  if (row.stream) return 'bar';
  if (!row.embed) return 'none';
  return os === 'web' && /^https:\/\/www\.youtube-nocookie\.com\/embed\//.test(row.embed) ? 'youtube' : 'own';
}
// A channel's live stream in YouTube's player (it can be off the air), not one recording.
export const isLiveEmbed = (url: string) => /^https:\/\/www\.youtube(-nocookie)?\.com\/embed\/live_stream\?/.test(url);
// The same embed address with YouTube's player API switched on (needed to set its volume); nothing else changes.
export const withJsApi = (url: string) => (/[?&]enablejsapi=1\b/.test(url) ? url : url + (url.includes('?') ? '&' : '?') + 'enablejsapi=1');
// What YouTube's frame accepts to set its volume (0-100).
export const youtubeVolumeMessage = (level: number) => JSON.stringify({ event: 'command', func: 'setVolume', args: [Math.max(0, Math.min(100, Math.round(level)))] });
export const youtubeListenMessage = () => JSON.stringify({ event: 'listening', id: 1, channel: 'widget' });
export const RADIO_VOLUME_TEXT = {
  own: "This station's player has its own volume control. The app's Volume does not reach it here: use the player's control or your phone's buttons.",
};
