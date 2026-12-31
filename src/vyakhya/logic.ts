// Vyakhya (feat_vyakhya): katha of each Nitnem bani and of Guru Granth Sahib by Ang range, linked from its source.
// We are a mediator. Every item is a link with its speaker and source named:
//   - audio with a direct audio address streams in the app's one shared player (never downloaded, stored or proxied);
//   - audio on a page (an album or playlist) opens in the source's own player, in the browser;
//   - written vyakhya is only a link to the source's own page for that Ang. Its text is never copied or shown here.
// No meanings of our own are written anywhere. Nothing autoplays: playing always starts from a tap.
// Plain TypeScript with no React Native imports, so `npm run test:vyakhya` can load it in Node.
// SECTIONS and NITNEM_ANGS are a copy of backend/vyakhya.js; the test checks that the two match.

import type { ListenItem } from '../listen/logic';
// The one style for a person's name (title, name, place in brackets ending in Wale; no 'Ji'), as on the Kirtan library.
import { shownName } from '../../backend/ragidisplay.js';

export type Scope = 'bani' | 'ang';
export type Lang = 'pa' | 'hi' | 'en';
export type VyakhyaItem = {
  id: string;
  scope: Scope;
  baniId: number | null;
  angFrom: number | null;
  angTo: number | null;
  title: string;
  speaker: string;
  language: Lang;
  kind: 'audio' | 'text';
  url: string;
  source: string;
  sourceUrl: string;
  checked: boolean;
};
export type VyakhyaSource = { name: string; kind: string; url: string };

export const LAST_ANG = 1430;
export const LANGUAGES: Lang[] = ['pa', 'hi', 'en'];
export const LANGUAGE_LABEL: Record<Lang, string> = { pa: 'Punjabi', hi: 'Hindi', en: 'English' };
export const ALL = 'All';

// Guru Granth Sahib in Ang ranges (raag boundaries checked against BaniDB, see backend/vyakhya.js).
export const SECTIONS = [
  { id: 'japji', title: 'Japji Sahib', from: 1, to: 8 },
  { id: 'so-dar', title: 'So Dar, So Purakh (Rehras)', from: 8, to: 12 },
  { id: 'sohila', title: 'Sohila', from: 12, to: 13 },
  { id: 'sri', title: 'Sri Raag', from: 14, to: 93 },
  { id: 'majh', title: 'Raag Majh', from: 94, to: 150 },
  { id: 'gauri', title: 'Raag Gauri', from: 151, to: 346 },
  { id: 'asa', title: 'Raag Asa', from: 347, to: 488 },
  { id: 'gujri', title: 'Raag Gujri', from: 489, to: 526 },
  { id: 'devgandhari', title: 'Raag Devgandhari', from: 527, to: 536 },
  { id: 'bihagra', title: 'Raag Bihagra', from: 537, to: 556 },
  { id: 'vadhans', title: 'Raag Vadhans', from: 557, to: 594 },
  { id: 'sorath', title: 'Raag Sorath', from: 595, to: 659 },
  { id: 'dhanasari', title: 'Raag Dhanasari', from: 660, to: 695 },
  { id: 'jaitsri', title: 'Raag Jaitsri', from: 696, to: 710 },
  { id: 'todi', title: 'Raag Todi', from: 711, to: 718 },
  { id: 'bairari', title: 'Raag Bairari', from: 719, to: 720 },
  { id: 'tilang', title: 'Raag Tilang', from: 721, to: 727 },
  { id: 'suhi', title: 'Raag Suhi', from: 728, to: 794 },
  { id: 'bilaval', title: 'Raag Bilaval', from: 795, to: 858 },
  { id: 'gond', title: 'Raag Gond', from: 859, to: 875 },
  { id: 'ramkali', title: 'Raag Ramkali', from: 876, to: 974 },
  { id: 'nat', title: 'Raag Nat Narayan', from: 975, to: 983 },
  { id: 'mali-gaura', title: 'Raag Mali Gaura', from: 984, to: 988 },
  { id: 'maru', title: 'Raag Maru', from: 989, to: 1106 },
  { id: 'tukhari', title: 'Raag Tukhari', from: 1107, to: 1117 },
  { id: 'kedara', title: 'Raag Kedara', from: 1118, to: 1124 },
  { id: 'bhairao', title: 'Raag Bhairao', from: 1125, to: 1167 },
  { id: 'basant', title: 'Raag Basant', from: 1168, to: 1196 },
  { id: 'sarang', title: 'Raag Sarang', from: 1197, to: 1253 },
  { id: 'malar', title: 'Raag Malar', from: 1254, to: 1293 },
  { id: 'kanara', title: 'Raag Kanara', from: 1294, to: 1318 },
  { id: 'kalyan', title: 'Raag Kalyan', from: 1319, to: 1326 },
  { id: 'prabhati', title: 'Raag Prabhati', from: 1327, to: 1351 },
  { id: 'jaijavanti', title: 'Raag Jaijavanti', from: 1352, to: 1353 },
  { id: 'saloks', title: 'Saloks, Savaiye and Mundavani', from: 1353, to: 1430 },
] as const;
export type Section = (typeof SECTIONS)[number];

