// Path side pane (feat_path_side_pane, off by default): pure helpers. No imports, so node runs them directly
// (npm run test:path-pane). Everything here only READS the lines BaniDB gave; no Gurbani text is written, shortened or
// edited. A section shows the lines exactly as BaniDB has them.
//
// Where a bani's sections come from, best first (checked against all 104 banis of GET /v2/banis, 2026-12-14):
//   heading    BaniDB marks heading lines (`header` 1 or 2: "ਅਸਟਪਦੀ ॥", "ਸਲੋਕੁ ॥", "ਪਉੜੀ ॥", a raag line). A run of heading
//              lines is one section start. Used when there are at least HEADING_MIN of them (Sukhmani Sahib, the Vaaran, Jaap).
//   paragraph  BaniDB's own `paragraph` number (each pauri of Anand Sahib, each shabad of Sidh Gosht). Used when a bani has
//              few headings but more paragraphs (Japji, Anand, Barah Maha).
//   page       the page (Ang or Dasam Granth page) each line sits on, when the bani spans several pages.
//   lines      blocks of LINES_PER_BLOCK lines, only when BaniDB gives nothing else.
export type SectionVerse = { header?: number; paragraph?: number; ang?: number; gurmukhi: string; translit?: string; hindiTranslit?: string; english?: string; punjabi?: string; hindi?: string };
export type SectionKind = 'heading' | 'paragraph' | 'page' | 'lines';
export type PathSection = {
  n: number; // 1, 2, 3 ... in reading order: what "Join at section N" means
  index: number; // first verse of the section (a heading line for kind 'heading')
  end: number; // one past the last verse of the section
  title: number; // verse whose text names the section (the heading line), or -1
  first: number; // verse shown as the section's first line (the first line after the heading)
  own: number; // the heading's own count ("ਅਸਟਪਦੀ ॥" the 5th time = 5); 0 when it has none
  page?: number;
  unit?: SectionUnit; // what the section is, when BaniDB's own heading (or the bani) says so
  num?: number; // its number in the bani itself: pauri 25 is 25, whatever stands before it
};
// ashtpadi, pauri, salok: said by the heading line, or for Japji Sahib and Anand Sahib known of the bani. verse: numbered
// in the text (॥੫॥), with no word for what it is, so it is called only by its number.
export type SectionUnit = 'ashtpadi' | 'pauri' | 'salok' | 'verse';
// `unit` is the one people count the bani in, with its highest number: what "Join at pauri 25" means (M9).
export type SectionList = { kind: SectionKind; list: PathSection[]; unit?: SectionUnit; last?: number };

export const HEADING_MIN = 5;
export const LINES_PER_BLOCK = 10;

const LETTER = /[ਅ-ਹਖ਼-ਫ਼ੲ-ੴ]/;
const GURMUKHI_DIGIT = /[੦-੯0-9]/;
const clean = (s: string) => s.normalize('NFC').replace(/[॥।]+/g, ' ').replace(/\s+/g, ' ').trim();

function headingSections(verses: SectionVerse[]): PathSection[] {
  const starts: { index: number; title: number; last: number }[] = [];
  let i = 0;
  while (i < verses.length) {
    if ((verses[i].header ?? 0) > 0) {
      let j = i, title = i;
      while (j < verses.length && (verses[j].header ?? 0) > 0) { if (verses[j].header === 2) title = j; j++; }
      starts.push({ index: i, title, last: j - 1 });
      i = j;
    } else i++;
  }
  const seen = new Map<string, number>();
  const repeats = new Map<string, number>();
  for (const s of starts) { const k = clean(verses[s.title].gurmukhi); repeats.set(k, (repeats.get(k) ?? 0) + 1); }
  return starts.map((s, k) => {
    const key = clean(verses[s.title].gurmukhi);
    seen.set(key, (seen.get(key) ?? 0) + 1);
    // A heading that repeats ("ਅਸਟਪਦੀ ॥", "ਸਲੋਕੁ ॥", "ਪਉੜੀ ॥") carries its own count. A heading with a number in it
    // ("ਮਃ ੧ ॥") already says who it is, so it gets none.
    const own = (repeats.get(key) ?? 0) >= 3 && !GURMUKHI_DIGIT.test(key) ? seen.get(key)! : 0;
    const end = k + 1 < starts.length ? starts[k + 1].index : verses.length;
    return { n: k + 1, index: s.index, end, title: s.title, first: s.last + 1 < end ? s.last + 1 : s.title, own };
  });
}

// The number a stanza ends with (॥੨੫॥, or ॥੪੦॥੧॥ at the very end), as it stands in the text; 0 for none. A line of rahao is
// not the end of a stanza.
export function closingNumber(line: string): number {
  const m = /॥\s*([੦-੯]+)\s*॥(?:\s*[੦-੯]+\s*॥)?(?:\s*ਸੁਧੁ[^੦-੯]*)?\s*$/.exec(line.normalize('NFC'));
  return m ? Number([...m[1]].map((d) => d.charCodeAt(0) - 0x0a66).join('')) : 0;
}

