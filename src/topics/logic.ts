// Know Sikhi (feat_topics, waiting for the owner: backend/review.js): short pages about people, places and ideas, and the words in our
// own texts that open them. One list of names (the glossary) is made from what the app already has and has approved: these topics, the
// Gurus, the historical Gurdwaras, the personalities and the Sikh terms. So a name opens the same thing on every page, and a name that is
// not approved is not a link. Never used on Gurbani. No React Native imports, so Node can test it (src/topics/logic.test.mjs).
import { sourcesList, toHistoric, toPersonalities, toTerms, type Lang } from '../review/logic.ts';
import { said as inLang, type Three } from '../discover/logic.ts';

const str = (v: unknown) => (v == null ? '' : String(v).trim());
const three = (o: Record<string, unknown>, k: string): Three => ({ en: str(o[k]), pa: str(o[k + 'Pa']), hi: str(o[k + 'Hi']) });
export const KINDS = ['Bhagats', 'Takhts', 'Beliefs', 'Practices', 'Days', 'History', 'Books'] as const;
export type Topic = { id: string; kind: string; name: Three; also: string[]; picture: string; one: Three; glance: Three; timeline: Three; parts: Three; related: string[]; sources: string[] };

export function toTopics(rows: unknown): Topic[] {
  const seen = new Set<string>();
  return (Array.isArray(rows) ? rows : []).filter((r) => r && typeof r === 'object').map((o: Record<string, unknown>) => ({
    id: str(o.id), kind: str(o.kind), name: three(o, 'name'), also: str(o.also).split('|').map(str).filter(Boolean), picture: str(o.picture), one: three(o, 'one'),
    glance: three(o, 'glance'), timeline: three(o, 'timeline'), parts: three(o, 'parts'), related: str(o.related).split('|').map(str).filter(Boolean), sources: sourcesList(o.sources),
  })).filter((t) => { const ok = !!t.id && !!t.name.en && !!t.one.en && !seen.has(t.id); seen.add(t.id); return ok; });
}
/** "1606 | what happened", one to a line: the year or label, and the rest. */
export const pairs = (text: string): [string, string][] => text.split('\n').map((l) => l.split('|')).filter((p) => p.length > 1).map(([a, ...b]) => [a.trim(), b.join('|').trim()]);
/** "## A heading" and the lines under it. */
export const partsOf = (text: string): { title: string; text: string }[] => text.split(/^## /m).filter((p) => p.trim()).map((p) => { const [title, ...rest] = p.split('\n'); return { title: title.trim(), text: rest.join('\n').trim() }; });
export function byKind(list: Topic[]): { kind: string; items: Topic[] }[] {
  const kinds = [...KINDS, ...new Set(list.map((t) => t.kind).filter((k) => !(KINDS as readonly string[]).includes(k)))];
  return kinds.map((kind) => ({ kind, items: list.filter((t) => t.kind === kind) })).filter((g) => g.items.length);
}

// ---------- the glossary ----------
export type Entry = { key: string; name: Three; line: Three; names: Record<Lang, string[]>; picture: string; href: { pathname: string; params: Record<string, string> } };
export type Lists = { topics?: unknown; gurus?: { id: string; name: string; years: string }[]; historic_gurdwaras?: unknown; personalities?: unknown; sikh_terms?: unknown; pictures?: { id: string; guru: string; gurdwara: string }[] };
const SHORT = /^(Gurdwara Sri|Gurdwara|Takht Sri|Sri|ਗੁਰਦੁਆਰਾ ਸ੍ਰੀ|ਗੁਰਦੁਆਰਾ|ਤਖ਼ਤ ਸ੍ਰੀ|ਸ੍ਰੀ|गुरुद्वारा श्री|गुरुद्वारा|तख़्त श्री|श्री) /;
// "Sri Harmandir Sahib" is also called "Harmandir Sahib". What is left must still be a name by itself (two words or more).
const withShort = (n: string) => { const s = n.replace(SHORT, ''); return s !== n && s.includes(' ') ? [n, s] : [n]; };
// Other spellings our own texts, and the texts already on a server, have for a name: each opens the same page. The page's own name stays as it is.
const OTHER: Record<string, string[]> = {
  'guru:g3': ['ਗੁਰੂ ਅਮਰਦਾਸ ਜੀ', 'गुरु अमरदास जी'], 'guru:g4': ['ਗੁਰੂ ਰਾਮਦਾਸ ਜੀ', 'गुरु रामदास जी'], 'guru:g6': ['ਗੁਰੂ ਹਰਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ', 'गुरु हरिगोबिंद साहिब जी'],
  'guru:g7': ['ਗੁਰੂ ਹਰਿਰਾਇ ਸਾਹਿਬ ਜੀ', 'गुरु हरि राय साहिब जी'], 'guru:g8': ['ਗੁਰੂ ਹਰਿ ਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ', 'गुरु हरि कृष्ण साहिब जी', 'गुरु हरकृष्ण साहिब जी'],
  'guru:g9': ['ਗੁਰੂ ਤੇਗ਼ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ', 'गुरु तेग़ बहादुर साहिब जी'], 'person:p-bhai-kanhaiya': ['ਭਾਈ ਕਨ੍ਹਈਆ ਜੀ', 'ਭਾਈ ਕਨ੍ਹੱਈਆ ਜੀ'],
};
/** `word`: a name of the app in Punjabi or Hindi (the app's own tables), for the lists that are written in English only. */
export function glossary(lists: Lists, word: (lang: Lang, en: string) => string = (_l, en) => en): Entry[] {
  const inThree = (en: string, pa = '', hi = ''): Three => ({ en, pa: pa || word('pa', en), hi: hi || word('hi', en) });
  const out: Entry[] = [], taken: Record<Lang, Set<string>> = { en: new Set(), pa: new Set(), hi: new Set() };
  const add = (key: string, name: Three, line: Three, names: string[][], picture: string, pathname: string, params: Record<string, string>) => {
    const own = {} as Record<Lang, string[]>;
    (['en', 'pa', 'hi'] as const).forEach((l, i) => {
      // A name in the wrong letters (no Punjabi written yet), a very short word (Ang, ਅੰਗ) and a name something else already has: no link.
      const right = (n: string) => (l === 'en' ? /^[A-Za-z]/.test(n) : l === 'pa' ? /^[\u0A00-\u0A7F]/.test(n) : /^[\u0900-\u097F]/.test(n)) && n.length > 3 && !taken[l].has(n.toLowerCase());
      own[l] = [...new Set([...names[i], ...(OTHER[key] ?? [])])].filter(right);
      own[l].forEach((n) => taken[l].add(n.toLowerCase()));
    });
    out.push({ key, name, line, names: own, picture, href: { pathname, params } });
  };
  const alsoIn = (t: Topic, re: RegExp) => t.also.filter((a) => re.test(a));
  for (const t of toTopics(lists.topics)) add(`topic:${t.id}`, t.name, t.one, [[...withShort(t.name.en), ...alsoIn(t, /^[A-Za-z]/)], [...withShort(t.name.pa), ...alsoIn(t, /^[\u0A00-\u0A7F]/)], [...withShort(t.name.hi), ...alsoIn(t, /^[\u0900-\u097F]/)]], t.picture, '/topic/[id]', { id: t.id });
  for (const g of lists.gurus ?? []) { const n = inThree(g.name); add(`guru:${g.id}`, n, { en: g.years, pa: g.years, hi: g.years }, [[n.en], [n.pa], [n.hi]], lists.pictures?.find((p) => p.guru === g.id)?.id ?? '', '/guru/[id]', { id: g.id }); }
  for (const p of toHistoric(lists.historic_gurdwaras)) {
    const n = inThree(p.name, p.gurmukhi), first = (t: string) => { const line = t.split('\n')[0]; return line.match(/^.*?[.।](?=\s|$)/)?.[0] ?? line; };
    add(`place:${p.id}`, n, { en: first(p.history), pa: first(p.historyPa), hi: first(p.historyHi) }, [withShort(n.en), withShort(n.pa), withShort(n.hi)], lists.pictures?.find((x) => x.gurdwara === p.id)?.id ?? '', '/historic-gurdwaras', { open: p.id });
  }
  for (const p of toPersonalities(lists.personalities)) { const n = inThree(p.name, p.gurmukhi); add(`person:${p.id}`, n, { en: p.summary, pa: p.summaryPa, hi: p.summaryHi }, [[n.en], [n.pa], [n.hi]], '', '/personalities', { q: p.name }); }
  for (const t of toTerms(lists.sikh_terms)) add(`term:${t.term}`, inThree(t.term, t.gurmukhi, t.hindi), { en: t.en, pa: t.pa, hi: t.hi }, [[t.term], [t.gurmukhi], [t.hindi]], '', '/terms', { q: t.term });
  return out;
}

// ---------- the words in a text that open something ----------
export type Piece = { text: string; entry?: Entry };
const LETTER = /[A-Za-z0-9\u00C0-\u024F\u0900-\u0963\u0966-\u097F\u0A00-\u0A7F]/;
const whole = (s: string, at: number, n: number) => !LETTER.test(s[at - 1] ?? ' ') && !LETTER.test(s[at + n] ?? ' ');
// The same word where it means something else: ਅੰਮ੍ਰਿਤ ਵੇਲਾ is the hour before dawn, not the Amrit of the Khalsa; the order a governor gave is not the Hukam.
const OTHERWISE: Record<string, RegExp> = { 'term:Amrit': /_\s*(ਵੇਲ|वेल|vela)/i, 'term:Hukam': /(ਖ਼ਾਨ|ਬਾਦਸ਼ਾਹ|ख़ान|बादशाह) (ਦੇ|ਦਾ|के|का) _/ };
const otherwise = (key: string, s: string, at: number, n: number) => !!OTHERWISE[key]?.test(`${s.slice(Math.max(0, at - 24), at)}_${s.slice(at + n, at + n + 12)}`);
/** Cuts a text at the names of the glossary: the longest name at the earliest place, each thing once (`used`), at most `most` in one text, and
 *  never the page's own name (`self`). The pieces put together are the text, letter for letter. */
export function linked(text: string, lang: Lang, list: Entry[], used: Set<string> = new Set(), self = '', most = 3): Piece[] {
  if (/[\u0965]|\|\|/.test(text)) return [{ text }]; // a line of Gurbani given in a story stays as it is
  const low = text.toLowerCase(), found: { at: number; n: number; entry: Entry }[] = [];
  // The page's own name is never a link, and nothing inside it is one either.
  const mine = list.find((e) => e.key === self)?.names[lang] ?? [];
  const said = [...text.matchAll(/\u201C[^\u201D]*\u201D/g)].map((m) => [m.index, m.index + m[0].length]); // and so do words given as somebody's own
  const inMine = (at: number) => said.some(([a, b]) => at >= a && at < b) || mine.some((m) => { const w = m.toLowerCase(); for (let i = low.indexOf(w); i >= 0; i = low.indexOf(w, i + 1)) if (at >= i && at < i + w.length) return true; return false; });
  for (const entry of list) {
    if (entry.key === self || used.has(entry.key)) continue;
    for (const name of entry.names[lang]) {
      const word = name.toLowerCase();
      for (let at = low.indexOf(word); at >= 0; at = low.indexOf(word, at + 1)) if (whole(low, at, word.length) && !inMine(at) && !otherwise(entry.key, text, at, word.length)) { found.push({ at, n: name.length, entry }); break; }
    }
  }
  found.sort((a, b) => a.at - b.at || b.n - a.n);
  const out: Piece[] = []; let pos = 0, count = 0;
  for (const f of found) {
    if (f.at < pos || count >= most || used.has(f.entry.key)) continue;
    if (f.at > pos) out.push({ text: text.slice(pos, f.at) });
    out.push({ text: text.slice(f.at, f.at + f.n), entry: f.entry });
    used.add(f.entry.key); pos = f.at + f.n; count++;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}
export const nameIn = (e: { name: Three }, lang: string) => inLang(e.name, lang);
/** The things a topic leads to, those that are there: "guru:g6", "place:hg-akal-takht", "topic:seva", "term:Langar". */
export const relatedOf = (t: Topic, list: Entry[]): Entry[] => t.related.map((k) => list.find((e) => e.key === k)).filter((e): e is Entry => !!e);

// A page as words to send: its name, its one line, its parts and where it came from. The Lang's own text, or the English.
export function shareTopic(x: Topic, lang: string, from: string): string {
  return [inLang(x.name, lang), inLang(x.one, lang), ...partsOf(inLang(x.parts, lang)).map((p) => `${p.title}\n${p.text}`), from].filter(Boolean).join('\n\n');
}
