// Reading scripts and meanings for the kirtan karaoke lines. Pure (no React, no native modules), so it runs under plain
// Node tests (src/library/kirtantext.test.mjs).
//
// Three reading scripts of the same Gurbani line, chosen together or alone (at least one):
//   gurmukhi   - the original, exactly as in the timing file (BaniDB's own SGGS text)
//   roman      - English transliteration in Roman script (BaniDB)
//   devanagari - Hindi transliteration in Devanagari script (BaniDB)
// and, independently, none, one, two or all three meanings of that line (translations, never transliterations):
//   pa - Punjabi meaning, hi - Hindi meaning, en - English meaning (BaniDB).
// Meanings belong to the whole line: no word-by-word pairing is made up. A line's aids are used only when BaniDB's
// Gurmukhi for that line id is exactly the line in the timing file, so a transliteration or meaning can never sit
// under a different line. Nothing is invented: a missing aid is left out and the screen says so.

export type Script = 'gurmukhi' | 'roman' | 'devanagari';
export type Meaning = 'pa' | 'hi' | 'en';
export const SCRIPTS: Script[] = ['gurmukhi', 'roman', 'devanagari'];
export const MEANINGS: Meaning[] = ['pa', 'hi', 'en'];

export const SCRIPT_TEXT: Record<Script, { label: string; a11y: string }> = {
  gurmukhi: { label: 'ਗੁਰਮੁਖੀ', a11y: 'Gurmukhi, the original' },
  roman: { label: 'English letters', a11y: 'Words in English letters' },
  devanagari: { label: 'देवनागरी', a11y: 'Hindi transliteration in Devanagari' },
};
export const MEANING_TEXT: Record<Meaning, { label: string; a11y: string }> = {
  pa: { label: 'ਪੰਜਾਬੀ', a11y: 'Punjabi meaning' },
  hi: { label: 'हिन्दी', a11y: 'Hindi meaning' },
  en: { label: 'English', a11y: 'English meaning' },
};

// paFallback: pa is not translation.pu.ss (feat_meanings_punjabi shows only that one).
export type LineAids = { roman?: string; devanagari?: string; pa?: string; paFallback?: boolean; hi?: string; en?: string };
// Who wrote each meaning, by BaniDB's key, for the credit line. Only names that are certain are given.
export const TRANSLATORS: Record<string, string> = {
  'en.bdb': 'BaniDB', 'en.ssk': 'Dr. Sant Singh Khalsa', 'en.ms': 'Bhai Manmohan Singh',
  'pa.ss': 'Prof. Sahib Singh', 'pa.ft': 'Faridkot Teeka', 'pa.bdb': 'BaniDB',
  'hi.ss': 'Prof. Sahib Singh (Hindi)', 'hi.sts': 'BaniDB Hindi',
};

const s = (v: unknown) => (typeof v === 'string' ? v.trim() : '');
const uni = (v: any) => s(v && typeof v === 'object' ? v.unicode : v);
export const norm = (g: string) => g.normalize('NFC').replace(/\s+/g, ' ').trim();

// The first non-empty of the keys, with which key it was.
function first(o: any, keys: string[], get: (v: any) => string = s): [string, string] | null {
  for (const k of keys) { const v = get(o?.[k]); if (v) return [v, k]; }
  return null;
}

// The aids of one BaniDB verse (field names checked against the live API: transliteration.english / .hindi,
// translation.pu.<k>.unicode, translation.hi.<k>, translation.en.<k>).  collects the translation keys used.
export function aidsOfVerse(v: any, used: Set<string> = new Set()): LineAids {
  const tl = v?.transliteration ?? {}, tr = v?.translation ?? {};
  const a: LineAids = {};
  const roman = first(tl, ['english', 'en']);
  if (roman) a.roman = roman[0];
  const dev = first(tl, ['hindi', 'hi']);
  // BaniDB sometimes fills the Hindi transliteration with Gurmukhi; that is not Devanagari. A line that is Devanagari with
  // a single Gurmukhi sign in it (the first line of Japji Sahib starts with ੴ) is still BaniDB's Devanagari line.
  if (dev && isDevanagari(dev[0])) a.devanagari = dev[0];
  const pa = first(tr.pu, ['ss', 'ft', 'bdb'], uni);
  if (pa) { a.pa = pa[0]; used.add(`pa.${pa[1]}`); if (pa[1] !== 'ss') a.paFallback = true; }
  const hi = first(tr.hi, ['ss', 'sts']);
  if (hi) { a.hi = hi[0]; used.add(`hi.${hi[1]}`); }
  const en = first(tr.en, ['bdb', 'ssk', 'ms']);
  if (en) { a.en = en[0]; used.add(`en.${en[1]}`); }
  return a;
}
const count = (s: string, re: RegExp) => (s.match(re) ?? []).length;
const isDevanagari = (t: string) => count(t, /[ऀ-ॿ]/g) > count(t, /[਀-੿]/g);

// Aids per BaniDB line id from GET /v2/shabads/:id, for the lines whose Gurmukhi matches exactly.
export function aidsFromShabad(raw: unknown, want: Map<number, string>, used: Set<string> = new Set()): Map<number, LineAids> {
  const out = new Map<number, LineAids>();
  const verses = raw && typeof raw === 'object' && Array.isArray((raw as any).verses) ? (raw as any).verses : [];
  for (const v of verses) {
    const id = v?.verseId;
    if (!Number.isInteger(id) || !want.has(id)) continue;
    if (norm(s(v?.verse?.unicode)) !== norm(want.get(id)!)) continue; // not the same line: use nothing from it
    out.set(id, aidsOfVerse(v, used));
  }
  return out;
}

