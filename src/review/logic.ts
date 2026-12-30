// Pure helpers for the sections added for owner request v4, part 2 (each behind its own switch, "waiting for review"
// until the owner approves it: backend/review.js). No React Native imports, so Node can test them.
//   Languages (English, Punjabi, Hindi) for Sakhis, Sikh terms and About Sikhism; the cleaning and search of Historical
//   Gurdwaras, Sikh personalities and Sikh terms; and the Sangrand reading (the month's pauri of Barah Maha Majh).

export type Lang = 'en' | 'pa' | 'hi';
export const LANGS: { key: Lang; label: string; a11y: string }[] = [
  { key: 'en', label: 'English', a11y: 'English' },
  { key: 'pa', label: 'ਪੰਜਾਬੀ', a11y: 'Punjabi' },
  { key: 'hi', label: 'हिंदी', a11y: 'Hindi' },
];
export const isLang = (v: unknown): v is Lang => v === 'en' || v === 'pa' || v === 'hi';

// The flags, as the app names them (on('...') in src/content.tsx adds the feat_ prefix).
export const FLAG = {
  sakhisMore: 'sakhis_more', historic: 'historic_gurdwaras', personalities: 'personalities', terms: 'sikh_terms',
  about: 'about_sikhism', sangrand: 'sangrand', gatkaTurban: 'gatka_turban',
  guruFacts: 'guru_facts', pictures: 'pictures', questions: 'questions', journeys: 'journeys', topics: 'topics',
} as const;

// A developer note (src/debug.ts: only with ?debug=1), shown on a section while its switch says "review". Only a
// preview server (REVIEW_BUILD=1) sends "review"; the public server sends it as off, so the words below stay true.
export const REVIEW_TEXT = {
  title: 'Preview only: waiting for review', // developer note: shown with ?debug=1 only (src/debug.ts)
  body: 'Only the preview build shows this section. To show it to everyone, set it to on in the dashboard (App settings, Waiting for review).', // developer note: shown with ?debug=1 only (src/debug.ts)
};

const str = (v: unknown) => (v == null ? '' : String(v).trim());
const has = (q: string, ...parts: unknown[]) => {
  const words = q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const hay = parts.map(str).join(' ').toLowerCase();
  return words.every((w) => hay.includes(w));
};
// The row whose own name is the words asked for, first: a card's "Open the full page" and Search ask for one thing by its name, and other
// rows only mention it ("Ang" is in Langar too).
export const isNamed = (q: string, ...names: string[]) => { const w = q.trim().toLowerCase(); return !!w && names.some((n) => n.toLowerCase() === w); };
export const namedFirst = <T>(list: T[], named: (x: T) => boolean): T[] => { const it = list.filter(named); return it.length ? [...it, ...list.filter((x) => !named(x))] : list; };
// "To be checked in: …" is a note to the owner (the book to open before approving), not a source anybody has read: the
// dashboard shows it, the app leaves it out, also where it stands at the end of a line that names what was read.
export const sourcesList = (v: unknown) => str(v).split('\n').map((l) => l.replace(/(^|\s)To be checked in:.*$/, '').trim()).filter(Boolean);
// A source in Punjabi or Hindi: our own sentences about it are said over, the name of the book or the page stays as it is printed.
const TOLD = ['An old story from the Janamsakhis, the early life stories of Guru Nanak Dev Ji', 'Written for this app from common usage; to be checked by a granthi', 'Told in the Janamsakhis; the Aarti itself is in Guru Granth Sahib Ji, Raag Dhanasari.', 'Told in the Janamsakhis.', 'Told in the later Janamsakhis.', 'Told in later Sikh tradition.', 'Told by tradition.', 'Bhai Gurdas Ji tells of it in his first Vaar.', 'Kept in the memory of Gurdwara Reetha Sahib, Uttarakhand.', 'Discover Sikhism notes that it is not in the Janamsakhis.', 'To be checked by a granthi'];
export function sourceIn(line: string, tr: (en: string, values?: Record<string, string>) => string): string {
  const told = TOLD.find((x) => line.startsWith(x));
  if (told) return [tr(told), sourceIn(line.slice(told.length).trim(), tr)].filter(Boolean).join(' ');
  const [, where, rest] = /^Read (?:on|in) (.+?)(?:\. (To be checked by a granthi))?$/.exec(line) ?? [];
  return !where ? line : [tr('Read in: {place}', { place: where }) + (rest ? '.' : ''), rest && tr(rest)].filter(Boolean).join(' ');
}
export const paragraphs = (t: string) => t.split(/\n\s*\n/).map((p) => p.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);

