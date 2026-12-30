// Every label the Granths and Banis screens show, in the three app languages. English is the base; the Punjabi and
// Hindi labels are marked needs-review until a Punjabi speaker and a Hindi speaker have read them (see docs/BANI-SOURCES.md).
// Labels only: no Gurbani, and no meaning of any text, is written here. Names of sources and banis come from BaniDB.
import type { FolderId, Lang, Pace, Problem, Unit } from './logic';

export const REVIEW = { pa: 'needs-review', hi: 'needs-review' } as const;

type Strings = {
  title: string; intro: string; notOn: string; badLink: string; credit: string; creditNote: string;
  language: string; search: string; searchHelp: string; searchShort: string; searching: string; noHits: string; results: (n: number) => string;
  more: string; retry: string; all: string; keertanSearch: string; filterList: string; filterNone: string;
  sggs: string; sggsDetail: string; dasam: string; dasamDetail: string; chandi: string; chandiDetail: string; banis: string; banisDetail: (n: number) => string;
  bhaiGurdas: string; bhaiGurdasSingh: string; bhaiGurdasDetail: string; bhaiGurdasSinghDetail: string; nandLal: string; keertan: string; rehit: string; rehitDetail: string; maryadas: string;
  vaarN: (n: number) => string; pauriN: (n: number) => string; opening: string; pageN: (n: number) => string; sectionN: (n: number) => string; goPage: string; toPage: string; sectionPlaceholder: (a: number, b: number) => string; sectionRange: (a: number, b: number) => string; pagePlaceholder: (a: number, b: number) => string; badPage: (a: number, b: number) => string;
  starts: string; continueAt: (s: string) => string; begin: string; prev: string; next: string; sections: string; version: string; textOptions: string; textOptionsLabel: string; groupGranths: string; groupOther: string;
  lengths: Record<'s' | 'm' | 't' | 'xt', string>;
  folders: Record<FolderId, string>; needsReview: string;
  aids: { punjabi: string; english: string; hindi: string; hindiTranslit: string; translit: string; larivaar: string };
  follow: string; followStop: string; followNote: string; pace: (p: Pace) => string; nextLine: string; paceLabel: string;
  problems: Record<Problem, string>; offlineCopy: string; noText: string; readAlongPothi: string; keertanNote: string;
};

