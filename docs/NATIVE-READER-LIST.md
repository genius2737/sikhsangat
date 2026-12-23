# Native reader list: Punjabi and Hindi that is missing or still English

Made by `node scripts/audit/native-list.mjs` (offline audit, 22 Dec 2026). Run it again after any change; do not edit by hand.
It reads the code only: nothing here was checked by a native reader, and nothing here is Gurbani (Gurbani comes from BaniDB).

How the app shows languages: most screens are English in code; the main screens follow the app language through `feat_chrome_i18n` (src/chrome/strings.ts), and some features keep their own `{ en, pa, hi }` tables. A string in part B stays English when the app language is Punjabi or Hindi.

Already written but still waiting for a native check (not repeated here): docs/NATIVE-READER-PACK.html, docs/native-reader-pack.csv, docs/NATIVE-CHECK-217.csv, docs/NATIVE-CHECK-ALARM.csv, docs/NATIVE-CHECK-AMRITVELA-ROUTINE.csv, docs/NATIVE-CHECK-SCREEN-NAMES.csv, and `PENDING_NATIVE` in src/chrome/strings.ts.

## New in this audit: drafts to check

| Where | English | Punjabi draft | Hindi draft |
|---|---|---|---|
| src/page/wayOnText.ts (button on every switched-off or bad-link card) | Go to Home | ਮੁੱਖ ਪੰਨੇ ਤੇ ਜਾਓ | होम पेज पर जाएँ |
| src/page/wayOnText.ts (card of a switched-off screen) | This part of the app is not switched on. | ਐਪ ਦਾ ਇਹ ਹਿੱਸਾ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप का यह हिस्सा चालू नहीं है। |
| src/search/logic.ts (search result name; reused from src/chrome/strings.ts, was English) | Gentle reminders | ਕੋਮਲ ਯਾਦ-ਦਹਾਨੀਆਂ | कोमल अनुस्मारक |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Continue from Ang {n} | ਅੰਗ {n} ਤੋਂ ਜਾਰੀ ਰੱਖੋ | अंग {n} से जारी रखें |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Ang unknown | ਅੰਗ ਪਤਾ ਨਹੀਂ | अंग पता नहीं |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Opens that Ang. | ਉਹ ਅੰਗ ਖੁੱਲ੍ਹਦਾ ਹੈ। | वह अंग खुलता है। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Vyakhya | ਵਿਆਖਿਆ | व्याख्या |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Search and index | ਖੋਜ ਅਤੇ ਸੂਚੀ | खोज और सूची |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Ang {n} of {total} | ਕੁੱਲ {total} ਵਿੱਚੋਂ ਅੰਗ {n} | {total} में से अंग {n} |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Ang {n} of {total} · saved for offline | ਕੁੱਲ {total} ਵਿੱਚੋਂ ਅੰਗ {n} · ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਲਈ ਸੰਭਾਲਿਆ | {total} में से अंग {n} · बिना इंटरनेट के लिए सहेजा गया |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Listen and vyakhya | ਸੁਣੋ ਅਤੇ ਵਿਆਖਿਆ | सुनें और व्याख्या |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Read by Ang, 1 to {last}. | ਅੰਗ ਅਨੁਸਾਰ ਪੜ੍ਹੋ, 1 ਤੋਂ {last} ਤੱਕ। | अंग के अनुसार पढ़ें, 1 से {last} तक। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Begin at Ang 1 | ਅੰਗ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ | अंग 1 से शुरू करें |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Last read today | ਆਖ਼ਰੀ ਵਾਰ ਅੱਜ ਪੜ੍ਹਿਆ | पिछली बार आज पढ़ा |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Last read {date} | ਆਖ਼ਰੀ ਵਾਰ {date} ਨੂੰ ਪੜ੍ਹਿਆ | पिछली बार {date} को पढ़ा |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Find a shabad | ਸ਼ਬਦ ਲੱਭੋ | शबद खोजें |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Go to an Ang | ਅੰਗ ਉੱਤੇ ਜਾਓ | अंग पर जाएँ |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Search by first letters | ਪਹਿਲੇ ਅੱਖਰਾਂ ਨਾਲ ਖੋਜੋ | पहले अक्षरों से खोजें |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Bookmarked Angs | ਨਿਸ਼ਾਨ ਲਗਾਏ ਅੰਗ | बुकमार्क किए अंग |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Tap Save while reading an Ang to bookmark it. | ਕਿਸੇ ਅੰਗ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਗਾਉਣ ਲਈ, ਉਸ ਨੂੰ ਪੜ੍ਹਦੇ ਸਮੇਂ ਸੰਭਾਲੋ ਦਬਾਓ। | किसी अंग को बुकमार्क करने के लिए, उसे पढ़ते समय सहेजें दबाएँ। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Text courtesy of BaniDB (banidb.com). | ਪਾਠ BaniDB (banidb.com) ਦੇ ਸਹਿਯੋਗ ਨਾਲ। | पाठ BaniDB (banidb.com) के सौजन्य से। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Ang | ਅੰਗ | अंग |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Ang number, {first} to {last} | ਅੰਗ ਨੰਬਰ, {first} ਤੋਂ {last} | अंग संख्या, {first} से {last} |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Ang number, {first} to {last}. Press Enter to open it | ਅੰਗ ਨੰਬਰ, {first} ਤੋਂ {last}। ਖੋਲ੍ਹਣ ਲਈ Enter ਦਬਾਓ | अंग संख्या, {first} से {last}। खोलने के लिए Enter दबाएँ |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Go | ਜਾਓ | जाएँ |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Open this Ang | ਇਹ ਅੰਗ ਖੋਲ੍ਹੋ | यह अंग खोलें |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Previous Ang, {n} | ਪਿਛਲਾ ਅੰਗ, {n} | पिछला अंग, {n} |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Previous Ang (this is the first) | ਪਿਛਲਾ ਅੰਗ (ਇਹ ਪਹਿਲਾ ਅੰਗ ਹੈ) | पिछला अंग (यह पहला अंग है) |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Next Ang, {n} | ਅਗਲਾ ਅੰਗ, {n} | अगला अंग, {n} |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Next Ang (this is the last) | ਅਗਲਾ ਅੰਗ (ਇਹ ਆਖ਼ਰੀ ਅੰਗ ਹੈ) | अगला अंग (यह आख़िरी अंग है) |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Enter an Ang number. | ਅੰਗ ਨੰਬਰ ਲਿਖੋ। | अंग संख्या लिखें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Use numbers only, from 1 to 1430. | ਸਿਰਫ਼ ਅੰਕ ਵਰਤੋ, 1 ਤੋਂ 1430 ਤੱਕ। | केवल अंक लिखें, 1 से 1430 तक। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Guru Granth Sahib has Angs 1 to 1430. | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਵਿੱਚ ਅੰਗ 1 ਤੋਂ 1430 ਹਨ। | गुरु ग्रंथ साहिब में अंग 1 से 1430 हैं। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Ang slider | ਅੰਗ ਸਲਾਈਡਰ | अंग स्लाइडर |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Respect while reading | ਪੜ੍ਹਦੇ ਸਮੇਂ ਸਤਿਕਾਰ | पढ़ते समय आदर |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Gurbani is the living word of the Guru. Read it with love and a calm mind. | ਗੁਰਬਾਣੀ ਗੁਰੂ ਦਾ ਜੀਵਤ ਸ਼ਬਦ ਹੈ। ਇਸ ਨੂੰ ਪਿਆਰ ਅਤੇ ਸ਼ਾਂਤ ਮਨ ਨਾਲ ਪੜ੍ਹੋ। | गुरबाणी गुरु का जीवंत शब्द है। इसे प्रेम और शांत मन से पढ़ें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | If you can, cover your head and read with clean hands. | ਜੇ ਹੋ ਸਕੇ ਤਾਂ ਸਿਰ ਢੱਕੋ ਅਤੇ ਸਾਫ਼ ਹੱਥਾਂ ਨਾਲ ਪੜ੍ਹੋ। | हो सके तो सिर ढकें और साफ़ हाथों से पढ़ें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Keep the phone off the floor and out of unclean places while Gurbani is on the screen. | ਜਦੋਂ ਸਕਰੀਨ ਉੱਤੇ ਗੁਰਬਾਣੀ ਹੋਵੇ, ਫ਼ੋਨ ਨੂੰ ਫ਼ਰਸ਼ ਉੱਤੇ ਨਾ ਰੱਖੋ ਅਤੇ ਅਸ਼ੁੱਧ ਥਾਵਾਂ ਤੋਂ ਦੂਰ ਰੱਖੋ। | जब स्क्रीन पर गुरबाणी हो, फ़ोन को फ़र्श पर न रखें और अशुद्ध जगहों से दूर रखें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | The English is an interpretation to help understanding. The Gurmukhi is the Guru’s word. | ਅੰਗਰੇਜ਼ੀ ਸਮਝਣ ਵਿੱਚ ਮਦਦ ਲਈ ਇੱਕ ਵਿਆਖਿਆ ਹੈ। ਗੁਰਮੁਖੀ ਗੁਰੂ ਦਾ ਸ਼ਬਦ ਹੈ। | अंग्रेज़ी समझने में मदद के लिए एक व्याख्या है। गुरमुखी गुरु का शब्द है। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | I understand | ਠੀਕ ਹੈ, ਸਮਝ ਲਿਆ | ठीक है, समझ लिया |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Type the first letter of each word of a line, in Gurmukhi (ਸਨਕਪ) or with a GurbaniAkhar keyboard (snkp). | ਪੰਗਤੀ ਦੇ ਹਰ ਸ਼ਬਦ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਲਿਖੋ, ਗੁਰਮੁਖੀ ਵਿੱਚ (ਸਨਕਪ) ਜਾਂ GurbaniAkhar ਕੀਬੋਰਡ ਨਾਲ (snkp)। | पंक्ति के हर शब्द का पहला अक्षर लिखें, गुरमुखी में (ਸਨਕਪ) या GurbaniAkhar कीबोर्ड से (snkp)। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | First letters, e.g. ਸਨਕਪ | ਪਹਿਲੇ ਅੱਖਰ, ਜਿਵੇਂ ਸਨਕਪ | पहले अक्षर, जैसे ਸਨਕਪ |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Search by the first letter of each word | ਹਰ ਸ਼ਬਦ ਦੇ ਪਹਿਲੇ ਅੱਖਰ ਨਾਲ ਖੋਜੋ | हर शब्द के पहले अक्षर से खोजें |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Clear search | ਖੋਜ ਮਿਟਾਓ | खोज मिटाएँ |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Try again | ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ | फिर से कोशिश करें |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Show more | ਹੋਰ ਦਿਖਾਓ | और दिखाएँ |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Could not load more. Check your connection. | ਹੋਰ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਜਾਂਚੋ। | और लोड नहीं हो सका। इंटरनेट जाँचें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | 1 line | 1 ਪੰਗਤੀ | 1 पंक्ति |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | {shown} of {total} lines | {total} ਵਿੱਚੋਂ {shown} ਪੰਗਤੀਆਂ | {total} में से {shown} पंक्तियाँ |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | BaniDB could not search for that. Check the letters and try again. | BaniDB ਇਸ ਲਈ ਖੋਜ ਨਹੀਂ ਕਰ ਸਕਿਆ। ਅੱਖਰ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | BaniDB इसके लिए खोज नहीं कर सका। अक्षर देखें और फिर से कोशिश करें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Search needs an internet connection. Check it and try again. | ਖੋਜ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। ਇਸ ਨੂੰ ਜਾਂਚੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | खोज के लिए इंटरनेट चाहिए। इसे जाँचें और फिर से कोशिश करें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | Type at least {n} letters. | ਘੱਟੋ-ਘੱਟ {n} ਅੱਖਰ ਲਿਖੋ। | कम से कम {n} अक्षर लिखें। |
| src/chrome/readingStrings.ts: Guru Granth Sahib (new draft, 24 Dec 2026) | No lines start with those letters. Check the order of the letters. | ਇਨ੍ਹਾਂ ਅੱਖਰਾਂ ਨਾਲ ਕੋਈ ਪੰਗਤੀ ਸ਼ੁਰੂ ਨਹੀਂ ਹੁੰਦੀ। ਅੱਖਰਾਂ ਦਾ ਕ੍ਰਮ ਦੇਖੋ। | इन अक्षरों से कोई पंक्ति शुरू नहीं होती। अक्षरों का क्रम देखें। |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Stories | ਸਾਖੀਆਂ | साखियाँ |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Radio stations | ਰੇਡੀਓ ਸਟੇਸ਼ਨ | रेडियो स्टेशन |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Other | ਹੋਰ | अन्य |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Show | ਦਿਖਾਓ | दिखाएँ |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Saved quotes | ਸੰਭਾਲੀਆਂ ਪੰਗਤੀਆਂ | सहेजी हुई पंक्तियाँ |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | {n} saved item | {n} ਸੰਭਾਲੀ ਚੀਜ਼ | {n} सहेजी हुई चीज़ |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | {n} saved items | {n} ਸੰਭਾਲੀਆਂ ਚੀਜ਼ਾਂ | {n} सहेजी हुई चीज़ें |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Remove: {title} | ਹਟਾਓ: {title} | हटाएँ: {title} |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Remove from Saved? | ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟਾਉਣਾ ਹੈ? | सहेजे हुए में से हटाना है? |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Open Nitnem | ਨਿਤਨੇਮ ਖੋਲ੍ਹੋ | नितनेम खोलें |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Nothing saved yet | ਹਾਲੇ ਕੁਝ ਵੀ ਸੰਭਾਲਿਆ ਨਹੀਂ | अभी तक कुछ भी सहेजा नहीं |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Tap “Save” inside any reader or story, and it waits for you here. | ਕਿਸੇ ਵੀ ਪਾਠ ਜਾਂ ਸਾਖੀ ਵਿੱਚ “ਸੰਭਾਲੋ” ਦਬਾਓ, ਉਹ ਇੱਥੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰੇਗੀ। | किसी भी पाठ या साखी में “सहेजें” दबाएँ, वह यहाँ आपकी प्रतीक्षा करेगी। |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Nothing saved yet. Tap “Save” inside any reader or story. | ਹਾਲੇ ਕੁਝ ਵੀ ਸੰਭਾਲਿਆ ਨਹੀਂ। ਕਿਸੇ ਵੀ ਪਾਠ ਜਾਂ ਸਾਖੀ ਵਿੱਚ “ਸੰਭਾਲੋ” ਦਬਾਓ। | अभी तक कुछ भी सहेजा नहीं। किसी भी पाठ या साखी में “सहेजें” दबाएँ। |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Hukamnama, {day} | ਹੁਕਮਨਾਮਾ, {day} | हुकमनामा, {day} |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Hukamnama, day not known | ਹੁਕਮਨਾਮਾ, ਦਿਨ ਪਤਾ ਨਹੀਂ | हुकमनामा, दिन पता नहीं |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Saved before the date was kept, so its day is not known. Opens today’s Hukamnama. Save the day you want again from the Hukamnama, and remove this one. | ਤਾਰੀਖ਼ ਸੰਭਾਲਣ ਤੋਂ ਪਹਿਲਾਂ ਸੰਭਾਲਿਆ ਗਿਆ ਸੀ, ਇਸ ਲਈ ਇਸ ਦਾ ਦਿਨ ਪਤਾ ਨਹੀਂ। ਇਹ ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਖੋਲ੍ਹਦਾ ਹੈ। ਜਿਹੜਾ ਦਿਨ ਚਾਹੀਦਾ ਹੈ ਉਹ ਹੁਕਮਨਾਮੇ ਤੋਂ ਦੁਬਾਰਾ ਸੰਭਾਲੋ, ਅਤੇ ਇਹ ਹਟਾ ਦਿਓ। | तारीख़ सहेजने से पहले सहेजा गया था, इसलिए इसका दिन पता नहीं। यह आज का हुकमनामा खोलता है। जो दिन चाहिए उसे हुकमनामे से दोबारा सहेजें, और इसे हटा दें। |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Story (no longer available) | ਸਾਖੀ (ਹੁਣ ਉਪਲਬਧ ਨਹੀਂ) | साखी (अब उपलब्ध नहीं) |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Baby name (removed) | ਬੱਚੇ ਦਾ ਨਾਮ (ਹਟਾਇਆ ਗਿਆ) | बच्चे का नाम (हटाया गया) |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Radio station (no longer listed) | ਰੇਡੀਓ ਸਟੇਸ਼ਨ (ਹੁਣ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ) | रेडियो स्टेशन (अब सूची में नहीं) |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Recording | ਰਿਕਾਰਡਿੰਗ | रिकॉर्डिंग |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | This recording was removed | ਇਹ ਰਿਕਾਰਡਿੰਗ ਹਟਾ ਦਿੱਤੀ ਗਈ | यह रिकॉर्डिंग हटा दी गई |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Open Ang {n} | ਅੰਗ {n} ਖੋਲ੍ਹੋ | अंग {n} खोलें |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Remove saved quote from {where} | {where} ਦੀ ਸੰਭਾਲੀ ਪੰਗਤੀ ਹਟਾਓ | {where} की सहेजी हुई पंक्ति हटाएँ |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Remove this quote? | ਇਹ ਪੰਗਤੀ ਹਟਾਉਣੀ ਹੈ? | यह पंक्ति हटानी है? |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | The saved Pangti from {where} leaves Saved. | {where} ਦੀ ਸੰਭਾਲੀ ਪੰਗਤੀ ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟ ਜਾਵੇਗੀ। | {where} की सहेजी हुई पंक्ति सहेजे हुए में से हट जाएगी। |
| src/chrome/readingStrings.ts: Saved (new draft, 24 Dec 2026) | Gurbani and meanings: BaniDB (api.banidb.com). Kept on this phone. | ਗੁਰਬਾਣੀ ਅਤੇ ਅਰਥ: BaniDB (api.banidb.com)। ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰੱਖੇ ਗਏ। | गुरबाणी और अर्थ: BaniDB (api.banidb.com)। इस फ़ोन पर रखे गए। |
| src/chrome/readingStrings.ts: Paath audio (new draft, 24 Dec 2026) | Paath audio is not switched on. | ਪਾਠ ਆਡੀਓ ਚਾਲੂ ਨਹੀਂ ਹੈ। | पाठ ऑडियो चालू नहीं है। |
| src/chrome/readingStrings.ts: Paath audio (new draft, 24 Dec 2026) | Bani folders are not switched on. | ਬਾਣੀ ਫੋਲਡਰ ਚਾਲੂ ਨਹੀਂ ਹਨ। | बाणी फ़ोल्डर चालू नहीं हैं। |
| src/chrome/readingStrings.ts: Paath audio (new draft, 24 Dec 2026) | Choose a bani from Paath audio. | ਪਾਠ ਆਡੀਓ ਵਿੱਚੋਂ ਇੱਕ ਬਾਣੀ ਚੁਣੋ। | पाठ ऑडियो में से एक बाणी चुनें। |
| src/chrome/readingStrings.ts: Paath audio (new draft, 24 Dec 2026) | My Nitnem recordings is not switched on. | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਚਾਲੂ ਨਹੀਂ ਹਨ। | मेरी नितनेम रिकॉर्डिंग चालू नहीं हैं। |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Verse | ਪੰਗਤੀ | पंक्ति |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Copy | ਕਾਪੀ ਕਰੋ | कॉपी करें |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Share picture | ਤਸਵੀਰ ਸਾਂਝੀ ਕਰੋ | तस्वीर साझा करें |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Save picture | ਤਸਵੀਰ ਸੰਭਾਲੋ | तस्वीर सहेजें |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Save it as a picture too? | ਇਸ ਨੂੰ ਤਸਵੀਰ ਵਜੋਂ ਵੀ ਸੰਭਾਲਣਾ ਹੈ? | क्या इसे तस्वीर के रूप में भी सहेजना है? |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Could not make the picture. | ਤਸਵੀਰ ਨਹੀਂ ਬਣ ਸਕੀ। | तस्वीर नहीं बन सकी। |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Smaller text, now {n} | ਛੋਟੇ ਅੱਖਰ, ਹੁਣ {n} | छोटे अक्षर, अब {n} |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Larger text, now {n} | ਵੱਡੇ ਅੱਖਰ, ਹੁਣ {n} | बड़े अक्षर, अब {n} |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Hindi transliteration (Devanagari) | ਹਿੰਦੀ ਲਿਪੀਅੰਤਰ (ਦੇਵਨਾਗਰੀ) | हिंदी लिप्यंतरण (देवनागरी) |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Auto-scroll speed {value}. Tap to change. | ਆਪੇ ਸਕਰੋਲ ਦੀ ਰਫ਼ਤਾਰ {value}। ਬਦਲਣ ਲਈ ਦਬਾਓ। | अपने आप स्क्रोल की गति {value}। बदलने के लिए दबाएँ। |
| src/chrome/readingStrings.ts: Reader (new draft, 24 Dec 2026) | Long press to copy this verse | ਇਹ ਪੰਗਤੀ ਕਾਪੀ ਕਰਨ ਲਈ ਦੇਰ ਤੱਕ ਦਬਾਓ | यह पंक्ति कॉपी करने के लिए देर तक दबाएँ |
| src/chrome/readingStrings.ts: Reader, Find panel (new draft, 24 Dec 2026) | Find in this text | ਇਸ ਪਾਠ ਵਿੱਚ ਲੱਭੋ | इस पाठ में खोजें |
| src/chrome/readingStrings.ts: Reader, Find panel (new draft, 24 Dec 2026) | Clear find | ਖੋਜ ਮਿਟਾਓ | खोज मिटाएँ |
| src/chrome/readingStrings.ts: Reader, Find panel (new draft, 24 Dec 2026) | Not found in this text. | ਇਸ ਪਾਠ ਵਿੱਚ ਨਹੀਂ ਮਿਲਿਆ। | इस पाठ में नहीं मिला। |
| src/chrome/readingStrings.ts: Reader, Find panel (new draft, 24 Dec 2026) | Showing the first {max} of {n} lines | {n} ਪੰਗਤੀਆਂ ਵਿੱਚੋਂ ਪਹਿਲੀਆਂ {max} ਦਿਖਾ ਰਹੇ ਹਾਂ | {n} पंक्तियों में से पहली {max} दिखा रहे हैं |
| src/chrome/readingStrings.ts: Reader, Find panel (new draft, 24 Dec 2026) | {n} lines | {n} ਪੰਗਤੀਆਂ | {n} पंक्तियाँ |
| src/chrome/readingStrings.ts: Reader, Find panel (new draft, 24 Dec 2026) | Go to line {n}: {line} | ਪੰਗਤੀ {n} ਉੱਤੇ ਜਾਓ: {line} | पंक्ति {n} पर जाएँ: {line} |
| src/chrome/readingStrings.ts: Reader, Sections pane (new draft, 24 Dec 2026) | Close | ਬੰਦ ਕਰੋ | बंद करें |
| src/search/logic.ts: Search, no results with a source chosen (new draft, 24 Dec 2026; was English) | Clear filter | ਫਿਲਟਰ ਹਟਾਓ | फ़िल्टर हटाएँ |
| src/chrome/readingStrings.ts: Reader, Sections pane (new draft, 24 Dec 2026) | Close sections | ਭਾਗਾਂ ਦੀ ਸੂਚੀ ਬੰਦ ਕਰੋ | भागों की सूची बंद करें |

## Listening screens: drafts for a native reader (507)

Radio, Kirtan library, Listen, Katha, Videos, downloads (Saved for offline), the player and Sing. Every line is a DRAFT written on 24 Dec 2026, NOT read by a native speaker. They are in src/listen/words.ts and show only with feat_chrome_i18n on and Punjabi or Hindi as the app language. No Gurbani, BaniDB text or person's name is in them. When a line is checked, correct it in src/listen/words.ts and run this script again.