// Where each Nitnem bani that is in Guru Granth Sahib sits (the others are from Sri Dasam Granth Sahib).
export const NITNEM_ANGS: Record<number, [number, number]> = { 2: [1, 8], 10: [917, 922], 21: [8, 12], 23: [12, 13] };

// All words the screens show, apart from titles, speaker and source names. Our own words; no meanings.
export const TEXT = {
  screenTitle: 'Vyakhya',
  intro: 'Every bani and every part of Guru Granth Sahib, explained. Choose one to listen or read.',
  modePath: 'Paath only',
  modeVyakhya: 'Paath with vyakhya',
  modeHint: 'Hear the bani, then its katha, one after the other.',
  listen: 'Listen to vyakhya',
  listenPathFirst: 'Listen: paath, then vyakhya',
  pathNone: 'No recording of this paath is listed, so the katha plays on its own. You can read the paath above first.',
  opensSource: 'Opens in the source\'s own player',
  readWritten: 'Read the written vyakhya',
  noneHere: 'No vyakhya is listed for this yet. The list grows as sources are added and checked.',
  noneFilter: 'Nothing matches these filters. Try All.',
  speaker: 'Speaker',
  language: 'Language',
  next: 'Play next',
  partsHere: 'Parts listed here: {n}. The source may have more.',
  resumeAt: 'Resume at',
  notChecked: 'Not yet checked by a granthi', // a developer note: shown with ?debug=1 only (src/debug.ts)
  credit: 'Vyakhya is shared by its sources, named on each item. We only link to them and are not affiliated with them.',
  off: 'Vyakhya is not switched on in this version of the app.',
  failedOpen: 'The browser could not be opened on this device.',
  banis: 'Nitnem banis',
  angs: 'Guru Granth Sahib by Ang',
  forAng: (ang: number) => `Vyakhya for Ang ${ang}`,
} as const;

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : v == null ? '' : String(v).trim());
const num = (v: unknown) => { const s = str(v); return /^\d{1,4}$/.test(s) ? Number(s) : null; };
const https = (u: string) => /^https:\/\/\S+$/i.test(u);

// A direct audio file plays in the app's player; any other link opens the source's own page.
// Keep in step with isDirectAudio in backend/vyakhya.js.
export const isDirectAudio = (url: string) => /^https:\/\/[^\s]+\.(mp3|m4a|aac|ogg|opus|wav)(\?[^\s]*)?$/i.test(url);
export const playsInApp = (it: VyakhyaItem) => it.kind === 'audio' && isDirectAudio(it.url);

// The Angs a recording's own title names, in the archive's numbered form ('00035 Ang 0026 to Ang 0027 - ...'); null for
// any other title. The title wins over the Angs a row was saved with. Keep in step with angsOfTitle in backend/vyakhya.js.
export function angsOfTitle(title: string): [number, number] | null {
  const m = /^\d{4,6}\s+Ang\s+0*(\d{1,4})(?:\s+to\s+(?:Ang\s+)?0*(\d{1,4}))?\s+-/i.exec(title.trim());
  if (!m) return null;
  const from = Number(m[1]), to = Number(m[2] || m[1]);
  return from >= 1 && to <= LAST_ANG && from <= to ? [from, to] : null;
}