export const S: Record<Lang, Strings> = {
  en: {
    title: 'Granths and Banis',
    intro: 'Read the texts BaniDB serves, each under its own name. One search across all of them, with the source on every result.',
    notOn: 'Granths and Banis is not switched on yet.', badLink: 'There is no text at this link. Pick one from the list.',
    credit: 'Text courtesy of BaniDB (banidb.com).',
    creditNote: 'What you open here stays on this phone, so you can read it again without internet.',
    language: 'Language',
    filterList: 'Search this list', filterNone: 'Nothing matches.',
    search: 'Search by first letters',
    searchHelp: 'Type the first letter of each word of a line: ਸਨਕਪ, or snkp.',
    searchShort: 'Type at least 2 letters.',
    searching: 'Searching…',
    noHits: 'No lines start with those letters in this source.',
    results: (n) => (n === 1 ? '1 line' : `${n.toLocaleString()} lines`),
    more: 'Show more', retry: 'Try again', all: 'All',
    keertanSearch: 'BaniDB search has no separate Amrit Keertan lines: its shabads are found under their own source. Browse Amrit Keertan by its headings instead.',
    sggs: 'Sri Guru Granth Sahib Ji', sggsDetail: 'Read by Ang, 1 to 1430',
    dasam: 'Dasam Bani', dasamDetail: 'Pages 1 to 1428, and its banis',
    chandi: 'Chandi di Vaar', chandiDetail: 'Also called Vaar Sri Bhagauti Ji Ki',
    banis: 'Banis', banisDetail: (n) => `${n} banis from BaniDB, in folders`,
    bhaiGurdas: 'Bhai Gurdas Ji Vaaran', bhaiGurdasSingh: 'Bhai Gurdas Singh Ji Vaaran',
    // Two different works by two different writers (docs/COMPLETION-STATUS.md, I-01), said under each name.
    bhaiGurdasDetail: 'The 40 Vaaran of Bhai Gurdas Ji', bhaiGurdasSinghDetail: 'A different work: one Vaar of 28 pauris',
    nandLal: 'Bhai Nand Lal Ji', keertan: 'Amrit Keertan',
    rehit: 'Rehitnamas and other Panthic writings', rehitDetail: 'With the Rehat Maryada texts', maryadas: 'Rehat Maryada texts',
    vaarN: (n) => `Vaar ${n}`, pauriN: (n) => `Pauri ${n}`, opening: 'Opening lines', pageN: (n) => `Page ${n}`, sectionN: (n) => `Section ${n}`,
    goPage: 'Go', toPage: 'Go to a page', sectionPlaceholder: (a, b) => `Section, ${a} to ${b}`, sectionRange: (a, b) => `Sections ${a} to ${b}`, pagePlaceholder: (a, b) => `Page, ${a} to ${b}`, badPage: (a, b) => `Type a number from ${a} to ${b}.`,
    starts: 'Where some texts begin', continueAt: (s) => `Continue: ${s}`, begin: 'Begin', prev: 'Previous', next: 'Next', sections: 'Go to a section', version: 'Version', textOptions: 'Text', textOptionsLabel: 'Reading options', groupGranths: 'Granths', groupOther: 'Vaaran and other writings',
    lengths: { s: 'SGPC', m: 'Medium', t: 'Taksal', xt: 'Buddha Dal (longest)' },
    folders: { nitnem: 'Nitnem', sukhmani: 'Sukhmani Sahib', dasam: 'Dasam Bani', vaaran: 'Vaaran', baarahmaha: 'Baarah Maha', other: 'Other banis', saloks: 'Saloks', raags: 'Banis by raag', savaiye: 'Savaiye' },
    needsReview: 'Folder to be confirmed',
    aids: { punjabi: 'Punjabi meaning', english: 'English meaning', hindi: 'Hindi meaning', hindiTranslit: 'Hindi transliteration', translit: 'English transliteration', larivaar: 'Larivaar' },
    follow: 'Follow along', followStop: 'Stop', followNote: 'Reading pace, not audio sync. Tap a line to move the highlight there.',
    pace: (p) => (p === 40 ? 'Slow' : p === 60 ? 'Steady' : 'Quick'), nextLine: 'Next line', paceLabel: 'Pace',
    problems: {
      busy: 'BaniDB is busy right now. Please wait a minute and try again.',
      missing: 'BaniDB does not have this. Go back and pick another.',
      offline: 'Could not load. Check your connection and try again.',
      slow: 'This is taking too long. Check your connection, then tap Retry.',
    },
    offlineCopy: 'Saved copy on this phone', noText: 'No text returned.',
    readAlongPothi: 'Read along with kirtan in Kirtan Pothi', keertanNote: 'Amrit Keertan headings in BaniDB order. Each shabad shows its own source.',
  },
  pa: {
    title: 'ਗ੍ਰੰਥ ਅਤੇ ਬਾਣੀਆਂ',
    intro: 'BaniDB ਦੀਆਂ ਲਿਖਤਾਂ, ਹਰ ਇੱਕ ਆਪਣੇ ਨਾਂ ਹੇਠ। ਸਭ ਵਿੱਚ ਇੱਕੋ ਖੋਜ, ਹਰ ਨਤੀਜੇ ਨਾਲ ਉਸ ਦਾ ਸਰੋਤ।',
    notOn: 'ਗ੍ਰੰਥ ਅਤੇ ਬਾਣੀਆਂ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।', badLink: 'ਇਹ ਲਿੰਕ ਕੋਈ ਲਿਖਤ ਨਹੀਂ ਖੋਲ੍ਹਦਾ। ਸੂਚੀ ਵਿੱਚੋਂ ਕੋਈ ਚੁਣੋ।',
    credit: 'ਲਿਖਤ BaniDB (banidb.com) ਦੇ ਸਹਿਯੋਗ ਨਾਲ।',
    creditNote: 'ਜੋ ਤੁਸੀਂ ਇੱਥੇ ਖੋਲ੍ਹਦੇ ਹੋ ਉਹ ਇਸ ਫ਼ੋਨ ਤੇ ਰਹਿੰਦਾ ਹੈ, ਤਾਂ ਜੋ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਫਿਰ ਪੜ੍ਹ ਸਕੋ।',
    language: 'ਭਾਸ਼ਾ',
    filterList: 'ਇਸ ਸੂਚੀ ਵਿੱਚ ਖੋਜੋ', filterNone: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ।',
    search: 'ਪਹਿਲੇ ਅੱਖਰਾਂ ਨਾਲ ਖੋਜੋ',
    searchHelp: 'ਪੰਕਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ: ਸਨਕਪ, ਜਾਂ snkp।',
    searchShort: 'ਘੱਟੋ-ਘੱਟ 2 ਅੱਖਰ ਲਿਖੋ।',
    searching: 'ਖੋਜ ਹੋ ਰਹੀ ਹੈ…',
    noHits: 'ਇਸ ਸਰੋਤ ਵਿੱਚ ਇਹਨਾਂ ਅੱਖਰਾਂ ਨਾਲ ਕੋਈ ਪੰਕਤੀ ਨਹੀਂ।',
    results: (n) => (n === 1 ? '1 ਪੰਕਤੀ' : `${n.toLocaleString()} ਪੰਕਤੀਆਂ`),
    more: 'ਹੋਰ ਵੇਖੋ', retry: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', all: 'ਸਾਰੇ',
    keertanSearch: 'BaniDB ਖੋਜ ਵਿੱਚ ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਦੀਆਂ ਵੱਖਰੀਆਂ ਪੰਕਤੀਆਂ ਨਹੀਂ ਹਨ: ਇਸ ਦੇ ਸ਼ਬਦ ਆਪਣੇ ਸਰੋਤ ਹੇਠ ਮਿਲਦੇ ਹਨ। ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਨੂੰ ਇਸ ਦੇ ਸਿਰਲੇਖਾਂ ਨਾਲ ਵੇਖੋ।',
    sggs: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', sggsDetail: 'ਅੰਗ ਅਨੁਸਾਰ ਪੜ੍ਹੋ, 1 ਤੋਂ 1430',
    dasam: 'ਦਸਮ ਬਾਣੀ', dasamDetail: 'ਪੰਨੇ 1 ਤੋਂ 1428, ਅਤੇ ਇਸ ਦੀਆਂ ਬਾਣੀਆਂ',
    chandi: 'ਚੰਡੀ ਦੀ ਵਾਰ', chandiDetail: 'ਵਾਰ ਸ੍ਰੀ ਭਗਉਤੀ ਜੀ ਕੀ ਵੀ ਕਹਿੰਦੇ ਹਨ',
    banis: 'ਬਾਣੀਆਂ', banisDetail: (n) => `BaniDB ਦੀਆਂ ${n} ਬਾਣੀਆਂ, ਫੋਲਡਰਾਂ ਵਿੱਚ`,
    bhaiGurdas: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ', bhaiGurdasSingh: 'ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ',
    bhaiGurdasDetail: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਦੀਆਂ 40 ਵਾਰਾਂ', bhaiGurdasSinghDetail: 'ਵੱਖਰੀ ਰਚਨਾ: 28 ਪਉੜੀਆਂ ਦੀ ਇੱਕ ਵਾਰ',
    nandLal: 'ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ', keertan: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ',
    rehit: 'ਰਹਿਤਨਾਮੇ ਅਤੇ ਹੋਰ ਪੰਥਕ ਲਿਖਤਾਂ', rehitDetail: 'ਰਹਿਤ ਮਰਯਾਦਾ ਦੇ ਪਾਠਾਂ ਸਮੇਤ', maryadas: 'ਰਹਿਤ ਮਰਯਾਦਾ ਪਾਠ',
    vaarN: (n) => `ਵਾਰ ${n}`, pauriN: (n) => `ਪਉੜੀ ${n}`, opening: 'ਆਰੰਭਕ ਪੰਕਤੀਆਂ', pageN: (n) => `ਪੰਨਾ ${n}`, sectionN: (n) => `ਭਾਗ ${n}`,
    goPage: 'ਜਾਓ', toPage: 'ਪੰਨੇ ਤੇ ਜਾਓ', sectionPlaceholder: (a, b) => `ਭਾਗ, ${a} ਤੋਂ ${b}`, sectionRange: (a, b) => `ਭਾਗ ${a} ਤੋਂ ${b}`, pagePlaceholder: (a, b) => `ਪੰਨਾ, ${a} ਤੋਂ ${b}`, badPage: (a, b) => `${a} ਤੋਂ ${b} ਤੱਕ ਨੰਬਰ ਲਿਖੋ।`,
    starts: 'ਕੁਝ ਲਿਖਤਾਂ ਕਿੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀਆਂ ਹਨ', continueAt: (s) => `ਜਾਰੀ ਰੱਖੋ: ${s}`, begin: 'ਸ਼ੁਰੂ ਕਰੋ', prev: 'ਪਿਛਲਾ', next: 'ਅਗਲਾ', sections: 'ਭਾਗ ਤੇ ਜਾਓ', version: 'ਰੂਪ', textOptions: 'ਅੱਖਰ', textOptionsLabel: 'ਪੜ੍ਹਨ ਦੀਆਂ ਚੋਣਾਂ', groupGranths: 'ਗ੍ਰੰਥ', groupOther: 'ਵਾਰਾਂ ਅਤੇ ਹੋਰ ਲਿਖਤਾਂ',
    lengths: { s: 'SGPC', m: 'ਦਰਮਿਆਨਾ', t: 'ਟਕਸਾਲ', xt: 'ਬੁੱਢਾ ਦਲ (ਸਭ ਤੋਂ ਲੰਮਾ)' },
    folders: { nitnem: 'ਨਿਤਨੇਮ', sukhmani: 'ਸੁਖਮਨੀ ਸਾਹਿਬ', dasam: 'ਦਸਮ ਬਾਣੀ', vaaran: 'ਵਾਰਾਂ', baarahmaha: 'ਬਾਰਹ ਮਾਹਾ', other: 'ਹੋਰ ਬਾਣੀਆਂ', saloks: 'ਸਲੋਕ', raags: 'ਰਾਗ ਅਨੁਸਾਰ ਬਾਣੀਆਂ', savaiye: 'ਸਵਈਏ' },
    needsReview: 'ਫੋਲਡਰ ਦੀ ਪੁਸ਼ਟੀ ਬਾਕੀ',
    aids: { punjabi: 'ਪੰਜਾਬੀ ਅਰਥ', english: 'ਅੰਗਰੇਜ਼ੀ ਅਰਥ', hindi: 'ਹਿੰਦੀ ਅਰਥ', hindiTranslit: 'ਹਿੰਦੀ ਲਿਪੀ', translit: 'ਅੰਗਰੇਜ਼ੀ ਲਿਪੀ', larivaar: 'ਲੜੀਵਾਰ' },
    follow: 'ਨਾਲ ਪੜ੍ਹੋ', followStop: 'ਰੋਕੋ', followNote: 'ਪੜ੍ਹਨ ਦੀ ਰਫ਼ਤਾਰ, ਆਡੀਓ ਨਾਲ ਮੇਲ ਨਹੀਂ। ਕਿਸੇ ਪੰਕਤੀ ਨੂੰ ਛੂਹ ਕੇ ਉੱਥੇ ਜਾਓ।',
    pace: (p) => (p === 40 ? 'ਹੌਲੀ' : p === 60 ? 'ਸਧਾਰਨ' : 'ਤੇਜ਼'), nextLine: 'ਅਗਲੀ ਪੰਕਤੀ', paceLabel: 'ਰਫ਼ਤਾਰ',
    problems: {
      busy: 'BaniDB ਇਸ ਵੇਲੇ ਰੁੱਝਿਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ ਮਿੰਟ ਰੁਕ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
      missing: 'BaniDB ਕੋਲ ਇਹ ਨਹੀਂ ਹੈ। ਵਾਪਸ ਜਾ ਕੇ ਕੋਈ ਹੋਰ ਚੁਣੋ।',
      offline: 'ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
      slow: 'ਇਸ ਵਿੱਚ ਬਹੁਤ ਸਮਾਂ ਲੱਗ ਰਿਹਾ ਹੈ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਦਬਾਓ।', // needs-review (Punjabi)
    },
    offlineCopy: 'ਇਸ ਫ਼ੋਨ ਤੇ ਰੱਖੀ ਕਾਪੀ', noText: 'ਕੋਈ ਲਿਖਤ ਨਹੀਂ ਆਈ।',
    readAlongPothi: 'ਕੀਰਤਨ ਪੋਥੀ ਵਿੱਚ ਕੀਰਤਨ ਨਾਲ ਪੜ੍ਹੋ', keertanNote: 'BaniDB ਦੇ ਕ੍ਰਮ ਵਿੱਚ ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਦੇ ਸਿਰਲੇਖ। ਹਰ ਸ਼ਬਦ ਆਪਣਾ ਸਰੋਤ ਦੱਸਦਾ ਹੈ।',
  },
  hi: {
    title: 'ग्रंथ और बाणियाँ',
    intro: 'BaniDB के पाठ, हर एक अपने नाम से। सब में एक ही खोज, हर नतीजे के साथ उसका स्रोत।',
    notOn: 'ग्रंथ और बाणियाँ अभी चालू नहीं है।', badLink: 'यह लिंक कोई पाठ नहीं खोलता। सूची में से कुछ चुनें।',
    credit: 'पाठ BaniDB (banidb.com) के सौजन्य से।',
    creditNote: 'जो आप यहाँ खोलते हैं वह इसी फ़ोन पर रहता है, ताकि बिना इंटरनेट फिर पढ़ सकें।',
    language: 'भाषा',
    filterList: 'इस सूची में खोजें', filterNone: 'कुछ नहीं मिला।',
    search: 'पहले अक्षरों से खोजें',
    searchHelp: 'पंक्ति के हर शब्द का पहला अक्षर लिखें: ਸਨਕਪ, या snkp।',
    searchShort: 'कम से कम 2 अक्षर लिखें।',
    searching: 'खोज हो रही है…',
    noHits: 'इस स्रोत में इन अक्षरों से कोई पंक्ति नहीं।',
    results: (n) => (n === 1 ? '1 पंक्ति' : `${n.toLocaleString()} पंक्तियाँ`),
    more: 'और देखें', retry: 'फिर कोशिश करें', all: 'सभी',
    keertanSearch: 'BaniDB खोज में अमृत कीर्तन की अलग पंक्तियाँ नहीं हैं: इसके शबद अपने स्रोत में मिलते हैं। अमृत कीर्तन को उसके शीर्षकों से देखें।',
    sggs: 'श्री गुरु ग्रंथ साहिब जी', sggsDetail: 'अंग के अनुसार पढ़ें, 1 से 1430',
    dasam: 'दसम बाणी', dasamDetail: 'पृष्ठ 1 से 1428, और इसकी बाणियाँ',
    chandi: 'चंडी दी वार', chandiDetail: 'वार श्री भगउती जी की भी कहते हैं',
    banis: 'बाणियाँ', banisDetail: (n) => `BaniDB की ${n} बाणियाँ, फ़ोल्डरों में`,
    bhaiGurdas: 'भाई गुरदास जी वारां', bhaiGurdasSingh: 'भाई गुरदास सिंह जी वारां',
    bhaiGurdasDetail: 'भाई गुरदास जी की 40 वारां', bhaiGurdasSinghDetail: 'अलग रचना: 28 पउड़ियों की एक वार',
    nandLal: 'भाई नंद लाल जी', keertan: 'अमृत कीर्तन',
    rehit: 'रहितनामे और अन्य पंथक लिखतें', rehitDetail: 'रहित मर्यादा के पाठों सहित', maryadas: 'रहित मर्यादा पाठ',
    vaarN: (n) => `वार ${n}`, pauriN: (n) => `पउड़ी ${n}`, opening: 'आरंभिक पंक्तियाँ', pageN: (n) => `पृष्ठ ${n}`, sectionN: (n) => `भाग ${n}`,
    goPage: 'जाएँ', toPage: 'पृष्ठ पर जाएँ', sectionPlaceholder: (a, b) => `भाग, ${a} से ${b}`, sectionRange: (a, b) => `भाग ${a} से ${b}`, pagePlaceholder: (a, b) => `पृष्ठ, ${a} से ${b}`, badPage: (a, b) => `${a} से ${b} तक संख्या लिखें।`,
    starts: 'कुछ पाठ कहाँ से शुरू होते हैं', continueAt: (s) => `जारी रखें: ${s}`, begin: 'शुरू करें', prev: 'पिछला', next: 'अगला', sections: 'भाग पर जाएँ', version: 'रूप', textOptions: 'अक्षर', textOptionsLabel: 'पढ़ने के विकल्प', groupGranths: 'ग्रंथ', groupOther: 'वारां और अन्य लिखतें',
    lengths: { s: 'SGPC', m: 'मध्यम', t: 'टकसाल', xt: 'बुड्ढा दल (सबसे लंबा)' },
    folders: { nitnem: 'नितनेम', sukhmani: 'सुखमनी साहिब', dasam: 'दसम बाणी', vaaran: 'वारां', baarahmaha: 'बारह माहा', other: 'अन्य बाणियाँ', saloks: 'सलोक', raags: 'राग के अनुसार बाणियाँ', savaiye: 'सवैये' },
    needsReview: 'फ़ोल्डर की पुष्टि बाकी',
    aids: { punjabi: 'पंजाबी अर्थ', english: 'अंग्रेज़ी अर्थ', hindi: 'हिंदी अर्थ', hindiTranslit: 'हिंदी लिप्यंतरण', translit: 'अंग्रेज़ी लिप्यंतरण', larivaar: 'लड़ीवार' },
    follow: 'साथ पढ़ें', followStop: 'रोकें', followNote: 'पढ़ने की गति, ऑडियो से मेल नहीं। किसी पंक्ति को छूकर वहाँ जाएँ।',
    pace: (p) => (p === 40 ? 'धीमी' : p === 60 ? 'सामान्य' : 'तेज़'), nextLine: 'अगली पंक्ति', paceLabel: 'गति',
    problems: {
      busy: 'BaniDB अभी व्यस्त है। कृपया एक मिनट रुककर फिर कोशिश करें।',
      missing: 'BaniDB के पास यह नहीं है। वापस जाकर कुछ और चुनें।',
      offline: 'लोड नहीं हो सका। इंटरनेट देखकर फिर कोशिश करें।',
      slow: 'इसमें बहुत समय लग रहा है। इंटरनेट देखें, फिर दोबारा कोशिश दबाएँ।', // needs-review (Hindi)
    },
    offlineCopy: 'इस फ़ोन पर रखी प्रति', noText: 'कोई पाठ नहीं आया।',
    readAlongPothi: 'कीर्तन पोथी में कीर्तन के साथ पढ़ें', keertanNote: 'BaniDB के क्रम में अमृत कीर्तन के शीर्षक। हर शबद अपना स्रोत बताता है।',
  },
};

// What a page of a source is called: a page, a Vaar (B; its page 0 is not one), a pauri (S).
// `opening` is only the dashboard's name for that page 0 (backend/structuremore.js OPENING; its test compares the two).
export const unitName = (unit: Unit | null, n: number, L: Pick<Strings, 'vaarN' | 'pauriN' | 'pageN'>) =>
  (unit === 'vaar' ? L.vaarN(n) : unit === 'pauri' ? L.pauriN(n) : L.pageN(n));
