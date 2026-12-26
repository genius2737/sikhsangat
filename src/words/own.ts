// The owner's own words (dashboard, App words): what an English, Punjabi or Hindi word of the app was changed to. They come
// with the content (`words`, src/content.tsx), so the saved copy has them offline, and every word that is shown asks here:
// the tables by their English (src/words/words.ts), and the words written in the code through babel/appWords.js.
// With nothing changed each function gives back what it was given after one look, so an unchanged app costs nothing.
// Names only: Gurbani is never asked for here. No imports, so Node can test it (src/words/own.test.mjs).
export type OwnLang = 'en' | 'pa' | 'hi';
type Three = { en?: string; pa?: string; hi?: string };
/** k: by the app's own English word (or `bani:<id>`); v: a line made with a number or a name in it, by that line as the code has it. */
export type OwnWords = { k: Record<string, Three>; v: Record<string, string> };

let k = new Map<string, Three>(), v = new Map<string, string>(), was = new Map<string, string>();
let lines: { re: RegExp; holes: string[]; en: string }[] = []; // changed English lines with holes, for a sentence already filled
let from: unknown, text = '', lang: OwnLang = 'en', count = 0;

const isObj = (x: unknown): x is Record<string, unknown> => !!x && typeof x === 'object' && !Array.isArray(x);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const fillHoles = (s: string, holes?: Record<string, unknown>) => (holes ? s.replace(/\{(\w+)\}/g, (m, h) => (h in holes ? String(holes[h]) : m)) : s);

/** Takes the owner's words from the content. Anything that is not of the known shape is left out. The same object again does nothing. */
export function setOwnWords(raw: unknown): void {
  if (raw === from) return;
  from = raw;
  const now = isObj(raw) ? JSON.stringify(raw) : '';
  if (now === text) return; // a refresh with the same words: nothing is drawn again for it
  text = now;
  k = new Map(); v = new Map(); was = new Map(); lines = []; count++;
  if (!isObj(raw)) return;
  for (const [en, x] of Object.entries(isObj(raw.k) ? raw.k : {})) {
    if (!isObj(x)) continue;
    const t: Three = {};
    for (const l of ['en', 'pa', 'hi'] as const) if (typeof x[l] === 'string' && x[l]) t[l] = x[l] as string;
    k.set(en, t);
    if (!t.en) continue;
    if (!was.has(t.en)) was.set(t.en, en);
    if (!/\{\w+\}/.test(en)) continue;
    const holes: string[] = [];
    lines.push({ en: t.en, holes, re: new RegExp('^' + en.split(/(\{\w+\})/).map((bit) => { const m = /^\{(\w+)\}$/.exec(bit); if (!m) return esc(bit); holes.push(m[1]); return '(.+?)'; }).join('') + '$') });
  }
  for (const [line, x] of Object.entries(isObj(raw.v) ? raw.v : {})) if (typeof x === 'string' && x) v.set(line, x);
}
/** The language the page is drawn in, for words written straight on a screen (src/onboarding/store.tsx sets it). */
export const setOwnLang = (l: string) => { lang = l === 'pa' || l === 'hi' ? l : 'en'; };
/** Changes with every new set of words: part of the key of anything that keeps finished text. */
export const ownVersion = () => count;
export const hasOwnWords = () => k.size > 0 || v.size > 0;

/** The owner's word for the app's own English `en` in `l`; undefined when that language was not changed. */
export const ownWord = (l: string, en: string): string | undefined => (k.size ? k.get(en)?.[l as OwnLang] : undefined);
/** The app's own English behind a word the owner wrote, when `text` is one. */
export const wasWord = (text: string): string | undefined => (was.size ? was.get(text) : undefined);

/** A word of a table in `l`. `inTable` gives the table's word, or the English itself when it has none. */
export function sayWord(l: string, en: string, inTable: (l: string, en: string) => string): string {
  if (!k.size) return l === 'en' ? en : inTable(l, en);
  const own = ownWord(l, en);
  if (own !== undefined) return own;
  if (l === 'en') return en;
  const word = inTable(l, en);
  if (word !== en) return word;
  const old = wasWord(en); // the English was already the owner's: its Punjabi or Hindi is under the app's own English
  if (old !== undefined) { const w = ownWord(l, old) ?? inTable(l, old); return w === old ? en : w; }
  return ownWord('en', en) ?? en;
}

/** An English sentence made in the code ("3 of 5 right today"), with the owner's wording of it where there is one. */
export function saidOwn(text: string): string {
  if (!k.size) return text;
  const one = (s: string): string | undefined => {
    const own = ownWord('en', s);
    if (own !== undefined) return own;
    for (const x of lines) { const m = x.re.exec(s); if (m) return fillHoles(x.en, Object.fromEntries(x.holes.map((h, i) => [h, m[i + 1]]))); }
    return undefined;
  };
  const whole = one(text);
  if (whole !== undefined) return whole;
  // Sentence, the space or empty line after it, sentence: the spaces stay as they were, so paragraphs stay apart.
  const bits = text.replace(/([.!?…])(\s+)/g, '$1\0$2\0').split('\0');
  return bits.length < 2 ? text : bits.map((b, i) => (i % 2 ? b : one(b) ?? b)).join('');
}

