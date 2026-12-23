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

## B. English written straight into a screen, with no Punjabi or Hindi (909)

Each needs a Punjabi and a Hindi line, then the screen must read it through a table (for the main screens, `ct()` and src/chrome/strings.ts). `${...}` is a value filled in at run time. Kind is where it shows: `text` on screen, `title`/`label`/`body` a button or heading, `accessibilityLabel` read aloud by a screen reader, `alert` a pop-up.

### Family tree (3)

| Where | Kind | English |
|---|---|---|
| app/familytree/person.tsx:78 | accessibilityLabel | ${S.unlink} ${nameOf(x)} |
| app/familytree/person.tsx:155 | accessibilityLabel | ${S.deleteNote}: ${n.text} |
| app/familytree/tree.tsx:95 | text | Promise |

### Gurbani reading (83)

| Where | Kind | English |
|---|---|---|
| app/bani/[id].tsx:23 | text | Promise |
| app/daily-hukamnama.tsx:212 | accessibilityLabel | ${playLabel('hukamnama')}: Hukamnama audio from SGPC |
| app/daily-hukamnama.tsx:213 | accessibilityLabel | ${playLabel('katha')}: Katha audio from SGPC |
| app/daily-hukamnama.tsx:216 | accessibilityLabel | ${barTr(isSaved ? 'barSaved' : 'barSave', lang)}: Hukamnama, ${dayLabel(day.date)} |
| app/daily-hukamnama.tsx:294 | label | ${x.date}${x.ang ? ' · ' + x.ang : ''} |
| app/daily-hukamnama.tsx:295 | accessibilityLabel | ${dayLabel(x.date)}${x.ang ? |
| app/granths/banis.tsx:61 | detail | ${f.banis.length}${(DEBUG && !hideDev) && f.needsReview ? |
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
| app/sggs.tsx:36 | title | Guru Granth Sahib |
| app/sggs.tsx:79 | title | Ang ${ang} |
| app/sggs.tsx:84 | accessibilityLabel | Search and index |
| app/sggs.tsx:118 | title | Guru Granth Sahib |
| app/sggs.tsx:149 | title | Find a shabad |
| app/sggs.tsx:154 | title | Go to an Ang |
| app/sggs.tsx:157 | title | Search by first letters |
| app/sggs.tsx:162 | title | Bookmarked Angs |
| app/sggs.tsx:164 | label | Ang ${n} |
| app/sggs.tsx:166 | text | Tap Save while reading an Ang to bookmark it. |
| app/sggs.tsx:169 | text | Text courtesy of BaniDB (banidb.com). |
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
| src/Reader.tsx:376 | alert | Could not make the picture. |
| src/Reader.tsx:384 | alert | Verse |
| src/Reader.tsx:524 | label | ${along.paceLabel}: ${along.paceName(p)} |
| src/Reader.tsx:532 | accessibilityLabel | Smaller text, now ${s.fontSize} |
| src/Reader.tsx:533 | accessibilityLabel | Larger text, now ${s.fontSize} |
| src/Reader.tsx:543 | accessibilityLabel | Hindi transliteration (Devanagari) |
| src/Reader.tsx:549 | accessibilityLabel | Auto-scroll speed ${SPEED_LABELS[speedIdx]}. Tap to change. |
| src/Reader.tsx:641 | accessibilityHint | Long press to copy this verse |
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

### Learn Gurmukhi / Punjabi (193)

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
| app/learn/index.tsx:61 | text | Who is learning? |
| app/learn/index.tsx:62 | text | The levels are the same for everyone; this changes text size, pace and hints. It is saved on this phone only, with no account, and you can change it any time. |
| app/learn/index.tsx:64 | text | Or start with the letters |
| app/learn/index.tsx:85 | text | Learn to read Gurmukhi one small step at a time, from the first letter to the Mool Mantar. The practice levels below open as you pass each part. |
| app/learn/index.tsx:90 | title | See all the steps |
| app/learn/index.tsx:91 | title | Practise: Level ${state.reached}, ${LEVELS[state.reached - 1].title} |
| app/learn/index.tsx:105 | title | Continue: Level ${state.reached} |
| app/learn/index.tsx:120 | text | Already read some Gurmukhi? |
| app/learn/index.tsx:121 | text | A short check (about 12 questions) opens the practice levels you are ready for. The steps above still start where you are. |
| app/learn/index.tsx:123 | title | Take the short check |
| app/learn/index.tsx:128 | text | New here? |
| app/learn/index.tsx:129 | text | Take a short check (about 12 questions) to find your level, or simply start at Level 1. Earlier levels always stay open. |
| app/learn/index.tsx:131 | title | Take the short check |
| app/learn/index.tsx:132 | title | Start at Level 1 |
| app/learn/index.tsx:138 | text | Games that practise what the steps teach. Levels 2 to 5 open when you pass that part of the steps; every level also opens at 80% in the level before. |
| app/learn/index.tsx:153 | label | Level ${l.n}, ${l.title}. ${open ? |
| app/learn/index.tsx:162 | text | Games |
| app/learn/index.tsx:163 | text | Every game changes by itself: harder when you do well, easier when it is tricky. |
| app/learn/index.tsx:170 | text | Settings |
| app/learn/index.tsx:172 | accessibilityLabel | Learner: ${ageLabel}. ${changingAge ? 'Close' : 'Change'} |
| app/learn/index.tsx:174 | text | Learner |
| app/learn/index.tsx:180 | label | Easy mode |
| app/learn/index.tsx:180 | detail | Fewer bubbles, and a hint after the first try |
| app/learn/index.tsx:181 | label | Calm motion |
| app/learn/index.tsx:181 | detail | Bubbles stay still (also on when your phone asks for reduced motion) |
| app/learn/index.tsx:182 | label | Stopwatch |
| app/learn/index.tsx:182 | detail | Shows how long a round takes. Nothing ever runs out. |
| app/learn/index.tsx:184 | accessibilityLabel | Record the letters. For the person the owner chose; needs a recorder code. |
| app/learn/index.tsx:185 | text | Record the letters |
| app/learn/index.tsx:186 | text | For the person the owner chose to record the sounds (needs a recorder code) |
| app/learn/index.tsx:196 | title | Clear progress |
| app/learn/index.tsx:197 | title | Keep it |
| app/learn/index.tsx:202 | text | Clear my progress |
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

### Learn Harmonium (another worker's part: listed only) (150)

| Where | Kind | English |
|---|---|---|
| app/harmonium/glossary.tsx:30 | title | Words in plain English |
| app/harmonium/glossary.tsx:31 | text | Every music word used in Start here, in the order you meet it. |
| app/harmonium/glossary.tsx:42 | text | The seven notes |
| app/harmonium/index.tsx:153 | title | Try again |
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
| src/harmonium/screens.tsx:156 | text | Turn your phone sideways |
| src/harmonium/screens.tsx:157 | text | The harmonium plays sideways, so every key is wide enough to press. If it does not turn, check that rotation is not locked on your phone. |
| src/harmonium/screens.tsx:161 | title | Full screen, sideways |
| src/harmonium/screens.tsx:162 | title | Play upright anyway |
| src/harmonium/screens.tsx:163 | title | Back |
| src/harmonium/tutor.tsx:149 | accessibilityLabel | ${label}${g ? ', glowing: tap it' : d ? ', found' : ''} |
| src/harmonium/tutor.tsx:203 | accessibilityLabel | Bellows pad. Stroke ${Math.min(count + 1, total)} of ${total}. Slide across to pump. |
| src/harmonium/tutor.tsx:266 | accessibilityLabel | Beat ${i + 1}: ${BEAT_LABEL[b].toLowerCase()}${i === 0 ? ', the sam' : ''}${done ? ', done' : glow ? ', next' : ''} |
| src/harmonium/tutor.tsx:311 | text | All the words, in plain English |

### Listen, Library and Sing (197)

| Where | Kind | English |
|---|---|---|
| app/(tabs)/listen.tsx:33 | label | Radio |
| app/(tabs)/listen.tsx:34 | label | Kirtan |
| app/(tabs)/listen.tsx:39 | title | Listen |
| app/(tabs)/listen.tsx:165 | accessibilityLabel | ${station.title}, sound quality ${q.quality \|\| 'Standard'} |
| app/(tabs)/listen.tsx:202 | body | Nothing matches these filters. |
| app/(tabs)/listen.tsx:202 | action | Clear filters |
| app/kirtan-karaoke.tsx:65 | title | ${guide ? S.ready : 'Recordings with karaoke lines'}${count != null ? |
| app/kirtan-karaoke.tsx:68 | accessibilityLabel | Loading |
| app/kirtan-karaoke.tsx:70 | body | The list of karaoke recordings could not be loaded. Check the connection, then tap Try again. |
| app/kirtan-karaoke.tsx:70 | action | Try again |
| app/kirtan-karaoke.tsx:79 | body | No recording has karaoke lines yet. |
| app/library/album.tsx:62 | body | Nothing here right now. |
| app/library/artist.tsx:49 | accessibilityLabel | ${albumName(a.name)}, ${plural(a.count, 'track')} |
| app/library/artist.tsx:78 | accessibilityLabel | All tracks by ${shownName}, ${plural(total, 'track')} |
| app/library/artist.tsx:83 | text | All tracks |
| app/library/artists.tsx:46 | accessibilityLabel | ${tt('ragi', a.id, artistName(a.name))}, ${artistDetail(a)} |
| app/library/artists.tsx:64 | placeholder | Find an artist |
| app/library/index.tsx:44 | detail | Who sings and reads |
| app/library/index.tsx:50 | placeholder | Search titles, artists and albums |
| app/library/index.tsx:54 | body | Nothing matches "${query.trim()}". |
| app/library/index.tsx:60 | body | Nothing in the Library yet. Recordings will appear here as they are added. |
| app/library/index.tsx:68 | text | Audio streamed from SikhLive.com with permission. Nothing is downloaded unless you tap Save for offline. |
| app/library/karaoke.tsx:24 | title | Karaoke |
| app/library/karaoke.tsx:34 | title | Nothing playing |
| app/library/karaoke.tsx:34 | body | Open the Library and tap Sing karaoke on a track to sing or read along with it. |
| app/library/karaoke.tsx:35 | action | Open the Library |
| app/library/saved.tsx:31 | label | Download only on Wi-Fi |
| app/library/saved.tsx:32 | detail | Saving waits until you are on Wi-Fi, so mobile data is not used. |
| app/library/saved.tsx:42 | title | Try again |
| app/library/saved.tsx:42 | accessibilityLabel | Try again to save ${track.title} |
| app/library/saved.tsx:49 | title | Delete all downloads |
| app/library/saved.tsx:78 | text | This recording was removed. |
| app/library/saved.tsx:79 | title | Delete from this phone |
| app/paath/bani.tsx:25 | body | Bani folders are not switched on. |
| app/paath/bani.tsx:25 | title | Bani folder |
| app/paath/bani.tsx:27 | label | Paath audio |
| app/paath/bani.tsx:27 | title | Bani folder |
| app/paath/bani.tsx:27 | text | Choose a bani from Paath audio. |
| app/paath/bani.tsx:46 | title | ${r.name} · ${versionsText(r.versions.length, lang)} |
| app/paath/index.tsx:36 | body | Paath audio is not switched on. |
| app/paath/index.tsx:36 | title | Paath audio |
| app/paath/mynitnem.tsx:21 | body | My Nitnem recordings is not switched on. |
| app/radio.tsx:122 | accessibilityLabel | ${st.label}, sound quality ${q.quality \|\| 'Standard'} |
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
| src/library/components.tsx:102 | accessibilityLabel | ${active ? 'Pause' : 'Play'} ${shownTitle}${spoken ? |
| src/library/components.tsx:119 | label | Delete offline copy of ${shownTitle} |
| src/library/components.tsx:120 | label | Save ${shownTitle} for offline |
| src/library/components.tsx:127 | accessibilityLabel | Sing karaoke: ${shownTitle}, ${karaokeDetail(track.karaoke)} |
| src/library/components.tsx:130 | text | Sing karaoke |
| src/library/components.tsx:135 | accessibilityLabel | Open original page for ${shownTitle} on SikhLive.com |
| src/library/components.tsx:137 | text | Open original page |
| src/library/components.tsx:179 | body | Loading ${what}… |
| src/library/components.tsx:180 | title | No internet connection |
| src/library/components.tsx:180 | body | Connect to load ${what}. Tracks saved for offline still play from Saved for offline. |
| src/library/components.tsx:180 | action | Try again |
| src/library/components.tsx:181 | title | Couldn't load ${what} |
| src/library/components.tsx:181 | body | The server didn't answer properly. Try again in a moment. |
| src/library/components.tsx:181 | action | Try again |
| src/library/components.tsx:191 | text | Couldn't load more. Check your connection. |
| src/library/components.tsx:192 | title | Show more (${shown} of ${total.toLocaleString()}) |
| src/library/components.tsx:193 | text | Audio streamed from SikhLive.com with permission. |
| src/library/components.tsx:218 | title | Library is not available |
| src/library/components.tsx:218 | body | The Library is not switched on in this version of the app. |
| src/library/KirtanBacking.tsx:60 | text | Ragi's voice |
| src/library/KirtanHarmonium.tsx:76 | text | Harmonium |
| src/library/KirtanHarmonium.tsx:77 | label | Play harmonium along |
| src/library/KirtanHarmonium.tsx:77 | detail | The kirtan keeps playing |
| src/library/KirtanLines.tsx:110 | label | Show lines |
| src/library/KirtanLines.tsx:111 | detail | The Gurbani line being sung, and the next one. Text: BaniDB.${(DEBUG && !hideDev) ? |
| src/library/KirtanLines.tsx:120 | text | Text size |
| src/library/KirtanLines.tsx:126 | text | Rows under each Gurmukhi line (each on or off) |
| src/library/KirtanLines.tsx:131 | text | Read in (one or more) |
| src/library/KirtanLines.tsx:135 | text | Meaning (none, one, two or all three) |
| src/library/KirtanLines.tsx:166 | text | Loading the transliteration and meanings… |
| src/library/KirtanLines.tsx:167 | text | The transliteration and meanings need the internet the first time. The Gurmukhi is shown. |
| src/library/KirtanLog.tsx:18 | text | Your practice |
| src/library/KirtanLog.tsx:22 | text | No practice on this recording yet. |
| src/library/KirtanLog.tsx:24 | text | Kept on this phone only. |
| src/library/KirtanLog.tsx:32 | accessibilityLabel | Keep the practice log |
| src/library/KirtanLog.tsx:34 | text | Keep it |
| src/library/KirtanPractice.tsx:76 | text | Practise a part |
| src/library/KirtanPractice.tsx:88 | text | Part practice is off while recording. |
| src/library/KirtanPractice.tsx:98 | accessibilityLabel | Line ${i + 1} at ${clock(o.start)}: ${lineText(tm, i)}${sel ? '. Chosen as the first line' : ''} |
| src/library/KirtanSing.tsx:284 | text | Sing and record |
| src/library/KirtanSing.tsx:285 | text | Use headphones, so the microphone hears only you. Your voice stays on this device until you export it. |
| src/library/KirtanSing.tsx:297 | text | On iPhone and iPad browsers the Track and My voice levels cannot be changed: both play at full. Use headphones, or the app on the phone. |
| src/library/KirtanSing.tsx:311 | accessibilityLabel | Feedback on your take |
| src/library/KirtanSing.tsx:330 | text | In the exported file: |
| src/library/KirtanSpeed.tsx:20 | text | Practice speed |
| src/library/KirtanTune.tsx:92 | text | Tune guide: not measured for this recording yet. The lines, turns, speed and recording all work. |
| src/library/KirtanTune.tsx:132 | text | Tune guide |
| src/library/KirtanTune.tsx:157 | text | Listen to me is off while a take is recorded or played back. |
| src/library/KirtanTune.tsx:158 | text | The microphone is not on. Press Listen to me to try again, or allow the microphone in the phone's settings. The guide line still shows. |
| src/library/KirtanTune.tsx:159 | text | The microphone could not be used here. The guide line still shows. |
| src/library/KirtanTurns.tsx:97 | text | Sing after the ragi |
| src/library/KirtanTurns.tsx:103 | text | The recording stopped playing. Press Stop, then play the recording again to start the turns once more. |
| src/library/KirtanTurns.tsx:115 | text | The ragi sings a line, the recording waits while you sing it back, then the next line plays. |
| src/library/KirtanTurns.tsx:119 | text | Turns are off while a take is recorded or played back. |
| src/library/ReaderAudio.tsx:155 | accessibilityLabel | Listen along |
| src/library/ReaderAudio.tsx:164 | accessibilityLabel | Listen along |
| src/library/ReaderAudio.tsx:175 | label | ${artistName(x.artist)} · ${x.title} |
| src/library/ReaderAudio.tsx:179 | accessibilityLabel | Recording: ${x.title}, ${artistSpoken(x.artist)}${extra ? |
| src/library/SyncedText.tsx:113 | accessibilityLabel | Gurbani text: ${tm.text} |
| src/listen/ContinueListening.tsx:56 | accessibilityLabel | Continue listening: ${item.title}${from > 0 ? |
| src/listen/EmbedCard.tsx:36 | text | Official player |
| src/listen/EmbedCard.tsx:37 | accessibilityLabel | Close the station's player |
| src/listen/EmbedCard.tsx:52 | note | Sets YouTube's own player volume for this station. Not your phone's volume. |
| src/listen/EmbedCard.tsx:58 | text | Volume: use the station player's own control or your phone's buttons. The app's Volume button does not reach this player. |
| src/listen/MiniPlayer.tsx:59 | accessibilityLabel | ${shown}, ${phase === 'error' ? "couldn't play, retry" : phaseLabel[phase] \|\| 'paused'}. Open player |
| src/listen/MiniPlayer.tsx:83 | accessibilityLabel | ${PLAY_TEXT.openOnSite}: ${item.title} |
| src/listen/MiniPlayer.tsx:87 | accessibilityLabel | Stop and close player |
| src/listen/NowPlaying.tsx:110 | accessibilityLabel | Stop and close player |
| src/listen/NowPlaying.tsx:189 | title | Try again |
| src/listen/NowPlaying.tsx:190 | title | Play next track |
| src/listen/NowPlaying.tsx:198 | accessibilityLabel | ${PLAY_TEXT.openOnSite}: ${shown} |
| src/listen/NowPlaying.tsx:213 | text | When this ends |
| src/listen/NowPlaying.tsx:229 | text | Sleep timer |
| src/listen/NowPlaying.tsx:230 | accessibilityLabel | Stops in ${Math.ceil(sleepLeft / 60000)} minutes |
| src/listen/NowPlaying.tsx:233 | label | Off |
| src/listen/NowPlaying.tsx:233 | accessibilityLabel | Sleep timer off |
| src/listen/NowPlaying.tsx:235 | label | ${m} min |
| src/listen/NowPlaying.tsx:235 | accessibilityLabel | Stop playing after ${m} minutes |
| src/listen/NowPlaying.tsx:251 | placeholder | Search ${nav.list.length} ${nav.word.one}s |
| src/listen/NowPlaying.tsx:252 | accessibilityLabel | Search the ${nav.word.one} list |
| src/listen/NowPlaying.tsx:262 | accessibilityLabel | ${cur ? 'Playing now: ' : 'Play '}${r.name}, ${r.count} recording${r.count === 1 ? '' : 's'} |
| src/listen/NowPlaying.tsx:291 | accessibilityLabel | ${cur ? 'Playing now: ' : 'Play '}${q.title}${q.artist ? |
| src/listen/NowPlaying.tsx:303 | accessibilityLabel | Show all ${queue.length} tracks |
| src/listen/SeekBar.tsx:31 | accessibilityLabel | Position |
| src/listen/VolumeControl.tsx:24 | label | ${VOLUME_TEXT.button}, ${shown}. ${open ? 'Hide volume controls' : 'Show volume controls'} |
| src/listen/VolumeControl.tsx:119 | accessibilityLabel | ${VOLUME_TEXT.evenOn}. ${VOLUME_TEXT.evenNote} |
| src/listen/VolumeControl.tsx:132 | accessibilityLabel | ${VOLUME_TEXT.boostName}. ${VOLUME_TEXT.boostNote} |
| src/listen/VolumeControl.tsx:196 | note | Uses ${who}'s own volume control. The volume inside ${who}'s player can still be changed there. Not your phone's volume. |
| src/paath/components.tsx:45 | accessibilityLabel | ${has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}: ${item.title}, ${creditLine(item)} |
| src/sehajpaath/components.tsx:34 | accessibilityLabel | ${track.original_name}. ${detail}. Read Ang ${track.angFrom} |
| src/sehajpaath/components.tsx:63 | label | Sehaj Paath: ${tracks.length === 1 ? '1 recording' : |
| src/sehajpaath/components.tsx:68 | accessibilityLabel | ${label}, ${TITLE}. ${open ? 'Hide' : 'Show'} |

### Other screens (258)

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
| app/affirmations/index.tsx:58 | accessibilityLabel | ${on('affirm_edit') ? S.openEdit : S.open}: ${THEME_TEXT[th].label} |
| app/affirmations/index.tsx:82 | detail | ${S.voice}, ${S.bgSound.toLowerCase()}, ${S.colours.toLowerCase()}, ${S.reminder.toLowerCase()} |
| app/affirmations/list.tsx:187 | label | ${L(EDIT.lineOn)}: ${l.text} |
| app/affirmations/list.tsx:189 | label | ${S.moveUp}: ${l.text} |
| app/affirmations/list.tsx:190 | label | ${S.moveDown}: ${l.text} |
| app/affirmations/lists.tsx:52 | label | ${S.moveUp}: ${l.name} |
| app/affirmations/lists.tsx:53 | label | ${S.moveDown}: ${l.name} |
| app/affirmations/play.tsx:142 | accessibilityLabel | ${i + 1}. ${l.text}${now ? ', now showing' : ''} |
| app/affirmations/play.tsx:178 | label | ${VOICE_TEXT[voiceIn(mode, prefs.voice)].label} · ${percent(p.volumes.voice)} |
| app/affirmations/settings.tsx:136 | accessibilityLabel | ${S.reminderTime} ${formatTime(prefs.reminder.hour, prefs.reminder.minute)} |
| app/amritvela.tsx:83 | accessibilityLabel | ${TEXT.watch}. ${TEXT.watchHint} |
| app/amritvela.tsx:112 | accessibilityLabel | ${SOUND_TEXT.listen}. ${SOUND_TEXT.listenHint} |
| app/amritvela.tsx:131 | title | More from the trust |
| app/ask.tsx:118 | accessibilityLabel | [${s.n}] ${s.label}. ${s.title \|\| s.gurmukhi \|\| ''}. ${s.ref}. ${target ? A.opens : A.notLinked} |
| app/calendar.tsx:38 | accessibilityLabel | ${event.title}, ${event.category}, ${when}${event.needsReview ? ', day to be confirmed with your Gurdwara' : event.checked ? '' : ', date to be verified'} |
| app/calendar.tsx:57 | accessibilityLabel | Show events of type |
| app/calendar.tsx:59 | accessibilityLabel | ${f.label} events |
| app/calendar.tsx:66 | title | Calendar |
| app/calendar.tsx:109 | label | Previous month |
| app/calendar.tsx:111 | label | Next month |
| app/calendar.tsx:127 | label | Today |
| app/calendar.tsx:153 | label | ${formatDate(date, { weekday: 'long', day: 'numeric', month: 'long' })}${today ? ', today' : ''}${evs.length ? |
| app/calendar.tsx:182 | action | Clear |
| app/calendar.tsx:193 | title | Events in ${monthTitle(view.year, view.month)} |
| app/calendar.tsx:202 | title | Next ${NEXT_COUNT} |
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
| app/favorites.tsx:40 | label | Nitnem |
| app/favorites.tsx:41 | label | Hukamnama |
| app/favorites.tsx:42 | label | Guru Granth Sahib |
| app/favorites.tsx:43 | label | Stories |
| app/favorites.tsx:44 | label | Baby names |
| app/favorites.tsx:45 | label | Granths and Banis |
| app/favorites.tsx:46 | label | Radio stations |
| app/favorites.tsx:47 | label | Other |
| app/favorites.tsx:102 | title | Hukamnama, day not known |
| app/favorites.tsx:103 | title | Hukamnama, |
| app/favorites.tsx:106 | title | Ang |
| app/favorites.tsx:123 | note | This recording was removed |
| app/favorites.tsx:148 | body | Nothing saved yet. Tap “Save” inside any reader or story. |
| app/favorites.tsx:149 | title | Open Nitnem |
| app/favorites.tsx:159 | accessibilityLabel | Remove: ${x.title} |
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
| app/guru/[id].tsx:46 | accessibilityLabel | ${next ? 'Next' : 'Previous'} Guru: ${guru.name} |
| app/guru/[id].tsx:60 | title | The Gurus |
| app/guru/[id].tsx:82 | text | This page isn't available. It may have been removed or renamed. |
| app/guru/[id].tsx:83 | title | All Gurus |
| app/guru/[id].tsx:104 | label | Born |
| app/guru/[id].tsx:105 | label | Place of birth |
| app/guru/[id].tsx:110 | text | Life |
| app/guru/[id].tsx:117 | text | Key teachings |
| app/guru/[id].tsx:128 | text | Related sakhis |
| app/guru/[id].tsx:130 | label | ${s.title}, ${readingTime(s.body)} |
| app/guru/[id].tsx:147 | label | ${e.title}, ${dateLine}${note}. Open this day in the Calendar |
| app/guru/[id].tsx:162 | label | ${p.name}, ${p.place}, ${p.country}. Open its history |
| app/guru/[id].tsx:178 | text | All Gurus |
| app/gurus.tsx:19 | title | The Gurus |
| app/gurus.tsx:34 | text | The Ten Gurus |
| app/gurus.tsx:35 | text | Ten lives, one light, passed from Guru to Guru. |
| app/gurus.tsx:53 | text | No Gurus to show yet. |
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
| app/names.tsx:26 | title | Baby names |
| app/names.tsx:56 | title | Baby name shortlist |
| app/names.tsx:101 | text | Baby names |
| app/names.tsx:104 | placeholder | Search names or meanings |
| app/names.tsx:107 | placeholder | Search names or meanings |
| app/names.tsx:115 | label | All names |
| app/names.tsx:116 | label | My shortlist${mine.length ? |
| app/names.tsx:127 | text | First letter (from the Hukamnama at Naam Karan) |
| app/names.tsx:129 | label | All |
| app/names.tsx:154 | text | Offline: showing the names saved in the app. |
| app/names.tsx:155 | body | Loading names… |
| app/names.tsx:174 | title | Show all names |
| app/names.tsx:181 | title | Share shortlist |
| app/names.tsx:184 | body | Your shortlist is empty. Tap the heart next to any name to keep it here. |
| app/names.tsx:185 | title | Browse names |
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
| src/calendar/EventDetail.tsx:53 | message | The reminder could not be set. Please try again. |
| src/calendar/EventDetail.tsx:60 | accessibilityLabel | Remind me the day before ${event.title}, at ${REMINDER_HOUR} AM |
| src/calendar/EventDetail.tsx:85 | accessibilityLabel | Close |
| src/calendar/EventDetail.tsx:114 | text | Remind me |
| src/calendar/RemindersPanel.tsx:48 | accessibilityLabel | ${w.edit}: ${r.title}. ${rule}. ${nextText} |
| src/content.tsx:163 | text | Promise |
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
| src/gurus/GuruPortrait.tsx:21 | text | No picture is shown for this Guru |
| src/home/PolishHero.tsx:26 | accessibilityLabel | Sri Harmandir Sahib, Amritsar |
| src/home/StoryOfTheDay.tsx:28 | accessibilityLabel | Story of the day: ${s.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(s.body)} |
| src/inapp/ExternalPlayer.tsx:58 | label | SoundCloud: ${shown} |
| src/keyboard/LangSwitcher.tsx:17 | accessibilityLabel | Keypad language |
| src/links/EmbedView.tsx:27 | accessibilityLabel | Show ${useAlt ? 'the first player' : e.alt.label} |
| src/links/Viewer.tsx:108 | accessibilityLabel | ${source}: page |
| src/links/Viewer.web.tsx:37 | title | ${LINK_TEXT.searchApp[lang as 'en' \| 'pa' \| 'hi'] \|\| LINK_TEXT.searchApp.en} “${q}” |
| src/names/NameDetail.tsx:31 | accessibilityLabel | Close |
| src/names/NameDetail.tsx:42 | text | Meaning |
| src/names/NameDetail.tsx:45 | text | The spelling and meaning are still to be checked by a Punjabi speaker. |
| src/names/NameDetail.tsx:51 | text | Where it comes from |
| src/names/NameDetail.tsx:56 | accessibilityLabel | First letter ${n.letter}, for Naam Karan |
| src/names/NameDetail.tsx:57 | text | First letter, for Naam Karan: |
| src/names/NameDetail.tsx:63 | text | How to say it |
| src/names/NameDetail.tsx:65 | text | A rough English guide. Capitals show the stressed part. |
| src/names/NameDetail.tsx:75 | title | Share |
| src/names/NameRow.tsx:32 | accessibilityLabel | ${n.name}, ${genderLabel(n.gender)}${n.meaning ? ', ' + n.meaning : ''} |
| src/names/NameRow.tsx:33 | accessibilityHint | Shows the meaning and how to say it |
| src/nitnem/PolishRows.tsx:31 | accessibilityLabel | ${title ?? gurmukhi}${status ? ', ' + status : ''} |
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
| app/affirmations/voice.tsx:41 | label | ${minusLabel}: ${label} |
| app/affirmations/voice.tsx:43 | label | ${plusLabel}: ${label} |
| app/affirmations/voice.tsx:190 | accessibilityLabel | ${L(V.preview)}: ${L(V.sampleLine)} |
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

