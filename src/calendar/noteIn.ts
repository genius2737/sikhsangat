// The note of a calendar day in the app language (src/chrome/calendarNotes.ts has the words). The notes are written line by
// line from a few sentences with a month, a date or a number in them, so each line is matched to its sentence, its parts are
// put in the reader's own words, and the sentence is looked up. A line that is not one of them (the owner's own words) stays
// as typed. Tested against every starter note in ./noteIn.test.mjs.
import { MONTHS, MONTHS_GURMUKHI, MONTHS_HINDI } from '../review/logic.ts';
import { writtenDate } from '../chrome/dates.ts';

type Tr = (en: string, v?: Record<string, string>) => string;
const PATTERNS = [
  'The first day of {month}. Sangats gather to hear the Barah Maha (the twelve months) for {month} and the Hukamnama for the new month.',
  'Checked: the published SGPC jantri for {year} gives the same Bikrami Sangrand.',
  'Checked: the published SGPC jantri for {year} gives this day.',
  'Date rule: {n} {month} of the Nanakshahi ({year}) calendar.',
  'Date rule: {n} {month} of the Bikrami solar month, worked out by the app from the sun and moon.',
  'Date rule: {month} {half} {n}, worked out by the app from the sun and moon.',
  'Date rule: {day} of {month}, worked out by the app from the sun and moon.',
  'Date rule: {day} of {month} (lunar month), the day that begins with the {tithi} tithi at sunrise in Amritsar (worked out by the app from the sun and moon).',
  'Other date: {date} in the SGPC jantri (Bikrami) ({month} {half} {n}).',
  'Other date: {date} in the SGPC jantri (Bikrami) ({n} {month} of the Bikrami solar month).',
  'Other date: {date} in the SGPC jantri (Bikrami) ({day} of {month}).',
  'Other date: {date} in the SGPC jantri (Bikrami), when the sun enters the next sign of the zodiac.',
  'Needs review: Kept on {n} {month} of the Bikrami solar month, as the SGPC observed it in {year}; we found no {year2} Nanakshahi date for it.',
  'Needs review: Published calendars for {year} put this day both in the regular and in the extra (adhik) month of Jeth.',
  'Needs review: This is the historical date ({date}). We found no {year} Nanakshahi date for it, and the SGPC marks it on a day that moves each year ({date2}).',
];
const PART: Record<string, string> = {
  month: `(?:Adhik )?(?:${MONTHS.join('|')})`, half: 'Sudi|Vadi', day: 'Puranmashi|Masya|Panchami', tithi: 'new moon|full moon|fifth',
  n: '\\d{1,2}', year: '\\d{4}', year2: '\\d{4}', date: '(?:[A-Z][a-z]{2}, )?\\d{1,2} [A-Z][a-z]+ \\d{4}', date2: '\\d{1,2} [A-Z][a-z]+ in \\d{4}',
};
const RULES = PATTERNS.map((en) => {
  const names: string[] = [];
  const re = en.replace(/[.*+?^$()|[\]\\]/g, '\\$&').replace(/\{(\w+)\}/g, (_, k) => {
    if (names.includes(k)) return `\\${names.indexOf(k) + 1}`;
    names.push(k);
    return `(${PART[k]})`;
  });
  return { en, names, re: new RegExp(`^${re}$`) };
});
const ASK = 'Please ask your Gurdwara or a granthi which day your sangat keeps.';
const HALF: Record<string, [string, string]> = { Sudi: ['ਸੁਦੀ', 'सुदी'], Vadi: ['ਵਦੀ', 'वदी'], Adhik: ['ਅਧਿਕ', 'अधिक'] };

function part(name: string, v: string, lang: 'pa' | 'hi', tr: Tr): string {
  const i = lang === 'pa' ? 0 : 1;
  if (name === 'month') return v.split(' ').map((w) => HALF[w]?.[i] ?? (lang === 'pa' ? MONTHS_GURMUKHI : MONTHS_HINDI)[(MONTHS as readonly string[]).indexOf(w)]).join(' ');
  if (name === 'half') return HALF[v][i];
  if (name === 'day') return tr(v);
  if (name === 'tithi') return tr(v === 'new moon' ? 'Masya' : v === 'full moon' ? 'Puranmashi' : 'Panchami');
  if (name.startsWith('date')) return writtenDate(v.replace(/^[A-Z][a-z]{2}, /, '').replace(' in ', ' '), lang);
  return v;
}
function line(s: string, lang: 'pa' | 'hi', tr: Tr): string {
  if (s.endsWith(' ' + ASK)) return `${line(s.slice(0, -ASK.length - 1), lang, tr)} ${tr(ASK)}`;
  for (const r of RULES) {
    const m = r.re.exec(s);
    if (m) return tr(r.en, Object.fromEntries(r.names.map((k, i) => [k, part(k, m[i + 1], lang, tr)])));
  }
  return tr(s);
}
export const noteIn = (note: string, lang: string, tr: Tr): string =>
  (lang === 'pa' || lang === 'hi' ? note.split('\n').map((s) => (s.trim() ? line(s.trim(), lang, tr) : s)).join('\n') : note);