/** Every word and every made sentence of a table, through `say`: { save: 'Save', left: (n) => `${n} left` }. */
export function eachWord<T>(words: T, say: (s: string) => string): T {
  const each = (x: unknown): unknown =>
    typeof x === 'string' ? say(x)
      : typeof x === 'function' ? (...a: unknown[]) => each(x(...a))
        : Array.isArray(x) ? x.map(each)
          : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([key, y]) => [key, each(y)])) : x;
  return each(words) as T;
}

// ---------- put into the code by babel/appWords.js ----------
/** `<T>Home</T>`: English written on a screen, in the language of the page. */
export function plain(text: string, holes?: Record<string, unknown>): string {
  return fillHoles(!k.size ? text : ownWord(lang, text) ?? ownWord('en', text) ?? text, holes);
}
/** `(n) => \`${n} left\``: a line a table makes, whatever its language. */
export function made(text: string, holes?: Record<string, unknown>): string {
  return fillHoles(!v.size ? text : v.get(text) ?? text, holes);
}
// The app's own word at each place that reads the owner's: a table may be put together a second time (its Punjabi comes later).
const first = new WeakMap<object, Record<string, string>>();
// One line of a table from then on reads the owner's word when it is looked at, and its own when there is none.
function bind(o: Record<string, unknown>, at: string, l: OwnLang, en: string) {
  const d = Object.getOwnPropertyDescriptor(o, at);
  if (!d || !d.configurable || typeof d.value !== 'string' || !d.value) return;
  const own = l === 'en' ? en : d.value;
  first.set(o, { ...first.get(o), [at]: own });
  lookAt(o, at, l, en, own);
}
function lookAt(o: Record<string, unknown>, at: string, l: OwnLang, key: string, own: string) {
  Object.defineProperty(o, at, { enumerable: true, configurable: true, get: () => ownWord(l, key) ?? own, set: (x) => { Object.defineProperty(o, at, { value: x, writable: true, enumerable: true, configurable: true }); } });
}
/** The app's own words of one entry in the three languages, whatever the owner changed: search finds the old name too. */
export const firstWords = (x: { en: string; pa?: string; hi?: string }): string[] => { const f = first.get(x) ?? {}; return (['en', 'pa', 'hi'] as const).map((l) => f[l] ?? x[l] ?? '').filter(Boolean); };
function together(en: unknown, pa: unknown, hi: unknown) {
  if (!en || typeof en !== 'object') return;
  const t = en as Record<string, unknown>, p = (pa ?? {}) as Record<string, unknown>, h = (hi ?? {}) as Record<string, unknown>;
  for (const at of Object.keys(t)) {
    const seen = first.get(t)?.[at] ?? t[at];
    if (typeof seen !== 'string') { together(seen, p[at], h[at]); continue; }
    if (!seen) continue;
    const own = wasWord(seen) ?? seen; // copied from another table (`...TEXT`) after the owner's words were read in
    bind(p, at, 'pa', own); bind(h, at, 'hi', own); bind(t, at, 'en', own);
  }
}
/** A set of words in the three languages, one word ({ en, pa, hi }) or whole tables of them, read through the owner's words. */
export function live<T>(set: T): T {
  if (!isObj(set)) return set;
  const { en, pa, hi } = set;
  if (typeof en === 'string') { const own = wasWord(en) ?? en; if (en) { bind(set, 'pa', 'pa', own); bind(set, 'hi', 'hi', own); bind(set, 'en', 'en', own); } } else together(en, pa, hi);
  return set;
}
/** A table that is English in this file and gets its Punjabi and Hindi in another. */
export const liveEnglish = <T>(table: T): T => { together(table, null, null); return table; };

// ---------- the names of the banis, by their BaniDB number (never their text) ----------
/** The owner's name of a bani in `l`; undefined when it was not changed. */
export const ownBani = (l: string, id: number | string): string | undefined => ownWord(l, `bani:${id}`);
/** Every name the owner gave a bani, for search. The names it had before stay beside these. */
export const ownBaniNames = (id: number | string): string[] => Object.values(k.get(`bani:${id}`) ?? {});
/** A bani of a list, its names read through the owner's: title (English), gurmukhi and hindiTranslit. */
export function liveBani<T extends { id: number }>(b: T): T {
  const o = b as Record<string, unknown>, key = `bani:${b.id}`;
  for (const [at, l] of [['title', 'en'], ['gurmukhi', 'pa'], ['hindiTranslit', 'hi']] as const) if (typeof Object.getOwnPropertyDescriptor(o, at)?.value === 'string') lookAt(o, at, l, key, o[at] as string);
  return b;
}
