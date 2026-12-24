// Which Gurbani lines may stand alone on a card (the Pangti of the day, its wallpaper, the status cards, and the daily
// Pangti reminder, which only opens the Pangti screen). Before 24 Dec 2026 any line short enough could be chosen, so one
// day the card showed only the line in which Bhagat Ravidas Ji names the birth the world looked down on: read without its
// shabad, it says the opposite of what the shabad says.
//
// Two things decide, in this order:
//  1. The granthi's own list (the dashboard list "Pangti lines", collection pangti_lines). A line marked "no" is never
//     offered. A line marked "yes" by a named person may be offered, and on a day that has such lines only they are.
//     The list starts empty: nobody has approved any line yet, and nothing here says otherwise.
//  2. Until then, the block below: a line is held back when its own words, or the meaning BaniDB gives with it, name a
//     caste, birth or trade, another community, or use harsh words, or when the meaning stops half way through a
//     sentence. The block can only hold a line back. It never changes a word of Gurbani or of its meaning, and passing
//     it is not an approval. The word lists are ours and are for a granthi to correct (docs/PANGTI-LINES.md).
// Pure functions, no network: src/dailyquote/alone.test.mjs runs them in Node.

export type AloneRow = { line: string; alone: 'yes' | 'no' };
export type Rule = { yes: ReadonlySet<string>; no: ReadonlySet<string> };
export const NO_RULE: Rule = { yes: new Set(), no: new Set() };
export type LineText = { gurmukhi: string; english?: string; punjabi?: string; hindi?: string };

// A line as it is compared with the list: its words only, so an extra space, a verse mark or a number makes no difference.
export const lineKey = (gurmukhi: string) => wordsOf(gurmukhi).join(' ');

// The dashboard's rows (content.pangti_lines) as a rule. "no" wins when a line is in the list twice.
export function ruleFrom(rows: unknown): Rule {
  const yes = new Set<string>(), no = new Set<string>();
  for (const r of Array.isArray(rows) ? rows : []) {
    const key = typeof r?.line === 'string' ? lineKey(r.line) : '';
    if (!key) continue;
    if (r.alone === 'yes') yes.add(key); else if (r.alone === 'no') no.add(key);
  }
  for (const k of no) yes.delete(k);
  return { yes, no };
}

const wordsOf = (s: string | undefined) => String(s || '').normalize('NFC').split(/[^\p{L}\p{M}]+/u).filter(Boolean);
// Nasal, doubling and dot signs out (ਚੰਡਾਲ, ਖੱਤਰੀ, ਸ਼ੂਦਰ), so one spelling in the lists covers the ways a word is written.
const plain = (w: string) => w.replace(/[\u0A01\u0A02\u0A3C\u0A70\u0A71\u0901\u0902\u093C]/g, '');