// Rows from the server (or the bundled seed): bad rows are dropped, hidden ones and rows of hidden sources too
// (the server already leaves them out; the bundled seed still has every row).
export function cleanItems(rows: unknown, sources: unknown): VyakhyaItem[] {
  if (!Array.isArray(rows)) return [];
  const src = Array.isArray(sources) ? sources.filter((s) => s && typeof s === 'object') as Record<string, unknown>[] : [];
  const same = (a: unknown, b: unknown) => str(a).toLowerCase() === str(b).toLowerCase();
  const out: VyakhyaItem[] = [];
  rows.forEach((r: any, i) => {
    if (!r || typeof r !== 'object') return;
    if (str(r.status) === 'hidden') return;
    const s = src.find((x) => same(x.name, r.source));
    if (s && str(s.hidden) === 'yes') return;
    const scope = r.scope === 'bani' || r.scope === 'ang' ? (r.scope as Scope) : null;
    const kind = r.kind === 'audio' || r.kind === 'text' ? r.kind : null;
    const url = str(r.url), title = str(r.title), speaker = speakerName(str(r.speaker)), source = str(r.source);
    if (!scope || !kind || !title || !speaker || !source || !https(url.replace(/\{ang4?\}/g, '1'))) return;
    const own = scope === 'ang' && kind === 'audio' ? angsOfTitle(title) : null;
    const baniId = num(r.baniId), angFrom = own ? own[0] : num(r.angFrom), angTo = own ? own[1] : num(r.angTo);
    if (scope === 'bani' && !baniId) return;
    if (scope === 'ang' && (!angFrom || !angTo || angFrom > angTo || angTo > LAST_ANG)) return;
    const language = (LANGUAGES as string[]).includes(str(r.language)) ? (str(r.language) as Lang) : 'pa';
    const sourceUrl = str(r.sourceUrl) || (s ? str(s.url) : '');
    out.push({
      id: str(r.id) || `row${i}`, scope, baniId: scope === 'bani' ? baniId : null, angFrom: scope === 'ang' ? angFrom : null, angTo: scope === 'ang' ? angTo : null,
      title, speaker, language, kind, url, source, sourceUrl: https(sourceUrl) ? sourceUrl : '', checked: str(r.checked) === 'yes' || str(r.status) === 'checked',
    });
  });
  return out;
}

// ---------- which items belong where ----------
export const forBani = (items: VyakhyaItem[], baniId: number) => items.filter((i) => i.scope === 'bani' && i.baniId === baniId);
export const forAng = (items: VyakhyaItem[], ang: number) => items.filter((i) => i.scope === 'ang' && i.angFrom! <= ang && i.angTo! >= ang);
export const forRange = (items: VyakhyaItem[], from: number, to: number) => items.filter((i) => i.scope === 'ang' && i.angFrom! <= to && i.angTo! >= from);
export const sectionOf = (ang: number) => SECTIONS.find((s) => ang >= s.from && ang <= s.to) ?? null;

// The link for an item at one Ang: {ang} becomes the Ang number, {ang4} four digits (Darpan's own page for that Ang).
export function linkFor(it: VyakhyaItem, ang?: number | null) {
  const a = ang && ang >= 1 && ang <= LAST_ANG ? ang : it.angFrom ?? 1;
  return it.url.replace(/\{ang4\}/g, String(a).padStart(4, '0')).replace(/\{ang\}/g, String(a));
}