// ---------- Sakhis in three languages ----------
export type SakhiText = { title: string; summary: string; body: string; lesson: string };
const SUFFIX: Record<Lang, string> = { en: '', pa: 'Pa', hi: 'Hi' };
// The text of one sakhi in the chosen language; a field with no translation stays in English.
export function sakhiIn(row: Record<string, unknown>, lang: Lang): SakhiText & { translated: boolean } {
  const pick = (k: keyof SakhiText) => str(row[k + SUFFIX[lang]]) || str(row[k]);
  return { title: pick('title'), summary: pick('summary'), body: pick('body'), lesson: pick('lesson'), translated: lang === 'en' || !!str(row['body' + SUFFIX[lang]]) };
}
// Which languages any of the stories has (English always).
export function sakhiLangs(rows: Record<string, unknown>[]): Lang[] {
  return LANGS.map((l) => l.key).filter((k) => k === 'en' || rows.some((r) => str(r['body' + SUFFIX[k]])));
}

// ---------- Historical Gurdwaras ----------
export type HistoricGurdwara = { id: string; name: string; gurmukhi: string; place: string; country: string; lat: number | null; lon: number | null; guru: string; history: string; historyPa: string; historyHi: string; sources: string[] };
const coord = (v: unknown, max: number) => { const n = Number(str(v)); return str(v) && Number.isFinite(n) && Math.abs(n) <= max ? n : null; };
export function toHistoric(rows: unknown): HistoricGurdwara[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  const out: HistoricGurdwara[] = [];
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const g = { id: str(o.id), name: str(o.name), gurmukhi: str(o.gurmukhi), place: str(o.place), country: str(o.country), lat: coord(o.lat, 90), lon: coord(o.lon, 180), guru: str(o.guru), history: str(o.history), historyPa: str(o.historyPa), historyHi: str(o.historyHi), sources: sourcesList(o.sources) };
    if (!g.id || !g.name || !g.history || seen.has(g.id)) continue;
    seen.add(g.id);
    out.push(g);
  }
  return out;
}
// Our own history words in the app language: Punjabi or Hindi when the row has them, else the English (never empty).
export const inLang = (lang: string, en: string, pa: string, hi: string) => (lang === 'pa' && pa) || (lang === 'hi' && hi) || en;
export const COUNTRIES = ['All', 'India', 'Pakistan'] as const;
export function filterHistoric(list: HistoricGurdwara[], q: string, country: string = 'All') {
  return list.filter((g) => (country === 'All' || g.country === country) && has(q, g.name, g.gurmukhi, g.place, g.country, g.guru, g.history, g.historyPa, g.historyHi));
}

// ---------- Sikh personalities and martyrs ----------
export type Personality = { id: string; name: string; gurmukhi: string; years: string; kind: string; summary: string; body: string; summaryPa: string; summaryHi: string; bodyPa: string; bodyHi: string; sources: string[] };
export function toPersonalities(rows: unknown): Personality[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  const out: Personality[] = [];
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const p = { id: str(o.id), name: str(o.name), gurmukhi: str(o.gurmukhi), years: str(o.years), kind: str(o.kind), summary: str(o.summary), body: str(o.body), summaryPa: str(o.summaryPa), summaryHi: str(o.summaryHi), bodyPa: str(o.bodyPa), bodyHi: str(o.bodyHi), sources: sourcesList(o.sources) };
    if (!p.id || !p.name || !p.body || seen.has(p.id)) continue;
    seen.add(p.id);
    out.push(p);
  }
  return out;
}
export const personNamed = (p: Personality, q: string) => isNamed(q, p.name, p.gurmukhi);
export const filterPersonalities = (list: Personality[], q: string, kind = 'All') =>
  namedFirst(list.filter((p) => (kind === 'All' || p.kind === kind) && has(q, p.name, p.gurmukhi, p.years, p.kind, p.summary, p.body, p.summaryPa, p.summaryHi, p.bodyPa, p.bodyHi)), (p) => personNamed(p, q));

