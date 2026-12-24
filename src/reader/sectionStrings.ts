// Words of the Sections pane (feat_path_side_pane) in the app's three languages.
// NEEDS A NATIVE READER: every Punjabi (pa) and Hindi (hi) line below is new and not yet checked by one.
import type { Lang } from '@/paath/logic';
import type { PathSection, SectionKind, SectionUnit, ScriptKey } from './sections';

type T = {
  button: string; title: string; close: string; search: string; searchHint: string; clear: string; none: string; capped: (n: number) => string;
  now: string; section: (n: number) => string; ofN: (n: number) => string; own: (n: number) => string; page: (n: number) => string; lines: (a: number, b: number) => string; paragraph: (n: number) => string;
  join: string; joinGo: string; joinBad: (n: number) => string; savePlace: string; placeSaved: string; continueAt: (name: string) => string;
  unit: Record<SectionUnit, (n: number) => string>; salok: string; opening: string; joinUnit: Record<SectionUnit, string>; count: Record<SectionUnit, (n: number) => string>;
  playing: string; noSections: string; scripts: Record<ScriptKey, string>; kind: Record<SectionKind, string>; opened: (n: number) => string;
};

export const SECTION_TEXT: Record<Lang, T> = {
  en: {
    button: 'Sections', title: 'Sections', close: 'Close sections', search: 'Search this bani', searchHint: 'Words, or the first letters of each word',
    clear: 'Clear search', none: 'Nothing found in this bani.', capped: (n) => `Showing the first ${n} lines.`,
    now: 'On screen now', section: (n) => `Section ${n}`, ofN: (n) => `of ${n}`, own: (n) => `No. ${n}`, page: (n) => `Page ${n}`, lines: (a, b) => `Lines ${a}–${b}`, paragraph: (n) => `Paragraph ${n}`,
    join: 'Join at section', joinGo: 'Go', joinBad: (n) => `Type a number from 1 to ${n}.`, savePlace: 'Continue from here', placeSaved: 'Place saved', continueAt: (name) => `Back to my place: ${name}`,
    unit: { ashtpadi: (n) => `Ashtpadi ${n}`, pauri: (n) => `Pauri ${n}`, salok: (n) => `Salok ${n}`, verse: (n) => `No. ${n}` }, salok: 'Salok', opening: 'Opening',
    joinUnit: { ashtpadi: 'Join at ashtpadi', pauri: 'Join at pauri', salok: 'Join at salok', verse: 'Join at number' },
    count: { ashtpadi: (n) => `${n} ashtpadis`, pauri: (n) => `${n} pauris`, salok: (n) => `${n} saloks`, verse: (n) => `1 to ${n}` },
    playing: 'Following the recording', noSections: 'No sections to show for this bani.', opened: (n) => `Section ${n}`,
    scripts: { gurmukhi: 'Gurmukhi', roman: 'Roman', devanagari: 'Devanagari', english: 'English' },
    kind: { heading: 'Sections as BaniDB marks them', paragraph: 'Paragraphs as BaniDB marks them', page: 'By page', lines: 'By lines' },
  },
  pa: {
    button: 'ਭਾਗ', title: 'ਭਾਗ', close: 'ਭਾਗ ਬੰਦ ਕਰੋ', search: 'ਇਸ ਬਾਣੀ ਵਿੱਚ ਖੋਜੋ', searchHint: 'ਸ਼ਬਦ, ਜਾਂ ਹਰ ਸ਼ਬਦ ਦੇ ਪਹਿਲੇ ਅੱਖਰ',
    clear: 'ਖੋਜ ਸਾਫ਼ ਕਰੋ', none: 'ਇਸ ਬਾਣੀ ਵਿੱਚ ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', capped: (n) => `ਪਹਿਲੀਆਂ ${n} ਪੰਕਤੀਆਂ ਦਿਖਾਈਆਂ ਹਨ।`,
    now: 'ਹੁਣ ਸਕਰੀਨ ਤੇ', section: (n) => `ਭਾਗ ${n}`, ofN: (n) => `${n} ਵਿੱਚੋਂ`, own: (n) => `ਨੰ. ${n}`, page: (n) => `ਪੰਨਾ ${n}`, lines: (a, b) => `ਪੰਕਤੀਆਂ ${a}–${b}`, paragraph: (n) => `ਪੈਰਾ ${n}`,
    join: 'ਭਾਗ ਤੋਂ ਸ਼ਾਮਲ ਹੋਵੋ', joinGo: 'ਜਾਓ', joinBad: (n) => `1 ਤੋਂ ${n} ਤੱਕ ਨੰਬਰ ਲਿਖੋ।`, savePlace: 'ਇੱਥੋਂ ਜਾਰੀ ਰੱਖੋ', placeSaved: 'ਥਾਂ ਸੰਭਾਲੀ ਗਈ', continueAt: (name) => `ਮੇਰੀ ਥਾਂ ਤੇ ਵਾਪਸ: ${name}`,
    unit: { ashtpadi: (n) => `ਅਸਟਪਦੀ ${n}`, pauri: (n) => `ਪਉੜੀ ${n}`, salok: (n) => `ਸਲੋਕ ${n}`, verse: (n) => `ਨੰ. ${n}` }, salok: 'ਸਲੋਕ', opening: 'ਆਰੰਭ',
    joinUnit: { ashtpadi: 'ਅਸਟਪਦੀ ਤੋਂ ਸ਼ਾਮਲ ਹੋਵੋ', pauri: 'ਪਉੜੀ ਤੋਂ ਸ਼ਾਮਲ ਹੋਵੋ', salok: 'ਸਲੋਕ ਤੋਂ ਸ਼ਾਮਲ ਹੋਵੋ', verse: 'ਨੰਬਰ ਤੋਂ ਸ਼ਾਮਲ ਹੋਵੋ' },
    count: { ashtpadi: (n) => `${n} ਅਸਟਪਦੀਆਂ`, pauri: (n) => `${n} ਪਉੜੀਆਂ`, salok: (n) => `${n} ਸਲੋਕ`, verse: (n) => `1 ਤੋਂ ${n}` },
    playing: 'ਰਿਕਾਰਡਿੰਗ ਦੇ ਨਾਲ ਚੱਲ ਰਿਹਾ ਹੈ', noSections: 'ਇਸ ਬਾਣੀ ਲਈ ਦਿਖਾਉਣ ਲਈ ਕੋਈ ਭਾਗ ਨਹੀਂ।', opened: (n) => `ਭਾਗ ${n}`,
    scripts: { gurmukhi: 'ਗੁਰਮੁਖੀ', roman: 'ਰੋਮਨ', devanagari: 'ਦੇਵਨਾਗਰੀ', english: 'ਅੰਗਰੇਜ਼ੀ' },
    kind: { heading: 'ਭਾਗ ਜਿਵੇਂ BaniDB ਨੇ ਦਰਸਾਏ', paragraph: 'ਪੈਰੇ ਜਿਵੇਂ BaniDB ਨੇ ਦਰਸਾਏ', page: 'ਪੰਨਿਆਂ ਅਨੁਸਾਰ', lines: 'ਪੰਕਤੀਆਂ ਅਨੁਸਾਰ' },
  },
  hi: {
    button: 'भाग', title: 'भाग', close: 'भाग बंद करें', search: 'इस बाणी में खोजें', searchHint: 'शब्द, या हर शब्द के पहले अक्षर',
    clear: 'खोज साफ़ करें', none: 'इस बाणी में कुछ नहीं मिला।', capped: (n) => `पहली ${n} पंक्तियाँ दिखाई गई हैं।`,
    now: 'अभी स्क्रीन पर', section: (n) => `भाग ${n}`, ofN: (n) => `${n} में से`, own: (n) => `क्र. ${n}`, page: (n) => `पृष्ठ ${n}`, lines: (a, b) => `पंक्तियाँ ${a}–${b}`, paragraph: (n) => `अनुच्छेद ${n}`,
    join: 'भाग से जुड़ें', joinGo: 'जाएँ', joinBad: (n) => `1 से ${n} तक संख्या लिखें।`, savePlace: 'यहीं से जारी रखें', placeSaved: 'जगह सहेजी गई', continueAt: (name) => `मेरी जगह पर वापस: ${name}`,
    unit: { ashtpadi: (n) => `अष्टपदी ${n}`, pauri: (n) => `पउड़ी ${n}`, salok: (n) => `सलोक ${n}`, verse: (n) => `क्र. ${n}` }, salok: 'सलोक', opening: 'आरंभ',
    joinUnit: { ashtpadi: 'अष्टपदी से जुड़ें', pauri: 'पउड़ी से जुड़ें', salok: 'सलोक से जुड़ें', verse: 'संख्या से जुड़ें' },
    count: { ashtpadi: (n) => `${n} अष्टपदियाँ`, pauri: (n) => `${n} पउड़ियाँ`, salok: (n) => `${n} सलोक`, verse: (n) => `1 से ${n}` },
    playing: 'रिकॉर्डिंग के साथ चल रहा है', noSections: 'इस बाणी के लिए दिखाने को कोई भाग नहीं।', opened: (n) => `भाग ${n}`,
    scripts: { gurmukhi: 'गुरमुखी', roman: 'रोमन', devanagari: 'देवनागरी', english: 'अंग्रेज़ी' },
    kind: { heading: 'भाग जैसे BaniDB ने बताए', paragraph: 'अनुच्छेद जैसे BaniDB ने बताए', page: 'पृष्ठ के अनुसार', lines: 'पंक्तियों के अनुसार' },
  },
};

// What a section is called everywhere (M9): "Pauri 25", "Ashtpadi 3", "Salok"; a stanza with only a number "No. 5". In a
// bani counted so, a part outside the count is its opening (before the first) or has no name but its own first line. A bani
// with no count of its own keeps "Section 3", by place.
export function sectionName(L: T, m: { list: PathSection[]; unit?: SectionUnit }, s: PathSection | undefined): string {
  if (!s) return '';
  if (s.unit && s.num) return L.unit[s.unit](s.num);
  if (s.unit === 'salok') return L.salok;
  if (!m.unit) return L.section(s.n);
  return s.n === 1 ? L.opening : '';
}
