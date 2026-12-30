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
    join: 'Go to section', joinGo: 'Go', joinBad: (n) => `Type a number from 1 to ${n}.`, savePlace: 'Keep my place here', placeSaved: 'Your place is kept', continueAt: (name) => `Back to my place: ${name}`,
    unit: { ashtpadi: (n) => `Ashtpadi ${n}`, pauri: (n) => `Pauri ${n}`, salok: (n) => `Salok ${n}`, verse: (n) => `No. ${n}` }, salok: 'Salok', opening: 'Opening',
    joinUnit: { ashtpadi: 'Go to ashtpadi', pauri: 'Go to pauri', salok: 'Go to salok', verse: 'Go to number' },
    count: { ashtpadi: (n) => `${n} ashtpadis`, pauri: (n) => `${n} pauris`, salok: (n) => `${n} saloks`, verse: (n) => `1 to ${n}` },
    playing: 'Following the recording', noSections: 'No sections to show for this bani.', opened: (n) => `Section ${n}`,
    scripts: { gurmukhi: 'Gurmukhi', roman: 'English letters', devanagari: 'Hindi letters', english: 'English meaning' },
    kind: { heading: 'Press a part to go to it', paragraph: 'Press a part to go to it', page: 'Press a page to go to it', lines: 'Press a part to go to it' },
  },
  pa: {
    button: 'ਭਾਗ', title: 'ਭਾਗ', close: 'ਭਾਗ ਬੰਦ ਕਰੋ', search: 'ਇਸ ਬਾਣੀ ਵਿੱਚ ਖੋਜੋ', searchHint: 'ਸ਼ਬਦ, ਜਾਂ ਹਰ ਸ਼ਬਦ ਦੇ ਪਹਿਲੇ ਅੱਖਰ',
    clear: 'ਖੋਜ ਸਾਫ਼ ਕਰੋ', none: 'ਇਸ ਬਾਣੀ ਵਿੱਚ ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।', capped: (n) => `ਪਹਿਲੀਆਂ ${n} ਪੰਕਤੀਆਂ ਦਿਖਾਈਆਂ ਹਨ।`,
    now: 'ਹੁਣ ਸਕਰੀਨ ਤੇ', section: (n) => `ਭਾਗ ${n}`, ofN: (n) => `${n} ਵਿੱਚੋਂ`, own: (n) => `ਨੰ. ${n}`, page: (n) => `ਪੰਨਾ ${n}`, lines: (a, b) => `ਪੰਕਤੀਆਂ ${a}–${b}`, paragraph: (n) => `ਪੈਰਾ ${n}`,
    join: 'ਇਸ ਭਾਗ ਤੇ ਜਾਓ', joinGo: 'ਜਾਓ', joinBad: (n) => `1 ਤੋਂ ${n} ਤੱਕ ਨੰਬਰ ਲਿਖੋ।`, savePlace: 'ਮੇਰੀ ਥਾਂ ਇੱਥੇ ਰੱਖੋ', placeSaved: 'ਤੁਹਾਡੀ ਥਾਂ ਰੱਖ ਲਈ', continueAt: (name) => `ਮੇਰੀ ਥਾਂ ਤੇ ਵਾਪਸ: ${name}`,
    unit: { ashtpadi: (n) => `ਅਸਟਪਦੀ ${n}`, pauri: (n) => `ਪਉੜੀ ${n}`, salok: (n) => `ਸਲੋਕ ${n}`, verse: (n) => `ਨੰ. ${n}` }, salok: 'ਸਲੋਕ', opening: 'ਆਰੰਭ',
    joinUnit: { ashtpadi: 'ਇਸ ਅਸਟਪਦੀ ਤੇ ਜਾਓ', pauri: 'ਇਸ ਪਉੜੀ ਤੇ ਜਾਓ', salok: 'ਇਸ ਸਲੋਕ ਤੇ ਜਾਓ', verse: 'ਇਸ ਨੰਬਰ ਤੇ ਜਾਓ' },
    count: { ashtpadi: (n) => `${n} ਅਸਟਪਦੀਆਂ`, pauri: (n) => `${n} ਪਉੜੀਆਂ`, salok: (n) => `${n} ਸਲੋਕ`, verse: (n) => `1 ਤੋਂ ${n}` },
    playing: 'ਰਿਕਾਰਡਿੰਗ ਦੇ ਨਾਲ ਚੱਲ ਰਿਹਾ ਹੈ', noSections: 'ਇਸ ਬਾਣੀ ਲਈ ਦਿਖਾਉਣ ਲਈ ਕੋਈ ਭਾਗ ਨਹੀਂ।', opened: (n) => `ਭਾਗ ${n}`,
    scripts: { gurmukhi: 'ਗੁਰਮੁਖੀ', roman: 'ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ', devanagari: 'ਹਿੰਦੀ ਅੱਖਰ', english: 'ਅੰਗਰੇਜ਼ੀ ਅਰਥ' },
    kind: { heading: 'ਜਿਸ ਭਾਗ ਤੇ ਜਾਣਾ ਹੈ ਉਹ ਦਬਾਓ', paragraph: 'ਜਿਸ ਭਾਗ ਤੇ ਜਾਣਾ ਹੈ ਉਹ ਦਬਾਓ', page: 'ਜਿਸ ਪੰਨੇ ਤੇ ਜਾਣਾ ਹੈ ਉਹ ਦਬਾਓ', lines: 'ਜਿਸ ਭਾਗ ਤੇ ਜਾਣਾ ਹੈ ਉਹ ਦਬਾਓ' },
  },
  hi: {
    button: 'भाग', title: 'भाग', close: 'भाग बंद करें', search: 'इस बाणी में खोजें', searchHint: 'शब्द, या हर शब्द के पहले अक्षर',
    clear: 'खोज साफ़ करें', none: 'इस बाणी में कुछ नहीं मिला।', capped: (n) => `पहली ${n} पंक्तियाँ दिखाई गई हैं।`,
    now: 'अभी स्क्रीन पर', section: (n) => `भाग ${n}`, ofN: (n) => `${n} में से`, own: (n) => `क्र. ${n}`, page: (n) => `पृष्ठ ${n}`, lines: (a, b) => `पंक्तियाँ ${a}–${b}`, paragraph: (n) => `अनुच्छेद ${n}`,
    join: 'इस भाग पर जाएँ', joinGo: 'जाएँ', joinBad: (n) => `1 से ${n} तक संख्या लिखें।`, savePlace: 'मेरी जगह यहाँ रखें', placeSaved: 'आपकी जगह रख ली', continueAt: (name) => `मेरी जगह पर वापस: ${name}`,
    unit: { ashtpadi: (n) => `अष्टपदी ${n}`, pauri: (n) => `पउड़ी ${n}`, salok: (n) => `सलोक ${n}`, verse: (n) => `क्र. ${n}` }, salok: 'सलोक', opening: 'आरंभ',
    joinUnit: { ashtpadi: 'इस अष्टपदी पर जाएँ', pauri: 'इस पउड़ी पर जाएँ', salok: 'इस सलोक पर जाएँ', verse: 'इस संख्या पर जाएँ' },
    count: { ashtpadi: (n) => `${n} अष्टपदियाँ`, pauri: (n) => `${n} पउड़ियाँ`, salok: (n) => `${n} सलोक`, verse: (n) => `1 से ${n}` },
    playing: 'रिकॉर्डिंग के साथ चल रहा है', noSections: 'इस बाणी के लिए दिखाने को कोई भाग नहीं।', opened: (n) => `भाग ${n}`,
    scripts: { gurmukhi: 'गुरमुखी', roman: 'अंग्रेज़ी अक्षर', devanagari: 'हिंदी अक्षर', english: 'अंग्रेज़ी अर्थ' },
    kind: { heading: 'जिस भाग पर जाना है उसे दबाएँ', paragraph: 'जिस भाग पर जाना है उसे दबाएँ', page: 'जिस पृष्ठ पर जाना है उसे दबाएँ', lines: 'जिस भाग पर जाना है उसे दबाएँ' },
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