// ---------- Sikh terms ----------
export type Term = { id: string; term: string; gurmukhi: string; hindi: string; en: string; pa: string; hi: string; sources: string[] };
export function toTerms(rows: unknown): Term[] {
  if (!Array.isArray(rows)) return [];
  const seen = new Set<string>();
  const out: Term[] = [];
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const t = { id: str(o.id), term: str(o.term), gurmukhi: str(o.gurmukhi), hindi: str(o.hindi), en: str(o.en), pa: str(o.pa), hi: str(o.hi), sources: sourcesList(o.sources) };
    if (!t.id || !t.term || !t.en || seen.has(t.id)) continue;
    seen.add(t.id);
    out.push(t);
  }
  return out.sort((a, b) => a.term.localeCompare(b.term));
}
// A search finds the term in any script and any meaning, so "langar", "ਲੰਗਰ" and "लंगर" all find Langar.
export const termNamed = (t: Term, q: string) => isNamed(q, t.term, t.gurmukhi, t.hindi);
export const filterTerms = (list: Term[], q: string) => namedFirst(list.filter((t) => has(q, t.term, t.gurmukhi, t.hindi, t.en, t.pa, t.hi)), (t) => termNamed(t, q));
export const termMeaning = (t: Term, lang: Lang) => (lang === 'pa' ? t.pa : lang === 'hi' ? t.hi : '') || t.en;

// ---------- About Sikhism ----------
// The same parts with every language they are written in, for the page that can show two or three at once.
export type AboutTexts = { id: string; heading: Record<Lang, string>; text: Record<Lang, string>; sources: string[] };
export function aboutParts(rows: unknown): AboutTexts[] {
  return aboutIn(rows, 'en').map((p) => {
    const o = (rows as Record<string, unknown>[]).find((r) => r && str(r.id) === p.id)!;
    return { id: p.id, sources: p.sources, heading: { en: p.heading, pa: str(o.headingPa), hi: str(o.headingHi) }, text: { en: p.text, pa: str(o.pa), hi: str(o.hi) } };
  });
}
export type AboutPart = { id: string; heading: string; text: string; sources: string[] };
export function aboutIn(rows: unknown, lang: Lang): AboutPart[] {
  if (!Array.isArray(rows)) return [];
  const out: AboutPart[] = [];
  for (const r of rows) {
    if (!r || typeof r !== 'object') continue;
    const o = r as Record<string, unknown>;
    const en = str(o.en);
    if (!str(o.id) || !str(o.heading) || !en) continue;
    const text = (lang === 'pa' ? str(o.pa) : lang === 'hi' ? str(o.hi) : '') || en;
    const heading = (lang === 'pa' ? str(o.headingPa) : lang === 'hi' ? str(o.headingHi) : '') || str(o.heading);
    out.push({ id: str(o.id), heading, text, sources: sourcesList(o.sources) });
  }
  return out;
}

// ---------- Sangrand: the month's pauri of Barah Maha Majh (Guru Arjan Dev Ji, Ang 133-136) ----------
// BaniDB bani 27 (checked live 1 Dec 2026, sample in scripts/samples/banis-27.json): 14 pauris, each ending ॥n॥.
// Pauri 1 is the opening, pauris 2 to 13 are the months Chet to Phagun (each names its month), pauri 14 the close.
export const BARAH_MAHA_BANI = 27;
export const MONTHS = ['Chet', 'Vaisakh', 'Jeth', 'Harh', 'Sawan', 'Bhadon', 'Assu', 'Katak', 'Maghar', 'Poh', 'Magh', 'Phagun'] as const;
export const MONTHS_GURMUKHI = ['ਚੇਤ', 'ਵੈਸਾਖ', 'ਜੇਠ', 'ਹਾੜ', 'ਸਾਵਣ', 'ਭਾਦੋਂ', 'ਅੱਸੂ', 'ਕੱਤਕ', 'ਮੱਘਰ', 'ਪੋਹ', 'ਮਾਘ', 'ਫੱਗਣ'] as const;
// DRAFTS, native check needed (24 Dec 2026): the twelve months in Devanagari, for a page in Hindi.
export const MONTHS_HINDI = ['चेत', 'वैसाख', 'जेठ', 'हाड़', 'सावन', 'भादों', 'अस्सू', 'कत्तक', 'मग्घर', 'पोह', 'माघ', 'फग्गण'] as const;
const GURMUKHI_DIGITS = '੦੧੨੩੪੫੬੭੮੯';
const pauriEnd = (text: string): number | null => {
  const m = /॥\s*([੦-੯]+)\s*॥/.exec(text);
  return m ? Number([...m[1]].map((c) => GURMUKHI_DIGITS.indexOf(c)).join('')) : null;
};
// The verses of one pauri (1-14), from the list of verse texts; [] if the shape is not as expected.
export function pauriRange(texts: string[], pauri: number): [number, number] | null {
  let start = 0;
  for (let i = 0; i < texts.length; i++) {
    const n = pauriEnd(texts[i]);
    if (n === null) continue;
    if (n === pauri) return [start, i];
    start = i + 1;
  }
  return null;
}
// Pauri for month index 0 (Chet) to 11 (Phagun).
export const pauriOfMonth = (month: number) => month + 2;