// A topic is what the Vyakhya screen lists: a Nitnem bani or an Ang range. Its key goes in the screen's address.
export type Topic = { key: string; title: string; detail: string; baniId: number | null; from: number | null; to: number | null };
// `tr` turns the page's own words into the app language (ct of src/chrome/useChrome.ts); titles of banis and raags are kept.
export type Tr = (en: string, values?: Record<string, string | number>) => string;
const plain: Tr = (en, v = {}) => en.replace(/\{(\w+)\}/g, (m, k) => (k in v ? String(v[k]) : m));
const angs = (from: number, to: number, tr: Tr) => tr('Ang {from} to {to}', { from, to });
export const baniTopic = (b: { id: number; title: string }, tr: Tr = plain): Topic => {
  const a = NITNEM_ANGS[b.id];
  return { key: `bani:${b.id}`, title: b.title, detail: a ? angs(a[0], a[1], tr) : tr('Sri Dasam Granth Sahib'), baniId: b.id, from: null, to: null };
};
export const sectionTopic = (s: Section, tr: Tr = plain): Topic => ({ key: `ang:${s.from}-${s.to}`, title: s.title, detail: angs(s.from, s.to, tr), baniId: null, from: s.from, to: s.to });
export const angTopic = (ang: number, tr: Tr = plain): Topic => ({ key: `ang:${ang}-${ang}`, title: tr('Ang {n}', { n: ang }), detail: sectionOf(ang)?.title ?? '', baniId: null, from: ang, to: ang });
export function parseTopic(key: string, banis: { id: number; title: string }[], tr: Tr = plain): Topic | null {
  const b = /^bani:(\d{1,4})$/.exec(key);
  if (b) { const x = banis.find((n) => n.id === Number(b[1])); return x ? baniTopic(x, tr) : null; }
  const a = /^ang:(\d{1,4})-(\d{1,4})$/.exec(key);
  if (!a) return null;
  const from = Number(a[1]), to = Number(a[2]);
  if (from < 1 || to > LAST_ANG || from > to) return null;
  if (from === to) return angTopic(from, tr);
  const s = SECTIONS.find((x) => x.from === from && x.to === to);
  return s ? sectionTopic(s, tr) : { key, title: angs(from, to, tr), detail: '', baniId: null, from, to };
}
export const itemsFor = (items: VyakhyaItem[], t: Topic) =>
  t.baniId != null ? forBani(items, t.baniId) : t.from === t.to ? forAng(items, t.from!) : forRange(items, t.from!, t.to!);

// ---------- filters ----------
// One person once. A name's key drops case, punctuation, 'Ji' and the 'Wale' after a place, but keeps the place: two
// people with the same name from different places ('Bhai X Singh (Ludhiane Wale)', 'Bhai X Singh (Delhi Wale)') stay
// two people, and a bare name is not assumed to be one of them (backend/scripts/seed-vyakhya.js keeps the same rule).
const PLACE_WORDS = new Set(['wale', 'vale', 'waale', 'vaale', 'wala', 'vala', 'walae', 'valae']);
const nameWords = (s: string) => s.normalize('NFC').toLocaleLowerCase().replace(/[^\p{L}\p{N}\s]/gu, ' ').split(/\s+/).filter((w) => w && w !== 'ji' && !PLACE_WORDS.has(w)).join(' ');
// The spellings the sources use for one known person, by key. Giani Thakur Singh is 'Giani Thakur Singh Ji' on
// SikhLive.com, 'Giani Thakur Singh' on SikhNet Play and 'Giani Thakur Singh (Patiala wale)' on Gurmat Veechar (the
// same katha of the same Giani; review, 14 Dec 2026).
const SAME_PERSON: Record<string, string> = { 'giani thakur singh': 'giani thakur singh patiala' };
export const speakerKey = (s: string) => { const k = nameWords(s); return SAME_PERSON[k] ?? k; };
// The name a speaker is shown by: one name for a person in SAME_PERSON; any other name takes the Kirtan library's
// style (backend/ragidisplay.js), or stays as it came when that style cannot read it.
export const SPEAKER_NAMES: Record<string, string> = {
  'giani thakur singh patiala': 'Giani Thakur Singh (Patiala Wale)',
};
export const speakerName = (raw: string) => {
  const s = raw.replace(/\s+/g, ' ').trim();
  return SPEAKER_NAMES[speakerKey(s)] || shownName(s) || s;
};
export const speakers = (items: VyakhyaItem[]) => {
  const byKey = new Map<string, string>();
  for (const i of items) {
    const k = speakerKey(i.speaker), name = speakerName(i.speaker), have = byKey.get(k);
    if (!have || (!SPEAKER_NAMES[k] && name.length < have.length)) byKey.set(k, name);
  }
  return [...byKey.values()].sort((a, b) => a.localeCompare(b));
};
export const languages = (items: VyakhyaItem[]) => LANGUAGES.filter((l) => items.some((i) => i.language === l));
export const filterItems = (items: VyakhyaItem[], f: { language?: string; speaker?: string }) =>
  items.filter((i) => (!f.language || f.language === ALL || i.language === f.language) && (!f.speaker || f.speaker === ALL || speakerKey(i.speaker) === speakerKey(f.speaker)));