const UNIT_WORD: [RegExp, SectionUnit][] = [[/^ਅਸਟਪਦੀ/, 'ashtpadi'], [/^ਪਉੜੀ/, 'pauri'], [/^ਸਲੋਕੁ?/, 'salok']];
const unitOf = (heading: string) => UNIT_WORD.find(([re]) => re.test(clean(heading)))?.[1];
// Japji Sahib and Anand Sahib (BaniDB ids): their numbered stanzas are pauris, though no line says so.
export const PAURI_BANIS = [2, 10];

// The numbered stanzas of a bani BaniDB gives in paragraphs: 1, 2, 3 ... to the end, each number once. Japji Sahib has a
// ॥੧॥ before its first pauri and one after its last (a salok); they are not part of the run.
function numberRun(verses: SectionVerse[], list: PathSection[]): Map<PathSection, number> {
  const nums = list.map((s) => closingNumber(verses[s.end - 1].gurmukhi));
  let best: number[] = [];
  nums.forEach((n, start) => {
    if (n !== 1) return;
    const run = [start];
    for (let i = start + 1; i < nums.length; i++) if (nums[i] === run.length + 1) run.push(i);
    const span = (r: number[]) => r[r.length - 1] - r[0];
    if (run.length > best.length || (run.length === best.length && span(run) < span(best))) best = run;
  });
  return new Map(best.length >= 3 ? best.map((i, k) => [list[i], k + 1]) : []);
}

// Heading lines that stand alone in a paragraph ("ਸਲੋਕੁ ॥", a raag line) belong to the stanza under them.
function joinHeadings(verses: SectionVerse[], list: PathSection[]): PathSection[] {
  const out: PathSection[] = [];
  let from = -1, title = -1;
  for (const s of list) {
    const onlyHead = verses.slice(s.index, s.end).every((v) => (v.header ?? 0) > 0);
    if (onlyHead && s !== list[list.length - 1]) {
      if (from < 0) from = s.index;
      for (let i = s.index; i < s.end; i++) if (verses[i].header === 2) title = i;
      continue;
    }
    out.push({ ...s, n: out.length + 1, index: from < 0 ? s.index : from, title, own: 0 });
    from = -1; title = -1;
  }
  return out;
}

function groupSections(verses: SectionVerse[], keyOf: (v: SectionVerse, i: number) => number | string): PathSection[] {
  const out: PathSection[] = [];
  verses.forEach((v, i) => {
    if (!out.length || keyOf(v, i) !== keyOf(verses[i - 1], i - 1)) out.push({ n: out.length + 1, index: i, end: i + 1, title: -1, first: i, own: 0 });
    out[out.length - 1].end = i + 1;
  });
  return out;
}

export function buildSections(verses: SectionVerse[] | null | undefined, baniId?: number): SectionList {
  const m = findSections(verses);
  const v = verses ?? [];
  if (m.kind === 'paragraph') {
    const run = numberRun(v, m.list);
    const unit: SectionUnit = PAURI_BANIS.includes(baniId ?? 0) ? 'pauri' : 'verse';
    for (const s of m.list) {
      const num = run.get(s);
      if (num) { s.unit = unit; s.num = num; } else if (s.title >= 0) { const u = unitOf(v[s.title].gurmukhi); if (u) s.unit = u; }
    }
    return run.size ? { ...m, unit, last: run.size } : m;
  }
  if (m.kind === 'heading') {
    for (const s of m.list) { const u = unitOf(v[s.title].gurmukhi); if (u) { s.unit = u; if (s.own) s.num = s.own; } }
    for (const unit of ['ashtpadi', 'pauri'] as const) {
      const last = Math.max(0, ...m.list.filter((s) => s.unit === unit).map((s) => s.num ?? 0));
      if (last) return { ...m, unit, last };
    }
  }
  return m;
}

function findSections(verses: SectionVerse[] | null | undefined): SectionList {
  const v = verses ?? [];
  if (!v.length) return { kind: 'lines', list: [] };
  const heading = headingSections(v);
  if (heading.length >= HEADING_MIN) return { kind: 'heading', list: heading };
  const paragraph = v.some((x) => Number.isInteger(x.paragraph)) ? groupSections(v, (x) => x.paragraph ?? 0) : [];
  const best = paragraph.length > heading.length ? paragraph : heading;
  if (best.length >= 2) return best === heading ? { kind: 'heading', list: heading } : { kind: 'paragraph', list: joinHeadings(v, paragraph) };
  if (new Set(v.map((x) => x.ang).filter((a) => Number.isInteger(a))).size >= 2 && v.every((x) => Number.isInteger(x.ang))) {
    const pages = groupSections(v, (x) => x.ang as number);
    pages.forEach((p) => { p.page = v[p.index].ang; });
    return { kind: 'page', list: pages };
  }
  const blocks: PathSection[] = [];
  for (let i = 0; i < v.length; i += LINES_PER_BLOCK) blocks.push({ n: blocks.length + 1, index: i, end: Math.min(v.length, i + LINES_PER_BLOCK), title: -1, first: i, own: 0 });
  return { kind: 'lines', list: blocks };
}

