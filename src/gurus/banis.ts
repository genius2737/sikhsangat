// The banis on a Guru's page (24 December 2026: "Banis are still missing"). Only what the app already holds; nothing about
// who wrote what is decided here. A bani is listed for a Guru when one of these names him:
//   1. the bani's own heading in BaniDB's list (src/search/banis.json): "ਮਹਲਾ ੫", or "ਪਾਤਿਸ਼ਾਹੀ ੧੦". The Savaiye titled
//      "ਮਹਲੇ ਪਹਿਲੇ ਕੇ" (of the First Guru) are about a Guru, carry no number, and so are never listed as his;
//   2. the Guru's own page text (the dashboard's words): a sentence that says he composed a bani by its known name;
//   3. RECORDED: two banis whose writer the project has on record from BaniDB, with where.
// The page says the list is not complete. No React Native imports, so Node can test it.

export type BaniRow = { id: number; gurmukhi: string };
export type GuruBani = { id: number; gurmukhi: string; title: string };

// Checked against BaniDB before today: Japji Sahib (writer "Guru Nanak Dev Ji": scripts/samples/banis-2.json) and Barah
// Maha Majh (Guru Arjan Dev Ji, Ang 133 to 136: the Sangrand reading, src/review/sangrand.ts).
export const RECORDED: Record<number, number> = { 2: 1, 27: 5 };

const HEADING = new RegExp('(?:ਮਹਲਾ|ਮਹਲੇ|ਪਾਤਿਸ਼ਾਹੀ)\\s*([੦-੯]{1,2})'.normalize('NFC')); // ਸ਼ is written two ways in Unicode
const DIGITS = '੦੧੨੩੪੫੬੭੮੯';
// The Guru's number in a bani's own heading, or null.
export function headingNumber(gurmukhi: string): number | null {
  const m = HEADING.exec(String(gurmukhi || '').normalize('NFC'));
  const n = m ? Number([...m[1]].map((c) => DIGITS.indexOf(c)).join('')) : 0;
  return n >= 1 && n <= 10 ? n : null;
}

// The banis a Guru's own text says he composed: a known name in a sentence with "composed".
// No look-behind in the pattern: Safari before 16.4 cannot read one, and the whole website would stay blank.
export function namedInText(text: string, rows: BaniRow[], namesOf: (id: number) => string[]): number[] {
  const said = String(text || '').replace(/([.!?])\s+/g, '$1\u0001').split('\u0001').filter((s) => /\bcomposed\b/i.test(s)).join(' ').toLowerCase();
  if (!said) return [];
  return rows.filter((b) => namesOf(b.id).some((n) => n.length >= 5 && new RegExp(`\\b${n.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`).test(said))).map((b) => b.id);
}

// number: 1 to 10, the Guru's place. In the order of BaniDB's list.
export function banisOf(number: number, text: string, rows: BaniRow[], titleOf: (b: BaniRow) => string, namesOf: (id: number) => string[]): GuruBani[] {
  const named = new Set(namedInText(text, rows, namesOf));
  return rows.filter((b) => headingNumber(b.gurmukhi) === number || RECORDED[b.id] === number || named.has(b.id))
    .map((b) => ({ id: b.id, gurmukhi: b.gurmukhi, title: titleOf(b) }));
}