// Aids per line number of an ang from GET /v2/angs/:ang/G (the answer's page list), for the lines whose Gurmukhi matches
// exactly. Used by the word-timed paath tracks, which know the ang and line but not BaniDB's verse id.
export function aidsFromPage(raw: unknown, want: Map<number, string>, used: Set<string> = new Set()): Map<number, LineAids> {
  const out = new Map<number, LineAids>();
  const verses = raw && typeof raw === 'object' && Array.isArray((raw as any).page) ? (raw as any).page : [];
  for (const v of verses) {
    const n = v?.lineNo;
    if (!Number.isInteger(n) || !want.has(n) || out.has(n)) continue;
    if (norm(s(v?.verse?.unicode)) !== norm(want.get(n)!)) continue;
    out.set(n, aidsOfVerse(v, used));
  }
  return out;
}

// The same by the line's own Gurmukhi: two or three verses often stand on one printed line of an Ang, so a line number does not
// name a verse, and each of them got the first one's meaning. A line that stands twice on an Ang has the same words, so the same aids.
export const lineKey = (gur: string) => norm(gur);
export function aidsOfAng(raw: unknown, lines: readonly string[], used: Set<string> = new Set()): Map<string, LineAids> {
  const want = new Set(lines.map(lineKey)), out = new Map<string, LineAids>();
  const verses = raw && typeof raw === 'object' && Array.isArray((raw as any).page) ? (raw as any).page : [];
  for (const v of verses) { const k = lineKey(s(v?.verse?.unicode)); if (k && want.has(k) && !out.has(k)) out.set(k, aidsOfVerse(v, used)); }
  return out;
}

// The credit line for the aids shown.
export function aidsCredit(used: Iterable<string>, shown: { scripts: Script[]; meanings: Meaning[] }): string {
  const names = [...new Set([...used].filter((k) => shown.meanings.includes(k.split('.')[0] as Meaning)).map((k) => TRANSLATORS[k] || 'BaniDB'))];
  const parts: string[] = [];
  if (shown.scripts.some((x) => x !== 'gurmukhi')) parts.push('Transliteration: BaniDB');
  if (names.length) parts.push(`Meanings: ${names.join(', ')} (via BaniDB)`);
  return parts.join('. ');
}

// The rows to show for one line, in reading order: the chosen scripts, then the chosen meanings. `missing` names what
// was chosen but has no text for this line.
export type Row = { kind: 'script' | 'meaning'; key: Script | Meaning; text: string };
export function rowsFor(gur: string, aids: LineAids | undefined, scripts: Script[], meanings: Meaning[]): { rows: Row[]; missing: (Script | Meaning)[] } {
  const rows: Row[] = [], missing: (Script | Meaning)[] = [];
  for (const sc of scripts) {
    const text = sc === 'gurmukhi' ? gur : sc === 'roman' ? aids?.roman : aids?.devanagari;
    if (text) rows.push({ kind: 'script', key: sc, text }); else missing.push(sc);
  }
  for (const m of meanings) {
    const text = aids?.[m];
    if (text) rows.push({ kind: 'meaning', key: m, text }); else missing.push(m);
  }
  return { rows, missing };
}

// Saved choices: at least one script (Gurmukhi by default), any meanings (none by default), in a fixed order.
export type TextPrefs = { scripts: Script[]; meanings: Meaning[] };
export const DEFAULT_TEXT_PREFS: TextPrefs = { scripts: ['gurmukhi'], meanings: [] };
export function cleanTextPrefs(raw: unknown): TextPrefs {
  let r: any = raw;
  if (typeof raw === 'string') { try { r = JSON.parse(raw); } catch { r = null; } }
  const scripts = SCRIPTS.filter((x) => Array.isArray(r?.scripts) && r.scripts.includes(x));
  const meanings = MEANINGS.filter((x) => Array.isArray(r?.meanings) && r.meanings.includes(x));
  return { scripts: scripts.length ? scripts : [...DEFAULT_TEXT_PREFS.scripts], meanings };
}
// Turning one choice on or off; the last script cannot be turned off.
export function toggleScript(p: TextPrefs, sc: Script): TextPrefs {
  const on = p.scripts.includes(sc);
  if (on && p.scripts.length === 1) return p;
  return cleanTextPrefs({ ...p, scripts: on ? p.scripts.filter((x) => x !== sc) : [...p.scripts, sc] });
}
export function toggleMeaning(p: TextPrefs, m: Meaning): TextPrefs {
  const on = p.meanings.includes(m);
  return cleanTextPrefs({ ...p, meanings: on ? p.meanings.filter((x) => x !== m) : [...p.meanings, m] });
}

// The distinct shabads of a timing file's lines (a live recording may hold up to three).
export function shabadsOf(lines: Iterable<{ shabad?: number | null }>): number[] {
  const out = new Set<number>();
  for (const l of lines) if (l.shabad && Number.isInteger(l.shabad) && l.shabad > 0) out.add(l.shabad);
  return [...out].slice(0, 5);
}