| English | Punjabi draft | Hindi draft | Status |
|---|---|---|---|
| Couldn't play | ਚੱਲ ਨਹੀਂ ਸਕਿਆ | चल नहीं सका | draft, needs a native reader |
| Connecting… | ਜੁੜ ਰਿਹਾ ਹੈ… | जुड़ रहा है… | draft, needs a native reader |
| Playing | ਚੱਲ ਰਿਹਾ ਹੈ | चल रहा है | draft, needs a native reader |
| Buffering… | ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ… | लोड हो रहा है… | draft, needs a native reader |
| Paused | ਰੁਕਿਆ ਹੋਇਆ | रुका हुआ | draft, needs a native reader |
| Opens the source's own page | ਸਰੋਤ ਦਾ ਆਪਣਾ ਪੰਨਾ ਖੁੱਲ੍ਹਦਾ ਹੈ | स्रोत का अपना पेज खुलता है | draft, needs a native reader |
| Standard | ਆਮ | सामान्य | draft, needs a native reader |
| {title}, sound quality {quality} | {title}, ਆਵਾਜ਼ ਦੀ ਗੁਣਵੱਤਾ {quality} | {title}, आवाज़ की गुणवत्ता {quality} | draft, needs a native reader |
| No radio stations yet | ਅਜੇ ਕੋਈ ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਨਹੀਂ | अभी कोई रेडियो स्टेशन नहीं | draft, needs a native reader |
| No kirtan yet | ਅਜੇ ਕੋਈ ਕੀਰਤਨ ਨਹੀਂ | अभी कोई कीर्तन नहीं | draft, needs a native reader |
| Radio stations will be shown here when they are added. Please check again soon. | ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਜੋੜੇ ਜਾਣ ਤੇ ਇੱਥੇ ਦਿਖਾਏ ਜਾਣਗੇ। ਕਿਰਪਾ ਕਰਕੇ ਜਲਦੀ ਫਿਰ ਦੇਖੋ। | रेडियो स्टेशन जोड़े जाने पर यहाँ दिखाए जाएँगे। कृपया जल्दी फिर देखें। | draft, needs a native reader |
| Kirtan recordings will be shown here when they are added. Please check again soon. | ਕੀਰਤਨ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਜੋੜੀਆਂ ਜਾਣ ਤੇ ਇੱਥੇ ਦਿਖਾਈਆਂ ਜਾਣਗੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਜਲਦੀ ਫਿਰ ਦੇਖੋ। | कीर्तन की रिकॉर्डिंग जोड़े जाने पर यहाँ दिखाई जाएँगी। कृपया जल्दी फिर देखें। | draft, needs a native reader |
| Artist | ਕਲਾਕਾਰ | कलाकार | draft, needs a native reader |
| {n} of {total} | {total} ਵਿੱਚੋਂ {n} | {total} में से {n} | draft, needs a native reader |
| {n} recordings | {n} ਰਿਕਾਰਡਿੰਗਾਂ | {n} रिकॉर्डिंग | draft, needs a native reader |
| Nothing matches these filters. | ਇਹਨਾਂ ਚੋਣਾਂ ਨਾਲ ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। | इन चुनावों से कुछ नहीं मिला। | draft, needs a native reader |
| Clear filters | ਚੋਣਾਂ ਹਟਾਓ | चुनाव हटाएँ | draft, needs a native reader |
| Stations from their broadcasters | ਆਪਣੇ ਪ੍ਰਸਾਰਕਾਂ ਵੱਲੋਂ ਸਟੇਸ਼ਨ | अपने प्रसारकों की ओर से स्टेशन | draft, needs a native reader |
| Stations on their own sites | ਆਪਣੀਆਂ ਸਾਈਟਾਂ ਉੱਤੇ ਸਟੇਸ਼ਨ | अपनी साइटों पर स्टेशन | draft, needs a native reader |
| Kirtan on official sites | ਅਧਿਕਾਰਤ ਸਾਈਟਾਂ ਉੱਤੇ ਕੀਰਤਨ | आधिकारिक साइटों पर कीर्तन | draft, needs a native reader |
| This link could not be opened in the app. You can visit {host} yourself. | ਇਹ ਲਿੰਕ ਐਪ ਵਿੱਚ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਤੁਸੀਂ ਆਪ {host} ਉੱਤੇ ਜਾ ਸਕਦੇ ਹੋ। | यह लिंक ऐप में नहीं खुल सका। आप स्वयं {host} पर जा सकते हैं। | draft, needs a native reader |
| Opens the Amritvela screen | ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਸਕਰੀਨ ਖੁੱਲ੍ਹਦੀ ਹੈ | अमृत वेला स्क्रीन खुलती है | draft, needs a native reader |
| Opens {host} | {host} ਖੁੱਲ੍ਹਦਾ ਹੈ | {host} खुलता है | draft, needs a native reader |
| Plays here | ਇੱਥੇ ਚੱਲਦਾ ਹੈ | यहीं चलता है | draft, needs a native reader |
| Official player here | ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਇੱਥੇ | आधिकारिक प्लेयर यहीं | draft, needs a native reader |
| Read the page here | ਪੰਨਾ ਇੱਥੇ ਪੜ੍ਹੋ | पेज यहीं पढ़ें | draft, needs a native reader |
| Open on site | ਸਾਈਟ ਉੱਤੇ ਖੋਲ੍ਹੋ | साइट पर खोलें | draft, needs a native reader |
| This is the station's own player. Press its play button to listen. | ਇਹ ਸਟੇਸ਼ਨ ਦਾ ਆਪਣਾ ਪਲੇਅਰ ਹੈ। ਸੁਣਨ ਲਈ ਇਸ ਦਾ ਚਲਾਓ ਬਟਨ ਦਬਾਓ। | यह स्टेशन का अपना प्लेयर है। सुनने के लिए इसका चलाएँ बटन दबाएँ। | draft, needs a native reader |
| The station's player did not load here. Check the connection and try again. | ਸਟੇਸ਼ਨ ਦਾ ਪਲੇਅਰ ਇੱਥੇ ਲੋਡ ਨਹੀਂ ਹੋਇਆ। ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | स्टेशन का प्लेयर यहाँ लोड नहीं हुआ। कनेक्शन देखें और फिर कोशिश करें। | draft, needs a native reader |
| This station is not playing right now. We tried again for you. It may be off air; try again in a little while. | ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਰਿਹਾ। ਅਸੀਂ ਤੁਹਾਡੇ ਲਈ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕੀਤੀ। ਹੋ ਸਕਦਾ ਹੈ ਪ੍ਰਸਾਰਣ ਬੰਦ ਹੋਵੇ; ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | यह स्टेशन अभी नहीं चल रहा। हमने आपके लिए फिर कोशिश की। हो सकता है प्रसारण बंद हो; थोड़ी देर बाद फिर कोशिश करें। | draft, needs a native reader |
| This station is not playing right now. Trying again… | ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਰਿਹਾ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰ ਰਹੇ ਹਾਂ… | यह स्टेशन अभी नहीं चल रहा। फिर कोशिश कर रहे हैं… | draft, needs a native reader |
| Live radio | ਲਾਈਵ ਰੇਡੀਓ | लाइव रेडियो | draft, needs a native reader |
| Unknown artist | ਅਣਜਾਣ ਕਲਾਕਾਰ | अज्ञात कलाकार | draft, needs a native reader |
| {size} used by {n} download | {n} ਡਾਊਨਲੋਡ ਵੱਲੋਂ {size} ਵਰਤਿਆ ਗਿਆ | {n} डाउनलोड द्वारा {size} इस्तेमाल हुआ | draft, needs a native reader |
| {size} used by {n} downloads | {n} ਡਾਊਨਲੋਡਾਂ ਵੱਲੋਂ {size} ਵਰਤਿਆ ਗਿਆ | {n} डाउनलोड द्वारा {size} इस्तेमाल हुआ | draft, needs a native reader |
| Download only on Wi-Fi | ਸਿਰਫ਼ Wi-Fi ਉੱਤੇ ਡਾਊਨਲੋਡ ਕਰੋ | केवल Wi-Fi पर डाउनलोड करें | draft, needs a native reader |
| Saving waits until you are on Wi-Fi, so mobile data is not used. | ਸੰਭਾਲਣਾ ਉਦੋਂ ਤੱਕ ਉਡੀਕਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ Wi-Fi ਉੱਤੇ ਨਹੀਂ ਹੁੰਦੇ, ਤਾਂ ਜੋ ਮੋਬਾਈਲ ਡਾਟਾ ਨਾ ਵਰਤਿਆ ਜਾਵੇ। | सहेजना तब तक रुकता है जब तक आप Wi-Fi पर नहीं होते, ताकि मोबाइल डेटा इस्तेमाल न हो। | draft, needs a native reader |
| "{title}" is waiting for Wi-Fi. It starts by itself when this phone is on Wi-Fi. | "{title}" Wi-Fi ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ। ਜਦੋਂ ਇਹ ਫ਼ੋਨ Wi-Fi ਉੱਤੇ ਹੋਵੇਗਾ ਇਹ ਆਪਣੇ ਆਪ ਸ਼ੁਰੂ ਹੋ ਜਾਵੇਗਾ। | "{title}" Wi-Fi की प्रतीक्षा में है। जब यह फ़ोन Wi-Fi पर होगा, यह अपने आप शुरू हो जाएगा। | draft, needs a native reader |
| "{title}" did not download. | "{title}" ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। | "{title}" डाउनलोड नहीं हो सका। | draft, needs a native reader |
| Try again | ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ | फिर कोशिश करें | draft, needs a native reader |
| Try again to save {title} | {title} ਨੂੰ ਸੰਭਾਲਣ ਦੀ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ | {title} को सहेजने की फिर कोशिश करें | draft, needs a native reader |
| Cancel the download of {title} | {title} ਦਾ ਡਾਊਨਲੋਡ ਰੱਦ ਕਰੋ | {title} का डाउनलोड रद्द करें | draft, needs a native reader |
| Remove {title} from failed downloads | {title} ਨੂੰ ਨਾਕਾਮ ਡਾਊਨਲੋਡਾਂ ਵਿੱਚੋਂ ਹਟਾਓ | {title} को असफल डाउनलोड में से हटाएँ | draft, needs a native reader |
| Delete all downloads | ਸਾਰੇ ਡਾਊਨਲੋਡ ਮਿਟਾਓ | सभी डाउनलोड मिटाएँ | draft, needs a native reader |
| Delete all downloads? | ਸਾਰੇ ਡਾਊਨਲੋਡ ਮਿਟਾਉਣੇ ਹਨ? | सभी डाउनलोड मिटाने हैं? | draft, needs a native reader |
| Delete all | ਸਭ ਮਿਟਾਓ | सब मिटाएँ | draft, needs a native reader |
| {n} track will be removed from this phone. You can still stream them. | {n} ਟ੍ਰੈਕ ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤਾ ਜਾਵੇਗਾ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਇਸ ਨੂੰ ਇੰਟਰਨੈੱਟ ਤੋਂ ਸੁਣ ਸਕਦੇ ਹੋ। | {n} ट्रैक इस फ़ोन से हटा दिया जाएगा। आप फिर भी इसे इंटरनेट से सुन सकते हैं। | draft, needs a native reader |
| {n} tracks will be removed from this phone. You can still stream them. | {n} ਟ੍ਰੈਕ ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤੇ ਜਾਣਗੇ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਇਨ੍ਹਾਂ ਨੂੰ ਇੰਟਰਨੈੱਟ ਤੋਂ ਸੁਣ ਸਕਦੇ ਹੋ। | {n} ट्रैक इस फ़ोन से हटा दिए जाएँगे। आप फिर भी इन्हें इंटरनेट से सुन सकते हैं। | draft, needs a native reader |
| This recording was removed. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਹਟਾ ਦਿੱਤੀ ਗਈ ਹੈ। | यह रिकॉर्डिंग हटा दी गई है। | draft, needs a native reader |
| Delete from this phone | ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਮਿਟਾਓ | इस फ़ोन से मिटाएँ | draft, needs a native reader |
| {n} track on this phone. It plays without internet. Tap the bin to delete it. | ਇਸ ਫ਼ੋਨ ਉੱਤੇ {n} ਟ੍ਰੈਕ ਹੈ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਚੱਲਦਾ ਹੈ। ਮਿਟਾਉਣ ਲਈ ਕੂੜੇਦਾਨ ਉੱਤੇ ਛੋਹੋ। | इस फ़ोन पर {n} ट्रैक है। यह इंटरनेट के बिना चलता है। मिटाने के लिए कूड़ेदान को छुएँ। | draft, needs a native reader |
| {n} tracks on this phone. They play without internet. Tap the bin to delete one. | ਇਸ ਫ਼ੋਨ ਉੱਤੇ {n} ਟ੍ਰੈਕ ਹਨ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਚੱਲਦੇ ਹਨ। ਇੱਕ ਮਿਟਾਉਣ ਲਈ ਕੂੜੇਦਾਨ ਉੱਤੇ ਛੋਹੋ। | इस फ़ोन पर {n} ट्रैक हैं। ये इंटरनेट के बिना चलते हैं। एक मिटाने के लिए कूड़ेदान को छुएँ। | draft, needs a native reader |
| Nothing saved yet. Tap the download button on a track to keep it on this phone. | ਅਜੇ ਕੁਝ ਵੀ ਸੰਭਾਲਿਆ ਨਹੀਂ ਗਿਆ। ਕਿਸੇ ਟ੍ਰੈਕ ਨੂੰ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰੱਖਣ ਲਈ ਉਸ ਦੇ ਡਾਊਨਲੋਡ ਬਟਨ ਉੱਤੇ ਛੋਹੋ। | अभी कुछ भी सहेजा नहीं गया। किसी ट्रैक को इस फ़ोन पर रखने के लिए उसके डाउनलोड बटन को छुएँ। | draft, needs a native reader |
| Saving for offline works in the Android and iPhone apps. | ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲਣਾ Android ਅਤੇ iPhone ਐਪਾਂ ਵਿੱਚ ਕੰਮ ਕਰਦਾ ਹੈ। | ऑफ़लाइन के लिए सहेजना Android और iPhone ऐप्स में काम करता है। | draft, needs a native reader |
| Not available | ਉਪਲਬਧ ਨਹੀਂ | उपलब्ध नहीं | draft, needs a native reader |
| Delete offline copy? | ਔਫ਼ਲਾਈਨ ਕਾਪੀ ਮਿਟਾਉਣੀ ਹੈ? | ऑफ़लाइन कॉपी मिटानी है? | draft, needs a native reader |
| "{title}" will be removed from this phone. You can still stream it. | "{title}" ਇਸ ਫ਼ੋਨ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤੀ ਜਾਵੇਗੀ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਇਸ ਨੂੰ ਇੰਟਰਨੈੱਟ ਤੋਂ ਸੁਣ ਸਕਦੇ ਹੋ। | "{title}" इस फ़ोन से हटा दी जाएगी। आप फिर भी इसे इंटरनेट से सुन सकते हैं। | draft, needs a native reader |
| Delete | ਮਿਟਾਓ | मिटाएँ | draft, needs a native reader |
| Bani: {author} | ਬਾਣੀ: {author} | बाणी: {author} | draft, needs a native reader |
| bani of {author} | {author} ਦੀ ਬਾਣੀ | {author} की बाणी | draft, needs a native reader |
| Saved for offline | ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਲਈ ਸੰਭਾਲੇ | बिना इंटरनेट के लिए सहेजे | draft, needs a native reader |
| Couldn't save | ਸੰਭਾਲ ਨਹੀਂ ਸਕਿਆ | सहेज नहीं सका | draft, needs a native reader |
| Pause {title} | {title} ਰੋਕੋ | {title} रोकें | draft, needs a native reader |
| Play {title} | {title} ਚਲਾਓ | {title} चलाएँ | draft, needs a native reader |
| Delete offline copy of {title} | {title} ਦੀ ਔਫ਼ਲਾਈਨ ਕਾਪੀ ਮਿਟਾਓ | {title} की ऑफ़लाइन कॉपी मिटाएँ | draft, needs a native reader |
| Save {title} for offline | {title} ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲੋ | {title} ऑफ़लाइन के लिए सहेजें | draft, needs a native reader |
| Sing karaoke: {title} | ਕਰਾਓਕੇ ਨਾਲ ਗਾਓ: {title} | कराओके के साथ गाएँ: {title} | draft, needs a native reader |
| lines light up as they are sung | ਗਾਉਂਦੇ ਸਮੇਂ ਸਤਰਾਂ ਰੌਸ਼ਨ ਹੁੰਦੀਆਂ ਹਨ | गाते समय पंक्तियाँ रोशन होती हैं | draft, needs a native reader |
| words light up as they are read | ਪੜ੍ਹਦੇ ਸਮੇਂ ਸ਼ਬਦ ਰੌਸ਼ਨ ਹੁੰਦੇ ਹਨ | पढ़ते समय शब्द रोशन होते हैं | draft, needs a native reader |
| Sing karaoke | ਕਰਾਓਕੇ ਨਾਲ ਗਾਓ | कराओके के साथ गाएँ | draft, needs a native reader |
| Open original page for {title} on SikhLive.com | SikhLive.com ਉੱਤੇ {title} ਦਾ ਅਸਲ ਪੰਨਾ ਖੋਲ੍ਹੋ | SikhLive.com पर {title} का मूल पेज खोलें | draft, needs a native reader |
| Open original page | ਅਸਲ ਪੰਨਾ ਖੋਲ੍ਹੋ | मूल पेज खोलें | draft, needs a native reader |
| Clear search | ਖੋਜ ਸਾਫ਼ ਕਰੋ | खोज साफ़ करें | draft, needs a native reader |
| search results | ਖੋਜ ਦੇ ਨਤੀਜੇ | खोज के नतीजे | draft, needs a native reader |
| the Library | ਲਾਇਬ੍ਰੇਰੀ | लाइब्रेरी | draft, needs a native reader |
| tracks | ਟ੍ਰੈਕ | ट्रैक | draft, needs a native reader |
| albums | ਐਲਬਮਾਂ | एल्बम | draft, needs a native reader |
| artists | ਕਲਾਕਾਰ | कलाकार | draft, needs a native reader |
| Loading {what}… | {what} ਲੋਡ ਹੋ ਰਹੇ ਹਨ… | {what} लोड हो रहे हैं… | draft, needs a native reader |
| No internet connection | ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ | इंटरनेट नहीं है | draft, needs a native reader |
| Connect to load {what}. Tracks saved for offline still play from Saved for offline. | {what} ਲੋਡ ਕਰਨ ਲਈ ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ। ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲੇ ਟ੍ਰੈਕ ਫਿਰ ਵੀ "ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲਿਆ" ਵਿੱਚੋਂ ਚੱਲਦੇ ਹਨ। | {what} लोड करने के लिए इंटरनेट से जुड़ें। ऑफ़लाइन के लिए सहेजे ट्रैक फिर भी "ऑफ़लाइन के लिए सहेजा" में से चलते हैं। | draft, needs a native reader |
| Couldn't load {what} | {what} ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ | {what} लोड नहीं हो सके | draft, needs a native reader |
| The server didn't answer properly. Try again in a moment. | ਸਰਵਰ ਨੇ ਠੀਕ ਜਵਾਬ ਨਹੀਂ ਦਿੱਤਾ। ਕੁਝ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | सर्वर ने ठीक से जवाब नहीं दिया। थोड़ी देर बाद फिर कोशिश करें। | draft, needs a native reader |
| Couldn't load more. Check your connection. | ਹੋਰ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ। | और लोड नहीं हो सका। अपना कनेक्शन देखें। | draft, needs a native reader |
| Show more ({shown} of {total}) | ਹੋਰ ਦਿਖਾਓ ({total} ਵਿੱਚੋਂ {shown}) | और दिखाएँ ({total} में से {shown}) | draft, needs a native reader |
| Audio streamed from SikhLive.com with permission. | ਆਵਾਜ਼ SikhLive.com ਤੋਂ ਇਜਾਜ਼ਤ ਨਾਲ ਚਲਾਈ ਜਾਂਦੀ ਹੈ। | ऑडियो SikhLive.com से अनुमति के साथ चलाया जाता है। | draft, needs a native reader |
| Library is not available | ਲਾਇਬ੍ਰੇਰੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ | लाइब्रेरी उपलब्ध नहीं है | draft, needs a native reader |
| The Library is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਲਾਇਬ੍ਰੇਰੀ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस संस्करण में लाइब्रेरी चालू नहीं है। | draft, needs a native reader |
| {n} track | {n} ਟ੍ਰੈਕ | {n} ट्रैक | draft, needs a native reader |
| {n} tracks | {n} ਟ੍ਰੈਕ | {n} ट्रैक | draft, needs a native reader |
| {n} album | {n} ਐਲਬਮ | {n} एल्बम | draft, needs a native reader |
| {n} albums | {n} ਐਲਬਮਾਂ | {n} एल्बम | draft, needs a native reader |
| {n} artist | {n} ਕਲਾਕਾਰ | {n} कलाकार | draft, needs a native reader |
| {n} artists | {n} ਕਲਾਕਾਰ | {n} कलाकार | draft, needs a native reader |
| {count} found | {count} ਮਿਲੇ | {count} मिले | draft, needs a native reader |
| Artists | ਕਲਾਕਾਰ | कलाकार | draft, needs a native reader |
| Who sings and reads | ਕੌਣ ਗਾਉਂਦਾ ਅਤੇ ਪੜ੍ਹਦਾ ਹੈ | कौन गाता और पढ़ता है | draft, needs a native reader |
| Search titles, artists and albums | ਸਿਰਲੇਖ, ਕਲਾਕਾਰ ਅਤੇ ਐਲਬਮਾਂ ਖੋਜੋ | शीर्षक, कलाकार और एल्बम खोजें | draft, needs a native reader |
| Nothing matches "{query}". | "{query}" ਨਾਲ ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। | "{query}" से कुछ नहीं मिला। | draft, needs a native reader |
| Nothing in the Library yet. Recordings will appear here as they are added. | ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਅਜੇ ਕੁਝ ਨਹੀਂ। ਰਿਕਾਰਡਿੰਗਾਂ ਜੋੜੀਆਂ ਜਾਣ ਤੇ ਇੱਥੇ ਦਿਖਾਈ ਦੇਣਗੀਆਂ। | लाइब्रेरी में अभी कुछ नहीं। रिकॉर्डिंग जोड़े जाने पर यहाँ दिखाई देंगी। | draft, needs a native reader |
| Audio streamed from SikhLive.com with permission. Nothing is downloaded unless you tap Save for offline. | ਆਵਾਜ਼ SikhLive.com ਤੋਂ ਇਜਾਜ਼ਤ ਨਾਲ ਚਲਾਈ ਜਾਂਦੀ ਹੈ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ "ਔਫ਼ਲਾਈਨ ਲਈ ਸੰਭਾਲੋ" ਉੱਤੇ ਨਾ ਛੋਹੋ, ਕੁਝ ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੁੰਦਾ। | ऑडियो SikhLive.com से अनुमति के साथ चलाया जाता है। जब तक आप "ऑफ़लाइन के लिए सहेजें" को न छुएँ, कुछ डाउनलोड नहीं होता। | draft, needs a native reader |
| Nothing here right now. | ਇਸ ਵੇਲੇ ਇੱਥੇ ਕੁਝ ਨਹੀਂ। | अभी यहाँ कुछ नहीं। | draft, needs a native reader |
| All tracks by {name} | {name} ਦੇ ਸਾਰੇ ਟ੍ਰੈਕ | {name} के सभी ट्रैक | draft, needs a native reader |
| All tracks | ਸਾਰੇ ਟ੍ਰੈਕ | सभी ट्रैक | draft, needs a native reader |
| Find an artist | ਕਲਾਕਾਰ ਲੱਭੋ | कलाकार खोजें | draft, needs a native reader |
| No artist matches that name. | ਇਸ ਨਾਮ ਦਾ ਕੋਈ ਕਲਾਕਾਰ ਨਹੀਂ ਮਿਲਿਆ। | इस नाम का कोई कलाकार नहीं मिला। | draft, needs a native reader |
| Karaoke | ਕਰਾਓਕੇ | कराओके | draft, needs a native reader |
| The lines or words light up only on recordings with timings. The player keeps this track, so going back to the Library does not stop it. | ਸਤਰਾਂ ਜਾਂ ਸ਼ਬਦ ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਰੌਸ਼ਨ ਹੁੰਦੇ ਹਨ ਜਿਨ੍ਹਾਂ ਦਾ ਸਮਾਂ ਦਿੱਤਾ ਹੋਵੇ। ਪਲੇਅਰ ਇਸ ਟ੍ਰੈਕ ਨੂੰ ਰੱਖਦਾ ਹੈ, ਇਸ ਲਈ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਵਾਪਸ ਜਾਣ ਨਾਲ ਇਹ ਨਹੀਂ ਰੁਕਦਾ। | पंक्तियाँ या शब्द केवल उन्हीं रिकॉर्डिंग में रोशन होते हैं जिनका समय दिया हो। प्लेयर इस ट्रैक को रखता है, इसलिए लाइब्रेरी में वापस जाने से यह नहीं रुकता। | draft, needs a native reader |
| Nothing playing | ਕੁਝ ਨਹੀਂ ਚੱਲ ਰਿਹਾ | कुछ नहीं चल रहा | draft, needs a native reader |
| Open the Library and tap Sing karaoke on a track to sing or read along with it. | ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ ਅਤੇ ਕਿਸੇ ਟ੍ਰੈਕ ਉੱਤੇ "ਕਰਾਓਕੇ ਨਾਲ ਗਾਓ" ਛੋਹੋ, ਤਾਂ ਜੋ ਉਸ ਨਾਲ ਗਾ ਜਾਂ ਪੜ੍ਹ ਸਕੋ। | लाइब्रेरी खोलें और किसी ट्रैक पर "कराओके के साथ गाएँ" छुएँ, ताकि उसके साथ गा या पढ़ सकें। | draft, needs a native reader |
| Open the Library | ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ | लाइब्रेरी खोलें | draft, needs a native reader |
| Open the Kirtan library and play a recording with karaoke lines, then tap {button} on its player card. | ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ ਅਤੇ ਕਰਾਓਕੇ ਸਤਰਾਂ ਵਾਲੀ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ, ਫਿਰ ਉਸ ਦੇ ਪਲੇਅਰ ਕਾਰਡ ਉੱਤੇ "{button}" ਛੋਹੋ। | कीर्तन लाइब्रेरी खोलें और कराओके पंक्तियों वाली रिकॉर्डिंग चलाएँ, फिर उसके प्लेयर कार्ड पर "{button}" छुएँ। | draft, needs a native reader |
| Open the Kirtan library | ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਖੋਲ੍ਹੋ | कीर्तन लाइब्रेरी खोलें | draft, needs a native reader |
| Open karaoke | ਕਰਾਓਕੇ ਖੋਲ੍ਹੋ | कराओके खोलें | draft, needs a native reader |
| Katha, every orator (katha vaachak) and kirtan with katha from SikhNet Play and SikhLive.com. Each name plays its recordings in the app’s own player. | SikhNet Play ਅਤੇ SikhLive.com ਤੋਂ ਕਥਾ, ਹਰ ਕਥਾਵਾਚਕ ਅਤੇ ਕਥਾ ਸਮੇਤ ਕੀਰਤਨ। ਹਰ ਨਾਮ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚਲਾਉਂਦਾ ਹੈ। | SikhNet Play और SikhLive.com से कथा, हर कथावाचक और कथा सहित कीर्तन। हर नाम अपनी रिकॉर्डिंग ऐप के अपने प्लेयर में चलाता है। | draft, needs a native reader |
| Katha is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਕਥਾ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस संस्करण में कथा चालू नहीं है। | draft, needs a native reader |
| Videos | ਵੀਡੀਓ | वीडियो | draft, needs a native reader |
| Videos from SikhLive.com: the Golden Temple, katha video series and Sikh song videos. A video with an official player plays here, and a SikhLive.com page lists its videos and recordings to play here. Pages that cannot be shown inside a website are not listed here; the phone app shows them inside the app. | SikhLive.com ਤੋਂ ਵੀਡੀਓ: ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਕਥਾ ਵੀਡੀਓ ਲੜੀਆਂ ਅਤੇ ਸਿੱਖ ਗੀਤਾਂ ਦੇ ਵੀਡੀਓ। ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਵਾਲਾ ਵੀਡੀਓ ਇੱਥੇ ਚੱਲਦਾ ਹੈ, ਅਤੇ SikhLive.com ਦਾ ਪੰਨਾ ਆਪਣੇ ਵੀਡੀਓ ਅਤੇ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਚਲਾਉਣ ਲਈ ਦਿਖਾਉਂਦਾ ਹੈ। ਜਿਹੜੇ ਪੰਨੇ ਵੈੱਬਸਾਈਟ ਦੇ ਅੰਦਰ ਨਹੀਂ ਦਿਖਾਏ ਜਾ ਸਕਦੇ, ਉਹ ਇੱਥੇ ਨਹੀਂ ਦਿੱਤੇ ਗਏ; ਫ਼ੋਨ ਐਪ ਉਨ੍ਹਾਂ ਨੂੰ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਉਂਦੀ ਹੈ। | SikhLive.com से वीडियो: हरिमंदिर साहिब, कथा वीडियो श्रृंखलाएँ और सिख गीतों के वीडियो। आधिकारिक प्लेयर वाला वीडियो यहाँ चलता है, और SikhLive.com का पेज अपने वीडियो और रिकॉर्डिंग यहाँ चलाने के लिए दिखाता है। जो पेज वेबसाइट के अंदर नहीं दिखाए जा सकते, वे यहाँ नहीं दिए गए; फ़ोन ऐप उन्हें ऐप के अंदर दिखाती है। | draft, needs a native reader |
| Videos from SikhLive.com: the Golden Temple, katha video series and Sikh song videos. A video with an official player plays here; a SikhLive.com name lists its videos and recordings to play here, and any other name shows its page inside the app. | SikhLive.com ਤੋਂ ਵੀਡੀਓ: ਹਰਿਮੰਦਰ ਸਾਹਿਬ, ਕਥਾ ਵੀਡੀਓ ਲੜੀਆਂ ਅਤੇ ਸਿੱਖ ਗੀਤਾਂ ਦੇ ਵੀਡੀਓ। ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਵਾਲਾ ਵੀਡੀਓ ਇੱਥੇ ਚੱਲਦਾ ਹੈ; SikhLive.com ਦਾ ਨਾਮ ਆਪਣੇ ਵੀਡੀਓ ਅਤੇ ਰਿਕਾਰਡਿੰਗਾਂ ਇੱਥੇ ਚਲਾਉਣ ਲਈ ਦਿਖਾਉਂਦਾ ਹੈ, ਅਤੇ ਕੋਈ ਹੋਰ ਨਾਮ ਆਪਣਾ ਪੰਨਾ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਉਂਦਾ ਹੈ। | SikhLive.com से वीडियो: हरिमंदिर साहिब, कथा वीडियो श्रृंखलाएँ और सिख गीतों के वीडियो। आधिकारिक प्लेयर वाला वीडियो यहाँ चलता है; SikhLive.com का नाम अपने वीडियो और रिकॉर्डिंग यहाँ चलाने के लिए दिखाता है, और कोई दूसरा नाम अपना पेज ऐप के अंदर दिखाता है। | draft, needs a native reader |
| Videos is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਵੀਡੀਓ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस संस्करण में वीडियो चालू नहीं है। | draft, needs a native reader |
| Search names | ਨਾਮ ਖੋਜੋ | नाम खोजें | draft, needs a native reader |
| Nothing matches. | ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। | कुछ नहीं मिला। | draft, needs a native reader |
| Show all | ਸਭ ਦਿਖਾਓ | सब दिखाएँ | draft, needs a native reader |
| Show less | ਘੱਟ ਦਿਖਾਓ | कम दिखाएँ | draft, needs a native reader |
| The browser could not be opened on this device. You can visit this address yourself: | ਇਸ ਡੀਵਾਈਸ ਉੱਤੇ ਬ੍ਰਾਊਜ਼ਰ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਤੁਸੀਂ ਇਹ ਪਤਾ ਆਪ ਖੋਲ੍ਹ ਸਕਦੇ ਹੋ: | इस डिवाइस पर ब्राउज़र नहीं खुल सका। आप यह पता स्वयं खोल सकते हैं: | draft, needs a native reader |
| No Gatka or Turban tying videos yet. A video is added here only after its maker gives permission. | ਅਜੇ ਕੋਈ ਗਤਕਾ ਜਾਂ ਦਸਤਾਰ ਬੰਨ੍ਹਣ ਦੇ ਵੀਡੀਓ ਨਹੀਂ। ਵੀਡੀਓ ਇੱਥੇ ਤਾਂ ਹੀ ਜੋੜਿਆ ਜਾਂਦਾ ਹੈ ਜਦੋਂ ਉਸ ਦਾ ਬਣਾਉਣ ਵਾਲਾ ਇਜਾਜ਼ਤ ਦੇਵੇ। | अभी कोई गतका या दस्तार बाँधने के वीडियो नहीं। वीडियो यहाँ तभी जोड़ा जाता है जब उसका बनाने वाला अनुमति दे। | draft, needs a native reader |
| Links to {list}. Each is shown inside the app, with credit. We are not affiliated with them. | {list} ਦੇ ਲਿੰਕ। ਹਰ ਇੱਕ ਸਰੋਤ ਦੇ ਨਾਮ ਸਮੇਤ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਉਨ੍ਹਾਂ ਨਾਲ ਜੁੜੇ ਹੋਏ ਨਹੀਂ ਹਾਂ। | {list} के लिंक। हर एक स्रोत के नाम सहित ऐप के अंदर दिखाया जाता है। हम उनसे संबद्ध नहीं हैं। | draft, needs a native reader |
| {title}, {state}. Open player | {title}, {state}। ਪਲੇਅਰ ਖੋਲ੍ਹੋ | {title}, {state}। प्लेयर खोलें | draft, needs a native reader |
| couldn't play, retry | ਚੱਲ ਨਹੀਂ ਸਕਿਆ, ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ | चल नहीं सका, फिर कोशिश करें | draft, needs a native reader |
| paused | ਰੁਕਿਆ ਹੋਇਆ | रुका हुआ | draft, needs a native reader |
| Retry | ਮੁੜ ਕੋਸ਼ਿਸ਼ | फिर कोशिश | draft, needs a native reader |
| Play | ਚਲਾਓ | चलाएँ | draft, needs a native reader |
| Shuffle off | ਮਿਲਾ ਕੇ ਚਲਾਓ ਬੰਦ | मिलाकर चलाएँ बंद | draft, needs a native reader |
| Repeat this {what} on | ਇਹ {what} ਦੁਹਰਾਓ ਚਾਲੂ | यह {what} दोहराएँ चालू | draft, needs a native reader |
| Repeat this {what} off | ਇਹ {what} ਦੁਹਰਾਓ ਬੰਦ | यह {what} दोहराएँ बंद | draft, needs a native reader |
| Hide the list of tracks | ਟ੍ਰੈਕਾਂ ਦੀ ਸੂਚੀ ਲੁਕਾਓ | ट्रैकों की सूची छिपाएँ | draft, needs a native reader |
| Show the {n} tracks in this list to pick one | ਇੱਕ ਚੁਣਨ ਲਈ ਇਸ ਸੂਚੀ ਦੇ {n} ਟ੍ਰੈਕ ਦਿਖਾਓ | एक चुनने के लिए इस सूची के {n} ट्रैक दिखाएँ | draft, needs a native reader |
| Details: | ਵੇਰਵਾ: | विवरण: | draft, needs a native reader |
| Stop and close player | ਰੋਕੋ ਅਤੇ ਪਲੇਅਰ ਬੰਦ ਕਰੋ | रोकें और प्लेयर बंद करें | draft, needs a native reader |
| Library | ਲਾਇਬ੍ਰੇਰੀ | लाइब्रेरी | draft, needs a native reader |
| Vyakhya | ਵਿਆਖਿਆ | व्याख्या | draft, needs a native reader |
| Paused by the sleep timer | ਨੀਂਦ ਟਾਈਮਰ ਨੇ ਰੋਕਿਆ | नींद टाइमर ने रोका | draft, needs a native reader |
| this is taking a while. A slow connection or a busy stream. | ਇਸ ਵਿੱਚ ਕੁਝ ਸਮਾਂ ਲੱਗ ਰਿਹਾ ਹੈ। ਹੌਲੀ ਕਨੈਕਸ਼ਨ ਜਾਂ ਰੁੱਝੀ ਹੋਈ ਧਾਰਾ। | इसमें कुछ समय लग रहा है। धीमा कनेक्शन या व्यस्त स्ट्रीम। | draft, needs a native reader |
| Back −10 s | ਪਿੱਛੇ −10 ਸਕਿੰਟ | पीछे −10 सेकंड | draft, needs a native reader |
| Forward +10 s | ਅੱਗੇ +10 ਸਕਿੰਟ | आगे +10 सेकंड | draft, needs a native reader |
| Back 10 seconds in this recording | ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ 10 ਸਕਿੰਟ ਪਿੱਛੇ | इस रिकॉर्डिंग में 10 सेकंड पीछे | draft, needs a native reader |
| Forward 10 seconds in this recording | ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ 10 ਸਕਿੰਟ ਅੱਗੇ | इस रिकॉर्डिंग में 10 सेकंड आगे | draft, needs a native reader |
| Previous Shabad | ਪਿਛਲਾ ਸ਼ਬਦ | पिछला शबद | draft, needs a native reader |
| Next Shabad | ਅਗਲਾ ਸ਼ਬਦ | अगला शबद | draft, needs a native reader |
| Previous track | ਪਿਛਲਾ ਟ੍ਰੈਕ | पिछला ट्रैक | draft, needs a native reader |
| Next track | ਅਗਲਾ ਟ੍ਰੈਕ | अगला ट्रैक | draft, needs a native reader |
| Shabad | ਸ਼ਬਦ | शबद | draft, needs a native reader |
| track | ਟ੍ਰੈਕ | ट्रैक | draft, needs a native reader |
| Previous and Next {what}: this was started on its own, with no list. | ਪਿਛਲਾ ਅਤੇ ਅਗਲਾ ({what}): ਇਹ ਇਕੱਲਾ ਸ਼ੁਰੂ ਕੀਤਾ ਗਿਆ ਸੀ, ਕਿਸੇ ਸੂਚੀ ਤੋਂ ਬਿਨਾਂ। | पिछला और अगला ({what}): यह अकेला शुरू किया गया था, किसी सूची के बिना। | draft, needs a native reader |
| Shuffle | ਮਿਲਾ ਕੇ ਚਲਾਓ | मिलाकर चलाएँ | draft, needs a native reader |
| Shuffle on | ਮਿਲਾ ਕੇ ਚਲਾਓ ਚਾਲੂ | मिलाकर चलाएँ चालू | draft, needs a native reader |
| Repeat | ਦੁਹਰਾਓ | दोहराएँ | draft, needs a native reader |
| Repeat on | ਦੁਹਰਾਓ ਚਾਲੂ | दोहराएँ चालू | draft, needs a native reader |
| Hide queue | ਸੂਚੀ ਲੁਕਾਓ | सूची छिपाएँ | draft, needs a native reader |
| Queue ({pos} of {total}) | ਸੂਚੀ ({total} ਵਿੱਚੋਂ {pos}) | सूची ({total} में से {pos}) | draft, needs a native reader |
| Queue ({total}) | ਸੂਚੀ ({total}) | सूची ({total}) | draft, needs a native reader |
| Play next track | ਅਗਲਾ ਟ੍ਰੈਕ ਚਲਾਓ | अगला ट्रैक चलाएँ | draft, needs a native reader |
| When this ends | ਜਦੋਂ ਇਹ ਖ਼ਤਮ ਹੋਵੇ | जब यह समाप्त हो | draft, needs a native reader |
| Play next | ਅਗਲਾ ਚਲਾਓ | अगला चलाएँ | draft, needs a native reader |
| Repeat this | ਇਹੀ ਦੁਹਰਾਓ | यही दोहराएँ | draft, needs a native reader |
| Repeat all | ਸਭ ਦੁਹਰਾਓ | सब दोहराएँ | draft, needs a native reader |
| Stop | ਰੋਕੋ | रोकें | draft, needs a native reader |
| When this ends, the next one in the list plays. The list stops at its end. | ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਸੂਚੀ ਦਾ ਅਗਲਾ ਚੱਲਦਾ ਹੈ। ਸੂਚੀ ਆਪਣੇ ਅੰਤ ਤੇ ਰੁਕ ਜਾਂਦੀ ਹੈ। | यह समाप्त होने पर सूची का अगला चलता है। सूची अपने अंत पर रुक जाती है। | draft, needs a native reader |
| When this ends, another one from the list plays at random. Recent ones are not picked again. | ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਸੂਚੀ ਵਿੱਚੋਂ ਕੋਈ ਹੋਰ ਬੇਤਰਤੀਬ ਚੱਲਦਾ ਹੈ। ਹਾਲ ਹੀ ਵਿੱਚ ਚੱਲੇ ਦੁਬਾਰਾ ਨਹੀਂ ਚੁਣੇ ਜਾਂਦੇ। | यह समाप्त होने पर सूची में से कोई और बेतरतीब चलता है। हाल में चले दोबारा नहीं चुने जाते। | draft, needs a native reader |
| This one plays again each time it ends, until you change this. | ਇਹ ਹਰ ਵਾਰ ਖ਼ਤਮ ਹੋਣ ਤੇ ਫਿਰ ਚੱਲਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇਹ ਨਾ ਬਦਲੋ। | यह हर बार समाप्त होने पर फिर चलता है, जब तक आप इसे न बदलें। | draft, needs a native reader |
| When this ends, the next one in the list plays. After the last one the list starts again. | ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਸੂਚੀ ਦਾ ਅਗਲਾ ਚੱਲਦਾ ਹੈ। ਆਖ਼ਰੀ ਤੋਂ ਬਾਅਦ ਸੂਚੀ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | यह समाप्त होने पर सूची का अगला चलता है। आख़िरी के बाद सूची फिर से शुरू होती है। | draft, needs a native reader |
| Playback stops when this one ends. | ਇਹ ਖ਼ਤਮ ਹੋਣ ਤੇ ਚੱਲਣਾ ਰੁਕ ਜਾਂਦਾ ਹੈ। | यह समाप्त होने पर चलना रुक जाता है। | draft, needs a native reader |
| Sleep timer | ਨੀਂਦ ਟਾਈਮਰ | नींद टाइमर | draft, needs a native reader |
| Stops in {time} | {time} ਵਿੱਚ ਰੁਕੇਗਾ | {time} में रुकेगा | draft, needs a native reader |
| Stops in {n} minutes | {n} ਮਿੰਟ ਵਿੱਚ ਰੁਕੇਗਾ | {n} मिनट में रुकेगा | draft, needs a native reader |
| Off | ਬੰਦ | बंद | draft, needs a native reader |
| Sleep timer off | ਨੀਂਦ ਟਾਈਮਰ ਬੰਦ | नींद टाइमर बंद | draft, needs a native reader |
| {n} min | {n} ਮਿੰਟ | {n} मिनट | draft, needs a native reader |
| Stop playing after {n} minutes | {n} ਮਿੰਟ ਬਾਅਦ ਚਲਾਉਣਾ ਰੋਕੋ | {n} मिनट बाद चलाना रोकें | draft, needs a native reader |
| Official player | ਅਧਿਕਾਰਤ ਪਲੇਅਰ | आधिकारिक प्लेयर | draft, needs a native reader |
| Close the station's player | ਸਟੇਸ਼ਨ ਦਾ ਪਲੇਅਰ ਬੰਦ ਕਰੋ | स्टेशन का प्लेयर बंद करें | draft, needs a native reader |
| Source: {credit} | ਸਰੋਤ: {credit} | स्रोत: {credit} | draft, needs a native reader |
| Sets YouTube's own player volume for this station. Not your phone's volume. | ਇਸ ਸਟੇਸ਼ਨ ਲਈ YouTube ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਦੀ ਆਵਾਜ਼ ਤੈਅ ਕਰਦਾ ਹੈ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ। | इस स्टेशन के लिए YouTube के अपने प्लेयर की आवाज़ तय करता है। आपके फ़ोन की आवाज़ नहीं। | draft, needs a native reader |
| Volume: use the station player's own control or your phone's buttons. The app's Volume button does not reach this player. | ਆਵਾਜ਼: ਸਟੇਸ਼ਨ ਪਲੇਅਰ ਦਾ ਆਪਣਾ ਕੰਟਰੋਲ ਜਾਂ ਆਪਣੇ ਫ਼ੋਨ ਦੇ ਬਟਨ ਵਰਤੋ। ਐਪ ਦਾ ਆਵਾਜ਼ ਬਟਨ ਇਸ ਪਲੇਅਰ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚਦਾ। | आवाज़: स्टेशन प्लेयर का अपना नियंत्रण या अपने फ़ोन के बटन इस्तेमाल करें। ऐप का आवाज़ बटन इस प्लेयर तक नहीं पहुँचता। | draft, needs a native reader |
| This station's player has its own volume control. The app's Volume does not reach it here: use the player's control or your phone's buttons. | ਇਸ ਸਟੇਸ਼ਨ ਦੇ ਪਲੇਅਰ ਦਾ ਆਪਣਾ ਆਵਾਜ਼ ਕੰਟਰੋਲ ਹੈ। ਐਪ ਦੀ ਆਵਾਜ਼ ਇੱਥੇ ਇਸ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚਦੀ: ਪਲੇਅਰ ਦਾ ਕੰਟਰੋਲ ਜਾਂ ਆਪਣੇ ਫ਼ੋਨ ਦੇ ਬਟਨ ਵਰਤੋ। | इस स्टेशन के प्लेयर का अपना आवाज़ नियंत्रण है। ऐप की आवाज़ यहाँ इस तक नहीं पहुँचती: प्लेयर का नियंत्रण या अपने फ़ोन के बटन इस्तेमाल करें। | draft, needs a native reader |
| Volume | ਆਵਾਜ਼ | आवाज़ | draft, needs a native reader |
| Position | ਥਾਂ | स्थान | draft, needs a native reader |
| Mute | ਚੁੱਪ | म्यूट | draft, needs a native reader |
| Muted | ਚੁੱਪ ਹੈ | म्यूट है | draft, needs a native reader |
| Phone buttons | ਫ਼ੋਨ ਦੇ ਬਟਨ | फ़ोन के बटन | draft, needs a native reader |
| Hide volume controls | ਆਵਾਜ਼ ਕੰਟਰੋਲ ਲੁਕਾਓ | आवाज़ नियंत्रण छिपाएँ | draft, needs a native reader |
| Show volume controls | ਆਵਾਜ਼ ਕੰਟਰੋਲ ਦਿਖਾਓ | आवाज़ नियंत्रण दिखाएँ | draft, needs a native reader |
| Mute. On: press to hear it again at {level} | ਚੁੱਪ। ਚਾਲੂ: {level} ਤੇ ਫਿਰ ਸੁਣਨ ਲਈ ਦਬਾਓ | म्यूट। चालू: {level} पर फिर सुनने के लिए दबाएँ | draft, needs a native reader |
| Quieter, now {level} | ਹੌਲੀ, ਹੁਣ {level} | धीमा, अभी {level} | draft, needs a native reader |
| Louder, now {level} | ਉੱਚੀ, ਹੁਣ {level} | तेज़, अभी {level} | draft, needs a native reader |
| Sets the recordings this app plays (Listen, Library, Paath, Katha, karaoke, Learn clips), not your phone's volume. The harmonium and Affirmations keep their own sound settings; spoken voices follow the phone's volume. | ਇਹ ਐਪ ਜੋ ਰਿਕਾਰਡਿੰਗਾਂ ਚਲਾਉਂਦੀ ਹੈ (ਸੁਣੋ, ਲਾਇਬ੍ਰੇਰੀ, ਪਾਠ, ਕਥਾ, ਕਰਾਓਕੇ, ਸਿੱਖਣ ਦੀਆਂ ਕਲਿੱਪਾਂ) ਉਨ੍ਹਾਂ ਦੀ ਆਵਾਜ਼ ਤੈਅ ਕਰਦਾ ਹੈ, ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ। ਹਾਰਮੋਨੀਅਮ ਅਤੇ ਅਫ਼ਰਮੇਸ਼ਨਾਂ ਦੀਆਂ ਆਪਣੀਆਂ ਆਵਾਜ਼ ਸੈਟਿੰਗਾਂ ਹਨ; ਬੋਲੀਆਂ ਆਵਾਜ਼ਾਂ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਮੁਤਾਬਕ ਚੱਲਦੀਆਂ ਹਨ। | यह ऐप जो रिकॉर्डिंग चलाता है (सुनें, लाइब्रेरी, पाठ, कथा, कराओके, सीखने की क्लिप) उनकी आवाज़ तय करता है, आपके फ़ोन की आवाज़ नहीं। हारमोनियम और अफ़र्मेशन की अपनी आवाज़ सेटिंग हैं; बोली गई आवाज़ें फ़ोन की आवाज़ के अनुसार चलती हैं। | draft, needs a native reader |
| On iPhone and iPad the browser uses only the phone's side buttons for volume, so this page cannot set a level. Mute works. | iPhone ਅਤੇ iPad ਉੱਤੇ ਬ੍ਰਾਊਜ਼ਰ ਆਵਾਜ਼ ਲਈ ਸਿਰਫ਼ ਫ਼ੋਨ ਦੇ ਪਾਸੇ ਵਾਲੇ ਬਟਨ ਵਰਤਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਪੰਨਾ ਪੱਧਰ ਤੈਅ ਨਹੀਂ ਕਰ ਸਕਦਾ। ਚੁੱਪ ਕੰਮ ਕਰਦਾ ਹੈ। | iPhone और iPad पर ब्राउज़र आवाज़ के लिए केवल फ़ोन के किनारे वाले बटन इस्तेमाल करता है, इसलिए यह पेज स्तर तय नहीं कर सकता। म्यूट काम करता है। | draft, needs a native reader |
| On iPhone and iPad, YouTube's player ignores a volume level set by an app: use the phone's side buttons. The app's Mute works. | iPhone ਅਤੇ iPad ਉੱਤੇ YouTube ਦਾ ਪਲੇਅਰ ਕਿਸੇ ਐਪ ਵੱਲੋਂ ਤੈਅ ਆਵਾਜ਼ ਨਹੀਂ ਮੰਨਦਾ: ਫ਼ੋਨ ਦੇ ਪਾਸੇ ਵਾਲੇ ਬਟਨ ਵਰਤੋ। ਐਪ ਦਾ ਚੁੱਪ ਕੰਮ ਕਰਦਾ ਹੈ। | iPhone और iPad पर YouTube का प्लेयर किसी ऐप की तय की गई आवाज़ नहीं मानता: फ़ोन के किनारे वाले बटन इस्तेमाल करें। ऐप का म्यूट काम करता है। | draft, needs a native reader |
| On iPhone and iPad, SoundCloud's player ignores volume set by an app: use its own controls or the phone's side buttons. | iPhone ਅਤੇ iPad ਉੱਤੇ SoundCloud ਦਾ ਪਲੇਅਰ ਕਿਸੇ ਐਪ ਵੱਲੋਂ ਤੈਅ ਆਵਾਜ਼ ਨਹੀਂ ਮੰਨਦਾ: ਇਸ ਦੇ ਆਪਣੇ ਕੰਟਰੋਲ ਜਾਂ ਫ਼ੋਨ ਦੇ ਪਾਸੇ ਵਾਲੇ ਬਟਨ ਵਰਤੋ। | iPhone और iPad पर SoundCloud का प्लेयर किसी ऐप की तय की गई आवाज़ नहीं मानता: इसके अपने नियंत्रण या फ़ोन के किनारे वाले बटन इस्तेमाल करें। | draft, needs a native reader |
| Step {n}%. | ਕਦਮ {n}%। | कदम {n}%। | draft, needs a native reader |
| Even volume | ਇੱਕਸਾਰ ਆਵਾਜ਼ | एक समान आवाज़ | draft, needs a native reader |
| Even volume on | ਇੱਕਸਾਰ ਆਵਾਜ਼ ਚਾਲੂ | एक समान आवाज़ चालू | draft, needs a native reader |
| Even volume off | ਇੱਕਸਾਰ ਆਵਾਜ਼ ਬੰਦ | एक समान आवाज़ बंद | draft, needs a native reader |
| Turns louder recordings down to match the others. It cannot make a quiet one louder. | ਉੱਚੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਨੂੰ ਬਾਕੀਆਂ ਦੇ ਬਰਾਬਰ ਹੌਲੀ ਕਰਦਾ ਹੈ। ਇਹ ਹੌਲੀ ਰਿਕਾਰਡਿੰਗ ਨੂੰ ਉੱਚੀ ਨਹੀਂ ਕਰ ਸਕਦਾ। | तेज़ रिकॉर्डिंग को बाकियों के बराबर धीमा करता है। यह धीमी रिकॉर्डिंग को तेज़ नहीं कर सकता। | draft, needs a native reader |
| Louder boost | ਵਾਧੂ ਉੱਚੀ ਆਵਾਜ਼ | अतिरिक्त तेज़ आवाज़ | draft, needs a native reader |
| Louder boost on | ਵਾਧੂ ਉੱਚੀ ਆਵਾਜ਼ ਚਾਲੂ | अतिरिक्त तेज़ आवाज़ चालू | draft, needs a native reader |
| Louder boost off | ਵਾਧੂ ਉੱਚੀ ਆਵਾਜ਼ ਬੰਦ | अतिरिक्त तेज़ आवाज़ बंद | draft, needs a native reader |
| Makes quiet recordings louder, with a limiter so loud parts do not distort badly. Background noise gets louder too. Start with your volume low. | ਹੌਲੀ ਰਿਕਾਰਡਿੰਗਾਂ ਨੂੰ ਉੱਚਾ ਕਰਦਾ ਹੈ, ਇੱਕ ਹੱਦਬੰਦੀ ਨਾਲ ਤਾਂ ਜੋ ਉੱਚੇ ਹਿੱਸੇ ਬਹੁਤ ਨਾ ਵਿਗੜਨ। ਪਿੱਛੇ ਦਾ ਸ਼ੋਰ ਵੀ ਉੱਚਾ ਹੁੰਦਾ ਹੈ। ਆਵਾਜ਼ ਘੱਟ ਰੱਖ ਕੇ ਸ਼ੁਰੂ ਕਰੋ। | धीमी रिकॉर्डिंग को तेज़ करता है, एक सीमक के साथ ताकि तेज़ हिस्से बहुत न बिगड़ें। पीछे का शोर भी तेज़ होता है। आवाज़ कम रखकर शुरू करें। | draft, needs a native reader |
| This recording cannot be boosted here, so it plays at its normal level. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਇੱਥੇ ਉੱਚੀ ਨਹੀਂ ਕੀਤੀ ਜਾ ਸਕਦੀ, ਇਸ ਲਈ ਇਹ ਆਪਣੇ ਆਮ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ। | यह रिकॉर्डिंग यहाँ तेज़ नहीं की जा सकती, इसलिए यह अपने सामान्य स्तर पर चलती है। | draft, needs a native reader |
| Off: this recording plays at its own level. | ਬੰਦ: ਇਹ ਰਿਕਾਰਡਿੰਗ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ। | बंद: यह रिकॉर्डिंग अपने स्तर पर चलती है। | draft, needs a native reader |
| Not applied on this browser: it ignores volume settings. | ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਉੱਤੇ ਲਾਗੂ ਨਹੀਂ: ਇਹ ਆਵਾਜ਼ ਸੈਟਿੰਗਾਂ ਨਹੀਂ ਮੰਨਦਾ। | इस ब्राउज़र पर लागू नहीं: यह आवाज़ सेटिंग नहीं मानता। | draft, needs a native reader |
| Only Library recordings are measured. This one plays at its own level. | ਸਿਰਫ਼ ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਮਾਪੀਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਇਹ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ। | केवल लाइब्रेरी की रिकॉर्डिंग मापी जाती हैं। यह अपने स्तर पर चलती है। | draft, needs a native reader |
| Checking this recording… | ਇਹ ਰਿਕਾਰਡਿੰਗ ਜਾਂਚੀ ਜਾ ਰਹੀ ਹੈ… | यह रिकॉर्डिंग जाँची जा रही है… | draft, needs a native reader |
| Its numbers could not be fetched (offline or no answer), so it plays at its own level. | ਇਸ ਦੇ ਅੰਕੜੇ ਨਹੀਂ ਮਿਲ ਸਕੇ (ਔਫ਼ਲਾਈਨ ਜਾਂ ਕੋਈ ਜਵਾਬ ਨਹੀਂ), ਇਸ ਲਈ ਇਹ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ। | इसके आँकड़े नहीं मिल सके (ऑफ़लाइन या कोई जवाब नहीं), इसलिए यह अपने स्तर पर चलती है। | draft, needs a native reader |
| This recording has not been measured yet, so it plays at its own level. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਅਜੇ ਮਾਪੀ ਨਹੀਂ ਗਈ, ਇਸ ਲਈ ਇਹ ਆਪਣੇ ਪੱਧਰ ਤੇ ਚੱਲਦੀ ਹੈ। | यह रिकॉर्डिंग अभी मापी नहीं गई, इसलिए यह अपने स्तर पर चलती है। | draft, needs a native reader |
| Measured at {lv}: turned down to {pct}% to match the others ({target} LUFS). | {lv} ਮਾਪੀ ਗਈ: ਬਾਕੀਆਂ ਦੇ ਬਰਾਬਰ ਕਰਨ ਲਈ {pct}% ਤੱਕ ਹੌਲੀ ਕੀਤੀ ({target} LUFS)। | {lv} मापी गई: बाकियों के बराबर करने के लिए {pct}% तक धीमी की गई ({target} LUFS)। | draft, needs a native reader |
| Measured at {lv}: quieter than the others ({target} LUFS). It cannot be made louder here. | {lv} ਮਾਪੀ ਗਈ: ਬਾਕੀਆਂ ਨਾਲੋਂ ਹੌਲੀ ({target} LUFS)। ਇਸ ਨੂੰ ਇੱਥੇ ਉੱਚਾ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਦਾ। | {lv} मापी गई: बाकियों से धीमी ({target} LUFS)। इसे यहाँ तेज़ नहीं किया जा सकता। | draft, needs a native reader |
| Measured at {lv}: already at the common level. | {lv} ਮਾਪੀ ਗਈ: ਪਹਿਲਾਂ ਹੀ ਸਾਂਝੇ ਪੱਧਰ ਤੇ ਹੈ। | {lv} मापी गई: पहले से ही साझा स्तर पर है। | draft, needs a native reader |
| {who}'s player has its own volume here. | {who} ਦੇ ਪਲੇਅਰ ਦੀ ਇੱਥੇ ਆਪਣੀ ਆਵਾਜ਼ ਹੈ। | {who} के प्लेयर की यहाँ अपनी आवाज़ है। | draft, needs a native reader |
| Sets {who}'s own player volume. | {who} ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਦੀ ਆਵਾਜ਼ ਤੈਅ ਕਰਦਾ ਹੈ। | {who} के अपने प्लेयर की आवाज़ तय करता है। | draft, needs a native reader |
| Uses {who}'s own volume control. The volume inside {who}'s player can still be changed there. Not your phone's volume. | {who} ਦਾ ਆਪਣਾ ਆਵਾਜ਼ ਕੰਟਰੋਲ ਵਰਤਦਾ ਹੈ। {who} ਦੇ ਪਲੇਅਰ ਦੇ ਅੰਦਰ ਦੀ ਆਵਾਜ਼ ਉੱਥੇ ਅਜੇ ਵੀ ਬਦਲੀ ਜਾ ਸਕਦੀ ਹੈ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਨਹੀਂ। | {who} का अपना आवाज़ नियंत्रण इस्तेमाल करता है। {who} के प्लेयर के अंदर की आवाज़ वहाँ अब भी बदली जा सकती है। आपके फ़ोन की आवाज़ नहीं। | draft, needs a native reader |
| Ragi's voice | ਰਾਗੀ ਦੀ ਆਵਾਜ਼ | रागी की आवाज़ | draft, needs a native reader |
| With the ragi | ਰਾਗੀ ਨਾਲ | रागी के साथ | draft, needs a native reader |
| Play the recording with the ragi singing | ਰਾਗੀ ਦੇ ਗਾਇਨ ਨਾਲ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ | रागी के गायन के साथ रिकॉर्डिंग चलाएँ | draft, needs a native reader |
| Music only | ਸਿਰਫ਼ ਸੰਗੀਤ | केवल संगीत | draft, needs a native reader |
| Play only the music, without the ragi's voice, so you lead the singing | ਸਿਰਫ਼ ਸੰਗੀਤ ਚਲਾਓ, ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਤੋਂ ਬਿਨਾਂ, ਤਾਂ ਜੋ ਗਾਇਨ ਤੁਸੀਂ ਕਰੋ | केवल संगीत चलाएँ, रागी की आवाज़ के बिना, ताकि गायन आप करें | draft, needs a native reader |
| The recording with the ragi could not be loaded just now. Check the connection and try again. | ਰਾਗੀ ਵਾਲੀ ਰਿਕਾਰਡਿੰਗ ਹੁਣੇ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | रागी वाली रिकॉर्डिंग अभी लोड नहीं हो सकी। कनेक्शन जाँचें और फिर कोशिश करें। | draft, needs a native reader |
| The voice can be switched once the take is done. | ਟੇਕ ਪੂਰਾ ਹੋਣ ਤੇ ਆਵਾਜ਼ ਬਦਲੀ ਜਾ ਸਕਦੀ ਹੈ। | टेक पूरा होने पर आवाज़ बदली जा सकती है। | draft, needs a native reader |
| Music only keeps the harmonium, tabla and the rest. The voice was taken out by a computer, so a little of it may still be heard. | ਸਿਰਫ਼ ਸੰਗੀਤ ਵਿੱਚ ਹਾਰਮੋਨੀਅਮ, ਤਬਲਾ ਅਤੇ ਬਾਕੀ ਸਾਜ਼ ਰਹਿੰਦੇ ਹਨ। ਆਵਾਜ਼ ਕੰਪਿਊਟਰ ਨੇ ਕੱਢੀ ਹੈ, ਇਸ ਲਈ ਉਸ ਦਾ ਥੋੜ੍ਹਾ ਹਿੱਸਾ ਅਜੇ ਵੀ ਸੁਣਾਈ ਦੇ ਸਕਦਾ ਹੈ। | केवल संगीत में हारमोनियम, तबला और बाकी साज़ रहते हैं। आवाज़ कंप्यूटर ने निकाली है, इसलिए उसका थोड़ा हिस्सा अब भी सुनाई दे सकता है। | draft, needs a native reader |
| Play harmonium along | ਨਾਲ ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ | साथ में हारमोनियम बजाएँ | draft, needs a native reader |
| The kirtan keeps playing | ਕੀਰਤਨ ਚੱਲਦਾ ਰਹਿੰਦਾ ਹੈ | कीर्तन चलता रहता है | draft, needs a native reader |
| Play by ear here. This recording is also a shabad in Learn Harmonium, with its notes worked out line by line: open it to hear each line and practise it. | ਇੱਥੇ ਕੰਨ ਨਾਲ ਵਜਾਓ। ਇਹ ਰਿਕਾਰਡਿੰਗ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਵੀ ਇੱਕ ਸ਼ਬਦ ਹੈ, ਜਿਸ ਦੇ ਸੁਰ ਲਾਈਨ ਦਰ ਲਾਈਨ ਲਿਖੇ ਹਨ: ਇਸ ਨੂੰ ਖੋਲ੍ਹ ਕੇ ਹਰ ਲਾਈਨ ਸੁਣੋ ਅਤੇ ਅਭਿਆਸ ਕਰੋ। | यहाँ कान से बजाएँ। यह रिकॉर्डिंग हारमोनियम सीखें में भी एक शबद है, जिसके सुर पंक्ति दर पंक्ति लिखे हैं: इसे खोलकर हर पंक्ति सुनें और अभ्यास करें। | draft, needs a native reader |
| No notes are mapped to this recording, so there is no tutor guidance here: play by ear. Set Sa to the ragi's key by ear (it is the same Sa as in Learn Harmonium). Learn Harmonium has lessons with notation, and scores your playing there. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਦੇ ਸੁਰ ਲਿਖੇ ਨਹੀਂ ਗਏ, ਇਸ ਲਈ ਇੱਥੇ ਸਿਖਾਉਣ ਵਾਲੀ ਅਗਵਾਈ ਨਹੀਂ: ਕੰਨ ਨਾਲ ਵਜਾਓ। ਸਾ ਨੂੰ ਕੰਨ ਨਾਲ ਰਾਗੀ ਦੀ ਸੁਰ ਤੇ ਲਗਾਓ (ਇਹ ਉਹੀ ਸਾ ਹੈ ਜੋ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਹੈ)। ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਸੁਰ-ਲਿਪੀ ਵਾਲੇ ਪਾਠ ਹਨ ਅਤੇ ਉੱਥੇ ਤੁਹਾਡੇ ਵਜਾਉਣ ਦੇ ਅੰਕ ਦਿੱਤੇ ਜਾਂਦੇ ਹਨ। | इस रिकॉर्डिंग के सुर लिखे नहीं गए हैं, इसलिए यहाँ सिखाने वाला मार्गदर्शन नहीं है: कान से बजाएँ। सा को कान से रागी के सुर पर लगाएँ (यह वही सा है जो हारमोनियम सीखें में है)। हारमोनियम सीखें में सुर-लिपि वाले पाठ हैं और वहाँ आपके बजाने के अंक दिए जाते हैं। | draft, needs a native reader |
| Open the shabad's notes | ਸ਼ਬਦ ਦੇ ਸੁਰ ਖੋਲ੍ਹੋ | शबद के सुर खोलें | draft, needs a native reader |
| Open this shabad in Learn Harmonium | ਇਹ ਸ਼ਬਦ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਖੋਲ੍ਹੋ | यह शबद हारमोनियम सीखें में खोलें | draft, needs a native reader |
| Sa: {name} | ਸਾ: {name} | सा: {name} | draft, needs a native reader |
| Lower | ਨੀਵਾਂ | नीचा | draft, needs a native reader |
| Higher | ਉੱਚਾ | ऊँचा | draft, needs a native reader |
| Sa lower, now {name} | ਸਾ ਨੀਵਾਂ, ਹੁਣ {name} | सा नीचा, अभी {name} | draft, needs a native reader |
| Sa higher, now {name} | ਸਾ ਉੱਚਾ, ਹੁਣ {name} | सा ऊँचा, अभी {name} | draft, needs a native reader |
| Harmonium: {level} | ਹਾਰਮੋਨੀਅਮ: {level} | हारमोनियम: {level} | draft, needs a native reader |
| Quieter | ਹੌਲੀ | धीमा | draft, needs a native reader |
| Louder | ਉੱਚੀ | तेज़ | draft, needs a native reader |
| Harmonium quieter, now {level} | ਹਾਰਮੋਨੀਅਮ ਹੌਲੀ, ਹੁਣ {level} | हारमोनियम धीमा, अभी {level} | draft, needs a native reader |
| Harmonium louder, now {level} | ਹਾਰਮੋਨੀਅਮ ਉੱਚਾ, ਹੁਣ {level} | हारमोनियम तेज़, अभी {level} | draft, needs a native reader |
| The keys you play during a take are kept with it: in a browser, Export recording can mix them in cleanly. On a phone the export is your voice only, so the take holds the harmonium only if the microphone heard it. | ਟੇਕ ਦੌਰਾਨ ਤੁਸੀਂ ਜੋ ਸੁਰਾਂ ਵਜਾਉਂਦੇ ਹੋ ਉਹ ਟੇਕ ਨਾਲ ਸਾਂਭੀਆਂ ਜਾਂਦੀਆਂ ਹਨ: ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਉਨ੍ਹਾਂ ਨੂੰ ਸਾਫ਼ ਮਿਲਾ ਸਕਦਾ ਹੈ। ਫ਼ੋਨ ਉੱਤੇ ਐਕਸਪੋਰਟ ਸਿਰਫ਼ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਹੁੰਦੀ ਹੈ, ਇਸ ਲਈ ਟੇਕ ਵਿੱਚ ਹਾਰਮੋਨੀਅਮ ਤਾਂ ਹੀ ਹੁੰਦਾ ਹੈ ਜੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਉਸ ਨੂੰ ਸੁਣਿਆ ਹੋਵੇ। | टेक के दौरान आप जो सुर बजाते हैं वे टेक के साथ सहेजे जाते हैं: ब्राउज़र में रिकॉर्डिंग एक्सपोर्ट उन्हें साफ़ मिला सकता है। फ़ोन पर एक्सपोर्ट केवल आपकी आवाज़ होती है, इसलिए टेक में हारमोनियम तभी होता है जब माइक्रोफ़ोन ने उसे सुना हो। | draft, needs a native reader |
| Your practice | ਤੁਹਾਡਾ ਅਭਿਆਸ | आपका अभ्यास | draft, needs a native reader |
| Last 7 days, all recordings: {sessions} on {days}. | ਪਿਛਲੇ 7 ਦਿਨ, ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ: {days} ਵਿੱਚ {sessions}। | पिछले 7 दिन, सभी रिकॉर्डिंग: {days} में {sessions}। | draft, needs a native reader |
| {n} session | {n} ਅਭਿਆਸ-ਸੈਸ਼ਨ | {n} अभ्यास सत्र | draft, needs a native reader |
| {n} sessions | {n} ਅਭਿਆਸ-ਸੈਸ਼ਨ | {n} अभ्यास सत्र | draft, needs a native reader |
| {n} day | {n} ਦਿਨ | {n} दिन | draft, needs a native reader |
| {n} days | {n} ਦਿਨ | {n} दिन | draft, needs a native reader |
| {n} line | {n} ਲਾਈਨ | {n} पंक्ति | draft, needs a native reader |
| {n} lines | {n} ਲਾਈਨਾਂ | {n} पंक्तियाँ | draft, needs a native reader |
| {when}, tune guide: {score}% on the tune over {lines} | {when}, ਸੁਰ ਗਾਈਡ: {lines} ਵਿੱਚ ਸੁਰ ਤੇ {score}% | {when}, सुर गाइड: {lines} में सुर पर {score}% | draft, needs a native reader |
| {when}, tune guide: too little heard to say over {lines} | {when}, ਸੁਰ ਗਾਈਡ: {lines} ਵਿੱਚ ਕਹਿਣ ਜੋਗਾ ਸੁਣਿਆ ਨਹੀਂ ਗਿਆ | {when}, सुर गाइड: {lines} में कहने लायक सुना नहीं गया | draft, needs a native reader |
| {when}, sang after the ragi: {lines} | {when}, ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਗਾਇਆ: {lines} | {when}, रागी के पीछे गाया: {lines} | draft, needs a native reader |
| No practice on this recording yet. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਤੇ ਅਜੇ ਕੋਈ ਅਭਿਆਸ ਨਹੀਂ। | इस रिकॉर्डिंग पर अभी कोई अभ्यास नहीं। | draft, needs a native reader |
| Kept on this phone only. | ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਤੇ ਸਾਂਭਿਆ ਹੈ। | केवल इस फ़ोन पर सहेजा है। | draft, needs a native reader |
| Yes, clear the whole practice log | ਹਾਂ, ਪੂਰਾ ਅਭਿਆਸ ਲੌਗ ਸਾਫ਼ ਕਰੋ | हाँ, पूरा अभ्यास लॉग साफ़ करें | draft, needs a native reader |
| Clear the practice log | ਅਭਿਆਸ ਲੌਗ ਸਾਫ਼ ਕਰੋ | अभ्यास लॉग साफ़ करें | draft, needs a native reader |
| Yes, clear all | ਹਾਂ, ਸਭ ਸਾਫ਼ ਕਰੋ | हाँ, सब साफ़ करें | draft, needs a native reader |
| Clear log | ਲੌਗ ਸਾਫ਼ ਕਰੋ | लॉग साफ़ करें | draft, needs a native reader |
| Keep the practice log | ਅਭਿਆਸ ਲੌਗ ਰੱਖੋ | अभ्यास लॉग रखें | draft, needs a native reader |
| Keep it | ਰੱਖੋ | रखें | draft, needs a native reader |
| Practice speed | ਅਭਿਆਸ ਦੀ ਰਫ਼ਤਾਰ | अभ्यास की गति | draft, needs a native reader |
| Normal speed | ਆਮ ਰਫ਼ਤਾਰ | सामान्य गति | draft, needs a native reader |
| A take is recorded and played back at normal speed. | ਟੇਕ ਆਮ ਰਫ਼ਤਾਰ ਤੇ ਰਿਕਾਰਡ ਹੁੰਦਾ ਹੈ ਅਤੇ ਚਲਾਇਆ ਜਾਂਦਾ ਹੈ। | टेक सामान्य गति पर रिकॉर्ड होता है और चलाया जाता है। | draft, needs a native reader |
| Slower keeps the same pitch, so you can learn the tune. A take is always recorded at normal speed. | ਹੌਲੀ ਰਫ਼ਤਾਰ ਵਿੱਚ ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ, ਇਸ ਲਈ ਤੁਸੀਂ ਧੁਨ ਸਿੱਖ ਸਕਦੇ ਹੋ। ਟੇਕ ਹਮੇਸ਼ਾ ਆਮ ਰਫ਼ਤਾਰ ਤੇ ਰਿਕਾਰਡ ਹੁੰਦਾ ਹੈ। | धीमी गति में सुर वही रहता है, इसलिए आप धुन सीख सकते हैं। टेक हमेशा सामान्य गति पर रिकॉर्ड होता है। | draft, needs a native reader |
| {speed} speed, pitch kept | {speed} ਰਫ਼ਤਾਰ, ਸੁਰ ਉਹੀ ਰਹਿੰਦੀ ਹੈ | {speed} गति, सुर वही रहता है | draft, needs a native reader |
| Show lines | ਲਾਈਨਾਂ ਦਿਖਾਓ | पंक्तियाँ दिखाएँ | draft, needs a native reader |
| The Gurbani line being sung, and the next one. Text: BaniDB. | ਜੋ ਗੁਰਬਾਣੀ ਦੀ ਪੰਕਤੀ ਗਾਈ ਜਾ ਰਹੀ ਹੈ, ਅਤੇ ਅਗਲੀ। ਪਾਠ: BaniDB। | जो गुरबाणी की पंक्ति गाई जा रही है, और अगली। पाठ: BaniDB। | draft, needs a native reader |
| Text size | ਲਿਖਤ ਦਾ ਆਕਾਰ | पाठ का आकार | draft, needs a native reader |
| Smaller Gurbani text | ਗੁਰਬਾਣੀ ਦੀ ਲਿਖਤ ਛੋਟੀ | गुरबाणी का पाठ छोटा | draft, needs a native reader |
| Larger Gurbani text | ਗੁਰਬਾਣੀ ਦੀ ਲਿਖਤ ਵੱਡੀ | गुरबाणी का पाठ बड़ा | draft, needs a native reader |
| Rows under each Gurmukhi line (each on or off) | ਹਰ ਗੁਰਮੁਖੀ ਲਾਈਨ ਹੇਠਾਂ ਕਤਾਰਾਂ (ਹਰ ਇੱਕ ਚਾਲੂ ਜਾਂ ਬੰਦ) | हर गुरमुखी पंक्ति के नीचे की कतारें (हर एक चालू या बंद) | draft, needs a native reader |
| Read in (one or more) | ਇਨ੍ਹਾਂ ਵਿੱਚ ਪੜ੍ਹੋ (ਇੱਕ ਜਾਂ ਵੱਧ) | इनमें पढ़ें (एक या अधिक) | draft, needs a native reader |
| Meaning (none, one, two or all three) | ਅਰਥ (ਕੋਈ ਨਹੀਂ, ਇੱਕ, ਦੋ ਜਾਂ ਤਿੰਨੋਂ) | अर्थ (कोई नहीं, एक, दो या तीनों) | draft, needs a native reader |
| No meanings | ਕੋਈ ਅਰਥ ਨਹੀਂ | कोई अर्थ नहीं | draft, needs a native reader |
| At least one reading script stays on | ਘੱਟੋ-ਘੱਟ ਇੱਕ ਪੜ੍ਹਨ ਦੀ ਲਿਪੀ ਚਾਲੂ ਰਹਿੰਦੀ ਹੈ | कम से कम एक पढ़ने की लिपि चालू रहती है | draft, needs a native reader |
| Gurmukhi, the original | ਗੁਰਮੁਖੀ, ਅਸਲ | गुरमुखी, मूल | draft, needs a native reader |
| English transliteration in Roman letters | ਰੋਮਨ ਅੱਖਰਾਂ ਵਿੱਚ ਅੰਗਰੇਜ਼ੀ ਲਿਪੀਅੰਤਰ | रोमन अक्षरों में अंग्रेज़ी लिप्यंतरण | draft, needs a native reader |
| Hindi transliteration in Devanagari | ਦੇਵਨਾਗਰੀ ਵਿੱਚ ਹਿੰਦੀ ਲਿਪੀਅੰਤਰ | देवनागरी में हिन्दी लिप्यंतरण | draft, needs a native reader |
| Punjabi meaning | ਪੰਜਾਬੀ ਅਰਥ | पंजाबी अर्थ | draft, needs a native reader |
| English meaning | ਅੰਗਰੇਜ਼ੀ ਅਰਥ | अंग्रेज़ी अर्थ | draft, needs a native reader |
| Gurmukhi, always shown | ਗੁਰਮੁਖੀ, ਹਮੇਸ਼ਾ ਦਿਖਾਈ ਜਾਂਦੀ | गुरमुखी, हमेशा दिखाई जाती है | draft, needs a native reader |
| Hindi words in Devanagari | ਦੇਵਨਾਗਰੀ ਵਿੱਚ ਹਿੰਦੀ ਸ਼ਬਦ | देवनागरी में हिन्दी शब्द | draft, needs a native reader |
| Words in Roman letters | ਰੋਮਨ ਅੱਖਰਾਂ ਵਿੱਚ ਸ਼ਬਦ | रोमन अक्षरों में शब्द | draft, needs a native reader |
| {label}, shown | {label}, ਦਿਖਾਇਆ ਜਾ ਰਿਹਾ | {label}, दिखाया जा रहा है | draft, needs a native reader |
| {label}, hidden | {label}, ਲੁਕਾਇਆ ਹੋਇਆ | {label}, छिपा हुआ | draft, needs a native reader |
| not available | ਉਪਲਬਧ ਨਹੀਂ | उपलब्ध नहीं | draft, needs a native reader |
| Being sung: {rows} | ਗਾਈ ਜਾ ਰਹੀ: {rows} | गाई जा रही: {rows} | draft, needs a native reader |
| Last sung: {rows} | ਆਖ਼ਰੀ ਗਾਈ ਗਈ: {rows} | आख़िरी गाई गई: {rows} | draft, needs a native reader |
| Next: {line} | ਅਗਲੀ: {line} | अगली: {line} | draft, needs a native reader |
| Next line: {line} | ਅਗਲੀ ਪੰਕਤੀ: {line} | अगली पंक्ति: {line} | draft, needs a native reader |
| Gurbani lines | ਗੁਰਬਾਣੀ ਦੀਆਂ ਪੰਕਤੀਆਂ | गुरबाणी की पंक्तियाँ | draft, needs a native reader |
| Loading the transliteration and meanings… | ਲਿਪੀਅੰਤਰ ਅਤੇ ਅਰਥ ਲੋਡ ਹੋ ਰਹੇ ਹਨ… | लिप्यंतरण और अर्थ लोड हो रहे हैं… | draft, needs a native reader |
| The transliteration and meanings need the internet the first time. The Gurmukhi is shown. | ਲਿਪੀਅੰਤਰ ਅਤੇ ਅਰਥਾਂ ਲਈ ਪਹਿਲੀ ਵਾਰ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। ਗੁਰਮੁਖੀ ਦਿਖਾਈ ਜਾ ਰਹੀ ਹੈ। | लिप्यंतरण और अर्थ के लिए पहली बार इंटरनेट चाहिए। गुरमुखी दिखाई जा रही है। | draft, needs a native reader |
| Not available for this line: {list}. | ਇਸ ਲਾਈਨ ਲਈ ਉਪਲਬਧ ਨਹੀਂ: {list}। | इस पंक्ति के लिए उपलब्ध नहीं: {list}। | draft, needs a native reader |
| Transliteration: BaniDB | ਲਿਪੀਅੰਤਰ: BaniDB | लिप्यंतरण: BaniDB | draft, needs a native reader |
| Meanings: {names} (via BaniDB) | ਅਰਥ: {names} (BaniDB ਰਾਹੀਂ) | अर्थ: {names} (BaniDB के माध्यम से) | draft, needs a native reader |
| Text and meanings: BaniDB | ਪਾਠ ਅਤੇ ਅਰਥ: BaniDB | पाठ और अर्थ: BaniDB | draft, needs a native reader |
| Text and meanings: BaniDB ({keys}) | ਪਾਠ ਅਤੇ ਅਰਥ: BaniDB ({keys}) | पाठ और अर्थ: BaniDB ({keys}) | draft, needs a native reader |
| None | ਕੋਈ ਨਹੀਂ | कोई नहीं | draft, needs a native reader |
| This recording sings {n} Shabads in turn{where}. | ਇਹ ਰਿਕਾਰਡਿੰਗ {n} ਸ਼ਬਦ ਵਾਰੀ-ਵਾਰੀ ਗਾਉਂਦੀ ਹੈ{where}। | यह रिकॉर्डिंग {n} शबद बारी-बारी से गाती है{where}। | draft, needs a native reader |
| This recording sings {n} Shabads, in {parts} parts{where}. | ਇਹ ਰਿਕਾਰਡਿੰਗ {n} ਸ਼ਬਦ ਗਾਉਂਦੀ ਹੈ, {parts} ਹਿੱਸਿਆਂ ਵਿੱਚ{where}। | यह रिकॉर्डिंग {n} शबद गाती है, {parts} भागों में{where}। | draft, needs a native reader |
| ; now part {i} of {total} | ; ਹੁਣ ਹਿੱਸਾ {i} / {total} | ; अभी भाग {i} / {total} | draft, needs a native reader |
| (this Shabad, time {nth} of {times}) | (ਇਹ ਸ਼ਬਦ, ਵਾਰ {nth} / {times}) | (यह शबद, बार {nth} / {times}) | draft, needs a native reader |
| Shabad jumps are off while recording. | ਰਿਕਾਰਡਿੰਗ ਦੌਰਾਨ ਸ਼ਬਦ ਤੇ ਛਾਲ ਬੰਦ ਹੈ। | रिकॉर्डिंग के दौरान शबद पर छलाँग बंद है। | draft, needs a native reader |
| Go to the previous Shabad in this recording | ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਪਿਛਲੇ ਸ਼ਬਦ ਤੇ ਜਾਓ | इस रिकॉर्डिंग में पिछले शबद पर जाएँ | draft, needs a native reader |
| Go to the next Shabad in this recording | ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਅਗਲੇ ਸ਼ਬਦ ਤੇ ਜਾਓ | इस रिकॉर्डिंग में अगले शबद पर जाएँ | draft, needs a native reader |
| Practise a part | ਇੱਕ ਹਿੱਸੇ ਦਾ ਅਭਿਆਸ ਕਰੋ | एक भाग का अभ्यास करें | draft, needs a native reader |
| Repeating line {n} of {total} sung ({from} to {to}). | ਗਾਈਆਂ {total} ਲਾਈਨਾਂ ਵਿੱਚੋਂ ਲਾਈਨ {n} ਦੁਹਰਾਈ ਜਾ ਰਹੀ ਹੈ ({from} ਤੋਂ {to})। | गाई गई {total} पंक्तियों में से पंक्ति {n} दोहराई जा रही है ({from} से {to})। | draft, needs a native reader |
| Repeating lines {a} to {b} of {total} sung ({from} to {to}). | ਗਾਈਆਂ {total} ਲਾਈਨਾਂ ਵਿੱਚੋਂ ਲਾਈਨ {a} ਤੋਂ {b} ਦੁਹਰਾਈਆਂ ਜਾ ਰਹੀਆਂ ਹਨ ({from} ਤੋਂ {to})। | गाई गई {total} पंक्तियों में से पंक्ति {a} से {b} दोहराई जा रही हैं ({from} से {to})। | draft, needs a native reader |
| Stop repeating | ਦੁਹਰਾਉਣਾ ਰੋਕੋ | दोहराना रोकें | draft, needs a native reader |
| Stop repeating this part and play on | ਇਸ ਹਿੱਸੇ ਨੂੰ ਦੁਹਰਾਉਣਾ ਰੋਕੋ ਅਤੇ ਅੱਗੇ ਚਲਾਓ | इस भाग को दोहराना रोकें और आगे चलाएँ | draft, needs a native reader |
| Repeat this line | ਇਹ ਲਾਈਨ ਦੁਹਰਾਓ | यह पंक्ति दोहराएँ | draft, needs a native reader |
| Repeat the line being sung until you stop it | ਗਾਈ ਜਾ ਰਹੀ ਲਾਈਨ ਨੂੰ ਉਦੋਂ ਤੱਕ ਦੁਹਰਾਓ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਰੋਕੋ | गाई जा रही पंक्ति को तब तक दोहराएँ जब तक आप रोकें | draft, needs a native reader |
| Choose a part | ਹਿੱਸਾ ਚੁਣੋ | भाग चुनें | draft, needs a native reader |
| Cancel choosing a part | ਹਿੱਸਾ ਚੁਣਨਾ ਰੱਦ ਕਰੋ | भाग चुनना रद्द करें | draft, needs a native reader |
| Choose the first and last sung line of a part to repeat | ਦੁਹਰਾਉਣ ਲਈ ਹਿੱਸੇ ਦੀ ਪਹਿਲੀ ਅਤੇ ਆਖ਼ਰੀ ਗਾਈ ਲਾਈਨ ਚੁਣੋ | दोहराने के लिए भाग की पहली और आख़िरी गाई गई पंक्ति चुनें | draft, needs a native reader |
| Part practice is off while recording. | ਰਿਕਾਰਡਿੰਗ ਦੌਰਾਨ ਹਿੱਸੇ ਦਾ ਅਭਿਆਸ ਬੰਦ ਹੈ। | रिकॉर्डिंग के दौरान भाग का अभ्यास बंद है। | draft, needs a native reader |
| Tap the first line of the part. | ਹਿੱਸੇ ਦੀ ਪਹਿਲੀ ਲਾਈਨ ਤੇ ਛੋਹੋ। | भाग की पहली पंक्ति को छुएँ। | draft, needs a native reader |
| Now tap the last line of the part. | ਹੁਣ ਹਿੱਸੇ ਦੀ ਆਖ਼ਰੀ ਲਾਈਨ ਤੇ ਛੋਹੋ। | अब भाग की आख़िरी पंक्ति को छुएँ। | draft, needs a native reader |
| Line {n} at {time}: {text} | ਲਾਈਨ {n}, {time} ਤੇ: {text} | पंक्ति {n}, {time} पर: {text} | draft, needs a native reader |
| Chosen as the first line | ਪਹਿਲੀ ਲਾਈਨ ਵਜੋਂ ਚੁਣੀ ਗਈ | पहली पंक्ति के रूप में चुनी गई | draft, needs a native reader |
| ragi | ਰਾਗੀ | रागी | draft, needs a native reader |
| reader | ਪਾਠੀ | पाठी | draft, needs a native reader |
| artist | ਕਲਾਕਾਰ | कलाकार | draft, needs a native reader |
| Previous {cap} | ਪਿਛਲਾ {cap} | पिछला {cap} | draft, needs a native reader |
| Next {cap} | ਅਗਲਾ {cap} | अगला {cap} | draft, needs a native reader |
| Previous {word}: play the {word} before this one in the list | ਪਿਛਲਾ {word}: ਸੂਚੀ ਵਿੱਚ ਇਸ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲਾ {word} ਚਲਾਓ | पिछला {word}: सूची में इससे पहले वाला {word} चलाएँ | draft, needs a native reader |
| Previous {word}: play the {word} heard before | ਪਿਛਲਾ {word}: ਪਹਿਲਾਂ ਸੁਣਿਆ {word} ਚਲਾਓ | पिछला {word}: पहले सुना हुआ {word} चलाएँ | draft, needs a native reader |
| Next {word}: play a different {word}, picked at random | ਅਗਲਾ {word}: ਕੋਈ ਹੋਰ {word} ਚਲਾਓ, ਬੇਤਰਤੀਬ ਚੁਣਿਆ | अगला {word}: कोई दूसरा {word} चलाएँ, यादृच्छिक चुना हुआ | draft, needs a native reader |
| Next {word}: play a different {word}, next in the list | ਅਗਲਾ {word}: ਕੋਈ ਹੋਰ {word} ਚਲਾਓ, ਸੂਚੀ ਵਿੱਚ ਅਗਲਾ | अगला {word}: कोई दूसरा {word} चलाएँ, सूची में अगला | draft, needs a native reader |
| Loading the {word}’s recordings… | {word} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ… | {word} की रिकॉर्डिंग लोड हो रही हैं… | draft, needs a native reader |
| Only one {word} in this collection, so there is no other to move to. | ਇਸ ਸੰਗ੍ਰਹਿ ਵਿੱਚ ਸਿਰਫ਼ ਇੱਕ {word} ਹੈ, ਇਸ ਲਈ ਜਾਣ ਲਈ ਕੋਈ ਹੋਰ ਨਹੀਂ। | इस संग्रह में केवल एक {word} है, इसलिए जाने के लिए कोई और नहीं। | draft, needs a native reader |
| No {word} list for this recording. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਲਈ ਕੋਈ {word} ਸੂਚੀ ਨਹੀਂ। | इस रिकॉर्डिंग के लिए कोई {word} सूची नहीं। | draft, needs a native reader |
| The {word} list could not be loaded. | {word} ਸੂਚੀ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। | {word} सूची लोड नहीं हो सकी। | draft, needs a native reader |
| This recording has no known {word}, so Next {cap} is not offered. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਦਾ ਕੋਈ {word} ਪਤਾ ਨਹੀਂ, ਇਸ ਲਈ ਅਗਲਾ {cap} ਨਹੀਂ ਦਿੱਤਾ ਜਾਂਦਾ। | इस रिकॉर्डिंग का कोई {word} ज्ञात नहीं, इसलिए अगला {cap} नहीं दिया जाता। | draft, needs a native reader |
| Previous {cap}: no earlier {word} heard yet. | ਪਿਛਲਾ {cap}: ਅਜੇ ਤੱਕ ਕੋਈ ਪਹਿਲਾਂ ਦਾ {word} ਨਹੀਂ ਸੁਣਿਆ। | पिछला {cap}: अभी तक कोई पहले का {word} नहीं सुना। | draft, needs a native reader |
| No earlier {word} heard yet. | ਅਜੇ ਤੱਕ ਕੋਈ ਪਹਿਲਾਂ ਦਾ {word} ਨਹੀਂ ਸੁਣਿਆ। | अभी तक कोई पहले का {word} नहीं सुना। | draft, needs a native reader |
| No recordings of {name} can be played right now. | {name} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਹੁਣੇ ਨਹੀਂ ਚੱਲ ਸਕਦੀਆਂ। | {name} की रिकॉर्डिंग अभी नहीं चल सकतीं। | draft, needs a native reader |
| The recordings of {name} could not be loaded. Check the connection and try again. | {name} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ ਅਤੇ ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | {name} की रिकॉर्डिंग लोड नहीं हो सकीं। कनेक्शन जाँचें और फिर कोशिश करें। | draft, needs a native reader |
| Search {n} {word} | ਇਨ੍ਹਾਂ {n} ਵਿੱਚ ਖੋਜੋ ({word}) | इन {n} में खोजें ({word}) | draft, needs a native reader |
| Search the {word} list | {word} ਸੂਚੀ ਵਿੱਚ ਖੋਜੋ | {word} सूची में खोजें | draft, needs a native reader |
| No {word} matches “{q}”. | ਕੋਈ {word} “{q}” ਨਾਲ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ। | कोई {word} “{q}” से मेल नहीं खाता। | draft, needs a native reader |
| Playing now: {name} | ਹੁਣ ਚੱਲ ਰਿਹਾ: {name} | अभी चल रहा: {name} | draft, needs a native reader |
| Play {name} | {name} ਚਲਾਓ | {name} चलाएँ | draft, needs a native reader |
| {n} recording | {n} ਰਿਕਾਰਡਿੰਗ | {n} रिकॉर्डिंग | draft, needs a native reader |
| Show all {n} tracks | ਸਾਰੇ {n} ਟਰੈਕ ਦਿਖਾਓ | सभी {n} ट्रैक दिखाएँ | draft, needs a native reader |
| Show all {n} | ਸਾਰੇ {n} ਦਿਖਾਓ | सभी {n} दिखाएँ | draft, needs a native reader |
| Continue listening: {title} | ਸੁਣਨਾ ਜਾਰੀ ਰੱਖੋ: {title} | सुनना जारी रखें: {title} | draft, needs a native reader |
| , from {time} | , {time} ਤੋਂ | , {time} से | draft, needs a native reader |
| . Open {name} | । {name} ਖੋਲ੍ਹੋ | । {name} खोलें | draft, needs a native reader |
| Listen along | ਨਾਲ ਸੁਣੋ | साथ सुनें | draft, needs a native reader |
| Paused at {time} | {time} ਤੇ ਰੁਕਿਆ | {time} पर रुका | draft, needs a native reader |
| Couldn't play. Tap to try again. | ਚੱਲ ਨਹੀਂ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਛੋਹੋ। | चल नहीं सका। दोबारा कोशिश के लिए छुएँ। | draft, needs a native reader |
| Recording: {title}, {artist} | ਰਿਕਾਰਡਿੰਗ: {title}, {artist} | रिकॉर्डिंग: {title}, {artist} | draft, needs a native reader |
| recording {n} | ਰਿਕਾਰਡਿੰਗ {n} | रिकॉर्डिंग {n} | draft, needs a native reader |
| Try playing {name} again | {name} ਫਿਰ ਚਲਾ ਕੇ ਵੇਖੋ | {name} फिर चलाकर देखें | draft, needs a native reader |
| Pause {name} | {name} ਰੋਕੋ | {name} रोकें | draft, needs a native reader |
| Show the whole player | ਪੂਰਾ ਪਲੇਅਰ ਦਿਖਾਓ | पूरा प्लेयर दिखाएँ | draft, needs a native reader |
| Make the player smaller | ਪਲੇਅਰ ਛੋਟਾ ਕਰੋ | प्लेयर छोटा करें | draft, needs a native reader |
| The text moves along with this recording by its length. Sections jump the recording to the part you pick. | ਲਿਖਤ ਇਸ ਰਿਕਾਰਡਿੰਗ ਦੀ ਲੰਬਾਈ ਮੁਤਾਬਕ ਇਸ ਦੇ ਨਾਲ ਚੱਲਦੀ ਹੈ। ਭਾਗਾਂ ਤੇ ਛੋਹਣ ਨਾਲ ਰਿਕਾਰਡਿੰਗ ਤੁਹਾਡੇ ਚੁਣੇ ਹਿੱਸੇ ਤੇ ਪਹੁੰਚ ਜਾਂਦੀ ਹੈ। | पाठ इस रिकॉर्डिंग की लंबाई के अनुसार इसके साथ चलता है। भागों को छूने से रिकॉर्डिंग आपके चुने हिस्से पर पहुँच जाती है। | draft, needs a native reader |
| This recording is a part of the bani or a sung one, so the text does not move with it: scroll yourself, or turn Auto-scroll on. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਬਾਣੀ ਦਾ ਇੱਕ ਹਿੱਸਾ ਹੈ ਜਾਂ ਗਾਈ ਹੋਈ ਹੈ, ਇਸ ਲਈ ਲਿਖਤ ਇਸ ਦੇ ਨਾਲ ਨਹੀਂ ਚੱਲਦੀ: ਆਪ ਸਕ੍ਰੌਲ ਕਰੋ, ਜਾਂ ਆਪਣੇ-ਆਪ ਸਕ੍ਰੌਲ ਚਾਲੂ ਕਰੋ। | यह रिकॉर्डिंग बाणी का एक हिस्सा है या गाई हुई है, इसलिए पाठ इसके साथ नहीं चलता: खुद स्क्रॉल करें, या ऑटो-स्क्रॉल चालू करें। | draft, needs a native reader |
| Gurbani text: {text} | ਗੁਰਬਾਣੀ ਦਾ ਪਾਠ: {text} | गुरबाणी का पाठ: {text} | draft, needs a native reader |
| Sing and record | ਗਾਓ ਅਤੇ ਰਿਕਾਰਡ ਕਰੋ | गाएँ और रिकॉर्ड करें | draft, needs a native reader |
| Use headphones, so the microphone hears only you. Your voice stays on this device until you export it. | ਹੈੱਡਫ਼ੋਨ ਲਗਾਓ, ਤਾਂ ਜੋ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਤੁਹਾਨੂੰ ਸੁਣੇ। ਤੁਹਾਡੀ ਆਵਾਜ਼ ਇਸ ਡਿਵਾਈਸ ਤੇ ਹੀ ਰਹਿੰਦੀ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇਸ ਨੂੰ ਐਕਸਪੋਰਟ ਨਹੀਂ ਕਰਦੇ। | हेडफ़ोन लगाएँ, ताकि माइक्रोफ़ोन केवल आपको सुने। आपकी आवाज़ इसी डिवाइस पर रहती है जब तक आप उसे एक्सपोर्ट नहीं करते। | draft, needs a native reader |
| This recording is listed as instrumental: there is no voice in it to follow, only the lines lit on screen. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਸਾਜ਼ਾਂ ਵਾਲੀ ਵਜੋਂ ਦਰਜ ਹੈ: ਇਸ ਵਿੱਚ ਪਿੱਛੇ ਚੱਲਣ ਲਈ ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ, ਸਿਰਫ਼ ਸਕ੍ਰੀਨ ਤੇ ਜਗਦੀਆਂ ਲਾਈਨਾਂ ਹਨ। | यह रिकॉर्डिंग साज़ वाली के रूप में दर्ज है: इसमें पीछे चलने के लिए कोई आवाज़ नहीं, केवल स्क्रीन पर जगती पंक्तियाँ हैं। | draft, needs a native reader |
| You sing over the ragi's own recording, their voice included: turn the Track down to hear yourself. There is no backing track without the voice, and the app does not separate voices. | ਤੁਸੀਂ ਰਾਗੀ ਦੀ ਆਪਣੀ ਰਿਕਾਰਡਿੰਗ ਉੱਤੇ ਗਾਉਂਦੇ ਹੋ, ਉਨ੍ਹਾਂ ਦੀ ਆਵਾਜ਼ ਸਮੇਤ: ਆਪਣੇ ਆਪ ਨੂੰ ਸੁਣਨ ਲਈ ਟਰੈਕ ਹੌਲੀ ਕਰੋ। ਆਵਾਜ਼ ਤੋਂ ਬਿਨਾਂ ਕੋਈ ਬੈਕਿੰਗ ਟਰੈਕ ਨਹੀਂ ਹੈ, ਅਤੇ ਐਪ ਆਵਾਜ਼ਾਂ ਨੂੰ ਵੱਖ ਨਹੀਂ ਕਰਦੀ। | आप रागी की अपनी रिकॉर्डिंग पर गाते हैं, उनकी आवाज़ समेत: खुद को सुनने के लिए ट्रैक धीमा करें। आवाज़ के बिना कोई बैकिंग ट्रैक नहीं है, और ऐप आवाज़ें अलग नहीं करता। | draft, needs a native reader |
| Track | ਟਰੈਕ | ट्रैक | draft, needs a native reader |
| My voice | ਮੇਰੀ ਆਵਾਜ਼ | मेरी आवाज़ | draft, needs a native reader |
| {what} quieter, now {level} | {what} ਹੌਲੀ, ਹੁਣ {level} | {what} धीमा, अभी {level} | draft, needs a native reader |
| {what} louder, now {level} | {what} ਉੱਚੀ, ਹੁਣ {level} | {what} तेज़, अभी {level} | draft, needs a native reader |
| On iPhone and iPad browsers the Track and My voice levels cannot be changed: both play at full. Use headphones, or the app on the phone. | iPhone ਅਤੇ iPad ਦੇ ਬ੍ਰਾਊਜ਼ਰਾਂ ਵਿੱਚ ਟਰੈਕ ਅਤੇ ਮੇਰੀ ਆਵਾਜ਼ ਦੇ ਪੱਧਰ ਨਹੀਂ ਬਦਲੇ ਜਾ ਸਕਦੇ: ਦੋਵੇਂ ਪੂਰੀ ਆਵਾਜ਼ ਤੇ ਚੱਲਦੇ ਹਨ। ਹੈੱਡਫ਼ੋਨ ਵਰਤੋ, ਜਾਂ ਫ਼ੋਨ ਤੇ ਐਪ। | iPhone और iPad के ब्राउज़र में ट्रैक और मेरी आवाज़ के स्तर नहीं बदले जा सकते: दोनों पूरी आवाज़ पर चलते हैं। हेडफ़ोन इस्तेमाल करें, या फ़ोन पर ऐप। | draft, needs a native reader |
| Stop recording | ਰਿਕਾਰਡਿੰਗ ਰੋਕੋ | रिकॉर्डिंग रोकें | draft, needs a native reader |
| Stop recording your voice | ਆਪਣੀ ਆਵਾਜ਼ ਦੀ ਰਿਕਾਰਡਿੰਗ ਰੋਕੋ | अपनी आवाज़ की रिकॉर्डिंग रोकें | draft, needs a native reader |
| Record again | ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ | फिर रिकॉर्ड करें | draft, needs a native reader |
| Record my voice | ਮੇਰੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ | मेरी आवाज़ रिकॉर्ड करें | draft, needs a native reader |
| Record a new take; the last one is replaced | ਨਵਾਂ ਟੇਕ ਰਿਕਾਰਡ ਕਰੋ; ਪਿਛਲਾ ਬਦਲ ਦਿੱਤਾ ਜਾਵੇਗਾ | नया टेक रिकॉर्ड करें; पिछला बदल दिया जाएगा | draft, needs a native reader |
| Record your voice while the track plays from the line being sung | ਟਰੈਕ ਗਾਈ ਜਾ ਰਹੀ ਲਾਈਨ ਤੋਂ ਚੱਲਦੇ ਸਮੇਂ ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ | ट्रैक के गाई जा रही पंक्ति से चलते समय अपनी आवाज़ रिकॉर्ड करें | draft, needs a native reader |
| Stop hearing the take | ਟੇਕ ਸੁਣਨਾ ਰੋਕੋ | टेक सुनना रोकें | draft, needs a native reader |
| Hear my take | ਮੇਰਾ ਟੇਕ ਸੁਣੋ | मेरा टेक सुनें | draft, needs a native reader |
| Hear your take over the track | ਟਰੈਕ ਦੇ ਨਾਲ ਆਪਣਾ ਟੇਕ ਸੁਣੋ | ट्रैक के साथ अपना टेक सुनें | draft, needs a native reader |
| Export recording | ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਕਰੋ | रिकॉर्डिंग एक्सपोर्ट करें | draft, needs a native reader |
| Export recording: your voice, as a file named {file} | ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਕਰੋ: ਤੁਹਾਡੀ ਆਵਾਜ਼, {file} ਨਾਂ ਦੀ ਫ਼ਾਈਲ ਵਜੋਂ | रिकॉर्डिंग एक्सपोर्ट करें: आपकी आवाज़, {file} नाम की फ़ाइल के रूप में | draft, needs a native reader |
| Export recording: your voice and the harmonium you played, as a file named {file} | ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਕਰੋ: ਤੁਹਾਡੀ ਆਵਾਜ਼ ਅਤੇ ਤੁਹਾਡਾ ਵਜਾਇਆ ਹਾਰਮੋਨੀਅਮ, {file} ਨਾਂ ਦੀ ਫ਼ਾਈਲ ਵਜੋਂ | रिकॉर्डिंग एक्सपोर्ट करें: आपकी आवाज़ और आपका बजाया हारमोनियम, {file} नाम की फ़ाइल के रूप में | draft, needs a native reader |
| Recording from {time}. Sing along with the lit line. | {time} ਤੋਂ ਰਿਕਾਰਡਿੰਗ। ਜਗਦੀ ਲਾਈਨ ਨਾਲ ਗਾਓ। | {time} से रिकॉर्डिंग। जगती पंक्ति के साथ गाएँ। | draft, needs a native reader |
| The microphone is not allowed. Allow it for this app (on a phone: Settings), then try again. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ। ਇਸ ਐਪ ਲਈ ਇਜਾਜ਼ਤ ਦਿਓ (ਫ਼ੋਨ ਤੇ: ਸੈਟਿੰਗਾਂ), ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | माइक्रोफ़ोन की अनुमति नहीं है। इस ऐप के लिए अनुमति दें (फ़ोन पर: सेटिंग), फिर कोशिश करें। | draft, needs a native reader |
| Recording could not start on this device. The karaoke still works without it. | ਇਸ ਡਿਵਾਈਸ ਤੇ ਰਿਕਾਰਡਿੰਗ ਸ਼ੁਰੂ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਰਾਓਕੇ ਇਸ ਤੋਂ ਬਿਨਾਂ ਵੀ ਚੱਲਦਾ ਹੈ। | इस डिवाइस पर रिकॉर्डिंग शुरू नहीं हो सकी। कराओके इसके बिना भी चलता है। | draft, needs a native reader |
| Nothing was recorded. Try again. | ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਨਹੀਂ ਹੋਇਆ। ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | कुछ भी रिकॉर्ड नहीं हुआ। फिर कोशिश करें। | draft, needs a native reader |
| The take could not be played. | ਟੇਕ ਚਲਾਇਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। | टेक चलाया नहीं जा सका। | draft, needs a native reader |
| The recording could not be exported on this device. | ਇਸ ਡਿਵਾਈਸ ਤੇ ਰਿਕਾਰਡਿੰਗ ਐਕਸਪੋਰਟ ਨਹੀਂ ਹੋ ਸਕੀ। | इस डिवाइस पर रिकॉर्डिंग एक्सपोर्ट नहीं हो सकी। | draft, needs a native reader |
| {name} (without the Sangat Saathi tags: this phone's file type is not one the app can tag) | {name} (ਸੰਗਤ ਸਾਥੀ ਟੈਗਾਂ ਤੋਂ ਬਿਨਾਂ: ਇਸ ਫ਼ੋਨ ਦੀ ਫ਼ਾਈਲ ਕਿਸਮ ਉੱਤੇ ਐਪ ਟੈਗ ਨਹੀਂ ਲਗਾ ਸਕਦੀ) | {name} (संगत साथी टैग के बिना: इस फ़ोन की फ़ाइल किस्म पर ऐप टैग नहीं लगा सकता) | draft, needs a native reader |
| Exported: {name} | ਐਕਸਪੋਰਟ ਹੋਈ: {name} | एक्सपोर्ट हुई: {name} | draft, needs a native reader |
| Feedback on your take | ਤੁਹਾਡੇ ਟੇਕ ਬਾਰੇ ਫੀਡਬੈਕ | आपके टेक पर फ़ीडबैक | draft, needs a native reader |
| Take: {from} to {to} | ਟੇਕ: {from} ਤੋਂ {to} | टेक: {from} से {to} | draft, needs a native reader |
| Timing: not scored: the microphone heard the track or the room | ਸਮਾਂ: ਅੰਕ ਨਹੀਂ ਦਿੱਤੇ: ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਟਰੈਕ ਜਾਂ ਕਮਰੇ ਦੀ ਆਵਾਜ਼ ਸੁਣੀ | समय: अंक नहीं दिए गए: माइक्रोफ़ोन ने ट्रैक या कमरे की आवाज़ सुनी | draft, needs a native reader |
| Timing: not scored | ਸਮਾਂ: ਅੰਕ ਨਹੀਂ ਦਿੱਤੇ | समय: अंक नहीं दिए गए | draft, needs a native reader |
| Timing: {score} / 100 ({sung} of {total} lines sung along) | ਸਮਾਂ: {score} / 100 ({total} ਵਿੱਚੋਂ {sung} ਲਾਈਨਾਂ ਨਾਲ ਗਾਈਆਂ) | समय: {score} / 100 ({total} में से {sung} पंक्तियाँ साथ गाईं) | draft, needs a native reader |
| Words: not checked on this device. | ਸ਼ਬਦ: ਇਸ ਡਿਵਾਈਸ ਤੇ ਜਾਂਚੇ ਨਹੀਂ ਗਏ। | शब्द: इस डिवाइस पर जाँचे नहीं गए। | draft, needs a native reader |
| No overall score: the words were not checked on this device, and the score is led by the words. | ਕੋਈ ਕੁੱਲ ਅੰਕ ਨਹੀਂ: ਇਸ ਡਿਵਾਈਸ ਤੇ ਸ਼ਬਦ ਜਾਂਚੇ ਨਹੀਂ ਗਏ, ਅਤੇ ਅੰਕ ਸ਼ਬਦਾਂ ਉੱਤੇ ਨਿਰਭਰ ਹੈ। | कोई कुल अंक नहीं: इस डिवाइस पर शब्द जाँचे नहीं गए, और अंक शब्दों पर निर्भर है। | draft, needs a native reader |
| Words and timing (no pitch heard). | ਸ਼ਬਦ ਅਤੇ ਸਮਾਂ (ਕੋਈ ਸੁਰ ਨਹੀਂ ਸੁਣੀ)। | शब्द और समय (कोई सुर नहीं सुनी)। | draft, needs a native reader |
| Words, timing and pitch. | ਸ਼ਬਦ, ਸਮਾਂ ਅਤੇ ਸੁਰ। | शब्द, समय और सुर। | draft, needs a native reader |
| No sung line was inside this take. Record while a line is being sung. | ਇਸ ਟੇਕ ਵਿੱਚ ਕੋਈ ਗਾਈ ਲਾਈਨ ਨਹੀਂ ਸੀ। ਲਾਈਨ ਗਾਈ ਜਾਣ ਵੇਲੇ ਰਿਕਾਰਡ ਕਰੋ। | इस टेक में कोई गाई गई पंक्ति नहीं थी। पंक्ति गाई जाते समय रिकॉर्ड करें। | draft, needs a native reader |
| The microphone heard sound between the lines as much as during them: most likely the track through the speaker, or a noisy room. Use headphones and record again: until then the timing is not scored, because the ragi's own voice could count as yours. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਲਾਈਨਾਂ ਦੇ ਵਿਚਕਾਰ ਵੀ ਓਨੀ ਹੀ ਆਵਾਜ਼ ਸੁਣੀ ਜਿੰਨੀ ਲਾਈਨਾਂ ਦੌਰਾਨ: ਸ਼ਾਇਦ ਸਪੀਕਰ ਰਾਹੀਂ ਟਰੈਕ, ਜਾਂ ਰੌਲੇ ਵਾਲਾ ਕਮਰਾ। ਹੈੱਡਫ਼ੋਨ ਲਗਾ ਕੇ ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ: ਉਦੋਂ ਤੱਕ ਸਮੇਂ ਦੇ ਅੰਕ ਨਹੀਂ ਦਿੱਤੇ ਜਾਂਦੇ, ਕਿਉਂਕਿ ਰਾਗੀ ਦੀ ਆਪਣੀ ਆਵਾਜ਼ ਤੁਹਾਡੀ ਗਿਣੀ ਜਾ ਸਕਦੀ ਹੈ। | माइक्रोफ़ोन ने पंक्तियों के बीच भी उतनी ही आवाज़ सुनी जितनी पंक्तियों के दौरान: शायद स्पीकर से ट्रैक, या शोर वाला कमरा। हेडफ़ोन लगाकर फिर रिकॉर्ड करें: तब तक समय के अंक नहीं दिए जाते, क्योंकि रागी की अपनी आवाज़ आपकी गिनी जा सकती है। | draft, needs a native reader |
| You sang along with all {n} lines. | ਤੁਸੀਂ ਸਾਰੀਆਂ {n} ਲਾਈਨਾਂ ਨਾਲ ਗਾਇਆ। | आपने सभी {n} पंक्तियों के साथ गाया। | draft, needs a native reader |
| Your voice was not heard during the lines. Sing closer to the microphone, or check it is allowed. | ਲਾਈਨਾਂ ਦੌਰਾਨ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ ਗਈ। ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੇ ਨੇੜੇ ਗਾਓ, ਜਾਂ ਜਾਂਚੋ ਕਿ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਹੈ। | पंक्तियों के दौरान आपकी आवाज़ नहीं सुनी गई। माइक्रोफ़ोन के पास गाएँ, या जाँचें कि उसकी अनुमति है। | draft, needs a native reader |
| You sang along with {a} of {b} lines. | ਤੁਸੀਂ {b} ਵਿੱਚੋਂ {a} ਲਾਈਨਾਂ ਨਾਲ ਗਾਇਆ। | आपने {b} में से {a} पंक्तियों के साथ गाया। | draft, needs a native reader |
| Practise again from {time}: your voice was not heard there. | {time} ਤੋਂ ਫਿਰ ਅਭਿਆਸ ਕਰੋ: ਉੱਥੇ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ ਗਈ। | {time} से फिर अभ्यास करें: वहाँ आपकी आवाज़ नहीं सुनी गई। | draft, needs a native reader |
| Much of your singing was where no line is sung. Follow the lit line to come in on time. | ਤੁਹਾਡਾ ਬਹੁਤਾ ਗਾਇਨ ਉੱਥੇ ਸੀ ਜਿੱਥੇ ਕੋਈ ਲਾਈਨ ਨਹੀਂ ਗਾਈ ਜਾਂਦੀ। ਸਮੇਂ ਸਿਰ ਆਉਣ ਲਈ ਜਗਦੀ ਲਾਈਨ ਦੇ ਪਿੱਛੇ ਚੱਲੋ। | आपका अधिकतर गायन वहाँ था जहाँ कोई पंक्ति नहीं गाई जाती। समय पर आने के लिए जगती पंक्ति का अनुसरण करें। | draft, needs a native reader |
| My voice in step: {x} | ਮੇਰੀ ਆਵਾਜ਼ ਤਾਲ ਵਿੱਚ: {x} | मेरी आवाज़ ताल में: {x} | draft, needs a native reader |
| {n} s earlier | {n} ਸਕਿੰਟ ਪਹਿਲਾਂ | {n} सेकंड पहले | draft, needs a native reader |
| as recorded | ਜਿਵੇਂ ਰਿਕਾਰਡ ਹੋਈ | जैसी रिकॉर्ड हुई | draft, needs a native reader |
| Voice earlier | ਆਵਾਜ਼ ਪਹਿਲਾਂ | आवाज़ पहले | draft, needs a native reader |
| Voice later | ਆਵਾਜ਼ ਬਾਅਦ ਵਿੱਚ | आवाज़ बाद में | draft, needs a native reader |
| Move my voice earlier against the track, now {n} seconds | ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਟਰੈਕ ਦੇ ਮੁਕਾਬਲੇ ਪਹਿਲਾਂ ਕਰੋ, ਹੁਣ {n} ਸਕਿੰਟ | मेरी आवाज़ को ट्रैक के मुकाबले पहले करें, अभी {n} सेकंड | draft, needs a native reader |
| Move my voice later against the track, now {n} seconds | ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਟਰੈਕ ਦੇ ਮੁਕਾਬਲੇ ਬਾਅਦ ਵਿੱਚ ਕਰੋ, ਹੁਣ {n} ਸਕਿੰਟ | मेरी आवाज़ को ट्रैक के मुकाबले बाद में करें, अभी {n} सेकंड | draft, needs a native reader |
| In the exported file: | ਐਕਸਪੋਰਟ ਕੀਤੀ ਫ਼ਾਈਲ ਵਿੱਚ: | एक्सपोर्ट की गई फ़ाइल में: | draft, needs a native reader |
| My voice and harmonium | ਮੇਰੀ ਆਵਾਜ਼ ਅਤੇ ਹਾਰਮੋਨੀਅਮ | मेरी आवाज़ और हारमोनियम | draft, needs a native reader |
| No harmonium was played during this take. | ਇਸ ਟੇਕ ਦੌਰਾਨ ਹਾਰਮੋਨੀਅਮ ਨਹੀਂ ਵਜਾਇਆ ਗਿਆ। | इस टेक के दौरान हारमोनियम नहीं बजाया गया। | draft, needs a native reader |
| On a phone the harmonium cannot be mixed in (no audio encoder in the app here). | ਫ਼ੋਨ ਤੇ ਹਾਰਮੋਨੀਅਮ ਮਿਲਾਇਆ ਨਹੀਂ ਜਾ ਸਕਦਾ (ਇੱਥੇ ਐਪ ਵਿੱਚ ਕੋਈ ਆਡੀਓ ਏਨਕੋਡਰ ਨਹੀਂ)। | फ़ोन पर हारमोनियम मिलाया नहीं जा सकता (यहाँ ऐप में कोई ऑडियो एनकोडर नहीं)। | draft, needs a native reader |
| The microphone heard the track, so this take may hold the ragi's recording: record again with headphones before you share it. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨੇ ਟਰੈਕ ਸੁਣਿਆ, ਇਸ ਲਈ ਇਸ ਟੇਕ ਵਿੱਚ ਰਾਗੀ ਦੀ ਰਿਕਾਰਡਿੰਗ ਹੋ ਸਕਦੀ ਹੈ: ਸਾਂਝਾ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਹੈੱਡਫ਼ੋਨ ਨਾਲ ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ। | माइक्रोफ़ोन ने ट्रैक सुना, इसलिए इस टेक में रागी की रिकॉर्डिंग हो सकती है: साझा करने से पहले हेडफ़ोन के साथ फिर रिकॉर्ड करें। | draft, needs a native reader |
| The kirtan recording is never mixed in: it is the artist's. The file carries the name Sangat Saathi in its details{extra}. | ਕੀਰਤਨ ਦੀ ਰਿਕਾਰਡਿੰਗ ਕਦੇ ਨਹੀਂ ਮਿਲਾਈ ਜਾਂਦੀ: ਉਹ ਕਲਾਕਾਰ ਦੀ ਹੈ। ਫ਼ਾਈਲ ਦੇ ਵੇਰਵੇ ਵਿੱਚ ਸੰਗਤ ਸਾਥੀ ਦਾ ਨਾਂ ਹੁੰਦਾ ਹੈ{extra}। | कीर्तन की रिकॉर्डिंग कभी नहीं मिलाई जाती: वह कलाकार की है। फ़ाइल के विवरण में संगत साथी का नाम होता है{extra}। | draft, needs a native reader |
| (a {format} file: no cover picture in this format) | ({format} ਫ਼ਾਈਲ: ਇਸ ਫ਼ਾਰਮੈਟ ਵਿੱਚ ਕਵਰ ਤਸਵੀਰ ਨਹੀਂ) | ({format} फ़ाइल: इस फ़ॉर्मैट में कवर तस्वीर नहीं) | draft, needs a native reader |
| , with the app picture as cover | , ਐਪ ਦੀ ਤਸਵੀਰ ਕਵਰ ਵਜੋਂ | , ऐप की तस्वीर कवर के रूप में | draft, needs a native reader |
| Tune guide | ਸੁਰ ਗਾਈਡ | सुर गाइड | draft, needs a native reader |
| Tune guide: not measured for this recording yet. The lines, turns, speed and recording all work. | ਸੁਰ ਗਾਈਡ: ਇਸ ਰਿਕਾਰਡਿੰਗ ਲਈ ਅਜੇ ਮਾਪੀ ਨਹੀਂ ਗਈ। ਲਾਈਨਾਂ, ਵਾਰੀਆਂ, ਰਫ਼ਤਾਰ ਅਤੇ ਰਿਕਾਰਡਿੰਗ ਸਭ ਕੰਮ ਕਰਦੇ ਹਨ। | सुर गाइड: इस रिकॉर्डिंग के लिए अभी मापी नहीं गई। पंक्तियाँ, बारियाँ, गति और रिकॉर्डिंग सब काम करते हैं। | draft, needs a native reader |
| The ragi's tune for this line | ਇਸ ਲਾਈਨ ਲਈ ਰਾਗੀ ਦੀ ਸੁਰ | इस पंक्ति के लिए रागी की सुर | draft, needs a native reader |
| you are on the tune | ਤੁਸੀਂ ਸੁਰ ਤੇ ਹੋ | आप सुर पर हैं | draft, needs a native reader |
| you are below the tune | ਤੁਸੀਂ ਸੁਰ ਤੋਂ ਹੇਠਾਂ ਹੋ | आप सुर से नीचे हैं | draft, needs a native reader |
| you are above the tune | ਤੁਸੀਂ ਸੁਰ ਤੋਂ ਉੱਪਰ ਹੋ | आप सुर से ऊपर हैं | draft, needs a native reader |
| No tune for this line | ਇਸ ਲਾਈਨ ਲਈ ਕੋਈ ਸੁਰ ਨਹੀਂ | इस पंक्ति के लिए कोई सुर नहीं | draft, needs a native reader |
| The tune shows when a line is sung. | ਲਾਈਨ ਗਾਈ ਜਾਣ ਤੇ ਸੁਰ ਦਿਸਦੀ ਹੈ। | पंक्ति गाई जाने पर सुर दिखती है। | draft, needs a native reader |
| No tune measured for this line. | ਇਸ ਲਾਈਨ ਲਈ ਕੋਈ ਸੁਰ ਮਾਪੀ ਨਹੀਂ ਗਈ। | इस पंक्ति के लिए कोई सुर मापी नहीं गई। | draft, needs a native reader |
| Listening… the recording is paused; play it to sing along. | ਸੁਣ ਰਿਹਾ ਹੈ… ਰਿਕਾਰਡਿੰਗ ਰੁਕੀ ਹੈ; ਨਾਲ ਗਾਉਣ ਲਈ ਇਸ ਨੂੰ ਚਲਾਓ। | सुन रहा है… रिकॉर्डिंग रुकी है; साथ गाने के लिए इसे चलाएँ। | draft, needs a native reader |
| Listening… sing with the ragi. | ਸੁਣ ਰਿਹਾ ਹੈ… ਰਾਗੀ ਨਾਲ ਗਾਓ। | सुन रहा है… रागी के साथ गाएँ। | draft, needs a native reader |
| Listening… waiting for the next line. | ਸੁਣ ਰਿਹਾ ਹੈ… ਅਗਲੀ ਲਾਈਨ ਦੀ ਉਡੀਕ। | सुन रहा है… अगली पंक्ति की प्रतीक्षा। | draft, needs a native reader |
| On the tune. | ਸੁਰ ਤੇ। | सुर पर। | draft, needs a native reader |
| A little low. | ਥੋੜ੍ਹਾ ਨੀਵਾਂ। | थोड़ा नीचा। | draft, needs a native reader |
| A little high. | ਥੋੜ੍ਹਾ ਉੱਚਾ। | थोड़ा ऊँचा। | draft, needs a native reader |
| Stop listening | ਸੁਣਨਾ ਬੰਦ ਕਰੋ | सुनना बंद करें | draft, needs a native reader |
| Stop listening and show how close to the tune you were | ਸੁਣਨਾ ਬੰਦ ਕਰੋ ਅਤੇ ਦਿਖਾਓ ਕਿ ਤੁਸੀਂ ਸੁਰ ਦੇ ਕਿੰਨੇ ਨੇੜੇ ਸੀ | सुनना बंद करें और दिखाएँ कि आप सुर के कितने करीब थे | draft, needs a native reader |
| Listen to me | ਮੈਨੂੰ ਸੁਣੋ | मुझे सुनें | draft, needs a native reader |
| Listen to my singing and show my note against the ragi's tune | ਮੇਰਾ ਗਾਇਨ ਸੁਣੋ ਅਤੇ ਮੇਰੀ ਸੁਰ ਰਾਗੀ ਦੀ ਸੁਰ ਨਾਲ ਦਿਖਾਓ | मेरा गायन सुनें और मेरी सुर रागी की सुर के साथ दिखाएँ | draft, needs a native reader |
| Listen to me is off while a take is recorded or played back. | ਟੇਕ ਰਿਕਾਰਡ ਹੋਣ ਜਾਂ ਚੱਲਣ ਦੌਰਾਨ ਮੈਨੂੰ ਸੁਣੋ ਬੰਦ ਰਹਿੰਦਾ ਹੈ। | टेक रिकॉर्ड होने या चलने के दौरान मुझे सुनें बंद रहता है। | draft, needs a native reader |
| The microphone is not on. Press Listen to me to try again, or allow the microphone in the phone's settings. The guide line still shows. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਚਾਲੂ ਨਹੀਂ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਮੈਨੂੰ ਸੁਣੋ ਦਬਾਓ, ਜਾਂ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ। ਗਾਈਡ ਲਾਈਨ ਫਿਰ ਵੀ ਦਿਸਦੀ ਹੈ। | माइक्रोफ़ोन चालू नहीं है। दोबारा कोशिश के लिए मुझे सुनें दबाएँ, या फ़ोन की सेटिंग में माइक्रोफ़ोन की अनुमति दें। गाइड लाइन फिर भी दिखती है। | draft, needs a native reader |
| The microphone could not be used here. The guide line still shows. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਇੱਥੇ ਵਰਤਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਗਾਈਡ ਲਾਈਨ ਫਿਰ ਵੀ ਦਿਸਦੀ ਹੈ। | माइक्रोफ़ोन यहाँ इस्तेमाल नहीं हो सका। गाइड लाइन फिर भी दिखती है। | draft, needs a native reader |
| Play that line | ਉਹ ਲਾਈਨ ਚਲਾਓ | वह पंक्ति चलाएँ | draft, needs a native reader |
| Play the line to practise again from its start | ਅਭਿਆਸ ਲਈ ਲਾਈਨ ਨੂੰ ਇਸ ਦੇ ਸ਼ੁਰੂ ਤੋਂ ਫਿਰ ਚਲਾਓ | अभ्यास के लिए पंक्ति को उसके शुरू से फिर चलाएँ | draft, needs a native reader |
| The tune is measured by a computer from the ragi's own singing; it can be off where the instruments are loud. Your note counts in any octave. Use headphones so the microphone hears only you. Nothing is recorded. | ਸੁਰ ਕੰਪਿਊਟਰ ਨੇ ਰਾਗੀ ਦੇ ਆਪਣੇ ਗਾਇਨ ਤੋਂ ਮਾਪੀ ਹੈ; ਜਿੱਥੇ ਸਾਜ਼ ਉੱਚੇ ਹੋਣ ਉੱਥੇ ਇਹ ਗ਼ਲਤ ਹੋ ਸਕਦੀ ਹੈ। ਤੁਹਾਡੀ ਸੁਰ ਕਿਸੇ ਵੀ ਸਪਤਕ ਵਿੱਚ ਗਿਣੀ ਜਾਂਦੀ ਹੈ। ਹੈੱਡਫ਼ੋਨ ਲਗਾਓ ਤਾਂ ਜੋ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਤੁਹਾਨੂੰ ਸੁਣੇ। ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਨਹੀਂ ਹੁੰਦਾ। | सुर कंप्यूटर ने रागी के अपने गायन से मापी है; जहाँ साज़ तेज़ हों वहाँ यह गलत हो सकती है। आपकी सुर किसी भी सप्तक में गिनी जाती है। हेडफ़ोन लगाएँ ताकि माइक्रोफ़ोन केवल आपको सुने। कुछ भी रिकॉर्ड नहीं होता। | draft, needs a native reader |
| The ragi's resting note sounds like {sa} (a guess; set Sa by ear). | ਰਾਗੀ ਦਾ ਟਿਕਾਅ ਵਾਲਾ ਸੁਰ {sa} ਵਰਗਾ ਲੱਗਦਾ ਹੈ (ਅੰਦਾਜ਼ਾ; ਸਾ ਕੰਨ ਨਾਲ ਲਗਾਓ)। | रागी का ठहराव वाला सुर {sa} जैसा लगता है (अंदाज़ा; सा कान से लगाएँ)। | draft, needs a native reader |
| No note was heard while a line with a tune was sung. Sing closer to the microphone, with headphones on. | ਸੁਰ ਵਾਲੀ ਲਾਈਨ ਗਾਈ ਜਾਣ ਦੌਰਾਨ ਕੋਈ ਸੁਰ ਨਹੀਂ ਸੁਣੀ ਗਈ। ਹੈੱਡਫ਼ੋਨ ਲਗਾ ਕੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੇ ਨੇੜੇ ਗਾਓ। | सुर वाली पंक्ति गाए जाने के दौरान कोई सुर नहीं सुनी गई। हेडफ़ोन लगाकर माइक्रोफ़ोन के पास गाएँ। | draft, needs a native reader |
| Too little singing was heard to say how close to the tune it was. | ਇਹ ਕਹਿਣ ਲਈ ਬਹੁਤ ਘੱਟ ਗਾਇਨ ਸੁਣਿਆ ਗਿਆ ਕਿ ਇਹ ਸੁਰ ਦੇ ਕਿੰਨੇ ਨੇੜੇ ਸੀ। | यह कहने के लिए बहुत कम गायन सुना गया कि वह सुर के कितने करीब था। | draft, needs a native reader |
| On the tune: {n}% of the time your voice was heard. | ਸੁਰ ਤੇ: ਜਦੋਂ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਸੁਣੀ ਗਈ ਉਸ ਦੇ {n}% ਸਮੇਂ। | सुर पर: जब आपकी आवाज़ सुनी गई उसके {n}% समय। | draft, needs a native reader |
| Practise the line at {time} again: {n}% on the tune. | {time} ਵਾਲੀ ਲਾਈਨ ਦਾ ਫਿਰ ਅਭਿਆਸ ਕਰੋ: ਸੁਰ ਤੇ {n}%। | {time} वाली पंक्ति का फिर अभ्यास करें: सुर पर {n}%। | draft, needs a native reader |
| Sing after the ragi | ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਗਾਓ | रागी के पीछे गाएँ | draft, needs a native reader |
| Line {n} of {total}: listen to the ragi. | ਲਾਈਨ {n} / {total}: ਰਾਗੀ ਨੂੰ ਸੁਣੋ। | पंक्ति {n} / {total}: रागी को सुनें। | draft, needs a native reader |
| Line {n} of {total}: your turn, {s} s. | ਲਾਈਨ {n} / {total}: ਤੁਹਾਡੀ ਵਾਰੀ, {s} ਸਕਿੰਟ। | पंक्ति {n} / {total}: आपकी बारी, {s} सेकंड। | draft, needs a native reader |
| The recording stopped playing. Press Stop, then play the recording again to start the turns once more. | ਰਿਕਾਰਡਿੰਗ ਚੱਲਣੋਂ ਰੁਕ ਗਈ। ਰੋਕੋ ਦਬਾਓ, ਫਿਰ ਵਾਰੀਆਂ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਰਿਕਾਰਡਿੰਗ ਫਿਰ ਚਲਾਓ। | रिकॉर्डिंग चलना बंद हो गई। रोकें दबाएँ, फिर बारियाँ दोबारा शुरू करने के लिए रिकॉर्डिंग फिर चलाएँ। | draft, needs a native reader |
| Again | ਫਿਰ | फिर | draft, needs a native reader |
| Hear the ragi sing this line again | ਰਾਗੀ ਨੂੰ ਇਹ ਲਾਈਨ ਫਿਰ ਗਾਉਂਦੇ ਸੁਣੋ | रागी को यह पंक्ति फिर गाते सुनें | draft, needs a native reader |
| Next | ਅਗਲੀ | अगली | draft, needs a native reader |
| Go on to the next sung line | ਅਗਲੀ ਗਾਈ ਜਾਣ ਵਾਲੀ ਲਾਈਨ ਤੇ ਜਾਓ | अगली गाई जाने वाली पंक्ति पर जाएँ | draft, needs a native reader |
| Stop singing after the ragi | ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਗਾਉਣਾ ਰੋਕੋ | रागी के पीछे गाना रोकें | draft, needs a native reader |
| The ragi sings a line, the recording waits while you sing it back, then the next line plays. | ਰਾਗੀ ਇੱਕ ਲਾਈਨ ਗਾਉਂਦਾ ਹੈ, ਤੁਹਾਡੇ ਉਹ ਲਾਈਨ ਦੁਹਰਾਉਣ ਤੱਕ ਰਿਕਾਰਡਿੰਗ ਉਡੀਕਦੀ ਹੈ, ਫਿਰ ਅਗਲੀ ਲਾਈਨ ਚੱਲਦੀ ਹੈ। | रागी एक पंक्ति गाते हैं, आपके उसे दोहराने तक रिकॉर्डिंग रुकी रहती है, फिर अगली पंक्ति चलती है। | draft, needs a native reader |
| Start turns | ਵਾਰੀਆਂ ਸ਼ੁਰੂ ਕਰੋ | बारियाँ शुरू करें | draft, needs a native reader |
| Start singing each line after the ragi | ਰਾਗੀ ਦੇ ਪਿੱਛੇ ਹਰ ਲਾਈਨ ਗਾਉਣਾ ਸ਼ੁਰੂ ਕਰੋ | रागी के पीछे हर पंक्ति गाना शुरू करें | draft, needs a native reader |
| Turns are off while a take is recorded or played back. | ਟੇਕ ਰਿਕਾਰਡ ਹੋਣ ਜਾਂ ਚੱਲਣ ਦੌਰਾਨ ਵਾਰੀਆਂ ਬੰਦ ਰਹਿੰਦੀਆਂ ਹਨ। | टेक रिकॉर्ड होने या चलने के दौरान बारियाँ बंद रहती हैं। | draft, needs a native reader |
| Recordings with karaoke lines | ਕਰਾਓਕੇ ਲਾਈਨਾਂ ਵਾਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ | कराओके पंक्तियों वाली रिकॉर्डिंग | draft, needs a native reader |
| The list of karaoke recordings could not be loaded. Check the connection, then tap {button}. | ਕਰਾਓਕੇ ਰਿਕਾਰਡਿੰਗਾਂ ਦੀ ਸੂਚੀ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕੁਨੈਕਸ਼ਨ ਜਾਂਚੋ, ਫਿਰ {button} ਤੇ ਛੋਹੋ। | कराओके रिकॉर्डिंग की सूची लोड नहीं हो सकी। कनेक्शन जाँचें, फिर {button} को छुएँ। | draft, needs a native reader |
| No recording has karaoke lines yet. | ਅਜੇ ਕਿਸੇ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਕਰਾਓਕੇ ਲਾਈਨਾਂ ਨਹੀਂ ਹਨ। | अभी किसी रिकॉर्डिंग में कराओके पंक्तियाँ नहीं हैं। | draft, needs a native reader |
| Gurbani kirtan, katha, live Gurdwara channels and Punjabi radio. Tap a station to listen: every station here plays inside this app. | ਗੁਰਬਾਣੀ ਕੀਰਤਨ, ਕਥਾ, ਲਾਈਵ ਗੁਰਦੁਆਰਾ ਚੈਨਲ ਅਤੇ ਪੰਜਾਬੀ ਰੇਡੀਓ। ਸੁਣਨ ਲਈ ਕਿਸੇ ਸਟੇਸ਼ਨ ਤੇ ਛੋਹੋ: ਇੱਥੇ ਹਰ ਸਟੇਸ਼ਨ ਇਸ ਐਪ ਦੇ ਅੰਦਰ ਹੀ ਚੱਲਦਾ ਹੈ। | गुरबाणी कीर्तन, कथा, लाइव गुरुद्वारा चैनल और पंजाबी रेडियो। सुनने के लिए किसी स्टेशन को छुएँ: यहाँ हर स्टेशन इसी ऐप के अंदर चलता है। | draft, needs a native reader |
| Radio is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਸੰਸਕਰਣ ਵਿੱਚ ਰੇਡੀਓ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस संस्करण में रेडियो चालू नहीं है। | draft, needs a native reader |
| SGPC Gurbani radio | SGPC ਗੁਰਬਾਣੀ ਰੇਡੀਓ | SGPC गुरबाणी रेडियो | draft, needs a native reader |
| SikhNet channels | SikhNet ਚੈਨਲ | SikhNet चैनल | draft, needs a native reader |
| Live Gurdwara channels | ਲਾਈਵ ਗੁਰਦੁਆਰਾ ਚੈਨਲ | लाइव गुरुद्वारा चैनल | draft, needs a native reader |
| More stations | ਹੋਰ ਸਟੇਸ਼ਨ | और स्टेशन | draft, needs a native reader |
| Amritvela | ਅੰਮ੍ਰਿਤ ਵੇਲਾ | अमृत वेला | draft, needs a native reader |
| Amritvela live kirtan | ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਲਾਈਵ ਕੀਰਤਨ | अमृत वेला लाइव कीर्तन | draft, needs a native reader |
| Opens SikhNet radio | SikhNet ਰੇਡੀਓ ਖੁੱਲ੍ਹਦਾ ਹੈ | SikhNet रेडियो खुलता है | draft, needs a native reader |
| Opens the SGPC website | SGPC ਦੀ ਵੈੱਬਸਾਈਟ ਖੁੱਲ੍ਹਦੀ ਹੈ | SGPC की वेबसाइट खुलती है | draft, needs a native reader |
| Opens SGPC on YouTube | YouTube ਉੱਤੇ SGPC ਖੁੱਲ੍ਹਦਾ ਹੈ | YouTube पर SGPC खुलता है | draft, needs a native reader |
| Opens the station’s website | ਸਟੇਸ਼ਨ ਦੀ ਵੈੱਬਸਾਈਟ ਖੁੱਲ੍ਹਦੀ ਹੈ | स्टेशन की वेबसाइट खुलती है | draft, needs a native reader |
| Couldn't play · tap to retry | ਚੱਲ ਨਹੀਂ ਸਕਿਆ · ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਲਈ ਛੋਹੋ | चल नहीं सका · दोबारा कोशिश के लिए छुएँ | draft, needs a native reader |
| Pauses the station | ਸਟੇਸ਼ਨ ਨੂੰ ਰੋਕਦਾ ਹੈ | स्टेशन को रोकता है | draft, needs a native reader |
| Plays the station in this app | ਸਟੇਸ਼ਨ ਇਸ ਐਪ ਵਿੱਚ ਚਲਾਉਂਦਾ ਹੈ | स्टेशन इसी ऐप में चलाता है | draft, needs a native reader |
| Saved stations | ਸੰਭਾਲੇ ਸਟੇਸ਼ਨ | सहेजे हुए स्टेशन | draft, needs a native reader |
| Recently played | ਹਾਲ ਹੀ ਵਿੱਚ ਚਲਾਏ | हाल में चलाए गए | draft, needs a native reader |
| Kind | ਕਿਸਮ | प्रकार | draft, needs a native reader |
| No stations of this kind yet. | ਇਸ ਕਿਸਮ ਦਾ ਅਜੇ ਕੋਈ ਸਟੇਸ਼ਨ ਨਹੀਂ। | इस प्रकार का अभी कोई स्टेशन नहीं। | draft, needs a native reader |
| Remove from Saved | ਸੰਭਾਲੇ ਵਿੱਚੋਂ ਹਟਾਓ | सहेजे हुए में से हटाएँ | draft, needs a native reader |
| India | ਭਾਰਤ | भारत | draft, needs a native reader |
| Canada | ਕੈਨੇਡਾ | कनाडा | draft, needs a native reader |
| UK | ਯੂ.ਕੇ. | यू.के. | draft, needs a native reader |
| USA | ਅਮਰੀਕਾ | अमेरिका | draft, needs a native reader |
| Australia | ਆਸਟ੍ਰੇਲੀਆ | ऑस्ट्रेलिया | draft, needs a native reader |
| Worldwide | ਸੰਸਾਰ ਭਰ ਵਿੱਚ | दुनिया भर में | draft, needs a native reader |
| Radio is provided by {list}. We are not affiliated with them. | {list} ਵੱਲੋਂ ਰੇਡੀਓ ਮੁਹੱਈਆ ਕੀਤਾ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਉਨ੍ਹਾਂ ਨਾਲ ਜੁੜੇ ਹੋਏ ਨਹੀਂ ਹਾਂ। | {list} की ओर से रेडियो उपलब्ध कराया जाता है। हम उनसे संबद्ध नहीं हैं। | draft, needs a native reader |
| Radio is provided by SikhNet and Amritvela Trust. We are not affiliated with them. | ਰੇਡੀਓ SikhNet ਅਤੇ ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਵੱਲੋਂ ਮੁਹੱਈਆ ਕੀਤਾ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਉਨ੍ਹਾਂ ਨਾਲ ਜੁੜੇ ਹੋਏ ਨਹੀਂ ਹਾਂ। | रेडियो SikhNet और अमृत वेला ट्रस्ट की ओर से उपलब्ध कराया जाता है। हम उनसे संबद्ध नहीं हैं। | draft, needs a native reader |
| the SGPC (Shiromani Gurdwara Parbandhak Committee) | SGPC (ਸ਼੍ਰੋਮਣੀ ਗੁਰਦੁਆਰਾ ਪ੍ਰਬੰਧਕ ਕਮੇਟੀ) | SGPC (शिरोमणि गुरुद्वारा प्रबंधक कमेटी) | draft, needs a native reader |
| the stations named on each row | ਹਰ ਸਤਰ ਵਿੱਚ ਨਾਮ ਦਿੱਤੇ ਸਟੇਸ਼ਨ | हर पंक्ति में नामित स्टेशन | draft, needs a native reader |
| {a} and {b} | {a} ਅਤੇ {b} | {a} और {b} | draft, needs a native reader |
| {n} sound qualities | {n} ਆਵਾਜ਼ ਗੁਣਵੱਤਾਵਾਂ | {n} आवाज़ गुणवत्ताएँ | draft, needs a native reader |
| Theme (of a kirtan: its subject) | ਵਿਸ਼ਾ | विषय | draft, needs a native reader |
| Harmonium (of a kirtan: its subject) | ਹਾਰਮੋਨੀਅਮ | हारमोनियम | draft, needs a native reader |

## A. Tables with a Punjabi or Hindi line missing or still English (110)

Each row is one `{ en, pa, hi }` entry. "Missing" means the app falls back to another language for it.

### Family tree (75)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/familytree/logic.ts:459 | Hindi missing | F | ਪਿਤਾ ਜੀ | (none) |
| src/familytree/logic.ts:459 | Hindi missing | M | ਮਾਤਾ ਜੀ | (none) |
| src/familytree/logic.ts:460 | Hindi missing | S | ਪੁੱਤਰ | (none) |
| src/familytree/logic.ts:460 | Hindi missing | D | ਧੀ | (none) |
| src/familytree/logic.ts:461 | Hindi missing | H | ਪਤੀ | (none) |
| src/familytree/logic.ts:461 | Hindi missing | W | ਪਤਨੀ | (none) |
| src/familytree/logic.ts:462 | Hindi missing | B | ਭਰਾ | (none) |
| src/familytree/logic.ts:462 | Hindi missing | Z | ਭੈਣ | (none) |
| src/familytree/logic.ts:463 | Hindi missing | F.F | ਦਾਦਾ ਜੀ | (none) |
| src/familytree/logic.ts:463 | Hindi missing | F.M | ਦਾਦੀ ਜੀ | (none) |
| src/familytree/logic.ts:464 | Hindi missing | M.F | ਨਾਨਾ ਜੀ | (none) |
| src/familytree/logic.ts:464 | Hindi missing | M.M | ਨਾਨੀ ਜੀ | (none) |
| src/familytree/logic.ts:465 | Hindi missing | F.F.F | ਪੜਦਾਦਾ ਜੀ | (none) |
| src/familytree/logic.ts:465 | Hindi missing | F.F.M | ਪੜਦਾਦੀ ਜੀ | (none) |
| src/familytree/logic.ts:466 | Hindi missing | M.F.F | ਪੜਨਾਨਾ ਜੀ | (none) |
| src/familytree/logic.ts:466 | Hindi missing | M.F.M | ਪੜਨਾਨੀ ਜੀ | (none) |
| src/familytree/logic.ts:467 | Hindi missing | S.S | ਪੋਤਾ | (none) |
| src/familytree/logic.ts:467 | Hindi missing | S.D | ਪੋਤੀ | (none) |
| src/familytree/logic.ts:468 | Hindi missing | D.S | ਦੋਹਤਾ | (none) |
| src/familytree/logic.ts:468 | Hindi missing | D.D | ਦੋਹਤੀ | (none) |
| src/familytree/logic.ts:469 | Hindi missing | S.S.S | ਪੜਪੋਤਾ | (none) |
| src/familytree/logic.ts:469 | Hindi missing | S.S.D | ਪੜਪੋਤੀ | (none) |
| src/familytree/logic.ts:470 | Hindi missing | F.B> | ਤਾਇਆ ਜੀ | (none) |
| src/familytree/logic.ts:470 | Hindi missing | F.B< | ਚਾਚਾ ਜੀ | (none) |
| src/familytree/logic.ts:471 | Hindi missing | F.B>.W | ਤਾਈ ਜੀ | (none) |
| src/familytree/logic.ts:471 | Hindi missing | F.B<.W | ਚਾਚੀ ਜੀ | (none) |
| src/familytree/logic.ts:472 | Hindi missing | F.Z | ਭੂਆ ਜੀ | (none) |
| src/familytree/logic.ts:472 | Hindi missing | F.Z.H | ਫੁੱਫੜ ਜੀ | (none) |
| src/familytree/logic.ts:473 | Hindi missing | M.B | ਮਾਮਾ ਜੀ | (none) |
| src/familytree/logic.ts:473 | Hindi missing | M.B.W | ਮਾਮੀ ਜੀ | (none) |
| src/familytree/logic.ts:474 | Hindi missing | M.Z | ਮਾਸੀ ਜੀ | (none) |
| src/familytree/logic.ts:474 | Hindi missing | M.Z.H | ਮਾਸੜ ਜੀ | (none) |
| src/familytree/logic.ts:475 | Hindi missing | F.B>.S | ਚਚੇਰਾ ਭਰਾ | (none) |
| src/familytree/logic.ts:475 | Hindi missing | F.B<.S | ਚਚੇਰਾ ਭਰਾ | (none) |
| src/familytree/logic.ts:476 | Hindi missing | F.B>.D | ਚਚੇਰੀ ਭੈਣ | (none) |
| src/familytree/logic.ts:476 | Hindi missing | F.B<.D | ਚਚੇਰੀ ਭੈਣ | (none) |
| src/familytree/logic.ts:477 | Hindi missing | F.Z.S | ਫੁਫੇਰਾ ਭਰਾ | (none) |
| src/familytree/logic.ts:477 | Hindi missing | F.Z.D | ਫੁਫੇਰੀ ਭੈਣ | (none) |
| src/familytree/logic.ts:478 | Hindi missing | M.B.S | ਮਮੇਰਾ ਭਰਾ | (none) |
| src/familytree/logic.ts:478 | Hindi missing | M.B.D | ਮਮੇਰੀ ਭੈਣ | (none) |
| src/familytree/logic.ts:479 | Hindi missing | M.Z.S | ਮਸੇਰਾ ਭਰਾ | (none) |
| src/familytree/logic.ts:479 | Hindi missing | M.Z.D | ਮਸੇਰੀ ਭੈਣ | (none) |
| src/familytree/logic.ts:480 | Hindi missing | B.S | ਭਤੀਜਾ | (none) |
| src/familytree/logic.ts:480 | Hindi missing | B.D | ਭਤੀਜੀ | (none) |
| src/familytree/logic.ts:481 | Hindi missing | Z.S | ਭਾਣਜਾ | (none) |
| src/familytree/logic.ts:481 | Hindi missing | Z.D | ਭਾਣਜੀ | (none) |
| src/familytree/logic.ts:483 | Hindi missing | H.F | ਸਹੁਰਾ ਜੀ | (none) |
| src/familytree/logic.ts:483 | Hindi missing | W.F | ਸਹੁਰਾ ਜੀ | (none) |
| src/familytree/logic.ts:484 | Hindi missing | H.M | ਸੱਸ ਜੀ | (none) |
| src/familytree/logic.ts:484 | Hindi missing | W.M | ਸੱਸ ਜੀ | (none) |
| src/familytree/logic.ts:485 | Hindi missing | S.W | ਨੂੰਹ | (none) |
| src/familytree/logic.ts:485 | Hindi missing | D.H | ਜਵਾਈ | (none) |
| src/familytree/logic.ts:486 | Hindi missing | W.B | ਸਾਲਾ | (none) |
| src/familytree/logic.ts:486 | Hindi missing | W.Z | ਸਾਲੀ | (none) |
| src/familytree/logic.ts:487 | Hindi missing | H.B> | ਜੇਠ | (none) |
| src/familytree/logic.ts:487 | Hindi missing | H.B< | ਦਿਓਰ | (none) |
| src/familytree/logic.ts:487 | Hindi missing | H.Z | ਨਣਾਨ | (none) |
| src/familytree/logic.ts:488 | Hindi missing | B.W | ਭਰਜਾਈ | (none) |
| src/familytree/logic.ts:488 | Hindi missing | Z.H | ਜੀਜਾ ਜੀ | (none) |
| src/familytree/logic.ts:489 | Hindi missing | W.Z.H | ਸਾਂਢੂ | (none) |
| src/familytree/logic.ts:489 | Hindi missing | W.B.W | ਸਾਲੇਹਾਰ | (none) |
| src/familytree/logic.ts:490 | Hindi missing | H.B>.W | ਜਠਾਣੀ | (none) |
| src/familytree/logic.ts:490 | Hindi missing | H.B<.W | ਦਰਾਣੀ | (none) |
| src/familytree/logic.ts:490 | Hindi missing | H.Z.H | ਨਣਦੋਈਆ | (none) |
| src/familytree/logic.ts:491 | Hindi missing | S.W.F | ਕੁੜਮ | (none) |
| src/familytree/logic.ts:491 | Hindi missing | S.W.M | ਕੁੜਮਣੀ | (none) |
| src/familytree/logic.ts:492 | Hindi missing | D.H.F | ਕੁੜਮ | (none) |
| src/familytree/logic.ts:492 | Hindi missing | D.H.M | ਕੁੜਮਣੀ | (none) |
| src/familytree/logic.ts:493 | Hindi missing | S.S.W | ਪੋਤ ਨੂੰਹ | (none) |
| src/familytree/logic.ts:495 | Hindi missing | F.W | ਮਤਰੇਈ ਮਾਂ | (none) |
| src/familytree/logic.ts:495 | Hindi missing | M.H | ਮਤਰੇਆ ਪਿਤਾ | (none) |
| src/familytree/logic.ts:496 | Hindi missing | H.S | ਮਤਰੇਆ ਪੁੱਤਰ | (none) |
| src/familytree/logic.ts:496 | Hindi missing | W.S | ਮਤਰੇਆ ਪੁੱਤਰ | (none) |
| src/familytree/logic.ts:497 | Hindi missing | H.D | ਮਤਰੇਈ ਧੀ | (none) |
| src/familytree/logic.ts:497 | Hindi missing | W.D | ਮਤਰੇਈ ਧੀ | (none) |

### Learn Harmonium (another worker's part: listed only) (20)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/harmonium/coach.ts:222 | Hindi missing |  | ਸ਼ਾਬਾਸ਼ | (none) |
| src/harmonium/course.ts:15 | Hindi missing |  | ਹਾਰਮੋਨੀਅਮ (ਵਾਜਾ) | (none) |
| src/harmonium/course.ts:17 | Hindi missing |  | ਧੌਂਕਣੀ | (none) |
| src/harmonium/course.ts:20 | Hindi missing |  | ਕੀਰਤਨ | (none) |
| src/harmonium/course.ts:23 | Hindi missing |  | ਸਾ | (none) |
| src/harmonium/course.ts:25 | Hindi missing |  | ਸਪਤਕ | (none) |
| src/harmonium/course.ts:26 | Hindi missing |  | ਸੁਰ | (none) |
| src/harmonium/course.ts:27 | Hindi missing |  | ਸਰਗਮ | (none) |
| src/harmonium/course.ts:28 | Hindi missing |  | ਸ਼ੁੱਧ | (none) |
| src/harmonium/course.ts:29 | Hindi missing |  | ਕੋਮਲ | (none) |
| src/harmonium/course.ts:30 | Hindi missing |  | ਤੀਵਰ | (none) |
| src/harmonium/course.ts:32 | Hindi missing |  | ਆਰੋਹ | (none) |
| src/harmonium/course.ts:33 | Hindi missing |  | ਅਵਰੋਹ | (none) |
| src/harmonium/course.ts:35 | Hindi missing |  | ਅਲੰਕਾਰ | (none) |
| src/harmonium/course.ts:36 | Hindi missing |  | ਮਾਤਰਾ | (none) |
| src/harmonium/course.ts:41 | Hindi missing |  | ਤਾਲ | (none) |
| src/harmonium/course.ts:42 | Hindi missing |  | ਸਮ | (none) |
| src/harmonium/course.ts:43 | Hindi missing |  | ਤਾਲੀ | (none) |
| src/harmonium/course.ts:44 | Hindi missing |  | ਖਾਲੀ | (none) |
| src/harmonium/course.ts:48 | Hindi missing |  | ਰਿਆਜ਼ | (none) |

### Other screens (1)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/search/logic.ts:78 | Punjabi is still English, Hindi is still English | Clear filter | Clear filter | Clear filter |

### Gurbani reading (11)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/sources/logic.ts:22 | Hindi missing | Sri Guru Granth Sahib Ji | ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ | (none) |
| src/sources/logic.ts:23 | Hindi missing | Dasam Bani | ਦਸਮ ਬਾਣੀ | (none) |
| src/sources/logic.ts:24 | Hindi missing | Bhai Gurdas Ji Vaaran | ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ | (none) |
| src/sources/logic.ts:25 | Hindi missing | Bhai Gurdas Singh Ji Vaaran | ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ | (none) |
| src/sources/logic.ts:26 | Hindi missing | Bhai Nand Lal Ji Vaaran | ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ ਵਾਰਾਂ | (none) |
| src/sources/logic.ts:27 | Hindi missing | Amrit Keertan | ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ | (none) |
| src/sources/logic.ts:28 | Hindi missing | Codes of Conduct and Other Panthic Sources | ਰਹਿਤਨਾਮੇ ਅਤੇ ਪੰਥਕ ਲਿਖ਼ਤਾਂ | (none) |
| src/sources/logic.ts:73 | Hindi missing | Jaap Sahib | ਜਾਪੁ ਸਾਹਿਬ | (none) |
| src/sources/logic.ts:74 | Hindi missing | Bachittar Natak | ਬਚਿਤ੍ਰ ਨਾਟਕ | (none) |
| src/sources/logic.ts:75 | Hindi missing | Zafarnama | ਜ਼ਫ਼ਰਨਾਮਹ | (none) |
| src/vyakhya/logic.ts:35 | Punjabi is still English, Hindi is still English | English | Punjabi | Hindi |

### Voice Tutor (3)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/voice/scripts.ts:480 | Punjabi missing | Take your time. If something goes wrong, the coach will help. | (none) | आराम से खेलिए। कुछ छूट जाए तो कोच मदद करेगा। |
| src/voice/scripts.ts:501 | Punjabi missing | This phone has no Hindi voice yet. Add one in the phone's settings, then open the app again. | (none) | इस फ़ोन में हिंदी आवाज़ नहीं मिली। फ़ोन की सेटिंग में हिंदी आवाज़ डाउनलोड कीजिए, फिर ऐप दोबारा खोलिए। |
| src/voice/scripts.ts:509 | Punjabi missing | Hello! I am your Voice Tutor. I will read each step to you, slowly. | (none) | नमस्ते! यह आपका वॉइस ट्यूटर है। हर स्टेप आपको धीरे-धीरे पढ़कर सुनाया जाएगा। |

## B. English written straight into a screen, with no Punjabi or Hindi (884)

Each needs a Punjabi and a Hindi line, then the screen must read it through a table (for the main screens, `ct()` and src/chrome/strings.ts). `${...}` is a value filled in at run time. Kind is where it shows: `text` on screen, `title`/`label`/`body` a button or heading, `accessibilityLabel` read aloud by a screen reader, `alert` a pop-up.

### Family tree (3)

| Where | Kind | English |
|---|---|---|
| app/familytree/person.tsx:78 | accessibilityLabel | ${S.unlink} ${nameOf(x)} |
| app/familytree/person.tsx:155 | accessibilityLabel | ${S.deleteNote}: ${n.text} |
| app/familytree/tree.tsx:95 | text | Promise |

### Gurbani reading (84)

| Where | Kind | English |
|---|---|---|
| app/bani/[id].tsx:23 | text | Promise |
| app/daily-hukamnama.tsx:212 | accessibilityLabel | ${playLabel('hukamnama')}: Hukamnama audio from SGPC |
| app/daily-hukamnama.tsx:213 | accessibilityLabel | ${playLabel('katha')}: Katha audio from SGPC |
| app/daily-hukamnama.tsx:216 | accessibilityLabel | ${barTr(isSaved ? 'barSaved' : 'barSave', lang)}: Hukamnama, ${dayLabel(day.date)} |
| app/daily-hukamnama.tsx:294 | label | ${x.date}${x.ang ? ' · ' + x.ang : ''} |
| app/daily-hukamnama.tsx:295 | accessibilityLabel | ${dayLabel(x.date)}${x.ang ? |
| app/granths/banis.tsx:62 | detail | ${f.banis.length}${(DEBUG && !hideDev) && f.needsReview ? |
| app/hukamnama.tsx:25 | title | Hukamnama |
| app/pothi/gutka.tsx:46 | label | ${S.moveUp}: ${l.name} |
| app/pothi/gutka.tsx:47 | label | ${S.moveDown}: ${l.name} |
| app/pothi/index.tsx:71 | detail | ${PA.myGutka} · ${S.myGutkaDetail} |
| app/pothi/index.tsx:77 | label | ${S.inRaag(chosenRaag.english)} × |
| app/pothi/index.tsx:77 | accessibilityLabel | ${S.inRaag(chosenRaag.english)}. Tap to search all raags. |
| app/pothi/index.tsx:176 | accessibilityLabel | ${r.english}, ${S.raagAngs(r.from, r.to)} |
| app/pothi/index.tsx:186 | title | ${S.byAng} ${r.from} |
| app/pothi/index.tsx:226 | label | ${S.allSources} (${state.list.shabads.length}) |
| app/pothi/shabad.tsx:227 | label | Speed: ${SPEED_NAMES[p.speed]} |
| app/sangrand.tsx:48 | text | The month's reading, as read in the gurdwara on Sangrand. |
| app/sangrand.tsx:50 | text | Barah Maha Majh, Guru Arjan Dev Ji (Ang 133 to 136): the pauri for this month. Text from BaniDB. |
| app/sangrand.tsx:56 | title | Sangrand |
| app/sangrand.tsx:59 | title | Sangrand |
| app/sggs.tsx:38 | title | Guru Granth Sahib |
| app/sggs.tsx:101 | title | Ang ${ang} |
| app/sggs.tsx:111 | title | Ang ${ang} |
| app/sggs.tsx:116 | accessibilityLabel | Search and index |
| app/sggs.tsx:150 | title | Guru Granth Sahib |
| app/sggs.tsx:181 | title | Find a shabad |
| app/sggs.tsx:186 | title | Go to an Ang |
| app/sggs.tsx:189 | title | Search by first letters |
| app/sggs.tsx:194 | title | Bookmarked Angs |
| app/sggs.tsx:196 | label | Ang ${n} |
| app/sggs.tsx:198 | text | Tap Save while reading an Ang to bookmark it. |
| app/sggs.tsx:201 | text | Text courtesy of BaniDB (banidb.com). |
| app/vyakhya/index.tsx:43 | detail | ${topic.detail} · ${none && filtered ? 'None for these filters' : countLabel(c)} |
| app/vyakhya/index.tsx:66 | accessibilityLabel | All languages |
| app/vyakhya/index.tsx:67 | accessibilityLabel | Language: ${LANGUAGE_LABEL[l]} |
| app/vyakhya/index.tsx:75 | accessibilityLabel | All speakers |
| app/vyakhya/index.tsx:76 | accessibilityLabel | Speaker: ${n} |
| app/vyakhya/topic.tsx:28 | text | Choose a bani or an Ang range from the Vyakhya list. |
| app/vyakhya/topic.tsx:29 | title | See all vyakhya |
| app/vyakhya/topic.tsx:45 | accessibilityLabel | All languages |
| app/vyakhya/topic.tsx:46 | accessibilityLabel | Language: ${LANGUAGE_LABEL[l]} |
| src/pothi/components.tsx:38 | accessibilityLabel | ${line \|\| r.first}. ${where} |
| src/pothi/PlayAlong.tsx:96 | label | ${artistName(x.artist)} · ${x.title} |
| src/Reader.tsx:90 | text | Promise |
| src/Reader.tsx:394 | alert | Could not make the picture. |
| src/Reader.tsx:402 | alert | Verse |
| src/Reader.tsx:542 | label | ${along.paceLabel}: ${along.paceName(p)} |
| src/Reader.tsx:550 | accessibilityLabel | Smaller text, now ${s.fontSize} |
| src/Reader.tsx:551 | accessibilityLabel | Larger text, now ${s.fontSize} |
| src/Reader.tsx:561 | accessibilityLabel | Hindi transliteration (Devanagari) |
| src/Reader.tsx:567 | accessibilityLabel | Auto-scroll speed ${SPEED_LABELS[speedIdx]}. Tap to change. |
| src/Reader.tsx:659 | accessibilityHint | Long press to copy this verse |
| src/reader/FindPanel.tsx:17 | placeholder | Find in this text |
| src/reader/FindPanel.tsx:24 | accessibilityLabel | Go to line ${i + 1}: ${verses[i].translit \|\| verses[i].gurmukhi} |
| src/reader/PolishSectionsPane.tsx:35 | accessibilityLabel | Close |
| src/reader/PolishSectionsPane.tsx:48 | accessibilityLabel | ${k + 1}. ${s.label}${here ? ', reading' : ''} |
| src/reader/PolishSectionsPane.tsx:52 | text | Reading |
| src/reader/PolishSectionsPane.tsx:58 | accessibilityLabel | Close sections |
| src/reader/SectionsPane.tsx:79 | accessibilityLabel | ${L.section(si?.n ?? 1)}. ${lineIn(verses[item], script)} |
| src/sggs/AngNavigator.tsx:37 | placeholder | Ang |
| src/sggs/AngNavigator.tsx:39 | accessibilityLabel | Ang number, ${FIRST_ANG} to ${LAST_ANG}${compact ? '. Press Enter to open it' : ''} |
| src/sggs/AngNavigator.tsx:42 | accessibilityLabel | Open this Ang |
| src/sggs/AngSlider.tsx:47 | accessibilityLabel | Ang slider |
| src/sggs/RespectNote.tsx:23 | text | Respect while reading |
| src/sggs/RespectNote.tsx:31 | text | Text courtesy of BaniDB (banidb.com). |
| src/sggs/RespectNote.tsx:32 | title | I understand |
| src/sggs/Search.tsx:73 | accessibilityLabel | Search by the first letter of each word |
| src/sggs/Search.tsx:77 | accessibilityLabel | Clear search |
| src/sggs/Search.tsx:93 | title | Try again |
| src/sggs/Search.tsx:96 | text | No lines start with those letters. Check the order of the letters. |
| src/sggs/Search.tsx:108 | accessibilityLabel | ${h.gurmukhi}. Ang ${h.ang ?? 'unknown'}. Opens that Ang. |
| src/sggs/Search.tsx:122 | text | Could not load more. Check your connection. |
| src/sggs/Search.tsx:123 | title | Show more |
| src/sggs/ShabadSearch.tsx:76 | accessibilityLabel | ${tr(S.modeLabel, lang)}: ${tr(S[m], lang)} |
| src/sources/components.tsx:72 | text | Promise |
| src/sources/components.tsx:87 | body | Loading… |
| src/sources/components.tsx:188 | accessibilityLabel | Clear |
| src/vyakhya/Panel.tsx:98 | label | See all vyakhya |
| src/vyakhya/Panel.tsx:129 | accessibilityLabel | Speaker: ${x.speaker}, from ${x.source} |
| src/vyakhya/Panel.tsx:145 | accessibilityLabel | ${now && listen.phase === 'playing' ? 'Pause' : 'Play'} ${it.title}, ${creditLine(it)}${left ? |
| src/vyakhya/Panel.tsx:161 | label | Off |
| src/vyakhya/Panel.tsx:162 | label | ${m} min |
| src/vyakhya/Panel.tsx:193 | label | ${TEXT.readWritten} · ${creditLine(it)} |

### Learn Gurmukhi / Punjabi (195)

| Where | Kind | English |
|---|---|---|
| app/learn/barakhadi.tsx:45 | title | Barakhadi |
| app/learn/barakhadi.tsx:45 | text | The Barakhadi chart is not switched on yet. |
| app/learn/barakhadi.tsx:46 | title | Barakhadi |
| app/learn/barakhadi.tsx:46 | text | Loading your progress… |
| app/learn/barakhadi.tsx:53 | title | Practise ${letter.name} |
| app/learn/barakhadi.tsx:55 | text | Could not make a round for this row. Please go back and try again. |
| app/learn/barakhadi.tsx:60 | title | Practise this row again |
| app/learn/barakhadi.tsx:62 | title | Back to the chart |
| app/learn/barakhadi.tsx:67 | accessibilityLabel | Syllable ${q.text} |
| app/learn/barakhadi.tsx:80 | title | Stop and go back |
| app/learn/barakhadi.tsx:87 | title | Barakhadi |
| app/learn/barakhadi.tsx:96 | title | Close |
| app/learn/barakhadi.tsx:109 | accessibilityLabel | ${s.roman}, ${l.name} with ${c.name} |
| app/learn/barakhadi.tsx:117 | title | Practise ${l.name} |
| app/learn/course.tsx:54 | text | Time to review |
| app/learn/course.tsx:56 | title | Review now |
| app/learn/course.tsx:82 | label | Step ${i + 1}, ${st.title}. ${passed ? 'Passed.' : open ? 'Open.' : |
| app/learn/course.tsx:92 | text | Start over |
| app/learn/course.tsx:96 | text | Clear the step-by-step progress on this phone? Only step 1 will be open again. Level and game progress stays. |
| app/learn/course.tsx:98 | title | Clear steps |
| app/learn/course.tsx:99 | title | Keep them |
| app/learn/course.tsx:104 | text | Clear my step-by-step progress |
| app/learn/index.tsx:63 | text | Who is learning? |
| app/learn/index.tsx:64 | text | The levels are the same for everyone; this changes text size, pace and hints. It is saved on this phone only, with no account, and you can change it any time. |
| app/learn/index.tsx:66 | text | Or start with the letters |
| app/learn/index.tsx:92 | text | Learn to read Gurmukhi one small step at a time, from the first letter to the Mool Mantar. The practice levels below open as you pass each part. |
| app/learn/index.tsx:97 | title | See all the steps |
| app/learn/index.tsx:98 | title | Practise: Level ${state.reached}, ${LEVELS[state.reached - 1].title} |
| app/learn/index.tsx:112 | title | Continue: Level ${state.reached} |
| app/learn/index.tsx:127 | text | Already read some Gurmukhi? |
| app/learn/index.tsx:128 | text | A short check (about 12 questions) opens the practice levels you are ready for. The steps above still start where you are. |
| app/learn/index.tsx:130 | title | Take the short check |
| app/learn/index.tsx:135 | text | New here? |
| app/learn/index.tsx:136 | text | Take a short check (about 12 questions) to find your level, or simply start at Level 1. Earlier levels always stay open. |
| app/learn/index.tsx:138 | title | Take the short check |
| app/learn/index.tsx:139 | title | Start at Level 1 |
| app/learn/index.tsx:145 | text | Games that practise what the steps teach. Levels 2 to 5 open when you pass that part of the steps; every level also opens at 80% in the level before. |
| app/learn/index.tsx:160 | label | Level ${l.n}, ${l.title}. ${open ? |
| app/learn/index.tsx:169 | text | Games |
| app/learn/index.tsx:170 | text | Every game changes by itself: harder when you do well, easier when it is tricky. |
| app/learn/index.tsx:177 | text | Settings |
| app/learn/index.tsx:184 | accessibilityLabel | Learner and game settings. Learner: ${ageLabel}. ${settingsOpen ? 'Close' : 'Open'} |
| app/learn/index.tsx:189 | text | Learner and game settings |
| app/learn/index.tsx:197 | accessibilityLabel | Learner: ${ageLabel}. ${changingAge ? 'Close' : 'Change'} |
| app/learn/index.tsx:199 | text | Learner |
| app/learn/index.tsx:205 | label | Easy mode |
| app/learn/index.tsx:205 | detail | Fewer bubbles, and a hint after the first try |
| app/learn/index.tsx:206 | label | Calm motion |
| app/learn/index.tsx:206 | detail | Bubbles stay still (also on when your phone asks for reduced motion) |
| app/learn/index.tsx:207 | label | Stopwatch |
| app/learn/index.tsx:207 | detail | Shows how long a round takes. Nothing ever runs out. |
| app/learn/index.tsx:209 | accessibilityLabel | Record the letters. For the person the owner chose; needs a recorder code. |
| app/learn/index.tsx:210 | text | Record the letters |
| app/learn/index.tsx:211 | text | For the person the owner chose to record the sounds (needs a recorder code) |
| app/learn/index.tsx:221 | title | Clear progress |
| app/learn/index.tsx:222 | title | Keep it |
| app/learn/index.tsx:227 | text | Clear my progress |
| app/learn/letters.tsx:44 | title | Share picture |
| app/learn/letters.tsx:44 | title | Alphabet and sounds |
| app/learn/letters.tsx:46 | label | Letters |
| app/learn/letters.tsx:46 | label | Practice |
| app/learn/letters.tsx:46 | label | Sound quiz |
| app/learn/letters.tsx:50 | title | Back to letters |
| app/learn/letters.tsx:60 | title | Practice: ${ROUND_LENGTH} questions |
| app/learn/letters.tsx:62 | title | Barakhadi: every letter with every vowel sign |
| app/learn/letters.tsx:63 | text | Vowel signs |
| app/learn/level.tsx:28 | title | Level ${n} |
| app/learn/level.tsx:34 | title | Level ${n}: ${level.title} |
| app/learn/level.tsx:71 | label | Hear |
| app/learn/level.tsx:80 | text | The 35 letters |
| app/learn/level.tsx:82 | title | Pronunciation tutor |
| app/learn/level.tsx:100 | text | Special signs |
| app/learn/level.tsx:102 | text | Letters with a dot at the foot |
| app/learn/level.tsx:122 | label | Hear |
| app/learn/level.tsx:131 | text | Passages |
| app/learn/level.tsx:133 | detail | ${p.lines.length} lines |
| app/learn/level.tsx:133 | label | Read ${p.titleEnglish} |
| app/learn/missed.tsx:51 | text | Practice what I missed |
| app/learn/missed.tsx:54 | title | Practise again |
| app/learn/missed.tsx:55 | title | Back |
| app/learn/missed.tsx:62 | title | Practice what I missed |
| app/learn/missed.tsx:85 | title | Back |
| app/learn/missed.tsx:88 | text | The list is kept on this phone only. Nothing is sent anywhere. |
| app/learn/missed.tsx:89 | title | Clear my list |
| app/learn/placement.tsx:33 | title | Find your level |
| app/learn/placement.tsx:37 | text | A short check |
| app/learn/placement.tsx:38 | text | About 12 questions, from sounds up to sentences. There is no timer and nothing is lost: it only opens levels, and every earlier level stays open. |
| app/learn/placement.tsx:40 | title | Start the check |
| app/learn/placement.tsx:41 | title | Not now |
| app/learn/placement.tsx:48 | text | Suggested start |
| app/learn/placement.tsx:53 | title | Start at Level ${result} |
| app/learn/placement.tsx:54 | title | Start at Level 1 instead |
| app/learn/play.tsx:120 | text | Last time you chose to keep practising here. That is fine too. |
| app/learn/play.tsx:122 | title | Yes |
| app/learn/play.tsx:123 | title | Keep practising here |
| app/learn/play.tsx:132 | title | Game |
| app/learn/play.tsx:133 | title | Level ${level}: ${LEVELS[level - 1].title} |
| app/learn/play.tsx:145 | accessibilityLabel | Difficulty: ${TIERS[tier].name}, ${tier + 1} of ${TOP + 1}. It changes by itself as you play.${pool ? |
| app/learn/play.tsx:172 | title | See my progress |
| app/learn/progress.tsx:56 | text | Finished rounds |
| app/learn/progress.tsx:57 | text | No finished rounds yet. Finish any round and it is listed here. |
| app/learn/progress.tsx:65 | text | Games |
| app/learn/progress.tsx:101 | accessibilityLabel | ${played ? 'Play' : 'Start'} ${g.title} |
| app/learn/progress.tsx:108 | text | Levels and steps |
| app/learn/progress.tsx:123 | text | These scores are kept on this phone only. Nothing is sent anywhere. |
| app/learn/progress.tsx:126 | text | Start the games' scores again from the beginning and clear the finished rounds? Your levels and the course are not changed. |
| app/learn/progress.tsx:127 | title | Yes, start again |
| app/learn/progress.tsx:128 | title | Keep my scores |
| app/learn/progress.tsx:130 | title | Start the scores again |
| app/learn/record.tsx:25 | title | Record the letters |
| app/learn/record.tsx:26 | body | Recording the letters in the app is not switched on. |
| app/learn/record.tsx:49 | body | Opening the recorder |
| app/learn/record.tsx:61 | text | This is for the person the app's owner chose to record the Gurmukhi letters, vowel signs and words, so learners hear a real voice instead of a computer voice. |
| app/learn/record.tsx:62 | text | Enter the recorder code the owner gave you. It looks like ABCD-EFGH-JKMN. It is kept on this phone or in this browser only, until you sign out here. |
| app/learn/record.tsx:63 | text | Recorder code |
| app/learn/record.tsx:64 | accessibilityLabel | Recorder code |
| app/learn/record.tsx:67 | text | A code has 12 letters and digits, like ABCD-EFGH-JKMN. |
| app/learn/record.tsx:69 | title | Start recording |
| app/learn/record.tsx:95 | text | Sign out of the recorder on this device |
| app/learn/record.tsx:99 | label | I agree my voice recordings are used in Sangat Saathi |
| app/learn/record.tsx:99 | detail | Learners of the app hear them. You can take your own recordings out here at any time. |
| app/learn/record.tsx:108 | label | ${k.label} (${ofKind(info.items, k.id).filter((i) => i.status === 'none').length} left) |
| app/learn/record.tsx:109 | label | Not recorded yet |
| app/learn/record.tsx:109 | label | All |
| app/learn/record.tsx:113 | accessibilityLabel | ${i.name \|\| i.text}. ${statusLabel(i)} |
| app/learn/record.tsx:174 | title | Hear it now (${src.kind === 'recording' ? 'the course's recording' : src.kind === 'hindi' ? 'Hindi computer voice' : 'computer voice'}) |
| app/learn/record.tsx:177 | text | This device cannot record here. On a computer, use a browser with a microphone and allow it when asked. |
| app/learn/record.tsx:180 | text | The microphone was not allowed. Allow it in the phone's or browser's settings, then try again. |
| app/learn/record.tsx:181 | text | No voice was heard. Check that the microphone is on, then record again. |
| app/learn/record.tsx:183 | title | Stop (stops by itself in ${left} s) |
| app/learn/record.tsx:187 | text | Say it once, clearly, as you would teach it. Recording stops by itself after 5 seconds. |
| app/learn/record.tsx:198 | title | Next not recorded |
| app/learn/record.tsx:199 | title | Take my recording out |
| app/learn/record.tsx:200 | title | Close |
| app/learn/step.tsx:58 | title | Step ${index + 1}: ${step.title} |
| app/learn/step.tsx:72 | text | Games start after the first letters, in the next step. |
| app/learn/step.tsx:81 | text | Quick check |
| app/learn/step.tsx:88 | text | Play a game |
| app/learn/step.tsx:91 | title | Next: step ${index + 2} |
| app/learn/step.tsx:92 | title | Try the check again |
| app/learn/step.tsx:93 | title | Repeat the lesson |
| app/learn/step.tsx:94 | title | All steps |
| app/learn/step.tsx:104 | title | Go to step 1 of the course |
| app/learn/step.tsx:127 | text | Play a game |
| app/learn/step.tsx:130 | title | Back to the lesson |
| app/learn/step.tsx:148 | text | This phone has no Punjabi voice yet |
| app/learn/step.tsx:160 | text | New words |
| app/learn/step.tsx:171 | title | Back |
| app/learn/step.tsx:172 | title | Repeat |
| app/learn/step.tsx:176 | title | Next |
| app/learn/step.tsx:180 | title | Play a game |
| src/gurmukhi/LetterDetail.tsx:33 | accessibilityLabel | Close |
| src/gurmukhi/LetterDetail.tsx:50 | text | Example words |
| src/gurmukhi/LetterDetail.tsx:64 | text | Audio for each letter may come in a later update. |
| src/gurmukhi/LetterDetail.tsx:69 | title | Previous |
| src/gurmukhi/LetterDetail.tsx:72 | title | Next |
| src/gurmukhi/Practice.tsx:41 | text | Round complete |
| src/gurmukhi/Practice.tsx:48 | title | Play again |
| src/gurmukhi/Practice.tsx:49 | title | Back to letters |
| src/gurmukhi/Practice.tsx:148 | title | End practice |
| src/gurmukhi/SoundParts.tsx:112 | accessibilityLabel | ${S.hearLabel( |
| src/learn/CoachCard.tsx:29 | label | Hear the word |
| src/learn/CoachCard.tsx:49 | label | Look for this |
| src/learn/CoachCard.tsx:50 | label | You picked |
| src/learn/CoachCard.tsx:53 | title | Show me |
| src/learn/CoachCard.tsx:69 | text | Practice what I missed |
| src/learn/CoachCard.tsx:71 | title | Practise them |
| src/learn/components.tsx:81 | label | Hear it |
| src/learn/games.tsx:67 | title | Hint |
| src/learn/games.tsx:142 | label | ${textOf(id)}, tap to take back |
| src/learn/games.tsx:143 | text | Tap the bubbles below in order |
| src/learn/games.tsx:154 | title | Hint |
| src/learn/games.tsx:155 | title | Start again |
| src/learn/games.tsx:204 | text | Tap one on the left, then its partner on the right. |
| src/learn/games.tsx:217 | title | Hint |
| src/learn/games.tsx:266 | text | Tracing needs a finger on the screen. You can skip it below; skipping is not marked. |
| src/learn/games.tsx:269 | accessibilityLabel | Tracing area for ${q.text} |
| src/learn/games.tsx:284 | title | Clear |
| src/learn/games.tsx:285 | title | Done |
| src/learn/games.tsx:286 | title | Skip |
| src/learn/games.tsx:305 | text | Your phone has no Punjabi voice, so read the spelling above out loud. |
| src/learn/games.tsx:306 | text | The app does not listen, so this card is not marked. |
| src/learn/games.tsx:307 | title | Pronunciation tutor |
| src/learn/games.tsx:308 | title | Carry on |
| src/learn/games.tsx:339 | accessibilityLabel | ${tok}, show meaning |
| src/learn/games.tsx:345 | label | Hear line |
| src/learn/games.tsx:354 | text | No meaning added for that word yet. |
| src/learn/games.tsx:361 | title | I have read it |
| src/learn/games.tsx:397 | title | Back |
| src/learn/games.tsx:397 | text | There is nothing to practise here yet. |
| src/learn/games.tsx:405 | text | Round complete |
| src/learn/games.tsx:411 | title | Play again |
| src/learn/games.tsx:412 | title | Back |
| src/learn/games.tsx:450 | title | Next |
| src/learn/screens.tsx:18 | body | Learn Gurmukhi / Punjabi is not switched on yet. |

### Learn Harmonium (another worker's part: listed only) (195)

| Where | Kind | English |
|---|---|---|
| app/harmonium/glossary.tsx:30 | title | Words in plain English |
| app/harmonium/glossary.tsx:31 | text | Every music word used in Start here, in the order you meet it. |
| app/harmonium/glossary.tsx:42 | text | The seven notes |
| app/harmonium/index.tsx:153 | title | Try again |
| app/harmonium/index.tsx:159 | title | Harmonium tutor |
| app/harmonium/index.tsx:159 | detail | 15 levels: the next key glows, with your accuracy and speed |
| app/harmonium/instrument.tsx:102 | title | Harmonium |
| app/harmonium/instrument.tsx:111 | text | Record (on this phone only) |
| app/harmonium/instrument.tsx:113 | text | Records the keys you press and their timing, not the microphone. Recordings stay on this phone and are never uploaded. Delete them any time. |
| app/harmonium/instrument.tsx:117 | title | Stop and save |
| app/harmonium/instrument.tsx:130 | accessibilityLabel | ${playing === r.id ? 'Stop' : 'Play'} ${r.name} |
| app/harmonium/instrument.tsx:131 | label | Delete |
| app/harmonium/instrument.tsx:131 | accessibilityLabel | Delete ${r.name} |
| app/harmonium/instrument.tsx:138 | title | Delete |
| app/harmonium/instrument.tsx:139 | title | Keep |
| app/harmonium/instrument.tsx:145 | text | Delete all recordings |
| app/harmonium/key.tsx:24 | title | Notation key |
| app/harmonium/key.tsx:25 | text | This is the simple way sargam is written in Sangat Saathi. On the keys and in the lessons, komal notes are underlined, tivra Ma has a small line above, and a dot above or below a note means the high or low octave. |
| app/harmonium/key.tsx:26 | text | Signs |
| app/harmonium/key.tsx:29 | accessibilityLabel | ${k.sign.replace(/'/g, ' apostrophe').replace(/,/g, ' comma')}: ${k.meaning} |
| app/harmonium/key.tsx:36 | text | The twelve notes from Sa |
| app/harmonium/key.tsx:48 | text | Example |
| app/harmonium/key.tsx:52 | text | Sa, Re, Ga held for two beats, Ma for two beats, Pa, a rest, low Ni, Sa and high Sa. |
| app/harmonium/lesson.tsx:30 | body | This lesson is not available. |
| app/harmonium/lesson.tsx:30 | title | Lesson |
| app/harmonium/lesson.tsx:35 | body | This practice opens when you reach ${cn} in Start here. Earlier chapters always stay open. |
| app/harmonium/lesson.tsx:55 | text | Three chords to try |
| app/harmonium/lesson.tsx:62 | text | Open the notation key |
| app/harmonium/lesson.tsx:65 | title | Play freely and record |
| app/harmonium/lesson.tsx:76 | text | Extra practice |
| app/harmonium/lesson.tsx:83 | title | Start here: step ${COURSE.indexOf(resume) + 1}, ${resume.title} |
| app/harmonium/lesson.tsx:102 | label | ${p.title}. ${p.kind === 'melody' ? (more ? 'Practice melody' : 'Tune') : 'Exercise'}. ${ps?.passed ? 'Played through.' : 'Not played yet.'} |
| app/harmonium/missed.tsx:60 | title | Practice what I missed |
| app/harmonium/missed.tsx:61 | text | Practice what I missed |
| app/harmonium/missed.tsx:62 | text | Notes that needed a hint in Start here are saved here, on this phone only. Play each one right and it comes off the list. |
| app/harmonium/missed.tsx:69 | text | Notes |
| app/harmonium/missed.tsx:71 | title | Practise these notes |
| app/harmonium/missed.tsx:76 | text | Steps to try again |
| app/harmonium/missed.tsx:81 | accessibilityLabel | Step ${idx + 1}, ${COURSE[idx].title}. Try it again. |
| app/harmonium/missed.tsx:88 | text | A step leaves this list when you play it through with no slips. |
| app/harmonium/missed.tsx:93 | text | Clear this list? Your Start here progress is kept. |
| app/harmonium/missed.tsx:95 | title | Clear |
| app/harmonium/missed.tsx:96 | title | Keep it |
| app/harmonium/missed.tsx:101 | text | Clear this list |
| app/harmonium/missed.tsx:108 | text | Nothing to practise right now. |
| app/harmonium/missed.tsx:109 | text | When a note needs a hint in Start here, it is saved here so you can come back to it. |
| app/harmonium/missed.tsx:110 | title | Back |
| app/harmonium/missed.tsx:119 | title | Practise again |
| app/harmonium/missed.tsx:120 | title | Back to the list |
| app/harmonium/missed.tsx:130 | title | Stop |
| app/harmonium/play.tsx:39 | title | Practice |
| app/harmonium/play.tsx:40 | body | Opening the shabad |
| app/harmonium/play.tsx:40 | body | This piece is not available. |
| app/harmonium/play.tsx:165 | label | Listen |
| app/harmonium/play.tsx:165 | label | Waiting |
| app/harmonium/play.tsx:165 | label | Slow |
| app/harmonium/play.tsx:216 | title | Play again |
| app/harmonium/play.tsx:217 | title | Back to ${chapterName(lesson.code, hideDev)} |
| app/harmonium/play.tsx:218 | title | Back to the shabad |
| app/harmonium/practice.tsx:14 | title | Tunes |
| app/harmonium/practice.tsx:15 | title | Alankars |
| app/harmonium/practice.tsx:16 | title | Fingers and scales |
| app/harmonium/practice.tsx:17 | title | Reading and rhythm |
| app/harmonium/practice.tsx:18 | title | Komal and tivra |
| app/harmonium/practice.tsx:19 | title | Singing and chords |
| app/harmonium/practice.tsx:34 | title | Practice melodies |
| app/harmonium/practice.tsx:52 | label | ${p.title}, lesson ${p.lesson}. ${done ? 'Played through.' : ''} |
| app/harmonium/practice.tsx:57 | text | Nothing in this group yet. |
| app/harmonium/shabad.tsx:31 | title | Shabad |
| app/harmonium/shabad.tsx:32 | body | Opening the shabad |
| app/harmonium/shabad.tsx:32 | body | This shabad is not available any more. |
| app/harmonium/shabad.tsx:32 | action | All shabads |
| app/harmonium/shabad.tsx:51 | title | Shabad |
| app/harmonium/shabad.tsx:67 | title | Set my Sa to ${ragiSa?.name ?? l.sa.name} |
| app/harmonium/shabad.tsx:70 | title | Practise the whole shabad |
| app/harmonium/shabad.tsx:73 | text | Line by line |
| app/harmonium/shabad.tsx:74 | text | Hear the ragi sing a line, then practise it. The rahao is the line the ragi comes back to. |
| app/harmonium/shabad.tsx:75 | text | Offline: hearing the ragi needs the internet. Practising works offline. |
| app/harmonium/shabad.tsx:87 | accessibilityLabel | Played through |
| app/harmonium/shabad.tsx:93 | text | The ragi sings this line a little differently each time, so these notes are less sure. |
| app/harmonium/shabad.tsx:100 | title | Practise this line |
| app/harmonium/shabad.tsx:100 | accessibilityLabel | Practise line ${i + 1} |
| app/harmonium/shabad.tsx:103 | text | The recording could not be played just now. Check the internet and try again. |
| app/harmonium/shabad.tsx:106 | text | No notes for this line: the singing was not clear enough in this recording to work them out. |
| app/harmonium/shabad.tsx:114 | text | How the notes are written |
| app/harmonium/shabads.tsx:29 | title | Shabads |
| app/harmonium/shabads.tsx:30 | body | Shabads in Learn Harmonium are not switched on. |
| app/harmonium/shabads.tsx:31 | body | Looking for shabads with notes |
| app/harmonium/shabads.tsx:45 | text | Each shabad is taught from one real recording in the Library. Hear the ragi sing a line, then play the same notes on the keys. |
| app/harmonium/shabads.tsx:46 | text | The app worked these notes out from the ragi's singing. A shabad stays marked "to be checked by a teacher" until a teacher has checked it. |
| app/harmonium/shabads.tsx:47 | text | Offline: showing the shabads saved on this phone. Hearing the ragi needs the internet. |
| app/harmonium/shabads.tsx:56 | accessibilityLabel | ${l.title}. ${meta}. ${l.checked ? 'Checked by a teacher.' : 'To be checked by a teacher.'} |
| app/harmonium/step.tsx:35 | title | Start here |
| app/harmonium/step.tsx:36 | body | This step is not available. |
| app/harmonium/step.tsx:36 | title | Start here |
| app/harmonium/step.tsx:41 | title | Step ${i + 1} |
| app/harmonium/step.tsx:45 | title | Go to step ${COURSE.indexOf(next) + 1}: ${next.title} |
| app/harmonium/step.tsx:189 | label | Back |
| app/harmonium/step.tsx:190 | label | Repeat |
| app/harmonium/step.tsx:190 | accessibilityLabel | Repeat this step from the start |
| app/harmonium/step.tsx:191 | label | Quick reminder |
| app/harmonium/step.tsx:196 | title | Words in this step |
| app/harmonium/step.tsx:205 | title | New words |
| app/harmonium/step.tsx:222 | title | Now you try |
| app/harmonium/step.tsx:227 | text | Now you try |
| app/harmonium/step.tsx:253 | title | Next: step ${n + 1}, ${next.title} |
| app/harmonium/step.tsx:253 | title | All steps done: back to Start here |
| app/harmonium/step.tsx:254 | title | Repeat this step |
| app/harmonium/step.tsx:255 | title | Practice what I missed |
| app/harmonium/step.tsx:265 | title | Step ${n} |
| app/harmonium/step.tsx:266 | title | Step ${n} |
| src/harmonium/coachUi.tsx:132 | text | Listen to me (optional) |
| src/harmonium/coachUi.tsx:136 | title | Listen to me |
| src/harmonium/coachUi.tsx:141 | text | This uses the phone's microphone to hear the note you sing or play. It listens only while Listen to me is on. Everything happens on this phone: nothing is recorded, saved or sent anywhere. |
| src/harmonium/coachUi.tsx:143 | title | Allow the microphone |
| src/harmonium/coachUi.tsx:144 | title | Not now |
| src/harmonium/coachUi.tsx:148 | text | Asking for the microphone... |
| src/harmonium/coachUi.tsx:155 | title | Close |
| src/harmonium/coachUi.tsx:166 | text | Tip: turn the drone off and hold each note steady. Nothing is recorded. |
| src/harmonium/coachUi.tsx:167 | title | Stop listening |
| src/harmonium/components.tsx:22 | body | Learn Harmonium is not switched on yet. |
| src/harmonium/components.tsx:39 | text | Key names |
| src/harmonium/components.tsx:41 | accessibilityLabel | Key names: ${l.label} |
| src/harmonium/components.tsx:62 | text | Sa (scale) |
| src/harmonium/components.tsx:65 | accessibilityLabel | Sa sounds at |
| src/harmonium/components.tsx:69 | text | Choose the Sa that suits your voice. The keys stay the same. |
| src/harmonium/components.tsx:129 | label | Pump mode |
| src/harmonium/components.tsx:129 | detail | Air runs out slowly; drag the bellows back and forth to keep playing |
| src/harmonium/components.tsx:142 | text | Drone |
| src/harmonium/components.tsx:144 | accessibilityLabel | Sa drone ${s.droneSa ? 'on' : 'off'} |
| src/harmonium/components.tsx:145 | accessibilityLabel | Pa drone ${s.dronePa ? 'on' : 'off'} |
| src/harmonium/components.tsx:147 | accessibilityLabel | Drone softer |
| src/harmonium/components.tsx:148 | accessibilityLabel | Drone louder |
| src/harmonium/components.tsx:184 | text | Metronome |
| src/harmonium/components.tsx:186 | accessibilityLabel | Slower |
| src/harmonium/components.tsx:187 | accessibilityLabel | Tempo |
| src/harmonium/components.tsx:193 | accessibilityLabel | Faster |
| src/harmonium/components.tsx:201 | accessibilityLabel | ${tt.name}, ${tt.beats} beats |
| src/harmonium/components.tsx:224 | accessibilityLabel | Beat ${b.n}${b.sam ? ', sam' : ''}: ${b.action === 'clap' ? 'clap' : b.action === 'wave' ? 'wave' : 'tap'} |
| src/harmonium/components.tsx:244 | accessibilityLabel | Notation: ${events.map(eventSpoken).join(', ')} |
| src/harmonium/GameBoard.tsx:35 | accessibilityLabel | Falling notes. Tap each key as its note reaches the keys. |
| src/harmonium/Keyboard.tsx:148 | accessibilityLabel | Show the ${label.toLowerCase()} octave |
| src/harmonium/Keyboard.tsx:239 | accessibilityLabel | Move along the keyboard |
| src/harmonium/screens.tsx:175 | text | Turn your phone sideways |
| src/harmonium/screens.tsx:176 | text | The harmonium plays sideways, so every key is wide enough to press. If it does not turn, check that rotation is not locked on your phone. |
| src/harmonium/screens.tsx:180 | title | Full screen, sideways |
| src/harmonium/screens.tsx:181 | title | Play upright anyway |
| src/harmonium/screens.tsx:182 | title | Back |
| src/harmonium/tutor.tsx:149 | accessibilityLabel | ${label}${g ? ', glowing: tap it' : d ? ', found' : ''} |
| src/harmonium/tutor.tsx:203 | accessibilityLabel | Bellows pad. Stroke ${Math.min(count + 1, total)} of ${total}. Slide across to pump. |
| src/harmonium/tutor.tsx:266 | accessibilityLabel | Beat ${i + 1}: ${BEAT_LABEL[b].toLowerCase()}${i === 0 ? ', the sam' : ''}${done ? ', done' : glow ? ', next' : ''} |
| src/harmonium/tutor.tsx:311 | text | All the words, in plain English |
| src/harmonium/tutor/screens.tsx:32 | body | The harmonium tutor is not switched on. |
| src/harmonium/tutor/screens.tsx:32 | title | Harmonium tutor |
| src/harmonium/tutor/screens.tsx:49 | title | Harmonium tutor |
| src/harmonium/tutor/screens.tsx:58 | title | Harmonium tutor |
| src/harmonium/tutor/screens.tsx:59 | text | Harmonium tutor |
| src/harmonium/tutor/screens.tsx:60 | text | Learn the keys the way a typing tutor teaches letters: the next key glows, with the finger to use. Right notes and a steady pace matter more than speed. It works without the internet. |
| src/harmonium/tutor/screens.tsx:65 | text | Your progress |
| src/harmonium/tutor/screens.tsx:66 | accessibilityLabel | ${passed} of ${LEVELS.length} levels passed |
| src/harmonium/tutor/screens.tsx:74 | title | Practise my weak notes |
| src/harmonium/tutor/screens.tsx:75 | text | Notes you missed come back here, each between steady neighbours, until you play them right. |
| src/harmonium/tutor/screens.tsx:78 | text | Levels |
| src/harmonium/tutor/screens.tsx:79 | text | Each level opens when the one before it is passed. Passed levels can be played again any time. |
| src/harmonium/tutor/screens.tsx:89 | accessibilityLabel | Level ${l.n}, ${l.title}. ${state} |
| src/harmonium/tutor/screens.tsx:108 | text | Clear the tutor's levels, best marks and weak notes on this phone? Level 1 is the only one open after that. |
| src/harmonium/tutor/screens.tsx:110 | title | Clear tutor progress |
| src/harmonium/tutor/screens.tsx:111 | title | Keep it |
| src/harmonium/tutor/screens.tsx:116 | text | Clear my tutor progress |
| src/harmonium/tutor/screens.tsx:120 | text | Your levels and marks are kept on this phone only. The finger numbers are a plan for the right hand and have not been checked by a teacher yet. The two practice melodies were written for Sangat Saathi; they are exercises, not shabads. |
| src/harmonium/tutor/screens.tsx:138 | body | This level is not available. |
| src/harmonium/tutor/screens.tsx:138 | action | Back to the levels |
| src/harmonium/tutor/screens.tsx:138 | title | Harmonium tutor |
| src/harmonium/tutor/screens.tsx:142 | body | Level ${level.n} is locked. Pass level ${level.n - 1} first. |
| src/harmonium/tutor/screens.tsx:142 | action | Back to the levels |
| src/harmonium/tutor/screens.tsx:142 | title | Harmonium tutor |
| src/harmonium/tutor/screens.tsx:267 | text | No weak notes to practise now: every note you missed has since been played right. |
| src/harmonium/tutor/screens.tsx:269 | title | Back to the levels |
| src/harmonium/tutor/screens.tsx:291 | label | Accuracy |
| src/harmonium/tutor/screens.tsx:292 | label | Notes a minute |
| src/harmonium/tutor/screens.tsx:293 | label | Slips |
| src/harmonium/tutor/screens.tsx:294 | label | On the beat |
| src/harmonium/tutor/screens.tsx:296 | title | Stop and start again |
| src/harmonium/tutor/screens.tsx:306 | text | Notes played right here come off your weak list. Notes missed stay on it. |
| src/harmonium/tutor/screens.tsx:310 | label | Accuracy |
| src/harmonium/tutor/screens.tsx:311 | label | Notes a minute |
| src/harmonium/tutor/screens.tsx:312 | label | Notes right |
| src/harmonium/tutor/screens.tsx:313 | label | Slips |
| src/harmonium/tutor/screens.tsx:314 | label | On the beat |
| src/harmonium/tutor/screens.tsx:315 | label | Time per note |
| src/harmonium/tutor/screens.tsx:319 | text | Notes to work on |
| src/harmonium/tutor/screens.tsx:325 | title | Next: level ${nextLevel.n}, ${nextLevel.title} |
| src/harmonium/tutor/screens.tsx:327 | text | Your weak list is clear for the levels up to this one. |
| src/harmonium/tutor/screens.tsx:329 | title | Practise my weak notes |
| src/harmonium/tutor/screens.tsx:330 | title | Back to the levels |

### Listen, Library and Sing (91)

| Where | Kind | English |
|---|---|---|
| app/(tabs)/listen.tsx:34 | label | Radio |
| app/(tabs)/listen.tsx:35 | label | Kirtan |
| app/(tabs)/listen.tsx:40 | title | Listen |
| app/(tabs)/listen.tsx:121 | accessibilityLabel | ${label}: ${v === ALL ? ct(ALL) : v} |
| app/library/artist.tsx:52 | accessibilityLabel | ${albumName(a.name)}, ${trCount(ct, a.count, 'track')} |
| app/library/artists.tsx:50 | accessibilityLabel | ${tt('ragi', a.id, artistName(a.name))}, ${detailOf(a)} |
| app/paath/bani.tsx:25 | body | Bani folders are not switched on. |
| app/paath/bani.tsx:25 | title | Bani folder |
| app/paath/bani.tsx:27 | label | Paath audio |
| app/paath/bani.tsx:27 | title | Bani folder |
| app/paath/bani.tsx:27 | text | Choose a bani from Paath audio. |
| app/paath/bani.tsx:46 | title | ${r.name} · ${versionsText(r.versions.length, lang)} |
| app/paath/index.tsx:36 | body | Paath audio is not switched on. |
| app/paath/index.tsx:36 | title | Paath audio |
| app/paath/mynitnem.tsx:21 | body | My Nitnem recordings is not switched on. |
| app/sehaj-paath.tsx:32 | title | Sehaj Paath |
| app/sehaj-paath.tsx:41 | title | Sehaj Paath |
| app/sehaj-paath.tsx:45 | placeholder | Search by Ang number or name |
| app/sehaj-paath.tsx:46 | placeholder | Search by Ang number or name |
| app/sehaj-paath.tsx:48 | body | Nothing matches. |
| app/sehaj-paath.tsx:52 | title | From Ang ${b * BLOCK + 1} |
| app/sikhnet-play.tsx:70 | accessibilityLabel | ${readableTitle(r[0])}. ${detail}. ${here ? here.words : L.open} |
| app/sikhnet-play.tsx:121 | detail | ${L.tracks}: ${n.toLocaleString()} |
| app/sing/[id].tsx:58 | label | Soft |
| app/sing/[id].tsx:58 | label | Middle |
| app/sing/[id].tsx:58 | label | Full |
| app/sing/[id].tsx:314 | body | This recording could not be found. |
| app/sing/[id].tsx:314 | title | Sing |
| app/sing/[id].tsx:315 | body | The Kirtan library is not switched on in this version of the app. |
| app/sing/[id].tsx:315 | title | Sing |
| app/sing/[id].tsx:316 | title | Sing |
| app/sing/[id].tsx:317 | body | The words could not be loaded. Check the connection, then tap Try again. |
| app/sing/[id].tsx:317 | action | Try again |
| app/sing/[id].tsx:318 | body | This recording has no karaoke lines to sing with yet. |
| app/sing/[id].tsx:320 | accessibilityLabel | Loading |
| app/sing/[id].tsx:320 | title | Sing |
| app/sing/[id].tsx:321 | title | Sing |
| app/sing/[id].tsx:323 | body | The recording could not be loaded. Check the connection, then tap Try again. |
| app/sing/[id].tsx:323 | action | Try again |
| app/sing/[id].tsx:324 | body | This recording has no karaoke lines to sing with. |
| app/sing/[id].tsx:340 | title | Sing |
| app/sing/[id].tsx:347 | title | Start singing |
| app/sing/[id].tsx:348 | text | Use headphones, so the microphone hears only you and not the music. |
| app/sing/[id].tsx:353 | text | The microphone is not allowed. Allow it in the phone or browser settings to be scored and recorded. |
| app/sing/[id].tsx:354 | text | The microphone could not be used here. |
| app/sing/[id].tsx:357 | title | Before you start |
| app/sing/[id].tsx:360 | text | Ragi's voice |
| app/sing/[id].tsx:365 | text | Music only is not made for this recording yet, so the ragi is heard. |
| app/sing/[id].tsx:368 | text | Long breaks between lines |
| app/sing/[id].tsx:375 | text | Record my voice |
| app/sing/[id].tsx:382 | text | Music level under your voice |
| app/sing/[id].tsx:389 | text | Speed |
| app/sing/[id].tsx:399 | title | The words (tap a line to start there) |
| app/sing/[id].tsx:402 | accessibilityLabel | Sing from ${clock(l.start)}: ${lineText(tm, i)} |
| app/sing/[id].tsx:437 | title | Your singing |
| app/sing/[id].tsx:448 | title | Stop |
| app/sing/[id].tsx:448 | title | Hear my singing |
| app/sing/[id].tsx:449 | title | Sing again |
| app/sing/[id].tsx:450 | title | Practise the weakest line |
| app/sing/[id].tsx:452 | text | No recording was kept (too short, or the recorder was not available). |
| app/sing/[id].tsx:457 | title | Your recording |
| app/sing/[id].tsx:460 | text | Your voice |
| app/sing/[id].tsx:466 | text | The music |
| app/sing/[id].tsx:478 | text | If your voice sounds behind the music, move it earlier while it plays. |
| app/sing/[id].tsx:481 | title | Save my recording |
| app/sing/[id].tsx:483 | text | Your voice is saved on its own: the kirtan's music is the artist's, so it is not put in the file. |
| app/sing/[id].tsx:484 | text | The recording could not be saved on this device. |
| app/sing/[id].tsx:490 | title | Line by line |
| app/sing/[id].tsx:507 | title | Sing |
| app/sing/[id].tsx:540 | text | The last line has been sung. |
| app/sing/[id].tsx:543 | text | Starting the music… |
| app/sing/[id].tsx:546 | text | The music could not be played. Press Finish, then Start singing again. |
| app/sing/[id].tsx:547 | text | The microphone is not allowed, so there is no note or score; the words still fill. Allow it in the phone or browser settings. |
| app/sing/[id].tsx:548 | text | The microphone could not be used here, so there is no note or score. |
| src/kirtanlibrary/KirtanLibraryView.tsx:129 | label | ${L.karaokeOnly} (${page.karaoke.toLocaleString()}) |
| src/kirtanlibrary/KirtanLibraryView.tsx:130 | accessibilityLabel | ${L.karaokeOnly}. ${L.karaokeNote} |
| src/kirtanlibrary/KirtanLibraryView.tsx:214 | title | ${L.allRecordings} (${page.total.toLocaleString()}) |
| src/library/components.tsx:104 | accessibilityLabel | ${ct(active ? 'Pause {title}' : 'Play {title}', { title: shownTitle })}${spoken ? |
| src/library/ReaderAudio.tsx:178 | label | ${artistName(x.artist)} · ${x.title} |
| src/listen/EmbedCard.tsx:55 | title | Try again |
| src/listen/MiniPlayer.tsx:85 | accessibilityLabel | ${ct(PLAY_TEXT.openOnSite)}: ${item.title} |
| src/listen/NowPlaying.tsx:207 | accessibilityLabel | ${ct(PLAY_TEXT.openOnSite)}: ${shown} |
| src/listen/NowPlaying.tsx:274 | accessibilityLabel | ${ct(cur ? 'Playing now: {name}' : 'Play {name}', { name: r.name })}, ${ct(r.count === 1 ? '{n} recording' : '{n} recordings', { n: r.count })} |
| src/listen/NowPlaying.tsx:304 | accessibilityLabel | ${ct(cur ? 'Playing now: {name}' : 'Play {name}', { name: q.title })}${q.artist ? |
| src/listen/VolumeControl.tsx:27 | label | ${ct(VOLUME_TEXT.button)}, ${shown}. ${ct(open ? 'Hide volume controls' : 'Show volume controls')} |
| src/listen/VolumeControl.tsx:128 | accessibilityLabel | ${ct(VOLUME_TEXT.evenOn)}. ${ct(VOLUME_TEXT.evenNote)} |
| src/listen/VolumeControl.tsx:141 | accessibilityLabel | ${ct(VOLUME_TEXT.boostName)}. ${ct(VOLUME_TEXT.boostNote)} |
| src/paath/components.tsx:45 | accessibilityLabel | ${has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}: ${item.title}, ${creditLine(item)} |
| src/sehajpaath/components.tsx:34 | accessibilityLabel | ${track.original_name}. ${detail}. Read Ang ${track.angFrom} |
| src/sehajpaath/components.tsx:63 | label | Sehaj Paath: ${tracks.length === 1 ? '1 recording' : |
| src/sehajpaath/components.tsx:68 | accessibilityLabel | ${label}, ${TITLE}. ${open ? 'Hide' : 'Show'} |

### Other screens (291)

| Where | Kind | English |
|---|---|---|
| app/(tabs)/nitnem.tsx:31 | title | Nitnem |
| app/(tabs)/nitnem.tsx:91 | accessibilityLabel | ${name}, ${ct(b.when)}${status ? ', ' + status : ''} |
| app/(tabs)/simran.tsx:24 | title | Simran |
| app/+not-found.tsx:13 | title | Page not found |
| app/+not-found.tsx:16 | text | This page could not be found. It may have moved, or the address may have a typing mistake. |
| app/+not-found.tsx:17 | title | Go to Home |
| app/about-sikhism.tsx:24 | body | Nothing has been published here yet. Please check back soon. |
| app/account.tsx:88 | accessibilityLabel | ${S.codeTitle}: ${code.split('').join(' ')} |
| app/account.tsx:115 | text | Promise |
| app/account.tsx:185 | label | Seva and streak |
| app/account.tsx:185 | detail | Your diya, points and the sangat board |
| app/affirmations/index.tsx:65 | accessibilityLabel | ${on('affirm_edit') ? S.openEdit : S.open}: ${THEME_TEXT[th].label} |
| app/affirmations/index.tsx:89 | detail | ${S.voice}, ${S.bgSound.toLowerCase()}, ${S.colours.toLowerCase()}, ${S.reminder.toLowerCase()} |
| app/affirmations/list.tsx:187 | label | ${L(EDIT.lineOn)}: ${l.text} |
| app/affirmations/list.tsx:189 | label | ${S.moveUp}: ${l.text} |
| app/affirmations/list.tsx:190 | label | ${S.moveDown}: ${l.text} |
| app/affirmations/lists.tsx:52 | label | ${S.moveUp}: ${l.name} |
| app/affirmations/lists.tsx:53 | label | ${S.moveDown}: ${l.name} |
| app/affirmations/play.tsx:125 | accessibilityLabel | ${S.textSize} ${size} |
| app/affirmations/play.tsx:166 | accessibilityLabel | ${i + 1}. ${l.text}${now ? ', now showing' : ''} |
| app/affirmations/play.tsx:202 | label | ${VOICE_TEXT[voiceIn(mode, prefs.voice)].label} · ${percent(p.volumes.voice)} |
| app/affirmations/settings.tsx:142 | accessibilityLabel | ${S.reminderTime} ${formatTime(prefs.reminder.hour, prefs.reminder.minute)} |
| app/amritvela.tsx:83 | accessibilityLabel | ${TEXT.watch}. ${TEXT.watchHint} |
| app/amritvela.tsx:112 | accessibilityLabel | ${SOUND_TEXT.listen}. ${SOUND_TEXT.listenHint} |
| app/amritvela.tsx:131 | title | More from the trust |
| app/ask.tsx:118 | accessibilityLabel | [${s.n}] ${s.label}. ${s.title \|\| s.gurmukhi \|\| ''}. ${s.ref}. ${target ? A.opens : A.notLinked} |
| app/calendar.tsx:41 | accessibilityLabel | ${event.title}, ${event.category}, ${when}${event.needsReview ? ', day to be confirmed with your Gurdwara' : event.checked ? '' : ', date to be verified'} |
| app/calendar.tsx:65 | accessibilityLabel | Show events of type |
| app/calendar.tsx:67 | accessibilityLabel | ${f.label} events |
| app/calendar.tsx:74 | title | Calendar |
| app/calendar.tsx:122 | label | Previous month |
| app/calendar.tsx:124 | label | Next month |
| app/calendar.tsx:140 | label | Today |
| app/calendar.tsx:159 | label | ${formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}${today ? ', today' : ''}${evs.length ? |
| app/calendar.tsx:212 | action | Clear |
| app/calendar.tsx:223 | title | Events in ${monthTitle(view.year, view.month)} |
| app/calendar.tsx:232 | title | Next ${NEXT_COUNT} |
| app/credits.tsx:25 | accessibilityLabel | ${label} for ${row.title} |
| app/credits.tsx:41 | title | Credits |
| app/credits.tsx:41 | text | Credits are not switched on. |
| app/credits.tsx:44 | title | Credits |
| app/credits.tsx:45 | title | Gurbani |
| app/credits.tsx:47 | title | Pictures |
| app/credits.tsx:48 | label | Source and licence |
| app/credits.tsx:49 | title | Drawings |
| app/credits.tsx:51 | text | The Ik Onkar sign and all other drawings in the app were drawn for Sangat Saathi. |
| app/credits.tsx:52 | title | Fonts |
| app/credits.tsx:53 | label | Font page |
| app/credits.tsx:54 | title | Audio |
| app/credits.tsx:55 | label | Source page |
| app/favorites.tsx:42 | label | Nitnem |
| app/favorites.tsx:43 | label | Hukamnama |
| app/favorites.tsx:44 | label | Guru Granth Sahib |
| app/favorites.tsx:45 | label | Stories |
| app/favorites.tsx:46 | label | Baby names |
| app/favorites.tsx:47 | label | Granths and Banis |
| app/favorites.tsx:48 | label | Radio stations |
| app/favorites.tsx:49 | label | Other |
| app/favorites.tsx:106 | title | Hukamnama, day not known |
| app/favorites.tsx:107 | title | Hukamnama, |
| app/favorites.tsx:110 | title | Ang |
| app/favorites.tsx:127 | note | This recording was removed |
| app/favorites.tsx:154 | accessibilityLabel | Remove: ${x.title} |
| app/favorites.tsx:170 | title | Nothing saved yet |
| app/favorites.tsx:170 | body | Tap “Save” inside any reader or story, and it waits for you here. |
| app/favorites.tsx:171 | title | Open Nitnem |
| app/favorites.tsx:183 | accessibilityLabel | Show |
| app/favorites.tsx:203 | body | Nothing saved yet. Tap “Save” inside any reader or story. |
| app/favorites.tsx:204 | title | Open Nitnem |
| app/feedback.tsx:43 | title | Done |
| app/gurdwaras.tsx:21 | title | Gurdwaras |
| app/gurdwaras.tsx:95 | label | your location |
| app/gurdwaras.tsx:134 | text | Gurdwaras near you |
| app/gurdwaras.tsx:135 | text | Find a Gurdwara nearby, see it on the map or share it with family. |
| app/gurdwaras.tsx:139 | label | Historical Gurdwaras |
| app/gurdwaras.tsx:139 | detail | India and Pakistan: their history, search and map |
| app/gurdwaras.tsx:149 | text | Search within |
| app/gurdwaras.tsx:152 | label | ${km} km |
| app/gurdwaras.tsx:152 | accessibilityLabel | Search within ${km} kilometres |
| app/gurdwaras.tsx:158 | text | Use your location? |
| app/gurdwaras.tsx:161 | title | Continue |
| app/gurdwaras.tsx:162 | title | Type a city instead |
| app/gurdwaras.tsx:167 | title | Find nearby |
| app/gurdwaras.tsx:168 | title | Search by city |
| app/gurdwaras.tsx:175 | placeholder | City or town, e.g. Southall |
| app/gurdwaras.tsx:175 | accessibilityLabel | City or town |
| app/gurdwaras.tsx:177 | title | Search |
| app/gurdwaras.tsx:179 | text | To allow location later: open your phone's Settings, find Sangat Saathi, tap Location (or Permissions) and allow it. |
| app/gurdwaras.tsx:193 | title | Cancel search |
| app/gurdwaras.tsx:200 | text | Your saved results are shown below. |
| app/gurdwaras.tsx:202 | title | Try again |
| app/gurdwaras.tsx:211 | text | Distances are from where you searched then. Search again for up-to-date results. |
| app/gurdwaras.tsx:221 | body | No Gurdwaras found ${showingSaved ? 'in your last search' : shownFor} on OpenStreetMap. |
| app/gurdwaras.tsx:222 | title | Search within 30 km |
| app/gurdwaras.tsx:225 | text | Missing a Gurdwara? Anyone can add it on openstreetmap.org. |
| app/guru/[id].tsx:48 | accessibilityLabel | ${next ? 'Next' : 'Previous'} Guru: ${guru.name} |
| app/guru/[id].tsx:62 | title | The Gurus |
| app/guru/[id].tsx:84 | text | This page isn't available. It may have been removed or renamed. |
| app/guru/[id].tsx:85 | title | All Gurus |
| app/guru/[id].tsx:113 | label | Born |
| app/guru/[id].tsx:114 | label | Place of birth |
| app/guru/[id].tsx:120 | text | Life |
| app/guru/[id].tsx:127 | text | Key teachings |
| app/guru/[id].tsx:138 | text | Related sakhis |
| app/guru/[id].tsx:140 | label | ${s.title}, ${readingTime(s.body)} |
| app/guru/[id].tsx:157 | label | ${e.title}, ${dateLine}${note}. Open this day in the Calendar |
| app/guru/[id].tsx:172 | label | ${p.name}, ${p.place}, ${p.country}. Open its history |
| app/guru/[id].tsx:188 | text | All Gurus |
| app/gurus.tsx:21 | title | The Gurus |
| app/gurus.tsx:37 | text | The Ten Gurus |
| app/gurus.tsx:38 | text | Ten lives, one light, passed from Guru to Guru. |
| app/gurus.tsx:65 | text | No Gurus to show yet. |
| app/historic-gurdwaras.tsx:53 | title | Historical Gurdwaras |
| app/historic-gurdwaras.tsx:54 | text | Gurdwaras of India and Pakistan linked with the Gurus and Sikh history, told in our own words. |
| app/historic-gurdwaras.tsx:57 | placeholder | Search by name, place or Guru |
| app/historic-gurdwaras.tsx:57 | accessibilityLabel | Search historical gurdwaras |
| app/historic-gurdwaras.tsx:65 | text | Maps: © OpenStreetMap contributors. |
| app/historic-gurdwaras.tsx:75 | label | ${g.name}, ${g.place}, ${g.country}. ${open ? 'Hide' : 'Show'} its history |
| app/historic-gurdwaras.tsx:84 | title | Map |
| app/historic-gurdwaras.tsx:84 | accessibilityLabel | Map of ${g.name}, shown in the app |
| app/history.tsx:18 | label | About Sikhism |
| app/history.tsx:19 | label | Sikh personalities and martyrs |
| app/history.tsx:19 | detail | Short pages in our own words, with sources |
| app/history.tsx:20 | label | Historical Gurdwaras |
| app/history.tsx:20 | detail | India and Pakistan: history, search and map |
| app/history.tsx:21 | label | Sikh terms and meanings |
| app/history.tsx:21 | detail | Searchable, in three languages |
| app/kirat/[id].tsx:45 | title | Kirat |
| app/kirat/[id].tsx:51 | action | Back to Kirat |
| app/kirat/[id].tsx:118 | title | Cancel |
| app/kirat/index.tsx:74 | title | Kirat |
| app/names.tsx:28 | title | Baby names |
| app/names.tsx:58 | title | Baby name shortlist |
| app/names.tsx:110 | label | All |
| app/names.tsx:120 | title | Show all names |
| app/names.tsx:129 | body | Your shortlist is empty. Tap the heart next to any name to keep it here. |
| app/names.tsx:130 | title | Browse names |
| app/names.tsx:144 | text | Baby names |
| app/names.tsx:147 | label | All names |
| app/names.tsx:148 | label | My shortlist${mine.length ? |
| app/names.tsx:154 | placeholder | Search names or meanings |
| app/names.tsx:157 | placeholder | Search names or meanings |
| app/names.tsx:162 | text | Gender |
| app/names.tsx:165 | text | First letter |
| app/names.tsx:166 | text | At Naam Karan the Hukamnama gives the first letter of the name. |
| app/names.tsx:170 | text | Offline: showing the names saved in the app. |
| app/names.tsx:171 | body | Loading names… |
| app/names.tsx:189 | title | Share shortlist |
| app/names.tsx:210 | text | Baby names |
| app/names.tsx:213 | placeholder | Search names or meanings |
| app/names.tsx:216 | placeholder | Search names or meanings |
| app/names.tsx:224 | label | All names |
| app/names.tsx:225 | label | My shortlist${mine.length ? |
| app/names.tsx:231 | text | First letter (from the Hukamnama at Naam Karan) |
| app/names.tsx:241 | text | Offline: showing the names saved in the app. |
| app/names.tsx:242 | body | Loading names… |
| app/names.tsx:258 | title | Share shortlist |
| app/news-gallery.tsx:34 | body | Loading… |
| app/news-item.tsx:38 | body | Loading… |
| app/news-item.tsx:44 | title | Open the link (shown here) |
| app/news.tsx:172 | placeholder | Search headlines |
| app/news.tsx:173 | placeholder | Search headlines |
| app/news.tsx:182 | accessibilityLabel | ${i.title}. ${i.sourceName}. ${when} |
| app/personalities.tsx:34 | title | Personalities and martyrs |
| app/personalities.tsx:35 | text | Sikh personalities and martyrs |
| app/personalities.tsx:36 | text | Short pages in our own words, with the sources the facts were checked in. |
| app/personalities.tsx:38 | placeholder | Search names |
| app/personalities.tsx:38 | accessibilityLabel | Search personalities and martyrs |
| app/personalities.tsx:46 | label | ${p.name}${p.years ? ', ' + p.years : ''}. ${isOpen ? 'Hide' : 'Read'} the page |
| app/sakhi/[id].tsx:42 | accessibilityLabel | ${next ? 'Next' : 'Previous'} story: ${story.title} |
| app/sakhi/[id].tsx:56 | title | Sakhi |
| app/sakhi/[id].tsx:74 | text | This story isn't available. It may have been removed or renamed. |
| app/sakhi/[id].tsx:75 | title | All stories |
| app/sakhi/[id].tsx:90 | label | Smaller text |
| app/sakhi/[id].tsx:91 | label | Larger text |
| app/sakhi/[id].tsx:94 | label | Share story |
| app/sakhi/[id].tsx:104 | text | What it teaches |
| app/sakhi/[id].tsx:116 | text | All stories |
| app/sakhis.tsx:24 | title | Sakhis |
| app/sakhis.tsx:63 | text | Sakhis |
| app/sakhis.tsx:65 | placeholder | Search stories |
| app/sakhis.tsx:66 | placeholder | Search stories |
| app/sakhis.tsx:80 | label | ${x.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(x.body)} |
| app/sakhis.tsx:84 | accessibilityLabel | Saved |
| app/sakhis.tsx:91 | title | Show all stories |
| app/search.tsx:137 | accessibilityLabel | ${tr(S.language, l)}: ${LANG_NAME[l]} |
| app/search.tsx:184 | accessibilityLabel | ${tr(S.continue, lang)}: ${openedTitle(cont, lang)} |
| app/search.tsx:237 | title | ${tr(GROUP[g.kind], lang)} (${g.hits.length > MAX_SHOWN ? MAX_SHOWN + '+' : g.hits.length}) |
| app/search.tsx:259 | accessibilityLabel | ${tr(S.removeFrom, lang)} ${label} |
| app/settings.tsx:67 | alert | Notifications are off |
| app/settings.tsx:69 | alert | Notifications are off |
| app/settings.tsx:77 | alert | Test sent |
| app/settings.tsx:77 | alert | It should arrive in about 5 seconds. You can lock your phone to see it. |
| app/settings.tsx:249 | accessibilityLabel | Sample text at size ${size} |
| app/settings.tsx:261 | accessibilityLabel | Smaller text, now ${size} |
| app/settings.tsx:262 | accessibilityLabel | Larger text, now ${size} |
| app/settings.tsx:273 | alert | Reading progress reset |
| app/settings.tsx:273 | alert | Reading progress was not fully reset |
| app/settings.tsx:273 | alert | Please try again. |
| app/settings.tsx:278 | text | Promise |
| app/seva/board.tsx:73 | label | ${e.rank}. ${e.nickname}${e.nickname === mine ? |
| app/terms.tsx:24 | title | Sikh terms |
| app/terms.tsx:25 | text | Sikh terms and meanings |
| app/terms.tsx:29 | placeholder | Search a word |
| app/terms.tsx:29 | accessibilityLabel | Search Sikh terms |
| app/terms.tsx:32 | label | ${x.term}: ${termMeaning(x, lang)} |
| src/accounts/SocialButtons.tsx:11 | text | Promise |
| src/affirmations/components.tsx:88 | accessibilityLabel | ${label} ${percent(value)}${disabled && reason ? |
| src/affirmations/components.tsx:89 | label | ${S.volumeDown}: ${label} |
| src/affirmations/components.tsx:91 | label | ${S.volumeUp}: ${label} |
| src/amritvela/Player.tsx:52 | accessibilityLabel | ${TEXT.title}: YouTube video player |
| src/amritvela/Player.web.tsx:38 | title | ${TEXT.title}: YouTube video player |
| src/amritvela/SoundPlayer.tsx:49 | accessibilityLabel | ${TEXT.title}: SoundCloud player |
| src/amritvela/SoundPlayer.web.tsx:50 | title | ${TEXT.title}: SoundCloud player |
| src/art/Symbols.tsx:19 | label | Khanda |
| src/art/Symbols.tsx:35 | accessibilityLabel | Ik Onkar |
| src/calendar/EventDetail.tsx:54 | message | The reminder could not be set. Please try again. |
| src/calendar/EventDetail.tsx:61 | accessibilityLabel | Remind me the day before ${event.title}, at ${REMINDER_HOUR} AM |
| src/calendar/EventDetail.tsx:86 | accessibilityLabel | Close |
| src/calendar/EventDetail.tsx:115 | text | Remind me |
| src/calendar/Layout.tsx:19 | accessibilityLabel | Next event: ${event.title}, ${event.category}, ${when}, ${left}${event.needsReview ? ', day to be confirmed with your Gurdwara' : ''}. Open details |
| src/calendar/Layout.tsx:28 | text | Day to be confirmed with your Gurdwara |
| src/calendar/Layout.tsx:31 | text | Details |
| src/calendar/RemindersPanel.tsx:48 | accessibilityLabel | ${w.edit}: ${r.title}. ${rule}. ${nextText} |
| src/content.tsx:173 | text | Promise |
| src/dailyquote/MeaningSettings.tsx:40 | accessibilityLabel | ${w('quote')}: ${m === 'same' ? w('same') : LANG_NAMES[m]} |
| src/dailyquote/SavedQuotes.tsx:28 | title | Saved quotes |
| src/dailyquote/SavedQuotes.tsx:38 | title | Open Ang ${q.ang} |
| src/dailyquote/SavedQuotes.tsx:39 | title | Remove |
| src/dailyquote/SavedQuotes.tsx:39 | accessibilityLabel | Remove saved quote from ${where} |
| src/dailyquote/SavedQuotes.tsx:45 | text | Gurbani and meanings: BaniDB (api.banidb.com). Kept on this phone. |
| src/favourites/FavFolders.tsx:92 | accessibilityLabel | ${i.title}${i.note ? ', ' + i.note : ''} |
| src/favourites/FavFolders.tsx:132 | accessibilityLabel | ${S.sortBy}: ${S.sorts[s]} |
| src/favourites/FavSheet.tsx:105 | accessibilityLabel | ${S.newFolder} / ${PA.newFolder} / ${HI.newFolder} |
| src/favourites/NitnemFolder.tsx:71 | accessibilityLabel | ${N.playAll}. ${N.resumeAt} |
| src/gurdwaras/PlaceCard.tsx:129 | accessibilityLabel | ${formatKm(p.km)} away |
| src/gurdwaras/PlaceCard.tsx:161 | text | Map data © OpenStreetMap contributors |
| src/gurdwaras/PlaceCard.tsx:168 | text | Map data © |
| src/gurdwaras/PlaceCard.tsx:169 | text | OpenStreetMap contributors |
| src/gurus/GuruCards.tsx:30 | text | Timeline |
| src/gurus/GuruCards.tsx:34 | label | Lifetime |
| src/gurus/GuruCards.tsx:35 | label | Years as Guru |
| src/gurus/GuruCards.tsx:127 | text | Key teachings |
| src/gurus/GuruPortrait.tsx:21 | text | No picture is shown for this Guru |
| src/home/PolishHero.tsx:26 | accessibilityLabel | Sri Harmandir Sahib, Amritsar |
| src/home/StoryOfTheDay.tsx:28 | accessibilityLabel | Story of the day: ${s.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(s.body)} |
| src/inapp/ExternalPlayer.tsx:58 | label | SoundCloud: ${shown} |
| src/keyboard/LangSwitcher.tsx:17 | accessibilityLabel | Keypad language |
| src/links/EmbedView.tsx:27 | accessibilityLabel | Show ${useAlt ? 'the first player' : e.alt.label} |
| src/links/Viewer.tsx:108 | accessibilityLabel | ${source}: page |
| src/links/Viewer.web.tsx:37 | title | ${LINK_TEXT.searchApp[lang as 'en' \| 'pa' \| 'hi'] \|\| LINK_TEXT.searchApp.en} “${q}” |
| src/names/Layout.tsx:55 | label | Clear all |
| src/names/NameDetail.tsx:35 | accessibilityLabel | Close |
| src/names/NameDetail.tsx:44 | label | First letter |
| src/names/NameDetail.tsx:47 | text | Meaning |
| src/names/NameDetail.tsx:50 | text | The spelling and meaning are still to be checked by a Punjabi speaker. |
| src/names/NameDetail.tsx:58 | text | Where it comes from |
| src/names/NameDetail.tsx:65 | text | How to say it |
| src/names/NameDetail.tsx:67 | text | A rough English guide. Capitals show the stressed part. |
| src/names/NameDetail.tsx:79 | title | Share |
| src/names/NameDetail.tsx:91 | accessibilityLabel | Close |
| src/names/NameDetail.tsx:102 | text | Meaning |
| src/names/NameDetail.tsx:105 | text | The spelling and meaning are still to be checked by a Punjabi speaker. |
| src/names/NameDetail.tsx:111 | text | Where it comes from |
| src/names/NameDetail.tsx:116 | accessibilityLabel | First letter ${n.letter}, for Naam Karan |
| src/names/NameDetail.tsx:117 | text | First letter, for Naam Karan: |
| src/names/NameDetail.tsx:123 | text | How to say it |
| src/names/NameDetail.tsx:125 | text | A rough English guide. Capitals show the stressed part. |
| src/names/NameDetail.tsx:135 | title | Share |
| src/names/NameRow.tsx:32 | accessibilityLabel | ${n.name}, ${genderLabel(n.gender)}${n.meaning ? ', ' + n.meaning : ''} |
| src/names/NameRow.tsx:33 | accessibilityHint | Shows the meaning and how to say it |
| src/nitnem/PolishRows.tsx:32 | accessibilityLabel | ${title ?? gurmukhi}${when ? ', ' + when : ''}${status ? ', ' + status : ''} |
| src/onboarding/store.tsx:25 | text | Promise |
| src/page/parts.tsx:25 | accessibilityLabel | Clear search |
| src/pageaudio/Recordings.tsx:88 | title | ${words('playAll', lang)} (${items.length}) |
| src/pageaudio/Recordings.tsx:91 | placeholder | Search this page |
| src/pageaudio/Recordings.tsx:95 | title | ${words('recordings', lang)} · ${audio.length} |
| src/pageaudio/Recordings.tsx:103 | accessibilityLabel | ${playing(key) ? 'Pause' : 'Play'} ${t.title}${detail ? |
| src/pageaudio/Recordings.tsx:120 | title | ${words('videos', lang)} · ${videos.length} |
| src/pageaudio/Recordings.tsx:152 | title | ${words('more', lang)} · ${a.folders.length} |
| src/pageaudio/Recordings.tsx:156 | accessibilityLabel | ${f.title}. ${words('opens', lang)} |
| src/pageaudio/Recordings.tsx:170 | body | Nothing matches. |
| src/review/components.tsx:43 | body | ${name} is not switched on in this version of the app. |
| src/review/components.tsx:60 | accessibilityLabel | Read in ${l.a11y} |
| src/search/SectionResults.tsx:60 | text | Promise |
| src/simran/Timer.tsx:67 | accessibilityLabel | ${timerClock(seconds)} of ${data.goalMin} minutes today |
| src/simran/WeekBars.tsx:13 | accessibilityLabel | Last 7 days: ${summary} |
| src/store.tsx:27 | text | Partial |
| src/TimePicker.tsx:22 | accessibilityLabel | ${label} ${name}, later |
| src/TimePicker.tsx:26 | accessibilityLabel | ${label} ${name}, earlier |
| src/ui.tsx:197 | accessibilityLabel | Loading |

### Voice Tutor (25)

| Where | Kind | English |
|---|---|---|
| app/affirmations/voice.tsx:44 | label | ${minusLabel}: ${label} |
| app/affirmations/voice.tsx:46 | label | ${plusLabel}: ${label} |
| app/affirmations/voice.tsx:193 | accessibilityLabel | ${L(V.preview)}: ${L(V.sampleLine)} |
| app/voice.tsx:21 | body | The Voice Tutor is not switched on in this version of the app. |
| app/voice.tsx:21 | title | Voice Tutor |
| app/voice.tsx:27 | title | Voice Tutor |
| app/voice.tsx:29 | text | The Voice Tutor reads each lesson step aloud in Learn Harmonium (Start here) and Learn Gurmukhi / Punjabi, and shows the same words on screen with the sentence being spoken lit up. |
| app/voice.tsx:42 | label | Normal |
| app/voice.tsx:43 | label | Slow |
| app/voice.tsx:48 | text | Turn on the Voice Tutor above to hear a test line. |
| app/voice.tsx:50 | text | Free and on the phone: it uses the phone's own text-to-speech voice. Nothing is downloaded, recorded, stored or sent to a server. |
| app/voice.tsx:51 | text | Gurbani and sacred words are never read by the phone voice. Learn their sound from a Giani or a teacher. |
| app/voice.tsx:52 | text | Gurmukhi letter names and Sa Re Ga Ma are said by the Hindi voice from their Hindi spelling, so they are close but not exact. Real Punjabi sounds come only from recordings by a Punjabi speaker (Hear it), when they are added. |
| src/voice/components.tsx:39 | accessibilityLabel | Turn on the Voice Tutor. It reads each step aloud in Hindi or Indian English. |
| src/voice/components.tsx:52 | label | Repeat |
| src/voice/components.tsx:52 | accessibilityLabel | Read it again from the start |
| src/voice/components.tsx:53 | label | Slow |
| src/voice/components.tsx:55 | label | Auto-read |
| src/voice/components.tsx:57 | label | Settings |
| src/voice/components.tsx:57 | accessibilityLabel | Voice Tutor settings: language and more |
| src/voice/components.tsx:58 | label | Off |
| src/voice/components.tsx:58 | accessibilityLabel | Turn off the Voice Tutor |
| src/voice/components.tsx:97 | title | Use Indian English |
| src/voice/components.tsx:119 | label | Hear it: ${clip.gurmukhi} |
| src/voice/components.tsx:119 | accessibilityLabel | Hear it, recorded by a Punjabi speaker: ${clip.say} |