// Whether a text has sections worth a pane. Its own headings or paragraphs: two or more. Pages or blocks of lines are only
// a way through a long text: three or more, so one shabad over two Angs, or of 11 to 20 lines, gets no pane.
export const paneWorthIt = (m: SectionList) => (m.kind === 'heading' || m.kind === 'paragraph' ? m.list.length >= 2 : m.list.length >= 3);

// Position (into list) of the section holding a verse; -1 when the list is empty. A verse before the first section
// start belongs to the first one.
export function sectionAt(list: PathSection[], verse: number): number {
  let lo = 0, hi = list.length - 1, ans = list.length ? 0 : -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].index <= verse) { ans = mid; lo = mid + 1; } else hi = mid - 1;
  }
  return ans;
}

// "Join at pauri 25" goes to pauri 25, by the bani's own number; "Join at section N" by place where it has none. Null when
// what was typed is not such a number.
export function sectionByNumber(m: SectionList | PathSection[], typed: string): PathSection | null {
  const n = Number(String(typed).trim());
  const list = Array.isArray(m) ? m : m.list;
  if (!Array.isArray(m) && m.unit) return Number.isInteger(n) && n >= 1 ? list.find((s) => s.unit === m.unit && s.num === n) ?? null : null;
  return Number.isInteger(n) && n >= 1 && n <= list.length ? list[n - 1] : null;
}

// ---------- search inside one bani ----------
export type ScriptKey = 'gurmukhi' | 'roman' | 'devanagari' | 'english';
export const SCRIPTS: ScriptKey[] = ['gurmukhi', 'roman', 'devanagari', 'english'];

// The text of a line in the chosen script, exactly as BaniDB gave it; Gurmukhi where that script has none for the line.
export function lineIn(v: SectionVerse, script: ScriptKey): string {
  const t = script === 'roman' ? v.translit : script === 'devanagari' ? v.hindiTranslit : script === 'english' ? v.english : v.gurmukhi;
  return t && t.trim() ? t : v.gurmukhi;
}

const plain = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[॥।]+/g, ' ').replace(/[^\p{L}\p{M}\p{N}\s]/gu, ' ').replace(/\s+/g, ' ').trim();
const gurmukhiLetters = (s: string) => [...s.normalize('NFD')].filter((c) => LETTER.test(c)).join('');
const initialsOf = (words: string[]) => words.map((w) => [...w][0] ?? '').join('');

// First letters of every word of a Gurmukhi line: ਸਚੁ ਨਾਮੁ ਕਰਤਾ ਪੁਰਖੁ -> ਸਨਕਪ. Vowel signs and nukta are left off.
export const gurmukhiInitials = (line: string) => initialsOf(line.normalize('NFD').split(/\s+/).filter(Boolean).map((w) => (LETTER.test([...w][0] ?? '') ? [...w][0] : '')).filter(Boolean));
export const latinInitials = (line: string) => initialsOf(plain(line).split(' ').filter(Boolean));

const TEXT_FIELDS: (keyof SectionVerse)[] = ['gurmukhi', 'translit', 'hindiTranslit', 'english', 'punjabi', 'hindi'];
export const SEARCH_MAX = 100;
const MIN_LETTERS = 2;

// Lines of THIS bani that match what was typed: any words (Gurmukhi, Roman, Devanagari, English) found in a line, or only
// the first letters of consecutive words (ਸਨਕਪ, snkp). Returns verse positions in reading order.
export function searchLines(verses: SectionVerse[], query: string, max = SEARCH_MAX): number[] {
  const q = plain(query.normalize('NFC'));
  if (q.replace(/\s/g, '').length < MIN_LETTERS) return [];
  const qg = gurmukhiLetters(query);
  const letters = q.replace(/[^a-z]/g, '');
  const latinOnly = /^[a-z\s]+$/.test(q);
  const out: number[] = [];
  for (let i = 0; i < verses.length && out.length < max; i++) {
    const v = verses[i];
    let hit = false;
    for (const f of TEXT_FIELDS) {
      const s = v[f];
      if (typeof s === 'string' && s && plain(s).includes(q)) { hit = true; break; }
    }
    if (!hit && qg.length >= MIN_LETTERS && /[਀-੿]/.test(query)) hit = gurmukhiInitials(v.gurmukhi).includes(qg);
    if (!hit && latinOnly && letters.length >= MIN_LETTERS && v.translit) hit = latinInitials(v.translit).includes(letters);
    if (hit) out.push(i);
  }
  return out;
}