// Counts for a row of the Vyakhya screen, after the filters.
export function topicCounts(items: VyakhyaItem[], t: Topic, f: { language?: string; speaker?: string } = {}) {
  const list = filterItems(itemsFor(items, t), f);
  return { audio: list.filter((i) => i.kind === 'audio').length, text: list.filter((i) => i.kind === 'text').length };
}
export const countLabel = (c: { audio: number; text: number }, tr: Tr = plain) =>
  !c.audio && !c.text ? tr('None listed yet') : [c.audio ? tr('{n} katha', { n: c.audio }) : '', c.text ? tr('written') : ''].filter(Boolean).join(' · ');

// ---------- series and the player ----------
// One speaker's recordings from one source, in the source's own numbering (01, 02, ... sorted as numbers).
export type Series = { key: string; speaker: string; source: string; sourceUrl: string; language: Lang; items: VyakhyaItem[] };
export function seriesOf(items: VyakhyaItem[]): Series[] {
  const out = new Map<string, Series>();
  for (const it of items.filter(playsInApp)) {
    // One person once: spellings of the same name (speakerKey) are one series per source.
    const key = `${speakerKey(it.speaker)}\u0000${it.source.toLowerCase()}`;
    const s = out.get(key) ?? { key, speaker: speakerName(it.speaker), source: it.source, sourceUrl: it.sourceUrl, language: it.language, items: [] };
    s.items.push(it);
    out.set(key, s);
  }
  // Ang order first (for a range), then the source's numbering. Series keep the order the source rows came in.
  for (const s of out.values()) s.items.sort((a, b) => (a.angFrom ?? 0) - (b.angFrom ?? 0) || a.title.localeCompare(b.title, 'en', { numeric: true }));
  return [...out.values()];
}
// A long series shows its first parts, always with the one to play next, and a button for the rest.
export const PARTS_SHOWN = 5;
export const partsShown = (count: number, start: number, all: boolean) => (all || count <= PARTS_SHOWN + 1 ? count : Math.min(count, Math.max(PARTS_SHOWN, start + 2)));
// The speaker picker: a person with recordings from two sources is two choices, so each says its source.
export const seriesLabel = (s: Series, all: Series[]) =>
  all.some((o) => o !== s && speakerKey(o.speaker) === speakerKey(s.speaker)) ? `${s.speaker} · ${s.source}` : s.speaker;
// The series chosen for a topic: saved as the series key (older versions saved the speaker's name), else the first.
export const pickSeries = (all: Series[], picked: string | undefined): Series | null =>
  (picked ? all.find((x) => x.key === picked) ?? all.find((x) => speakerKey(x.speaker) === speakerKey(picked)) : undefined) ?? all[0] ?? null;
// Recordings that open the source's own player (album and playlist pages).
export const pageAudio = (items: VyakhyaItem[]) => items.filter((i) => i.kind === 'audio' && !isDirectAudio(i.url));
export const written = (items: VyakhyaItem[]) => items.filter((i) => i.kind === 'text');

// Who speaks. Where it comes from is on the Credits page (owner, 29 Dec 2026).
export const creditLine = (it: { speaker: string; source: string }) => it.speaker || it.source;
export const playKey = (it: VyakhyaItem) => `vyakhya:${it.id}`;