type Kind = 'birth' | 'community' | 'harsh';
// `starts`: any word that begins so. `whole`: only the word itself, where a longer or shorter word means something else.
const LISTS: Record<Kind, { starts: string[]; whole: string[]; english: RegExp }> = {
  birth: {
    starts: ['ਚਮਾਰ', 'ਚਮਿਆਰ', 'ਚਮਰਟ', 'ਢੇਢ', 'ਬਾਢਲ', 'ਕੁਟਬਾਢਲ', 'ਨੀਚ', 'ਕਮਜਾਤ', 'ਕੁਜਾਤ', 'ਅਜਾਤ', 'ਬ੍ਰਾਹਮਣ', 'ਬ੍ਰਹਮਣ', 'ਬ੍ਰਾਹਮਨ', 'ਬ੍ਰਹਮਨ', 'ਬਾਮਣ', 'ਬਾਮਨ',
      'ਖਤ੍ਰੀ', 'ਖਤਰੀ', 'ਸੂਦ੍ਰ', 'ਸੂਦਰ', 'ਚਡਾਲ', 'ਜੁਲਾਹ', 'ਛੀਪ', 'ਕਸਾਈ', 'ਅਛੂਤ', 'ਮੋਚੀ', 'ਕੁਲਹੀਨ',
      'चमार', 'नीच', 'ब्राह्मण', 'ब्राहमण', 'ब्राह्मन', 'क्षत्रिय', 'क्षत्री', 'खत्री', 'शूद्र', 'चडाल', 'चाडाल', 'चाण्डाल', 'चण्डाल', 'जुलाह', 'अछूत', 'मोची', 'कसाई'],
    whole: ['ਜਾਤਿ', 'ਜਾਤੀ', 'ਜਾਤ', 'ਜਾਤੀਆ', 'ਵਰਨ', 'ਵਰਨੁ', 'ਵਰਨਾ', 'ਬਰਨ', 'ਬਰਨੁ', 'ਬਰਨਾ', 'ਸੂਦ', 'ਸੂਦੁ', 'ਸੂਦਾ', 'ਵੈਸ', 'ਵੈਸੁ', 'ਡੂਮ', 'ਡੋਮ', 'ਢੋਰ', 'ਢੋਵਤਾ',
      'जाति', 'जाती', 'जात', 'जातिया', 'जातियो', 'वर्ण', 'वर्णो', 'वैश्य', 'निम्न'],
    english: /\b(caste|castes|outcaste?s?|untouchables?|lowly|low|lower|lowest|low-?born|high-?born|birth and social|social (class|status|standing)|leather\w*|chama+rs?|shoe-?makers?|cobblers?|tanners?|weavers?|calico|butchers?|br[ah]+mi?a?ns?|kh?'?s?h?aa?tt?ri(ya+)?s?|soodraa?s?|shudraa?s?|sudraa?s?|vaishyaa?s?|vaisyaa?s?|cha+nda+la?s?|pariahs?)\b/i,
  },
  community: {
    starts: ['ਹਿਦੂ', 'ਤੁਰਕ', 'ਮੁਸਲਮਾਨ', 'ਮਲੇਛ', 'ਪਡਿਤ', 'ਪਾਡੇ', 'ਕਾਜੀ', 'हिदू', 'हिन्दू', 'तुर्क', 'मुसलमान', 'म्लेच्छ', 'मलेच्छ', 'पडित', 'पण्डित', 'काजी'],
    whole: ['ਮੁਲਾ', 'ਸੇਖ', 'ਸੇਖੁ', 'मुल्ला', 'शेख'],
    english: /\b(hindus?|muslims?|turks?|turkish|qaa?z(i|ee)s?|mullahs?|sha?y?a?ikhs?|shaykhs?|pandits?|barbarians?|infidels?)\b/i,
  },
  harsh: {
    starts: ['ਨਰਕ', 'ਦੋਹਾਗਣ', 'ਦੁਹਾਗਣ', 'ਵੇਸੁਆ', 'ਬੇਸੁਆ', 'ਵੇਸਵਾ', 'ਬੇਸਵਾ', 'ਵਿਧਵਾ', 'ਕੂਕਰ', 'ਸੂਕਰ', 'ਸੁਆਨ', 'ਗਰਧਬ', 'ਗਧ', 'ਗਦਹ', 'ਬਿਸਟਾ', 'ਵਿਸਟਾ', 'ਮੁਰਦਾਰ', 'ਹਰਾਮ', 'ਧ੍ਰਿਗ', 'ਧਿਗ', 'ਫਿਟ', 'ਲਾਨਤ',
      'नरक', 'वेश्या', 'विधवा', 'कुत्त', 'गधा', 'गधे', 'सूअर', 'विष्टा', 'धिक्कार'],
    whole: ['ਕੁਤਾ', 'ਕੁਤੇ', 'ਕੁਤੀ', 'ਕੁਤਿਆ', 'ਰਨ', 'ਰਨਾ', 'ਰਡ', 'ਰਡੀ', 'ਰਡੀਆ'],
    english: /\b(hell|cursed?|curses|whores?|prostitutes?|harlots?|widows?|bastards?|bitch(es)?|dogs?|donkeys?|ass|asses|pigs?|swine|manure|excrement|faeces|feces|corpses?|kill(s|ed|ing)?|slaughter\w*|murder\w*|suicide)\b/i,
  },
};

const hits = (kind: Kind, l: LineText): boolean => {
  const { starts, whole, english } = LISTS[kind];
  if (l.english && english.test(l.english)) return true;
  return [l.gurmukhi, l.punjabi, l.hindi].some((s) => wordsOf(s).map(plain).some((w) => whole.includes(w) || starts.some((x) => w.startsWith(plain(x)))));
};

// The meaning stops half way: it ends on a comma or a colon, or it begins in the middle of a sentence. Judged on the
// English meaning (or the Hindi or Punjabi one when there is no English), without BaniDB's verse numbers.
function unfinished(l: LineText): boolean {
  const m = String(l.english || l.hindi || l.punjabi || '').replace(/[|॥।\d\s]+$/u, '').replace(/^\s+/, '');
  return !!m && (/[,;:]$|(\.\.\.|…)$/u.test(m) || /^([a-z]|(And|But|Or|Then|Thus|So)\b)/.test(m));
}

export type Why = Kind | 'unfinished' | 'list' | '';
// Why a line is held back ('' when it passes). The list's own "no" and "yes" come first.
export function heldBack(l: LineText, rule: Rule = NO_RULE): Why {
  const key = lineKey(l.gurmukhi);
  if (rule.no.has(key)) return 'list';
  if (rule.yes.has(key)) return '';
  for (const k of ['birth', 'community', 'harsh'] as const) if (hits(k, l)) return k;
  return unfinished(l) ? 'unfinished' : '';
}

// The lines of a text that may stand alone, in their order: the approved ones when the text has any, else those that pass.
export function aloneLines<T extends LineText>(lines: readonly T[], rule: Rule = NO_RULE): T[] {
  const ok = lines.filter((l) => !heldBack(l, rule));
  const approved = ok.filter((l) => rule.yes.has(lineKey(l.gurmukhi)));
  return approved.length ? approved : ok;
}

// Where the whole shabad is read. A Hukamnama line: the Hukamnama page (both pages, and the card, take their day from
// loadCurrent, so it is the same day). A bani line: that bani. Else its Ang. null only when none of those is switched on.
export type Href = { pathname: string; params?: Record<string, string> };
export function fullShabad(from: { bani?: { id: number; name: string } | null; ang: number | null }, on: (flag: string) => boolean, hasServer: boolean): Href | null {
  if (from.bani && on('nitnem')) return { pathname: '/bani/[id]', params: { id: String(from.bani.id), title: from.bani.name } };
  if (!from.bani && on('daily_hukamnama') && hasServer) return { pathname: '/daily-hukamnama' };
  if (!from.bani && on('hukamnama')) return { pathname: '/hukamnama' };
  return from.ang && on('sggs') ? { pathname: '/sggs', params: { ang: String(from.ang) } } : null;
}
