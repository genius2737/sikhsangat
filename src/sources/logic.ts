// Granths and Banis (feat_sources): pure helpers. No React Native imports, so `node src/sources/logic.test.mjs` runs them.
// Every text comes from the public BaniDB API (https://api.banidb.com/v2) at reading time; this file only knows ids,
// page ranges and folder names. Shapes were checked against the live API on 2026-11-20 (scripts/sources/check-sources.mjs).
//   /sources                          -> { rows: [{ SourceID, SourceUnicode, SourceEnglish }] }
//   /angs/:page/:source               -> { source, count, navigation: { previous, next }, page: [line] }   (G, D, B, S, and page 0 of N and R)
//   /shabads/:id                      -> { shabadInfo: { source, writer }, navigation: { previous, next }, verses: [line] }
//   /banis, /banis/:id                -> [{ ID, token, gurmukhiUni, transliterations }], { baniInfo: { source }, verses: [{ header, existsSGPC, ..., verse: line }] }
//   /amritkeertan, /amritkeertan/index/:header -> { headers }, { header, index: [{ ShabadID, GurmukhiUni }] }
//   /rehats, /rehats/:id, /rehats/:id/chapters/:ch -> { maryadas }, { chapters: [{ chapterID, chapterName }] }, { chapters: [{ chapterContent }] }
//   /search/:q?searchtype=1&source=X  -> { resultsInfo, verses: [line with source] }
// where line = { verseId, shabadId, verse: { unicode }, larivaar: { unicode }, translation: { en: { bdb, ms, ssk }, pu: { ss|ft|bdb: { unicode } },
//   hi: { ss, sts } }, transliteration: { en, hi }, pageNo, lineNo, source: { sourceId } }

import { DASAM_IDS, DASAM_REVIEW_IDS, NITNEM_IDS, folderGroups } from '../../backend/structure.js';
import { liveBani } from '../words/own.ts';

export type SourceId = 'G' | 'D' | 'B' | 'S' | 'N' | 'A' | 'R';
export type Lang = 'en' | 'pa' | 'hi';
export const LANGS: Lang[] = ['pa', 'en', 'hi'];

