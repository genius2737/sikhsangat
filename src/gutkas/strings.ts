// Every label of Gutkas and Pothi Sahib (feat_gutkas_pothi) in English, Punjabi and Hindi. Labels only: no Gurbani is
// written here; names of banis come from BaniDB. Every Punjabi and Hindi string is flagged for a native check
// (NEEDS_REVIEW) and listed in notes\103-gutkas-and-pothi.md. "Gutka" is ਗੁਟਕਾ / गुटका (plural ਗੁਟਕੇ / गुटके) and
// "Pothi Sahib" is ਪੋਥੀ ਸਾਹਿਬ / पोथी साहिब: spelling to be confirmed by a Punjabi and a Hindi speaker.
import type { Lang, SectionId } from './logic.ts';

export const NEEDS_REVIEW = { pa: true, hi: true } as const;

export type Strings = {
  title: string; moreDetail: string; howTo: string; notOn: string; needsSources: string;
  search: string; searchLabel: string; clear: string; results: (n: number) => string; noResults: string;
  sections: Record<SectionId, string>; sectionNote: Partial<Record<SectionId, string>>;
  myNitnem: string; myNitnemNote: string;
  keertan: string; keertanDetail: string; moreBanis: string; moreBanisDetail: (n: number) => string;
  otherTitle: string; kirtanPothi: string; kirtanPothiDetail: string; myGutka: string; myGutkaDetail: string; favourites: string;
  sggs: string; sggsDetail: string; dasam: string; vaaran: string; rehit: string;
  inNitnem: string; addNitnem: (n: string) => string; removeNitnem: (n: string) => string;
  fav: (n: string) => string; unfav: (n: string) => string; open: (n: string) => string;
  loading: string; error: string; retry: string; offlineCopy: string; addedByYou: string; kindBani: string; kindKeertan: string;
  credit: string;
};

