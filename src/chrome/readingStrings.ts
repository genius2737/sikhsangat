// Words of the reading screens (Guru Granth Sahib, the reader, Nitnem, Paath, Search and Saved) in Punjabi (Gurmukhi)
// and Hindi. The English sentence is the key, as in src/chrome/strings.ts, where this table is joined to the main one,
// so it shows only while Punjabi or Hindi is the app language and feat_chrome_i18n is on. {n}-style holes are filled by
// `chromeText`. Labels and sentences only: no Gurbani, no BaniDB text, no meaning of any Gurbani and no person's name is
// written here (bani names, Ang numbers and BaniDB lines are put in through the holes, as they are).
// EVERY Punjabi and Hindi entry below is a NEW DRAFT (24 Dec 2026) and has NOT been read by a native speaker. They are
// listed in docs/NATIVE-READER-LIST.md, section "New in this audit: drafts to check", for that check.
export const READING_TEXT: Record<string, { pa: string; hi: string }> = {
  // Guru Granth Sahib: the index and the Ang screen (app/sggs.tsx)
  'Continue from Ang {n}': { pa: 'ਅੰਗ {n} ਤੋਂ ਜਾਰੀ ਰੱਖੋ', hi: 'अंग {n} से जारी रखें' },
  'Ang unknown': { pa: 'ਅੰਗ ਪਤਾ ਨਹੀਂ', hi: 'अंग पता नहीं' },
  'Opens that Ang.': { pa: 'ਉਹ ਅੰਗ ਖੁੱਲ੍ਹਦਾ ਹੈ।', hi: 'वह अंग खुलता है।' },
  'Vyakhya': { pa: 'ਵਿਆਖਿਆ', hi: 'व्याख्या' },
  'Search and index': { pa: 'ਖੋਜ ਅਤੇ ਸੂਚੀ', hi: 'खोज और सूची' },
  'Ang {n} of {total}': { pa: 'ਕੁੱਲ {total} ਵਿੱਚੋਂ ਅੰਗ {n}', hi: '{total} में से अंग {n}' },
  'Ang {n} of {total} · saved for offline': { pa: 'ਕੁੱਲ {total} ਵਿੱਚੋਂ ਅੰਗ {n} · ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਲਈ ਸੰਭਾਲਿਆ', hi: '{total} में से अंग {n} · बिना इंटरनेट के लिए सहेजा गया' },
  'Listen and vyakhya': { pa: 'ਸੁਣੋ ਅਤੇ ਵਿਆਖਿਆ', hi: 'सुनें और व्याख्या' },
  'Read by Ang, 1 to {last}.': { pa: 'ਅੰਗ ਅਨੁਸਾਰ ਪੜ੍ਹੋ, 1 ਤੋਂ {last} ਤੱਕ।', hi: 'अंग के अनुसार पढ़ें, 1 से {last} तक।' },
  'Begin at Ang 1': { pa: 'ਅੰਗ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ', hi: 'अंग 1 से शुरू करें' },
  'Last read today': { pa: 'ਆਖ਼ਰੀ ਵਾਰ ਅੱਜ ਪੜ੍ਹਿਆ', hi: 'पिछली बार आज पढ़ा' },
  'Last read {date}': { pa: 'ਆਖ਼ਰੀ ਵਾਰ {date} ਨੂੰ ਪੜ੍ਹਿਆ', hi: 'पिछली बार {date} को पढ़ा' },
  'Find a shabad': { pa: 'ਸ਼ਬਦ ਲੱਭੋ', hi: 'शबद खोजें' }, // as src/search/firstletter.ts S.title
  'Go to an Ang': { pa: 'ਅੰਗ ਉੱਤੇ ਜਾਓ', hi: 'अंग पर जाएँ' },
  'Search by first letters': { pa: 'ਪਹਿਲੇ ਅੱਖਰਾਂ ਨਾਲ ਖੋਜੋ', hi: 'पहले अक्षरों से खोजें' },
  'Bookmarked Angs': { pa: 'ਨਿਸ਼ਾਨ ਲਗਾਏ ਅੰਗ', hi: 'बुकमार्क किए अंग' },
  'Tap Save while reading an Ang to bookmark it.': { pa: 'ਕਿਸੇ ਅੰਗ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਗਾਉਣ ਲਈ, ਉਸ ਨੂੰ ਪੜ੍ਹਦੇ ਸਮੇਂ ਸੰਭਾਲੋ ਦਬਾਓ।', hi: 'किसी अंग को बुकमार्क करने के लिए, उसे पढ़ते समय सहेजें दबाएँ।' },
  'Text courtesy of BaniDB (banidb.com).': { pa: 'ਪਾਠ BaniDB (banidb.com) ਦੇ ਸਹਿਯੋਗ ਨਾਲ।', hi: 'पाठ BaniDB (banidb.com) के सौजन्य से।' },
  // the Ang box and the Previous / Next row (src/sggs/AngNavigator.tsx), the slider (src/sggs/AngSlider.tsx) and the
  // box's three messages (src/sggs/ang.ts parseAng, shown through ct)
  'Ang': { pa: 'ਅੰਗ', hi: 'अंग' },
  'Ang number, {first} to {last}': { pa: 'ਅੰਗ ਨੰਬਰ, {first} ਤੋਂ {last}', hi: 'अंग संख्या, {first} से {last}' },
  'Ang number, {first} to {last}. Press Enter to open it': { pa: 'ਅੰਗ ਨੰਬਰ, {first} ਤੋਂ {last}। ਖੋਲ੍ਹਣ ਲਈ Enter ਦਬਾਓ', hi: 'अंग संख्या, {first} से {last}। खोलने के लिए Enter दबाएँ' },
  'Go': { pa: 'ਜਾਓ', hi: 'जाएँ' }, // as src/search/firstletter.ts S.go
  'Open this Ang': { pa: 'ਇਹ ਅੰਗ ਖੋਲ੍ਹੋ', hi: 'यह अंग खोलें' },
  'Previous Ang, {n}': { pa: 'ਪਿਛਲਾ ਅੰਗ, {n}', hi: 'पिछला अंग, {n}' },
  'Previous Ang (this is the first)': { pa: 'ਪਿਛਲਾ ਅੰਗ (ਇਹ ਪਹਿਲਾ ਅੰਗ ਹੈ)', hi: 'पिछला अंग (यह पहला अंग है)' },
  'Next Ang, {n}': { pa: 'ਅਗਲਾ ਅੰਗ, {n}', hi: 'अगला अंग, {n}' },
  'Next Ang (this is the last)': { pa: 'ਅਗਲਾ ਅੰਗ (ਇਹ ਆਖ਼ਰੀ ਅੰਗ ਹੈ)', hi: 'अगला अंग (यह आख़िरी अंग है)' },
  'Enter an Ang number.': { pa: 'ਅੰਗ ਨੰਬਰ ਲਿਖੋ।', hi: 'अंग संख्या लिखें।' },
  'Use numbers only, from 1 to 1430.': { pa: 'ਸਿਰਫ਼ ਅੰਕ ਵਰਤੋ, 1 ਤੋਂ 1430 ਤੱਕ।', hi: 'केवल अंक लिखें, 1 से 1430 तक।' }, // as S.badNumber
  'Guru Granth Sahib has Angs 1 to 1430.': { pa: 'ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਵਿੱਚ ਅੰਗ 1 ਤੋਂ 1430 ਹਨ।', hi: 'गुरु ग्रंथ साहिब में अंग 1 से 1430 हैं।' }, // as S.range
  'Ang slider': { pa: 'ਅੰਗ ਸਲਾਈਡਰ', hi: 'अंग स्लाइडर' },
  // the note shown the first time the reader opens (src/sggs/RespectNote.tsx); the Gurmukhi heading above it stays as it is
  'Respect while reading': { pa: 'ਪੜ੍ਹਦੇ ਸਮੇਂ ਸਤਿਕਾਰ', hi: 'पढ़ते समय आदर' },
  'Gurbani is the living word of the Guru. Read it with love and a calm mind.': { pa: 'ਗੁਰਬਾਣੀ ਗੁਰੂ ਦਾ ਜੀਵਤ ਸ਼ਬਦ ਹੈ। ਇਸ ਨੂੰ ਪਿਆਰ ਅਤੇ ਸ਼ਾਂਤ ਮਨ ਨਾਲ ਪੜ੍ਹੋ।', hi: 'गुरबाणी गुरु का जीवंत शब्द है। इसे प्रेम और शांत मन से पढ़ें।' },
  'If you can, cover your head and read with clean hands.': { pa: 'ਜੇ ਹੋ ਸਕੇ ਤਾਂ ਸਿਰ ਢੱਕੋ ਅਤੇ ਸਾਫ਼ ਹੱਥਾਂ ਨਾਲ ਪੜ੍ਹੋ।', hi: 'हो सके तो सिर ढकें और साफ़ हाथों से पढ़ें।' },
  'Keep the phone off the floor and out of unclean places while Gurbani is on the screen.': { pa: 'ਜਦੋਂ ਸਕਰੀਨ ਉੱਤੇ ਗੁਰਬਾਣੀ ਹੋਵੇ, ਫ਼ੋਨ ਨੂੰ ਫ਼ਰਸ਼ ਉੱਤੇ ਨਾ ਰੱਖੋ ਅਤੇ ਅਸ਼ੁੱਧ ਥਾਵਾਂ ਤੋਂ ਦੂਰ ਰੱਖੋ।', hi: 'जब स्क्रीन पर गुरबाणी हो, फ़ोन को फ़र्श पर न रखें और अशुद्ध जगहों से दूर रखें।' },
  'The English is an interpretation to help understanding. The Gurmukhi is the Guru’s word.': { pa: 'ਅੰਗਰੇਜ਼ੀ ਸਮਝਣ ਵਿੱਚ ਮਦਦ ਲਈ ਇੱਕ ਵਿਆਖਿਆ ਹੈ। ਗੁਰਮੁਖੀ ਗੁਰੂ ਦਾ ਸ਼ਬਦ ਹੈ।', hi: 'अंग्रेज़ी समझने में मदद के लिए एक व्याख्या है। गुरमुखी गुरु का शब्द है।' },
  'I understand': { pa: 'ਠੀਕ ਹੈ, ਸਮਝ ਲਿਆ', hi: 'ठीक है, समझ लिया' },
  // first-letter search on the index (src/sggs/Search.tsx); its other words are taken from src/search/firstletter.ts S
  'Type the first letter of each word of a line, in Gurmukhi (ਸਨਕਪ) or with a GurbaniAkhar keyboard (snkp).': { pa: 'ਪੰਗਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ, ਗੁਰਮੁਖੀ ਵਿੱਚ (ਸਨਕਪ) ਜਾਂ GurbaniAkhar ਕੀਬੋਰਡ ਨਾਲ (snkp)।', hi: 'पंक्ति के हर शब्द का पहला अक्षर लिखें, गुरमुखी में (ਸਨਕਪ) या GurbaniAkhar कीबोर्ड से (snkp)।' },
  'First letters, e.g. ਸਨਕਪ': { pa: 'ਪਹਿਲੇ ਅੱਖਰ, ਜਿਵੇਂ ਸਨਕਪ', hi: 'पहले अक्षर, जैसे ਸਨਕਪ' },
  'Search by the first letter of each word': { pa: 'ਹਰ ਸ਼ਬਦ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਨਾਲ ਖੋਜੋ', hi: 'हर शब्द के पहले अक्षर से खोजें' },
  'Clear search': { pa: 'ਖੋਜ ਮਿਟਾਓ', hi: 'खोज मिटाएँ' },
  'Try again': { pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' },
  'Show more': { pa: 'ਹੋਰ ਦਿਖਾਓ', hi: 'और दिखाएँ' },
  'Could not load more. Check your connection.': { pa: 'ਹੋਰ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਜਾਂਚੋ।', hi: 'और लोड नहीं हो सका। इंटरनेट जाँचें।' },
  '1 line': { pa: '1 ਪੰਗਤੀ', hi: '1 पंक्ति' },
  '{shown} of {total} lines': { pa: '{total} ਵਿੱਚੋਂ {shown} ਪੰਗਤੀਆਂ', hi: '{total} में से {shown} पंक्तियाँ' },
  'BaniDB could not search for that. Check the letters and try again.': { pa: 'BaniDB ਇਸ ਲਈ ਖੋਜ ਨਹੀਂ ਕਰ ਸਕਿਆ। ਅੱਖਰ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'BaniDB इसके लिए खोज नहीं कर सका। अक्षर देखें और फिर से कोशिश करें।' },
  'Search needs an internet connection. Check it and try again.': { pa: 'ਖੋਜ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। ਇਸ ਨੂੰ ਜਾਂਚੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'खोज के लिए इंटरनेट चाहिए। इसे जाँचें और फिर से कोशिश करें।' },
  'Type at least {n} letters.': { pa: 'ਘੱਟੋ-ਘੱਟ {n} ਅੱਖਰ ਲਿਖੋ।', hi: 'कम से कम {n} अक्षर लिखें।' },
  'No lines start with those letters. Check the order of the letters.': { pa: 'ਇਨ੍ਹਾਂ ਅੱਖਰਾਂ ਨਾਲ ਕੋਈ ਪੰਗਤੀ ਸ਼ੁਰੂ ਨਹੀਂ ਹੁੰਦੀ। ਅੱਖਰਾਂ ਦਾ ਕ੍ਰਮ ਦੇਖੋ।', hi: 'इन अक्षरों से कोई पंक्ति शुरू नहीं होती। अक्षरों का क्रम देखें।' },
};