// BaniDB's own names for its sources (GET /v2/sources), unchanged, but for N: BaniDB calls it "Bhai Nand Lal Ji Vaaran",
// and his writings are not Vaaran (M12). Only the writer's name is shown until a scholar has given the right title.
// D is shown as BaniDB names it: Dasam Bani. R has the name of its own page and tile (BaniDB: "Codes of Conduct and Other
// Panthic Sources"), so it is one thing with one name.
// The Hindi names are the ones the Search screen already shows (SOURCE_LABEL in src/search/logic.ts).
export const SOURCES: Record<SourceId, { en: string; pa: string; hi: string }> = {
  G: { en: 'Sri Guru Granth Sahib Ji', pa: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', hi: 'श्री गुरु ग्रंथ साहिब जी' },
  D: { en: 'Dasam Bani', pa: 'ਦਸਮ ਬਾਣੀ', hi: 'दसम बाणी' },
  B: { en: 'Bhai Gurdas Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास जी वारां' },
  S: { en: 'Bhai Gurdas Singh Ji Vaaran', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ', hi: 'भाई गुरदास सिंह जी वारां' },
  N: { en: 'Bhai Nand Lal Ji', pa: 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ', hi: 'भाई नंद लाल जी' },
  A: { en: 'Amrit Keertan', pa: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ', hi: 'अमृत कीर्तन' },
  R: { en: 'Rehitnamas and other Panthic writings', pa: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਹੋਰ ਪੰਥਕ ਲਿਖਤਾਂ', hi: 'रहितनामे और अन्य पंथक लिखतें' },
};
export const SOURCE_IDS = Object.keys(SOURCES) as SourceId[];
export const isSourceId = (v: unknown): v is SourceId => typeof v === 'string' && (SOURCE_IDS as string[]).includes(v);

// Page-numbered sources and the pages BaniDB answers for (checked 2026-11-20). G is read in the Guru Granth Sahib reader.
// B pages 1 to 40 are the 40 Vaaran. BaniDB also answers for a page 0, but that is no opening: two single lines of two
// different Kabits of Bhai Gurdas Ji (shabads 41065 and 41531, asked 30 Dec 2026), so nothing here lists or opens it (inPages).
// `first` stays 0 while the dashboard's list has it (backend/structuremore.js VAARAN; the test there compares the two).
export type Unit = 'page' | 'vaar' | 'pauri';
export const PAGES: Partial<Record<SourceId, { first: number; last: number; unit: Unit }>> = {
  G: { first: 1, last: 1430, unit: 'page' },
  D: { first: 1, last: 1428, unit: 'page' },
  B: { first: 0, last: 40, unit: 'vaar' },
  // One Vaar of 28 pauris, one on each page: BaniDB's own text ends "॥੨੮॥੪੧॥", the 28th pauri of the 41st Vaar (read 30 Dec 2026).
  S: { first: 1, last: 28, unit: 'pauri' },
};
// BaniDB keeps Bhai Gurdas Ji's Kabit Savaiye in source B too, one shabad each and with no page: a search finds their lines.
export const KABIT = { en: 'Bhai Gurdas Ji, Kabit Savaiye', pa: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ, ਕਬਿੱਤ ਸਵੱਯੇ', hi: 'भाई गुरदास जी, कबित्त सवैये' };
// Their shabads (asked 30 Dec 2026): before the first stands the last pauri of Bhai Gurdas Singh Ji's Vaar, after the last (numbered 675) nothing.
export const KABITS = { first: 41028, last: 41711 };
const aKabit = (n: number) => n >= KABITS.first && n <= KABITS.last;
export const isKabit = (v: { source?: SourceId | null; ang?: number | null }) => v.source === 'B' && !(Number(v.ang) >= 1);
export const unitOf = (src: SourceId) => PAGES[src]?.unit ?? null;
// Shabad-numbered sources (N and R have no page numbers in BaniDB): read one shabad at a time, in BaniDB's own order,
// following its previous / next links. The first shabad of each was found by walking those links.
export const FIRST_SHABAD: Partial<Record<SourceId, number>> = { N: 30000, R: 31020 }; // R also has a run from 43000

// The shabads of N and R in BaniDB's order, in runs by the writer BaniDB names (ids only, no text).
// Filled from scripts/sources/check-sources.mjs on 2026-11-20; that script checks them again.
export type ShabadRun = { writer: string; from: number; ids: number[] };
// Runs of consecutive ids, written as [first, last] pairs to keep the list short.
const span = (pairs: [number, number][]) => pairs.flatMap(([a, b]) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
export const SHABAD_RUNS: Record<'N' | 'R', ShabadRun[]> = {
  N: [
    { writer: "Bhai Nand Lal Ji", from: 30000, ids: span([[30000,30063],[32001,32510],[30065,30081]]) },
  ],
  R: [
    { writer: "Bhai Nand Lal Ji", from: 31020, ids: span([[31020,31035]]) },
    { writer: "Bhai Daya Singh Ji", from: 31040, ids: span([[31040,31040]]) },
    { writer: "Bhai Jeevan Singh Ji (Bhai Jaita Ji)", from: 31070, ids: span([[31070,31070]]) },
    { writer: "Bhai Prahilad Singh Ji", from: 31080, ids: span([[31080,31091]]) },
    { writer: "Bhai Desa Singh", from: 31036, ids: span([[31036,31036]]) },
    { writer: "Giani Gian Singh", from: 31092, ids: span([[31092,31092]]) },
    // A second run of R shabads, not linked from the first: found from R page 0, which lists shabad 43003.
    { writer: "Guru Gobind Singh Ji", from: 43000, ids: span([[43000,43004]]) },
  ],
};

// Where the works of Bhai Nand Lal Ji begin among those shabads: only the ones whose own first line in BaniDB names them (read
// 30 Dec 2026: "ਰੁਬਾਈਆਣ" in 30063, "ਜ਼ਿੰਦਗੀ ਨਾਮਾ" in 32001, "ਗੰਜ ਨਾਮਾ" in 30065, "ਜੋਤਿ ਬਿਗਾਸ" in 30081). What stands before them has no heading, so it gets no name.
export const NANDLAL_STARTS: { id: number; en: string; pa: string; hi: string }[] = [
  { id: 30063, en: 'Rubaiyan', pa: 'ਰੁਬਾਈਆਣ', hi: 'रुबाइयाँ' },
  { id: 32001, en: 'Zindagi Nama', pa: 'ਜ਼ਿੰਦਗੀ ਨਾਮਾ', hi: 'ज़िंदगी नामा' },
  { id: 30065, en: 'Ganj Nama', pa: 'ਗੰਜ ਨਾਮਾ', hi: 'गंज नामा' },
  { id: 30081, en: 'Joti Bigas', pa: 'ਜੋਤਿ ਬਿਗਾਸ', hi: 'जोति बिगास' },
];

// How many banis GET /v2/banis listed on 2026-11-20. The Feature check compares the live count with what the app shows.
export const API_BANI_COUNT = 104;

// Where some well-known Dasam Bani texts start, as Dasam Bani page numbers. Each one was checked against the live API:
// the page's own heading line names it (Bachittar Natak: "ਅਥ ਬਚਿਤ੍ਰ ਨਾਟਕ ਗ੍ਰੰਥ ਲਿਖ੍ਯਤੇ" on page 39; Zafarnama: "ਜ਼ਫ਼ਰਨਾਮਹ" on page 1389).
// 27 December 2026: thirteen more, in the order of the Granth, each page opened on BaniDB and its heading read.
// BaniDB serves these as pages of source D only; they are not in its /banis list.
export const DASAM_STARTS: { key: string; en: string; pa: string; hi: string; page: number }[] = [
  { key: 'jaap', en: 'Jaap Sahib', pa: 'ਜਾਪੁ ਸਾਹਿਬ', hi: 'जापु साहिब', page: 1 },
  { key: 'akal-ustat', en: 'Akal Ustat', pa: 'ਅਕਾਲ ਉਸਤਤ', hi: 'अकाल उस्तत', page: 11 },
  { key: 'bachittar', en: 'Bachittar Natak', pa: 'ਬਚਿਤ੍ਰ ਨਾਟਕ', hi: 'बचित्र नाटक', page: 39 },
  { key: 'chandi-1', en: 'Chandi Charitar (Ukti Bilas)', pa: 'ਚੰਡੀ ਚਰਿਤ੍ਰ (ਉਕਤਿ ਬਿਲਾਸ)', hi: 'चंडी चरित्र (उक्ति बिलास)', page: 74 },
  { key: 'chandi-2', en: 'Chandi Charitar (second)', pa: 'ਚੰਡੀ ਚਰਿਤ੍ਰ (ਦੂਜਾ)', hi: 'चंडी चरित्र (दूसरा)', page: 100 },
  { key: 'chandi-di-vaar', en: 'Chandi di Vaar', pa: 'ਚੰਡੀ ਦੀ ਵਾਰ', hi: 'चंडी दी वार', page: 119 },
  { key: 'gian-prabodh', en: 'Gian Prabodh', pa: 'ਗਿਆਨ ਪ੍ਰਬੋਧ', hi: 'ज्ञान प्रबोध', page: 127 },
  { key: 'chaubis', en: 'Chaubis Avtar', pa: 'ਚੌਬੀਸ ਅਵਤਾਰ', hi: 'चौबीस अवतार', page: 155 },
  { key: 'brahma', en: 'Brahma Avtar', pa: 'ਬ੍ਰਹਮਾ ਅਵਤਾਰ', hi: 'ब्रह्मा अवतार', page: 611 },
  { key: 'rudra', en: 'Rudra Avtar', pa: 'ਰੁਦ੍ਰ ਅਵਤਾਰ', hi: 'रुद्र अवतार', page: 635 },
  { key: 'shabad', en: 'Shabad Patshahi 10', pa: 'ਸ਼ਬਦ ਪਾਤਿਸ਼ਾਹੀ ੧੦', hi: 'शबद पातशाही 10', page: 709 },
  { key: 'savaiye-33', en: '33 Savaiye', pa: '੩੩ ਸਵੈਯੇ', hi: '33 सवैये', page: 712 },
  { key: 'shastar', en: 'Shastar Naam Mala', pa: 'ਸ਼ਸਤ੍ਰ ਨਾਮ ਮਾਲਾ', hi: 'शस्त्र नाम माला', page: 717 },
  { key: 'charitropakhyan', en: 'Charitropakhyan', pa: 'ਚਰਿਤ੍ਰੋਪਾਖ੍ਯਾਨ', hi: 'चरित्रोपाख्यान', page: 809 },
  { key: 'zafarnama', en: 'Zafarnama', pa: 'ਜ਼ਫ਼ਰਨਾਮਹ', hi: 'ज़फ़रनामह', page: 1389 },
  { key: 'hikayatan', en: 'Hikayatan', pa: 'ਹਿਕਾਇਤਾਂ', hi: 'हिकायतां', page: 1394 },
];

// Chandi di Vaar and the Dasam Bani banis named beside it, as BaniDB bani ids (GET /v2/banis).
export const CHANDI_DI_VAAR = 13;
export const DASAM_FEATURED = [13, 12, 25, 26, 4, 8, 29, 5];

// ---------- verses ----------

export type SourceVerse = {
  id: string; gurmukhi: string; english: string; translit: string;
  punjabi?: string; hindi?: string; hindiTranslit?: string;
  ang?: number; line?: number; source?: SourceId; shabadId?: number; header?: number; paragraph?: number;
};
const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const pick = (...v: unknown[]) => v.map(str).find(Boolean) ?? '';
const uni = (v: any) => (typeof v === 'string' ? str(v) : str(v?.unicode));

// One BaniDB line (or a bani item that wraps it as { verse: line }) to what the reader shows. Only what BaniDB returns:
// a meaning or transliteration that is missing stays empty and its switch hides.
export function parseLine(raw: any, i = 0): SourceVerse | null {
  const line = raw?.verse?.verseId != null || raw?.verse?.verse ? raw.verse : raw;
  const gurmukhi = pick(line?.verse?.unicode);
  if (!gurmukhi) return null;
  const tr = line?.translation ?? {};
  const tl = line?.transliteration ?? {};
  const v: SourceVerse = {
    id: String(line?.verseId ?? i),
    gurmukhi,
    english: pick(tr.en?.bdb, tr.en?.ssk, tr.en?.ms),
    translit: pick(tl.en, tl.english),
  };
  const punjabi = pick(uni(tr.pu?.ss), uni(tr.pu?.ft), uni(tr.pu?.bdb));
  const hindi = pick(tr.hi?.ss, tr.hi?.sts);
  const hindiTranslit = pick(tl.hi, tl.hindi);
  // BaniDB fills Hindi transliteration with the Gurmukhi itself where it has none; that is not a transliteration.
  if (punjabi) v.punjabi = punjabi;
  if (hindi) v.hindi = hindi;
  if (hindiTranslit && /[ऀ-ॿ]/.test(hindiTranslit)) v.hindiTranslit = hindiTranslit;
  if (Number.isInteger(line?.pageNo)) v.ang = line.pageNo;
  if (Number.isInteger(line?.lineNo)) v.line = line.lineNo;
  if (Number.isInteger(line?.shabadId)) v.shabadId = line.shabadId;
  if (isSourceId(line?.source?.sourceId)) v.source = line.source.sourceId;
  if (Number.isInteger(raw?.header)) v.header = raw.header;
  if (Number.isInteger(raw?.paragraph)) v.paragraph = raw.paragraph;
  return v;
}
export const parseLines = (list: unknown): SourceVerse[] =>
  (Array.isArray(list) ? list : []).map((x, i) => parseLine(x, i)).filter((v): v is SourceVerse => !!v);

// Which reading aids the loaded verses really have, so the reader offers only those.
export type Aids = { english: boolean; translit: boolean; punjabi: boolean; hindi: boolean; hindiTranslit: boolean };
export function aidsOf(verses: SourceVerse[]): Aids {
  const has = (k: keyof SourceVerse) => verses.some((v) => !!v[k]);
  return { english: has('english'), translit: has('translit'), punjabi: has('punjabi'), hindi: has('hindi'), hindiTranslit: has('hindiTranslit') };
}

// ---------- bani lengths (versions) ----------
// BaniDB marks each verse of a bani with the versions it belongs to. The four are offered only where they differ.
export type BaniLength = 's' | 'm' | 't' | 'xt';
export const LENGTHS: BaniLength[] = ['s', 'm', 't', 'xt'];
const LENGTH_FLAG: Record<BaniLength, string> = { s: 'existsSGPC', m: 'existsMedium', t: 'existsTaksal', xt: 'existsBuddhaDal' };
export const inLength = (item: any, len: BaniLength) => item?.[LENGTH_FLAG[len]] !== 0;
export function lengthCounts(items: unknown): Record<BaniLength, number> {
  const list = Array.isArray(items) ? items : [];
  return { s: list.filter((x) => inLength(x, 's')).length, m: list.filter((x) => inLength(x, 'm')).length, t: list.filter((x) => inLength(x, 't')).length, xt: list.filter((x) => inLength(x, 'xt')).length };
}
// Lengths worth offering: at least one verse, and different from a shorter one already offered.
export function lengthChoices(items: unknown): BaniLength[] {
  const c = lengthCounts(items);
  const out: BaniLength[] = [];
  for (const l of LENGTHS) if (c[l] > 0 && !out.some((o) => c[o] === c[l])) out.push(l);
  return out;
}
export const baniVerses = (j: any, len: BaniLength) => parseLines((Array.isArray(j?.verses) ? j.verses : []).filter((x: any) => inLength(x, len)));

// ---------- sections inside a text ----------
// A bani's own section starts (BaniDB header 2, e.g. each ashtpadi of Sukhmani Sahib), or each pauri of a Bhai Gurdas Ji Vaar.
export type Section = { label: string; index: number };
export function sectionsOf(verses: SourceVerse[], source?: SourceId): Section[] {
  const out: Section[] = [];
  verses.forEach((v, i) => {
    if (v.header === 2 || (source === 'B' && /^ਪਉੜੀ\s/.test(v.gurmukhi))) out.push({ label: v.gurmukhi.replace(/[॥।]+\s*$/, '').trim(), index: i });
  });
  return out.length > 1 ? out : [];
}

// ---------- folders of banis ----------
// BaniDB's /banis list gives ids in its own order and no groups. The folders below follow that order. Placement in a
// folder that BaniDB does not give (everything except Nitnem, which is the app's own list, and Dasam Bani, which comes
// from each bani's BaniDB source) is marked needsReview so a granthi can confirm it on the dashboard Feature check page.
export type FolderId = 'nitnem' | 'sukhmani' | 'dasam' | 'vaaran' | 'baarahmaha' | 'other' | 'saloks' | 'raags' | 'savaiye';
export type ApiBani = { ID: number; token?: string; gurmukhiUni?: string; transliterations?: { english?: string; en?: string; hindi?: string; hi?: string } };
export type BaniEntry = { id: number; token: string; gurmukhi: string; translit: string; hindiTranslit: string; needsReview: boolean };
export type Folder = { id: FolderId; banis: BaniEntry[]; needsReview: boolean };

// Which bani goes in which folder is decided in backend/structure.js (shared with the dashboard's tree). Nitnem is the
// app's own list (same ids and order as src/data/nitnem.ts) and Dasam Bani comes from each bani's BaniDB source.
export { DASAM_IDS, DASAM_REVIEW_IDS, NITNEM_IDS };

const entry = (b: ApiBani, needsReview: boolean): BaniEntry => ({
  id: b.ID, token: str(b.token), gurmukhi: str(b.gurmukhiUni),
  translit: pick(b.transliterations?.english, b.transliterations?.en),
  hindiTranslit: pick(b.transliterations?.hindi, b.transliterations?.hi),
  needsReview,
});

// Every bani BaniDB lists lands in at least one folder, in BaniDB's order. A bani the app has never seen goes to Other
// banis, marked needsReview. Nitnem banis from source D are also in the Dasam Bani folder.
export function buildFolders(list: unknown, dasamIds: number[] = DASAM_IDS): Folder[] {
  const banis = (Array.isArray(list) ? list : []).filter((b): b is ApiBani => Number.isInteger(b?.ID));
  const byId = new Map(banis.map((b) => [b.ID, b]));
  return folderGroups(banis.map((b) => b.ID), dasamIds).map((g) => {
    const b = g.ids.map((id) => liveBani(entry(byId.get(id)!, g.review.has(id))));
    return { id: g.id as FolderId, banis: b, needsReview: b.some((x) => x.needsReview) };
  });
}

// Completeness: every bani BaniDB lists must be in some folder. Returns what is missing (should always be empty).
export function completeness(list: unknown, folders: Folder[]) {
  const api = (Array.isArray(list) ? list : []).map((b: any) => b?.ID).filter(Number.isInteger) as number[];
  const shown = new Set(folders.flatMap((f) => f.banis.map((b) => b.id)));
  return { api: api.length, shown: shown.size, missing: api.filter((id) => !shown.has(id)) };
}

// ---------- shabad-by-shabad sources (N, R, Amrit Keertan) ----------
// An Amrit Keertan link carries BaniDB's ShabadID, so the text is that shabad. Not /amritkeertan/shabads/:n: that one is
// keyed by the Amrit Keertan index row, and gave 404 or a different shabad for a ShabadID.
export const keertanShabadPath = (shabadId: number) => `/shabads/${shabadId}`;
export type Nav = { previous: number | null; next: number | null };
export function shabadPage(j: any, source?: SourceId): { verses: SourceVerse[]; nav: Nav; source: SourceId | null; writer: string } {
  const src = j?.shabadInfo?.source?.sourceId;
  const nav = j?.navigation ?? {};
  const num = (v: unknown) => (Number.isInteger(v) && (v as number) > 0 ? (v as number) : null);
  return {
    verses: parseLines(j?.verses),
    // A link that leaves the source (BaniDB's next after the last shabad) is not offered: the page checks it when opened.
    nav: { previous: num(nav.previous), next: num(nav.next) },
    source: isSourceId(src) ? src : source ?? null,
    writer: str(j?.shabadInfo?.writer?.english),
  };
}
export function pageOf(j: any): { verses: SourceVerse[]; nav: Nav } {
  const nav = j?.navigation ?? {};
  const num = (v: unknown) => (Number.isInteger(v) ? (v as number) : null);
  return { verses: parseLines(j?.page), nav: { previous: num(nav.previous), next: num(nav.next) } };
}
export const inPages = (src: SourceId, n: number) => { const p = PAGES[src]; return !!p && Number.isInteger(n) && n >= Math.max(1, p.first) && n <= p.last; };

export type KeertanHeader = { id: number; gurmukhi: string; translit: string };
export const keertanHeaders = (j: any): KeertanHeader[] =>
  (Array.isArray(j?.headers) ? j.headers : []).filter((h: any) => Number.isInteger(h?.HeaderID))
    .map((h: any) => ({ id: h.HeaderID, gurmukhi: str(h.GurmukhiUni), translit: pick(h.Transliterations?.en) }));
export type KeertanItem = { shabadId: number; gurmukhi: string; page: number | null };
export const keertanIndex = (j: any): KeertanItem[] =>
  (Array.isArray(j?.index) ? j.index : []).filter((x: any) => Number.isInteger(x?.ShabadID))
    .map((x: any) => ({ shabadId: x.ShabadID, gurmukhi: str(x.GurmukhiUni), page: Number.isInteger(x.PageNo) ? x.PageNo : null }));

const entities = (s: string) => s.replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#0?39;|&apos;/g, "'").replace(/&amp;/g, '&');
export type Maryada = { id: number; name: string };
export const maryadas = (j: any): Maryada[] =>
  (Array.isArray(j?.maryadas) ? j.maryadas : []).filter((m: any) => Number.isInteger(m?.rehatID)).map((m: any) => ({ id: m.rehatID, name: entities(str(m.rehatName)) }));
export const chapters = (j: any): { id: number; name: string }[] =>
  (Array.isArray(j?.chapters) ? j.chapters : []).filter((c: any) => Number.isInteger(c?.chapterID)).map((c: any) => ({ id: c.chapterID, name: entities(str(c.chapterName)) }));
// A Rehat chapter comes as simple HTML; the app shows it as plain paragraphs, its headings as headings. A line break in the
// HTML itself is only a space, and every closed heading, paragraph and list row ends a paragraph: before, a heading ran into
// the words after it ("ਸਿੱਖ ਦੀ ਤਾਰੀਜੋ ਇਸਤਰੀ").
export type Para = { text: string; head?: true };
export function chapterText(html: unknown): Para[] {
  return entities(str(html).replace(/\s+/g, ' ')
    .replace(/<h[1-6]\b[^>]*>/gi, '\n\u0001').replace(/<li\b[^>]*>/gi, '\n\u2022 ')
    .replace(/<\/?(?:br|p|h[1-6]|li|ul|ol|div|blockquote|table|tr)\b[^>]*>/gi, '\n').replace(/<[^>]*>/g, ''))
    .split('\n').map((x): Para => ({ text: x.replace(/[\u0001\s]+/g, ' ').trim(), ...(x.includes('\u0001') ? { head: true as const } : null) }))
    .filter((x) => x.text && x.text !== '\u2022');
}

// ---------- search ----------
export type SearchSource = 'all' | SourceId;
export const SEARCH_SOURCES: SearchSource[] = ['all', 'G', 'A', 'B', 'S', 'D', 'N', 'R'];
export const searchPath = (q: string, src: SearchSource, page = 1) =>
  `/search/${encodeURIComponent(q)}?searchtype=1${src === 'all' ? '' : `&source=${src}`}&results=20&page=${page}`;
export type Hit = Omit<SourceVerse, 'source'> & { source: SourceId | null };
export function parseSearch(j: any, page = 1) {
  const hits: Hit[] = parseLines(j?.verses).map((v) => ({ ...v, source: v.source ?? null }));
  const info = j?.resultsInfo;
  return { hits, total: Number(info?.totalResults) || hits.length, page, pages: Number(info?.pages?.totalPages) || 1 };
}

// ---------- errors ----------
// A polite message for each way BaniDB can fail: busy (429, its limit is 100 requests a minute), missing, or no answer.
export type Problem = 'busy' | 'missing' | 'offline' | 'slow';
export function problemOf(e: unknown): Problem {
  const s = (e as { status?: number } | null)?.status;
  if (s === 429) return 'busy';
  if (s === 404) return 'missing';
  if ((e as { code?: string } | null)?.code === 'slow') return 'slow'; // feat_web_offline: no answer in 5 s
  return 'offline';
}

// ---------- follow along (reading pace, not audio) ----------
// The highlight moves one line at a time at a chosen reading pace in words a minute; never tied to any recording.
export const PACES = [40, 60, 90] as const;
export type Pace = (typeof PACES)[number];
export const MIN_LINE_MS = 1500;
export function lineMs(gurmukhi: string, wpm: number): number {
  const words = String(gurmukhi || '').split(/\s+/).filter((w) => w && !/^[॥।੦-੯\d]+$/.test(w)).length;
  return Math.max(MIN_LINE_MS, Math.round((Math.max(1, words) * 60000) / Math.max(1, wpm)));
}

// ---------- what the reader opens ----------
// One text the reader shows, as route params and as the reader's key (its place, Save in Saved, Read today).
//   page: a page of G or D, or a Vaar of B or S; shabad: one shabad of N or R; bani: a bani in one version; keertan: an Amrit Keertan shabad.
export type Target =
  | { kind: 'page'; src: SourceId; n: number }
  | { kind: 'shabad'; src: SourceId; n: number }
  | { kind: 'bani'; n: number; len: BaniLength }
  | { kind: 'keertan'; n: number };
export function readerKey(t: Target): string {
  switch (t.kind) {
    case 'page': return `src:page:${t.src}:${t.n}`;
    case 'shabad': return `src:shabad:${t.src}:${t.n}`;
    case 'bani': return `src:bani:${t.n}:${t.len}`;
    case 'keertan': return `src:keertan:${t.n}`;
  }
}
const int = (v: unknown) => { const n = typeof v === 'number' ? v : typeof v === 'string' && /^\d+$/.test(v) ? Number(v) : NaN; return Number.isInteger(n) && n >= 0 ? n : null; };
// Route params (all strings) to a target, or null when they don't name one this app can open.
export function parseTarget(p: { kind?: unknown; src?: unknown; n?: unknown; len?: unknown }): Target | null {
  const n = int(p.n);
  if (n == null) return null;
  if (p.kind === 'page' && isSourceId(p.src) && inPages(p.src, n)) return { kind: 'page', src: p.src, n };
  if (p.kind === 'shabad' && (p.src === 'N' || p.src === 'R' || (p.src === 'B' && aKabit(n))) && n > 0) return { kind: 'shabad', src: p.src, n };
  if (p.kind === 'bani' && n > 0) return { kind: 'bani', n, len: (LENGTHS as unknown[]).includes(p.len) ? (p.len as BaniLength) : 's' };
  if (p.kind === 'keertan' && n > 0) return { kind: 'keertan', n };
  return null;
}
export function parseReaderKey(key: string): Target | null {
  const m = /^src:(page|shabad|bani|keertan):([^:]+)(?::([^:]+))?$/.exec(key);
  if (!m) return null;
  const [, kind, a, b] = m;
  if (kind === 'page' || kind === 'shabad') return parseTarget({ kind, src: a, n: b });
  if (kind === 'bani') return parseTarget({ kind, n: a, len: b });
  return parseTarget({ kind, n: a });
}
export const targetParams = (t: Target): Record<string, string> =>
  t.kind === 'bani' ? { kind: t.kind, n: String(t.n), len: t.len } : t.kind === 'keertan' ? { kind: t.kind, n: String(t.n) } : { kind: t.kind, src: t.src, n: String(t.n) };
// The place a source was last read at (state.last), so its page can offer to go on there: a text of the reader, or a
// chapter of a Rehat Maryada text. Damaged or older entries give null.
export type LastTo = { target: Target } | { rehat: number; ch: number };
export function cleanLast(v: unknown): LastTo | null {
  const o = v as { target?: Record<string, unknown>; rehat?: unknown; ch?: unknown } | null | undefined;
  const rehat = int(o?.rehat), ch = int(o?.ch);
  if (rehat && ch) return { rehat, ch };
  const target = o?.target && typeof o.target === 'object' ? parseTarget(o.target) : null;
  return target ? { target } : null;
}
export const lastHref = (to: LastTo): { pathname: '/granths/read' | '/granths/rehat'; params: Record<string, string> } =>
  ('target' in to ? { pathname: '/granths/read', params: targetParams(to.target) } : { pathname: '/granths/rehat', params: { id: String(to.rehat), ch: String(to.ch) } });
// Its name in the language of the screen now, whatever it was read in; null: the name kept with it (a chapter's own name).
export function lastPlace(to: LastTo): { unit: Unit; n: number } | { section: number } | null {
  if (!('target' in to)) return null;
  const x = to.target;
  if (x.kind === 'page') return { unit: unitOf(x.src) ?? 'page', n: x.n };
  if (x.kind !== 'shabad' || (x.src !== 'N' && x.src !== 'R')) return null;
  const i = SHABAD_RUNS[x.src].flatMap((r) => r.ids).indexOf(x.n);
  return i >= 0 ? { section: i + 1 } : null;
}
// A plain title for Saved; the reader's own header shows BaniDB's names.
export function savedTitle(t: Target, baniName?: string): string {
  if (t.kind === 'page') { const u = unitOf(t.src); return `${SOURCES[t.src].en}, ${u === 'vaar' ? `Vaar ${t.n}` : `${u} ${t.n}`}`; }
  if (t.kind === 'shabad' && t.src === 'B') return `${KABIT.en}, shabad ${t.n}`;
  if (t.kind === 'shabad') { const p = lastPlace({ target: t }); return `${SOURCES[t.src].en}, ${p && 'section' in p ? `section ${p.section}` : `shabad ${t.n}`}`; }
  if (t.kind === 'bani') return baniName || `Bani ${t.n}`;
  return `${SOURCES.A.en}, shabad ${t.n}`;
}

// Where a search hit opens: a page of G, D, B or S at that line, or the shabad of N or R (and of B's Kabits).
export function hitTarget(h: Hit): Target | null {
  if (isKabit(h)) return h.shabadId ? { kind: 'shabad', src: 'B', n: h.shabadId } : null;
  if (h.source && ['G', 'D', 'B', 'S'].includes(h.source) && typeof h.ang === 'number') return { kind: 'page', src: h.source, n: h.ang };
  if ((h.source === 'N' || h.source === 'R') && h.shabadId) return { kind: 'shabad', src: h.source, n: h.shabadId };
  return null;
}

// ---------- offline copies ----------
// Most recently read first, at most `max` keys, no repeats: what is kept on the phone and what is dropped.
export const MAX_SAVED = 60;
export function touchKey(order: string[], key: string, max = MAX_SAVED): { order: string[]; dropped: string[] } {
  const next = [key, ...order.filter((k) => k !== key)];
  return { order: next.slice(0, max), dropped: next.slice(max) };
}