export const S: Record<Lang, Strings> = {
  en: {
    title: 'Gutkas and Pothi Sahib',
    moreDetail: 'Nitnem, banis, Amrit Keertan, pothis',
    howTo: 'Tap a name to read it. Tap the heart to save it, or the plus to add it to your Nitnem. A tick means it is already there.',
    notOn: 'Gutkas and Pothi Sahib is not switched on yet.',
    needsSources: 'More banis and Amrit Keertan need Granths and Banis to be switched on.',
    search: 'Search banis and Amrit Keertan',
    searchLabel: 'Search by name',
    clear: 'Clear search',
    results: (n) => (n === 1 ? '1 match' : `${n} matches`),
    noResults: 'Nothing matches. Try a shorter word.',
    sections: { nitnem: 'Nitnem', prayers: 'Aarti, Ardas and Laavan', sukhmani: 'Sukhmani Sahib', more: 'More banis' },
    sectionNote: { nitnem: 'The daily banis, in the order they are read.' },
    myNitnem: 'Added to Nitnem',
    myNitnemNote: 'Banis you added. Remove one with the minus.',
    keertan: 'Amrit Keertan',
    keertanDetail: 'Shabads by heading, from BaniDB',
    moreBanis: 'More banis',
    moreBanisDetail: (n) => `${n} groups: Dasam Bani, Vaaran, Baarah Maha and others`,
    otherTitle: 'Other pothis and gutkas',
    kirtanPothi: 'Kirtan Pothi',
    kirtanPothiDetail: 'Find a Shabad and read along with its kirtan',
    myGutka: 'My Gutka',
    myGutkaDetail: 'Your own lists of Shabads, kept on this phone',
    favourites: 'Saved',
    sggs: 'Sri Guru Granth Sahib Ji', sggsDetail: 'Read by Ang, 1 to 1430',
    dasam: 'Dasam Bani', vaaran: 'Bhai Gurdas Ji Vaaran', rehit: 'Rehitnamas',
    inNitnem: 'Already in your Nitnem', addNitnem: (n) => `Add ${n} to Nitnem`, removeNitnem: (n) => `Remove ${n} from Nitnem`,
    fav: (n) => `Save ${n}`, unfav: (n) => `Remove ${n} from Saved`, open: (n) => `Read ${n}`,
    loading: 'Loading the list…',
    error: 'Could not load the list. Check your internet connection.',
    retry: 'Try again',
    offlineCopy: 'No internet: showing the copy saved on this phone.',
    addedByYou: 'Added by you',
    kindBani: 'Bani', kindKeertan: 'Amrit Keertan',
    credit: 'Names and texts courtesy of BaniDB (banidb.com).',
  },
  pa: {
    title: 'ਗੁਟਕੇ ਅਤੇ ਪੋਥੀ ਸਾਹਿਬ',
    moreDetail: 'ਨਿਤਨੇਮ, ਬਾਣੀਆਂ, ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ, ਪੋਥੀਆਂ',
    howTo: 'ਪੜ੍ਹਨ ਲਈ ਨਾਮ ਦਬਾਓ। ਸੰਭਾਲਣ ਲਈ ਦਿਲ ਦਬਾਓ, ਜਾਂ ਆਪਣੇ ਨਿਤਨੇਮ ਵਿੱਚ ਜੋੜਨ ਲਈ ਜੋੜ ਦਾ ਨਿਸ਼ਾਨ ਦਬਾਓ। ਸਹੀ ਦਾ ਨਿਸ਼ਾਨ ਦੱਸਦਾ ਹੈ ਕਿ ਬਾਣੀ ਪਹਿਲਾਂ ਹੀ ਨਿਤਨੇਮ ਵਿੱਚ ਹੈ।',
    notOn: 'ਗੁਟਕੇ ਅਤੇ ਪੋਥੀ ਸਾਹਿਬ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ।',
    needsSources: 'ਹੋਰ ਬਾਣੀਆਂ ਅਤੇ ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਲਈ "ਗ੍ਰੰਥ ਅਤੇ ਬਾਣੀਆਂ" ਚਾਲੂ ਹੋਣੇ ਚਾਹੀਦੇ ਹਨ।',
    search: 'ਬਾਣੀਆਂ ਅਤੇ ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ ਖੋਜੋ',
    searchLabel: 'ਨਾਮ ਨਾਲ ਖੋਜੋ',
    clear: 'ਖੋਜ ਸਾਫ਼ ਕਰੋ',
    results: (n) => `${n} ਮਿਲੇ`,
    noResults: 'ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। ਛੋਟਾ ਸ਼ਬਦ ਲਿਖੋ।',
    sections: { nitnem: 'ਨਿਤਨੇਮ', prayers: 'ਆਰਤੀ, ਅਰਦਾਸ ਅਤੇ ਲਾਵਾਂ', sukhmani: 'ਸੁਖਮਨੀ ਸਾਹਿਬ', more: 'ਹੋਰ ਬਾਣੀਆਂ' },
    sectionNote: { nitnem: 'ਰੋਜ਼ ਦੀਆਂ ਬਾਣੀਆਂ, ਪੜ੍ਹਨ ਦੇ ਕ੍ਰਮ ਵਿੱਚ।' },
    myNitnem: 'ਨਿਤਨੇਮ ਵਿੱਚ ਜੋੜੀਆਂ',
    myNitnemNote: 'ਤੁਹਾਡੀਆਂ ਜੋੜੀਆਂ ਬਾਣੀਆਂ। ਹਟਾਉਣ ਲਈ ਘਟਾਉ ਦਾ ਨਿਸ਼ਾਨ ਦਬਾਓ।',
    keertan: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ',
    keertanDetail: 'ਸਿਰਲੇਖਾਂ ਅਨੁਸਾਰ ਸ਼ਬਦ, BaniDB ਤੋਂ',
    moreBanis: 'ਹੋਰ ਬਾਣੀਆਂ',
    moreBanisDetail: (n) => `${n} ਸਮੂਹ: ਦਸਮ ਬਾਣੀ, ਵਾਰਾਂ, ਬਾਰਹ ਮਾਹਾ ਅਤੇ ਹੋਰ`,
    otherTitle: 'ਹੋਰ ਪੋਥੀਆਂ ਅਤੇ ਗੁਟਕੇ',
    kirtanPothi: 'ਕੀਰਤਨ ਪੋਥੀ',
    kirtanPothiDetail: 'ਸ਼ਬਦ ਲੱਭੋ ਅਤੇ ਉਸ ਦੇ ਕੀਰਤਨ ਨਾਲ ਪੜ੍ਹੋ',
    myGutka: 'ਮੇਰਾ ਗੁਟਕਾ',
    myGutkaDetail: 'ਸ਼ਬਦਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਸੂਚੀਆਂ, ਇਸ ਫ਼ੋਨ ਵਿੱਚ',
    favourites: 'ਸੰਭਾਲੇ ਹੋਏ',
    sggs: 'ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ', sggsDetail: 'ਅੰਗ ਅਨੁਸਾਰ ਪੜ੍ਹੋ, 1 ਤੋਂ 1430',
    dasam: 'ਦਸਮ ਬਾਣੀ', vaaran: 'ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਦੀਆਂ ਵਾਰਾਂ', rehit: 'ਰਹਿਤਨਾਮੇ',
    inNitnem: 'ਪਹਿਲਾਂ ਹੀ ਤੁਹਾਡੇ ਨਿਤਨੇਮ ਵਿੱਚ ਹੈ', addNitnem: (n) => `${n} ਨਿਤਨੇਮ ਵਿੱਚ ਜੋੜੋ`, removeNitnem: (n) => `${n} ਨਿਤਨੇਮ ਵਿੱਚੋਂ ਹਟਾਓ`,
    fav: (n) => `${n} ਸੰਭਾਲੋ`, unfav: (n) => `${n} ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟਾਓ`, open: (n) => `${n} ਪੜ੍ਹੋ`,
    loading: 'ਸੂਚੀ ਖੁੱਲ੍ਹ ਰਹੀ ਹੈ…',
    error: 'ਸੂਚੀ ਨਹੀਂ ਖੁੱਲ੍ਹੀ। ਇੰਟਰਨੈੱਟ ਜਾਂਚੋ।',
    retry: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ',
    offlineCopy: 'ਇੰਟਰਨੈੱਟ ਨਹੀਂ: ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੀ ਕਾਪੀ ਦਿਖਾਈ ਜਾ ਰਹੀ ਹੈ।',
    addedByYou: 'ਤੁਹਾਡੇ ਵੱਲੋਂ ਜੋੜੀਆਂ',
    kindBani: 'ਬਾਣੀ', kindKeertan: 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ',
    credit: 'ਨਾਮ ਅਤੇ ਪਾਠ BaniDB (banidb.com) ਦੀ ਮਿਹਰਬਾਨੀ ਨਾਲ।',
  },
  hi: {
    title: 'गुटके और पोथी साहिब',
    moreDetail: 'नितनेम, बाणियां, अमृत कीर्तन, पोथियां',
    howTo: 'पढ़ने के लिए नाम दबाएं। सहेजने के लिए दिल दबाएं, या अपने नितनेम में जोड़ने के लिए जोड़ का निशान दबाएं। सही का निशान बताता है कि बाणी पहले से नितनेम में है।',
    notOn: 'गुटके और पोथी साहिब अभी चालू नहीं है।',
    needsSources: 'और बाणियों और अमृत कीर्तन के लिए "ग्रंथ और बाणियां" चालू होना चाहिए।',
    search: 'बाणियां और अमृत कीर्तन खोजें',
    searchLabel: 'नाम से खोजें',
    clear: 'खोज साफ़ करें',
    results: (n) => `${n} मिले`,
    noResults: 'कुछ नहीं मिला। छोटा शब्द लिखें।',
    sections: { nitnem: 'नितनेम', prayers: 'आरती, अरदास और लावां', sukhmani: 'सुखमनी साहिब', more: 'और बाणियां' },
    sectionNote: { nitnem: 'रोज़ की बाणियां, पढ़ने के क्रम में।' },
    myNitnem: 'नितनेम में जोड़ी गईं',
    myNitnemNote: 'आपकी जोड़ी हुई बाणियां। हटाने के लिए घटाव का निशान दबाएं।',
    keertan: 'अमृत कीर्तन',
    keertanDetail: 'शीर्षकों के अनुसार शबद, BaniDB से',
    moreBanis: 'और बाणियां',
    moreBanisDetail: (n) => `${n} समूह: दसम बाणी, वारां, बारह माहा और अन्य`,
    otherTitle: 'अन्य पोथियां और गुटके',
    kirtanPothi: 'कीर्तन पोथी',
    kirtanPothiDetail: 'शबद खोजें और उसके कीर्तन के साथ पढ़ें',
    myGutka: 'मेरा गुटका',
    myGutkaDetail: 'शबदों की आपकी अपनी सूचियां, इस फ़ोन में',
    favourites: 'सहेजे गए',
    sggs: 'श्री गुरु ग्रंथ साहिब जी', sggsDetail: 'अंग के अनुसार पढ़ें, 1 से 1430',
    dasam: 'दसम बाणी', vaaran: 'भाई गुरदास जी की वारां', rehit: 'रहितनामे',
    inNitnem: 'पहले से आपके नितनेम में है', addNitnem: (n) => `${n} नितनेम में जोड़ें`, removeNitnem: (n) => `${n} नितनेम से हटाएं`,
    fav: (n) => `${n} सहेजें`, unfav: (n) => `${n} सहेजे गए से हटाएं`, open: (n) => `${n} पढ़ें`,
    loading: 'सूची खुल रही है…',
    error: 'सूची नहीं खुली। इंटरनेट जांचें।',
    retry: 'फिर से कोशिश करें',
    offlineCopy: 'इंटरनेट नहीं: इस फ़ोन में रखी कॉपी दिखाई जा रही है।',
    addedByYou: 'आपकी जोड़ी हुई',
    kindBani: 'बाणी', kindKeertan: 'अमृत कीर्तन',
    credit: 'नाम और पाठ BaniDB (banidb.com) के सौजन्य से।',
  },
};