// The shared player's item. The credit names the speaker and source on the player and the lock screen.
export const toListenItem = (it: VyakhyaItem): ListenItem => ({
  key: playKey(it), id: it.id, kind: 'vyakhya', title: it.title, artist: it.speaker, theme: it.source, note: '',
  url: it.url, license: '', page: it.sourceUrl || undefined, credit: `Katha by ${it.speaker}. Source: ${it.source}${it.sourceUrl ? ` (${it.sourceUrl.replace(/^https:\/\//, '')})` : ''}.`,
});

// Paath with vyakhya: the path's recording first (when one is listed), then the chosen series from `start` on.
export function queueFor(series: Series, start = 0, path?: ListenItem | null): ListenItem[] {
  const rest = series.items.slice(Math.max(0, start)).map(toListenItem);
  return path ? [path, ...rest] : rest;
}

// ---------- remembered on the phone: the mode, the speaker per topic and where each recording was left ----------
export type Mode = 'path' | 'vyakhya';
export type Saved = { mode: Mode; speaker: Record<string, string>; pos: Record<string, { at: number; of: number; t: number }> };
export const EMPTY: Saved = { mode: 'path', speaker: {}, pos: {} };
export const STORE_KEY = 'sangat-saathi:vyakhya:v1';
const MAX_POS = 200; // the katha and the 143 of Sehaj Paath together, the latest kept
export const SEHAJ_KEY = 'sehaj:'; // how the keys of the Sehaj Paath recordings begin (src/sehajpaath/logic.ts)
// Resume only from a real spot: past the first few seconds and not in the last stretch.
export const RESUME_MIN_S = 10;
export const RESUME_END_S = 20;

export function parseSaved(raw: string | null): Saved {
  try {
    const v = raw ? JSON.parse(raw) : null;
    if (!v || typeof v !== 'object') return EMPTY;
    const speaker: Record<string, string> = {};
    if (v.speaker && typeof v.speaker === 'object') for (const [k, s] of Object.entries(v.speaker)) if (typeof s === 'string' && s.length < 200) speaker[k] = s;
    const pos: Saved['pos'] = {};
    if (v.pos && typeof v.pos === 'object') {
      for (const [k, p] of Object.entries(v.pos as Record<string, any>)) {
        if (p && Number.isFinite(p.at) && p.at >= 0 && Number.isFinite(p.of) && Number.isFinite(p.t)) pos[k] = { at: p.at, of: p.of, t: p.t };
      }
    }
    return { mode: v.mode === 'vyakhya' ? 'vyakhya' : 'path', speaker, pos };
  } catch {
    return EMPTY;
  }
}
// Remember a spot; a finished recording (or one barely begun) is forgotten. Only the latest MAX_POS are kept.
export function withPosition(s: Saved, key: string, at: number, of: number, now = Date.now()): Saved {
  const pos = { ...s.pos };
  if (at < RESUME_MIN_S || (of > 0 && at > of - RESUME_END_S)) delete pos[key];
  else pos[key] = { at: Math.floor(at), of: Math.floor(of), t: now };
  const keys = Object.keys(pos);
  if (keys.length > MAX_POS) keys.sort((a, b) => pos[a].t - pos[b].t).slice(0, keys.length - MAX_POS).forEach((k) => delete pos[k]);
  return { ...s, pos };
}
// The recording left last among those whose key begins so, or null.
export function lastLeft(s: Saved, begins: string): string | null {
  let best: string | null = null;
  for (const [k, p] of Object.entries(s.pos)) if (k.startsWith(begins) && (!best || p.t > s.pos[best].t)) best = k;
  return best;
}
export const resumeAt = (s: Saved, key: string) => s.pos[key]?.at ?? 0;
// The series item to start from: the most recently left one with a saved spot, else the first.
export function startIndex(s: Saved, series: Series) {
  let best = -1, t = -1;
  series.items.forEach((it, i) => { const p = s.pos[playKey(it)]; if (p && p.t > t) { t = p.t; best = i; } });
  return best < 0 ? 0 : best;
}
export const clock = (sec: number) => { const n = Math.max(0, Math.floor(sec)); const h = Math.floor(n / 3600), m = Math.floor((n % 3600) / 60), s = n % 60; return h ? `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}` : `${m}:${String(s).padStart(2, '0')}`; };
