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
| src/search/logic.ts (search result name; reused from src/chrome/strings.ts, was English) | Positive affirmations | ਸਕਾਰਾਤਮਕ ਕਥਨ | सकारात्मक कथन |
| src/search/logic.ts (search result name; reused from src/chrome/strings.ts, was English) | Gentle reminders | ਕੋਮਲ ਯਾਦ-ਦਹਾਨੀਆਂ | कोमल अनुस्मारक |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Saved | ਸੰਭਾਲੇ ਹੋਏ | सहेजे गए |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Save | ਸੰਭਾਲੋ | सहेजें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Saved | ਸੰਭਾਲਿਆ ਹੋਇਆ | सहेजा हुआ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Saved | ਸੰਭਾਲਿਆ ਗਿਆ | सहेजा गया |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Choose folders if you like. Each choice is kept at once, on this phone. | ਚਾਹੋ ਤਾਂ ਫੋਲਡਰ ਚੁਣੋ। ਹਰ ਚੋਣ ਉਸੇ ਵੇਲੇ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੀ ਜਾਂਦੀ ਹੈ। | चाहें तो फ़ोल्डर चुनें। हर चुनाव तुरंत इसी फ़ोन में रखा जाता है। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Done | ਹੋ ਗਿਆ | हो गया |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | New folder | ਨਵਾਂ ਫੋਲਡਰ | नया फ़ोल्डर |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Folder name | ਫੋਲਡਰ ਦਾ ਨਾਮ | फ़ोल्डर का नाम |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Create | ਬਣਾਓ | बनाएँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Not in a folder | ਫੋਲਡਰ ਤੋਂ ਬਿਨਾਂ | फ़ोल्डर के बिना |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | All | ਸਾਰੇ | सभी |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | 3 items | 3 ਚੀਜ਼ਾਂ | 3 चीज़ें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Folders | ਫੋਲਡਰ | फ़ोल्डर |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Rename | ਨਾਮ ਬਦਲੋ | नाम बदलें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Rename folder | ਫੋਲਡਰ ਦਾ ਨਾਮ ਬਦਲੋ | फ़ोल्डर का नाम बदलें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Save | ਸੰਭਾਲੋ | सहेजें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Cancel | ਰੱਦ ਕਰੋ | रद्द करें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Delete folder | ਫੋਲਡਰ ਮਿਟਾਓ | फ़ोल्डर मिटाएँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Items in it stay saved. | ਇਸ ਦੀਆਂ ਚੀਜ਼ਾਂ ਸੰਭਾਲੀਆਂ ਰਹਿੰਦੀਆਂ ਹਨ। | इसकी चीज़ें सहेजी रहती हैं। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Folder "3" deleted. | ਫੋਲਡਰ "3" ਮਿਟਾ ਦਿੱਤਾ ਗਿਆ। | फ़ोल्डर "3" मिटा दिया गया। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Removed from Saved. | ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟਾਇਆ ਗਿਆ। | सहेजे गए में से हटाया गया। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Undo | ਵਾਪਸ ਲਿਆਓ | वापस लाएँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Remove from Saved | ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟਾਓ | सहेजे गए में से हटाएँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Move to a folder | ਕਿਸੇ ਫੋਲਡਰ ਵਿੱਚ ਰੱਖੋ | किसी फ़ोल्डर में रखें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Move to | ਇੱਥੇ ਰੱਖੋ | यहाँ रखें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Moved to "3". | "3" ਵਿੱਚ ਰੱਖਿਆ ਗਿਆ। | "3" में रखा गया। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Search in this folder | ਇਸ ਫੋਲਡਰ ਵਿੱਚ ਖੋਜੋ | इस फ़ोल्डर में खोजें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Sort | ਤਰਤੀਬ | क्रम |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Newest | ਸਭ ਤੋਂ ਨਵੇਂ | सबसे नए |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Oldest | ਸਭ ਤੋਂ ਪੁਰਾਣੇ | सबसे पुराने |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Name | ਨਾਮ | नाम |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Kind | ਕਿਸਮ | प्रकार |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Nothing saved yet. Tap the heart on a bani, story, shabad, news item, lesson or station to keep it here. | ਅਜੇ ਕੁਝ ਨਹੀਂ ਸੰਭਾਲਿਆ। ਕਿਸੇ ਬਾਣੀ, ਸਾਖੀ, ਸ਼ਬਦ, ਖ਼ਬਰ, ਪਾਠ ਜਾਂ ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਉੱਤੇ ਦਿਲ ਦਬਾਓ, ਉਹ ਇੱਥੇ ਰੱਖਿਆ ਜਾਵੇਗਾ। | अभी कुछ नहीं सहेजा। किसी बाणी, साखी, शबद, समाचार, पाठ या रेडियो स्टेशन पर दिल दबाएँ, वह यहाँ रखा जाएगा। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | This folder is empty. Open an item and tap the heart to add it here, or move one in. | ਇਹ ਫੋਲਡਰ ਖ਼ਾਲੀ ਹੈ। ਕੋਈ ਚੀਜ਼ ਖੋਲ੍ਹ ਕੇ ਦਿਲ ਦਬਾਓ, ਜਾਂ ਕੋਈ ਚੀਜ਼ ਇੱਥੇ ਰੱਖੋ। | यह फ़ोल्डर खाली है। कोई चीज़ खोलकर दिल दबाएँ, या कोई चीज़ यहाँ रखें। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Nothing matches your search. | ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਕੁਝ ਨਹੀਂ ਮਿਲਦਾ। | आपकी खोज से कुछ नहीं मिलता। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Offline: your saved items are kept on this phone, and items open when they are on the phone. | ਇੰਟਰਨੈੱਟ ਨਹੀਂ: ਤੁਹਾਡੀਆਂ ਸੰਭਾਲੀਆਂ ਚੀਜ਼ਾਂ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹਨ, ਅਤੇ ਜੋ ਫ਼ੋਨ ਵਿੱਚ ਹੈ ਉਹ ਖੁੱਲ੍ਹਦਾ ਹੈ। | इंटरनेट नहीं: आपकी सहेजी चीज़ें इस फ़ोन में हैं, और जो फ़ोन में है वह खुलता है। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Export | ਬਾਹਰ ਭੇਜੋ | बाहर भेजें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Import | ਅੰਦਰ ਲਿਆਓ | अंदर लाएँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Export Saved | ਸੰਭਾਲੇ ਹੋਏ ਬਾਹਰ ਭੇਜੋ | सहेजे गए बाहर भेजें |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | A plain text file of your folders and items. Keep it or share it. | ਤੁਹਾਡੇ ਫੋਲਡਰਾਂ ਅਤੇ ਚੀਜ਼ਾਂ ਦੀ ਸਾਦੀ ਲਿਖਤ ਫ਼ਾਈਲ। ਰੱਖੋ ਜਾਂ ਸਾਂਝੀ ਕਰੋ। | आपके फ़ोल्डरों और चीज़ों की सादी टेक्स्ट फ़ाइल। रखें या साझा करें। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Import Saved | ਸੰਭਾਲੇ ਹੋਏ ਅੰਦਰ ਲਿਆਓ | सहेजे गए अंदर लाएँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Paste an exported file here. Items are added; nothing you have is removed. | ਬਾਹਰ ਭੇਜੀ ਫ਼ਾਈਲ ਦੀ ਲਿਖਤ ਇੱਥੇ ਪਾਓ। ਚੀਜ਼ਾਂ ਜੁੜਦੀਆਂ ਹਨ; ਤੁਹਾਡਾ ਕੁਝ ਨਹੀਂ ਹਟਦਾ। | बाहर भेजी फ़ाइल का टेक्स्ट यहाँ डालें। चीज़ें जुड़ती हैं; आपका कुछ नहीं हटता। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Exported text | ਬਾਹਰ ਭੇਜੀ ਲਿਖਤ | बाहर भेजा टेक्स्ट |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Added 3 items and 4 folders. | 3 ਚੀਜ਼ਾਂ ਅਤੇ 4 ਫੋਲਡਰ ਜੋੜੇ ਗਏ। | 3 चीज़ें और 4 फ़ोल्डर जोड़े गए। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | That does not look like an export of Saved. | ਇਹ ਸੰਭਾਲੇ ਹੋਏ ਦੀ ਫ਼ਾਈਲ ਨਹੀਂ ਲੱਗਦੀ। | यह सहेजे गए की फ़ाइल नहीं लगती। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | That text is too long. | ਇਹ ਲਿਖਤ ਬਹੁਤ ਲੰਮੀ ਹੈ। | यह टेक्स्ट बहुत लंबा है। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Type a name. | ਇੱਕ ਨਾਮ ਲਿਖੋ। | एक नाम लिखें। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | That name is too long. | ਇਹ ਨਾਮ ਬਹੁਤ ਲੰਮਾ ਹੈ। | यह नाम बहुत लंबा है। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | A folder with that name is already here. | ਇਸ ਨਾਮ ਦਾ ਫੋਲਡਰ ਪਹਿਲਾਂ ਹੀ ਹੈ। | इस नाम का फ़ोल्डर पहले से है। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | You have the most folders allowed. | ਤੁਹਾਡੇ ਕੋਲ ਵੱਧ ਤੋਂ ਵੱਧ ਫੋਲਡਰ ਹੋ ਗਏ ਹਨ। | आपके पास अधिकतम फ़ोल्डर हो गए हैं। |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Nitnem | ਨਿਤਨੇਮ | नितनेम |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Hukamnama | ਹੁਕਮਨਾਮਾ | हुकमनामा |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Guru Granth Sahib | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ | गुरु ग्रंथ साहिब |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Stories | ਸਾਖੀਆਂ | साखियाँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Baby names | ਬੱਚਿਆਂ ਦੇ ਨਾਮ | बच्चों के नाम |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Granths and Banis | ਗ੍ਰੰਥ ਅਤੇ ਬਾਣੀਆਂ | ग्रंथ और बाणियाँ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Shabads | ਸ਼ਬਦ | शबद |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Tracks | ਟਰੈਕ | ट्रैक |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | News | ਖ਼ਬਰਾਂ | समाचार |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Lessons | ਪਾਠ | पाठ |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Radio | ਰੇਡੀਓ | रेडियो |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Videos | ਵੀਡੀਓ | वीडियो |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Pothi | ਪੋਥੀ | पोथी |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Gutkas | ਗੁਟਕੇ | गुटके |
| src/favourites/translations.ts (the Save panel, and Saved with its folders; 3 stands for any name or number) (NEW DRAFT) | Other | ਹੋਰ | अन्य |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Add to my Nitnem recordings | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ | मेरी नितनेम रिकॉर्डिंग में जोड़ें |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | In my Nitnem recordings | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ | मेरी नितनेम रिकॉर्डिंग में |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Add to my Nitnem recordings: 3, 4 | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ: 3, 4 | मेरी नितनेम रिकॉर्डिंग में जोड़ें: 3, 4 |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | In my Nitnem recordings, tap to remove: 3, 4 | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਹੈ, ਹਟਾਉਣ ਲਈ ਦਬਾਓ: 3, 4 | मेरी नितनेम रिकॉर्डिंग में है, हटाने के लिए दबाएँ: 3, 4 |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Added to my Nitnem recordings. | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜਿਆ ਗਿਆ। | मेरी नितनेम रिकॉर्डिंग में जोड़ा गया। |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Taken out of my Nitnem recordings. It stays in Saved. | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚੋਂ ਹਟਾਇਆ ਗਿਆ। ਇਹ ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ। | मेरी नितनेम रिकॉर्डिंग में से हटाया गया। यह सहेजे गए में रहता है। |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Ragi: 3 | ਰਾਗੀ: 3 | रागी: 3 |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Ragi not named | ਰਾਗੀ ਦਾ ਨਾਮ ਨਹੀਂ ਦਿੱਤਾ | रागी का नाम नहीं दिया |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Play all my Nitnem recordings | ਮੇਰੀਆਂ ਸਾਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਚਲਾਓ | मेरी सारी नितनेम रिकॉर्डिंग चलाएँ |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Starting my Nitnem recordings... | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਸ਼ੁਰੂ ਹੋ ਰਹੀਆਂ ਹਨ... | मेरी नितनेम रिकॉर्डिंग शुरू हो रही हैं... |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | No recitations yet. Open a bani, choose a ragi, and tap Add to my Nitnem recordings. | ਅਜੇ ਕੋਈ ਪਾਠ ਨਹੀਂ। ਕੋਈ ਬਾਣੀ ਖੋਲ੍ਹੋ, ਰਾਗੀ ਚੁਣੋ, ਅਤੇ ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ ਦਬਾਓ। | अभी कोई पाठ नहीं। कोई बाणी खोलें, रागी चुनें, और मेरी नितनेम रिकॉर्डिंग में जोड़ें दबाएँ। |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Move up: 3 | ਉੱਪਰ ਕਰੋ: 3 | ऊपर करें: 3 |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Move down: 3 | ਹੇਠਾਂ ਕਰੋ: 3 | नीचे करें: 3 |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | 3 of 4 | 4 ਵਿੱਚੋਂ 3 | 4 में से 3 |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | 3 recitations are not available now and were skipped. | 3 ਪਾਠ ਇਸ ਵੇਲੇ ਨਹੀਂ ਮਿਲੇ ਅਤੇ ਛੱਡ ਦਿੱਤੇ ਗਏ। | 3 पाठ इस समय नहीं मिले और छोड़ दिए गए। |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | None of these recitations can be played now. They need the internet. | ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਪਾਠ ਇਸ ਵੇਲੇ ਨਹੀਂ ਚੱਲ ਸਕਦਾ। ਇਨ੍ਹਾਂ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। | इनमें से कोई पाठ इस समय नहीं चल सकता। इनके लिए इंटरनेट चाहिए। |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | The first 3 recitations play. Take some out to hear the rest. | ਪਹਿਲੇ 3 ਪਾਠ ਚੱਲਦੇ ਹਨ। ਬਾਕੀ ਸੁਣਨ ਲਈ ਕੁਝ ਹਟਾਓ। | पहले 3 पाठ चलते हैं। बाकी सुनने के लिए कुछ हटाएँ। |
| src/favourites/translations.ts (my Nitnem recordings; 3 stands for any name or number) (NEW DRAFT) | Resumes where you left off | ਜਿੱਥੇ ਛੱਡਿਆ ਸੀ ਉੱਥੋਂ ਚੱਲਦਾ ਹੈ | जहाँ छोड़ा था वहीं से चलता है |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Kirtan Pothi | ਕੀਰਤਨ ਪੋਥੀ | कीर्तन पोथी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Find a Shabad, read it slowly, and listen to its kirtan while you read. | ਸ਼ਬਦ ਲੱਭੋ, ਹੌਲੀ-ਹੌਲੀ ਪੜ੍ਹੋ, ਅਤੇ ਪੜ੍ਹਦੇ ਹੋਏ ਉਸ ਦਾ ਕੀਰਤਨ ਸੁਣੋ। | शबद खोजें, धीरे-धीरे पढ़ें, और पढ़ते हुए उसका कीर्तन सुनें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Kirtan Pothi is not switched on yet. | ਕੀਰਤਨ ਪੋਥੀ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ। | कीर्तन पोथी अभी चालू नहीं है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Find a Shabad | ਸ਼ਬਦ ਲੱਭੋ | शबद खोजें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | First letters | ਪਹਿਲੇ ਅੱਖਰ | पहले अक्षर |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Letters | ਅੱਖਰ | अक्षर |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Words | ਲਫ਼ਜ਼ | शब्द |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Ang | ਅੰਗ | अंग |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Raag | ਰਾਗ | राग |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Tap the first letter of each word of a line you remember. For "ਸਚੁ ਨਾਮੁ ਕਰਤਾ" tap ਸ ਨ ਕ. | ਜਿਹੜੀ ਤੁਕ ਤੁਹਾਨੂੰ ਯਾਦ ਹੈ, ਉਸ ਦੇ ਹਰ ਲਫ਼ਜ਼ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਦਬਾਓ। "ਸਚੁ ਨਾਮੁ ਕਰਤਾ" ਲਈ ਸ ਨ ਕ ਦਬਾਓ। | जो पंक्ति आपको याद है, उसके हर शब्द का पहला अक्षर दबाएँ। "ਸਚੁ ਨਾਮੁ ਕਰਤਾ" के लिए ਸ ਨ ਕ दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Tap the first English letter of each word of a line you remember. For "sach naam karataa" tap s n k. | ਜਿਹੜੀ ਤੁਕ ਤੁਹਾਨੂੰ ਯਾਦ ਹੈ, ਉਸ ਦੇ ਹਰ ਲਫ਼ਜ਼ ਦਾ ਪਹਿਲਾ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਦਬਾਓ। "sach naam karataa" ਲਈ s n k ਦਬਾਓ। | जो पंक्ति आपको याद है, उसके हर शब्द का पहला अंग्रेज़ी अक्षर दबाएँ। "sach naam karataa" के लिए s n k दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Tap the first letter of each word of a line you remember, in Hindi letters. For "ਸਚੁ ਨਾਮੁ ਕਰਤਾ" tap स न क. | ਜਿਹੜੀ ਤੁਕ ਤੁਹਾਨੂੰ ਯਾਦ ਹੈ, ਉਸ ਦੇ ਹਰ ਲਫ਼ਜ਼ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਹਿੰਦੀ ਅੱਖਰਾਂ ਵਿੱਚ ਦਬਾਓ। "ਸਚੁ ਨਾਮੁ ਕਰਤਾ" ਲਈ स न क ਦਬਾਓ। | जो पंक्ति आपको याद है, उसके हर शब्द का पहला अक्षर हिंदी अक्षरों में दबाएँ। "ਸਚੁ ਨਾਮੁ ਕਰਤਾ" के लिए स न क दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | First letters | ਪਹਿਲੇ ਅੱਖਰ | पहले अक्षर |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Letters: 3 | ਅੱਖਰ: 3 | अक्षर: 3 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | No letters yet | ਅਜੇ ਕੋਈ ਅੱਖਰ ਨਹੀਂ | अभी कोई अक्षर नहीं |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | English letters find lines with these words anywhere in them. | ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਨਾਲ ਉਹ ਤੁਕਾਂ ਲੱਭਦੀਆਂ ਹਨ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਇਹ ਲਫ਼ਜ਼ ਕਿਤੇ ਵੀ ਹੋਣ। | अंग्रेज़ी अक्षरों से वे पंक्तियाँ मिलती हैं जिनमें ये शब्द कहीं भी हों। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | From the start of a line | ਤੁਕ ਦੇ ਸ਼ੁਰੂ ਤੋਂ | पंक्ति के शुरू से |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Anywhere in a line | ਤੁਕ ਵਿੱਚ ਕਿਤੇ ਵੀ | पंक्ति में कहीं भी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Clear | ਸਾਫ਼ ਕਰੋ | साफ़ करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Delete last letter | ਆਖ਼ਰੀ ਅੱਖਰ ਮਿਟਾਓ | आख़िरी अक्षर मिटाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Type a few words in Gurmukhi or in English letters (like "waheguru" or "mere man"). | ਕੁਝ ਲਫ਼ਜ਼ ਗੁਰਮੁਖੀ ਵਿੱਚ ਜਾਂ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖੋ (ਜਿਵੇਂ "waheguru" ਜਾਂ "mere man")। | कुछ शब्द गुरमुखी में या अंग्रेज़ी अक्षरों में लिखें (जैसे "waheguru" या "mere man")। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | ਮੇਰੇ ਮਨ or mere man | ਮੇਰੇ ਮਨ ਜਾਂ mere man | ਮੇਰੇ ਮਨ या mere man |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Search the English meaning instead | ਇਸ ਦੀ ਥਾਂ ਅੰਗਰੇਜ਼ੀ ਅਰਥਾਂ ਵਿੱਚ ਖੋਜੋ | इसकी जगह अंग्रेज़ी अर्थ में खोजें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Guru Granth Sahib Ji has 1430 Angs (pages). Type a number to see the Shabads on that Ang. | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ 1430 ਅੰਗ (ਪੰਨੇ) ਹਨ। ਕਿਸੇ ਅੰਗ ਦੇ ਸ਼ਬਦ ਵੇਖਣ ਲਈ ਉਸ ਦਾ ਨੰਬਰ ਲਿਖੋ। | गुरु ग्रंथ साहिब जी के 1430 अंग (पन्ने) हैं। किसी अंग के शबद देखने के लिए उसकी संख्या लिखें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Ang number, 1 to 1430 | ਅੰਗ ਨੰਬਰ, 1 ਤੋਂ 1430 | अंग संख्या, 1 से 1430 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Type an Ang from 1 to 1430. | 1 ਤੋਂ 1430 ਤੱਕ ਕੋਈ ਅੰਗ ਲਿਖੋ। | 1 से 1430 तक कोई अंग लिखें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Go | ਜਾਓ | जाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Most of Guru Granth Sahib Ji is arranged by raag, the musical mode a Shabad is sung in. Pick one to browse its Angs, or to search inside it. | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦਾ ਜ਼ਿਆਦਾਤਰ ਹਿੱਸਾ ਰਾਗਾਂ ਅਨੁਸਾਰ ਹੈ। ਰਾਗ ਸੰਗੀਤ ਦਾ ਉਹ ਢੰਗ ਹੈ ਜਿਸ ਵਿੱਚ ਸ਼ਬਦ ਗਾਇਆ ਜਾਂਦਾ ਹੈ। ਕੋਈ ਰਾਗ ਚੁਣ ਕੇ ਉਸ ਦੇ ਅੰਗ ਵੇਖੋ, ਜਾਂ ਉਸ ਦੇ ਅੰਦਰ ਖੋਜੋ। | गुरु ग्रंथ साहिब जी का ज़्यादातर हिस्सा रागों के अनुसार है। राग संगीत का वह ढंग है जिसमें शबद गाया जाता है। कोई राग चुनकर उसके अंग देखें, या उसके अंदर खोजें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | All raags | ਸਾਰੇ ਰਾਗ | सभी राग |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Only in 3 | ਸਿਰਫ਼ 3 ਵਿੱਚ | केवल 3 में |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Only in 3. Tap to search all raags. | ਸਿਰਫ਼ 3 ਵਿੱਚ। ਸਾਰੇ ਰਾਗਾਂ ਵਿੱਚ ਖੋਜਣ ਲਈ ਦਬਾਓ। | केवल 3 में। सभी रागों में खोजने के लिए दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Angs 3 to 4 | ਅੰਗ 3 ਤੋਂ 4 | अंग 3 से 4 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Previous Ang | ਪਿਛਲਾ ਅੰਗ | पिछला अंग |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Next Ang | ਅਗਲਾ ਅੰਗ | अगला अंग |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Keep going: two letters or more. | ਜਾਰੀ ਰੱਖੋ: ਦੋ ਜਾਂ ਵੱਧ ਅੱਖਰ ਚਾਹੀਦੇ ਹਨ। | जारी रखें: दो या ज़्यादा अक्षर चाहिए। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Searching… | ਖੋਜ ਰਹੇ ਹਾਂ… | खोज रहे हैं… |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Nothing found. Check the letters or try fewer. | ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। ਅੱਖਰ ਮੁੜ ਵੇਖੋ ਜਾਂ ਘੱਟ ਅੱਖਰ ਲਿਖੋ। | कुछ नहीं मिला। अक्षर फिर देखें या कम अक्षर लिखें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | 3 lines found | 3 ਤੁਕਾਂ ਮਿਲੀਆਂ | 3 पंक्तियाँ मिलीं |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Show more | ਹੋਰ ਵੇਖੋ | और देखें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Searching needs an internet connection. | ਖੋਜਣ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। | खोजने के लिए इंटरनेट चाहिए। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | No internet, so only Shabads saved on this phone were searched. | ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸੰਭਾਲੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਖੋਜਿਆ ਗਿਆ। | इंटरनेट नहीं है, इसलिए केवल इस फ़ोन में सहेजे शबदों में खोजा गया। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Try again | ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ | फिर कोशिश करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Saved shabads | ਸੰਭਾਲੇ ਸ਼ਬਦ | सहेजे गए शबद |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | My Gutka | ਮੇਰਾ ਗੁਟਕਾ | मेरा गुटका |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Your own lists of Shabads, kept on this phone | ਸ਼ਬਦਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਸੂਚੀਆਂ, ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ | शबदों की आपकी अपनी सूचियाँ, इसी फ़ोन में |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Your own lists of Shabads, kept on this phone. Shabads in your lists open without internet. | ਸ਼ਬਦਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਸੂਚੀਆਂ, ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ। ਸੂਚੀਆਂ ਦੇ ਸ਼ਬਦ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਖੁੱਲ੍ਹਦੇ ਹਨ। | शबदों की आपकी अपनी सूचियाँ, इसी फ़ोन में। सूचियों के शबद इंटरनेट के बिना खुलते हैं। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Recently read | ਹਾਲ ਹੀ ਵਿੱਚ ਪੜ੍ਹੇ | हाल ही में पढ़े |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Shabads you open will show here. | ਜਿਹੜੇ ਸ਼ਬਦ ਤੁਸੀਂ ਖੋਲ੍ਹੋਗੇ, ਉਹ ਇੱਥੇ ਦਿਸਣਗੇ। | जो शबद आप खोलेंगे, वे यहाँ दिखेंगे। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Clear | ਸਾਫ਼ ਕਰੋ | साफ़ करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Recently read is cleared. | ਹਾਲ ਹੀ ਵਿੱਚ ਪੜ੍ਹੇ ਸ਼ਬਦਾਂ ਦੀ ਸੂਚੀ ਸਾਫ਼ ਹੋ ਗਈ ਹੈ। | हाल ही में पढ़े शबदों की सूची साफ़ हो गई है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Undo | ਵਾਪਸ ਲਿਆਓ | वापस लाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Show all | ਸਾਰੇ ਵੇਖੋ | सभी देखें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Shabads with kirtan | ਕੀਰਤਨ ਵਾਲੇ ਸ਼ਬਦ | कीर्तन वाले शबद |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Shabads that have a kirtan recording in the Library. Pick a source to narrow the list. | ਉਹ ਸ਼ਬਦ ਜਿਨ੍ਹਾਂ ਦੇ ਕੀਰਤਨ ਦੀ ਰਿਕਾਰਡਿੰਗ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਹੈ। ਸੂਚੀ ਛੋਟੀ ਕਰਨ ਲਈ ਕੋਈ ਸਰੋਤ ਚੁਣੋ। | वे शबद जिनके कीर्तन की रिकॉर्डिंग लाइब्रेरी में है। सूची छोटी करने के लिए कोई स्रोत चुनें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | All | ਸਾਰੇ | सभी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | No Shabads have kirtan attached yet. | ਅਜੇ ਕਿਸੇ ਸ਼ਬਦ ਨਾਲ ਕੀਰਤਨ ਨਹੀਂ ਜੋੜਿਆ ਗਿਆ। | अभी किसी शबद के साथ कीर्तन नहीं जोड़ा गया। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Could not load the list. Check your internet connection. | ਸੂਚੀ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ। | सूची नहीं खुल सकी। अपना इंटरनेट देखें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | 3 recordings | 3 ਰਿਕਾਰਡਿੰਗਾਂ | 3 रिकॉर्डिंग |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Show more | ਹੋਰ ਵੇਖੋ | और देखें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Opening the Shabad… | ਸ਼ਬਦ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ… | शबद खुल रहा है… |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Could not open this Shabad. Check your internet connection and try again. | ਇਹ ਸ਼ਬਦ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | यह शबद नहीं खुल सका। अपना इंटरनेट देखें और फिर कोशिश करें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | There is no Shabad at this link. Go back and pick another. | ਇਸ ਲਿੰਕ ਉੱਤੇ ਕੋਈ ਸ਼ਬਦ ਨਹੀਂ ਹੈ। ਪਿੱਛੇ ਜਾ ਕੇ ਕੋਈ ਹੋਰ ਸ਼ਬਦ ਚੁਣੋ। | इस लिंक पर कोई शबद नहीं है। पीछे जाकर कोई दूसरा शबद चुनें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Saved on this phone | ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸੰਭਾਲਿਆ ਹੋਇਆ | इस फ़ोन में सहेजा हुआ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Text size | ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ | अक्षरों का आकार |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Text | ਲਿਖਤ | पाठ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Reading options | ਪੜ੍ਹਨ ਦੀਆਂ ਚੋਣਾਂ | पढ़ने के विकल्प |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | More | ਹੋਰ | और |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | More: add to a list, copy, share | ਹੋਰ: ਸੂਚੀ ਵਿੱਚ ਜੋੜੋ, ਕਾਪੀ ਕਰੋ, ਸਾਂਝਾ ਕਰੋ | और: सूची में जोड़ें, कॉपी करें, शेयर करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Smaller text | ਛੋਟੇ ਅੱਖਰ | छोटे अक्षर |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Larger text | ਵੱਡੇ ਅੱਖਰ | बड़े अक्षर |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Larivaar | ਲੜੀਵਾਰ | लड़ीवार |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Larivaar joins the words, as in a hand-written Saroop. Padched shows them apart. | ਲੜੀਵਾਰ ਵਿੱਚ ਲਫ਼ਜ਼ ਜੁੜੇ ਹੁੰਦੇ ਹਨ, ਜਿਵੇਂ ਹੱਥ-ਲਿਖਤ ਸਰੂਪ ਵਿੱਚ। ਪਦਛੇਦ ਵਿੱਚ ਉਹ ਵੱਖ-ਵੱਖ ਦਿਸਦੇ ਹਨ। | लड़ीवार में शब्द जुड़े होते हैं, जैसे हस्तलिखित सरूप में। पदछेद में वे अलग-अलग दिखते हैं। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Padched | ਪਦਛੇਦ | पदछेद |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Roman | ਰੋਮਨ | रोमन |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | English | ਅੰਗਰੇਜ਼ੀ | अंग्रेज़ी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Punjabi | ਪੰਜਾਬੀ | पंजाबी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Hindi | ਹਿੰਦੀ | हिंदी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | BaniDB has no Hindi meaning for some lines. For those the words are shown in Hindi letters. | ਕੁਝ ਪੰਕਤੀਆਂ ਦਾ ਹਿੰਦੀ ਅਰਥ BaniDB ਕੋਲ ਨਹੀਂ ਹੈ। ਉਨ੍ਹਾਂ ਦੇ ਸ਼ਬਦ ਹਿੰਦੀ ਅੱਖਰਾਂ ਵਿੱਚ ਦਿਖਾਏ ਗਏ ਹਨ। | कुछ पंक्तियों का हिंदी अर्थ BaniDB के पास नहीं है। उनके शब्द हिंदी अक्षरों में दिखाए गए हैं। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | There is no Hindi for this Shabad here. A copy kept on this phone before Hindi was added gets it when you open the Shabad with the internet. | ਇੱਥੇ ਇਸ ਸ਼ਬਦ ਦੀ ਹਿੰਦੀ ਨਹੀਂ ਹੈ। ਜਿਹੜੀ ਕਾਪੀ ਹਿੰਦੀ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸੰਭਾਲੀ ਗਈ ਸੀ, ਉਸ ਵਿੱਚ ਹਿੰਦੀ ਇੰਟਰਨੈੱਟ ਨਾਲ ਸ਼ਬਦ ਖੋਲ੍ਹਣ ਉੱਤੇ ਆਵੇਗੀ। | यहाँ इस शबद की हिंदी नहीं है। जो प्रति हिंदी आने से पहले इस फ़ोन में सहेजी गई थी, उसमें हिंदी इंटरनेट के साथ शबद खोलने पर आएगी। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Night | ਰਾਤ | रात |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Screen on | ਸਕਰੀਨ ਚਾਲੂ | स्क्रीन चालू |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Copy | ਕਾਪੀ ਕਰੋ | कॉपी करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Shabad copied | ਸ਼ਬਦ ਕਾਪੀ ਹੋ ਗਿਆ | शबद कॉपी हो गया |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Share | ਸਾਂਝਾ ਕਰੋ | शेयर करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Save | ਸੰਭਾਲੋ | सहेजें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Saved | ਸੰਭਾਲਿਆ ਹੋਇਆ | सहेजा हुआ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Save shabad | ਸ਼ਬਦ ਸੰਭਾਲੋ | शबद सहेजें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Remove from Saved shabads | ਸੰਭਾਲੇ ਸ਼ਬਦਾਂ ਵਿੱਚੋਂ ਹਟਾਓ | सहेजे गए शबदों में से हटाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Add to a list | ਸੂਚੀ ਵਿੱਚ ਜੋੜੋ | सूची में जोड़ें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | About this Shabad | ਇਸ ਸ਼ਬਦ ਬਾਰੇ | इस शबद के बारे में |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Shabad number 3 (BaniDB) | ਸ਼ਬਦ ਨੰਬਰ 3 (BaniDB) | शबद नंबर 3 (BaniDB) |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Gurbani and transliteration from BaniDB (banidb.com) | ਗੁਰਬਾਣੀ ਅਤੇ ਉਸ ਦਾ ਰੋਮਨ ਅੱਖਰਾਂ ਵਾਲਾ ਰੂਪ BaniDB (banidb.com) ਤੋਂ | गुरबाणी और उसका रोमन अक्षरों वाला रूप BaniDB (banidb.com) से |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | English translation: 3 | ਅੰਗਰੇਜ਼ੀ ਅਰਥ: 3 | अंग्रेज़ी अर्थ: 3 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Punjabi translation: 3 | ਪੰਜਾਬੀ ਅਰਥ: 3 | पंजाबी अर्थ: 3 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Hindi translation: 3 | ਹਿੰਦੀ ਅਰਥ: 3 | हिंदी अर्थ: 3 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | . | । | । |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Sri Guru Granth Sahib Ji | ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ | श्री गुरु ग्रंथ साहिब जी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Ang 3 | ਅੰਗ 3 | अंग 3 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Gurbani is the Guru's word. Translations help us understand it; the Gurmukhi is the Guru's own. | ਗੁਰਬਾਣੀ ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਬਚਨ ਹੈ। ਅਰਥ ਸਮਝਣ ਵਿੱਚ ਸਾਡੀ ਮਦਦ ਕਰਦੇ ਹਨ; ਗੁਰਮੁਖੀ ਪਾਠ ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਆਪਣਾ ਹੈ। | गुरबाणी गुरु साहिब का वचन है। अर्थ समझने में हमारी मदद करते हैं; गुरमुखी पाठ गुरु साहिब का अपना है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Next in 3 | "3" ਵਿੱਚ ਅਗਲਾ | "3" में अगला |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Previous in 3 | "3" ਵਿੱਚ ਪਿਛਲਾ | "3" में पिछला |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | This is the last Shabad in the list. | ਇਹ ਸੂਚੀ ਦਾ ਆਖ਼ਰੀ ਸ਼ਬਦ ਹੈ। | यह सूची का आख़िरी शबद है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Next Shabad | ਅਗਲਾ ਸ਼ਬਦ | अगला शबद |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Previous Shabad | ਪਿਛਲਾ ਸ਼ਬਦ | पिछला शबद |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Listen along | ਨਾਲ ਸੁਣੋ | साथ सुनें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Suggested | ਸੁਝਾਈ ਗਈ | सुझाई गई |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Suggested by matching the track title to this Shabad. It may be a different Shabad. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਸਿਰਲੇਖ ਦੇ ਮੇਲ ਤੋਂ ਸੁਝਾਈ ਗਈ ਹੈ। ਇਹ ਕਿਸੇ ਹੋਰ ਸ਼ਬਦ ਦੀ ਵੀ ਹੋ ਸਕਦੀ ਹੈ। | यह रिकॉर्डिंग शीर्षक के मेल से सुझाई गई है। यह किसी दूसरे शबद की भी हो सकती है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | No kirtan for this Shabad in the Library yet. | ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਅਜੇ ਇਸ ਸ਼ਬਦ ਦਾ ਕੀਰਤਨ ਨਹੀਂ ਹੈ। | लाइब्रेरी में अभी इस शबद का कीर्तन नहीं है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Paused | ਰੁਕਿਆ ਹੋਇਆ | रुका हुआ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Couldn't play. Tap to try again. | ਚੱਲ ਨਹੀਂ ਸਕਿਆ। ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰਨ ਲਈ ਦਬਾਓ। | चल नहीं सका। फिर कोशिश करने के लिए दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | The line being sung is highlighted. | ਜਿਹੜੀ ਤੁਕ ਗਾਈ ਜਾ ਰਹੀ ਹੈ, ਉਹ ਵੱਖਰੀ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ। | जो पंक्ति गाई जा रही है, वह अलग दिखाई जाती है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Auto-scroll | ਆਪੇ ਸਕਰੋਲ | अपने आप स्क्रोल |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Stop scroll | ਸਕਰੋਲ ਰੋਕੋ | स्क्रोल रोकें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Speed: 3 | ਰਫ਼ਤਾਰ: 3 | गति: 3 |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Speed: 3. Tap to change. | ਰਫ਼ਤਾਰ: 3। ਬਦਲਣ ਲਈ ਦਬਾਓ। | गति: 3। बदलने के लिए दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Very slow | ਬਹੁਤ ਹੌਲੀ | बहुत धीमी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Slow | ਹੌਲੀ | धीमी |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Medium | ਦਰਮਿਆਨੀ | मध्यम |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Fast | ਤੇਜ਼ | तेज़ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Very fast | ਬਹੁਤ ਤੇਜ਼ | बहुत तेज़ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Recording | ਰਿਕਾਰਡਿੰਗ | रिकॉर्डिंग |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Loading… | ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ… | खुल रहा है… |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Play 3 | 3 ਚਲਾਓ | 3 चलाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Pause 3 | 3 ਰੋਕੋ | 3 रोकें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Try playing 3 again | 3 ਚਲਾਉਣ ਦੀ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ | 3 चलाने की फिर कोशिश करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Tap a line to move the highlight to it. | ਕਿਸੇ ਤੁਕ ਨੂੰ ਵੱਖਰਾ ਦਿਖਾਉਣ ਲਈ ਉਸ ਨੂੰ ਦਬਾਓ। | किसी पंक्ति को अलग दिखाने के लिए उसे दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Your lists | ਤੁਹਾਡੀਆਂ ਸੂਚੀਆਂ | आपकी सूचियाँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | New list | ਨਵੀਂ ਸੂਚੀ | नई सूची |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Name of the new list | ਨਵੀਂ ਸੂਚੀ ਦਾ ਨਾਮ | नई सूची का नाम |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Type a name first. | ਪਹਿਲਾਂ ਨਾਮ ਲਿਖੋ। | पहले नाम लिखें। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Sunday kirtan | ਐਤਵਾਰ ਦਾ ਕੀਰਤਨ | रविवार का कीर्तन |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Create | ਬਣਾਓ | बनाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Rename | ਨਾਮ ਬਦਲੋ | नाम बदलें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Delete list | ਸੂਚੀ ਮਿਟਾਓ | सूची मिटाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Delete the list "3"? The Shabads stay in your other lists. | ਕੀ "3" ਸੂਚੀ ਮਿਟਾਉਣੀ ਹੈ? ਇਸ ਦੇ ਸ਼ਬਦ ਤੁਹਾਡੀਆਂ ਹੋਰ ਸੂਚੀਆਂ ਵਿੱਚ ਰਹਿਣਗੇ। | क्या "3" सूची मिटानी है? इसके शबद आपकी दूसरी सूचियों में रहेंगे। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Yes, delete | ਹਾਂ, ਮਿਟਾਓ | हाँ, मिटाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Cancel | ਰੱਦ ਕਰੋ | रद्द करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Done | ਹੋ ਗਿਆ | हो गया |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | No Shabads in this list yet. Open a Shabad and tap Add to a list. | ਇਸ ਸੂਚੀ ਵਿੱਚ ਅਜੇ ਕੋਈ ਸ਼ਬਦ ਨਹੀਂ ਹੈ। ਕੋਈ ਸ਼ਬਦ ਖੋਲ੍ਹੋ ਅਤੇ "ਸੂਚੀ ਵਿੱਚ ਜੋੜੋ" ਦਬਾਓ। | इस सूची में अभी कोई शबद नहीं है। कोई शबद खोलें और "सूची में जोड़ें" दबाएँ। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | This list is not on this phone any more. | ਇਹ ਸੂਚੀ ਹੁਣ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਨਹੀਂ ਹੈ। | यह सूची अब इस फ़ोन में नहीं है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | 3 Shabads | 3 ਸ਼ਬਦ | 3 शबद |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Move up | ਉੱਪਰ ਕਰੋ | ऊपर करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Move down | ਹੇਠਾਂ ਕਰੋ | नीचे करें |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Remove | ਹਟਾਓ | हटाएँ |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | This list is full. | ਇਹ ਸੂਚੀ ਭਰ ਗਈ ਹੈ। | यह सूची भर गई है। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Shabads in your lists open without internet. | ਤੁਹਾਡੀਆਂ ਸੂਚੀਆਂ ਦੇ ਸ਼ਬਦ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਖੁੱਲ੍ਹਦੇ ਹਨ। | आपकी सूचियों के शबद इंटरनेट के बिना खुलते हैं। |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | In 3 lists | 3 ਸੂਚੀਆਂ ਵਿੱਚ | 3 सूचियों में |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Add to which list? | ਕਿਸ ਸੂਚੀ ਵਿੱਚ ਜੋੜਨਾ ਹੈ? | किस सूची में जोड़ना है? |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Added to 3 | "3" ਵਿੱਚ ਜੋੜਿਆ ਗਿਆ | "3" में जोड़ा गया |
| src/pothi/translations.ts (Kirtan Pothi: finding, reading, playing along, lists; 3 and 4 stand for any name or number) (NEW DRAFT) | Removed from 3 | "3" ਵਿੱਚੋਂ ਹਟਾਇਆ ਗਿਆ | "3" में से हटाया गया |
| src/officiallinks/words.ts (Sidh Gosht, and Listen under an Ang) (NEW DRAFT) | Sidh Gosht | ਸਿਧ ਗੋਸਟਿ | सिध गोसटि |
| src/officiallinks/words.ts (Sidh Gosht, and Listen under an Ang) (NEW DRAFT) | The talk of Guru Nanak Dev Ji with the Siddhs, in Raag Ramkali, Ang 938 to 946. The words and their meanings are read from BaniDB in Punjabi, English and Hindi. | ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੀ ਸਿੱਧਾਂ ਨਾਲ ਗੋਸ਼ਟਿ, ਰਾਗ ਰਾਮਕਲੀ, ਅੰਗ ੯੩੮ ਤੋਂ ੯੪੬। ਸ਼ਬਦ ਅਤੇ ਅਰਥ ਬਾਣੀਡੀਬੀ ਤੋਂ ਪੰਜਾਬੀ, ਅੰਗਰੇਜ਼ੀ ਅਤੇ ਹਿੰਦੀ ਵਿੱਚ ਪੜ੍ਹੇ ਜਾਂਦੇ ਹਨ। | गुरु नानक देव जी की सिद्धों से गोसटि, राग रामकली, अंग 938 से 946। शब्द और अर्थ बानीडीबी से पंजाबी, अंग्रेज़ी और हिंदी में पढ़े जाते हैं। |
| src/officiallinks/words.ts (Sidh Gosht, and Listen under an Ang) (NEW DRAFT) | Read, Ang by Ang | ਅੰਗ ਅੰਗ ਕਰਕੇ ਪੜ੍ਹੋ | अंग-अंग करके पढ़ें |
| src/officiallinks/words.ts (Sidh Gosht, and Listen under an Ang) (NEW DRAFT) | Ang | ਅੰਗ | अंग |
| src/officiallinks/words.ts (Sidh Gosht, and Listen under an Ang) (NEW DRAFT) | Listen (SikhLive, official page) | ਸੁਣੋ (ਸਿੱਖਲਾਈਵ, ਅਧਿਕਾਰਤ ਪੰਨਾ) | सुनें (सिखलाइव, आधिकारिक पृष्ठ) |
| src/officiallinks/words.ts (Sidh Gosht, and Listen under an Ang) (NEW DRAFT) | The recordings are not loaded yet. | ਰਿਕਾਰਡਿੰਗਾਂ ਹਾਲੇ ਨਹੀਂ ਆਈਆਂ। | रिकॉर्डिंग अभी नहीं आई हैं। |
| src/officiallinks/words.ts (Sidh Gosht, and Listen under an Ang) (NEW DRAFT) | Listen (official page, opens in the app) | ਸੁਣੋ (ਅਧਿਕਾਰਤ ਪੰਨਾ, ਐਪ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ) | सुनें (आधिकारिक पृष्ठ, ऐप में खुलता है) |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Punjabi and Sikh Professionals | ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਪੇਸ਼ੇਵਰ | पंजाबी और सिख पेशेवर |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Advocates, doctors, accountants and more | ਵਕੀਲ, ਡਾਕਟਰ, ਅਕਾਊਂਟੈਂਟ ਅਤੇ ਹੋਰ | वकील, डॉक्टर, अकाउंटेंट और अन्य |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Find a Punjabi or Sikh professional by profession and city. Everyone listed has been looked at by us before showing, but we do not check their work or their papers. Please ask for their registration yourself. | ਪੇਸ਼ੇ ਅਤੇ ਸ਼ਹਿਰ ਨਾਲ ਪੰਜਾਬੀ ਜਾਂ ਸਿੱਖ ਪੇਸ਼ੇਵਰ ਲੱਭੋ। ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਹਰ ਨਾਂ ਸਾਡੇ ਵੱਲੋਂ ਵੇਖਿਆ ਜਾਂਦਾ ਹੈ, ਪਰ ਅਸੀਂ ਉਨ੍ਹਾਂ ਦੇ ਕੰਮ ਜਾਂ ਕਾਗਜ਼ਾਂ ਦੀ ਪੜਤਾਲ ਨਹੀਂ ਕਰਦੇ। ਕਿਰਪਾ ਕਰਕੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਆਪ ਪੁੱਛੋ। | पेशे और शहर से पंजाबी या सिख पेशेवर खोजें। दिखाने से पहले हर नाम हम देखते हैं, पर उनके काम या कागज़ों की जाँच नहीं करते। कृपया रजिस्ट्रेशन खुद पूछें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Search by name, city or profession | ਨਾਂ, ਸ਼ਹਿਰ ਜਾਂ ਪੇਸ਼ੇ ਨਾਲ ਲੱਭੋ | नाम, शहर या पेशे से खोजें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | All professions | ਸਾਰੇ ਪੇਸ਼ੇ | सभी पेशे |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | All cities | ਸਾਰੇ ਸ਼ਹਿਰ | सभी शहर |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | City | ਸ਼ਹਿਰ | शहर |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Profession | ਪੇਸ਼ਾ | पेशा |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Nobody is listed here yet. | ਇੱਥੇ ਅਜੇ ਕੋਈ ਨਹੀਂ ਹੈ। | यहाँ अभी कोई नहीं है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Nobody matches. Try other words, or choose all professions and all cities. | ਕੋਈ ਨਹੀਂ ਮਿਲਿਆ। ਹੋਰ ਸ਼ਬਦ ਲਿਖੋ, ਜਾਂ ਸਾਰੇ ਪੇਸ਼ੇ ਅਤੇ ਸਾਰੇ ਸ਼ਹਿਰ ਚੁਣੋ। | कोई नहीं मिला। दूसरे शब्द लिखें, या सभी पेशे और सभी शहर चुनें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Clear the search | ਖੋਜ ਸਾਫ਼ ਕਰੋ | खोज साफ़ करें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Show more | ਹੋਰ ਦਿਖਾਓ | और दिखाएँ |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | More names could not be loaded. Check the internet and try again. | ਹੋਰ ਨਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | और नाम लोड नहीं हो सके। इंटरनेट देखें और फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | The list could not be read. Check the internet and try again. | ਸੂਚੀ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | सूची पढ़ी नहीं जा सकी। इंटरनेट देखें और फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Try again | ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ | फिर कोशिश करें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | years of experience | ਸਾਲ ਦਾ ਤਜਰਬਾ | साल का अनुभव |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Languages | ਭਾਸ਼ਾਵਾਂ | भाषाएँ |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Copy the number | ਨੰਬਰ ਕਾਪੀ ਕਰੋ | नंबर कॉपी करें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Copied | ਕਾਪੀ ਹੋ ਗਿਆ | कॉपी हो गया |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Show phone | ਫ਼ੋਨ ਵੇਖੋ | फ़ोन देखें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | The number could not be read. Check the internet and try again. | ਨੰਬਰ ਪੜ੍ਹਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | नंबर पढ़ा नहीं जा सका। इंटरनेट देखें और फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | This person is not in the list any more. | ਇਹ ਨਾਂ ਹੁਣ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ ਹੈ। | यह नाम अब सूची में नहीं है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Too many tries just now. Please try again a little later. | ਇਸ ਵੇਲੇ ਬਹੁਤ ਵਾਰ ਕੋਸ਼ਿਸ਼ ਹੋ ਗਈ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | अभी बहुत बार कोशिश हो चुकी है। कृपया थोड़ी देर बाद फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | It could not be copied. You can select the number and copy it yourself. | ਕਾਪੀ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਤੁਸੀਂ ਨੰਬਰ ਚੁਣ ਕੇ ਆਪ ਕਾਪੀ ਕਰ ਸਕਦੇ ਹੋ। | कॉपी नहीं हो सका। आप नंबर चुनकर खुद कॉपी कर सकते हैं। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | List myself | ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰੋ | अपना नाम दर्ज करें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | List myself | ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰੋ | अपना नाम दर्ज करें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Nothing is shown until we have looked at it. Your registration number is only for us to check and is never shown to anyone. | ਸਾਡੇ ਵੇਖਣ ਤੋਂ ਪਹਿਲਾਂ ਕੁਝ ਵੀ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ। ਤੁਹਾਡਾ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਿਰਫ਼ ਸਾਡੀ ਜਾਂਚ ਲਈ ਹੈ ਅਤੇ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ। | हमारे देखने से पहले कुछ भी नहीं दिखाया जाता। आपका रजिस्ट्रेशन नंबर केवल हमारी जाँच के लिए है और किसी को नहीं दिखाया जाता। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Full name | ਪੂਰਾ ਨਾਂ | पूरा नाम |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Years of experience | ਤਜਰਬੇ ਦੇ ਸਾਲ | अनुभव के साल |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Phone number | ਫ਼ੋਨ ਨੰਬਰ | फ़ोन नंबर |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Registration number (bar council, medical council, ICAI and so on) | ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ (ਬਾਰ ਕੌਂਸਲ, ਮੈਡੀਕਲ ਕੌਂਸਲ, ICAI ਆਦਿ) | रजिस्ट्रेशन नंबर (बार काउंसिल, मेडिकल काउंसिल, ICAI आदि) |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | I agree that my name, profession, city, experience, languages and phone number can be seen by everyone who opens this list. | ਮੈਂ ਮੰਨਦਾ/ਮੰਨਦੀ ਹਾਂ ਕਿ ਮੇਰਾ ਨਾਂ, ਪੇਸ਼ਾ, ਸ਼ਹਿਰ, ਤਜਰਬਾ, ਭਾਸ਼ਾਵਾਂ ਅਤੇ ਫ਼ੋਨ ਨੰਬਰ ਸਭ ਨੂੰ ਦਿਖਾਏ ਜਾਣ। | मैं मानता/मानती हूँ कि मेरा नाम, पेशा, शहर, अनुभव, भाषाएँ और फ़ोन नंबर सबको दिखाए जाएँ। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Send | ਭੇਜੋ | भेजें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Sending | ਭੇਜ ਰਹੇ ਹਾਂ | भेज रहे हैं |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Enter a phone number with 7 to 15 digits (a + at the start is fine). | 7 ਤੋਂ 15 ਅੰਕਾਂ ਦਾ ਫ਼ੋਨ ਨੰਬਰ ਲਿਖੋ (ਸ਼ੁਰੂ ਵਿੱਚ + ਠੀਕ ਹੈ)। | 7 से 15 अंकों का फ़ोन नंबर लिखें (शुरू में + ठीक है)। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Write the years of experience as a number from 0 to 70. | ਤਜਰਬੇ ਦੇ ਸਾਲ 0 ਤੋਂ 70 ਤੱਕ ਅੰਕ ਵਿੱਚ ਲਿਖੋ। | अनुभव के साल 0 से 70 तक अंक में लिखें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Please tick the box to agree that everyone can see these details. | ਕਿਰਪਾ ਕਰਕੇ ਖ਼ਾਨੇ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ ਕਿ ਇਹ ਜਾਣਕਾਰੀ ਸਭ ਨੂੰ ਦਿਸ ਸਕਦੀ ਹੈ। | कृपया खाने पर निशान लगाएँ कि यह जानकारी सबको दिख सकती है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | You are already in the list, or waiting to be checked. To change your entry, open My entry on the phone that sent it. | ਤੁਹਾਡਾ ਨਾਂ ਪਹਿਲਾਂ ਹੀ ਸੂਚੀ ਵਿੱਚ ਹੈ ਜਾਂ ਜਾਂਚ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ। ਬਦਲਣ ਲਈ ਉਸ ਫ਼ੋਨ ਉੱਤੇ ਮੇਰਾ ਨਾਂ ਖੋਲ੍ਹੋ ਜਿਸ ਤੋਂ ਭੇਜਿਆ ਸੀ। | आपका नाम पहले से सूची में है या जाँच की प्रतीक्षा में है। बदलने के लिए उस फ़ोन पर मेरा नाम खोलें जिससे भेजा था। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Too many people are waiting to be checked. Please try again in a few days. | ਬਹੁਤ ਸਾਰੇ ਨਾਂ ਜਾਂਚ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਦਿਨਾਂ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | बहुत से नाम जाँच की प्रतीक्षा में हैं। कृपया कुछ दिनों बाद फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | My entry | ਮੇਰਾ ਨਾਂ | मेरा नाम |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | What you sent from this phone. You can change it or remove it here. A changed entry is checked again, and is hidden until then. | ਜੋ ਤੁਸੀਂ ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜਿਆ। ਤੁਸੀਂ ਇੱਥੇ ਇਸ ਨੂੰ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ। ਬਦਲੀ ਹੋਈ ਜਾਣਕਾਰੀ ਮੁੜ ਜਾਂਚੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਉਦੋਂ ਤੱਕ ਲੁਕੀ ਰਹਿੰਦੀ ਹੈ। | जो आपने इस फ़ोन से भेजा। आप यहाँ इसे बदल या हटा सकते हैं। बदली हुई जानकारी फिर से जाँची जाती है, और तब तक छिपी रहती है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | You have not listed yourself from this phone. | ਤੁਸੀਂ ਇਸ ਫ਼ੋਨ ਤੋਂ ਆਪਣਾ ਨਾਂ ਦਰਜ ਨਹੀਂ ਕੀਤਾ। | आपने इस फ़ोन से अपना नाम दर्ज नहीं किया है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Your entry could not be read. Check the internet and try again. | ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपकी जानकारी पढ़ी नहीं जा सकी। इंटरनेट देखें और फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | This phone keeps a private key for your entry. If you remove the app or clear its data, ask us with Send feedback to change or remove it. | ਇਹ ਫ਼ੋਨ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਲਈ ਇੱਕ ਨਿੱਜੀ ਕੁੰਜੀ ਰੱਖਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਐਪ ਹਟਾ ਦਿਓ ਜਾਂ ਉਸ ਦਾ ਡਾਟਾ ਮਿਟਾ ਦਿਓ, ਤਾਂ ਬਦਲਣ ਜਾਂ ਹਟਾਉਣ ਲਈ ਸੁਝਾਅ ਭੇਜੋ ਰਾਹੀਂ ਸਾਨੂੰ ਦੱਸੋ। | यह फ़ोन आपकी जानकारी के लिए एक निजी कुंजी रखता है। यदि आप ऐप हटा दें या उसका डेटा मिटा दें, तो बदलने या हटाने के लिए सुझाव भेजें से हमें बताएँ। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | This phone could not keep the key for your entry. To change or remove it later, ask us with Send feedback. | ਇਹ ਫ਼ੋਨ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਦੀ ਕੁੰਜੀ ਨਹੀਂ ਰੱਖ ਸਕਿਆ। ਬਾਅਦ ਵਿੱਚ ਬਦਲਣ ਜਾਂ ਹਟਾਉਣ ਲਈ ਸੁਝਾਅ ਭੇਜੋ ਰਾਹੀਂ ਸਾਨੂੰ ਦੱਸੋ। | यह फ़ोन आपकी जानकारी की कुंजी नहीं रख सका। बाद में बदलने या हटाने के लिए सुझाव भेजें से हमें बताएँ। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Waiting to be checked. Nobody sees it yet. | ਜਾਂਚ ਦੀ ਉਡੀਕ ਵਿੱਚ। ਅਜੇ ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਸਦਾ। | जाँच की प्रतीक्षा में। अभी किसी को नहीं दिखता। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | In the list. Everyone can see it. | ਸੂਚੀ ਵਿੱਚ ਹੈ। ਸਭ ਨੂੰ ਦਿਸਦਾ ਹੈ। | सूची में है। सबको दिखता है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Hidden by us. Nobody sees it. | ਅਸੀਂ ਲੁਕਾਇਆ ਹੈ। ਕਿਸੇ ਨੂੰ ਨਹੀਂ ਦਿਸਦਾ। | हमने छिपाया है। किसी को नहीं दिखता। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Not approved, so it is not shown. You can change it and send it again. | ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋਇਆ, ਇਸ ਲਈ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ। ਤੁਸੀਂ ਬਦਲ ਕੇ ਮੁੜ ਭੇਜ ਸਕਦੇ ਹੋ। | मंज़ूर नहीं हुआ, इसलिए नहीं दिखाया जाता। आप बदलकर फिर भेज सकते हैं। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | This entry is not there any more. | ਇਹ ਜਾਣਕਾਰੀ ਹੁਣ ਨਹੀਂ ਹੈ। | यह जानकारी अब नहीं है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Change | ਬਦਲੋ | बदलें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Remove my entry | ਮੇਰਾ ਨਾਂ ਹਟਾਓ | मेरा नाम हटाएँ |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Remove your entry for good? This cannot be undone. | ਕੀ ਤੁਹਾਡਾ ਨਾਂ ਹਮੇਸ਼ਾ ਲਈ ਹਟਾਉਣਾ ਹੈ? ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋ ਸਕਦਾ। | क्या आपका नाम हमेशा के लिए हटाना है? यह वापस नहीं हो सकता। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Yes, remove it | ਹਾਂ, ਹਟਾਓ | हाँ, हटाएँ |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Cancel | ਰਹਿਣ ਦਿਓ | रहने दें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Your entry has been removed. | ਤੁਹਾਡਾ ਨਾਂ ਹਟਾ ਦਿੱਤਾ ਗਿਆ ਹੈ। | आपका नाम हटा दिया गया है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | It could not be removed. Check the internet and try again. | ਹਟਾਇਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | हटाया नहीं जा सका। इंटरनेट देखें और फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Take it off this screen | ਇਸ ਸਕ੍ਰੀਨ ਤੋਂ ਹਟਾਓ | इस स्क्रीन से हटाएँ |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Change my entry | ਮੇਰੀ ਜਾਣਕਾਰੀ ਬਦਲੋ | मेरी जानकारी बदलें |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Your changes are with us and will be checked. Until then your entry is hidden. | ਤੁਹਾਡੀਆਂ ਤਬਦੀਲੀਆਂ ਸਾਡੇ ਕੋਲ ਹਨ ਅਤੇ ਜਾਂਚੀਆਂ ਜਾਣਗੀਆਂ। ਉਦੋਂ ਤੱਕ ਤੁਹਾਡਾ ਨਾਂ ਲੁਕਿਆ ਰਹੇਗਾ। | आपके बदलाव हमारे पास हैं और जाँचे जाएँगे। तब तक आपका नाम छिपा रहेगा। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Thank you. Your details are with us and will be checked before anyone sees them. | ਧੰਨਵਾਦ। ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਸਾਡੇ ਕੋਲ ਹੈ ਅਤੇ ਕਿਸੇ ਨੂੰ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂਚੀ ਜਾਵੇਗੀ। | धन्यवाद। आपकी जानकारी हमारे पास है और किसी को दिखाने से पहले जाँची जाएगी। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | It could not be sent. Check the details and the internet, then try again. | ਭੇਜੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਜਾਣਕਾਰੀ ਅਤੇ ਇੰਟਰਨੈੱਟ ਵੇਖ ਕੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | भेजी नहीं जा सकी। जानकारी और इंटरनेट देखकर फिर कोशिश करें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | Please fill in every box and choose a profession and a language. | ਕਿਰਪਾ ਕਰਕੇ ਹਰ ਖ਼ਾਨਾ ਭਰੋ ਅਤੇ ਪੇਸ਼ਾ ਤੇ ਭਾਸ਼ਾ ਚੁਣੋ। | कृपया हर खाना भरें और पेशा तथा भाषा चुनें। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | This section is not switched on yet. | ਇਹ ਭਾਗ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ। | यह भाग अभी चालू नहीं है। |
| src/professionals/logic.ts (Punjabi and Sikh Professionals) (NEW DRAFT) | This needs the internet. | ਇਸ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। | इसके लिए इंटरनेट चाहिए। |
| src/keyboard/logic.ts LANG_HINT_IN (the line under a box that takes three keypads) (NEW DRAFT) | Type in ਪੰਜਾਬੀ, English or हिन्दी | ਪੰਜਾਬੀ, ਅੰਗਰੇਜ਼ੀ ਜਾਂ हिन्दी ਵਿੱਚ ਲਿਖੋ | ਪੰਜਾਬੀ, अंग्रेज़ी या हिन्दी में लिखें |
| src/calendar/remindStrings.ts (what the website says about reminders while it is closed) (NEW DRAFT) | Reminders reach this browser even when this page is closed, once you allow notifications. You are asked when you add a reminder. The name and time of each reminder are then kept on the Sangat Saathi server so it can send them. | ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਦੇਣ ਤੋਂ ਬਾਅਦ, ਇਹ ਪੰਨਾ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਯਾਦ-ਦਹਾਨੀਆਂ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਤੱਕ ਪਹੁੰਚਦੀਆਂ ਹਨ। ਯਾਦ-ਦਹਾਨੀ ਜੋੜਨ ਵੇਲੇ ਤੁਹਾਡੇ ਤੋਂ ਇਜਾਜ਼ਤ ਮੰਗੀ ਜਾਂਦੀ ਹੈ। ਫਿਰ ਭੇਜਣ ਲਈ ਹਰ ਯਾਦ-ਦਹਾਨੀ ਦਾ ਨਾਂ ਅਤੇ ਸਮਾਂ ਸੰਗਤ ਸਾਥੀ ਸਰਵਰ ਤੇ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ। | सूचनाओं की अनुमति देने के बाद, यह पेज बंद होने पर भी रिमाइंडर इस ब्राउज़र तक पहुँचते हैं। रिमाइंडर जोड़ते समय आपसे अनुमति माँगी जाती है। फिर भेजने के लिए हर रिमाइंडर का नाम और समय संगत साथी सर्वर पर रखा जाता है। |
| src/calendar/remindStrings.ts (what the website says about reminders while it is closed) (NEW DRAFT) | Notifications are blocked for this website, so reminders show here only while this page is open. Allow them in the browser’s settings for this website, and reminders come even when this page is closed. | ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਸੂਚਨਾਵਾਂ ਰੋਕੀਆਂ ਹੋਈਆਂ ਹਨ, ਇਸ ਲਈ ਯਾਦ-ਦਹਾਨੀਆਂ ਸਿਰਫ਼ ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਣ ਤੇ ਦਿਖਦੀਆਂ ਹਨ। ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਪੰਨਾ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਯਾਦ-ਦਹਾਨੀਆਂ ਆਉਣਗੀਆਂ। | इस वेबसाइट के लिए सूचनाएँ रोकी हुई हैं, इसलिए रिमाइंडर केवल यह पेज खुला होने पर दिखते हैं। ब्राउज़र की सेटिंग में इस वेबसाइट के लिए अनुमति दें, फिर पेज बंद होने पर भी रिमाइंडर आएँगे। |
| src/calendar/remindStrings.ts (what the website says about reminders while it is closed) (NEW DRAFT) | Our server could not be reached just now, so for the moment reminders show only while this page is open. | ਇਸ ਵੇਲੇ ਸਾਡੇ ਸਰਵਰ ਤੱਕ ਪਹੁੰਚ ਨਹੀਂ ਹੋ ਸਕੀ, ਇਸ ਲਈ ਹਾਲੇ ਯਾਦ-ਦਹਾਨੀਆਂ ਸਿਰਫ਼ ਇਹ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਣ ਤੇ ਦਿਖਦੀਆਂ ਹਨ। | अभी हमारे सर्वर तक पहुँच नहीं हो सकी, इसलिए फ़िलहाल रिमाइंडर केवल यह पेज खुला होने पर दिखते हैं। |
| src/calendar/remindStrings.ts (what the website says about reminders while it is closed) (NEW DRAFT) | In a browser, a daily reminder at a fixed time shows only while Sangat Saathi is open in it. The Sangat Saathi app on your phone reminds you when it is closed too. | ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਤੈਅ ਸਮੇਂ ਦੀ ਰੋਜ਼ਾਨਾ ਯਾਦ-ਦਹਾਨੀ ਸਿਰਫ਼ ਉਦੋਂ ਦਿਖਦੀ ਹੈ ਜਦੋਂ ਉਸ ਵਿੱਚ ਸੰਗਤ ਸਾਥੀ ਖੁੱਲ੍ਹਾ ਹੋਵੇ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਸੰਗਤ ਸਾਥੀ ਐਪ ਬੰਦ ਹੋਣ ਤੇ ਵੀ ਯਾਦ ਕਰਵਾਉਂਦੀ ਹੈ। | ब्राउज़र में तय समय का रोज़ का रिमाइंडर केवल तब दिखता है जब उसमें संगत साथी खुला हो। आपके फ़ोन का संगत साथी ऐप बंद होने पर भी याद दिलाता है। |
| backend/alertwords.js (the notification itself; {name} is a paper, {n} and {m} are numbers) (NEW DRAFT) | {name}: {n} new stories | {name}: {n} ਨਵੀਆਂ ਖ਼ਬਰਾਂ | {name}: {n} नई ख़बरें |
| backend/alertwords.js (the notification itself; {name} is a paper, {n} and {m} are numbers) (NEW DRAFT) | {name} and {m} more: {n} new stories | {name} ਅਤੇ {m} ਹੋਰ: {n} ਨਵੀਆਂ ਖ਼ਬਰਾਂ | {name} और {m} अन्य: {n} नई ख़बरें |
| backend/alertwords.js (the notification itself; {name} is a paper, {n} and {m} are numbers) (NEW DRAFT) | Daily Hukamnama | ਰੋਜ਼ਾਨਾ ਹੁਕਮਨਾਮਾ | रोज़ का हुकमनामा |
| backend/alertwords.js (the notification itself; {name} is a paper, {n} and {m} are numbers) (NEW DRAFT) | Today's Hukamnama is ready to read. | ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹਨ ਲਈ ਤਿਆਰ ਹੈ। | आज का हुकमनामा पढ़ने के लिए तैयार है। |
| app/harmonium/glossary.tsx (Words) (NEW DRAFT) | Words in plain English | ਸੌਖੀ ਬੋਲੀ ਵਿੱਚ ਸ਼ਬਦਾਂ ਦੇ ਅਰਥ | सरल भाषा में शब्दों के अर्थ |
| app/harmonium/glossary.tsx (Words) (NEW DRAFT) | Every music word used in Start here, in the order you meet it. | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਵਿੱਚ ਵਰਤਿਆ ਹਰ ਸੰਗੀਤ ਦਾ ਸ਼ਬਦ, ਉਸੇ ਤਰਤੀਬ ਵਿੱਚ ਜਿਸ ਵਿੱਚ ਤੁਸੀਂ ਉਸ ਨੂੰ ਮਿਲਦੇ ਹੋ। | यहाँ से शुरू करें में आया हर संगीत का शब्द, उसी क्रम में जिसमें आप उससे मिलते हैं। |
| app/harmonium/glossary.tsx (Words) (NEW DRAFT) | The seven notes | ਸੱਤ ਸੁਰ | सात सुर |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Notation key | ਸੰਕੇਤਾਂ ਦੀ ਕੁੰਜੀ | संकेतों की कुंजी |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | This is the simple way sargam is written in Sangat Saathi. On the keys and in the lessons, komal notes are underlined, tivra Ma has a small line above, and a dot above or below a note means the high or low octave. | ਸੰਗਤ ਸਾਥੀ ਵਿੱਚ ਸਰਗਮ ਇਸ ਸੌਖੇ ਤਰੀਕੇ ਨਾਲ ਲਿਖੀ ਜਾਂਦੀ ਹੈ। ਕੁੰਜੀਆਂ ਉੱਤੇ ਅਤੇ ਸਬਕਾਂ ਵਿੱਚ ਕੋਮਲ ਸੁਰਾਂ ਦੇ ਹੇਠਾਂ ਲਕੀਰ ਹੁੰਦੀ ਹੈ, ਤੀਵਰ ਮਾ ਦੇ ਉੱਤੇ ਛੋਟੀ ਲਕੀਰ ਹੁੰਦੀ ਹੈ, ਅਤੇ ਸੁਰ ਦੇ ਉੱਤੇ ਜਾਂ ਹੇਠਾਂ ਬਿੰਦੀ ਦਾ ਮਤਲਬ ਉੱਚਾ ਜਾਂ ਨੀਵਾਂ ਸਪਤਕ ਹੈ। | संगत साथी में सरगम इस सरल तरीके से लिखी जाती है। कुंजियों पर और पाठों में कोमल सुरों के नीचे रेखा होती है, तीव्र म के ऊपर छोटी रेखा होती है, और सुर के ऊपर या नीचे बिंदु का मतलब ऊँचा या नीचा सप्तक है। |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Signs | ਨਿਸ਼ਾਨ | चिह्न |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | The twelve notes from Sa | ਸਾ ਤੋਂ ਬਾਰਾਂ ਸੁਰ | सा से बारह सुर |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Example | ਮਿਸਾਲ | उदाहरण |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Sa, Re, Ga held for two beats, Ma for two beats, Pa, a rest, low Ni, Sa and high Sa. | ਸਾ, ਰੇ, ਗਾ ਦੋ ਮਾਤਰਾਂ ਲਈ ਟਿਕਾਇਆ, ਮਾ ਦੋ ਮਾਤਰਾਂ ਲਈ, ਪਾ, ਇੱਕ ਠਹਿਰਾਅ, ਨੀਵਾਂ ਨੀ, ਸਾ ਅਤੇ ਉੱਚਾ ਸਾ। | सा, रे, ग दो मात्राओं तक रोका, म दो मात्राओं तक, प, एक विराम, नीचा नि, सा और ऊँचा सा। |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | komal {name} | ਕੋਮਲ {name} | कोमल {name} |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | tivra {name} | ਤੀਵਰ {name} | तीव्र {name} |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | {name} (home) | {name} (ਘਰ) | {name} (घर) |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | {name} (never komal or tivra) | {name} (ਕਦੇ ਕੋਮਲ ਜਾਂ ਤੀਵਰ ਨਹੀਂ) | {name} (कभी कोमल या तीव्र नहीं) |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | {n} key above Sa | ਸਾ ਤੋਂ {n} ਕੁੰਜੀ ਉੱਪਰ | सा से {n} कुंजी ऊपर |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | {n} keys above Sa | ਸਾ ਤੋਂ {n} ਕੁੰਜੀਆਂ ਉੱਪਰ | सा से {n} कुंजियाँ ऊपर |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Sa Re Ga Ma Pa Dha Ni (shuddh, the natural notes, white keys when Sa is C) | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ (ਸ਼ੁੱਧ, ਕੁਦਰਤੀ ਸੁਰ, ਜਦੋਂ ਸਾ C ਹੋਵੇ ਤਾਂ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ) | सा रे ग म प ध नि (शुद्ध, प्राकृतिक सुर, जब सा C हो तो सफ़ेद कुंजियाँ) |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Komal (soft) Re, Ga, Dha and Ni, one key lower. Shown underlined on the keys. | ਕੋਮਲ (ਨਰਮ) ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ, ਇੱਕ ਕੁੰਜੀ ਹੇਠਾਂ। ਕੁੰਜੀਆਂ ਉੱਤੇ ਹੇਠਾਂ ਲਕੀਰ ਨਾਲ ਦਿਖਾਏ ਜਾਂਦੇ ਹਨ। | कोमल (नरम) रे, ग, ध और नि, एक कुंजी नीचे। कुंजियों पर नीचे रेखा के साथ दिखाए जाते हैं। |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Tivra (sharp) Ma, one key higher than Ma. Shown with a mark above. | ਤੀਵਰ (ਤਿੱਖਾ) ਮਾ, ਮਾ ਤੋਂ ਇੱਕ ਕੁੰਜੀ ਉੱਪਰ। ਉੱਤੇ ਇੱਕ ਨਿਸ਼ਾਨ ਨਾਲ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ। | तीव्र (तीखा) म, म से एक कुंजी ऊपर। ऊपर एक निशान के साथ दिखाया जाता है। |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | High octave (taar saptak): add a ' after the note | ਉੱਚਾ ਸਪਤਕ (ਤਾਰ ਸਪਤਕ): ਸੁਰ ਦੇ ਬਾਅਦ ' ਲਗਾਓ | ऊँचा सप्तक (तार सप्तक): सुर के बाद ' लगाएँ |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Low octave (mandra saptak): add a , after the note | ਨੀਵਾਂ ਸਪਤਕ (ਮੰਦਰ ਸਪਤਕ): ਸੁਰ ਦੇ ਬਾਅਦ , ਲਗਾਓ | नीचा सप्तक (मंद्र सप्तक): सुर के बाद , लगाएँ |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | How many beats the note lasts (1 if not written) | ਸੁਰ ਕਿੰਨੀਆਂ ਮਾਤਰਾਂ ਚੱਲਦਾ ਹੈ (ਨਾ ਲਿਖਿਆ ਹੋਵੇ ਤਾਂ 1) | सुर कितनी मात्राओं तक चलता है (न लिखा हो तो 1) |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Hold the note before it for one more beat | ਇਸ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲੇ ਸੁਰ ਨੂੰ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਓ | इससे पहले वाले सुर को एक मात्रा और रोकें |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Rest: one beat of silence (_:2 for two) | ਠਹਿਰਾਅ: ਇੱਕ ਮਾਤਰਾ ਦੀ ਚੁੱਪ (ਦੋ ਲਈ _:2) | विराम: एक मात्रा का मौन (दो के लिए _:2) |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | A chord: these keys together | ਕੌਰਡ: ਇਹ ਕੁੰਜੀਆਂ ਇਕੱਠੀਆਂ | कॉर्ड: ये कुंजियाँ एक साथ |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Bar line and end line (only for reading; they take no time) | ਬਾਰ ਲਕੀਰ ਅਤੇ ਅੰਤ ਲਕੀਰ (ਸਿਰਫ਼ ਪੜ੍ਹਨ ਲਈ; ਇਹ ਕੋਈ ਸਮਾਂ ਨਹੀਂ ਲੈਂਦੀਆਂ) | बार रेखा और अंत रेखा (सिर्फ़ पढ़ने के लिए; ये कोई समय नहीं लेतीं) |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | apostrophe | ਅਪੌਸਟ੍ਰਫ਼ੀ | एपॉस्ट्रॉफ़ी |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | comma | ਕੌਮਾ | अल्पविराम |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Harmonium | ਹਾਰਮੋਨੀਅਮ | हारमोनियम |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Record (on this phone only) | ਰਿਕਾਰਡ ਕਰੋ (ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ) | रिकॉर्ड करें (केवल इसी फ़ोन में) |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Records the keys you press and their timing, not the microphone. If you leave this page, what you have played is saved. Recordings stay on this phone and are never uploaded. Delete them any time. | ਇਹ ਤੁਹਾਡੀਆਂ ਦਬਾਈਆਂ ਕੁੰਜੀਆਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦਾ ਸਮਾਂ ਰਿਕਾਰਡ ਕਰਦਾ ਹੈ, ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ। ਜੇ ਤੁਸੀਂ ਇਹ ਪੰਨਾ ਛੱਡੋ, ਤਾਂ ਜੋ ਵਜਾਇਆ ਹੈ ਉਹ ਸਾਂਭਿਆ ਜਾਂਦਾ ਹੈ। ਰਿਕਾਰਡਿੰਗਾਂ ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੀਆਂ ਹਨ ਅਤੇ ਕਦੇ ਅੱਪਲੋਡ ਨਹੀਂ ਹੁੰਦੀਆਂ। ਇਨ੍ਹਾਂ ਨੂੰ ਕਦੇ ਵੀ ਮਿਟਾ ਸਕਦੇ ਹੋ। | यह आपकी दबाई कुंजियाँ और उनका समय रिकॉर्ड करता है, माइक्रोफ़ोन नहीं। अगर आप यह पन्ना छोड़ें, तो जो बजाया है वह सहेजा जाता है। रिकॉर्डिंग इसी फ़ोन में रहती हैं और कभी अपलोड नहीं होतीं। इन्हें कभी भी मिटा सकते हैं। |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Recording {time} (up to {n} minutes) | ਰਿਕਾਰਡਿੰਗ {time} ({n} ਮਿੰਟ ਤੱਕ) | रिकॉर्डिंग {time} ({n} मिनट तक) |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Nothing was played, so nothing was saved. | ਕੁਝ ਨਹੀਂ ਵਜਾਇਆ ਗਿਆ, ਇਸ ਲਈ ਕੁਝ ਨਹੀਂ ਸਾਂਭਿਆ ਗਿਆ। | कुछ नहीं बजाया गया, इसलिए कुछ नहीं सहेजा गया। |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Saved: {name} | ਸਾਂਭਿਆ ਗਿਆ: {name} | सहेजा गया: {name} |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Stop and save | ਰੋਕੋ ਅਤੇ ਸਾਂਭੋ | रोकें और सहेजें |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Full: {n} saved, delete one first | ਭਰ ਗਿਆ: {n} ਸਾਂਭੀਆਂ ਹਨ, ਪਹਿਲਾਂ ਇੱਕ ਮਿਟਾਓ | भर गया: {n} सहेजी हैं, पहले एक मिटाएँ |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Start recording | ਰਿਕਾਰਡਿੰਗ ਸ਼ੁਰੂ ਕਰੋ | रिकॉर्डिंग शुरू करें |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Practice {n} ({date}) | ਅਭਿਆਸ {n} ({date}) | अभ्यास {n} ({date}) |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | {time} · {n} notes | {time} · {n} ਸੁਰ | {time} · {n} सुर |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Play | ਵਜਾਓ | बजाएँ |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Play {name} | {name} ਵਜਾਓ | {name} बजाएँ |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Stop {name} | {name} ਰੋਕੋ | {name} रोकें |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Delete | ਮਿਟਾਓ | मिटाएँ |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Delete {name} | {name} ਮਿਟਾਓ | {name} मिटाएँ |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Delete all {n} recordings from this phone? This cannot be undone. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਸਾਰੀਆਂ {n} ਰਿਕਾਰਡਿੰਗਾਂ ਮਿਟਾਉਣੀਆਂ ਹਨ? ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋ ਸਕਦਾ। | क्या इस फ़ोन से सभी {n} रिकॉर्डिंग मिटानी हैं? यह वापस नहीं हो सकता। |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Delete "{name}" from this phone? This cannot be undone. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ "{name}" ਮਿਟਾਉਣੀ ਹੈ? ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋ ਸਕਦਾ। | क्या इस फ़ोन से "{name}" मिटानी है? यह वापस नहीं हो सकता। |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | this recording | ਇਹ ਰਿਕਾਰਡਿੰਗ | यह रिकॉर्डिंग |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Keep | ਰੱਖੋ | रखें |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Delete all recordings | ਸਾਰੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਮਿਟਾਓ | सभी रिकॉर्डिंग मिटाएँ |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Lesson | ਸਬਕ | पाठ |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | This lesson is not available. | ਇਹ ਸਬਕ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। | यह पाठ उपलब्ध नहीं है। |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | This practice opens when you reach {chapter} in Start here. Earlier chapters always stay open. | ਇਹ ਅਭਿਆਸ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਵਿੱਚ {chapter} ਤੱਕ ਪਹੁੰਚਦੇ ਹੋ। ਪਹਿਲੇ ਅਧਿਆਇ ਹਮੇਸ਼ਾ ਖੁੱਲ੍ਹੇ ਰਹਿੰਦੇ ਹਨ। | यह अभ्यास तब खुलता है जब आप यहाँ से शुरू करें में {chapter} तक पहुँचते हैं। पहले के अध्याय हमेशा खुले रहते हैं। |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | {chapter} practice · {done} of {total} steps done | {chapter} ਦਾ ਅਭਿਆਸ · {total} ਵਿੱਚੋਂ {done} ਕਦਮ ਪੂਰੇ | {chapter} का अभ्यास · {total} में से {done} कदम पूरे |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Three chords to try | ਅਜ਼ਮਾਉਣ ਲਈ ਤਿੰਨ ਕੌਰਡ | आज़माने के लिए तीन कॉर्ड |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Sa + Ga + Pa (bright, home) | ਸਾ + ਗਾ + ਪਾ (ਚਮਕਦਾਰ, ਘਰ) | सा + ग + प (उजला, घर) |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Ma + Dha + high Sa (moving away) | ਮਾ + ਧਾ + ਉੱਚਾ ਸਾ (ਦੂਰ ਜਾਂਦਾ) | म + ध + ऊँचा सा (दूर जाता) |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Pa + Ni + high Re (leaning back towards Sa) | ਪਾ + ਨੀ + ਉੱਚਾ ਰੇ (ਵਾਪਸ ਸਾ ਵੱਲ ਝੁਕਦਾ) | प + नि + ऊँचा रे (वापस सा की ओर झुकता) |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Open the notation key | ਸੁਰਲਿਪੀ ਦੀ ਕੁੰਜੀ ਖੋਲ੍ਹੋ | स्वरलिपि की कुंजी खोलें |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Play freely and record | ਖੁੱਲ੍ਹ ਕੇ ਵਜਾਓ ਅਤੇ ਰਿਕਾਰਡ ਕਰੋ | खुलकर बजाएँ और रिकॉर्ड करें |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Practice pieces ({done} of {total} played through) | ਅਭਿਆਸ ਦੀਆਂ ਰਚਨਾਵਾਂ ({total} ਵਿੱਚੋਂ {done} ਪੂਰੀਆਂ ਵਜਾਈਆਂ) | अभ्यास की रचनाएँ ({total} में से {done} पूरी बजाईं) |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | To finish this lesson ({done} of {total}) | ਇਹ ਸਬਕ ਪੂਰਾ ਕਰਨ ਲਈ ({total} ਵਿੱਚੋਂ {done}) | यह पाठ पूरा करने के लिए ({total} में से {done}) |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Extra practice | ਵਾਧੂ ਅਭਿਆਸ | अतिरिक्त अभ्यास |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | The steps for {chapter} are in Start here. Practice pieces are extra: play them whenever you like. | {chapter} ਦੇ ਕਦਮ ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਵਿੱਚ ਹਨ। ਅਭਿਆਸ ਦੀਆਂ ਰਚਨਾਵਾਂ ਵਾਧੂ ਹਨ: ਜਦੋਂ ਮਰਜ਼ੀ ਵਜਾਓ। | {chapter} के कदम यहाँ से शुरू करें में हैं। अभ्यास की रचनाएँ अतिरिक्त हैं: जब चाहें बजाएँ। |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Practice pieces are extra: play them whenever you like, as often as you like. | ਅਭਿਆਸ ਦੀਆਂ ਰਚਨਾਵਾਂ ਵਾਧੂ ਹਨ: ਜਦੋਂ ਮਰਜ਼ੀ ਅਤੇ ਜਿੰਨੀ ਵਾਰ ਮਰਜ਼ੀ ਵਜਾਓ। | अभ्यास की रचनाएँ अतिरिक्त हैं: जब चाहें और जितनी बार चाहें बजाएँ। |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Start here: step {n}, {title} | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ: ਕਦਮ {n}, {title} | यहाँ से शुरू करें: कदम {n}, {title} |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Practice melody | ਅਭਿਆਸ ਦੀ ਧੁਨ | अभ्यास की धुन |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Tune | ਧੁਨ | धुन |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Exercise | ਅਭਿਆਸ | अभ्यास |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Played through. | ਪੂਰਾ ਵਜਾਇਆ। | पूरा बजाया। |
| app/harmonium/lesson.tsx (a chapter's practice) (NEW DRAFT) | Not played yet. | ਹਾਲੇ ਨਹੀਂ ਵਜਾਇਆ। | अभी नहीं बजाया। |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Tunes | ਧੁਨਾਂ | धुनें |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Alankars | ਅਲੰਕਾਰ | अलंकार |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Fingers and scales | ਉਂਗਲਾਂ ਅਤੇ ਸਕੇਲ | उँगलियाँ और स्केल |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Reading and rhythm | ਪੜ੍ਹਨਾ ਅਤੇ ਲੈਅ | पढ़ना और लय |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Komal and tivra | ਕੋਮਲ ਅਤੇ ਤੀਵਰ | कोमल और तीव्र |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Singing and chords | ਗਾਉਣਾ ਅਤੇ ਕੌਰਡ | गाना और कॉर्ड |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Practice melodies | ਅਭਿਆਸ ਦੀਆਂ ਧੁਨਾਂ | अभ्यास की धुनें |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Exercises and practice melodies | ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਦੀਆਂ ਧੁਨਾਂ | अभ्यास और अभ्यास की धुनें |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Exercises and tunes | ਅਭਿਆਸ ਅਤੇ ਧੁਨਾਂ | अभ्यास और धुनें |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Everything here is open, whichever step you are on. The exercises and practice melodies were written for this app to train the fingers and the ear. They are not shabads. | ਇੱਥੇ ਸਭ ਕੁਝ ਖੁੱਲ੍ਹਾ ਹੈ, ਤੁਸੀਂ ਭਾਵੇਂ ਕਿਸੇ ਵੀ ਕਦਮ ਉੱਤੇ ਹੋਵੋ। ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਦੀਆਂ ਧੁਨਾਂ ਉਂਗਲਾਂ ਅਤੇ ਕੰਨ ਦੀ ਸਿਖਲਾਈ ਲਈ ਇਸ ਐਪ ਵਾਸਤੇ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ। ਇਹ ਸ਼ਬਦ ਨਹੀਂ ਹਨ। | यहाँ सब कुछ खुला है, आप चाहे किसी भी कदम पर हों। अभ्यास और अभ्यास की धुनें उँगलियों और कान के प्रशिक्षण के लिए इस ऐप के लिए लिखी गई हैं। ये शबद नहीं हैं। |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Everything here is open, whichever lesson you are on. All exercises and tunes were written for this app. | ਇੱਥੇ ਸਭ ਕੁਝ ਖੁੱਲ੍ਹਾ ਹੈ, ਤੁਸੀਂ ਭਾਵੇਂ ਕਿਸੇ ਵੀ ਸਬਕ ਉੱਤੇ ਹੋਵੋ। ਸਾਰੇ ਅਭਿਆਸ ਅਤੇ ਧੁਨਾਂ ਇਸ ਐਪ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ। | यहाँ सब कुछ खुला है, आप चाहे किसी भी पाठ पर हों। सभी अभ्यास और धुनें इस ऐप के लिए लिखी गई हैं। |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | {title}, lesson {lesson}. {state} | {title}, ਸਬਕ {lesson}। {state} | {title}, पाठ {lesson}। {state} |
| app/harmonium/practice.tsx (Exercises and tunes) (NEW DRAFT) | Nothing in this group yet. | ਇਸ ਹਿੱਸੇ ਵਿੱਚ ਹਾਲੇ ਕੁਝ ਨਹੀਂ। | इस समूह में अभी कुछ नहीं। |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Practice | ਅਭਿਆਸ | अभ्यास |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Waiting | ਉਡੀਕ | प्रतीक्षा |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Slow | ਹੌਲੀ | धीमा |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | {label} mode | {label} ਢੰਗ | {label} तरीका |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | {name} ({n} beats) | {name} ({n} ਮਾਤਰਾਂ) | {name} ({n} मात्राएँ) |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | {n} beats/min | {n} ਮਾਤਰਾਂ/ਮਿੰਟ | {n} मात्राएँ/मिनट |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | played through | ਪੂਰਾ ਵਜਾਇਆ | पूरा बजाया |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Watch the light and listen. Then play it yourself. | ਰੌਸ਼ਨੀ ਵੇਖੋ ਅਤੇ ਸੁਣੋ। ਫਿਰ ਆਪ ਵਜਾਓ। | रोशनी देखें और सुनें। फिर खुद बजाएँ। |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Get ready: {n} | ਤਿਆਰ ਹੋਵੋ: {n} | तैयार हों: {n} |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Play along with the beat at {bpm} beats a minute. Half a beat early or late is fine. | {bpm} ਮਾਤਰਾਂ ਪ੍ਰਤੀ ਮਿੰਟ ਦੀ ਤਾਲ ਨਾਲ ਵਜਾਓ। ਅੱਧੀ ਮਾਤਰਾ ਪਹਿਲਾਂ ਜਾਂ ਬਾਅਦ ਠੀਕ ਹੈ। | {bpm} मात्राएँ प्रति मिनट की ताल के साथ बजाएँ। आधी मात्रा पहले या बाद में ठीक है। |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | The light shows the next key and waits for you. | ਰੌਸ਼ਨੀ ਅਗਲੀ ਕੁੰਜੀ ਦਿਖਾਉਂਦੀ ਹੈ ਅਤੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | रोशनी अगली कुंजी दिखाती है और आपकी प्रतीक्षा करती है। |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | {a} of {b} notes near the beat. | {b} ਵਿੱਚੋਂ {a} ਸੁਰ ਤਾਲ ਦੇ ਨੇੜੇ। | {b} में से {a} सुर ताल के पास। |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Play again | ਦੁਬਾਰਾ ਵਜਾਓ | फिर से बजाएँ |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Back to {name} | {name} ਤੇ ਵਾਪਸ | {name} पर वापस |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | Back to the shabad | ਸ਼ਬਦ ਤੇ ਵਾਪਸ | शबद पर वापस |
| app/harmonium/play.tsx (one piece) (NEW DRAFT) | {a} of {b} notes played | {b} ਵਿੱਚੋਂ {a} ਸੁਰ ਵਜਾਏ | {b} में से {a} सुर बजाए |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Practice what I missed | ਜੋ ਰਹਿ ਗਿਆ ਉਸ ਦਾ ਅਭਿਆਸ | जो छूट गया उसका अभ्यास |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Notes that needed a hint in Start here are saved here, on this phone unless you save online. Play each one right and it comes off the list. | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਵਿੱਚ ਜਿਨ੍ਹਾਂ ਸੁਰਾਂ ਨੂੰ ਸੰਕੇਤ ਦੀ ਲੋੜ ਪਈ, ਉਹ ਇੱਥੇ ਸਾਂਭੇ ਜਾਂਦੇ ਹਨ, ਇਸ ਫ਼ੋਨ ਵਿੱਚ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ। ਹਰ ਇੱਕ ਨੂੰ ਸਹੀ ਵਜਾਓ ਤਾਂ ਉਹ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟ ਜਾਂਦਾ ਹੈ। | यहाँ से शुरू करें में जिन सुरों को संकेत की ज़रूरत पड़ी, वे यहाँ सहेजे जाते हैं, इसी फ़ोन में, जब तक आप ऑनलाइन न सहेजें। हर एक को सही बजाएँ तो वह सूची से हट जाता है। |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Notes | ਸੁਰ | सुर |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Practise these notes | ਇਨ੍ਹਾਂ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ ਕਰੋ | इन सुरों का अभ्यास करें |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Steps to try again | ਦੁਬਾਰਾ ਅਜ਼ਮਾਉਣ ਵਾਲੇ ਕਦਮ | फिर से आज़माने वाले कदम |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Step {n}, {title}. Try it again. | ਕਦਮ {n}, {title}। ਇਸ ਨੂੰ ਦੁਬਾਰਾ ਅਜ਼ਮਾਓ। | कदम {n}, {title}। इसे फिर से आज़माएँ। |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Step {n}: {title} | ਕਦਮ {n}: {title} | कदम {n}: {title} |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | A step leaves this list when you play it through with no slips. | ਕੋਈ ਕਦਮ ਇਸ ਸੂਚੀ ਵਿੱਚੋਂ ਉਦੋਂ ਹਟਦਾ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਉਸ ਨੂੰ ਬਿਨਾਂ ਗ਼ਲਤੀ ਪੂਰਾ ਵਜਾਉਂਦੇ ਹੋ। | कोई कदम इस सूची से तब हटता है जब आप उसे बिना गलती पूरा बजाते हैं। |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Clear this list? Your Start here progress is kept. | ਕੀ ਇਹ ਸੂਚੀ ਖ਼ਾਲੀ ਕਰਨੀ ਹੈ? ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਦੀ ਤੁਹਾਡੀ ਤਰੱਕੀ ਰੱਖੀ ਰਹੇਗੀ। | क्या यह सूची खाली करनी है? यहाँ से शुरू करें में आपकी प्रगति बनी रहेगी। |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Clear | ਖ਼ਾਲੀ ਕਰੋ | खाली करें |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Keep it | ਰੱਖੋ | रखें |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Clear this list | ਇਹ ਸੂਚੀ ਖ਼ਾਲੀ ਕਰੋ | यह सूची खाली करें |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Nothing to practise right now. | ਇਸ ਵੇਲੇ ਅਭਿਆਸ ਲਈ ਕੁਝ ਨਹੀਂ। | अभी अभ्यास के लिए कुछ नहीं। |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | When a note needs a hint in Start here, it is saved here so you can come back to it. | ਜਦੋਂ ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਵਿੱਚ ਕਿਸੇ ਸੁਰ ਨੂੰ ਸੰਕੇਤ ਦੀ ਲੋੜ ਪੈਂਦੀ ਹੈ, ਉਹ ਇੱਥੇ ਸਾਂਭਿਆ ਜਾਂਦਾ ਹੈ ਤਾਂ ਜੋ ਤੁਸੀਂ ਉਸ ਕੋਲ ਵਾਪਸ ਆ ਸਕੋ। | जब यहाँ से शुरू करें में किसी सुर को संकेत की ज़रूरत पड़ती है, वह यहाँ सहेजा जाता है ताकि आप उस पर वापस आ सकें। |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Practise again | ਦੁਬਾਰਾ ਅਭਿਆਸ ਕਰੋ | फिर से अभ्यास करें |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Note {n} of {total} | {total} ਵਿੱਚੋਂ ਸੁਰ {n} | {total} में से सुर {n} |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Play {name}: the glowing key | {name} ਵਜਾਓ: ਚਮਕਦੀ ਕੁੰਜੀ | {name} बजाएँ: चमकती कुंजी |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Playing... | ਵੱਜ ਰਿਹਾ ਹੈ... | बज रहा है... |
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Hear it | ਸੁਣੋ | सुनें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Shabad | ਸ਼ਬਦ | शबद |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | This shabad is not available any more. | ਇਹ ਸ਼ਬਦ ਹੁਣ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। | यह शबद अब उपलब्ध नहीं है। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | All shabads | ਸਾਰੇ ਸ਼ਬਦ | सभी शबद |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Raag {name} | ਰਾਗ {name} | राग {name} |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Sung by {name} | {name} ਵੱਲੋਂ ਗਾਇਆ | {name} द्वारा गाया |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | {n} recordings in the Library | ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ {n} ਰਿਕਾਰਡਿੰਗਾਂ | लाइब्रेरी में {n} रिकॉर्डिंग |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | {n} beats a minute | {n} ਮਾਤਰਾਂ ਪ੍ਰਤੀ ਮਿੰਟ | {n} मात्राएँ प्रति मिनट |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | In this recording the ragi's Sa is about {sa}. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਰਾਗੀ ਦਾ ਸਾ ਲਗਭਗ {sa} ਹੈ। | इस रिकॉर्डिंग में रागी का सा लगभग {sa} है। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Your harmonium is set to the same Sa, so the keys fit the recording (a ragi tunes by ear, so it can sit a little between two keys). | ਤੁਹਾਡਾ ਹਾਰਮੋਨੀਅਮ ਉਸੇ ਸਾ ਉੱਤੇ ਹੈ, ਇਸ ਲਈ ਕੁੰਜੀਆਂ ਰਿਕਾਰਡਿੰਗ ਨਾਲ ਮਿਲਦੀਆਂ ਹਨ (ਰਾਗੀ ਕੰਨ ਨਾਲ ਸੁਰ ਮਿਲਾਉਂਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਦੋ ਕੁੰਜੀਆਂ ਦੇ ਵਿਚਕਾਰ ਵੀ ਹੋ ਸਕਦਾ ਹੈ)। | आपका हारमोनियम उसी सा पर है, इसलिए कुंजियाँ रिकॉर्डिंग से मिलती हैं (रागी कान से सुर मिलाता है, इसलिए यह दो कुंजियों के बीच भी हो सकता है)। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Your harmonium's Sa is {sa}. The fingering is the same either way; set it to the ragi's Sa to play along with the recording. | ਤੁਹਾਡੇ ਹਾਰਮੋਨੀਅਮ ਦਾ ਸਾ {sa} ਹੈ। ਉਂਗਲਾਂ ਦੋਵੇਂ ਤਰ੍ਹਾਂ ਇੱਕੋ ਜਿਹੀਆਂ ਹਨ; ਰਿਕਾਰਡਿੰਗ ਨਾਲ ਵਜਾਉਣ ਲਈ ਇਸ ਨੂੰ ਰਾਗੀ ਦੇ ਸਾ ਉੱਤੇ ਕਰੋ। | आपके हारमोनियम का सा {sa} है। उँगलियाँ दोनों तरह एक जैसी हैं; रिकॉर्डिंग के साथ बजाने के लिए इसे रागी के सा पर करें। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Set my Sa to {name} | ਮੇਰਾ ਸਾ {name} ਕਰੋ | मेरा सा {name} करें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Practise the whole shabad | ਪੂਰੇ ਸ਼ਬਦ ਦਾ ਅਭਿਆਸ ਕਰੋ | पूरे शबद का अभ्यास करें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Line by line | ਤੁਕ-ਦਰ-ਤੁਕ | पंक्ति-दर-पंक्ति |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Hear the ragi sing a line, then practise it. The rahao is the line the ragi comes back to. | ਰਾਗੀ ਨੂੰ ਇੱਕ ਤੁਕ ਗਾਉਂਦਿਆਂ ਸੁਣੋ, ਫਿਰ ਉਸ ਦਾ ਅਭਿਆਸ ਕਰੋ। ਰਹਾਉ ਉਹ ਤੁਕ ਹੈ ਜਿਸ ਉੱਤੇ ਰਾਗੀ ਮੁੜ-ਮੁੜ ਆਉਂਦਾ ਹੈ। | रागी को एक पंक्ति गाते सुनें, फिर उसका अभ्यास करें। रहाउ वह पंक्ति है जिस पर रागी बार-बार लौटता है। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Offline: hearing the ragi needs the internet. Practising works offline. | ਆਫ਼ਲਾਈਨ: ਰਾਗੀ ਨੂੰ ਸੁਣਨ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। ਅਭਿਆਸ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਚੱਲਦਾ ਹੈ। | ऑफ़लाइन: रागी को सुनने के लिए इंटरनेट चाहिए। अभ्यास बिना इंटरनेट चलता है। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Line {n} | ਤੁਕ {n} | पंक्ति {n} |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | rahao | ਰਹਾਉ | रहाउ |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Played through | ਪੂਰਾ ਵਜਾਇਆ | पूरा बजाया |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | The ragi sings this line a little differently each time, so these notes are less sure. | ਰਾਗੀ ਇਹ ਤੁਕ ਹਰ ਵਾਰ ਥੋੜ੍ਹੀ ਵੱਖਰੀ ਗਾਉਂਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਸੁਰ ਘੱਟ ਪੱਕੇ ਹਨ। | रागी यह पंक्ति हर बार थोड़ी अलग गाता है, इसलिए ये सुर कम पक्के हैं। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Loading the recording | ਰਿਕਾਰਡਿੰਗ ਲੋਡ ਹੋ ਰਹੀ ਹੈ | रिकॉर्डिंग लोड हो रही है |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Hear the ragi | ਰਾਗੀ ਨੂੰ ਸੁਣੋ | रागी को सुनें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Stop line {n} | ਤੁਕ {n} ਰੋਕੋ | पंक्ति {n} रोकें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Hear the ragi sing line {n} | ਰਾਗੀ ਨੂੰ ਤੁਕ {n} ਗਾਉਂਦਿਆਂ ਸੁਣੋ | रागी को पंक्ति {n} गाते सुनें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Practise this line | ਇਸ ਤੁਕ ਦਾ ਅਭਿਆਸ ਕਰੋ | इस पंक्ति का अभ्यास करें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Practise line {n} | ਤੁਕ {n} ਦਾ ਅਭਿਆਸ ਕਰੋ | पंक्ति {n} का अभ्यास करें |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | The recording could not be played just now. Check the internet and try again. | ਰਿਕਾਰਡਿੰਗ ਇਸ ਵੇਲੇ ਚੱਲ ਨਹੀਂ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | रिकॉर्डिंग अभी चल नहीं सकी। इंटरनेट देखें और फिर से कोशिश करें। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | No notes for this line: the singing was not clear enough in this recording to work them out. | ਇਸ ਤੁਕ ਦੇ ਸੁਰ ਨਹੀਂ ਹਨ: ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਗਾਇਨ ਇੰਨਾ ਸਾਫ਼ ਨਹੀਂ ਸੀ ਕਿ ਸੁਰ ਕੱਢੇ ਜਾ ਸਕਣ। | इस पंक्ति के सुर नहीं हैं: इस रिकॉर्डिंग में गायन इतना साफ़ नहीं था कि सुर निकाले जा सकें। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Recording: {credit} | ਰਿਕਾਰਡਿੰਗ: {credit} | रिकॉर्डिंग: {credit} |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | How the notes are written | ਸੁਰ ਕਿਵੇਂ ਲਿਖੇ ਜਾਂਦੇ ਹਨ | सुर कैसे लिखे जाते हैं |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Shabads in Learn Harmonium are not switched on. | ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਵਿੱਚ ਸ਼ਬਦ ਚਾਲੂ ਨਹੀਂ ਹਨ। | हारमोनियम सीखें में शबद चालू नहीं हैं। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Looking for shabads with notes | ਸੁਰਾਂ ਵਾਲੇ ਸ਼ਬਦ ਲੱਭ ਰਹੇ ਹਾਂ | सुरों वाले शबद खोज रहे हैं |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | The shabads cannot be reached right now. Connect to the internet, then tap Try again. | ਸ਼ਬਦ ਇਸ ਵੇਲੇ ਨਹੀਂ ਮਿਲ ਰਹੇ। ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ ਦਬਾਓ। | शबद अभी नहीं मिल रहे। इंटरनेट से जुड़ें, फिर फिर से कोशिश करें दबाएँ। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | No shabad has notes yet. They are worked out from Library recordings that have a tune guide, and appear here by themselves. | ਹਾਲੇ ਕਿਸੇ ਸ਼ਬਦ ਦੇ ਸੁਰ ਨਹੀਂ ਹਨ। ਇਹ ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਉਨ੍ਹਾਂ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ ਕੱਢੇ ਜਾਂਦੇ ਹਨ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਧੁਨ ਦੀ ਸੇਧ ਹੈ, ਅਤੇ ਆਪਣੇ-ਆਪ ਇੱਥੇ ਆ ਜਾਂਦੇ ਹਨ। | अभी किसी शबद के सुर नहीं हैं। ये लाइब्रेरी की उन रिकॉर्डिंग से निकाले जाते हैं जिनमें धुन की गाइड है, और अपने-आप यहाँ आ जाते हैं। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Each shabad is taught from one real recording in the Library. Hear the ragi sing a line, then play the same notes on the keys. | ਹਰ ਸ਼ਬਦ ਲਾਇਬ੍ਰੇਰੀ ਦੀ ਇੱਕ ਅਸਲ ਰਿਕਾਰਡਿੰਗ ਤੋਂ ਸਿਖਾਇਆ ਜਾਂਦਾ ਹੈ। ਰਾਗੀ ਨੂੰ ਇੱਕ ਤੁਕ ਗਾਉਂਦਿਆਂ ਸੁਣੋ, ਫਿਰ ਕੁੰਜੀਆਂ ਉੱਤੇ ਉਹੀ ਸੁਰ ਵਜਾਓ। | हर शबद लाइब्रेरी की एक असली रिकॉर्डिंग से सिखाया जाता है। रागी को एक पंक्ति गाते सुनें, फिर कुंजियों पर वही सुर बजाएँ। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | The app worked these notes out from the ragi's singing. A shabad stays marked "to be checked by a teacher" until a teacher has checked it. | ਐਪ ਨੇ ਇਹ ਸੁਰ ਰਾਗੀ ਦੇ ਗਾਇਨ ਤੋਂ ਕੱਢੇ ਹਨ। ਜਦੋਂ ਤੱਕ ਕੋਈ ਉਸਤਾਦ ਜਾਂਚ ਨਾ ਲਵੇ, ਸ਼ਬਦ ਉੱਤੇ "ਉਸਤਾਦ ਵੱਲੋਂ ਜਾਂਚ ਬਾਕੀ" ਲਿਖਿਆ ਰਹਿੰਦਾ ਹੈ। | ऐप ने ये सुर रागी के गायन से निकाले हैं। जब तक कोई उस्ताद जाँच न ले, शबद पर "उस्ताद द्वारा जाँच बाकी" लिखा रहता है। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Offline: showing the shabads saved on this phone. Hearing the ragi needs the internet. | ਆਫ਼ਲਾਈਨ: ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸਾਂਭੇ ਸ਼ਬਦ ਦਿਖਾਏ ਜਾ ਰਹੇ ਹਨ। ਰਾਗੀ ਨੂੰ ਸੁਣਨ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ। | ऑफ़लाइन: इस फ़ोन में सहेजे शबद दिखाए जा रहे हैं। रागी को सुनने के लिए इंटरनेट चाहिए। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | {n} shabad | {n} ਸ਼ਬਦ | {n} शबद |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | {n} shabads | {n} ਸ਼ਬਦ | {n} शबद |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | {n} line with notes | ਸੁਰਾਂ ਵਾਲੀ {n} ਤੁਕ | सुरों वाली {n} पंक्ति |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | {n} lines with notes | ਸੁਰਾਂ ਵਾਲੀਆਂ {n} ਤੁਕਾਂ | सुरों वाली {n} पंक्तियाँ |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | {n} played | {n} ਵਜਾਈਆਂ | {n} बजाईं |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Checked by a teacher. | ਉਸਤਾਦ ਨੇ ਜਾਂਚਿਆ। | उस्ताद ने जाँचा। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | To be checked by a teacher. | ਉਸਤਾਦ ਵੱਲੋਂ ਜਾਂਚ ਬਾਕੀ। | उस्ताद द्वारा जाँच बाकी। |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Checked by {name} | {name} ਨੇ ਜਾਂਚਿਆ | {name} ने जाँचा |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | a teacher | ਉਸਤਾਦ | उस्ताद |
| app/harmonium/shabads.tsx and shabad.tsx (Shabads with notes) (NEW DRAFT) | Worked out from a recording, to be checked by a teacher | ਇੱਕ ਰਿਕਾਰਡਿੰਗ ਤੋਂ ਕੱਢਿਆ, ਉਸਤਾਦ ਵੱਲੋਂ ਜਾਂਚ ਬਾਕੀ | एक रिकॉर्डिंग से निकाला, उस्ताद द्वारा जाँच बाकी |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Start here | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ | यहाँ से शुरू करें |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | This step is not available. | ਇਹ ਕਦਮ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। | यह कदम उपलब्ध नहीं है। |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Step {n} | ਕਦਮ {n} | कदम {n} |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Step {n} opens when the steps before it are done. They go in order, one at a time. | ਕਦਮ {n} ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਉਸ ਤੋਂ ਪਹਿਲਾਂ ਦੇ ਕਦਮ ਪੂਰੇ ਹੋ ਜਾਣ। ਇਹ ਤਰਤੀਬ ਨਾਲ, ਇੱਕ-ਇੱਕ ਕਰਕੇ ਚੱਲਦੇ ਹਨ। | कदम {n} तब खुलता है जब उससे पहले के कदम पूरे हो जाएँ। ये क्रम से, एक-एक करके चलते हैं। |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Go to step {n}: {title} | ਕਦਮ {n} ਤੇ ਜਾਓ: {title} | कदम {n} पर जाएँ: {title} |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Step {n} of {total} · {chapter} | {total} ਵਿੱਚੋਂ ਕਦਮ {n} · {chapter} | {total} में से कदम {n} · {chapter} |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Back to step {n}: {title} | ਕਦਮ {n} ਤੇ ਵਾਪਸ: {title} | कदम {n} पर वापस: {title} |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Back to Start here | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਤੇ ਵਾਪਸ | यहाँ से शुरू करें पर वापस |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Repeat this step from the start | ਇਹ ਕਦਮ ਸ਼ੁਰੂ ਤੋਂ ਦੁਹਰਾਓ | यह कदम शुरू से दोहराएँ |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Quick reminder | ਛੋਟੀ ਯਾਦ-ਦਹਾਨੀ | छोटा अनुस्मारक |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Hide the quick reminder | ਛੋਟੀ ਯਾਦ-ਦਹਾਨੀ ਲੁਕਾਓ | छोटा अनुस्मारक छिपाएँ |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Show a quick reminder | ਛੋਟੀ ਯਾਦ-ਦਹਾਨੀ ਦਿਖਾਓ | छोटा अनुस्मारक दिखाएँ |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Words in this step | ਇਸ ਕਦਮ ਦੇ ਸ਼ਬਦ | इस कदम के शब्द |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | New words | ਨਵੇਂ ਸ਼ਬਦ | नए शब्द |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Now you try | ਹੁਣ ਤੁਸੀਂ ਕਰ ਕੇ ਵੇਖੋ | अब आप करके देखें |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | {a} of {b} played. The glowing key on the keyboard below is next. | {b} ਵਿੱਚੋਂ {a} ਵਜਾਏ। ਹੇਠਾਂ ਕੀ-ਬੋਰਡ ਉੱਤੇ ਚਮਕਦੀ ਕੁੰਜੀ ਅਗਲੀ ਹੈ। | {b} में से {a} बजाए। नीचे कीबोर्ड पर चमकती कुंजी अगली है। |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Well done! | ਸ਼ਾਬਾਸ਼! | शाबाश! |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Well done, you got there. | ਸ਼ਾਬਾਸ਼, ਤੁਸੀਂ ਪਹੁੰਚ ਗਏ। | शाबाश, आप पहुँच गए। |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Next: step {n}, {title} | ਅਗਲਾ: ਕਦਮ {n}, {title} | अगला: कदम {n}, {title} |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | All steps done: back to Start here | ਸਾਰੇ ਕਦਮ ਪੂਰੇ: ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਤੇ ਵਾਪਸ | सभी कदम पूरे: यहाँ से शुरू करें पर वापस |
| app/harmonium/step.tsx (a step of Start here) (NEW DRAFT) | Repeat this step | ਇਹ ਕਦਮ ਦੁਹਰਾਓ | यह कदम दोहराएँ |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Learn Harmonium is not switched on yet. | ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹੈ। | हारमोनियम सीखें अभी चालू नहीं है। |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Sargam | ਸਰਗਮ | सरगम |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Western | ਪੱਛਮੀ | पश्चिमी |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | None | ਕੋਈ ਨਹੀਂ | कोई नहीं |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Key names | ਕੁੰਜੀਆਂ ਦੇ ਨਾਂ | कुंजियों के नाम |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Key names: {name} | ਕੁੰਜੀਆਂ ਦੇ ਨਾਂ: {name} | कुंजियों के नाम: {name} |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Sa (scale) | ਸਾ (ਸਕੇਲ) | सा (स्केल) |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Lower Sa by one step | ਸਾ ਇੱਕ ਦਰਜਾ ਨੀਵਾਂ ਕਰੋ | सा एक दर्जा नीचे करें |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Raise Sa by one step | ਸਾ ਇੱਕ ਦਰਜਾ ਉੱਚਾ ਕਰੋ | सा एक दर्जा ऊँचा करें |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Sa sounds at | ਸਾ ਇਸ ਉੱਤੇ ਵੱਜਦਾ ਹੈ | सा इस पर बजता है |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | low octave | ਨੀਵਾਂ ਸਪਤਕ | निचला सप्तक |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | middle octave | ਵਿਚਕਾਰਲਾ ਸਪਤਕ | मध्य सप्तक |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | high octave | ਉੱਚਾ ਸਪਤਕ | ऊँचा सप्तक |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | top octave | ਸਭ ਤੋਂ ਉੱਚਾ ਸਪਤਕ | सबसे ऊँचा सप्तक |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | {note}, {octave}, sounds {pitch} | {note}, {octave}, ਆਵਾਜ਼ {pitch} | {note}, {octave}, आवाज़ {pitch} |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | sharp | ਸ਼ਾਰਪ | शार्प |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | chord | ਕੌਰਡ | कॉर्ड |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Dadra | ਦਾਦਰਾ | दादरा |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Rupak | ਰੂਪਕ | रूपक |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Keherva | ਕਹਿਰਵਾ | कहरवा |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Teentaal | ਤੀਨ ਤਾਲ | तीनताल |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Sa = {name} | ਸਾ = {name} | सा = {name} |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Choose the Sa that suits your voice. The keys stay the same. | ਉਹ ਸਾ ਚੁਣੋ ਜੋ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਦੇ ਅਨੁਕੂਲ ਹੋਵੇ। ਕੁੰਜੀਆਂ ਉਹੀ ਰਹਿੰਦੀਆਂ ਹਨ। | वह सा चुनें जो आपकी आवाज़ के अनुकूल हो। कुंजियाँ वही रहती हैं। |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Bellows: pump to add air | ਧੌਂਕਣੀ: ਹਵਾ ਭਰਨ ਲਈ ਚਲਾਓ | धौंकनी: हवा भरने के लिए चलाएँ |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Bellows (volume) | ਧੌਂਕਣੀ (ਆਵਾਜ਼) | धौंकनी (आवाज़) |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Bellows air | ਧੌਂਕਣੀ ਦੀ ਹਵਾ | धौंकनी की हवा |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Bellows volume | ਧੌਂਕਣੀ ਦੀ ਆਵਾਜ਼ | धौंकनी की आवाज़ |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Pump mode | ਪੰਪ ਢੰਗ | पंप तरीका |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Air runs out slowly; drag the bellows back and forth to keep playing | ਹਵਾ ਹੌਲੀ-ਹੌਲੀ ਮੁੱਕਦੀ ਹੈ; ਵਜਾਉਂਦੇ ਰਹਿਣ ਲਈ ਧੌਂਕਣੀ ਨੂੰ ਅੱਗੇ-ਪਿੱਛੇ ਖਿੱਚੋ | हवा धीरे-धीरे खत्म होती है; बजाते रहने के लिए धौंकनी को आगे-पीछे खींचें |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Drone | ਡਰੋਨ | ड्रोन |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Sa drone on | ਸਾ ਡਰੋਨ ਚਾਲੂ | सा ड्रोन चालू |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Sa drone off | ਸਾ ਡਰੋਨ ਬੰਦ | सा ड्रोन बंद |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Pa drone on | ਪਾ ਡਰੋਨ ਚਾਲੂ | प ड्रोन चालू |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Pa drone off | ਪਾ ਡਰੋਨ ਬੰਦ | प ड्रोन बंद |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Drone softer | ਡਰੋਨ ਹੌਲੀ | ड्रोन धीमा |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Drone louder | ਡਰੋਨ ਉੱਚਾ | ड्रोन तेज़ |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Drone at {n}%. It stops when you leave the harmonium or the app. | ਡਰੋਨ {n}% ਉੱਤੇ। ਹਾਰਮੋਨੀਅਮ ਜਾਂ ਐਪ ਛੱਡਣ ਤੇ ਇਹ ਰੁਕ ਜਾਂਦਾ ਹੈ। | ड्रोन {n}% पर। हारमोनियम या ऐप छोड़ने पर यह रुक जाता है। |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | A held Sa (and Pa) to sing and play against. | ਨਾਲ ਗਾਉਣ ਅਤੇ ਵਜਾਉਣ ਲਈ ਟਿਕਿਆ ਸਾ (ਅਤੇ ਪਾ)। | साथ गाने और बजाने के लिए टिका हुआ सा (और प)। |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Metronome | ਮੈਟਰੋਨੋਮ | मेट्रोनोम |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Slower | ਹੌਲੀ | धीमा |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Faster | ਤੇਜ਼ | तेज़ |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Tempo | ਲੈਅ | लय |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | {n} beats per minute | {n} ਮਾਤਰਾਂ ਪ੍ਰਤੀ ਮਿੰਟ | {n} मात्राएँ प्रति मिनट |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | beats/min | ਮਾਤਰਾਂ/ਮਿੰਟ | मात्राएँ/मिनट |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Stop the metronome | ਮੈਟਰੋਨੋਮ ਰੋਕੋ | मेट्रोनोम रोकें |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Start the metronome | ਮੈਟਰੋਨੋਮ ਸ਼ੁਰੂ ਕਰੋ | मेट्रोनोम शुरू करें |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | {a} to {b}. Slow is good: start around 60. | {a} ਤੋਂ {b}। ਹੌਲੀ ਚੰਗਾ ਹੈ: ਲਗਭਗ 60 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। | {a} से {b}। धीमा अच्छा है: लगभग 60 से शुरू करें। |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | {name}, {n} beats | {name}, {n} ਮਾਤਰਾਂ | {name}, {n} मात्राएँ |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Beat {n}: clap | ਮਾਤਰਾ {n}: ਤਾਲੀ | मात्रा {n}: ताली |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Beat {n}: wave | ਮਾਤਰਾ {n}: ਖਾਲੀ (ਹੱਥ ਹਿਲਾਓ) | मात्रा {n}: खाली (हाथ हिलाएँ) |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Beat {n}: tap | ਮਾਤਰਾ {n}: ਥਪਕੀ | मात्रा {n}: थपकी |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Beat {n}, sam: clap | ਮਾਤਰਾ {n}, ਸਮ: ਤਾਲੀ | मात्रा {n}, सम: ताली |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Beat {n}, sam: wave | ਮਾਤਰਾ {n}, ਸਮ: ਖਾਲੀ (ਹੱਥ ਹਿਲਾਓ) | मात्रा {n}, सम: खाली (हाथ हिलाएँ) |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Beat {n}, sam: tap | ਮਾਤਰਾ {n}, ਸਮ: ਥਪਕੀ | मात्रा {n}, सम: थपकी |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | {name}: {groups} beats. Clap on the hand, wave on the open hand, tap a finger on the rest. Beat 1 is sam. | {name}: {groups} ਮਾਤਰਾਂ। ਤਾਲੀ ਉੱਤੇ ਤਾੜੀ ਮਾਰੋ, ਖਾਲੀ ਉੱਤੇ ਖੁੱਲ੍ਹਾ ਹੱਥ ਹਿਲਾਓ, ਬਾਕੀ ਉੱਤੇ ਉਂਗਲ ਨਾਲ ਥਪਕੀ ਦਿਓ। ਮਾਤਰਾ 1 ਸਮ ਹੈ। | {name}: {groups} मात्राएँ। ताली पर ताली बजाएँ, खाली पर खुला हाथ हिलाएँ, बाकी पर उँगली से थपकी दें। मात्रा 1 सम है। |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | Notation: {list} | ਸੁਰਲਿਪੀ: {list} | स्वरलिपि: {list} |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | {n} beats | {n} ਮਾਤਰਾਂ | {n} मात्राएँ |
| src/harmonium/components.tsx (key names, Sa, bellows, drone, metronome, taal, notation) (NEW DRAFT) | rest | ਠਹਿਰਾਅ | विराम |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Your turn. Press the bright key. | ਤੁਹਾਡੀ ਵਾਰੀ। ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ। | आपकी बारी। चमकती कुंजी दबाएँ। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Listening. Sing or play a note. | ਸੁਣ ਰਿਹਾ ਹਾਂ। ਕੋਈ ਸੁਰ ਗਾਓ ਜਾਂ ਵਜਾਓ। | सुन रहा हूँ। कोई सुर गाएँ या बजाएँ। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Listening. Sing or play {name}. | ਸੁਣ ਰਿਹਾ ਹਾਂ। {name} ਗਾਓ ਜਾਂ ਵਜਾਓ। | सुन रहा हूँ। {name} गाएँ या बजाएँ। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | I hear {name}, in tune. | ਮੈਨੂੰ {name} ਸੁਣਦਾ ਹੈ, ਸੁਰ ਵਿੱਚ। | मुझे {name} सुनाई देता है, सुर में। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | I hear {name}, a little low. | ਮੈਨੂੰ {name} ਸੁਣਦਾ ਹੈ, ਥੋੜ੍ਹਾ ਨੀਵਾਂ। | मुझे {name} सुनाई देता है, थोड़ा नीचा। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | I hear {name}, a little high. | ਮੈਨੂੰ {name} ਸੁਣਦਾ ਹੈ, ਥੋੜ੍ਹਾ ਉੱਚਾ। | मुझे {name} सुनाई देता है, थोड़ा ऊँचा। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Listen to me (optional) | ਮੈਨੂੰ ਸੁਣੋ (ਆਪਣੀ ਮਰਜ਼ੀ) | मुझे सुनें (वैकल्पिक) |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Sing or play a real harmonium near the phone, and it tells you which note it hears. Press a key first to check that note. | ਫ਼ੋਨ ਦੇ ਨੇੜੇ ਗਾਓ ਜਾਂ ਅਸਲ ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ, ਅਤੇ ਇਹ ਦੱਸੇਗਾ ਕਿ ਕਿਹੜਾ ਸੁਰ ਸੁਣਦਾ ਹੈ। ਕਿਸੇ ਸੁਰ ਦੀ ਜਾਂਚ ਲਈ ਪਹਿਲਾਂ ਉਸ ਦੀ ਕੁੰਜੀ ਦਬਾਓ। | फ़ोन के पास गाएँ या असली हारमोनियम बजाएँ, और यह बताएगा कि कौन सा सुर सुनाई देता है। किसी सुर की जाँच के लिए पहले उसकी कुंजी दबाएँ। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Sing or play the note on a real harmonium near the phone, and it tells you if it is right. | ਫ਼ੋਨ ਦੇ ਨੇੜੇ ਇਹ ਸੁਰ ਗਾਓ ਜਾਂ ਅਸਲ ਹਾਰਮੋਨੀਅਮ ਉੱਤੇ ਵਜਾਓ, ਅਤੇ ਇਹ ਦੱਸੇਗਾ ਕਿ ਸਹੀ ਹੈ ਜਾਂ ਨਹੀਂ। | फ़ोन के पास यह सुर गाएँ या असली हारमोनियम पर बजाएँ, और यह बताएगा कि सही है या नहीं। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Listen to me | ਮੈਨੂੰ ਸੁਣੋ | मुझे सुनें |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | This uses the phone's microphone to hear the note you sing or play. It listens only while Listen to me is on. Everything happens on this phone: nothing is recorded, saved or sent anywhere. | ਇਹ ਤੁਹਾਡੇ ਗਾਏ ਜਾਂ ਵਜਾਏ ਸੁਰ ਨੂੰ ਸੁਣਨ ਲਈ ਫ਼ੋਨ ਦਾ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਵਰਤਦਾ ਹੈ। ਇਹ ਸਿਰਫ਼ ਉਦੋਂ ਸੁਣਦਾ ਹੈ ਜਦੋਂ ਮੈਨੂੰ ਸੁਣੋ ਚਾਲੂ ਹੋਵੇ। ਸਭ ਕੁਝ ਇਸੇ ਫ਼ੋਨ ਉੱਤੇ ਹੁੰਦਾ ਹੈ: ਕੁਝ ਵੀ ਰਿਕਾਰਡ, ਸਾਂਭਿਆ ਜਾਂ ਕਿਤੇ ਭੇਜਿਆ ਨਹੀਂ ਜਾਂਦਾ। | यह आपके गाए या बजाए सुर को सुनने के लिए फ़ोन का माइक्रोफ़ोन इस्तेमाल करता है। यह केवल तभी सुनता है जब मुझे सुनें चालू हो। सब कुछ इसी फ़ोन पर होता है: कुछ भी रिकॉर्ड, सहेजा या कहीं भेजा नहीं जाता। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Allow the microphone | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ | माइक्रोफ़ोन की अनुमति दें |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Not now | ਹੁਣ ਨਹੀਂ | अभी नहीं |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Asking for the microphone... | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਮੰਗ ਰਹੇ ਹਾਂ... | माइक्रोफ़ोन की अनुमति माँग रहे हैं... |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | No problem: the keys on the screen work just the same. To use Listen to me later, allow the microphone for Sangat Saathi in the phone's Settings. | ਕੋਈ ਗੱਲ ਨਹੀਂ: ਸਕਰੀਨ ਦੀਆਂ ਕੁੰਜੀਆਂ ਉਸੇ ਤਰ੍ਹਾਂ ਚੱਲਦੀਆਂ ਹਨ। ਬਾਅਦ ਵਿੱਚ ਮੈਨੂੰ ਸੁਣੋ ਵਰਤਣ ਲਈ, ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ। | कोई बात नहीं: स्क्रीन की कुंजियाँ वैसे ही चलती हैं। बाद में मुझे सुनें इस्तेमाल करने के लिए, फ़ोन की सेटिंग्स में संगत साथी को माइक्रोफ़ोन की अनुमति दें। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Listen to me cannot use a microphone here. The keys on the screen work just the same. | ਮੈਨੂੰ ਸੁਣੋ ਇੱਥੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ ਵਰਤ ਸਕਦਾ। ਸਕਰੀਨ ਦੀਆਂ ਕੁੰਜੀਆਂ ਉਸੇ ਤਰ੍ਹਾਂ ਚੱਲਦੀਆਂ ਹਨ। | मुझे सुनें यहाँ माइक्रोफ़ोन इस्तेमाल नहीं कर सकता। स्क्रीन की कुंजियाँ वैसे ही चलती हैं। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Close | ਬੰਦ ਕਰੋ | बंद करें |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Listening waits while the app plays. | ਜਦੋਂ ਐਪ ਵਜਾਉਂਦੀ ਹੈ, ਸੁਣਨਾ ਉਡੀਕਦਾ ਹੈ। | जब ऐप बजाता है, सुनना रुका रहता है। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Listening... | ਸੁਣ ਰਿਹਾ ਹਾਂ... | सुन रहा हूँ... |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Tip: turn the drone off and hold each note steady. Nothing is recorded. | ਸੁਝਾਅ: ਡਰੋਨ ਬੰਦ ਕਰੋ ਅਤੇ ਹਰ ਸੁਰ ਟਿਕਾ ਕੇ ਰੱਖੋ। ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਨਹੀਂ ਹੁੰਦਾ। | सुझाव: ड्रोन बंद करें और हर सुर स्थिर रखें। कुछ भी रिकॉर्ड नहीं होता। |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Stop listening | ਸੁਣਨਾ ਬੰਦ ਕਰੋ | सुनना बंद करें |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | No note heard | ਕੋਈ ਸੁਰ ਨਹੀਂ ਸੁਣਿਆ | कोई सुर नहीं सुना |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | On the note | ਸੁਰ ਉੱਤੇ | सुर पर |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Low | ਨੀਵਾਂ | नीचा |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | High | ਉੱਚਾ | ऊँचा |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | low | ਨੀਵਾਂ | नीचा |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | high | ਉੱਚਾ | ऊँचा |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Showing you, slowly... | ਹੌਲੀ-ਹੌਲੀ ਦਿਖਾ ਰਹੇ ਹਾਂ... | धीरे-धीरे दिखा रहे हैं... |
| src/harmonium/coachUi.tsx (Listen to me, the coach line) (NEW DRAFT) | Show me | ਮੈਨੂੰ ਦਿਖਾਓ | मुझे दिखाएँ |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Tutor | ਟਿਊਟਰ | ट्यूटर |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Turn tutor off | ਟਿਊਟਰ ਬੰਦ ਕਰੋ | ट्यूटर बंद करें |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Turn tutor on | ਟਿਊਟਰ ਚਾਲੂ ਕਰੋ | ट्यूटर चालू करें |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Settings | ਸੈਟਿੰਗਾਂ | सेटिंग्स |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Hide settings and lesson | ਸੈਟਿੰਗਾਂ ਅਤੇ ਸਬਕ ਲੁਕਾਓ | सेटिंग्स और पाठ छिपाएँ |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Show settings and lesson | ਸੈਟਿੰਗਾਂ ਅਤੇ ਸਬਕ ਦਿਖਾਓ | सेटिंग्स और पाठ दिखाएँ |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | The harmonium plays sideways, so every key is wide enough to press. If it does not turn, check that rotation is not locked on your phone. | ਹਾਰਮੋਨੀਅਮ ਪਾਸੇ ਵੱਲ ਵੱਜਦਾ ਹੈ, ਤਾਂ ਜੋ ਹਰ ਕੁੰਜੀ ਦਬਾਉਣ ਲਈ ਕਾਫ਼ੀ ਚੌੜੀ ਹੋਵੇ। ਜੇ ਇਹ ਨਾ ਘੁੰਮੇ, ਤਾਂ ਵੇਖੋ ਕਿ ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਘੁੰਮਾਉਣਾ ਬੰਦ ਤਾਂ ਨਹੀਂ। | हारमोनियम आड़ा बजता है, ताकि हर कुंजी दबाने लायक चौड़ी हो। अगर यह न घूमे, तो देखें कि आपके फ़ोन में रोटेशन बंद तो नहीं। |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Harmonium keyboard, three octaves. Touch keys to play; several at once is fine. | ਹਾਰਮੋਨੀਅਮ ਦਾ ਕੀ-ਬੋਰਡ, ਤਿੰਨ ਸਪਤਕ। ਵਜਾਉਣ ਲਈ ਕੁੰਜੀਆਂ ਛੂਹੋ; ਇੱਕੋ ਵੇਲੇ ਕਈ ਵੀ ਠੀਕ ਹਨ। | हारमोनियम का कीबोर्ड, तीन सप्तक। बजाने के लिए कुंजियाँ छुएँ; एक साथ कई भी ठीक हैं। |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Middle | ਵਿਚਕਾਰਲਾ | बीच का |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Show the {name} octave | {name} ਸਪਤਕ ਦਿਖਾਓ | {name} सप्तक दिखाएँ |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | This is the next note. Finger {n} | ਇਹ ਅਗਲਾ ਸੁਰ ਹੈ। ਉਂਗਲ {n} | यह अगला सुर है। उँगली {n} |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | This is the next note | ਇਹ ਅਗਲਾ ਸੁਰ ਹੈ | यह अगला सुर है |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Move along the keyboard | ਕੀ-ਬੋਰਡ ਉੱਤੇ ਅੱਗੇ-ਪਿੱਛੇ ਜਾਓ | कीबोर्ड पर आगे-पीछे जाएँ |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Falling notes. Tap each key as its note reaches the keys. | ਡਿੱਗਦੇ ਸੁਰ। ਹਰ ਸੁਰ ਦੇ ਕੁੰਜੀਆਂ ਤੱਕ ਪਹੁੰਚਦਿਆਂ ਹੀ ਉਸ ਦੀ ਕੁੰਜੀ ਦਬਾਓ। | गिरते सुर। हर सुर के कुंजियों तक पहुँचते ही उसकी कुंजी दबाएँ। |
| src/harmonium/screens.tsx, Keyboard.tsx and GameBoard.tsx (the playing screen and its keys) (NEW DRAFT) | Harmonium keys for the falling notes game. Touch a key as its note reaches the keys. | ਡਿੱਗਦੇ ਸੁਰਾਂ ਦੀ ਖੇਡ ਲਈ ਹਾਰਮੋਨੀਅਮ ਦੀਆਂ ਕੁੰਜੀਆਂ। ਸੁਰ ਦੇ ਕੁੰਜੀਆਂ ਤੱਕ ਪਹੁੰਚਦਿਆਂ ਹੀ ਉਸ ਦੀ ਕੁੰਜੀ ਛੂਹੋ। | गिरते सुरों के खेल के लिए हारमोनियम की कुंजियाँ। सुर के कुंजियों तक पहुँचते ही उसकी कुंजी छुएँ। |
| app/harmonium/index.tsx (Learn Harmonium home: the shabads card and the row to the tutor) (NEW DRAFT) | Try again | ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ | फिर से कोशिश करें |
| app/harmonium/index.tsx (Learn Harmonium home: the shabads card and the row to the tutor) (NEW DRAFT) | Harmonium tutor | ਹਾਰਮੋਨੀਅਮ ਟਿਊਟਰ | हारमोनियम ट्यूटर |
| app/harmonium/index.tsx (Learn Harmonium home: the shabads card and the row to the tutor) (NEW DRAFT) | 15 levels: the next key glows, with your accuracy and speed | 15 ਪੱਧਰ: ਅਗਲੀ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ, ਨਾਲ ਤੁਹਾਡੀ ਸ਼ੁੱਧਤਾ ਅਤੇ ਰਫ਼ਤਾਰ | 15 स्तर: अगली कुंजी चमकती है, साथ में आपकी सटीकता और रफ़्तार |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Sing | ਗਾਓ | गाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | This recording could not be found. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਲੱਭ ਸਕੀ। | यह रिकॉर्डिंग नहीं मिल सकी। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The Kirtan library is not switched on in this version of the app. | ਕੀਰਤਨ ਲਾਇਬ੍ਰੇਰੀ ਐਪ ਦੇ ਇਸ ਵਰਜ਼ਨ ਵਿੱਚ ਚਾਲੂ ਨਹੀਂ ਹੈ। | कीर्तन लाइब्रेरी ऐप के इस संस्करण में चालू नहीं है। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The words could not be loaded. Check the connection, then tap Try again. | ਬੋਲ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੇ। ਕਨੈਕਸ਼ਨ ਜਾਂਚੋ, ਫਿਰ "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ" ਦਬਾਓ। | बोल लोड नहीं हो सके। कनेक्शन जाँचें, फिर "फिर से कोशिश करें" दबाएँ। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | This recording has no karaoke lines to sing with yet. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਨਾਲ ਗਾਉਣ ਲਈ ਹਾਲੇ ਕੋਈ ਕਰਾਓਕੇ ਪੰਕਤੀ ਨਹੀਂ ਹੈ। | इस रिकॉर्डिंग में साथ गाने के लिए अभी कोई कराओके पंक्ति नहीं है। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The recording could not be loaded. Check the connection, then tap Try again. | ਰਿਕਾਰਡਿੰਗ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਨੈਕਸ਼ਨ ਜਾਂਚੋ, ਫਿਰ "ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ" ਦਬਾਓ। | रिकॉर्डिंग लोड नहीं हो सकी। कनेक्शन जाँचें, फिर "फिर से कोशिश करें" दबाएँ। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | This recording has no karaoke lines to sing with. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਨਾਲ ਗਾਉਣ ਲਈ ਕੋਈ ਕਰਾਓਕੇ ਪੰਕਤੀ ਨਹੀਂ ਹੈ। | इस रिकॉर्डिंग में साथ गाने के लिए कोई कराओके पंक्ति नहीं है। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | {n} lines to sing. | ਗਾਉਣ ਲਈ {n} ਪੰਕਤੀਆਂ। | गाने के लिए {n} पंक्तियाँ। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | {n} lines to sing, with the ragi's tune. | ਗਾਉਣ ਲਈ {n} ਪੰਕਤੀਆਂ, ਰਾਗੀ ਦੀ ਧੁਨ ਨਾਲ। | गाने के लिए {n} पंक्तियाँ, रागी की धुन के साथ। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | {n} lines to sing, music only ready. | ਗਾਉਣ ਲਈ {n} ਪੰਕਤੀਆਂ, ਸਿਰਫ਼ ਸੰਗੀਤ ਤਿਆਰ ਹੈ। | गाने के लिए {n} पंक्तियाँ, केवल संगीत तैयार है। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | {n} lines to sing, with the ragi's tune, music only ready. | ਗਾਉਣ ਲਈ {n} ਪੰਕਤੀਆਂ, ਰਾਗੀ ਦੀ ਧੁਨ ਨਾਲ, ਸਿਰਫ਼ ਸੰਗੀਤ ਤਿਆਰ ਹੈ। | गाने के लिए {n} पंक्तियाँ, रागी की धुन के साथ, केवल संगीत तैयार है। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Start singing | ਗਾਉਣਾ ਸ਼ੁਰੂ ਕਰੋ | गाना शुरू करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Use headphones, so the microphone hears only you and not the music. | ਹੈੱਡਫ਼ੋਨ ਲਗਾਓ, ਤਾਂ ਜੋ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਤੁਹਾਨੂੰ ਸੁਣੇ, ਸੰਗੀਤ ਨੂੰ ਨਹੀਂ। | हेडफ़ोन लगाएँ, ताकि माइक्रोफ़ोन केवल आपको सुने, संगीत को नहीं। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Stop the test | ਜਾਂਚ ਰੋਕੋ | जाँच रोकें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Stop the microphone test | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਜਾਂਚ ਰੋਕੋ | माइक्रोफ़ोन की जाँच रोकें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Test my microphone | ਮੇਰਾ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਜਾਂਚੋ | मेरा माइक्रोफ़ोन जाँचें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Test the microphone: sing a long note | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਜਾਂਚੋ: ਇੱਕ ਲੰਮਾ ਸੁਰ ਗਾਓ | माइक्रोफ़ोन जाँचें: एक लंबा सुर गाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | I can hear you. You are ready. | ਮੈਨੂੰ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਸੁਣ ਰਹੀ ਹੈ। ਤੁਸੀਂ ਤਿਆਰ ਹੋ। | मुझे आपकी आवाज़ सुनाई दे रही है। आप तैयार हैं। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Sing a long "aa"… | ਲੰਮਾ "ਆ" ਗਾਓ… | लंबा "आ" गाएँ… |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The microphone is not allowed. Allow it in the phone or browser settings to be scored and recorded. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ। ਅੰਕ ਮਿਲਣ ਅਤੇ ਰਿਕਾਰਡ ਹੋਣ ਲਈ ਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਦਿਓ। | माइक्रोफ़ोन की अनुमति नहीं है। अंक मिलने और रिकॉर्ड होने के लिए फ़ोन या ब्राउज़र की सेटिंग में इसकी अनुमति दें। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The microphone could not be used here. | ਇੱਥੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ ਵਰਤਿਆ ਜਾ ਸਕਿਆ। | यहाँ माइक्रोफ़ोन इस्तेमाल नहीं हो सका। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Before you start | ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ | शुरू करने से पहले |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Ragi's voice | ਰਾਗੀ ਦੀ ਆਵਾਜ਼ | रागी की आवाज़ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Music only | ਸਿਰਫ਼ ਸੰਗੀਤ | केवल संगीत |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Sing over the music only, without the ragi's voice | ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਤੋਂ ਬਿਨਾਂ, ਸਿਰਫ਼ ਸੰਗੀਤ ਉੱਤੇ ਗਾਓ | रागी की आवाज़ के बिना, केवल संगीत पर गाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | With the ragi | ਰਾਗੀ ਦੇ ਨਾਲ | रागी के साथ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Sing along with the ragi's voice as a guide | ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਨੂੰ ਸਹਾਰਾ ਬਣਾ ਕੇ ਨਾਲ ਗਾਓ | रागी की आवाज़ को सहारा बनाकर साथ गाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Music only is not made for this recording yet, so the ragi is heard. | ਇਸ ਰਿਕਾਰਡਿੰਗ ਲਈ ਸਿਰਫ਼ ਸੰਗੀਤ ਵਾਲੀ ਕਾਪੀ ਹਾਲੇ ਨਹੀਂ ਬਣੀ, ਇਸ ਲਈ ਰਾਗੀ ਸੁਣਾਈ ਦੇਵੇਗਾ। | इस रिकॉर्डिंग के लिए केवल संगीत वाली प्रति अभी नहीं बनी, इसलिए रागी सुनाई देगा। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Long breaks between lines | ਪੰਕਤੀਆਂ ਵਿਚਕਾਰ ਲੰਮੇ ਵਕਫ਼ੇ | पंक्तियों के बीच लंबे अंतराल |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Skip them | ਛੱਡ ਦਿਓ | छोड़ दें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Skip long breaks of music between the lines | ਪੰਕਤੀਆਂ ਵਿਚਕਾਰ ਸੰਗੀਤ ਦੇ ਲੰਮੇ ਵਕਫ਼ੇ ਛੱਡ ਦਿਓ | पंक्तियों के बीच संगीत के लंबे अंतराल छोड़ दें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Play them | ਚਲਾਓ | चलाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Play the whole recording, breaks included | ਵਕਫ਼ਿਆਂ ਸਮੇਤ ਪੂਰੀ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ | अंतरालों सहित पूरी रिकॉर्डिंग चलाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Record my voice | ਮੇਰੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ | मेरी आवाज़ रिकॉर्ड करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Record | ਰਿਕਾਰਡ ਕਰੋ | रिकॉर्ड करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Record my singing, to hear it back with the music | ਮੇਰਾ ਗਾਇਆ ਰਿਕਾਰਡ ਕਰੋ, ਤਾਂ ਜੋ ਸੰਗੀਤ ਨਾਲ ਮੁੜ ਸੁਣ ਸਕਾਂ | मेरा गाना रिकॉर्ड करें, ताकि संगीत के साथ फिर सुन सकूँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Don't record | ਰਿਕਾਰਡ ਨਾ ਕਰੋ | रिकॉर्ड न करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Do not record my singing | ਮੇਰਾ ਗਾਇਆ ਰਿਕਾਰਡ ਨਾ ਕਰੋ | मेरा गाना रिकॉर्ड न करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Music level under your voice | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਹੇਠ ਸੰਗੀਤ ਦਾ ਪੱਧਰ | आपकी आवाज़ के नीचे संगीत का स्तर |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Soft | ਹੌਲੀ | धीमा |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Full | ਪੂਰਾ | पूरा |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Music soft | ਸੰਗੀਤ ਹੌਲੀ | संगीत धीमा |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Music middle | ਸੰਗੀਤ ਵਿਚਕਾਰਲਾ | संगीत बीच का |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Music full | ਸੰਗੀਤ ਪੂਰਾ | संगीत पूरा |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your voice soft | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਹੌਲੀ | आपकी आवाज़ धीमी |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your voice middle | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਵਿਚਕਾਰਲੀ | आपकी आवाज़ बीच की |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your voice full | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਪੂਰੀ | आपकी आवाज़ पूरी |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Speed | ਰਫ਼ਤਾਰ | रफ़्तार |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Normal speed | ਸਧਾਰਨ ਰਫ਼ਤਾਰ | सामान्य रफ़्तार |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | {n}% speed, pitch kept | {n}% ਰਫ਼ਤਾਰ, ਸੁਰ ਉਹੀ ਰਹਿੰਦਾ ਹੈ | {n}% रफ़्तार, सुर वही रहता है |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Each word goes bold at the moment the ragi sings it (measured from the ragi's own voice). | ਹਰ ਸ਼ਬਦ ਉਸੇ ਪਲ ਗੂੜ੍ਹਾ ਹੁੰਦਾ ਹੈ ਜਦੋਂ ਰਾਗੀ ਉਸ ਨੂੰ ਗਾਉਂਦਾ ਹੈ (ਰਾਗੀ ਦੀ ਆਪਣੀ ਆਵਾਜ਼ ਤੋਂ ਮਾਪਿਆ ਗਿਆ)। | हर शब्द उसी क्षण गहरा होता है जब रागी उसे गाता है (रागी की अपनी आवाज़ से मापा गया)। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The words fill along the ragi's tune: this recording has line timings only, so the fill follows the singing closely, not word by word. | ਬੋਲ ਰਾਗੀ ਦੀ ਧੁਨ ਦੇ ਨਾਲ ਭਰਦੇ ਹਨ: ਇਸ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਸਿਰਫ਼ ਪੰਕਤੀਆਂ ਦੇ ਸਮੇਂ ਹਨ, ਇਸ ਲਈ ਭਰਨਾ ਗਾਉਣ ਦੇ ਨੇੜੇ ਰਹਿੰਦਾ ਹੈ, ਸ਼ਬਦ-ਸ਼ਬਦ ਨਹੀਂ। | बोल रागी की धुन के साथ भरते हैं: इस रिकॉर्डिंग में केवल पंक्तियों के समय हैं, इसलिए भरना गायन के करीब रहता है, शब्द-शब्द नहीं। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The microphone is used to show your note and score you; your recording stays on this device. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਤੁਹਾਡਾ ਸੁਰ ਦਿਖਾਉਣ ਅਤੇ ਅੰਕ ਦੇਣ ਲਈ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ; ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ ਇਸੇ ਡਿਵਾਈਸ ਉੱਤੇ ਰਹਿੰਦੀ ਹੈ। | माइक्रोफ़ोन आपका सुर दिखाने और अंक देने के लिए इस्तेमाल होता है; आपकी रिकॉर्डिंग इसी डिवाइस पर रहती है। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The words (tap a line to start there) | ਬੋਲ (ਉੱਥੋਂ ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਪੰਕਤੀ ਉੱਤੇ ਦਬਾਓ) | बोल (वहाँ से शुरू करने के लिए पंक्ति पर दबाएँ) |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Sing from {time}: {line} | {time} ਤੋਂ ਗਾਓ: {line} | {time} से गाएँ: {line} |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your singing | ਤੁਹਾਡਾ ਗਾਇਆ | आपका गाना |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Score {score} · Grade {grade} | ਅੰਕ {score} · ਗ੍ਰੇਡ {grade} | अंक {score} · ग्रेड {grade} |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Well done | ਸ਼ਾਬਾਸ਼ | शाबाश |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | On the ragi's tune {score}% of the time your voice was heard, over {n} lines. | {n} ਪੰਕਤੀਆਂ ਵਿੱਚ, {score}% ਸਮਾਂ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਰਾਗੀ ਦੀ ਧੁਨ ਉੱਤੇ ਸੁਣੀ ਗਈ। | {n} पंक्तियों में, {score}% समय आपकी आवाज़ रागी की धुन पर सुनी गई। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The microphone was not allowed, so no score: allow it in the phone or browser settings to be scored. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਸੀ, ਇਸ ਲਈ ਕੋਈ ਅੰਕ ਨਹੀਂ: ਅੰਕ ਮਿਲਣ ਲਈ ਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦਿਓ। | माइक्रोफ़ोन की अनुमति नहीं थी, इसलिए कोई अंक नहीं: अंक मिलने के लिए फ़ोन या ब्राउज़र की सेटिंग में अनुमति दें। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The microphone could not be used here, so no score. | ਇੱਥੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ ਵਰਤਿਆ ਜਾ ਸਕਿਆ, ਇਸ ਲਈ ਕੋਈ ਅੰਕ ਨਹੀਂ। | यहाँ माइक्रोफ़ोन इस्तेमाल नहीं हो सका, इसलिए कोई अंक नहीं। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Too little singing was heard to give a score. Sing a little louder, with headphones on. | ਅੰਕ ਦੇਣ ਲਈ ਬਹੁਤ ਘੱਟ ਗਾਇਆ ਸੁਣਿਆ ਗਿਆ। ਹੈੱਡਫ਼ੋਨ ਲਗਾ ਕੇ ਥੋੜ੍ਹਾ ਉੱਚਾ ਗਾਓ। | अंक देने के लिए बहुत कम गाना सुनाई दिया। हेडफ़ोन लगाकर थोड़ा ऊँचा गाएँ। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Stop | ਰੋਕੋ | रोकें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Hear my singing | ਮੇਰਾ ਗਾਇਆ ਸੁਣੋ | मेरा गाना सुनें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Sing again | ਦੁਬਾਰਾ ਗਾਓ | फिर से गाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Practise the weakest line | ਸਭ ਤੋਂ ਕਮਜ਼ੋਰ ਪੰਕਤੀ ਦਾ ਅਭਿਆਸ ਕਰੋ | सबसे कमज़ोर पंक्ति का अभ्यास करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | No recording was kept (too short, or the recorder was not available). | ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਰੱਖੀ ਗਈ (ਬਹੁਤ ਛੋਟੀ ਸੀ, ਜਾਂ ਰਿਕਾਰਡਰ ਉਪਲਬਧ ਨਹੀਂ ਸੀ)। | कोई रिकॉर्डिंग नहीं रखी गई (बहुत छोटी थी, या रिकॉर्डर उपलब्ध नहीं था)। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your recording ({n} s) plays with the music; it stays on this device until you sing again. | ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ ({n} ਸਕਿੰਟ) ਸੰਗੀਤ ਨਾਲ ਚੱਲਦੀ ਹੈ; ਇਹ ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਰਹਿੰਦੀ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਦੁਬਾਰਾ ਨਹੀਂ ਗਾਉਂਦੇ। | आपकी रिकॉर्डिंग ({n} सेकंड) संगीत के साथ चलती है; यह इस डिवाइस पर रहती है जब तक आप फिर से नहीं गाते। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your recording | ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ | आपकी रिकॉर्डिंग |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your voice | ਤੁਹਾਡੀ ਆਵਾਜ਼ | आपकी आवाज़ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The music | ਸੰਗੀਤ | संगीत |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Voice timing | ਆਵਾਜ਼ ਦਾ ਸਮਾਂ | आवाज़ का समय |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Voice timing: later by {n} s | ਆਵਾਜ਼ ਦਾ ਸਮਾਂ: {n} ਸਕਿੰਟ ਪਿੱਛੇ | आवाज़ का समय: {n} सेकंड बाद में |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Voice timing: earlier by {n} s | ਆਵਾਜ਼ ਦਾ ਸਮਾਂ: {n} ਸਕਿੰਟ ਪਹਿਲਾਂ | आवाज़ का समय: {n} सेकंड पहले |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Earlier | ਪਹਿਲਾਂ | पहले |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Later | ਬਾਅਦ ਵਿੱਚ | बाद में |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | In step | ਸਹੀ ਮੇਲ | सही मेल |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Move my voice earlier against the music | ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਸੰਗੀਤ ਤੋਂ ਪਹਿਲਾਂ ਕਰੋ | मेरी आवाज़ को संगीत से पहले करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Move my voice later against the music | ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਸੰਗੀਤ ਤੋਂ ਬਾਅਦ ਵਿੱਚ ਕਰੋ | मेरी आवाज़ को संगीत से बाद में करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Put my voice back where it was recorded | ਮੇਰੀ ਆਵਾਜ਼ ਨੂੰ ਉੱਥੇ ਵਾਪਸ ਰੱਖੋ ਜਿੱਥੇ ਉਹ ਰਿਕਾਰਡ ਹੋਈ ਸੀ | मेरी आवाज़ को वहीं वापस रखें जहाँ वह रिकॉर्ड हुई थी |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | If your voice sounds behind the music, move it earlier while it plays. | ਜੇ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਸੰਗੀਤ ਤੋਂ ਪਿੱਛੇ ਲੱਗੇ, ਤਾਂ ਚੱਲਦਿਆਂ ਇਸ ਨੂੰ ਪਹਿਲਾਂ ਕਰੋ। | अगर आपकी आवाज़ संगीत से पीछे लगे, तो चलते समय इसे पहले करें। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Save my recording | ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਸਾਂਭੋ | मेरी रिकॉर्डिंग सहेजें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your voice is saved on its own: the kirtan's music is the artist's, so it is not put in the file. | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਇਕੱਲੀ ਸਾਂਭੀ ਜਾਂਦੀ ਹੈ: ਕੀਰਤਨ ਦਾ ਸੰਗੀਤ ਕਲਾਕਾਰ ਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਫ਼ਾਈਲ ਵਿੱਚ ਨਹੀਂ ਪਾਇਆ ਜਾਂਦਾ। | आपकी आवाज़ अकेली सहेजी जाती है: कीर्तन का संगीत कलाकार का है, इसलिए वह फ़ाइल में नहीं डाला जाता। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The recording could not be saved on this device. | ਰਿਕਾਰਡਿੰਗ ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਸਾਂਭੀ ਨਹੀਂ ਜਾ ਸਕੀ। | रिकॉर्डिंग इस डिवाइस पर सहेजी नहीं जा सकी। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Line by line | ਪੰਕਤੀ ਦਰ ਪੰਕਤੀ | पंक्ति दर पंक्ति |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Not heard | ਸੁਣਿਆ ਨਹੀਂ ਗਿਆ | सुनाई नहीं दिया |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Perfect | ਬਿਲਕੁਲ ਸਹੀ | बिल्कुल सही |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Great | ਬਹੁਤ ਵਧੀਆ | बहुत बढ़िया |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Good | ਚੰਗਾ | अच्छा |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Keep going | ਜਾਰੀ ਰੱਖੋ | जारी रखें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Score {score} | ਅੰਕ {score} | अंक {score} |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | No score yet | ਹਾਲੇ ਕੋਈ ਅੰਕ ਨਹੀਂ | अभी कोई अंक नहीं |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your note is on the tune | ਤੁਹਾਡਾ ਸੁਰ ਧੁਨ ਉੱਤੇ ਹੈ | आपका सुर धुन पर है |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Your note is off the tune | ਤੁਹਾਡਾ ਸੁਰ ਧੁਨ ਤੋਂ ਹਟਿਆ ਹੈ | आपका सुर धुन से हटा है |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The ragi's tune | ਰਾਗੀ ਦੀ ਧੁਨ | रागी की धुन |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The last line has been sung. | ਆਖ਼ਰੀ ਪੰਕਤੀ ਗਾਈ ਜਾ ਚੁੱਕੀ ਹੈ। | आख़िरी पंक्ति गाई जा चुकी है। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Next line in {n} s | ਅਗਲੀ ਪੰਕਤੀ {n} ਸਕਿੰਟ ਵਿੱਚ | अगली पंक्ति {n} सेकंड में |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Starting the music… | ਸੰਗੀਤ ਸ਼ੁਰੂ ਹੋ ਰਿਹਾ ਹੈ… | संगीत शुरू हो रहा है… |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The music could not be played. Press Finish, then Start singing again. | ਸੰਗੀਤ ਚਲਾਇਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। "ਮੁਕਾਓ" ਦਬਾਓ, ਫਿਰ ਦੁਬਾਰਾ "ਗਾਉਣਾ ਸ਼ੁਰੂ ਕਰੋ" ਦਬਾਓ। | संगीत चलाया नहीं जा सका। "समाप्त करें" दबाएँ, फिर दोबारा "गाना शुरू करें" दबाएँ। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The microphone is not allowed, so there is no note or score; the words still fill. Allow it in the phone or browser settings. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਕੋਈ ਸੁਰ ਜਾਂ ਅੰਕ ਨਹੀਂ; ਬੋਲ ਫਿਰ ਵੀ ਭਰਦੇ ਹਨ। ਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦਿਓ। | माइक्रोफ़ोन की अनुमति नहीं है, इसलिए कोई सुर या अंक नहीं; बोल फिर भी भरते हैं। फ़ोन या ब्राउज़र की सेटिंग में अनुमति दें। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | The microphone could not be used here, so there is no note or score. | ਇੱਥੇ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ ਵਰਤਿਆ ਜਾ ਸਕਿਆ, ਇਸ ਲਈ ਕੋਈ ਸੁਰ ਜਾਂ ਅੰਕ ਨਹੀਂ। | यहाँ माइक्रोफ़ोन इस्तेमाल नहीं हो सका, इसलिए कोई सुर या अंक नहीं। |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Pause the music | ਸੰਗੀਤ ਰੋਕੋ | संगीत रोकें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Play the music | ਸੰਗੀਤ ਚਲਾਓ | संगीत चलाएँ |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Ragi's voice: off | ਰਾਗੀ ਦੀ ਆਵਾਜ਼: ਬੰਦ | रागी की आवाज़: बंद |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Ragi's voice: on | ਰਾਗੀ ਦੀ ਆਵਾਜ਼: ਚਾਲੂ | रागी की आवाज़: चालू |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Turn the ragi's voice on as a guide | ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਸਹਾਰੇ ਵਜੋਂ ਚਾਲੂ ਕਰੋ | रागी की आवाज़ सहारे के रूप में चालू करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Turn the ragi's voice off, music only | ਰਾਗੀ ਦੀ ਆਵਾਜ਼ ਬੰਦ ਕਰੋ, ਸਿਰਫ਼ ਸੰਗੀਤ | रागी की आवाज़ बंद करें, केवल संगीत |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Start again | ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ | फिर से शुरू करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Start the singing again from the beginning | ਗਾਉਣਾ ਸ਼ੁਰੂ ਤੋਂ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ | गाना शुरू से फिर शुरू करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Finish | ਮੁਕਾਓ | समाप्त करें |
| app/sing/[id].tsx (Sing: one kirtan recording) (NEW DRAFT) | Finish and see your score | ਮੁਕਾਓ ਅਤੇ ਆਪਣੇ ਅੰਕ ਵੇਖੋ | समाप्त करें और अपने अंक देखें |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Chapter {n} | ਅਧਿਆਇ {n} | अध्याय {n} |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Meet the harmonium | ਹਾਰਮੋਨੀਅਮ ਨਾਲ ਜਾਣ-ਪਛਾਣ | हारमोनियम से परिचय |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | What it is and its four parts. | ਇਹ ਕੀ ਹੈ ਅਤੇ ਇਸ ਦੇ ਚਾਰ ਹਿੱਸੇ। | यह क्या है और इसके चार हिस्से। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Sitting and pumping | ਬੈਠਣਾ ਅਤੇ ਧੌਂਕਣੀ ਚਲਾਉਣੀ | बैठना और धौंकनी चलाना |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | How to sit, and how to move the bellows. | ਕਿਵੇਂ ਬੈਠਣਾ ਹੈ ਅਤੇ ਧੌਂਕਣੀ ਕਿਵੇਂ ਚਲਾਉਣੀ ਹੈ। | कैसे बैठना है और धौंकनी कैसे चलानी है। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Finding middle Sa | ਵਿਚਕਾਰਲਾ ਸਾ ਲੱਭਣਾ | बीच का सा ढूँढना |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Find home on the keyboard. | ਕੁੰਜੀਆਂ ਵਿੱਚ ਆਪਣਾ ਘਰ, ਸਾ, ਲੱਭੋ। | कुंजियों में अपना घर, सा, ढूँढें। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | The seven notes | ਸੱਤ ਸੁਰ | सात सुर |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Sa Re Ga Ma Pa Dha Ni, in English letters and Gurmukhi. | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ, ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਅਤੇ ਗੁਰਮੁਖੀ ਵਿੱਚ। | सा रे ग म प ध नि, अंग्रेज़ी अक्षरों और गुरमुखी में। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | White and black keys | ਚਿੱਟੀਆਂ ਅਤੇ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ | सफ़ेद और काली कुंजियाँ |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Shuddh, komal and tivra notes. | ਸ਼ੁੱਧ, ਕੋਮਲ ਅਤੇ ਤੀਵਰ ਸੁਰ। | शुद्ध, कोमल और तीव्र सुर। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Up and down the scale | ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਚੜ੍ਹਨਾ ਅਤੇ ਉਤਰਨਾ | सुरों की सीढ़ी चढ़ना और उतरना |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Aroh and avroh: going up and coming down. | ਆਰੋਹ ਅਤੇ ਅਵਰੋਹ: ਉੱਪਰ ਜਾਣਾ ਅਤੇ ਹੇਠਾਂ ਆਉਣਾ। | आरोह और अवरोह: ऊपर जाना और नीचे आना। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Little patterns | ਛੋਟੇ ਅਲੰਕਾਰ | छोटे अलंकार |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Finger numbers, then 3-note and 5-note patterns. | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ, ਫਿਰ 3 ਅਤੇ 5 ਸੁਰਾਂ ਦੇ ਅਲੰਕਾਰ। | उँगलियों के नंबर, फिर 3 और 5 सुरों के अलंकार। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | The drone | ਡਰੋਨ | ड्रोन |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Play over a note that keeps sounding. | ਇੱਕ ਲਗਾਤਾਰ ਵੱਜਦੇ ਸੁਰ ਦੇ ਨਾਲ ਵਜਾਓ। | एक लगातार बजते सुर के साथ बजाएँ। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Counting and keeping time | ਗਿਣਤੀ ਅਤੇ ਲੈਅ | गिनती और लय |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Count 4 beats and stay steady. | 4 ਮਾਤਰਾਂ ਗਿਣੋ ਅਤੇ ਇੱਕੋ ਚਾਲ ਰੱਖੋ। | 4 मात्राएँ गिनें और एक-सी चाल रखें। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Play along | ਨਾਲ-ਨਾਲ ਵਜਾਓ | साथ-साथ बजाएँ |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Tiny exercises, then a line written in sargam. | ਨਿੱਕੇ ਅਭਿਆਸ, ਫਿਰ ਸਰਗਮ ਵਿੱਚ ਲਿਖੀ ਇੱਕ ਲਾਈਨ। | नन्हे अभ्यास, फिर सरगम में लिखी एक पंक्ति। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Taal: Keherva and Dadra | ਤਾਲ: ਕਹਿਰਵਾ ਅਤੇ ਦਾਦਰਾ | ताल: कहरवा और दादरा |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Clap and wave a taal, then play sargam in it. | ਹੱਥਾਂ ਉੱਤੇ ਤਾਲੀ ਤੇ ਖਾਲੀ ਨਾਲ ਤਾਲ ਦਿਓ, ਫਿਰ ਉਸੇ ਤਾਲ ਵਿੱਚ ਸਰਗਮ ਵਜਾਓ। | हाथों पर ताली और खाली से ताल दें, फिर उसी ताल में सरगम बजाएँ। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Your own Sa, and singing | ਤੁਹਾਡਾ ਆਪਣਾ ਸਾ, ਅਤੇ ਗਾਉਣਾ | आपका अपना सा, और गाना |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Choose a Sa for your voice and sing with the harmonium. | ਆਪਣੀ ਆਵਾਜ਼ ਲਈ ਸਾ ਚੁਣੋ ਅਤੇ ਹਾਰਮੋਨੀਅਮ ਨਾਲ ਗਾਓ। | अपनी आवाज़ के लिए सा चुनें और हारमोनियम के साथ गाएँ। |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Daily riyaz | ਰੋਜ਼ਾਨਾ ਰਿਆਜ਼ | रोज़ का रियाज़ |
| src/harmonium/course.ts, the chapters of Start here (NEW DRAFT) | Alankars with the clicks, and a ten-minute daily plan. | ਕਲਿੱਕਾਂ ਨਾਲ ਅਲੰਕਾਰ, ਅਤੇ ਰੋਜ਼ ਦਸ ਮਿੰਟ ਦੀ ਯੋਜਨਾ। | क्लिक के साथ अलंकार, और रोज़ दस मिनट की योजना। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | What a harmonium is | ਹਾਰਮੋਨੀਅਮ ਕੀ ਹੈ | हारमोनियम क्या है |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | A harmonium is a small wooden box that makes music when air goes through it. Inside are thin metal strips called reeds. When air passes over a reed, it sings one note. | ਹਾਰਮੋਨੀਅਮ ਲੱਕੜ ਦਾ ਇੱਕ ਛੋਟਾ ਡੱਬਾ ਹੈ ਜੋ ਹਵਾ ਲੰਘਣ ਨਾਲ ਵੱਜਦਾ ਹੈ। ਇਸ ਦੇ ਅੰਦਰ ਧਾਤ ਦੀਆਂ ਪਤਲੀਆਂ ਪੱਤੀਆਂ ਹੁੰਦੀਆਂ ਹਨ, ਜਿਨ੍ਹਾਂ ਨੂੰ ਰੀਡ ਕਹਿੰਦੇ ਹਨ। ਜਦੋਂ ਹਵਾ ਕਿਸੇ ਰੀਡ ਉੱਤੋਂ ਲੰਘਦੀ ਹੈ, ਉਸ ਵਿੱਚੋਂ ਇੱਕ ਸੁਰ ਨਿਕਲਦਾ ਹੈ। | हारमोनियम लकड़ी का एक छोटा डिब्बा है जो हवा गुज़रने से बजता है। इसके अंदर धातु की पतली पत्तियाँ होती हैं, जिन्हें रीड कहते हैं। जब हवा किसी रीड के ऊपर से गुज़रती है, तो उससे एक सुर निकलता है। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | You push air in with the bellows, the folding part at the back. You choose which reeds sing by pressing the keys at the front. | ਹਵਾ ਤੁਸੀਂ ਧੌਂਕਣੀ ਨਾਲ ਭਰਦੇ ਹੋ, ਜੋ ਪਿਛਲੇ ਪਾਸੇ ਤਹਿਆਂ ਵਾਲਾ ਹਿੱਸਾ ਹੈ। ਕਿਹੜੀ ਰੀਡ ਵੱਜੇ, ਇਹ ਤੁਸੀਂ ਸਾਹਮਣੇ ਵਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦਬਾ ਕੇ ਚੁਣਦੇ ਹੋ। | हवा आप धौंकनी से भरते हैं, जो पीछे की ओर तहों वाला हिस्सा है। कौन-सी रीड बजे, यह आप सामने की कुंजियाँ दबाकर चुनते हैं। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | In the Gurdwara the harmonium is played for kirtan, the singing of shabads. In this app the sound comes from the phone, and you play the keys with your finger. | ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਹਾਰਮੋਨੀਅਮ ਕੀਰਤਨ ਲਈ, ਯਾਨੀ ਸ਼ਬਦ ਗਾਉਣ ਲਈ, ਵਜਾਇਆ ਜਾਂਦਾ ਹੈ। ਇਸ ਐਪ ਵਿੱਚ ਆਵਾਜ਼ ਫ਼ੋਨ ਵਿੱਚੋਂ ਆਉਂਦੀ ਹੈ ਅਤੇ ਕੁੰਜੀਆਂ ਤੁਸੀਂ ਉਂਗਲ ਨਾਲ ਵਜਾਉਂਦੇ ਹੋ। | गुरुद्वारे में हारमोनियम कीर्तन के लिए, यानी शबद गाने के लिए, बजाया जाता है। इस ऐप में आवाज़ फ़ोन से आती है और कुंजियाँ आप उँगली से बजाते हैं। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Press the glowing key and keep your finger on it. Lift your finger and the sound ends. | ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ ਅਤੇ ਉਂਗਲ ਉੱਤੇ ਹੀ ਰੱਖੋ। ਉਂਗਲ ਚੁੱਕੋਗੇ ਤਾਂ ਆਵਾਜ਼ ਬੰਦ ਹੋ ਜਾਵੇਗੀ। | चमकती कुंजी दबाएँ और उँगली उसी पर रखे रहें। उँगली उठाएँगे तो आवाज़ बंद हो जाएगी। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | The glowing key is the yellow one. Press it with one finger. | ਚਮਕਦੀ ਕੁੰਜੀ ਪੀਲੀ ਵਾਲੀ ਹੈ। ਇਸ ਨੂੰ ਇੱਕ ਉਂਗਲ ਨਾਲ ਦਬਾਓ। | चमकती कुंजी पीली वाली है। उसे एक उँगली से दबाएँ। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | The sound lasts as long as you hold the key down. | ਜਿੰਨੀ ਦੇਰ ਕੁੰਜੀ ਦੱਬੀ ਰਹੇਗੀ, ਆਵਾਜ਼ ਓਨੀ ਦੇਰ ਰਹੇਗੀ। | जितनी देर कुंजी दबी रहेगी, आवाज़ उतनी देर रहेगी। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | A harmonium is a box of reeds: air from the bellows makes them sing when you press a key. | ਹਾਰਮੋਨੀਅਮ ਰੀਡਾਂ ਦਾ ਡੱਬਾ ਹੈ: ਕੁੰਜੀ ਦਬਾਉਣ ਤੇ ਧੌਂਕਣੀ ਦੀ ਹਵਾ ਨਾਲ ਰੀਡ ਵੱਜਦੀ ਹੈ। | हारमोनियम रीडों का डिब्बा है: कुंजी दबाने पर धौंकनी की हवा से रीड बजती है। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Bellows give air. Keys choose the note. Hold a key to keep the sound. | ਧੌਂਕਣੀ ਹਵਾ ਦਿੰਦੀ ਹੈ। ਕੁੰਜੀ ਸੁਰ ਚੁਣਦੀ ਹੈ। ਆਵਾਜ਼ ਰੱਖਣ ਲਈ ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ। | धौंकनी हवा देती है। कुंजी सुर चुनती है। आवाज़ बनाए रखने के लिए कुंजी दबाए रखें। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | The four parts | ਚਾਰ ਹਿੱਸੇ | चार हिस्से |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Bellows: the folding part at the back. Your left hand opens and closes it to push air in. | ਧੌਂਕਣੀ: ਪਿਛਲੇ ਪਾਸੇ ਤਹਿਆਂ ਵਾਲਾ ਹਿੱਸਾ। ਹਵਾ ਭਰਨ ਲਈ ਤੁਹਾਡਾ ਖੱਬਾ ਹੱਥ ਇਸ ਨੂੰ ਖੋਲ੍ਹਦਾ ਅਤੇ ਬੰਦ ਕਰਦਾ ਹੈ। | धौंकनी: पीछे की ओर तहों वाला हिस्सा। हवा भरने के लिए आपका बायाँ हाथ इसे खोलता और बंद करता है। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Keys: the black and white keys at the front. Your right hand plays them. | ਕੁੰਜੀਆਂ: ਸਾਹਮਣੇ ਵਾਲੀਆਂ ਕਾਲੀਆਂ ਅਤੇ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। ਇਹ ਤੁਹਾਡਾ ਸੱਜਾ ਹੱਥ ਵਜਾਉਂਦਾ ਹੈ। | कुंजियाँ: सामने की काली और सफ़ेद कुंजियाँ। इन्हें आपका दायाँ हाथ बजाता है। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Stops: the knobs along the front. Pull a stop out to let air reach a set of reeds. With every stop pushed in, no sound comes out. | ਸਟਾਪ: ਸਾਹਮਣੇ ਲੱਗੀਆਂ ਖਿੱਚਣ ਵਾਲੀਆਂ ਕਿੱਲੀਆਂ। ਸਟਾਪ ਬਾਹਰ ਖਿੱਚੋ ਤਾਂ ਹਵਾ ਰੀਡਾਂ ਦੇ ਇੱਕ ਸੈੱਟ ਤੱਕ ਪਹੁੰਚਦੀ ਹੈ। ਜੇ ਸਾਰੇ ਸਟਾਪ ਅੰਦਰ ਹੋਣ ਤਾਂ ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ ਆਉਂਦੀ। | स्टॉप: सामने लगी खींचने वाली घुंडियाँ। स्टॉप बाहर खींचें तो हवा रीडों के एक सेट तक पहुँचती है। अगर सारे स्टॉप अंदर हों तो कोई आवाज़ नहीं आती। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Drone stops: some harmoniums have extra knobs that keep one note sounding by itself, with no key pressed. That steady note is called a drone. | ਡਰੋਨ ਸਟਾਪ: ਕੁਝ ਹਾਰਮੋਨੀਅਮਾਂ ਵਿੱਚ ਵਾਧੂ ਸਟਾਪ ਹੁੰਦੇ ਹਨ, ਜੋ ਬਿਨਾਂ ਕੋਈ ਕੁੰਜੀ ਦਬਾਏ ਇੱਕ ਸੁਰ ਆਪਣੇ ਆਪ ਵਜਾਉਂਦੇ ਰਹਿੰਦੇ ਹਨ। ਇਸ ਟਿਕਵੇਂ ਸੁਰ ਨੂੰ ਡਰੋਨ ਕਹਿੰਦੇ ਹਨ। | ड्रोन स्टॉप: कुछ हारमोनियमों में अतिरिक्त स्टॉप होते हैं, जो बिना कोई कुंजी दबाए एक सुर अपने आप बजाते रहते हैं। इस टिके हुए सुर को ड्रोन कहते हैं। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Tap each part of the drawing when it glows. | ਤਸਵੀਰ ਦਾ ਜਿਹੜਾ ਹਿੱਸਾ ਚਮਕੇ, ਉਸ ਨੂੰ ਦਬਾਓ। | चित्र का जो हिस्सा चमके, उसे दबाएँ। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Tap the part with the glowing yellow edge. | ਜਿਸ ਹਿੱਸੇ ਦਾ ਕਿਨਾਰਾ ਪੀਲਾ ਚਮਕ ਰਿਹਾ ਹੈ, ਉਸ ਨੂੰ ਦਬਾਓ। | जिस हिस्से का किनारा पीला चमक रहा है, उसे दबाएँ। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | The parts glow in this order: bellows, keys, stops, drone stops. | ਹਿੱਸੇ ਇਸ ਤਰਤੀਬ ਵਿੱਚ ਚਮਕਦੇ ਹਨ: ਧੌਂਕਣੀ, ਕੁੰਜੀਆਂ, ਸਟਾਪ, ਡਰੋਨ ਸਟਾਪ। | हिस्से इस क्रम में चमकते हैं: धौंकनी, कुंजियाँ, स्टॉप, ड्रोन स्टॉप। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Bellows for air, keys for notes, stops to open the reeds, drone stops for a note that keeps going. | ਹਵਾ ਲਈ ਧੌਂਕਣੀ, ਸੁਰਾਂ ਲਈ ਕੁੰਜੀਆਂ, ਰੀਡਾਂ ਖੋਲ੍ਹਣ ਲਈ ਸਟਾਪ, ਅਤੇ ਲਗਾਤਾਰ ਵੱਜਦੇ ਸੁਰ ਲਈ ਡਰੋਨ ਸਟਾਪ। | हवा के लिए धौंकनी, सुरों के लिए कुंजियाँ, रीड खोलने के लिए स्टॉप, और लगातार बजते सुर के लिए ड्रोन स्टॉप। |
| src/harmonium/course.ts, H1 Meet the harmonium (NEW DRAFT) | Left hand: bellows. Right hand: keys. Pull a stop out before you play. | ਖੱਬਾ ਹੱਥ: ਧੌਂਕਣੀ। ਸੱਜਾ ਹੱਥ: ਕੁੰਜੀਆਂ। ਵਜਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਸਟਾਪ ਬਾਹਰ ਖਿੱਚੋ। | बायाँ हाथ: धौंकनी। दायाँ हाथ: कुंजियाँ। बजाने से पहले एक स्टॉप बाहर खींचें। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | How to sit | ਕਿਵੇਂ ਬੈਠਣਾ ਹੈ | कैसे बैठें |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Sit on the floor with your legs crossed, or on a chair at a table. Put the harmonium flat in front of you, close enough that your elbows bend easily. | ਫ਼ਰਸ਼ ਉੱਤੇ ਚੌਕੜੀ ਮਾਰ ਕੇ ਬੈਠੋ, ਜਾਂ ਮੇਜ਼ ਕੋਲ ਕੁਰਸੀ ਉੱਤੇ। ਹਾਰਮੋਨੀਅਮ ਆਪਣੇ ਸਾਹਮਣੇ ਪੱਧਰਾ ਰੱਖੋ, ਇੰਨਾ ਨੇੜੇ ਕਿ ਕੂਹਣੀਆਂ ਸੌਖੀਆਂ ਮੁੜ ਸਕਣ। | फ़र्श पर पालथी मारकर बैठें, या मेज़ के पास कुर्सी पर। हारमोनियम अपने सामने समतल रखें, इतना पास कि कोहनियाँ आराम से मुड़ सकें। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Keep your back straight and your shoulders soft. The keys should be about level with your tummy, or a little higher. | ਪਿੱਠ ਸਿੱਧੀ ਰੱਖੋ ਅਤੇ ਮੋਢੇ ਢਿੱਲੇ। ਕੁੰਜੀਆਂ ਲਗਭਗ ਤੁਹਾਡੇ ਪੇਟ ਦੇ ਬਰਾਬਰ ਜਾਂ ਥੋੜ੍ਹੀਆਂ ਉੱਚੀਆਂ ਹੋਣ। | पीठ सीधी रखें और कंधे ढीले। कुंजियाँ लगभग आपके पेट के बराबर या थोड़ी ऊँची हों। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Your left hand rests on the bellows. Your right hand rests on the keys, fingers gently curved, as if holding a small ball. No harmonium yet? Sit the same way with the phone flat on a table. | ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ ਟਿਕਿਆ ਹੋਵੇ। ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ, ਉਂਗਲਾਂ ਥੋੜ੍ਹੀਆਂ ਮੁੜੀਆਂ, ਜਿਵੇਂ ਛੋਟੀ ਗੇਂਦ ਫੜੀ ਹੋਵੇ। ਹਾਲੇ ਹਾਰਮੋਨੀਅਮ ਨਹੀਂ ਹੈ? ਫ਼ੋਨ ਮੇਜ਼ ਉੱਤੇ ਪੱਧਰਾ ਰੱਖੋ ਅਤੇ ਇਸੇ ਤਰ੍ਹਾਂ ਬੈਠੋ। | बायाँ हाथ धौंकनी पर टिका हो। दायाँ हाथ कुंजियों पर, उँगलियाँ थोड़ी मुड़ी हुई, जैसे छोटी गेंद पकड़ी हो। अभी हारमोनियम नहीं है? फ़ोन मेज़ पर समतल रखें और इसी तरह बैठें। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Get comfortable, then tick each line when it is true for you. | ਆਰਾਮ ਨਾਲ ਬੈਠ ਜਾਓ, ਫਿਰ ਜਿਹੜੀ ਲਾਈਨ ਤੁਹਾਡੇ ਲਈ ਠੀਕ ਹੋਵੇ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਉਂਦੇ ਜਾਓ। | आराम से बैठ जाएँ, फिर जो पंक्ति आपके लिए सही हो उस पर निशान लगाते जाएँ। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | I am sitting comfortably, with a straight back | ਮੇਰੀ ਪਿੱਠ ਸਿੱਧੀ ਹੈ ਅਤੇ ਮੈਂ ਆਰਾਮ ਵਿੱਚ ਹਾਂ | मेरी पीठ सीधी है और मैं आराम से हूँ |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | The harmonium (or phone) is flat in front of me | ਹਾਰਮੋਨੀਅਮ (ਜਾਂ ਫ਼ੋਨ) ਮੇਰੇ ਸਾਹਮਣੇ ਪੱਧਰਾ ਪਿਆ ਹੈ | हारमोनियम (या फ़ोन) मेरे सामने समतल रखा है |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | My left hand is on the bellows (or resting) | ਮੇਰਾ ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ ਹੈ (ਜਾਂ ਆਰਾਮ ਨਾਲ ਟਿਕਿਆ ਹੈ) | मेरा बायाँ हाथ धौंकनी पर है (या आराम से टिका है) |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | My right hand is resting on the keys | ਮੇਰਾ ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ ਟਿਕਿਆ ਹੈ | मेरा दायाँ हाथ कुंजियों पर टिका है |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Tick the line that glows. | ਜਿਹੜੀ ਲਾਈਨ ਚਮਕ ਰਹੀ ਹੈ, ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। | जो पंक्ति चमक रही है, उस पर निशान लगाएँ। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | No rush. Shake out your hands if they feel stiff. | ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। ਜੇ ਹੱਥ ਆਕੜੇ ਲੱਗਣ ਤਾਂ ਉਨ੍ਹਾਂ ਨੂੰ ਝਟਕ ਕੇ ਢਿੱਲੇ ਕਰ ਲਓ। | कोई जल्दी नहीं। हाथ अकड़े लगें तो उन्हें झटककर ढीला कर लें। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Sit tall and relaxed: left hand on the bellows, right hand on the keys. | ਸਿੱਧੇ ਅਤੇ ਢਿੱਲੇ ਹੋ ਕੇ ਬੈਠੋ: ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ, ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ। | सीधे और ढीले होकर बैठें: बायाँ हाथ धौंकनी पर, दायाँ हाथ कुंजियों पर। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Straight back, soft shoulders, curved fingers. | ਸਿੱਧੀ ਪਿੱਠ, ਢਿੱਲੇ ਮੋਢੇ, ਮੁੜੀਆਂ ਉਂਗਲਾਂ। | सीधी पीठ, ढीले कंधे, मुड़ी हुई उँगलियाँ। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Pumping the bellows | ਧੌਂਕਣੀ ਚਲਾਉਣੀ | धौंकनी चलाना |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Open the bellows a little, then push gently and steadily. Small, smooth strokes are better than big, fast ones. | ਧੌਂਕਣੀ ਥੋੜ੍ਹੀ ਖੋਲ੍ਹੋ, ਫਿਰ ਹੌਲੀ-ਹੌਲੀ, ਇੱਕਸਾਰ ਦਬਾਓ। ਵੱਡੇ ਤੇ ਤੇਜ਼ ਧੱਕਿਆਂ ਨਾਲੋਂ ਛੋਟੇ ਤੇ ਨਰਮ ਧੱਕੇ ਚੰਗੇ ਹਨ। | धौंकनी थोड़ी खोलें, फिर धीरे-धीरे, एक-सा दबाएँ। बड़े और तेज़ धक्कों से छोटे और नरम धक्के अच्छे हैं। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Keep the air going the whole time you play. If the air runs out the sound fades; if you push too hard it gets loud and harsh. | ਜਿੰਨੀ ਦੇਰ ਵਜਾਓ, ਹਵਾ ਚਲਦੀ ਰੱਖੋ। ਹਵਾ ਮੁੱਕ ਜਾਵੇ ਤਾਂ ਆਵਾਜ਼ ਮੱਧਮ ਪੈ ਜਾਂਦੀ ਹੈ; ਬਹੁਤ ਜ਼ੋਰ ਲਾਓ ਤਾਂ ਉੱਚੀ ਅਤੇ ਚੁੱਭਵੀਂ ਹੋ ਜਾਂਦੀ ਹੈ। | जितनी देर बजाएँ, हवा चलती रखें। हवा खत्म हो जाए तो आवाज़ मंद पड़ जाती है; बहुत ज़ोर लगाएँ तो तेज़ और चुभने वाली हो जाती है। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | In this app the bellows bar on the playing screens sets how loud the keys are. Here you can practise the movement on the pad. | ਇਸ ਐਪ ਵਿੱਚ ਵਜਾਉਣ ਵਾਲੀਆਂ ਸਕ੍ਰੀਨਾਂ ਉੱਤੇ ਧੌਂਕਣੀ ਦੀ ਪੱਟੀ ਨਾਲ ਕੁੰਜੀਆਂ ਦੀ ਆਵਾਜ਼ ਵਧਦੀ-ਘਟਦੀ ਹੈ। ਇੱਥੇ ਤੁਸੀਂ ਪੈਡ ਉੱਤੇ ਹੱਥ ਚਲਾਉਣ ਦਾ ਅਭਿਆਸ ਕਰ ਸਕਦੇ ਹੋ। | इस ऐप में बजाने वाली स्क्रीनों पर धौंकनी की पट्टी से कुंजियों की आवाज़ घटती-बढ़ती है। यहाँ आप पैड पर हाथ चलाने का अभ्यास कर सकते हैं। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Slide your finger across the pad, slowly, four times. Each slide is one stroke. | ਪੈਡ ਉੱਤੇ ਉਂਗਲ ਹੌਲੀ-ਹੌਲੀ ਇੱਕ ਪਾਸੇ ਤੋਂ ਦੂਜੇ ਪਾਸੇ ਫੇਰੋ, ਚਾਰ ਵਾਰ। ਹਰ ਵਾਰ ਇੱਕ ਧੱਕਾ ਹੈ। | पैड पर उँगली धीरे-धीरे एक ओर से दूसरी ओर फेरें, चार बार। हर बार एक धक्का है। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Put your finger on the pad, slide it across, then lift. | ਉਂਗਲ ਪੈਡ ਉੱਤੇ ਰੱਖੋ, ਦੂਜੇ ਪਾਸੇ ਤੱਕ ਫੇਰੋ, ਫਿਰ ਚੁੱਕ ਲਓ। | उँगली पैड पर रखें, दूसरी ओर तक फेरें, फिर उठा लें। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Slow and even is perfect. | ਹੌਲੀ ਅਤੇ ਇੱਕਸਾਰ: ਇਹੀ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | धीरे और एक-सा: यही सबसे अच्छा है। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Gentle, steady strokes keep the air, and the sound, flowing. | ਨਰਮ, ਇੱਕਸਾਰ ਧੱਕਿਆਂ ਨਾਲ ਹਵਾ ਵੀ ਚਲਦੀ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਆਵਾਜ਼ ਵੀ। | नरम, एक-से धक्कों से हवा भी चलती रहती है और आवाज़ भी। |
| src/harmonium/course.ts, H2 Sitting and pumping (NEW DRAFT) | Small, smooth strokes. Never press keys with no air. | ਛੋਟੇ, ਨਰਮ ਧੱਕੇ। ਹਵਾ ਤੋਂ ਬਿਨਾਂ ਕੁੰਜੀਆਂ ਕਦੇ ਨਾ ਦਬਾਓ। | छोटे, नरम धक्के। बिना हवा के कुंजियाँ कभी न दबाएँ। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Black keys in twos and threes | ਦੋ-ਦੋ ਅਤੇ ਤਿੰਨ-ਤਿੰਨ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ | दो-दो और तीन-तीन काली कुंजियाँ |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Look at the black keys. They come in groups: two together, then three together, again and again. | ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਵੇਖੋ। ਇਹ ਟੋਲੀਆਂ ਵਿੱਚ ਹਨ: ਪਹਿਲਾਂ ਦੋ ਇਕੱਠੀਆਂ, ਫਿਰ ਤਿੰਨ ਇਕੱਠੀਆਂ, ਵਾਰ-ਵਾਰ ਇਸੇ ਤਰ੍ਹਾਂ। | काली कुंजियाँ देखें। ये समूहों में हैं: पहले दो एक साथ, फिर तीन एक साथ, बार-बार इसी तरह। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Sa is the white key just to the left of each group of two black keys. Sa is home: most music starts and ends there. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੀ ਹਰ ਟੋਲੀ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। ਸਾ ਘਰ ਹੈ: ਬਹੁਤਾ ਸੰਗੀਤ ਇੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ ਅਤੇ ਇੱਥੇ ਹੀ ਮੁੱਕਦਾ ਹੈ। | दो काली कुंजियों के हर समूह के ठीक बाईं ओर की सफ़ेद कुंजी सा है। सा घर है: ज़्यादातर संगीत यहीं से शुरू होता है और यहीं खत्म होता है। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | There are several Sa keys. The one near the middle is middle Sa. In this app it has an orange stripe at the top. | ਸਾ ਦੀਆਂ ਕਈ ਕੁੰਜੀਆਂ ਹਨ। ਜਿਹੜੀ ਵਿਚਕਾਰ ਜਿਹੇ ਹੈ, ਉਹ ਵਿਚਕਾਰਲਾ ਸਾ ਹੈ। ਇਸ ਐਪ ਵਿੱਚ ਉਸ ਦੇ ਉੱਪਰਲੇ ਸਿਰੇ ਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | सा की कई कुंजियाँ हैं। जो लगभग बीच में है, वह बीच का सा है। इस ऐप में उसके ऊपरी सिरे पर नारंगी पट्टी है। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Press middle Sa: the glowing key with the orange stripe. | ਵਿਚਕਾਰਲਾ ਸਾ ਦਬਾਓ: ਸੰਤਰੀ ਪੱਟੀ ਵਾਲੀ ਚਮਕਦੀ ਕੁੰਜੀ। | बीच का सा दबाएँ: नारंगी पट्टी वाली चमकती कुंजी। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Find two black keys side by side. Sa is the white key just left of them. | ਨਾਲ-ਨਾਲ ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਲੱਭੋ। ਉਨ੍ਹਾਂ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। | साथ-साथ दो काली कुंजियाँ ढूँढें। उनके ठीक बाईं ओर की सफ़ेद कुंजी सा है। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Look for the orange stripe at the top of the key. | ਕੁੰਜੀ ਦੇ ਉੱਪਰਲੇ ਸਿਰੇ ਤੇ ਸੰਤਰੀ ਪੱਟੀ ਲੱਭੋ। | कुंजी के ऊपरी सिरे पर नारंगी पट्टी ढूँढें। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Sa is the white key just left of the two black keys. Middle Sa has the orange stripe. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। ਵਿਚਕਾਰਲੇ ਸਾ ਉੱਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | दो काली कुंजियों के ठीक बाईं ओर की सफ़ेद कुंजी सा है। बीच के सा पर नारंगी पट्टी है। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Two black keys together: Sa is on their left. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਇਕੱਠੀਆਂ: ਸਾ ਉਨ੍ਹਾਂ ਦੇ ਖੱਬੇ ਪਾਸੇ ਹੈ। | दो काली कुंजियाँ एक साथ: सा उनके बाईं ओर है। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Sa, low and high | ਸਾ, ਨੀਵਾਂ ਅਤੇ ਉੱਚਾ | सा, नीचा और ऊँचा |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Count twelve keys to the right of Sa (seven white and five black) and you reach Sa again, sounding higher. Twelve keys to the left is a lower Sa. | ਸਾ ਤੋਂ ਸੱਜੇ ਪਾਸੇ ਬਾਰਾਂ ਕੁੰਜੀਆਂ (ਸੱਤ ਚਿੱਟੀਆਂ ਅਤੇ ਪੰਜ ਕਾਲੀਆਂ) ਗਿਣੋ ਤਾਂ ਫਿਰ ਸਾ ਆ ਜਾਂਦਾ ਹੈ, ਪਰ ਉੱਚਾ। ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਖੱਬੇ ਪਾਸੇ ਨੀਵਾਂ ਸਾ ਹੈ। | सा से दाईं ओर बारह कुंजियाँ (सात सफ़ेद और पाँच काली) गिनें तो फिर सा आ जाता है, पर ऊँचा। बारह कुंजियाँ बाईं ओर नीचा सा है। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | The keys from one Sa up to the next are called an octave. This keyboard has three: low, middle and high. | ਇੱਕ ਸਾ ਤੋਂ ਅਗਲੇ ਸਾ ਤੱਕ ਦੀਆਂ ਕੁੰਜੀਆਂ ਨੂੰ ਸਪਤਕ ਕਹਿੰਦੇ ਹਨ। ਇਸ ਕੀ-ਬੋਰਡ ਵਿੱਚ ਤਿੰਨ ਹਨ: ਨੀਵਾਂ, ਵਿਚਕਾਰਲਾ ਅਤੇ ਉੱਚਾ। | एक सा से अगले सा तक की कुंजियों को सप्तक कहते हैं। इस कीबोर्ड में तीन हैं: नीचा, बीच का और ऊँचा। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | A dot above a note name means the high octave. A dot below means the low one. | ਸੁਰ ਦੇ ਨਾਮ ਉੱਤੇ ਬਿੰਦੀ ਦਾ ਮਤਲਬ ਉੱਚਾ ਸਪਤਕ ਹੈ। ਹੇਠਾਂ ਬਿੰਦੀ ਦਾ ਮਤਲਬ ਨੀਵਾਂ। | सुर के नाम के ऊपर बिंदी का मतलब ऊँचा सप्तक है। नीचे बिंदी का मतलब नीचा। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Play low Sa, then middle Sa, then high Sa. Follow the glow. | ਨੀਵਾਂ ਸਾ ਵਜਾਓ, ਫਿਰ ਵਿਚਕਾਰਲਾ ਸਾ, ਫਿਰ ਉੱਚਾ ਸਾ। ਚਮਕ ਦੇ ਪਿੱਛੇ ਚੱਲੋ। | नीचा सा बजाएँ, फिर बीच का सा, फिर ऊँचा सा। चमक के पीछे चलें। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Use the Low, Middle and High buttons under the keys to move along the keyboard. | ਕੀ-ਬੋਰਡ ਉੱਤੇ ਅੱਗੇ-ਪਿੱਛੇ ਜਾਣ ਲਈ ਕੁੰਜੀਆਂ ਹੇਠਲੇ "ਨੀਵਾਂ", "ਵਿਚਕਾਰਲਾ" ਅਤੇ "ਉੱਚਾ" ਬਟਨ ਵਰਤੋ। | कीबोर्ड पर आगे-पीछे जाने के लिए कुंजियों के नीचे के "नीचा", "बीच का" और "ऊँचा" बटन इस्तेमाल करें। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | The glow moves for you. Press it, then look for the next one. | ਚਮਕ ਆਪਣੇ ਆਪ ਅੱਗੇ ਜਾਂਦੀ ਹੈ। ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ, ਫਿਰ ਅਗਲੀ ਵੇਖੋ। | चमक अपने आप आगे बढ़ती है। चमकती कुंजी दबाएँ, फिर अगली देखें। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Every Sa sounds like home; the octave tells you how high or low. | ਹਰ ਸਾ ਘਰ ਵਰਗਾ ਲੱਗਦਾ ਹੈ; ਸਪਤਕ ਦੱਸਦਾ ਹੈ ਕਿ ਉਹ ਕਿੰਨਾ ਉੱਚਾ ਜਾਂ ਨੀਵਾਂ ਹੈ। | हर सा घर जैसा लगता है; सप्तक बताता है कि वह कितना ऊँचा या नीचा है। |
| src/harmonium/course.ts, H3 Finding middle Sa (NEW DRAFT) | Twelve keys up from Sa is Sa again: one octave higher. | ਸਾ ਤੋਂ ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਉੱਪਰ ਫਿਰ ਸਾ ਹੈ: ਇੱਕ ਸਪਤਕ ਉੱਚਾ। | सा से बारह कुंजियाँ ऊपर फिर सा है: एक सप्तक ऊँचा। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Sa, Re, Ga | ਸਾ, ਰੇ, ਗਾ | सा, रे, ग |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Kirtan uses seven main notes, called swaras (or sur): Sa, Re, Ga, Ma, Pa, Dha and Ni. Said in order, they are called sargam. | ਕੀਰਤਨ ਵਿੱਚ ਸੱਤ ਮੁੱਖ ਸੁਰ ਵਰਤੇ ਜਾਂਦੇ ਹਨ, ਜਿਨ੍ਹਾਂ ਨੂੰ ਸਵਰ ਵੀ ਕਹਿੰਦੇ ਹਨ: ਸਾ, ਰੇ, ਗਾ, ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ। ਤਰਤੀਬ ਨਾਲ ਬੋਲੋ ਤਾਂ ਇਹ ਸਰਗਮ ਹੈ। | कीर्तन में सात मुख्य सुर इस्तेमाल होते हैं, जिन्हें स्वर भी कहते हैं: सा, रे, ग, म, प, ध और नि। क्रम से बोलें तो यह सरगम है। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Start with the first three. From middle Sa, walk right along the white keys: Sa, Re, Ga. | ਪਹਿਲੇ ਤਿੰਨ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਵਿਚਕਾਰਲੇ ਸਾ ਤੋਂ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਸੱਜੇ ਪਾਸੇ ਚੱਲੋ: ਸਾ, ਰੇ, ਗਾ। | पहले तीन से शुरू करें। बीच के सा से सफ़ेद कुंजियों पर दाईं ओर चलें: सा, रे, ग। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | In writing, each note is often shortened to its first letter: S, R, G. | ਲਿਖਣ ਵੇਲੇ ਅਕਸਰ ਹਰ ਸੁਰ ਦੇ ਅੰਗਰੇਜ਼ੀ ਨਾਮ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਹੀ ਲਿਖਿਆ ਜਾਂਦਾ ਹੈ: S, R, G। | लिखते समय अक्सर हर सुर के अंग्रेज़ी नाम का पहला अक्षर ही लिखा जाता है: S, R, G। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Play Sa, Re, Ga: one white key at a time, moving right. | ਸਾ, ਰੇ, ਗਾ ਵਜਾਓ: ਇੱਕ-ਇੱਕ ਚਿੱਟੀ ਕੁੰਜੀ, ਸੱਜੇ ਪਾਸੇ ਜਾਂਦੇ ਹੋਏ। | सा, रे, ग बजाएँ: एक-एक सफ़ेद कुंजी, दाईं ओर जाते हुए। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Each note is the next white key to the right. | ਹਰ ਅਗਲਾ ਸੁਰ ਸੱਜੇ ਪਾਸੇ ਦੀ ਅਗਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | हर अगला सुर दाईं ओर की अगली सफ़ेद कुंजी है। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Say the names aloud as you press: Sa, Re, Ga. | ਦਬਾਉਂਦੇ ਸਮੇਂ ਨਾਮ ਉੱਚੀ ਬੋਲੋ: ਸਾ, ਰੇ, ਗਾ। | दबाते समय नाम ज़ोर से बोलें: सा, रे, ग। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Sa, Re, Ga are three white keys in a row, starting from Sa. | ਸਾ, ਰੇ, ਗਾ ਸਾ ਤੋਂ ਸ਼ੁਰੂ ਹੋ ਕੇ ਨਾਲ-ਨਾਲ ਤਿੰਨ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਹਨ। | सा, रे, ग सा से शुरू होकर साथ-साथ की तीन सफ़ेद कुंजियाँ हैं। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | S R G = Sa Re Ga: three white keys in a row. | S R G = ਸਾ ਰੇ ਗਾ: ਨਾਲ-ਨਾਲ ਤਿੰਨ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। | S R G = सा रे ग: साथ-साथ की तीन सफ़ेद कुंजियाँ। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Ma, Pa, Dha, Ni | ਮਾ, ਪਾ, ਧਾ, ਨੀ | म, प, ध, नि |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Keep walking right on the white keys. After Ga come Ma, Pa, Dha and Ni. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਸੱਜੇ ਪਾਸੇ ਚੱਲਦੇ ਜਾਓ। ਗਾ ਤੋਂ ਬਾਅਦ ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ ਆਉਂਦੇ ਹਨ। | सफ़ेद कुंजियों पर दाईं ओर चलते जाएँ। ग के बाद म, प, ध और नि आते हैं। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Pa sounds strong and steady with Sa, like a second home. Listen for it. | ਪਾ ਸਾ ਦੇ ਨਾਲ ਤਕੜਾ ਅਤੇ ਟਿਕਵਾਂ ਲੱਗਦਾ ਹੈ, ਜਿਵੇਂ ਦੂਜਾ ਘਰ। ਇਸ ਨੂੰ ਧਿਆਨ ਨਾਲ ਸੁਣੋ। | प सा के साथ मज़बूत और टिका हुआ लगता है, जैसे दूसरा घर। इसे ध्यान से सुनें। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Their letters are M, P, D and N. | ਇਨ੍ਹਾਂ ਦੇ ਅੱਖਰ M, P, D ਅਤੇ N ਹਨ। | इनके अक्षर M, P, D और N हैं। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Play Ma, Pa, Dha, Ni, moving right on the white keys. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਸੱਜੇ ਪਾਸੇ ਜਾਂਦੇ ਹੋਏ ਮਾ, ਪਾ, ਧਾ, ਨੀ ਵਜਾਓ। | सफ़ेद कुंजियों पर दाईं ओर जाते हुए म, प, ध, नि बजाएँ। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Ma is the white key just after Ga. | ਮਾ ਗਾ ਤੋਂ ਬਿਲਕੁਲ ਅਗਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | म ग के ठीक बाद की सफ़ेद कुंजी है। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Ni is the last white key before the next Sa. | ਨੀ ਅਗਲੇ ਸਾ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲੀ ਆਖ਼ਰੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | नि अगले सा से पहले की आख़िरी सफ़ेद कुंजी है। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Ma, Pa, Dha, Ni follow Ga on the white keys. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਗਾ ਤੋਂ ਬਾਅਦ ਮਾ, ਪਾ, ਧਾ, ਨੀ ਆਉਂਦੇ ਹਨ। | सफ़ेद कुंजियों पर ग के बाद म, प, ध, नि आते हैं। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | M P D N = Ma Pa Dha Ni. | M P D N = ਮਾ ਪਾ ਧਾ ਨੀ। | M P D N = म प ध नि। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | All seven, and Sa again | ਸਾਰੇ ਸੱਤ, ਅਤੇ ਫਿਰ ਸਾ | सातों, और फिर सा |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Now all of them: Sa Re Ga Ma Pa Dha Ni. After Ni comes Sa again, one octave higher. | ਹੁਣ ਸਾਰੇ ਇਕੱਠੇ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ। ਨੀ ਤੋਂ ਬਾਅਦ ਫਿਰ ਸਾ ਆਉਂਦਾ ਹੈ, ਇੱਕ ਸਪਤਕ ਉੱਚਾ। | अब सब एक साथ: सा रे ग म प ध नि। नि के बाद फिर सा आता है, एक सप्तक ऊँचा। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | That high Sa makes eight keys in all, from Sa to Sa. | ਉਸ ਉੱਚੇ ਸਾ ਸਮੇਤ, ਸਾ ਤੋਂ ਸਾ ਤੱਕ ਕੁੱਲ ਅੱਠ ਕੁੰਜੀਆਂ ਬਣਦੀਆਂ ਹਨ। | उस ऊँचे सा सहित, सा से सा तक कुल आठ कुंजियाँ बनती हैं। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Play all seven notes and the high Sa, one after another. | ਸਾਰੇ ਸੱਤ ਸੁਰ ਅਤੇ ਉੱਚਾ ਸਾ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਵਜਾਓ। | सातों सुर और ऊँचा सा, एक के बाद एक बजाएँ। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Every note here is a white key. Just keep moving right. | ਇੱਥੇ ਹਰ ਸੁਰ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਬੱਸ ਸੱਜੇ ਪਾਸੇ ਚੱਲਦੇ ਜਾਓ। | यहाँ हर सुर सफ़ेद कुंजी है। बस दाईं ओर चलते जाएँ। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | If you lose your place, look for the glow. | ਜੇ ਭੁੱਲ ਜਾਓ ਕਿ ਕਿੱਥੇ ਸੀ, ਤਾਂ ਚਮਕ ਲੱਭੋ। | अगर भूल जाएँ कि कहाँ थे, तो चमक ढूँढें। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | Sa Re Ga Ma Pa Dha Ni, then Sa again: eight white keys. | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ, ਫਿਰ ਮੁੜ ਸਾ: ਅੱਠ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। | सा रे ग म प ध नि, फिर दोबारा सा: आठ सफ़ेद कुंजियाँ। |
| src/harmonium/course.ts, H4 The seven notes (NEW DRAFT) | S R G M P D N S'. The dot or mark after S means the high Sa. | S R G M P D N S'। S ਤੋਂ ਬਾਅਦ ਬਿੰਦੀ ਜਾਂ ਨਿਸ਼ਾਨ ਦਾ ਮਤਲਬ ਉੱਚਾ ਸਾ ਹੈ। | S R G M P D N S'। S के बाद बिंदी या निशान का मतलब ऊँचा सा है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Soft notes on black keys | ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਕੋਮਲ ਸੁਰ | काली कुंजियों पर कोमल सुर |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | The seven notes you know are all white keys. These plain forms are called shuddh, which means natural. | ਜਿਹੜੇ ਸੱਤ ਸੁਰ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ, ਉਹ ਸਾਰੇ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਹਨ। ਇਨ੍ਹਾਂ ਸਾਦੇ ਰੂਪਾਂ ਨੂੰ ਸ਼ੁੱਧ ਕਹਿੰਦੇ ਹਨ, ਯਾਨੀ ਕੁਦਰਤੀ। | जो सात सुर आप जानते हैं, वे सब सफ़ेद कुंजियाँ हैं। इन सादे रूपों को शुद्ध कहते हैं, यानी प्राकृतिक। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Re, Ga, Dha and Ni also have a softer form one key to the left, on a black key. The soft form is called komal. In this app komal notes are underlined. | ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਦਾ ਇੱਕ ਨਰਮ ਰੂਪ ਵੀ ਹੈ, ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ, ਕਾਲੀ ਕੁੰਜੀ ਉੱਤੇ। ਨਰਮ ਰੂਪ ਨੂੰ ਕੋਮਲ ਕਹਿੰਦੇ ਹਨ। ਇਸ ਐਪ ਵਿੱਚ ਕੋਮਲ ਸੁਰਾਂ ਦੇ ਹੇਠਾਂ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | रे, ग, ध और नि का एक नरम रूप भी है, एक कुंजी बाईं ओर, काली कुंजी पर। नरम रूप को कोमल कहते हैं। इस ऐप में कोमल सुरों के नीचे रेखा होती है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Listen to Re, then komal Re: the komal one is a little lower and gentler. | ਰੇ ਸੁਣੋ, ਫਿਰ ਕੋਮਲ ਰੇ: ਕੋਮਲ ਵਾਲਾ ਥੋੜ੍ਹਾ ਨੀਵਾਂ ਅਤੇ ਨਰਮ ਹੈ। | रे सुनें, फिर कोमल रे: कोमल वाला थोड़ा नीचा और नरम है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Play Re, then komal Re, then Ga, then komal Ga. | ਰੇ ਵਜਾਓ, ਫਿਰ ਕੋਮਲ ਰੇ, ਫਿਰ ਗਾ, ਫਿਰ ਕੋਮਲ ਗਾ। | रे बजाएँ, फिर कोमल रे, फिर ग, फिर कोमल ग। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Komal is one key to the left: the black key just before the white one. | ਕੋਮਲ ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ ਹੈ: ਚਿੱਟੀ ਕੁੰਜੀ ਤੋਂ ਬਿਲਕੁਲ ਪਹਿਲਾਂ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ। | कोमल एक कुंजी बाईं ओर है: सफ़ेद कुंजी से ठीक पहले की काली कुंजी। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | The underlined name is the komal note. | ਜਿਸ ਨਾਮ ਹੇਠਾਂ ਲਕੀਰ ਹੈ, ਉਹ ਕੋਮਲ ਸੁਰ ਹੈ। | जिस नाम के नीचे रेखा है, वह कोमल सुर है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Shuddh notes are the white keys; komal Re, Ga, Dha and Ni are one key to the left. | ਸ਼ੁੱਧ ਸੁਰ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਹਨ; ਕੋਮਲ ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ ਹਨ। | शुद्ध सुर सफ़ेद कुंजियाँ हैं; कोमल रे, ग, ध और नि एक कुंजी बाईं ओर हैं। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Komal = soft = one key left. Only Re, Ga, Dha and Ni can be komal. | ਕੋਮਲ = ਨਰਮ = ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ। ਸਿਰਫ਼ ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਕੋਮਲ ਹੋ ਸਕਦੇ ਹਨ। | कोमल = नरम = एक कुंजी बाईं ओर। सिर्फ़ रे, ग, ध और नि कोमल हो सकते हैं। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Tivra Ma | ਤੀਵਰ ਮਾ | तीव्र म |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Ma is different. Its other form is one key to the right, on a black key, and sounds a little higher. It is called tivra Ma, which means sharp Ma. | ਮਾ ਵੱਖਰਾ ਹੈ। ਇਸ ਦਾ ਦੂਜਾ ਰੂਪ ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ, ਕਾਲੀ ਕੁੰਜੀ ਉੱਤੇ ਹੈ ਅਤੇ ਥੋੜ੍ਹਾ ਉੱਚਾ ਵੱਜਦਾ ਹੈ। ਇਸ ਨੂੰ ਤੀਵਰ ਮਾ ਕਹਿੰਦੇ ਹਨ, ਯਾਨੀ ਤਿੱਖਾ ਮਾ। | म अलग है। इसका दूसरा रूप एक कुंजी दाईं ओर, काली कुंजी पर है और थोड़ा ऊँचा बजता है। इसे तीव्र म कहते हैं, यानी तीखा म। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | In this app tivra Ma has a small line above its name. | ਇਸ ਐਪ ਵਿੱਚ ਤੀਵਰ ਮਾ ਦੇ ਨਾਮ ਉੱਤੇ ਛੋਟੀ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | इस ऐप में तीव्र म के नाम के ऊपर छोटी रेखा होती है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Sa and Pa never change. They have only one form each. | ਸਾ ਅਤੇ ਪਾ ਕਦੇ ਨਹੀਂ ਬਦਲਦੇ। ਇਨ੍ਹਾਂ ਦਾ ਇੱਕ-ਇੱਕ ਹੀ ਰੂਪ ਹੈ। | सा और प कभी नहीं बदलते। इनका एक-एक ही रूप है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Play Ma, then tivra Ma, then Ma again. | ਮਾ ਵਜਾਓ, ਫਿਰ ਤੀਵਰ ਮਾ, ਫਿਰ ਮੁੜ ਮਾ। | म बजाएँ, फिर तीव्र म, फिर दोबारा म। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Tivra Ma is the black key just to the right of Ma. | ਤੀਵਰ ਮਾ, ਮਾ ਦੇ ਬਿਲਕੁਲ ਸੱਜੇ ਪਾਸੇ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ। | तीव्र म, म के ठीक दाईं ओर की काली कुंजी है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Back to Ma: the white key just to the left. | ਮਾ ਉੱਤੇ ਵਾਪਸ: ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ। | म पर वापस: ठीक बाईं ओर की सफ़ेद कुंजी। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Tivra Ma is one key to the right of Ma; Sa and Pa never change. | ਤੀਵਰ ਮਾ, ਮਾ ਤੋਂ ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ ਹੈ; ਸਾ ਅਤੇ ਪਾ ਕਦੇ ਨਹੀਂ ਬਦਲਦੇ। | तीव्र म, म से एक कुंजी दाईं ओर है; सा और प कभी नहीं बदलते। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Tivra = sharp = one key right. Only Ma can be tivra. | ਤੀਵਰ = ਤਿੱਖਾ = ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ। ਸਿਰਫ਼ ਮਾ ਤੀਵਰ ਹੋ ਸਕਦਾ ਹੈ। | तीव्र = तीखा = एक कुंजी दाईं ओर। सिर्फ़ म तीव्र हो सकता है। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | All twelve keys | ਸਾਰੀਆਂ ਬਾਰਾਂ ਕੁੰਜੀਆਂ | सारी बारह कुंजियाँ |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | From Sa up to the next Sa there are twelve keys: seven white and five black. Now every one of them has a name. | ਸਾ ਤੋਂ ਅਗਲੇ ਸਾ ਤੱਕ ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਹਨ: ਸੱਤ ਚਿੱਟੀਆਂ ਅਤੇ ਪੰਜ ਕਾਲੀਆਂ। ਹੁਣ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਹਰ ਇੱਕ ਦਾ ਨਾਮ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ। | सा से अगले सा तक बारह कुंजियाँ हैं: सात सफ़ेद और पाँच काली। अब इनमें से हर एक का नाम आप जानते हैं। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Play them all, one after another, white and black. Go slowly and listen to each one. | ਸਾਰੀਆਂ ਨੂੰ ਵਜਾਓ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ, ਚਿੱਟੀਆਂ ਵੀ ਤੇ ਕਾਲੀਆਂ ਵੀ। ਹੌਲੀ ਚੱਲੋ ਅਤੇ ਹਰ ਇੱਕ ਨੂੰ ਸੁਣੋ। | सबको बजाएँ, एक के बाद एक, सफ़ेद भी और काली भी। धीरे चलें और हर एक को सुनें। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Play every key from middle Sa to high Sa, white and black, moving right. | ਵਿਚਕਾਰਲੇ ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਹਰ ਕੁੰਜੀ ਵਜਾਓ, ਚਿੱਟੀ ਅਤੇ ਕਾਲੀ, ਸੱਜੇ ਪਾਸੇ ਜਾਂਦੇ ਹੋਏ। | बीच के सा से ऊँचे सा तक हर कुंजी बजाएँ, सफ़ेद और काली, दाईं ओर जाते हुए। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Every next key is the very next one to the right, black or white. | ਹਰ ਵਾਰ ਬਿਲਕੁਲ ਨਾਲ ਵਾਲੀ ਸੱਜੀ ਕੁੰਜੀ ਆਉਂਦੀ ਹੈ, ਭਾਵੇਂ ਕਾਲੀ ਹੋਵੇ ਜਾਂ ਚਿੱਟੀ। | हर बार ठीक साथ वाली दाईं कुंजी आती है, चाहे काली हो या सफ़ेद। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Missed one? Just press the glowing key; nothing is lost. | ਕੋਈ ਖੁੰਝ ਗਈ? ਬੱਸ ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ; ਕੁਝ ਨਹੀਂ ਵਿਗੜਿਆ। | कोई छूट गई? बस चमकती कुंजी दबाएँ; कुछ नहीं बिगड़ा। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | Twelve keys make an octave: seven shuddh, four komal and one tivra. | ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਨਾਲ ਇੱਕ ਸਪਤਕ ਬਣਦਾ ਹੈ: ਸੱਤ ਸ਼ੁੱਧ, ਚਾਰ ਕੋਮਲ ਅਤੇ ਇੱਕ ਤੀਵਰ। | बारह कुंजियों से एक सप्तक बनता है: सात शुद्ध, चार कोमल और एक तीव्र। |
| src/harmonium/course.ts, H5 White and black keys (NEW DRAFT) | White and black, every key in turn: S r R g G M M# P d D n N S'. | ਚਿੱਟੀ ਅਤੇ ਕਾਲੀ, ਹਰ ਕੁੰਜੀ ਵਾਰੀ ਸਿਰ: S r R g G M M# P d D n N S'। | सफ़ेद और काली, हर कुंजी बारी-बारी से: S r R g G M M# P d D n N S'। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Going up: aroh | ਉੱਪਰ ਜਾਣਾ: ਆਰੋਹ | ऊपर जाना: आरोह |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Playing the notes one after another in order is playing a scale. | ਸੁਰਾਂ ਨੂੰ ਤਰਤੀਬ ਨਾਲ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਵਜਾਉਣਾ ਸੁਰਾਂ ਦੀ ਪੌੜੀ, ਯਾਨੀ ਸਕੇਲ, ਵਜਾਉਣਾ ਹੈ। | सुरों को क्रम से एक के बाद एक बजाना सुरों की सीढ़ी, यानी स्केल, बजाना है। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Going up from Sa to high Sa is called aroh. | ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਉੱਪਰ ਜਾਣ ਨੂੰ ਆਰੋਹ ਕਹਿੰਦੇ ਹਨ। | सा से ऊँचे सा तक ऊपर जाने को आरोह कहते हैं। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Keep each key down until you press the next one, so the notes join smoothly. | ਅਗਲੀ ਕੁੰਜੀ ਦਬਾਉਣ ਤੱਕ ਪਹਿਲੀ ਦੱਬੀ ਰੱਖੋ, ਤਾਂ ਜੋ ਸੁਰ ਇੱਕ-ਦੂਜੇ ਨਾਲ ਸੋਹਣੇ ਜੁੜ ਜਾਣ। | अगली कुंजी दबाने तक पहली दबाए रखें, ताकि सुर एक-दूसरे से अच्छी तरह जुड़ जाएँ। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Play up from middle Sa to high Sa, smoothly. | ਵਿਚਕਾਰਲੇ ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਜੋੜ ਕੇ ਵਜਾਓ। | बीच के सा से ऊँचे सा तक जोड़कर बजाएँ। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Up means moving right. | ਉੱਪਰ ਦਾ ਮਤਲਬ ਹੈ ਸੱਜੇ ਪਾਸੇ ਜਾਣਾ। | ऊपर का मतलब है दाईं ओर जाना। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Press the next key just as you lift the last one. | ਜਿਵੇਂ ਹੀ ਪਿਛਲੀ ਕੁੰਜੀ ਛੱਡੋ, ਉਸੇ ਵੇਲੇ ਅਗਲੀ ਦਬਾਓ। | जैसे ही पिछली कुंजी छोड़ें, उसी समय अगली दबाएँ। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Aroh is the scale going up, from Sa to high Sa. | ਆਰੋਹ ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਚੜ੍ਹਨਾ ਹੈ, ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ। | आरोह सुरों की सीढ़ी चढ़ना है, सा से ऊँचे सा तक। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Aroh: up, to the right. | ਆਰੋਹ: ਉੱਪਰ, ਸੱਜੇ ਪਾਸੇ। | आरोह: ऊपर, दाईं ओर। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Coming down: avroh | ਹੇਠਾਂ ਆਉਣਾ: ਅਵਰੋਹ | नीचे आना: अवरोह |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Coming down from high Sa back to Sa is called avroh. | ਉੱਚੇ ਸਾ ਤੋਂ ਵਾਪਸ ਸਾ ਤੱਕ ਹੇਠਾਂ ਆਉਣ ਨੂੰ ਅਵਰੋਹ ਕਹਿੰਦੇ ਹਨ। | ऊँचे सा से वापस सा तक नीचे आने को अवरोह कहते हैं। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | It is the same keys in the other direction, moving left. | ਕੁੰਜੀਆਂ ਉਹੀ ਹਨ, ਬੱਸ ਉਲਟੇ ਪਾਸੇ, ਖੱਬੇ ਵੱਲ ਜਾਂਦੇ ਹੋਏ। | कुंजियाँ वही हैं, बस उलटी दिशा में, बाईं ओर जाते हुए। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Play down from high Sa to middle Sa. | ਉੱਚੇ ਸਾ ਤੋਂ ਵਿਚਕਾਰਲੇ ਸਾ ਤੱਕ ਹੇਠਾਂ ਵੱਲ ਵਜਾਓ। | ऊँचे सा से बीच के सा तक नीचे की ओर बजाएँ। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Down means moving left. | ਹੇਠਾਂ ਦਾ ਮਤਲਬ ਹੈ ਖੱਬੇ ਪਾਸੇ ਜਾਣਾ। | नीचे का मतलब है बाईं ओर जाना। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Start on high Sa: the glowing key on the right. | ਉੱਚੇ ਸਾ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ: ਸੱਜੇ ਪਾਸੇ ਵਾਲੀ ਚਮਕਦੀ ਕੁੰਜੀ। | ऊँचे सा से शुरू करें: दाईं ओर की चमकती कुंजी। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Avroh is the scale coming down, from high Sa to Sa. | ਅਵਰੋਹ ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਉਤਰਨਾ ਹੈ, ਉੱਚੇ ਸਾ ਤੋਂ ਸਾ ਤੱਕ। | अवरोह सुरों की सीढ़ी उतरना है, ऊँचे सा से सा तक। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Avroh: down, to the left. | ਅਵਰੋਹ: ਹੇਠਾਂ, ਖੱਬੇ ਪਾਸੇ। | अवरोह: नीचे, बाईं ओर। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Up and down together | ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ, ਇਕੱਠੇ | ऊपर और नीचे, एक साथ |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Now join them: aroh then avroh, up to high Sa and straight back down. | ਹੁਣ ਦੋਵਾਂ ਨੂੰ ਜੋੜੋ: ਪਹਿਲਾਂ ਆਰੋਹ, ਫਿਰ ਅਵਰੋਹ; ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਓ ਅਤੇ ਸਿੱਧੇ ਵਾਪਸ ਆਓ। | अब दोनों को जोड़ें: पहले आरोह, फिर अवरोह; ऊँचे सा तक जाएँ और सीधे वापस आएँ। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Play high Sa once only, at the top, then turn around. | ਸਿਖਰ ਤੇ ਉੱਚਾ ਸਾ ਸਿਰਫ਼ ਇੱਕ ਵਾਰ ਵਜਾਓ, ਫਿਰ ਮੁੜੋ। | सबसे ऊपर ऊँचा सा सिर्फ़ एक बार बजाएँ, फिर मुड़ें। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Play up to high Sa and back down to Sa. | ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਓ ਅਤੇ ਵਾਪਸ ਸਾ ਤੱਕ ਆਓ। | ऊँचे सा तक जाएँ और वापस सा तक आएँ। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | At high Sa, turn around and go left. | ਉੱਚੇ ਸਾ ਤੋਂ ਮੁੜੋ ਅਤੇ ਖੱਬੇ ਪਾਸੇ ਚੱਲੋ। | ऊँचे सा से मुड़ें और बाईं ओर चलें। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Steady is better than fast. | ਤੇਜ਼ ਨਾਲੋਂ ਟਿਕਵਾਂ ਚੰਗਾ ਹੈ। | तेज़ से सधा हुआ अच्छा है। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Up and down the scale in one go: aroh and avroh. | ਇੱਕੋ ਵਾਰ ਵਿੱਚ ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ: ਆਰੋਹ ਅਤੇ ਅਵਰੋਹ। | एक ही बार में ऊपर और नीचे: आरोह और अवरोह। |
| src/harmonium/course.ts, H6 Up and down the scale (NEW DRAFT) | Up to high Sa, then straight back down. | ਉੱਚੇ ਸਾ ਤੱਕ, ਫਿਰ ਸਿੱਧੇ ਵਾਪਸ ਹੇਠਾਂ। | ऊँचे सा तक, फिर सीधे वापस नीचे। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Finger numbers | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ | उँगलियों के नंबर |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Give the fingers of your right hand numbers: thumb 1, pointing finger 2, middle finger 3, ring finger 4, little finger 5. These are finger numbers. | ਸੱਜੇ ਹੱਥ ਦੀਆਂ ਉਂਗਲਾਂ ਨੂੰ ਨੰਬਰ ਦਿਓ: ਅੰਗੂਠਾ 1, ਅੰਗੂਠੇ ਨਾਲ ਦੀ ਉਂਗਲ 2, ਵਿਚਕਾਰਲੀ ਉਂਗਲ 3, ਉਸ ਤੋਂ ਅਗਲੀ ਉਂਗਲ 4, ਛੋਟੀ ਉਂਗਲ 5। ਇਹ ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ ਹਨ। | दाएँ हाथ की उँगलियों को नंबर दें: अँगूठा 1, तर्जनी 2, बीच की उँगली 3, अनामिका 4, सबसे छोटी उँगली 5। ये उँगलियों के नंबर हैं। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Put 1 on Sa, 2 on Re, 3 on Ga, 4 on Ma and 5 on Pa. Now each finger has its own key and your hand hardly moves. | 1 ਸਾ ਉੱਤੇ, 2 ਰੇ ਉੱਤੇ, 3 ਗਾ ਉੱਤੇ, 4 ਮਾ ਉੱਤੇ ਅਤੇ 5 ਪਾ ਉੱਤੇ ਰੱਖੋ। ਹੁਣ ਹਰ ਉਂਗਲ ਦੀ ਆਪਣੀ ਕੁੰਜੀ ਹੈ ਅਤੇ ਹੱਥ ਲਗਭਗ ਹਿੱਲਦਾ ਹੀ ਨਹੀਂ। | 1 सा पर, 2 रे पर, 3 ग पर, 4 म पर और 5 प पर रखें। अब हर उँगली की अपनी कुंजी है और हाथ लगभग हिलता ही नहीं। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | On a phone one finger is fine. On a real harmonium, use the numbers. | ਫ਼ੋਨ ਉੱਤੇ ਇੱਕ ਉਂਗਲ ਵੀ ਠੀਕ ਹੈ। ਅਸਲੀ ਹਾਰਮੋਨੀਅਮ ਉੱਤੇ ਨੰਬਰਾਂ ਅਨੁਸਾਰ ਵਜਾਓ। | फ़ोन पर एक उँगली भी ठीक है। असली हारमोनियम पर नंबरों के अनुसार बजाएँ। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Play Sa to Pa, one finger for each key: 1 2 3 4 5. | ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਵਜਾਓ, ਹਰ ਕੁੰਜੀ ਲਈ ਇੱਕ ਉਂਗਲ: 1 2 3 4 5। | सा से प तक बजाएँ, हर कुंजी के लिए एक उँगली: 1 2 3 4 5। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Thumb on Sa, little finger on Pa. | ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ, ਛੋਟੀ ਉਂਗਲ ਪਾ ਉੱਤੇ। | अँगूठा सा पर, सबसे छोटी उँगली प पर। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Keep your fingers curved and close to the keys. | ਉਂਗਲਾਂ ਮੁੜੀਆਂ ਹੋਈਆਂ ਅਤੇ ਕੁੰਜੀਆਂ ਦੇ ਨੇੜੇ ਰੱਖੋ। | उँगलियाँ मुड़ी हुई और कुंजियों के पास रखें। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Fingers 1 to 5 sit on Sa to Pa. | ਉਂਗਲਾਂ 1 ਤੋਂ 5, ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਟਿਕਦੀਆਂ ਹਨ। | उँगलियाँ 1 से 5, सा से प तक टिकती हैं। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Thumb 1 on Sa, 2 Re, 3 Ga, 4 Ma, 5 Pa. | ਅੰਗੂਠਾ 1 ਸਾ ਉੱਤੇ, 2 ਰੇ, 3 ਗਾ, 4 ਮਾ, 5 ਪਾ। | अँगूठा 1 सा पर, 2 रे, 3 ग, 4 म, 5 प। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | A 3-note pattern | 3 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ | 3 सुरों का अलंकार |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | A pattern is a little group of notes that you repeat, starting one step higher each time. Patterns like these are called alankars. They make your fingers even and train your ear. | ਸੁਰਾਂ ਦੀ ਛੋਟੀ ਟੋਲੀ ਨੂੰ ਹਰ ਵਾਰ ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਕਰਕੇ ਦੁਹਰਾਓ ਤਾਂ ਇੱਕ ਪੈਟਰਨ ਬਣਦਾ ਹੈ। ਅਜਿਹੇ ਪੈਟਰਨਾਂ ਨੂੰ ਅਲੰਕਾਰ ਕਹਿੰਦੇ ਹਨ। ਇਨ੍ਹਾਂ ਨਾਲ ਉਂਗਲਾਂ ਇੱਕਸਾਰ ਚੱਲਦੀਆਂ ਹਨ ਅਤੇ ਕੰਨ ਸੁਰ ਪਛਾਣਨਾ ਸਿੱਖਦੇ ਹਨ। | सुरों के छोटे समूह को हर बार एक सुर ऊपर से शुरू करके दोहराएँ तो एक पैटर्न बनता है। ऐसे पैटर्न को अलंकार कहते हैं। इनसे उँगलियाँ एक-सी चलती हैं और कान सुर पहचानना सीखते हैं। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | This one uses three notes at a time: Sa Re Ga, then Re Ga Ma, then Ga Ma Pa. | ਇਸ ਵਿੱਚ ਇੱਕ ਵੇਲੇ ਤਿੰਨ ਸੁਰ ਹਨ: ਸਾ ਰੇ ਗਾ, ਫਿਰ ਰੇ ਗਾ ਮਾ, ਫਿਰ ਗਾ ਮਾ ਪਾ। | इसमें एक बार में तीन सुर हैं: सा रे ग, फिर रे ग म, फिर ग म प। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Play three notes, start one higher, play three again, three times in all. | ਤਿੰਨ ਸੁਰ ਵਜਾਓ, ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਕਰਕੇ ਫਿਰ ਤਿੰਨ ਵਜਾਓ; ਕੁੱਲ ਤਿੰਨ ਵਾਰ। | तीन सुर बजाएँ, एक सुर ऊपर से शुरू करके फिर तीन बजाएँ; कुल तीन बार। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | After Ga, go back to Re and climb again. | ਗਾ ਤੋਂ ਬਾਅਦ ਰੇ ਉੱਤੇ ਮੁੜੋ ਅਤੇ ਫਿਰ ਚੜ੍ਹੋ। | ग के बाद रे पर लौटें और फिर चढ़ें। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Each group starts one key higher than the last. | ਹਰ ਟੋਲੀ ਪਿਛਲੀ ਨਾਲੋਂ ਇੱਕ ਕੁੰਜੀ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | हर समूह पिछले से एक कुंजी ऊपर से शुरू होता है। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | A 3-note pattern: three up, step back, three up again. | 3 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ: ਤਿੰਨ ਉੱਪਰ, ਪਿੱਛੇ ਮੁੜੋ, ਫਿਰ ਤਿੰਨ ਉੱਪਰ। | 3 सुरों का अलंकार: तीन ऊपर, पीछे लौटें, फिर तीन ऊपर। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | S R G, R G M, G M P. | S R G, R G M, G M P। | S R G, R G M, G M P। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | A 5-note pattern | 5 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ | 5 सुरों का अलंकार |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Now five notes up and five back: Sa Re Ga Ma Pa, then Pa Ma Ga Re Sa. | ਹੁਣ ਪੰਜ ਸੁਰ ਉੱਪਰ ਅਤੇ ਪੰਜ ਵਾਪਸ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ, ਫਿਰ ਪਾ ਮਾ ਗਾ ਰੇ ਸਾ। | अब पाँच सुर ऊपर और पाँच वापस: सा रे ग म प, फिर प म ग रे सा। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Fingers 1 2 3 4 5 going up, then 5 4 3 2 1 coming down. Play Pa once only, at the top. | ਉੱਪਰ ਜਾਂਦੇ ਉਂਗਲਾਂ 1 2 3 4 5, ਫਿਰ ਹੇਠਾਂ ਆਉਂਦੇ 5 4 3 2 1। ਸਿਖਰ ਤੇ ਪਾ ਸਿਰਫ਼ ਇੱਕ ਵਾਰ ਵਜਾਓ। | ऊपर जाते हुए उँगलियाँ 1 2 3 4 5, फिर नीचे आते हुए 5 4 3 2 1। सबसे ऊपर प सिर्फ़ एक बार बजाएँ। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Play up from Sa to Pa and back down to Sa. | ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਉੱਪਰ ਜਾਓ ਅਤੇ ਵਾਪਸ ਸਾ ਤੱਕ ਆਓ। | सा से प तक ऊपर जाएँ और वापस सा तक आएँ। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | At Pa, turn around. | ਪਾ ਤੋਂ ਵਾਪਸ ਮੁੜੋ। | प से वापस मुड़ें। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | Fingers 5 4 3 2 1 on the way down. | ਹੇਠਾਂ ਆਉਂਦੇ ਸਮੇਂ ਉਂਗਲਾਂ 5 4 3 2 1। | नीचे आते समय उँगलियाँ 5 4 3 2 1। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | A 5-note pattern: Sa to Pa and back, one finger per key. | 5 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ: ਸਾ ਤੋਂ ਪਾ ਅਤੇ ਵਾਪਸ, ਹਰ ਕੁੰਜੀ ਲਈ ਇੱਕ ਉਂਗਲ। | 5 सुरों का अलंकार: सा से प और वापस, हर कुंजी के लिए एक उँगली। |
| src/harmonium/course.ts, H7 Little patterns (NEW DRAFT) | S R G M P M G R S. | S R G M P M G R S। | S R G M P M G R S। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | A note that keeps going | ਲਗਾਤਾਰ ਵੱਜਦਾ ਸੁਰ | लगातार बजता सुर |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | The drone is one note that keeps sounding while you play. Most often it is Sa. | ਡਰੋਨ ਉਹ ਇੱਕ ਸੁਰ ਹੈ ਜੋ ਤੁਹਾਡੇ ਵਜਾਉਂਦੇ ਸਮੇਂ ਲਗਾਤਾਰ ਵੱਜਦਾ ਰਹਿੰਦਾ ਹੈ। ਅਕਸਰ ਇਹ ਸਾ ਹੁੰਦਾ ਹੈ। | ड्रोन वह एक सुर है जो आपके बजाते समय लगातार बजता रहता है। अक्सर यह सा होता है। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Switch on the Sa drone below. Then play a few notes over it and listen to how each one sits with Sa: some sound calm, some sound as if they want to move. | ਹੇਠਾਂ ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਕਰੋ। ਫਿਰ ਉਸ ਦੇ ਨਾਲ ਕੁਝ ਸੁਰ ਵਜਾਓ ਅਤੇ ਸੁਣੋ ਕਿ ਹਰ ਸੁਰ ਸਾ ਨਾਲ ਕਿਵੇਂ ਲੱਗਦਾ ਹੈ: ਕੁਝ ਸੁਰ ਸ਼ਾਂਤ ਲੱਗਦੇ ਹਨ, ਕੁਝ ਜਿਵੇਂ ਅੱਗੇ ਤੁਰਨਾ ਚਾਹੁੰਦੇ ਹੋਣ। | नीचे सा का ड्रोन चालू करें। फिर उसके साथ कुछ सुर बजाएँ और सुनें कि हर सुर सा के साथ कैसा लगता है: कुछ सुर शांत लगते हैं, कुछ मानो आगे बढ़ना चाहते हों। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | The drone stops by itself when you leave the harmonium. | ਜਦੋਂ ਤੁਸੀਂ ਹਾਰਮੋਨੀਅਮ ਵਿੱਚੋਂ ਬਾਹਰ ਜਾਂਦੇ ਹੋ, ਡਰੋਨ ਆਪਣੇ ਆਪ ਬੰਦ ਹੋ ਜਾਂਦਾ ਹੈ। | जब आप हारमोनियम से बाहर जाते हैं, ड्रोन अपने आप बंद हो जाता है। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | With the Sa drone on, play Sa, Ga, Pa and Sa. | ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਰੱਖ ਕੇ ਸਾ, ਗਾ, ਪਾ ਅਤੇ ਸਾ ਵਜਾਓ। | सा का ड्रोन चालू रखकर सा, ग, प और सा बजाएँ। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Switch on the drone with the Sa button below. | ਹੇਠਲੇ ਸਾ ਬਟਨ ਨਾਲ ਡਰੋਨ ਚਾਲੂ ਕਰੋ। | नीचे के सा बटन से ड्रोन चालू करें। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Hold each note and listen to it with the drone. | ਹਰ ਸੁਰ ਨੂੰ ਟਿਕਾਓ ਅਤੇ ਡਰੋਨ ਦੇ ਨਾਲ ਸੁਣੋ। | हर सुर को रोककर रखें और ड्रोन के साथ सुनें। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | A drone holds Sa under everything you play. | ਤੁਸੀਂ ਜੋ ਵੀ ਵਜਾਓ, ਡਰੋਨ ਉਸ ਦੇ ਹੇਠਾਂ ਸਾ ਟਿਕਾਈ ਰੱਖਦਾ ਹੈ। | आप जो भी बजाएँ, ड्रोन उसके नीचे सा को टिकाए रखता है। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Drone on, then play. It stops when you leave. | ਪਹਿਲਾਂ ਡਰੋਨ ਚਾਲੂ, ਫਿਰ ਵਜਾਓ। ਬਾਹਰ ਜਾਣ ਤੇ ਇਹ ਬੰਦ ਹੋ ਜਾਂਦਾ ਹੈ। | पहले ड्रोन चालू, फिर बजाएँ। बाहर जाने पर यह बंद हो जाता है। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Sa and Pa drone | ਸਾ ਅਤੇ ਪਾ ਦਾ ਡਰੋਨ | सा और प का ड्रोन |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Many players hold Pa together with Sa. It makes a steady, open sound to sing on. | ਬਹੁਤ ਸਾਰੇ ਵਜਾਉਣ ਵਾਲੇ ਸਾ ਦੇ ਨਾਲ ਪਾ ਵੀ ਟਿਕਾ ਕੇ ਰੱਖਦੇ ਹਨ। ਇਸ ਨਾਲ ਗਾਉਣ ਲਈ ਇੱਕ ਟਿਕਵੀਂ, ਖੁੱਲ੍ਹੀ ਆਵਾਜ਼ ਬਣਦੀ ਹੈ। | बहुत-से बजाने वाले सा के साथ प भी टिकाए रखते हैं। इससे गाने के लिए एक टिकी हुई, खुली आवाज़ बनती है। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Switch on the Pa drone as well, then play a gentle little line over both. | ਪਾ ਦਾ ਡਰੋਨ ਵੀ ਚਾਲੂ ਕਰੋ, ਫਿਰ ਦੋਵਾਂ ਦੇ ਨਾਲ ਇੱਕ ਛੋਟੀ ਜਿਹੀ ਨਰਮ ਧੁਨ ਵਜਾਓ। | प का ड्रोन भी चालू करें, फिर दोनों के साथ एक छोटी-सी कोमल धुन बजाएँ। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | With the Sa and Pa drone on, play Sa Re Ga Re Sa. | ਸਾ ਅਤੇ ਪਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਰੱਖ ਕੇ ਸਾ ਰੇ ਗਾ ਰੇ ਸਾ ਵਜਾਓ। | सा और प का ड्रोन चालू रखकर सा रे ग रे सा बजाएँ। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Both drone buttons, Sa and Pa, can be on together. | ਡਰੋਨ ਦੇ ਦੋਵੇਂ ਬਟਨ, ਸਾ ਅਤੇ ਪਾ, ਇਕੱਠੇ ਚਾਲੂ ਰਹਿ ਸਕਦੇ ਹਨ। | ड्रोन के दोनों बटन, सा और प, एक साथ चालू रह सकते हैं। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Go slowly and enjoy the sound. | ਹੌਲੀ ਚੱਲੋ ਅਤੇ ਆਵਾਜ਼ ਦਾ ਆਨੰਦ ਲਓ। | धीरे चलें और आवाज़ का आनंद लें। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Sa and Pa together make an open drone to sing and play on. | ਸਾ ਅਤੇ ਪਾ ਮਿਲ ਕੇ ਗਾਉਣ ਤੇ ਵਜਾਉਣ ਲਈ ਖੁੱਲ੍ਹਾ ਡਰੋਨ ਬਣਾਉਂਦੇ ਹਨ। | सा और प मिलकर गाने और बजाने के लिए खुला ड्रोन बनाते हैं। |
| src/harmonium/course.ts, H8 The drone (NEW DRAFT) | Sa and Pa drone: a calm floor under the tune. | ਸਾ ਅਤੇ ਪਾ ਦਾ ਡਰੋਨ: ਧੁਨ ਹੇਠਾਂ ਇੱਕ ਸ਼ਾਂਤ ਨੀਂਹ। | सा और प का ड्रोन: धुन के नीचे एक शांत नींव। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Counting to 4 | 4 ਤੱਕ ਗਿਣਨਾ | 4 तक गिनना |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Music has a steady pulse, like a clock ticking or feet walking. Each tick is called a beat. | ਸੰਗੀਤ ਦੀ ਇੱਕ ਟਿਕਵੀਂ ਚਾਲ ਹੁੰਦੀ ਹੈ, ਜਿਵੇਂ ਘੜੀ ਦੀ ਟਿਕ-ਟਿਕ ਜਾਂ ਤੁਰਦੇ ਕਦਮ। ਹਰ ਟਿਕ ਨੂੰ ਮਾਤਰਾ ਕਹਿੰਦੇ ਹਨ। | संगीत की एक सधी हुई चाल होती है, जैसे घड़ी की टिक-टिक या चलते कदम। हर टिक को मात्रा कहते हैं। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Count the beats aloud in fours: 1, 2, 3, 4, then start again. Press Sa once on every count. | ਮਾਤਰਾਂ ਚਾਰ-ਚਾਰ ਕਰਕੇ ਉੱਚੀ ਗਿਣੋ: 1, 2, 3, 4, ਫਿਰ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ। ਹਰ ਗਿਣਤੀ ਉੱਤੇ ਇੱਕ ਵਾਰ ਸਾ ਦਬਾਓ। | मात्राएँ चार-चार करके ज़ोर से गिनें: 1, 2, 3, 4, फिर दोबारा शुरू करें। हर गिनती पर एक बार सा दबाएँ। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Count 1, 2, 3, 4 aloud and press Sa on each count. | 1, 2, 3, 4 ਉੱਚੀ ਗਿਣੋ ਅਤੇ ਹਰ ਗਿਣਤੀ ਉੱਤੇ ਸਾ ਦਬਾਓ। | 1, 2, 3, 4 ज़ोर से गिनें और हर गिनती पर सा दबाएँ। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Say the number, press Sa, lift. Then the next number. | ਗਿਣਤੀ ਬੋਲੋ, ਸਾ ਦਬਾਓ, ਉਂਗਲ ਚੁੱਕੋ। ਫਿਰ ਅਗਲੀ ਗਿਣਤੀ। | गिनती बोलें, सा दबाएँ, उँगली उठाएँ। फिर अगली गिनती। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Even and steady, like walking. | ਇੱਕਸਾਰ ਅਤੇ ਟਿਕਵਾਂ, ਜਿਵੇਂ ਤੁਰਨਾ। | एक-सा और सधा हुआ, जैसे चलना। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | A beat is one steady tick; we count them in fours. | ਮਾਤਰਾ ਇੱਕ ਟਿਕਵੀਂ ਟਿਕ ਹੈ; ਅਸੀਂ ਇਨ੍ਹਾਂ ਨੂੰ ਚਾਰ-ਚਾਰ ਕਰਕੇ ਗਿਣਦੇ ਹਾਂ। | मात्रा एक सधी हुई टिक है; हम इन्हें चार-चार करके गिनते हैं। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | 1, 2, 3, 4: one press on each count. | 1, 2, 3, 4: ਹਰ ਗਿਣਤੀ ਉੱਤੇ ਇੱਕ ਵਾਰ ਦਬਾਓ। | 1, 2, 3, 4: हर गिनती पर एक बार दबाएँ। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Long notes | ਲੰਮੇ ਸੁਰ | लंबे सुर |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | A note can last longer than one beat. Press the key and keep holding it while you count. | ਸੁਰ ਇੱਕ ਮਾਤਰਾ ਤੋਂ ਲੰਮਾ ਵੀ ਹੋ ਸਕਦਾ ਹੈ। ਕੁੰਜੀ ਦਬਾਓ ਅਤੇ ਗਿਣਦੇ ਹੋਏ ਦੱਬੀ ਰੱਖੋ। | सुर एक मात्रा से लंबा भी हो सकता है। कुंजी दबाएँ और गिनते हुए दबाए रखें। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | In written sargam a dash (-) means keep holding for one more beat. So S - is Sa held for 2 beats. | ਲਿਖੀ ਸਰਗਮ ਵਿੱਚ ਡੈਸ਼ (-) ਦਾ ਮਤਲਬ ਹੈ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਓ। ਸੋ S - ਦਾ ਮਤਲਬ ਸਾ 2 ਮਾਤਰਾਂ ਲਈ। | लिखी सरगम में डैश (-) का मतलब है एक मात्रा और रोकें। तो S - का मतलब सा 2 मात्राओं के लिए। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Play Sa for 2 counts, Re for 2 counts, then Ga for 4 counts. Count aloud while you hold. | ਸਾ 2 ਗਿਣਤੀਆਂ ਲਈ, ਰੇ 2 ਗਿਣਤੀਆਂ ਲਈ, ਫਿਰ ਗਾ 4 ਗਿਣਤੀਆਂ ਲਈ ਵਜਾਓ। ਕੁੰਜੀ ਦੱਬੀ ਰੱਖਦੇ ਹੋਏ ਉੱਚੀ ਗਿਣੋ। | सा 2 गिनती तक, रे 2 गिनती तक, फिर ग 4 गिनती तक बजाएँ। कुंजी दबाए रखते हुए ज़ोर से गिनें। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Keep your finger down and count before you move. | ਉਂਗਲ ਦੱਬੀ ਰੱਖੋ ਅਤੇ ਅੱਗੇ ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਗਿਣਤੀ ਪੂਰੀ ਕਰੋ। | उँगली दबाए रखें और आगे बढ़ने से पहले गिनती पूरी करें। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Ga is held the longest: 1, 2, 3, 4. | ਗਾ ਸਭ ਤੋਂ ਲੰਮਾ ਟਿਕਦਾ ਹੈ: 1, 2, 3, 4। | ग सबसे लंबा रुकता है: 1, 2, 3, 4। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | A dash means hold on for one more beat. | ਡੈਸ਼ ਦਾ ਮਤਲਬ ਹੈ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਓ। | डैश का मतलब है एक मात्रा और रोकें। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | S - = Sa for 2 beats. Count while you hold. | S - = ਸਾ 2 ਮਾਤਰਾਂ ਲਈ। ਕੁੰਜੀ ਦੱਬੀ ਰੱਖ ਕੇ ਗਿਣੋ। | S - = सा 2 मात्राओं के लिए। कुंजी दबाए रखकर गिनें। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Keeping time with clicks | ਕਲਿੱਕਾਂ ਨਾਲ ਲੈਅ ਰੱਖਣੀ | क्लिक के साथ लय रखना |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | A metronome clicks on every beat. Switch it on below. Slow is best: use the minus button to bring it down to 60, which is one click a second. | ਮੈਟਰੋਨੋਮ ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਕਲਿੱਕ ਕਰਦਾ ਹੈ। ਇਸ ਨੂੰ ਹੇਠਾਂ ਚਾਲੂ ਕਰੋ। ਹੌਲੀ ਸਭ ਤੋਂ ਚੰਗਾ ਹੈ: ਘਟਾਓ ਵਾਲੇ (-) ਬਟਨ ਨਾਲ ਇਸ ਨੂੰ 60 ਤੱਕ ਲਿਆਓ, ਯਾਨੀ ਇੱਕ ਸਕਿੰਟ ਵਿੱਚ ਇੱਕ ਕਲਿੱਕ। | मेट्रोनोम हर मात्रा पर क्लिक करता है। इसे नीचे चालू करें। धीमा सबसे अच्छा है: घटाने वाले (-) बटन से इसे 60 तक लाएँ, यानी एक सेकंड में एक क्लिक। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Play one note on each click. If you miss a click, just join in on the next one. Steady matters more than fast. | ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ। ਜੇ ਕੋਈ ਕਲਿੱਕ ਖੁੰਝ ਜਾਵੇ ਤਾਂ ਅਗਲੇ ਨਾਲ ਰਲ ਜਾਓ। ਤੇਜ਼ ਹੋਣ ਨਾਲੋਂ ਟਿਕਵਾਂ ਹੋਣਾ ਵੱਧ ਜ਼ਰੂਰੀ ਹੈ। | हर क्लिक पर एक सुर बजाएँ। अगर कोई क्लिक छूट जाए तो अगले के साथ मिल जाएँ। तेज़ होने से सधा हुआ होना ज़्यादा ज़रूरी है। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | With the clicks on, play one note on each click. | ਕਲਿੱਕ ਚਾਲੂ ਰੱਖ ਕੇ ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ। | क्लिक चालू रखकर हर क्लिक पर एक सुर बजाएँ। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Wait for the click, then press. | ਕਲਿੱਕ ਦੀ ਉਡੀਕ ਕਰੋ, ਫਿਰ ਦਬਾਓ। | क्लिक का इंतज़ार करें, फिर दबाएँ। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Lost? Stop, listen to two clicks, and join in again. | ਖੁੰਝ ਗਏ? ਰੁਕੋ, ਦੋ ਕਲਿੱਕ ਸੁਣੋ, ਅਤੇ ਫਿਰ ਨਾਲ ਰਲ ਜਾਓ। | चूक गए? रुकें, दो क्लिक सुनें, और फिर साथ मिल जाएँ। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | With a metronome, one note per click keeps you steady. | ਮੈਟਰੋਨੋਮ ਦੇ ਹਰ ਕਲਿੱਕ ਨਾਲ ਇੱਕ ਸੁਰ ਵਜਾਓ ਤਾਂ ਤੁਹਾਡੀ ਚਾਲ ਟਿਕੀ ਰਹਿੰਦੀ ਹੈ। | मेट्रोनोम के हर क्लिक पर एक सुर बजाएँ तो आपकी चाल सधी रहती है। |
| src/harmonium/course.ts, H9 Counting and keeping time (NEW DRAFT) | Click, press. Click, press. Slow is good. | ਕਲਿੱਕ, ਦਬਾਓ। ਕਲਿੱਕ, ਦਬਾਓ। ਹੌਲੀ ਚੰਗਾ ਹੈ। | क्लिक, दबाएँ। क्लिक, दबाएँ। धीमा अच्छा है। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Tiny exercise: stepping stones | ਨਿੱਕਾ ਅਭਿਆਸ: ਪੱਥਰ-ਪੱਥਰ ਪੈਰ ਧਰ ਕੇ | नन्हा अभ्यास: पत्थर-पत्थर कदम रखकर |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | A small warm-up written for this app: jump up two, step back one, again and again, like crossing a stream on stones. | ਇਸ ਐਪ ਲਈ ਲਿਖਿਆ ਇੱਕ ਛੋਟਾ ਅਭਿਆਸ, ਹੱਥ ਖੋਲ੍ਹਣ ਲਈ: ਦੋ ਉੱਪਰ ਛਾਲ, ਇੱਕ ਪਿੱਛੇ, ਵਾਰ-ਵਾਰ, ਜਿਵੇਂ ਪੱਥਰਾਂ ਉੱਤੇ ਪੈਰ ਧਰ ਕੇ ਨਾਲਾ ਪਾਰ ਕਰੀਦਾ ਹੈ। | इस ऐप के लिए लिखा एक छोटा अभ्यास, हाथ खोलने के लिए: दो ऊपर छलाँग, एक पीछे, बार-बार, जैसे पत्थरों पर पैर रखकर नाला पार करते हैं। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Sa Ga, Re Ma, Ga Pa, and rest on Ma. | ਸਾ ਗਾ, ਰੇ ਮਾ, ਗਾ ਪਾ, ਅਤੇ ਮਾ ਉੱਤੇ ਟਿਕ ਜਾਓ। | सा ग, रे म, ग प, और म पर ठहरें। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Play the stepping stones: up two, back one. | ਪੱਥਰ-ਪੱਥਰ ਵਜਾਓ: ਦੋ ਉੱਪਰ, ਇੱਕ ਪਿੱਛੇ। | पत्थर-पत्थर बजाएँ: दो ऊपर, एक पीछे। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Skip a key going up, then step back one. | ਉੱਪਰ ਜਾਂਦੇ ਇੱਕ ਕੁੰਜੀ ਛੱਡੋ, ਫਿਰ ਇੱਕ ਪਿੱਛੇ ਆਓ। | ऊपर जाते हुए एक कुंजी छोड़ें, फिर एक पीछे आएँ। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | The glow always shows the next stone. | ਚਮਕ ਹਮੇਸ਼ਾ ਅਗਲਾ ਪੱਥਰ ਵਿਖਾਉਂਦੀ ਹੈ। | चमक हमेशा अगला पत्थर दिखाती है। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Up two, back one: your fingers are learning to jump. | ਦੋ ਉੱਪਰ, ਇੱਕ ਪਿੱਛੇ: ਤੁਹਾਡੀਆਂ ਉਂਗਲਾਂ ਛਾਲ ਮਾਰਨੀ ਸਿੱਖ ਰਹੀਆਂ ਹਨ। | दो ऊपर, एक पीछे: आपकी उँगलियाँ छलाँग लगाना सीख रही हैं। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | S G, R M, G P, M. | S G, R M, G P, M। | S G, R M, G P, M। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Tiny exercise: echo | ਨਿੱਕਾ ਅਭਿਆਸ: ਗੂੰਜ | नन्हा अभ्यास: गूँज |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Three notes coming down, then the same shape again one step lower, like an echo. | ਤਿੰਨ ਸੁਰ ਹੇਠਾਂ ਆਉਂਦੇ ਹਨ, ਫਿਰ ਉਹੀ ਚਾਲ ਇੱਕ ਸੁਰ ਹੋਰ ਨੀਵੀਂ, ਜਿਵੇਂ ਗੂੰਜ। | तीन सुर नीचे आते हैं, फिर वही चाल एक सुर और नीचे, जैसे गूँज। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Pa Ma Ga, then Ma Ga Re, then Ga Re Sa. | ਪਾ ਮਾ ਗਾ, ਫਿਰ ਮਾ ਗਾ ਰੇ, ਫਿਰ ਗਾ ਰੇ ਸਾ। | प म ग, फिर म ग रे, फिर ग रे सा। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Play the three echoes, each one a step lower. | ਤਿੰਨੇ ਗੂੰਜਾਂ ਵਜਾਓ, ਹਰ ਇੱਕ ਪਿਛਲੀ ਤੋਂ ਇੱਕ ਸੁਰ ਨੀਵੀਂ। | तीनों गूँजें बजाएँ, हर एक पिछली से एक सुर नीचे। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Each group starts one key lower than the last. | ਹਰ ਟੋਲੀ ਪਿਛਲੀ ਨਾਲੋਂ ਇੱਕ ਕੁੰਜੀ ਹੇਠੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | हर समूह पिछले से एक कुंजी नीचे से शुरू होता है। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Listen first if the shape is new. | ਜੇ ਚਾਲ ਨਵੀਂ ਲੱਗੇ ਤਾਂ ਪਹਿਲਾਂ ਸੁਣ ਲਓ। | अगर चाल नई लगे तो पहले सुन लें। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | The same 3-note shape, moved down step by step. | 3 ਸੁਰਾਂ ਦੀ ਉਹੀ ਚਾਲ, ਇੱਕ-ਇੱਕ ਸੁਰ ਕਰਕੇ ਹੇਠਾਂ। | 3 सुरों की वही चाल, एक-एक सुर करके नीचे। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | P M G, M G R, G R S. | P M G, M G R, G R S। | P M G, M G R, G R S। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Reading a line of sargam | ਸਰਗਮ ਦੀ ਲਾਈਨ ਪੜ੍ਹਨੀ | सरगम की पंक्ति पढ़ना |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Tunes are written as a line of sargam: the note letters in order. S is Sa, R is Re, G is Ga, and so on. | ਧੁਨਾਂ ਸਰਗਮ ਦੀ ਲਾਈਨ ਵਿੱਚ ਲਿਖੀਆਂ ਜਾਂਦੀਆਂ ਹਨ: ਸੁਰਾਂ ਦੇ ਅੱਖਰ ਤਰਤੀਬ ਨਾਲ। S ਸਾ ਹੈ, R ਰੇ, G ਗਾ, ਅਤੇ ਇਸੇ ਤਰ੍ਹਾਂ ਅੱਗੇ। | धुनें सरगम की पंक्ति में लिखी जाती हैं: सुरों के अक्षर क्रम से। S सा है, R रे, G ग, और इसी तरह आगे। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | A dash (-) holds the note before it for one more beat. A bar line ( \| ) only helps your eyes; it takes no time. | ਡੈਸ਼ (-) ਆਪਣੇ ਤੋਂ ਪਹਿਲੇ ਸੁਰ ਨੂੰ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਉਂਦਾ ਹੈ। ਬਾਰ ਲਕੀਰ ( \| ) ਸਿਰਫ਼ ਅੱਖਾਂ ਦੀ ਮਦਦ ਲਈ ਹੈ; ਇਹ ਕੋਈ ਸਮਾਂ ਨਹੀਂ ਲੈਂਦੀ। | डैश (-) अपने से पहले वाले सुर को एक मात्रा और रोकता है। बार रेखा ( \| ) सिर्फ़ आँखों की मदद के लिए है; यह कोई समय नहीं लेती। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Read the line below before you play it. Say the note names aloud. | ਵਜਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਹੇਠਲੀ ਲਾਈਨ ਪੜ੍ਹੋ। ਸੁਰਾਂ ਦੇ ਨਾਮ ਉੱਚੀ ਬੋਲੋ। | बजाने से पहले नीचे की पंक्ति पढ़ें। सुरों के नाम ज़ोर से बोलें। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Read the line and play it, note by note. | ਲਾਈਨ ਪੜ੍ਹੋ ਅਤੇ ਇੱਕ-ਇੱਕ ਸੁਰ ਕਰਕੇ ਵਜਾਓ। | पंक्ति पढ़ें और एक-एक सुर करके बजाएँ। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | The lit box in the line is the note to play now. | ਲਾਈਨ ਵਿੱਚ ਜਿਹੜਾ ਖ਼ਾਨਾ ਚਮਕ ਰਿਹਾ ਹੈ, ਹੁਣ ਉਹੀ ਸੁਰ ਵਜਾਉਣਾ ਹੈ। | पंक्ति में जो खाना चमक रहा है, अब वही सुर बजाना है। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | A dash is not a key: just keep holding. | ਡੈਸ਼ ਕੋਈ ਕੁੰਜੀ ਨਹੀਂ: ਬੱਸ ਦੱਬੀ ਰੱਖੋ। | डैश कोई कुंजी नहीं: बस दबाए रखें। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Letters are notes, a dash holds, a bar line is only for the eye. | ਅੱਖਰ ਸੁਰ ਹਨ, ਡੈਸ਼ ਸੁਰ ਟਿਕਾਉਂਦਾ ਹੈ, ਬਾਰ ਲਕੀਰ ਸਿਰਫ਼ ਅੱਖ ਲਈ ਹੈ। | अक्षर सुर हैं, डैश सुर को रोकता है, बार रेखा सिर्फ़ आँख के लिए है। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | S R G - \| G R S -: read left to right. | S R G - \| G R S -: ਖੱਬੇ ਤੋਂ ਸੱਜੇ ਪੜ੍ਹੋ। | S R G - \| G R S -: बाएँ से दाएँ पढ़ें। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Here is a short line written for this app. Press Listen first and follow the light on the drawing. | ਇਹ ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਇੱਕ ਛੋਟੀ ਲਾਈਨ ਹੈ। ਪਹਿਲਾਂ "ਸੁਣੋ" ਦਬਾਓ ਅਤੇ ਤਸਵੀਰ ਉੱਤੇ ਚਮਕ ਵੇਖਦੇ ਜਾਓ। | यह इस ऐप के लिए लिखी एक छोटी पंक्ति है। पहले "सुनें" दबाएँ और चित्र पर चमक देखते जाएँ। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Then play it yourself, note by note. The glow waits for you, so take your time. | ਫਿਰ ਆਪ ਇੱਕ-ਇੱਕ ਸੁਰ ਕਰਕੇ ਵਜਾਓ। ਚਮਕ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ, ਸੋ ਆਰਾਮ ਨਾਲ। | फिर खुद एक-एक सुर करके बजाएँ। चमक आपका इंतज़ार करती है, इसलिए आराम से। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Play the whole line, following the lit note. | ਚਮਕਦੇ ਸੁਰ ਦੇ ਨਾਲ-ਨਾਲ ਪੂਰੀ ਲਾਈਨ ਵਜਾਓ। | चमकते सुर के साथ-साथ पूरी पंक्ति बजाएँ। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Watch the line: the lit box is the next note. | ਲਾਈਨ ਵੇਖੋ: ਚਮਕਦਾ ਖ਼ਾਨਾ ਅਗਲਾ ਸੁਰ ਹੈ। | पंक्ति देखें: चमकता खाना अगला सुर है। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Listen again whenever you like. | ਜਦੋਂ ਮਰਜ਼ੀ ਦੁਬਾਰਾ ਸੁਣੋ। | जब चाहें दोबारा सुनें। |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | You read and played a whole line of sargam. Well done! | ਤੁਸੀਂ ਸਰਗਮ ਦੀ ਪੂਰੀ ਲਾਈਨ ਪੜ੍ਹ ਕੇ ਵਜਾ ਲਈ। ਸ਼ਾਬਾਸ਼! | आपने सरगम की पूरी पंक्ति पढ़कर बजा ली। शाबाश! |
| src/harmonium/course.ts, H10 Play along (NEW DRAFT) | Listen, then play. The glow waits for you. | ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਚਮਕ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | सुनें, फिर बजाएँ। चमक आपका इंतज़ार करती है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | What a taal is | ਤਾਲ ਕੀ ਹੈ | ताल क्या है |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | In kirtan the tabla plays a taal: a cycle of beats that repeats again and again. Every shabad is sung in a taal. | ਕੀਰਤਨ ਵਿੱਚ ਤਬਲਾ ਤਾਲ ਵਜਾਉਂਦਾ ਹੈ: ਮਾਤਰਾਂ ਦਾ ਇੱਕ ਚੱਕਰ ਜੋ ਵਾਰ-ਵਾਰ ਘੁੰਮਦਾ ਹੈ। ਹਰ ਸ਼ਬਦ ਕਿਸੇ ਤਾਲ ਵਿੱਚ ਗਾਇਆ ਜਾਂਦਾ ਹੈ। | कीर्तन में तबला ताल बजाता है: मात्राओं का एक चक्र जो बार-बार घूमता है। हर शबद किसी ताल में गाया जाता है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Beat 1 is the sam, the strongest beat, where each cycle starts again. Players show a taal with the hands: a clap (tali) on the strong beats, a wave (khali) on the empty beat, and a finger tap on the others. | ਪਹਿਲੀ ਮਾਤਰਾ ਸਮ ਹੈ, ਸਭ ਤੋਂ ਜ਼ੋਰ ਵਾਲੀ ਮਾਤਰਾ, ਜਿੱਥੋਂ ਹਰ ਚੱਕਰ ਮੁੜ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। ਤਾਲ ਹੱਥਾਂ ਨਾਲ ਵਿਖਾਈ ਜਾਂਦੀ ਹੈ: ਜ਼ੋਰ ਵਾਲੀ ਮਾਤਰਾ ਉੱਤੇ ਤਾਲੀ, ਖਾਲੀ ਮਾਤਰਾ ਉੱਤੇ ਹੱਥ ਹਿਲਾਉਣਾ (ਖਾਲੀ), ਅਤੇ ਬਾਕੀਆਂ ਉੱਤੇ ਉਂਗਲ ਦੀ ਥਪਕੀ। | पहली मात्रा सम है, सबसे ज़ोर वाली मात्रा, जहाँ से हर चक्र दोबारा शुरू होता है। ताल हाथों से दिखाई जाती है: ज़ोर वाली मात्रा पर ताली, खाली मात्रा पर हाथ हिलाना (खाली), और बाकी पर उँगली की थपकी। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Keherva has 8 beats in two groups of 4: clap on 1, finger taps on 2, 3 and 4, wave on 5, finger taps on 6, 7 and 8. In Listen, high Sa is the clap, low Sa is the wave and middle Sa is a finger tap. | ਕਹਿਰਵਾ ਦੀਆਂ 8 ਮਾਤਰਾਂ ਹਨ, 4-4 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: 1 ਉੱਤੇ ਤਾਲੀ, 2, 3 ਅਤੇ 4 ਉੱਤੇ ਉਂਗਲ ਦੀ ਥਪਕੀ, 5 ਉੱਤੇ ਖਾਲੀ, 6, 7 ਅਤੇ 8 ਉੱਤੇ ਥਪਕੀ। "ਸੁਣੋ" ਵਿੱਚ ਉੱਚਾ ਸਾ ਤਾਲੀ ਹੈ, ਨੀਵਾਂ ਸਾ ਖਾਲੀ ਅਤੇ ਵਿਚਕਾਰਲਾ ਸਾ ਥਪਕੀ। | कहरवा की 8 मात्राएँ हैं, 4-4 के दो हिस्सों में: 1 पर ताली, 2, 3 और 4 पर उँगली की थपकी, 5 पर खाली, 6, 7 और 8 पर थपकी। "सुनें" में ऊँचा सा ताली है, नीचा सा खाली और बीच का सा थपकी। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Do one cycle of Keherva with the buttons: clap, tap, tap, tap, wave, tap, tap, tap. Keep the beats even. | ਬਟਨਾਂ ਨਾਲ ਕਹਿਰਵਾ ਦਾ ਇੱਕ ਚੱਕਰ ਪੂਰਾ ਕਰੋ: ਤਾਲੀ, ਥਪਕੀ, ਥਪਕੀ, ਥਪਕੀ, ਖਾਲੀ, ਥਪਕੀ, ਥਪਕੀ, ਥਪਕੀ। ਮਾਤਰਾਂ ਇੱਕਸਾਰ ਰੱਖੋ। | बटनों से कहरवा का एक चक्र पूरा करें: ताली, थपकी, थपकी, थपकी, खाली, थपकी, थपकी, थपकी। मात्राएँ एक-सी रखें। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Beat 1 is a clap, beat 5 is a wave. Every other beat is a finger tap. | ਮਾਤਰਾ 1 ਤਾਲੀ ਹੈ, ਮਾਤਰਾ 5 ਖਾਲੀ। ਬਾਕੀ ਸਾਰੀਆਂ ਮਾਤਰਾਂ ਉਂਗਲ ਦੀ ਥਪਕੀ ਹਨ। | मात्रा 1 ताली है, मात्रा 5 खाली। बाकी सभी मात्राएँ उँगली की थपकी हैं। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Say the numbers aloud: 1, 2, 3, 4, 5, 6, 7, 8. | ਗਿਣਤੀ ਉੱਚੀ ਬੋਲੋ: 1, 2, 3, 4, 5, 6, 7, 8। | गिनती ज़ोर से बोलें: 1, 2, 3, 4, 5, 6, 7, 8। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | A taal is a cycle of beats: clap on the sam, wave on the khali. | ਤਾਲ ਮਾਤਰਾਂ ਦਾ ਚੱਕਰ ਹੈ: ਸਮ ਉੱਤੇ ਤਾਲੀ ਮਾਰੋ, ਖਾਲੀ ਉੱਤੇ ਹੱਥ ਹਿਲਾਓ। | ताल मात्राओं का चक्र है: सम पर ताली बजाएँ, खाली पर हाथ हिलाएँ। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Keherva: clap 2 3 4, wave 6 7 8. | ਕਹਿਰਵਾ: ਤਾਲੀ 2 3 4, ਖਾਲੀ 6 7 8। | कहरवा: ताली 2 3 4, खाली 6 7 8। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Keherva, twice round | ਕਹਿਰਵਾ, ਦੋ ਚੱਕਰ | कहरवा, दो चक्र |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Now two cycles in a row, with no stop between them. After beat 8 comes the sam again. | ਹੁਣ ਲਗਾਤਾਰ ਦੋ ਚੱਕਰ, ਵਿਚਕਾਰ ਰੁਕੇ ਬਿਨਾਂ। ਮਾਤਰਾ 8 ਤੋਂ ਬਾਅਦ ਫਿਰ ਸਮ ਆਉਂਦਾ ਹੈ। | अब लगातार दो चक्र, बीच में रुके बिना। मात्रा 8 के बाद फिर सम आता है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Steady beats matter more than speed. If the beats are uneven, the step starts again from beat 1. | ਰਫ਼ਤਾਰ ਨਾਲੋਂ ਟਿਕਵੀਆਂ ਮਾਤਰਾਂ ਵੱਧ ਜ਼ਰੂਰੀ ਹਨ। ਜੇ ਮਾਤਰਾਂ ਇੱਕਸਾਰ ਨਾ ਹੋਣ ਤਾਂ ਕਦਮ ਮਾਤਰਾ 1 ਤੋਂ ਮੁੜ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। | गति से सधी हुई मात्राएँ ज़्यादा ज़रूरी हैं। अगर मात्राएँ एक-सी न हों तो कदम मात्रा 1 से दोबारा शुरू होता है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Do Keherva two times round, evenly: 16 beats. | ਕਹਿਰਵਾ ਦੇ ਦੋ ਚੱਕਰ ਇੱਕਸਾਰ ਪੂਰੇ ਕਰੋ: 16 ਮਾਤਰਾਂ। | कहरवा के दो चक्र एक-सी चाल से पूरे करें: 16 मात्राएँ। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | After beat 8, clap again: that is the sam. | ਮਾਤਰਾ 8 ਤੋਂ ਬਾਅਦ ਫਿਰ ਤਾਲੀ ਮਾਰੋ: ਉਹੀ ਸਮ ਹੈ। | मात्रा 8 के बाद फिर ताली बजाएँ: वही सम है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Walk the beats, do not run them. | ਮਾਤਰਾਂ ਨਾਲ ਤੁਰੋ, ਦੌੜੋ ਨਾ। | मात्राओं के साथ चलें, दौड़ें नहीं। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Two even cycles of Keherva: the sam comes round again after beat 8. | ਕਹਿਰਵਾ ਦੇ ਦੋ ਇੱਕਸਾਰ ਚੱਕਰ: ਮਾਤਰਾ 8 ਤੋਂ ਬਾਅਦ ਸਮ ਫਿਰ ਆ ਜਾਂਦਾ ਹੈ। | कहरवा के दो एक-से चक्र: मात्रा 8 के बाद सम फिर आ जाता है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Clap 2 3 4, wave 6 7 8, and clap again. | ਤਾਲੀ 2 3 4, ਖਾਲੀ 6 7 8, ਅਤੇ ਫਿਰ ਤਾਲੀ। | ताली 2 3 4, खाली 6 7 8, और फिर ताली। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Dadra: six beats | ਦਾਦਰਾ: ਛੇ ਮਾਤਰਾਂ | दादरा: छह मात्राएँ |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Dadra has 6 beats in two groups of 3: clap on 1, finger taps on 2 and 3, wave on 4, finger taps on 5 and 6. | ਦਾਦਰਾ ਦੀਆਂ 6 ਮਾਤਰਾਂ ਹਨ, 3-3 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: 1 ਉੱਤੇ ਤਾਲੀ, 2 ਅਤੇ 3 ਉੱਤੇ ਉਂਗਲ ਦੀ ਥਪਕੀ, 4 ਉੱਤੇ ਖਾਲੀ, 5 ਅਤੇ 6 ਉੱਤੇ ਥਪਕੀ। | दादरा की 6 मात्राएँ हैं, 3-3 के दो हिस्सों में: 1 पर ताली, 2 और 3 पर उँगली की थपकी, 4 पर खाली, 5 और 6 पर थपकी। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | It has a gentle swing. Many shabads are sung in Dadra or Keherva. | ਇਸ ਦੀ ਚਾਲ ਹੌਲੀ ਝੂਲੇ ਵਰਗੀ ਹੈ। ਬਹੁਤ ਸਾਰੇ ਸ਼ਬਦ ਦਾਦਰਾ ਜਾਂ ਕਹਿਰਵਾ ਵਿੱਚ ਗਾਏ ਜਾਂਦੇ ਹਨ। | इसकी चाल हल्के झूले जैसी है। बहुत-से शबद दादरा या कहरवा में गाए जाते हैं। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Do Dadra two times round, evenly: clap, tap, tap, wave, tap, tap. | ਦਾਦਰਾ ਦੇ ਦੋ ਚੱਕਰ ਇੱਕਸਾਰ ਪੂਰੇ ਕਰੋ: ਤਾਲੀ, ਥਪਕੀ, ਥਪਕੀ, ਖਾਲੀ, ਥਪਕੀ, ਥਪਕੀ। | दादरा के दो चक्र एक-सी चाल से पूरे करें: ताली, थपकी, थपकी, खाली, थपकी, थपकी। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Beat 4 is the wave. | ਮਾਤਰਾ 4 ਖਾਲੀ ਹੈ। | मात्रा 4 खाली है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Count 1, 2, 3, 4, 5, 6 aloud. | 1, 2, 3, 4, 5, 6 ਉੱਚੀ ਗਿਣੋ। | 1, 2, 3, 4, 5, 6 ज़ोर से गिनें। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Dadra is 6 beats: clap 2 3, wave 5 6. | ਦਾਦਰਾ 6 ਮਾਤਰਾਂ ਦਾ ਹੈ: ਤਾਲੀ 2 3, ਖਾਲੀ 5 6। | दादरा 6 मात्राओं का है: ताली 2 3, खाली 5 6। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Dadra: clap 2 3, wave 5 6. | ਦਾਦਰਾ: ਤਾਲੀ 2 3, ਖਾਲੀ 5 6। | दादरा: ताली 2 3, खाली 5 6। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Sargam in Keherva | ਕਹਿਰਵਾ ਵਿੱਚ ਸਰਗਮ | कहरवा में सरगम |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Now play notes in the taal: one note on each beat, two rounds of Keherva. | ਹੁਣ ਤਾਲ ਵਿੱਚ ਸੁਰ ਵਜਾਓ: ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਇੱਕ ਸੁਰ, ਕਹਿਰਵਾ ਦੇ ਦੋ ਚੱਕਰ। | अब ताल में सुर बजाएँ: हर मात्रा पर एक सुर, कहरवा के दो चक्र। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Switch on the clicks below and set them slow. The first note of each line of four falls on a clap or a wave. | ਹੇਠਾਂ ਕਲਿੱਕ ਚਾਲੂ ਕਰੋ ਅਤੇ ਹੌਲੀ ਰੱਖੋ। ਚਾਰ-ਚਾਰ ਸੁਰਾਂ ਦੀ ਹਰ ਟੋਲੀ ਦਾ ਪਹਿਲਾ ਸੁਰ ਤਾਲੀ ਜਾਂ ਖਾਲੀ ਉੱਤੇ ਆਉਂਦਾ ਹੈ। | नीचे क्लिक चालू करें और धीमे रखें। चार-चार सुरों के हर समूह का पहला सुर ताली या खाली पर आता है। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Play one note on each click: 16 notes, two rounds of Keherva. | ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ: 16 ਸੁਰ, ਕਹਿਰਵਾ ਦੇ ਦੋ ਚੱਕਰ। | हर क्लिक पर एक सुर बजाएँ: 16 सुर, कहरवा के दो चक्र। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | Each note comes twice: Sa Sa, Re Re, and so on. | ਹਰ ਸੁਰ ਦੋ ਵਾਰ ਆਉਂਦਾ ਹੈ: ਸਾ ਸਾ, ਰੇ ਰੇ, ਅਤੇ ਇਸੇ ਤਰ੍ਹਾਂ ਅੱਗੇ। | हर सुर दो बार आता है: सा सा, रे रे, और इसी तरह आगे। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | You played sargam in Keherva: notes on the beat, two rounds. | ਤੁਸੀਂ ਕਹਿਰਵਾ ਵਿੱਚ ਸਰਗਮ ਵਜਾਈ: ਮਾਤਰਾ ਉੱਤੇ ਸੁਰ, ਦੋ ਚੱਕਰ। | आपने कहरवा में सरगम बजाई: मात्रा पर सुर, दो चक्र। |
| src/harmonium/course.ts, H11 Taal (NEW DRAFT) | One note per click. Two rounds of 8. | ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ। 8 ਮਾਤਰਾਂ ਦੇ ਦੋ ਚੱਕਰ। | हर क्लिक पर एक सुर। 8 मात्राओं के दो चक्र। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | A Sa that suits your voice | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨੂੰ ਜਚਦਾ ਸਾ | आपकी आवाज़ के अनुकूल सा |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Kirtan is sung, and every voice is different. So singers choose where Sa sounds. Many harmoniums have a scale changer that moves every key together. | ਕੀਰਤਨ ਗਾਇਆ ਜਾਂਦਾ ਹੈ, ਅਤੇ ਹਰ ਆਵਾਜ਼ ਵੱਖਰੀ ਹੁੰਦੀ ਹੈ। ਇਸ ਲਈ ਗਾਉਣ ਵਾਲੇ ਆਪ ਚੁਣਦੇ ਹਨ ਕਿ ਸਾ ਕਿੱਥੇ ਰੱਖਣਾ ਹੈ। ਬਹੁਤ ਸਾਰੇ ਹਾਰਮੋਨੀਅਮਾਂ ਵਿੱਚ ਸਕੇਲ ਚੇਂਜਰ ਹੁੰਦਾ ਹੈ, ਜੋ ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਨੂੰ ਇਕੱਠਾ ਸਰਕਾ ਦਿੰਦਾ ਹੈ। | कीर्तन गाया जाता है, और हर आवाज़ अलग होती है। इसलिए गाने वाले खुद चुनते हैं कि सा कहाँ रखना है। बहुत-से हारमोनियमों में स्केल चेंजर होता है, जो सारी कुंजियों को एक साथ सरका देता है। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | In this app the Sa buttons below do the same: the keys and their names stay put, only the sound moves. Many kirtan players name the Sa by its key: Safed 1 (white 1) is C and Kaali 1 (black 1) is C sharp. | ਇਸ ਐਪ ਵਿੱਚ ਹੇਠਲੇ ਸਾ ਬਟਨ ਇਹੀ ਕੰਮ ਕਰਦੇ ਹਨ: ਕੁੰਜੀਆਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਨਾਮ ਆਪਣੀ ਥਾਂ ਰਹਿੰਦੇ ਹਨ, ਸਿਰਫ਼ ਆਵਾਜ਼ ਬਦਲਦੀ ਹੈ। ਕੀਰਤਨ ਕਰਨ ਵਾਲੇ ਅਕਸਰ ਸਾ ਨੂੰ ਉਸ ਦੀ ਕੁੰਜੀ ਦੇ ਨਾਮ ਨਾਲ ਦੱਸਦੇ ਹਨ: ਸਫ਼ੈਦ 1 (ਚਿੱਟੀ 1) C ਹੈ ਅਤੇ ਕਾਲੀ 1, C ਸ਼ਾਰਪ। | इस ऐप में नीचे के सा बटन यही काम करते हैं: कुंजियाँ और उनके नाम अपनी जगह रहते हैं, सिर्फ़ आवाज़ बदलती है। कीर्तन करने वाले अक्सर सा को उसकी कुंजी के नाम से बताते हैं: सफ़ेद 1, C है और काली 1, C शार्प। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Switch on the Sa drone and hum along. Then press Listen, which ends on high Sa, and hum that too. If high Sa strains your voice, choose a lower Sa; if Sa is too low to hum, choose a higher one. | ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਕਰੋ ਅਤੇ ਨਾਲ-ਨਾਲ ਗੁਣਗੁਣਾਓ। ਫਿਰ "ਸੁਣੋ" ਦਬਾਓ, ਜੋ ਉੱਚੇ ਸਾ ਉੱਤੇ ਮੁੱਕਦਾ ਹੈ, ਅਤੇ ਉਹ ਵੀ ਗੁਣਗੁਣਾਓ। ਜੇ ਉੱਚੇ ਸਾ ਤੇ ਗਲੇ ਉੱਤੇ ਜ਼ੋਰ ਪਵੇ ਤਾਂ ਨੀਵਾਂ ਸਾ ਚੁਣੋ; ਜੇ ਸਾ ਗੁਣਗੁਣਾਉਣ ਲਈ ਬਹੁਤ ਨੀਵਾਂ ਹੋਵੇ ਤਾਂ ਉੱਚਾ ਚੁਣੋ। | सा का ड्रोन चालू करें और साथ-साथ गुनगुनाएँ। फिर "सुनें" दबाएँ, जो ऊँचे सा पर खत्म होता है, और वह भी गुनगुनाएँ। अगर ऊँचे सा पर गले पर ज़ोर पड़े तो नीचा सा चुनें; अगर सा गुनगुनाने के लिए बहुत नीचा हो तो ऊँचा चुनें। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Choose your Sa, then tick each line when it is true. The app does not listen here: you are the judge. | ਆਪਣਾ ਸਾ ਚੁਣੋ, ਫਿਰ ਜਿਹੜੀ ਲਾਈਨ ਸੱਚ ਹੋ ਜਾਵੇ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। ਇੱਥੇ ਐਪ ਸੁਣਦੀ ਨਹੀਂ: ਫ਼ੈਸਲਾ ਤੁਹਾਡਾ ਹੈ। | अपना सा चुनें, फिर जो पंक्ति सच हो जाए उस पर निशान लगाएँ। यहाँ ऐप सुनता नहीं: फ़ैसला आपका है। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | I chose a Sa with the Sa buttons below | ਮੈਂ ਹੇਠਲੇ ਸਾ ਬਟਨਾਂ ਨਾਲ ਆਪਣਾ ਸਾ ਚੁਣ ਲਿਆ | मैंने नीचे के सा बटनों से अपना सा चुन लिया |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | I can hum Sa with the drone without straining | ਡਰੋਨ ਦੇ ਨਾਲ ਸਾ ਮੈਂ ਬਿਨਾਂ ਜ਼ੋਰ ਲਾਏ ਗੁਣਗੁਣਾ ਲਿਆ | ड्रोन के साथ सा मैंने बिना ज़ोर लगाए गुनगुना लिया |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | I can hum high Sa too, or I chose a lower Sa until I could | ਉੱਚਾ ਸਾ ਵੀ ਮੈਂ ਗੁਣਗੁਣਾ ਲਿਆ, ਜਾਂ ਸਾ ਉਦੋਂ ਤੱਕ ਨੀਵਾਂ ਕੀਤਾ ਜਦੋਂ ਤੱਕ ਗੁਣਗੁਣਾ ਨਹੀਂ ਹੋ ਗਿਆ | ऊँचा सा भी मैंने गुनगुना लिया, या सा तब तक नीचा किया जब तक गुनगुनाना आसान नहीं हो गया |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | No right or wrong Sa: only the one that is easy for your voice. | ਕੋਈ ਸਾ ਸਹੀ ਜਾਂ ਗ਼ਲਤ ਨਹੀਂ: ਬੱਸ ਉਹ, ਜੋ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਲਈ ਸੌਖਾ ਹੋਵੇ। | कोई सा सही या गलत नहीं: बस वह, जो आपकी आवाज़ के लिए आसान हो। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Your Sa is the one you can hum low and high without strain. | ਤੁਹਾਡਾ ਸਾ ਉਹ ਹੈ ਜਿਸ ਨੂੰ ਤੁਸੀਂ ਨੀਵਾਂ ਅਤੇ ਉੱਚਾ, ਦੋਵੇਂ, ਬਿਨਾਂ ਜ਼ੋਰ ਲਾਏ ਗੁਣਗੁਣਾ ਸਕੋ। | आपका सा वह है जिसे आप नीचा और ऊँचा, दोनों, बिना ज़ोर लगाए गुनगुना सकें। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Choose Sa for your voice; the keys stay the same. | ਸਾ ਆਪਣੀ ਆਵਾਜ਼ ਲਈ ਚੁਣੋ; ਕੁੰਜੀਆਂ ਉਹੀ ਰਹਿੰਦੀਆਂ ਹਨ। | सा अपनी आवाज़ के लिए चुनें; कुंजियाँ वही रहती हैं। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Sing with the keys | ਕੁੰਜੀਆਂ ਦੇ ਨਾਲ ਗਾਓ | कुंजियों के साथ गाएँ |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Now sing as you play. Press a key, hold it, and sing the note name on the same sound: Saa, Re, Gaa. | ਹੁਣ ਵਜਾਉਂਦੇ ਹੋਏ ਗਾਓ। ਕੁੰਜੀ ਦਬਾਓ, ਦੱਬੀ ਰੱਖੋ, ਅਤੇ ਉਸੇ ਆਵਾਜ਼ ਉੱਤੇ ਸੁਰ ਦਾ ਨਾਮ ਗਾਓ: ਸਾ, ਰੇ, ਗਾ। | अब बजाते हुए गाएँ। कुंजी दबाएँ, दबाए रखें, और उसी आवाज़ पर सुर का नाम गाएँ: सा, रे, ग। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Hold each note for 4 counts. Listen for your voice and the key becoming one sound, with no wobble between them. | ਹਰ ਸੁਰ 4 ਗਿਣਤੀਆਂ ਤੱਕ ਟਿਕਾਓ। ਸੁਣੋ ਕਿ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਅਤੇ ਕੁੰਜੀ ਇੱਕ ਹੋ ਜਾਣ, ਵਿਚਕਾਰ ਕੋਈ ਥਰਥਰਾਹਟ ਨਾ ਰਹੇ। | हर सुर 4 गिनती तक रोकें। सुनें कि आपकी आवाज़ और कुंजी एक हो जाएँ, बीच में कोई थरथराहट न रहे। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | The app checks that each key stays down for all 4 counts. To match your voice to it, listen to yourself closely. | ਐਪ ਇਹ ਵੇਖਦੀ ਹੈ ਕਿ ਹਰ ਕੁੰਜੀ ਪੂਰੀਆਂ 4 ਗਿਣਤੀਆਂ ਤੱਕ ਦੱਬੀ ਰਹੇ। ਆਵਾਜ਼ ਨੂੰ ਸੁਰ ਨਾਲ ਮਿਲਾਉਣ ਲਈ ਆਪਣੇ ਆਪ ਨੂੰ ਧਿਆਨ ਨਾਲ ਸੁਣੋ। | ऐप यह देखता है कि हर कुंजी पूरी 4 गिनती तक दबी रहे। आवाज़ को सुर से मिलाने के लिए खुद को ध्यान से सुनें। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Press, hold and sing each note for 4 counts: Sa, Re, Ga, Re, Sa. | ਹਰ ਸੁਰ ਦਬਾਓ, ਟਿਕਾਓ ਅਤੇ 4 ਗਿਣਤੀਆਂ ਤੱਕ ਗਾਓ: ਸਾ, ਰੇ, ਗਾ, ਰੇ, ਸਾ। | हर सुर दबाएँ, रोकें और 4 गिनती तक गाएँ: सा, रे, ग, रे, सा। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Keep the key down while you sing all 4 counts. | ਪੂਰੀਆਂ 4 ਗਿਣਤੀਆਂ ਗਾਉਂਦੇ ਹੋਏ ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ। | पूरी 4 गिनती गाते हुए कुंजी दबाए रखें। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Sing softly. A soft voice finds the note more easily. | ਹੌਲੀ ਆਵਾਜ਼ ਵਿੱਚ ਗਾਓ। ਹੌਲੀ ਆਵਾਜ਼ ਸੁਰ ਸੌਖਾ ਲੱਭ ਲੈਂਦੀ ਹੈ। | धीमी आवाज़ में गाएँ। धीमी आवाज़ सुर आसानी से ढूँढ लेती है। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Voice and harmonium on the same note: the heart of kirtan. | ਆਵਾਜ਼ ਅਤੇ ਹਾਰਮੋਨੀਅਮ ਇੱਕੋ ਸੁਰ ਉੱਤੇ: ਇਹੀ ਕੀਰਤਨ ਦੀ ਜਾਨ ਹੈ। | आवाज़ और हारमोनियम एक ही सुर पर: यही कीर्तन की जान है। |
| src/harmonium/course.ts, H12 Your own Sa, and singing (NEW DRAFT) | Press, hold, sing: 4 counts each. | ਦਬਾਓ, ਟਿਕਾਓ, ਗਾਓ: ਹਰ ਇੱਕ 4 ਗਿਣਤੀਆਂ। | दबाएँ, रोकें, गाएँ: हर एक 4 गिनती। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Alankar of three, up and down | ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ, ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ | तीन-तीन का अलंकार, ऊपर और नीचे |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Riyaz means daily practice. Players warm up with alankars every day. | ਰਿਆਜ਼ ਦਾ ਮਤਲਬ ਹੈ ਰੋਜ਼ ਦਾ ਅਭਿਆਸ। ਵਜਾਉਣ ਵਾਲੇ ਹਰ ਰੋਜ਼ ਅਲੰਕਾਰਾਂ ਨਾਲ ਹੱਥ ਖੋਲ੍ਹਦੇ ਹਨ। | रियाज़ का मतलब है रोज़ का अभ्यास। बजाने वाले हर दिन अलंकारों से हाथ खोलते हैं। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | This one uses steps of three all the way up to high Sa, then the same shape back down. Switch on the clicks and keep one note per click. | ਇਹ ਤਿੰਨ-ਤਿੰਨ ਸੁਰਾਂ ਨਾਲ ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਂਦਾ ਹੈ, ਫਿਰ ਉਸੇ ਚਾਲ ਨਾਲ ਵਾਪਸ ਹੇਠਾਂ। ਕਲਿੱਕ ਚਾਲੂ ਕਰੋ ਅਤੇ ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ। | यह तीन-तीन सुरों से ऊँचे सा तक जाता है, फिर उसी चाल से वापस नीचे। क्लिक चालू करें और हर क्लिक पर एक सुर बजाएँ। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Play the alankar up to high Sa and back down, one note per click. | ਅਲੰਕਾਰ ਉੱਚੇ ਸਾ ਤੱਕ ਅਤੇ ਵਾਪਸ ਹੇਠਾਂ ਵਜਾਓ, ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ। | अलंकार ऊँचे सा तक और वापस नीचे बजाएँ, हर क्लिक पर एक सुर। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Each group of three starts one key higher than the last. | ਤਿੰਨ ਸੁਰਾਂ ਦੀ ਹਰ ਟੋਲੀ ਪਿਛਲੀ ਨਾਲੋਂ ਇੱਕ ਕੁੰਜੀ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | तीन सुरों का हर समूह पिछले से एक कुंजी ऊपर से शुरू होता है। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | At the top, turn round and do the same shape going down. | ਸਿਖਰ ਤੋਂ ਮੁੜੋ ਅਤੇ ਉਹੀ ਚਾਲ ਹੇਠਾਂ ਵੱਲ ਵਜਾਓ। | सबसे ऊपर से मुड़ें और वही चाल नीचे की ओर बजाएँ। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | A full alankar, up and down: the classic daily warm-up. | ਪੂਰਾ ਅਲੰਕਾਰ, ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ: ਰੋਜ਼ ਹੱਥ ਖੋਲ੍ਹਣ ਦਾ ਪੁਰਾਣਾ ਤਰੀਕਾ। | पूरा अलंकार, ऊपर और नीचे: रोज़ हाथ खोलने का पुराना तरीका। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | S R G, R G M ... D N S'. Then S' N D ... G R S. | S R G, R G M ... D N S'। ਫਿਰ S' N D ... G R S। | S R G, R G M ... D N S'। फिर S' N D ... G R S। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | A ten-minute daily plan | ਰੋਜ਼ ਦਸ ਮਿੰਟ ਦੀ ਯੋਜਨਾ | रोज़ दस मिनट की योजना |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Little and often works best. Ten minutes a day does more than an hour once a week. | ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। ਰੋਜ਼ ਦੇ ਦਸ ਮਿੰਟ ਹਫ਼ਤੇ ਵਿੱਚ ਇੱਕ ਵਾਰ ਦੇ ਘੰਟੇ ਨਾਲੋਂ ਵੱਧ ਕੰਮ ਕਰਦੇ ਹਨ। | थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। रोज़ के दस मिनट हफ़्ते में एक बार के घंटे से ज़्यादा काम करते हैं। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Here is a plan using only what you have learned. Do it once now, ticking each part as you finish it. | ਇਸ ਯੋਜਨਾ ਵਿੱਚ ਸਿਰਫ਼ ਉਹੀ ਹੈ ਜੋ ਤੁਸੀਂ ਸਿੱਖ ਚੁੱਕੇ ਹੋ। ਹੁਣ ਇੱਕ ਵਾਰ ਕਰੋ, ਅਤੇ ਹਰ ਹਿੱਸਾ ਪੂਰਾ ਹੋਣ ਤੇ ਨਿਸ਼ਾਨ ਲਾਉਂਦੇ ਜਾਓ। | इस योजना में सिर्फ़ वही है जो आप सीख चुके हैं। अब एक बार करें, और हर हिस्सा पूरा होने पर निशान लगाते जाएँ। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Do each part of the plan, then tick it. The app does not time you: go at your own pace. | ਯੋਜਨਾ ਦਾ ਹਰ ਹਿੱਸਾ ਕਰੋ, ਫਿਰ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। ਐਪ ਤੁਹਾਡਾ ਸਮਾਂ ਨਹੀਂ ਗਿਣਦੀ: ਆਪਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਕਰੋ। | योजना का हर हिस्सा करें, फिर उस पर निशान लगाएँ। ऐप आपका समय नहीं गिनता: अपनी गति से करें। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | 2 minutes: sing Sa with the drone | 2 ਮਿੰਟ: ਡਰੋਨ ਦੇ ਨਾਲ ਸਾ ਗਾਓ | 2 मिनट: ड्रोन के साथ सा गाएँ |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | 3 minutes: aroh and avroh, slowly | 3 ਮਿੰਟ: ਆਰੋਹ ਅਤੇ ਅਵਰੋਹ, ਹੌਲੀ-ਹੌਲੀ | 3 मिनट: आरोह और अवरोह, धीरे-धीरे |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | 3 minutes: one alankar with the clicks | 3 ਮਿੰਟ: ਕਲਿੱਕਾਂ ਨਾਲ ਇੱਕ ਅਲੰਕਾਰ | 3 मिनट: क्लिक के साथ एक अलंकार |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | 2 minutes: Keherva and Dadra on your hands | 2 ਮਿੰਟ: ਹੱਥਾਂ ਉੱਤੇ ਕਹਿਰਵਾ ਅਤੇ ਦਾਦਰਾ | 2 मिनट: हाथों पर कहरवा और दादरा |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Tick the line that glows when you have done it. | ਜਿਹੜੀ ਲਾਈਨ ਚਮਕ ਰਹੀ ਹੈ, ਉਹ ਕਰ ਲੈਣ ਤੋਂ ਬਾਅਦ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। | जो पंक्ति चमक रही है, उसे कर लेने के बाद उस पर निशान लगाएँ। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Shorter is fine on a busy day. Every day is what counts. | ਰੁਝੇਵੇਂ ਵਾਲੇ ਦਿਨ ਥੋੜ੍ਹਾ ਵੀ ਠੀਕ ਹੈ। ਅਸਲ ਗੱਲ ਹਰ ਰੋਜ਼ ਕਰਨਾ ਹੈ। | व्यस्त दिन में थोड़ा भी ठीक है। असली बात हर दिन करना है। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Sa, scale, alankar, taal: ten minutes of riyaz a day. | ਸਾ, ਆਰੋਹ-ਅਵਰੋਹ, ਅਲੰਕਾਰ, ਤਾਲ: ਰੋਜ਼ ਦਸ ਮਿੰਟ ਰਿਆਜ਼। | सा, आरोह-अवरोह, अलंकार, ताल: रोज़ दस मिनट रियाज़। |
| src/harmonium/course.ts, H13 Daily riyaz (NEW DRAFT) | Sing Sa, aroh-avroh, alankar, taal. Every day. | ਸਾ ਗਾਓ, ਆਰੋਹ-ਅਵਰੋਹ, ਅਲੰਕਾਰ, ਤਾਲ। ਹਰ ਰੋਜ਼। | सा गाएँ, आरोह-अवरोह, अलंकार, ताल। हर दिन। |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Harmonium | ਹਾਰਮੋਨੀਅਮ (ਵਾਜਾ) | हारमोनियम (बाजा) |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Reed | ਰੀਡ | रीड |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Bellows | ਧੌਂਕਣੀ | धौंकनी |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Key | ਕੁੰਜੀ | कुंजी |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Note | ਸੁਰ | सुर |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Kirtan | ਕੀਰਤਨ | कीर्तन |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Stop | ਸਟਾਪ | स्टॉप |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Drone | ਡਰੋਨ | ड्रोन |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Sa | ਸਾ | सा |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Middle Sa | ਵਿਚਕਾਰਲਾ ਸਾ | बीच का सा |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Octave | ਸਪਤਕ | सप्तक |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Swara (sur) | ਸਵਰ (ਸੁਰ) | स्वर (सुर) |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Sargam | ਸਰਗਮ | सरगम |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Shuddh | ਸ਼ੁੱਧ | शुद्ध |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Komal | ਕੋਮਲ | कोमल |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Tivra | ਤੀਵਰ | तीव्र |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Scale | ਸੁਰਾਂ ਦੀ ਪੌੜੀ (ਸਕੇਲ) | सुरों की सीढ़ी (स्केल) |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Aroh | ਆਰੋਹ | आरोह |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Avroh | ਅਵਰੋਹ | अवरोह |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Finger numbers | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ | उँगलियों के नंबर |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Pattern (alankar) | ਪੈਟਰਨ (ਅਲੰਕਾਰ) | पैटर्न (अलंकार) |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Beat | ਮਾਤਰਾ | मात्रा |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Hold (dash) | ਟਿਕਾਉਣਾ (ਡੈਸ਼) | रोकना (डैश) |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Metronome | ਮੈਟਰੋਨੋਮ | मेट्रोनोम |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Bar line | ਬਾਰ ਲਕੀਰ | बार रेखा |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Taal | ਤਾਲ | ताल |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Sam | ਸਮ | सम |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Tali (clap) | ਤਾਲੀ | ताली |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Khali (wave) | ਖਾਲੀ (ਹੱਥ ਹਿਲਾਉਣਾ) | खाली (हाथ हिलाना) |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Keherva | ਕਹਿਰਵਾ | कहरवा |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Dadra | ਦਾਦਰਾ | दादरा |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Scale changer | ਸਕੇਲ ਚੇਂਜਰ | स्केल चेंजर |
| src/harmonium/course.ts, the glossary: the words (NEW DRAFT) | Riyaz | ਰਿਆਜ਼ | रियाज़ |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A wooden box of reeds. Air from the bellows makes a reed sing when you press its key. | ਰੀਡਾਂ ਵਾਲਾ ਲੱਕੜ ਦਾ ਡੱਬਾ। ਕੁੰਜੀ ਦਬਾਉਣ ਤੇ ਧੌਂਕਣੀ ਦੀ ਹਵਾ ਨਾਲ ਉਸ ਦੀ ਰੀਡ ਵੱਜਦੀ ਹੈ। | रीडों वाला लकड़ी का डिब्बा। कुंजी दबाने पर धौंकनी की हवा से उसकी रीड बजती है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A thin metal strip inside the harmonium. Air makes it shake, and that makes the sound. | ਹਾਰਮੋਨੀਅਮ ਦੇ ਅੰਦਰ ਧਾਤ ਦੀ ਪਤਲੀ ਪੱਤੀ। ਹਵਾ ਨਾਲ ਇਹ ਕੰਬਦੀ ਹੈ, ਅਤੇ ਉਸੇ ਨਾਲ ਆਵਾਜ਼ ਬਣਦੀ ਹੈ। | हारमोनियम के अंदर धातु की पतली पत्ती। हवा से यह काँपती है, और उसी से आवाज़ बनती है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The folding part at the back. Opening and closing it pushes air in. | ਪਿਛਲੇ ਪਾਸੇ ਤਹਿਆਂ ਵਾਲਾ ਹਿੱਸਾ। ਇਸ ਨੂੰ ਖੋਲ੍ਹਣ ਅਤੇ ਬੰਦ ਕਰਨ ਨਾਲ ਅੰਦਰ ਹਵਾ ਜਾਂਦੀ ਹੈ। | पीछे की ओर तहों वाला हिस्सा। इसे खोलने और बंद करने से अंदर हवा जाती है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | One of the black or white bars you press. Each key plays one note. | ਦਬਾਉਣ ਵਾਲੀਆਂ ਕਾਲੀਆਂ ਜਾਂ ਚਿੱਟੀਆਂ ਪੱਟੀਆਂ ਵਿੱਚੋਂ ਇੱਕ। ਹਰ ਕੁੰਜੀ ਇੱਕ ਸੁਰ ਵਜਾਉਂਦੀ ਹੈ। | दबाने वाली काली या सफ़ेद पट्टियों में से एक। हर कुंजी एक सुर बजाती है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | One musical sound that stays at one height (not higher, not lower). | ਸੰਗੀਤ ਦੀ ਇੱਕ ਆਵਾਜ਼ ਜੋ ਇੱਕੋ ਉਚਾਈ ਤੇ ਟਿਕੀ ਰਹਿੰਦੀ ਹੈ (ਨਾ ਉੱਚੀ, ਨਾ ਨੀਵੀਂ)। | संगीत की एक आवाज़ जो एक ही ऊँचाई पर टिकी रहती है (न ऊँची, न नीची)। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Singing the shabads of Gurbani with music, as in the Gurdwara. | ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦਾਂ ਨੂੰ ਸੰਗੀਤ ਨਾਲ ਗਾਉਣਾ, ਜਿਵੇਂ ਗੁਰਦੁਆਰੇ ਵਿੱਚ। | गुरबाणी के शबदों को संगीत के साथ गाना, जैसे गुरुद्वारे में। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A knob on the harmonium. Pull it out to let air reach a set of reeds. | ਹਾਰਮੋਨੀਅਮ ਉੱਤੇ ਖਿੱਚਣ ਵਾਲੀ ਕਿੱਲੀ। ਇਸ ਨੂੰ ਬਾਹਰ ਖਿੱਚੋ ਤਾਂ ਹਵਾ ਰੀਡਾਂ ਦੇ ਇੱਕ ਸੈੱਟ ਤੱਕ ਪਹੁੰਚਦੀ ਹੈ। | हारमोनियम पर खींचने वाली घुंडी। इसे बाहर खींचें तो हवा रीडों के एक सेट तक पहुँचती है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | One note that keeps sounding by itself, under everything you play. | ਇੱਕ ਸੁਰ ਜੋ ਆਪਣੇ ਆਪ ਲਗਾਤਾਰ ਵੱਜਦਾ ਰਹਿੰਦਾ ਹੈ, ਤੁਹਾਡੇ ਵਜਾਏ ਹਰ ਸੁਰ ਦੇ ਹੇਠਾਂ। | एक सुर जो अपने आप लगातार बजता रहता है, आपके बजाए हर सुर के नीचे। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The home note. Most music starts and ends on Sa. | ਘਰ ਦਾ ਸੁਰ। ਬਹੁਤਾ ਸੰਗੀਤ ਸਾ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ ਅਤੇ ਸਾ ਉੱਤੇ ਮੁੱਕਦਾ ਹੈ। | घर का सुर। ज़्यादातर संगीत सा से शुरू होता है और सा पर खत्म होता है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The Sa near the middle of the keyboard. In this app it has an orange stripe. | ਕੀ-ਬੋਰਡ ਦੇ ਵਿਚਕਾਰ ਵਾਲਾ ਸਾ। ਇਸ ਐਪ ਵਿੱਚ ਇਸ ਉੱਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | कीबोर्ड के लगभग बीच वाला सा। इस ऐप में इस पर नारंगी पट्टी है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The keys from one Sa up to the next Sa: twelve keys. Saptak in Punjabi and Hindi. | ਇੱਕ ਸਾ ਤੋਂ ਅਗਲੇ ਸਾ ਤੱਕ ਦੀਆਂ ਕੁੰਜੀਆਂ: ਬਾਰਾਂ ਕੁੰਜੀਆਂ। ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਇਸ ਨੂੰ ਔਕਟੇਵ ਕਹਿੰਦੇ ਹਨ। | एक सा से अगले सा तक की कुंजियाँ: बारह कुंजियाँ। अंग्रेज़ी में इसे ऑक्टेव कहते हैं। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Another word for a note. The seven swaras are Sa, Re, Ga, Ma, Pa, Dha and Ni. | ਸੁਰ ਦਾ ਹੀ ਦੂਜਾ ਨਾਮ। ਸੱਤ ਸੁਰ ਹਨ: ਸਾ, ਰੇ, ਗਾ, ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ। | सुर का ही दूसरा नाम। सात सुर हैं: सा, रे, ग, म, प, ध और नि। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The note names said or written in order: Sa Re Ga Ma Pa Dha Ni. | ਸੁਰਾਂ ਦੇ ਨਾਮ ਤਰਤੀਬ ਨਾਲ ਬੋਲੇ ਜਾਂ ਲਿਖੇ ਹੋਏ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ। | सुरों के नाम क्रम से बोले या लिखे हुए: सा रे ग म प ध नि। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The plain, natural form of a note. Here, the white keys. | ਸੁਰ ਦਾ ਸਾਦਾ, ਕੁਦਰਤੀ ਰੂਪ। ਇੱਥੇ, ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। | सुर का सादा, प्राकृतिक रूप। यहाँ, सफ़ेद कुंजियाँ। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The soft form of Re, Ga, Dha or Ni: one key to the left, a little lower. Underlined in this app. | ਰੇ, ਗਾ, ਧਾ ਜਾਂ ਨੀ ਦਾ ਨਰਮ ਰੂਪ: ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ, ਥੋੜ੍ਹਾ ਨੀਵਾਂ। ਇਸ ਐਪ ਵਿੱਚ ਇਸ ਦੇ ਹੇਠਾਂ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | रे, ग, ध या नि का नरम रूप: एक कुंजी बाईं ओर, थोड़ा नीचा। इस ऐप में इसके नीचे रेखा होती है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The sharp form of Ma: one key to the right, a little higher. A small line above it in this app. | ਮਾ ਦਾ ਤਿੱਖਾ ਰੂਪ: ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ, ਥੋੜ੍ਹਾ ਉੱਚਾ। ਇਸ ਐਪ ਵਿੱਚ ਇਸ ਦੇ ਉੱਤੇ ਛੋਟੀ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | म का तीखा रूप: एक कुंजी दाईं ओर, थोड़ा ऊँचा। इस ऐप में इसके ऊपर छोटी रेखा होती है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Notes played one after another in order, going up or coming down. | ਤਰਤੀਬ ਨਾਲ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਵਜਾਏ ਸੁਰ, ਉੱਪਰ ਜਾਂਦੇ ਜਾਂ ਹੇਠਾਂ ਆਉਂਦੇ। | क्रम से एक के बाद एक बजाए सुर, ऊपर जाते या नीचे आते हुए। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Going up the notes, from Sa towards high Sa. | ਸੁਰਾਂ ਉੱਤੇ ਚੜ੍ਹਨਾ, ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਵੱਲ। | सुरों पर चढ़ना, सा से ऊँचे सा की ओर। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Coming down the notes, from high Sa back to Sa. | ਸੁਰਾਂ ਤੋਂ ਉਤਰਨਾ, ਉੱਚੇ ਸਾ ਤੋਂ ਵਾਪਸ ਸਾ ਤੱਕ। | सुरों से उतरना, ऊँचे सा से वापस सा तक। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Thumb 1, pointing finger 2, middle 3, ring 4, little finger 5. | ਅੰਗੂਠਾ 1, ਅੰਗੂਠੇ ਨਾਲ ਦੀ ਉਂਗਲ 2, ਵਿਚਕਾਰਲੀ 3, ਉਸ ਤੋਂ ਅਗਲੀ 4, ਛੋਟੀ ਉਂਗਲ 5। | अँगूठा 1, तर्जनी 2, बीच की 3, अनामिका 4, सबसे छोटी उँगली 5। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A small group of notes repeated one step higher each time. Trains the fingers and the ear. | ਸੁਰਾਂ ਦੀ ਛੋਟੀ ਟੋਲੀ, ਜੋ ਹਰ ਵਾਰ ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਦੁਹਰਾਈ ਜਾਂਦੀ ਹੈ। ਇਸ ਨਾਲ ਉਂਗਲਾਂ ਅਤੇ ਕੰਨ ਦੋਵੇਂ ਸਿੱਖਦੇ ਹਨ। | सुरों का छोटा समूह, जो हर बार एक सुर ऊपर से दोहराया जाता है। इससे उँगलियाँ और कान दोनों सीखते हैं। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | One tick of the steady pulse in music, like one footstep when you walk. | ਸੰਗੀਤ ਦੀ ਟਿਕਵੀਂ ਚਾਲ ਦੀ ਇੱਕ ਟਿਕ, ਜਿਵੇਂ ਤੁਰਦੇ ਸਮੇਂ ਇੱਕ ਕਦਮ। | संगीत की सधी हुई चाल की एक टिक, जैसे चलते समय एक कदम। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Keep the key down for one more beat. Written as a dash: - | ਕੁੰਜੀ ਨੂੰ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਦੱਬੀ ਰੱਖਣਾ। ਇਹ ਡੈਸ਼ ਨਾਲ ਲਿਖਿਆ ਜਾਂਦਾ ਹੈ: - | कुंजी को एक मात्रा और दबाए रखना। इसे डैश से लिखते हैं: - |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A clock that clicks on every beat, to help you keep steady time. | ਇੱਕ ਘੜੀ ਜੋ ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਕਲਿੱਕ ਕਰਦੀ ਹੈ, ਤਾਂ ਜੋ ਤੁਹਾਡੀ ਲੈਅ ਟਿਕੀ ਰਹੇ। | एक घड़ी जो हर मात्रा पर क्लिक करती है, ताकि आपकी लय सधी रहे। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A line ( \| ) in written music that only helps the eye. It takes no time. | ਲਿਖੇ ਸੰਗੀਤ ਵਿੱਚ ਇੱਕ ਲਕੀਰ ( \| ) ਜੋ ਸਿਰਫ਼ ਅੱਖ ਦੀ ਮਦਦ ਲਈ ਹੈ। ਇਹ ਕੋਈ ਸਮਾਂ ਨਹੀਂ ਲੈਂਦੀ। | लिखे संगीत में एक रेखा ( \| ) जो सिर्फ़ आँख की मदद के लिए है। यह कोई समय नहीं लेती। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A cycle of beats that repeats again and again, played on the tabla in kirtan. | ਮਾਤਰਾਂ ਦਾ ਚੱਕਰ ਜੋ ਵਾਰ-ਵਾਰ ਘੁੰਮਦਾ ਹੈ; ਕੀਰਤਨ ਵਿੱਚ ਇਹ ਤਬਲੇ ਉੱਤੇ ਵੱਜਦਾ ਹੈ। | मात्राओं का चक्र जो बार-बार घूमता है; कीर्तन में यह तबले पर बजता है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Beat 1 of a taal: the strongest beat, where each cycle starts again. | ਤਾਲ ਦੀ ਪਹਿਲੀ ਮਾਤਰਾ: ਸਭ ਤੋਂ ਜ਼ੋਰ ਵਾਲੀ, ਜਿੱਥੋਂ ਹਰ ਚੱਕਰ ਮੁੜ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। | ताल की पहली मात्रा: सबसे ज़ोर वाली, जहाँ से हर चक्र दोबारा शुरू होता है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A clap on a strong beat of the taal. | ਤਾਲ ਦੀ ਜ਼ੋਰ ਵਾਲੀ ਮਾਤਰਾ ਉੱਤੇ ਵਜਾਈ ਤਾਲੀ। | ताल की ज़ोर वाली मात्रा पर बजाई ताली। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | The empty beat of the taal, shown with a wave of the hand instead of a clap. | ਤਾਲ ਦੀ ਖਾਲੀ ਮਾਤਰਾ, ਜਿੱਥੇ ਤਾਲੀ ਦੀ ਥਾਂ ਹੱਥ ਹਿਲਾਇਆ ਜਾਂਦਾ ਹੈ। | ताल की खाली मात्रा, जहाँ ताली की जगह हाथ हिलाया जाता है। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A taal of 8 beats in two groups of 4: clap on beat 1, wave on beat 5. | 8 ਮਾਤਰਾਂ ਦੀ ਤਾਲ, 4-4 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 5 ਉੱਤੇ ਖਾਲੀ। | 8 मात्राओं की ताल, 4-4 के दो हिस्सों में: मात्रा 1 पर ताली, मात्रा 5 पर खाली। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A taal of 6 beats in two groups of 3: clap on beat 1, wave on beat 4. | 6 ਮਾਤਰਾਂ ਦੀ ਤਾਲ, 3-3 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 4 ਉੱਤੇ ਖਾਲੀ। | 6 मात्राओं की ताल, 3-3 के दो हिस्सों में: मात्रा 1 पर ताली, मात्रा 4 पर खाली। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | A part of many harmoniums that moves every key up or down together, so the same fingering fits any voice. | ਬਹੁਤ ਸਾਰੇ ਹਾਰਮੋਨੀਅਮਾਂ ਦਾ ਉਹ ਹਿੱਸਾ ਜੋ ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਨੂੰ ਇਕੱਠਾ ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ ਸਰਕਾਉਂਦਾ ਹੈ, ਤਾਂ ਜੋ ਉਂਗਲਾਂ ਉੱਥੇ ਹੀ ਰਹਿਣ ਅਤੇ ਸੁਰ ਹਰ ਆਵਾਜ਼ ਨੂੰ ਜਚ ਜਾਵੇ। | बहुत-से हारमोनियमों का वह हिस्सा जो सारी कुंजियों को एक साथ ऊपर या नीचे सरकाता है, ताकि उँगलियाँ वहीं रहें और सुर हर आवाज़ के अनुकूल हो जाए। |
| src/harmonium/course.ts, the glossary: what each word means (NEW DRAFT) | Daily practice: a few minutes every day, the same warm-ups, slowly. | ਰੋਜ਼ ਦਾ ਅਭਿਆਸ: ਹਰ ਰੋਜ਼ ਕੁਝ ਮਿੰਟ, ਉਹੀ ਅਭਿਆਸ, ਹੌਲੀ-ਹੌਲੀ। | रोज़ का अभ्यास: हर दिन कुछ मिनट, वही अभ्यास, धीरे-धीरे। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | What a harmonium is, and its four parts. | ਹਾਰਮੋਨੀਅਮ ਕੀ ਹੈ, ਅਤੇ ਇਸ ਦੇ ਚਾਰ ਹਿੱਸੇ। | हारमोनियम क्या है, और इसके चार हिस्से। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | A harmonium is a wooden box of reeds. Air from the bellows makes a reed sing when you press its key. The steps for this chapter are in Start here. | ਹਾਰਮੋਨੀਅਮ ਰੀਡਾਂ ਵਾਲਾ ਲੱਕੜ ਦਾ ਡੱਬਾ ਹੈ। ਕੁੰਜੀ ਦਬਾਉਣ ਤੇ ਧੌਂਕਣੀ ਦੀ ਹਵਾ ਨਾਲ ਉਸ ਦੀ ਰੀਡ ਵੱਜਦੀ ਹੈ। ਇਸ ਅਧਿਆਇ ਦੇ ਕਦਮ "ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ" ਵਿੱਚ ਹਨ। | हारमोनियम रीडों वाला लकड़ी का डिब्बा है। कुंजी दबाने पर धौंकनी की हवा से उसकी रीड बजती है। इस अध्याय के कदम "यहाँ से शुरू करें" में हैं। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | There are no practice pieces for this chapter: the steps are all you need. Move on when you are ready. | ਇਸ ਅਧਿਆਇ ਲਈ ਕੋਈ ਅਭਿਆਸ ਦੀ ਰਚਨਾ ਨਹੀਂ ਹੈ: ਕਦਮ ਹੀ ਕਾਫ਼ੀ ਹਨ। ਜਦੋਂ ਤਿਆਰ ਹੋਵੋ, ਅੱਗੇ ਵਧੋ। | इस अध्याय के लिए कोई अभ्यास रचना नहीं है: कदम ही काफ़ी हैं। जब तैयार हों, आगे बढ़ें। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Sit tall and relaxed, with the harmonium flat in front of you: left hand on the bellows, right hand on the keys. | ਸਿੱਧੇ ਅਤੇ ਢਿੱਲੇ ਹੋ ਕੇ ਬੈਠੋ, ਹਾਰਮੋਨੀਅਮ ਸਾਹਮਣੇ ਪੱਧਰਾ ਹੋਵੇ: ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ, ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ। | सीधे और ढीले होकर बैठें, हारमोनियम सामने समतल हो: बायाँ हाथ धौंकनी पर, दायाँ हाथ कुंजियों पर। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Small, smooth, steady strokes keep the air, and the sound, flowing. The steps for this chapter are in Start here. | ਛੋਟੇ, ਨਰਮ, ਇੱਕਸਾਰ ਧੱਕਿਆਂ ਨਾਲ ਹਵਾ ਵੀ ਚਲਦੀ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਆਵਾਜ਼ ਵੀ। ਇਸ ਅਧਿਆਇ ਦੇ ਕਦਮ "ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ" ਵਿੱਚ ਹਨ। | छोटे, नरम, एक-से धक्कों से हवा भी चलती रहती है और आवाज़ भी। इस अध्याय के कदम "यहाँ से शुरू करें" में हैं। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Find home on the keyboard, in three octaves. | ਤਿੰਨਾਂ ਸਪਤਕਾਂ ਵਿੱਚ ਆਪਣਾ ਘਰ, ਸਾ, ਲੱਭੋ। | तीनों सप्तकों में अपना घर, सा, ढूँढें। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Sa is the white key just left of each group of two black keys. Middle Sa has an orange stripe. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੀ ਹਰ ਟੋਲੀ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। ਵਿਚਕਾਰਲੇ ਸਾ ਉੱਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | दो काली कुंजियों के हर समूह के ठीक बाईं ओर की सफ़ेद कुंजी सा है। बीच के सा पर नारंगी पट्टी है। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Play the pieces below to get used to finding Sa, low and high. The light shows the next key and waits for you. | ਨੀਵਾਂ ਅਤੇ ਉੱਚਾ ਸਾ ਲੱਭਣ ਦੀ ਆਦਤ ਪਾਉਣ ਲਈ ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਜਾਓ। ਚਮਕ ਅਗਲੀ ਕੁੰਜੀ ਵਿਖਾਉਂਦੀ ਹੈ ਅਤੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | नीचा और ऊँचा सा ढूँढने की आदत डालने के लिए नीचे की रचनाएँ बजाएँ। चमक अगली कुंजी दिखाती है और आपका इंतज़ार करती है। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Sa Re Ga Ma Pa Dha Ni, all on white keys. | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ, ਸਾਰੇ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ। | सा रे ग म प ध नि, सब सफ़ेद कुंजियों पर। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | The seven notes, or swaras, are Sa, Re, Ga, Ma, Pa, Dha and Ni. After Ni comes Sa again, one octave higher. | ਸੱਤ ਸੁਰ ਹਨ: ਸਾ, ਰੇ, ਗਾ, ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ। ਨੀ ਤੋਂ ਬਾਅਦ ਫਿਰ ਸਾ ਆਉਂਦਾ ਹੈ, ਇੱਕ ਸਪਤਕ ਉੱਚਾ। | सात सुर हैं: सा, रे, ग, म, प, ध और नि। नि के बाद फिर सा आता है, एक सप्तक ऊँचा। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | The pieces below walk up the notes in the middle, low and high octaves. Say the names aloud as you play. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਿਚਕਾਰਲੇ, ਨੀਵੇਂ ਅਤੇ ਉੱਚੇ ਸਪਤਕ ਦੇ ਸੁਰਾਂ ਉੱਤੇ ਚੜ੍ਹਦੀਆਂ ਹਨ। ਵਜਾਉਂਦੇ ਸਮੇਂ ਨਾਮ ਉੱਚੀ ਬੋਲੋ। | नीचे की रचनाएँ बीच के, नीचे और ऊँचे सप्तक के सुरों पर चढ़ती हैं। बजाते समय नाम ज़ोर से बोलें। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | White keys are the shuddh (natural) notes. Komal Re, Ga, Dha and Ni are one key to the left; tivra Ma is one key to the right. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਸ਼ੁੱਧ (ਕੁਦਰਤੀ) ਸੁਰ ਹਨ। ਕੋਮਲ ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ ਹਨ; ਤੀਵਰ ਮਾ ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ ਹੈ। | सफ़ेद कुंजियाँ शुद्ध (प्राकृतिक) सुर हैं। कोमल रे, ग, ध और नि एक कुंजी बाईं ओर हैं; तीव्र म एक कुंजी दाईं ओर है। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Play the pieces below and listen to how the colour changes when one note becomes komal or tivra. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਜਾਓ ਅਤੇ ਸੁਣੋ ਕਿ ਇੱਕ ਸੁਰ ਕੋਮਲ ਜਾਂ ਤੀਵਰ ਹੋਣ ਨਾਲ ਰੰਗ ਕਿਵੇਂ ਬਦਲ ਜਾਂਦਾ ਹੈ। | नीचे की रचनाएँ बजाएँ और सुनें कि एक सुर कोमल या तीव्र होने से रंग कैसे बदल जाता है। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Aroh is going up from Sa to high Sa; avroh is coming back down. Keep each key down until the next one is pressed, so the notes join smoothly. | ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਉੱਪਰ ਜਾਣਾ ਆਰੋਹ ਹੈ; ਵਾਪਸ ਹੇਠਾਂ ਆਉਣਾ ਅਵਰੋਹ ਹੈ। ਅਗਲੀ ਕੁੰਜੀ ਦਬਾਉਣ ਤੱਕ ਪਹਿਲੀ ਦੱਬੀ ਰੱਖੋ, ਤਾਂ ਜੋ ਸੁਰ ਇੱਕ-ਦੂਜੇ ਨਾਲ ਸੋਹਣੇ ਜੁੜ ਜਾਣ। | सा से ऊँचे सा तक ऊपर जाना आरोह है; वापस नीचे आना अवरोह है। अगली कुंजी दबाने तक पहली दबाए रखें, ताकि सुर एक-दूसरे से अच्छी तरह जुड़ जाएँ। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Play the pieces below slowly. Even is better than fast. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਹੌਲੀ ਵਜਾਓ। ਤੇਜ਼ ਨਾਲੋਂ ਇੱਕਸਾਰ ਚੰਗਾ ਹੈ। | नीचे की रचनाएँ धीरे बजाएँ। तेज़ से एक-सा अच्छा है। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Finger numbers, then 3-note and 5-note patterns (alankars). | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ, ਫਿਰ 3 ਅਤੇ 5 ਸੁਰਾਂ ਦੇ ਪੈਟਰਨ (ਅਲੰਕਾਰ)। | उँगलियों के नंबर, फिर 3 और 5 सुरों के पैटर्न (अलंकार)। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Thumb 1 on Sa, then fingers 2, 3, 4 and 5 on Re, Ga, Ma and Pa. A pattern, or alankar, repeats a little group of notes one step higher each time. | ਅੰਗੂਠਾ 1 ਸਾ ਉੱਤੇ, ਫਿਰ ਉਂਗਲਾਂ 2, 3, 4 ਅਤੇ 5 ਰੇ, ਗਾ, ਮਾ ਅਤੇ ਪਾ ਉੱਤੇ। ਅਲੰਕਾਰ ਵਿੱਚ ਸੁਰਾਂ ਦੀ ਛੋਟੀ ਟੋਲੀ ਹਰ ਵਾਰ ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਦੁਹਰਾਈ ਜਾਂਦੀ ਹੈ। | अँगूठा 1 सा पर, फिर उँगलियाँ 2, 3, 4 और 5 रे, ग, म और प पर। अलंकार में सुरों का छोटा समूह हर बार एक सुर ऊपर से दोहराया जाता है। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | The pieces below start simple. Many more alankars are here as extra practice whenever you want them. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਸੌਖੀਆਂ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀਆਂ ਹਨ। ਹੋਰ ਬਹੁਤ ਸਾਰੇ ਅਲੰਕਾਰ ਵਾਧੂ ਅਭਿਆਸ ਲਈ ਇੱਥੇ ਹਨ, ਜਦੋਂ ਮਰਜ਼ੀ ਵਜਾਓ। | नीचे की रचनाएँ आसान से शुरू होती हैं। और भी बहुत-से अलंकार अतिरिक्त अभ्यास के लिए यहाँ हैं, जब चाहें बजाएँ। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Play and sing over a note that keeps sounding. | ਇੱਕ ਲਗਾਤਾਰ ਵੱਜਦੇ ਸੁਰ ਦੇ ਨਾਲ ਵਜਾਓ ਅਤੇ ਗਾਓ। | एक लगातार बजते सुर के साथ बजाएँ और गाएँ। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | A drone is a note that keeps sounding, most often Sa, sometimes Sa and Pa together. Switch it on below and play over it. | ਡਰੋਨ ਉਹ ਸੁਰ ਹੈ ਜੋ ਲਗਾਤਾਰ ਵੱਜਦਾ ਰਹਿੰਦਾ ਹੈ, ਅਕਸਰ ਸਾ, ਕਦੇ ਸਾ ਅਤੇ ਪਾ ਇਕੱਠੇ। ਇਸ ਨੂੰ ਹੇਠਾਂ ਚਾਲੂ ਕਰੋ ਅਤੇ ਇਸ ਦੇ ਨਾਲ ਵਜਾਓ। | ड्रोन वह सुर है जो लगातार बजता रहता है, अक्सर सा, कभी सा और प एक साथ। इसे नीचे चालू करें और इसके साथ बजाएँ। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | The app listens only if you switch on Listen to me, and even then nothing is recorded. Your own ear, and a teacher, are the best guides. The last pieces hold two and three keys together. | ਐਪ ਸਿਰਫ਼ ਉਦੋਂ ਸੁਣਦੀ ਹੈ ਜਦੋਂ ਤੁਸੀਂ "ਮੈਨੂੰ ਸੁਣੋ" ਚਾਲੂ ਕਰੋ, ਅਤੇ ਉਦੋਂ ਵੀ ਕੁਝ ਰਿਕਾਰਡ ਨਹੀਂ ਹੁੰਦਾ। ਤੁਹਾਡਾ ਆਪਣਾ ਕੰਨ ਅਤੇ ਇੱਕ ਉਸਤਾਦ ਸਭ ਤੋਂ ਚੰਗੇ ਰਾਹ-ਦਿਖਾਵੇ ਹਨ। ਆਖ਼ਰੀ ਰਚਨਾਵਾਂ ਵਿੱਚ ਦੋ ਅਤੇ ਤਿੰਨ ਕੁੰਜੀਆਂ ਇਕੱਠੀਆਂ ਦੱਬੀਆਂ ਜਾਂਦੀਆਂ ਹਨ। | ऐप सिर्फ़ तब सुनता है जब आप "मुझे सुनें" चालू करें, और तब भी कुछ रिकॉर्ड नहीं होता। आपका अपना कान और एक उस्ताद सबसे अच्छे मार्गदर्शक हैं। आख़िरी रचनाओं में दो और तीन कुंजियाँ एक साथ दबाई जाती हैं। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Count 4 beats, hold long notes, and keep steady time. | 4 ਮਾਤਰਾਂ ਗਿਣੋ, ਲੰਮੇ ਸੁਰ ਟਿਕਾਓ, ਅਤੇ ਲੈਅ ਇੱਕੋ ਜਿਹੀ ਰੱਖੋ। | 4 मात्राएँ गिनें, लंबे सुर रोकें, और लय एक-सी रखें। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | A beat is one steady tick. Count in fours, hold long notes while you count, and play with the metronome when you are ready. | ਮਾਤਰਾ ਇੱਕ ਟਿਕਵੀਂ ਟਿਕ ਹੈ। ਚਾਰ-ਚਾਰ ਕਰਕੇ ਗਿਣੋ, ਗਿਣਦੇ ਹੋਏ ਲੰਮੇ ਸੁਰ ਟਿਕਾਓ, ਅਤੇ ਜਦੋਂ ਤਿਆਰ ਹੋਵੋ ਤਾਂ ਮੈਟਰੋਨੋਮ ਨਾਲ ਵਜਾਓ। | मात्रा एक सधी हुई टिक है। चार-चार करके गिनें, गिनते हुए लंबे सुर रोकें, और जब तैयार हों तो मेट्रोनोम के साथ बजाएँ। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | The pieces below practise long notes, holds and rests, then whole cycles of a taal with the clap guide. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਿੱਚ ਲੰਮੇ ਸੁਰ, ਸੁਰ ਟਿਕਾਉਣ ਅਤੇ ਠਹਿਰਾਅ ਦਾ ਅਭਿਆਸ ਹੈ, ਫਿਰ ਤਾਲੀ ਦੀ ਸੇਧ ਨਾਲ ਤਾਲ ਦੇ ਪੂਰੇ ਚੱਕਰ। | नीचे की रचनाओं में लंबे सुर, सुर रोकने और विराम का अभ्यास है, फिर ताली के निर्देश के साथ ताल के पूरे चक्र। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Play whole tunes written in sargam. | ਸਰਗਮ ਵਿੱਚ ਲਿਖੀਆਂ ਪੂਰੀਆਂ ਧੁਨਾਂ ਵਜਾਓ। | सरगम में लिखी पूरी धुनें बजाएँ। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | Read a line of sargam, press Listen and follow the light, then play it yourself. The light waits for you. | ਸਰਗਮ ਦੀ ਲਾਈਨ ਪੜ੍ਹੋ, "ਸੁਣੋ" ਦਬਾਓ ਅਤੇ ਚਮਕ ਵੇਖਦੇ ਜਾਓ, ਫਿਰ ਆਪ ਵਜਾਓ। ਚਮਕ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | सरगम की पंक्ति पढ़ें, "सुनें" दबाएँ और चमक देखते जाएँ, फिर खुद बजाएँ। चमक आपका इंतज़ार करती है। |
| src/data/seed/harmonium_lessons.json (Harmonium: lessons) (NEW DRAFT) | All the tunes here were written for this app. You can also play freely and record yourself on this phone. | ਇੱਥੋਂ ਦੀਆਂ ਸਾਰੀਆਂ ਧੁਨਾਂ ਇਸ ਐਪ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ। ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਵੀ ਵਜਾ ਸਕਦੇ ਹੋ ਅਤੇ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਆਪਣਾ ਵਜਾਇਆ ਰਿਕਾਰਡ ਕਰ ਸਕਦੇ ਹੋ। | यहाँ की सारी धुनें इस ऐप के लिए लिखी गई हैं। आप अपनी मर्ज़ी से भी बजा सकते हैं और इस फ़ोन पर अपना बजाया रिकॉर्ड कर सकते हैं। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Find middle Sa | ਵਿਚਕਾਰਲਾ ਸਾ ਲੱਭੋ | बीच का सा ढूँढें |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Press middle Sa, let go, press it again. | ਵਿਚਕਾਰਲਾ ਸਾ ਦਬਾਓ, ਛੱਡੋ, ਫਿਰ ਦਬਾਓ। | बीच का सा दबाएँ, छोड़ें, फिर दबाएँ। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Sa in three octaves | ਤਿੰਨ ਸਪਤਕਾਂ ਵਿੱਚ ਸਾ | तीन सप्तकों में सा |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Low Sa, middle Sa, high Sa, and home. | ਨੀਵਾਂ ਸਾ, ਵਿਚਕਾਰਲਾ ਸਾ, ਉੱਚਾ ਸਾ, ਅਤੇ ਵਾਪਸ ਘਰ। | नीचा सा, बीच का सा, ऊँचा सा, और वापस घर। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Sa and Pa | ਸਾ ਅਤੇ ਪਾ | सा और प |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Pa is the fifth note, a calm partner for Sa. | ਪਾ ਪੰਜਵਾਂ ਸੁਰ ਹੈ, ਸਾ ਦਾ ਸ਼ਾਂਤ ਸਾਥੀ। | प पाँचवाँ सुर है, सा का शांत साथी। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Up from Sa | ਸਾ ਤੋਂ ਉੱਪਰ | सा से ऊपर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Aroh: the seven notes and high Sa. | ਆਰੋਹ: ਸੱਤ ਸੁਰ ਅਤੇ ਉੱਚਾ ਸਾ। | आरोह: सात सुर और ऊँचा सा। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Down to Sa | ਹੇਠਾਂ ਸਾ ਤੱਕ | नीचे सा तक |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Avroh: from high Sa back home. | ਅਵਰੋਹ: ਉੱਚੇ ਸਾ ਤੋਂ ਵਾਪਸ ਘਰ। | अवरोह: ऊँचे सा से वापस घर। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Up and down | ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ | ऊपर और नीचे |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | The whole journey in one go. | ਪੂਰਾ ਸਫ਼ਰ ਇੱਕੋ ਵਾਰ ਵਿੱਚ। | पूरा सफ़र एक ही बार में। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | The low octave | ਨੀਵਾਂ ਸਪਤਕ | नीचा सप्तक |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | The same notes, one octave lower. | ਉਹੀ ਸੁਰ, ਇੱਕ ਸਪਤਕ ਨੀਵੇਂ। | वही सुर, एक सप्तक नीचे। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | The high octave | ਉੱਚਾ ਸਪਤਕ | ऊँचा सप्तक |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | The same notes, one octave higher. | ਉਹੀ ਸੁਰ, ਇੱਕ ਸਪਤਕ ਉੱਚੇ। | वही सुर, एक सप्तक ऊँचे। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Three-finger walk | ਤਿੰਨ ਉਂਗਲਾਂ ਦੀ ਸੈਰ | तीन उँगलियों की सैर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Thumb, index, middle. Keep them curved and relaxed. | ਅੰਗੂਠਾ, ਪਹਿਲੀ ਉਂਗਲ, ਵਿਚਕਾਰਲੀ ਉਂਗਲ। ਇਨ੍ਹਾਂ ਨੂੰ ਮੁੜੀਆਂ ਅਤੇ ਢਿੱਲੀਆਂ ਰੱਖੋ। | अँगूठा, तर्जनी, बीच की उँगली। इन्हें मुड़ा हुआ और ढीला रखें। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Five-finger walk | ਪੰਜ ਉਂਗਲਾਂ ਦੀ ਸੈਰ | पाँच उँगलियों की सैर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | One finger for each of the first five notes. | ਪਹਿਲੇ ਪੰਜ ਸੁਰਾਂ ਵਿੱਚੋਂ ਹਰ ਇੱਕ ਲਈ ਇੱਕ ਉਂਗਲ। | पहले पाँच सुरों में से हर एक के लिए एक उँगली। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 1: steps of three | ਅਲੰਕਾਰ 1: ਤਿੰਨ-ਤਿੰਨ ਦੇ ਕਦਮ | अलंकार 1: तीन-तीन के कदम |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 2: pairs | ਅਲੰਕਾਰ 2: ਜੋੜੇ | अलंकार 2: जोड़े |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 3: steps of four | ਅਲੰਕਾਰ 3: ਚਾਰ-ਚਾਰ ਦੇ ਕਦਮ | अलंकार 3: चार-चार के कदम |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 4: skip a note | ਅਲੰਕਾਰ 4: ਇੱਕ ਸੁਰ ਛੱਡ ਕੇ | अलंकार 4: एक सुर छोड़कर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 5: turns | ਅਲੰਕਾਰ 5: ਮੋੜ | अलंकार 5: मोड़ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 6: each note twice | ਅਲੰਕਾਰ 6: ਹਰ ਸੁਰ ਦੋ ਵਾਰ | अलंकार 6: हर सुर दो बार |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 7: three up, back to the start | ਅਲੰਕਾਰ 7: ਤਿੰਨ ਉੱਪਰ, ਵਾਪਸ ਸ਼ੁਰੂ ਤੇ | अलंकार 7: तीन ऊपर, वापस शुरू पर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 8: rocking | ਅਲੰਕਾਰ 8: ਝੂਲਾ | अलंकार 8: झूला |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 9: hill shapes | ਅਲੰਕਾਰ 9: ਪਹਾੜੀਆਂ | अलंकार 9: पहाड़ियाँ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 10: skip down | ਅਲੰਕਾਰ 10: ਛੱਡ ਕੇ ਹੇਠਾਂ | अलंकार 10: छोड़कर नीचे |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 11: back to Sa | ਅਲੰਕਾਰ 11: ਵਾਪਸ ਸਾ ਤੇ | अलंकार 11: वापस सा पर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 12: back to high Sa | ਅਲੰਕਾਰ 12: ਵਾਪਸ ਉੱਚੇ ਸਾ ਤੇ | अलंकार 12: वापस ऊँचे सा पर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 13: little steps down | ਅਲੰਕਾਰ 13: ਛੋਟੇ ਕਦਮ ਹੇਠਾਂ | अलंकार 13: छोटे कदम नीचे |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 14: ladder of five | ਅਲੰਕਾਰ 14: ਪੰਜ ਦੀ ਪੌੜੀ | अलंकार 14: पाँच की सीढ़ी |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Alankar 15: wide steps | ਅਲੰਕਾਰ 15: ਲੰਮੇ ਕਦਮ | अलंकार 15: लंबे कदम |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Play slowly and evenly, then a little faster. | ਪਹਿਲਾਂ ਹੌਲੀ ਅਤੇ ਇੱਕਸਾਰ ਵਜਾਓ, ਫਿਰ ਥੋੜ੍ਹਾ ਤੇਜ਼। | पहले धीरे और एक-सा बजाएँ, फिर थोड़ा तेज़। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Long notes | ਲੰਮੇ ਸੁਰ | लंबे सुर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | A number after : is the length in beats. | : ਤੋਂ ਬਾਅਦ ਦਾ ਅੰਕ ਦੱਸਦਾ ਹੈ ਕਿ ਸੁਰ ਕਿੰਨੀਆਂ ਮਾਤਰਾਂ ਦਾ ਹੈ। | : के बाद का अंक बताता है कि सुर कितनी मात्राओं का है। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Holding on | ਸੁਰ ਟਿਕਾਉਣਾ | सुर रोकना |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Each dash keeps the note one more beat. | ਹਰ ਡੈਸ਼ ਸੁਰ ਨੂੰ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਉਂਦਾ ਹੈ। | हर डैश सुर को एक मात्रा और रोकता है। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Rests | ਠਹਿਰਾਅ | विराम |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | An underscore is a beat of silence: lift your finger. | ਹੇਠਲੀ ਲਕੀਰ (_) ਇੱਕ ਮਾਤਰਾ ਦੀ ਚੁੱਪ ਹੈ: ਉਂਗਲ ਚੁੱਕ ਲਓ। | नीचे की रेखा (_) एक मात्रा की चुप्पी है: उँगली उठा लें। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Quick notes | ਤੇਜ਼ ਸੁਰ | तेज़ सुर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Two half-beat notes fit in one beat. | ਅੱਧੀ-ਅੱਧੀ ਮਾਤਰਾ ਦੇ ਦੋ ਸੁਰ ਇੱਕ ਮਾਤਰਾ ਵਿੱਚ ਆ ਜਾਂਦੇ ਹਨ। | आधी-आधी मात्रा के दो सुर एक मात्रा में आ जाते हैं। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Reading practice | ਪੜ੍ਹਨ ਦਾ ਅਭਿਆਸ | पढ़ने का अभ्यास |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Low notes, holds and long notes together. | ਨੀਵੇਂ ਸੁਰ, ਟਿਕਾਏ ਸੁਰ ਅਤੇ ਲੰਮੇ ਸੁਰ, ਸਭ ਇਕੱਠੇ। | निचले सुर, रोके हुए सुर और लंबे सुर, सब एक साथ। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Komal Re | ਕੋਮਲ ਰੇ | कोमल रे |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Hear the difference between soft Re and natural Re. | ਕੋਮਲ ਰੇ ਅਤੇ ਸ਼ੁੱਧ ਰੇ ਦਾ ਫ਼ਰਕ ਸੁਣੋ। | कोमल रे और शुद्ध रे का फ़र्क सुनें। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Komal Ga | ਕੋਮਲ ਗਾ | कोमल ग |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Soft Ga, then natural Ga. | ਪਹਿਲਾਂ ਕੋਮਲ ਗਾ, ਫਿਰ ਸ਼ੁੱਧ ਗਾ। | पहले कोमल ग, फिर शुद्ध ग। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Sharp Ma sits between Ma and Pa. | ਤੀਵਰ ਮਾ, ਮਾ ਅਤੇ ਪਾ ਦੇ ਵਿਚਕਾਰ ਹੈ। | तीव्र म, म और प के बीच है। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | A scale with komal Ga and Ni | ਕੋਮਲ ਗਾ ਅਤੇ ਨੀ ਵਾਲੀ ਸੁਰ-ਪੌੜੀ | कोमल ग और नि वाली सुर-सीढ़ी |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | A warm, gentle colour. | ਇੱਕ ਨਿੱਘਾ, ਨਰਮ ਰੰਗ। | एक नरम, अपनेपन भरा रंग। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | A scale with komal Re and Dha | ਕੋਮਲ ਰੇ ਅਤੇ ਧਾ ਵਾਲੀ ਸੁਰ-ਪੌੜੀ | कोमल रे और ध वाली सुर-सीढ़ी |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | A serious, early-morning colour. | ਇੱਕ ਗੰਭੀਰ, ਸਵੇਰੇ-ਸਵੇਰੇ ਦਾ ਰੰਗ। | एक गंभीर, सुबह-सवेरे का रंग। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | A scale with tivra Ma | ਤੀਵਰ ਮਾ ਵਾਲੀ ਸੁਰ-ਪੌੜੀ | तीव्र म वाली सुर-सीढ़ी |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | A bright, evening colour. | ਇੱਕ ਖਿੜਿਆ, ਸ਼ਾਮ ਦਾ ਰੰਗ। | एक खिला हुआ, शाम का रंग। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | All four komal | ਚਾਰੇ ਕੋਮਲ | चारों कोमल |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Every note that can be soft, is soft. | ਜਿਹੜਾ ਵੀ ਸੁਰ ਕੋਮਲ ਹੋ ਸਕਦਾ ਹੈ, ਉਹ ਇੱਥੇ ਕੋਮਲ ਹੈ। | जो भी सुर कोमल हो सकता है, वह यहाँ कोमल है। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Keherva: eight beats | ਕਹਿਰਵਾ: ਅੱਠ ਮਾਤਰਾਂ | कहरवा: आठ मात्राएँ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Clap on beat 1, wave on beat 5. | ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 5 ਉੱਤੇ ਖਾਲੀ। | मात्रा 1 पर ताली, मात्रा 5 पर खाली। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Dadra: six beats | ਦਾਦਰਾ: ਛੇ ਮਾਤਰਾਂ | दादरा: छह मात्राएँ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Clap on beat 1, wave on beat 4. | ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 4 ਉੱਤੇ ਖਾਲੀ। | मात्रा 1 पर ताली, मात्रा 4 पर खाली। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Rupak: seven beats | ਰੂਪਕ: ਸੱਤ ਮਾਤਰਾਂ | रूपक: सात मात्राएँ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Rupak starts with a wave, then two claps. | ਰੂਪਕ ਖਾਲੀ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ, ਫਿਰ ਦੋ ਤਾਲੀਆਂ। | रूपक खाली से शुरू होता है, फिर दो तालियाँ। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Teentaal: sixteen beats | ਤੀਨ ਤਾਲ: ਸੋਲ਼ਾਂ ਮਾਤਰਾਂ | तीनताल: सोलह मात्राएँ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Claps on 1, 5 and 13; a wave on 9. | 1, 5 ਅਤੇ 13 ਉੱਤੇ ਤਾਲੀ; 9 ਉੱਤੇ ਖਾਲੀ। | 1, 5 और 13 पर ताली; 9 पर खाली। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Sing Sa with the drone | ਡਰੋਨ ਦੇ ਨਾਲ ਸਾ ਗਾਓ | ड्रोन के साथ सा गाएँ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Switch on the Sa drone. Play Sa, then sing it with the drone. | ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਕਰੋ। ਸਾ ਵਜਾਓ, ਫਿਰ ਡਰੋਨ ਦੇ ਨਾਲ ਗਾਓ। | सा का ड्रोन चालू करें। सा बजाएँ, फिर ड्रोन के साथ गाएँ। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Sa, Pa, high Sa | ਸਾ, ਪਾ, ਉੱਚਾ ਸਾ | सा, प, ऊँचा सा |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Play each note, then sing it. | ਹਰ ਸੁਰ ਵਜਾਓ, ਫਿਰ ਗਾਓ। | हर सुर बजाएँ, फिर गाएँ। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Three notes to sing | ਗਾਉਣ ਲਈ ਤਿੰਨ ਸੁਰ | गाने के लिए तीन सुर |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Small steps are the easiest to sing in tune. | ਨੇੜੇ-ਨੇੜੇ ਦੇ ਸੁਰ ਠੀਕ ਗਾਉਣੇ ਸਭ ਤੋਂ ਸੌਖੇ ਹਨ। | पास-पास के सुर ठीक से गाना सबसे आसान है। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Sa and Pa together | ਸਾ ਅਤੇ ਪਾ ਇਕੱਠੇ | सा और प एक साथ |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Two fingers at once: the open sound of a drone. | ਇੱਕੋ ਵੇਲੇ ਦੋ ਉਂਗਲਾਂ: ਡਰੋਨ ਵਰਗੀ ਖੁੱਲ੍ਹੀ ਆਵਾਜ਼। | एक साथ दो उँगलियाँ: ड्रोन जैसी खुली आवाज़। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Octaves | ਸਪਤਕ | सप्तक |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | The same note in two octaves. | ਇੱਕੋ ਸੁਰ, ਦੋ ਸਪਤਕਾਂ ਵਿੱਚ। | एक ही सुर, दो सप्तकों में। |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Three-note chords | ਤਿੰਨ ਸੁਰਾਂ ਦੇ ਕੌਰਡ | तीन सुरों के कॉर्ड |
| src/data/seed/harmonium_exercises.json (Harmonium: exercises) (NEW DRAFT) | Three fingers together. Take your time to place them. | ਤਿੰਨ ਉਂਗਲਾਂ ਇਕੱਠੀਆਂ। ਇਨ੍ਹਾਂ ਨੂੰ ਆਰਾਮ ਨਾਲ ਟਿਕਾਓ। | तीन उँगलियाँ एक साथ। इन्हें आराम से रखें। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Little Bell | ਨਿੱਕੀ ਘੰਟੀ | नन्ही घंटी |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Three notes only: Sa, Re and Ga. | ਸਿਰਫ਼ ਤਿੰਨ ਸੁਰ: ਸਾ, ਰੇ ਅਤੇ ਗਾ। | सिर्फ़ तीन सुर: सा, रे और ग। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Morning Light | ਸਵੇਰ ਦੀ ਲੋਅ | सुबह की रोशनी |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | A calm tune that climbs to Dha and settles home. | ਇੱਕ ਸ਼ਾਂਤ ਧੁਨ ਜੋ ਧਾ ਤੱਕ ਚੜ੍ਹਦੀ ਹੈ ਅਤੇ ਘਰ ਆ ਕੇ ਟਿਕ ਜਾਂਦੀ ਹੈ। | एक शांत धुन जो ध तक चढ़ती है और घर आकर ठहर जाती है। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Langar Steps | ਲੰਗਰ ਦੇ ਕਦਮ | लंगर के कदम |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | A gentle swing in six beats. | ਛੇ ਮਾਤਰਾਂ ਵਿੱਚ ਹੌਲੀ ਝੂਲੇ ਵਰਗੀ ਚਾਲ। | छह मात्राओं में हल्के झूले जैसी चाल। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Village Path | ਪਿੰਡ ਦਾ ਰਾਹ | गाँव की राह |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Starts on Pa and walks up to high Sa. | ਪਾ ਤੋਂ ਸ਼ੁਰੂ ਹੋ ਕੇ ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਂਦੀ ਹੈ। | प से शुरू होकर ऊँचे सा तक जाती है। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Kite in the Sky | ਅਸਮਾਨ ਵਿੱਚ ਪਤੰਗ | आसमान में पतंग |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Seven beats to a cycle, rising like a kite. | ਸੱਤ ਮਾਤਰਾਂ ਦਾ ਚੱਕਰ, ਪਤੰਗ ਵਾਂਗ ਚੜ੍ਹਦੀ ਧੁਨ। | सात मात्राओं का चक्र, पतंग की तरह चढ़ती धुन। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Sangat Together | ਸੰਗਤ ਇਕੱਠੀ | संगत एक साथ |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Sixteen beats, with notes in pairs. | ਸੋਲ਼ਾਂ ਮਾਤਰਾਂ, ਸੁਰ ਜੋੜਿਆਂ ਵਿੱਚ। | सोलह मात्राएँ, सुर जोड़ों में। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | River Song | ਦਰਿਆ ਦਾ ਗੀਤ | नदी का गीत |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Soft Ga and Ni: easy to sing with the drone. | ਕੋਮਲ ਗਾ ਅਤੇ ਨੀ: ਡਰੋਨ ਦੇ ਨਾਲ ਗਾਉਣਾ ਸੌਖਾ। | कोमल ग और नि: ड्रोन के साथ गाना आसान। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Gentle Rain | ਕਿਣਮਿਣ | रिमझिम |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Small steps, good for singing. | ਨੇੜੇ-ਨੇੜੇ ਦੇ ਸੁਰ, ਗਾਉਣ ਲਈ ਚੰਗੇ। | पास-पास के सुर, गाने के लिए अच्छे। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Quiet Night | ਸ਼ਾਂਤ ਰਾਤ | शांत रात |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | A tune with tivra Ma. | ਤੀਵਰ ਮਾ ਵਾਲੀ ਧੁਨ। | तीव्र म वाली धुन। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Dawn Colours | ਪ੍ਰਭਾਤ ਦੇ ਰੰਗ | भोर के रंग |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Komal Re and Dha give an early-morning feel. | ਕੋਮਲ ਰੇ ਅਤੇ ਧਾ ਨਾਲ ਸਵੇਰੇ-ਸਵੇਰੇ ਵਾਲਾ ਅਹਿਸਾਸ ਆਉਂਦਾ ਹੈ। | कोमल रे और ध से सुबह-सवेरे वाला एहसास आता है। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Grandmother's Lullaby | ਦਾਦੀ ਦੀ ਲੋਰੀ | दादी की लोरी |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Slow and soft, in six beats. | ਹੌਲੀ ਅਤੇ ਨਰਮ, ਛੇ ਮਾਤਰਾਂ ਵਿੱਚ। | धीमी और कोमल, छह मात्राओं में। |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Harmony Walk | ਸੁਰ-ਮੇਲ ਦੀ ਸੈਰ | सुर-मेल की सैर |
| src/data/seed/harmonium_melodies.json (Harmonium: melodies) (NEW DRAFT) | Chords of three keys, two beats each. | ਤਿੰਨ ਕੁੰਜੀਆਂ ਦੇ ਕੌਰਡ, ਹਰ ਇੱਕ ਦੋ ਮਾਤਰਾਂ ਦਾ। | तीन कुंजियों के कॉर्ड, हर एक दो मात्राओं का। |
| app/settings.tsx, app/credits.tsx, app/account.tsx, app/privacy.tsx (Privacy policy) (NEW DRAFT) | Privacy policy | ਪਰਦੇਦਾਰੀ ਨੀਤੀ | गोपनीयता नीति |
| app/settings.tsx, app/credits.tsx, app/account.tsx, app/privacy.tsx (Privacy policy) (NEW DRAFT) | What stays on your device, and what is sent | ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ, ਅਤੇ ਕੀ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ | आपके डिवाइस में क्या रहता है, और क्या भेजा जाता है |
| src/TimePicker.tsx (the hour and minute dials of every reminder and alarm; the names are for screen readers) (NEW DRAFT) | {time} am | {time} ਪੂ.ਦੁ. | {time} पूर्वाह्न |
| src/TimePicker.tsx (the hour and minute dials of every reminder and alarm; the names are for screen readers) (NEW DRAFT) | {time} pm | {time} ਬਾ.ਦੁ. | {time} अपराह्न |
| src/TimePicker.tsx (the hour and minute dials of every reminder and alarm; the names are for screen readers) (NEW DRAFT) | {label} hour | {label}: ਘੰਟਾ | {label}: घंटा |
| src/TimePicker.tsx (the hour and minute dials of every reminder and alarm; the names are for screen readers) (NEW DRAFT) | {label} minute | {label}: ਮਿੰਟ | {label}: मिनट |
| src/TimePicker.tsx (the hour and minute dials of every reminder and alarm; the names are for screen readers) (NEW DRAFT) | {name}, later | {name}, ਅੱਗੇ | {name}, आगे |
| src/TimePicker.tsx (the hour and minute dials of every reminder and alarm; the names are for screen readers) (NEW DRAFT) | {name}, earlier | {name}, ਪਿੱਛੇ | {name}, पीछे |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Next up, {when} | ਅੱਗੇ, {when} | आगे, {when} |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | date to be confirmed | ਤਾਰੀਖ਼ ਪੱਕੀ ਹੋਣੀ ਬਾਕੀ | तारीख़ पक्की होनी बाकी |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Yesterday | ਬੀਤਿਆ ਕੱਲ੍ਹ | बीता कल |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | in {n} days | {n} ਦਿਨਾਂ ਵਿੱਚ | {n} दिनों में |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | {n} days ago | {n} ਦਿਨ ਪਹਿਲਾਂ | {n} दिन पहले |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Date to be confirmed | ਤਾਰੀਖ਼ ਦੀ ਪੁਸ਼ਟੀ ਬਾਕੀ | तारीख़ की पुष्टि बाकी |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Dates for this year are not added yet. | ਇਸ ਸਾਲ ਦੀਆਂ ਤਾਰੀਖ਼ਾਂ ਅਜੇ ਨਹੀਂ ਪਾਈਆਂ ਗਈਆਂ। | इस साल की तारीख़ें अभी नहीं जोड़ी गई हैं। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Date to be verified | ਤਾਰੀਖ਼ ਦੀ ਪੁਸ਼ਟੀ ਬਾਕੀ | तारीख़ की पुष्टि बाकी |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Starter date, not yet verified. Please check it with your Gurdwara. | ਮੁੱਢਲੀ ਤਾਰੀਖ਼, ਅਜੇ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋਈ। ਆਪਣੇ ਗੁਰਦੁਆਰੇ ਤੋਂ ਪਤਾ ਕਰੋ। | शुरुआती तारीख़, अभी पुष्टि नहीं हुई। अपने गुरुद्वारे से पूछ लें। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Now playing | ਹੁਣ ਚੱਲ ਰਿਹਾ | अभी चल रहा |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Continue listening | ਸੁਣਨਾ ਜਾਰੀ ਰੱਖੋ | सुनना जारी रखें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | From {time} | {time} ਤੋਂ | {time} से |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | From {time} of {length} | {length} ਵਿੱਚੋਂ {time} ਤੋਂ | {length} में से {time} से |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | {n} min read | ਪੜ੍ਹਨ ਲਈ {n} ਮਿੰਟ | पढ़ने में {n} मिनट |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Learn Gurmukhi | ਗੁਰਮੁਖੀ ਸਿੱਖੋ | गुरमुखी सीखें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Learn Punjabi | ਪੰਜਾਬੀ ਸਿੱਖੋ | पंजाबी सीखें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Nanakshahi {date} (Bikrami: {bikrami}) | ਨਾਨਕਸ਼ਾਹੀ {date} (ਬਿਕ੍ਰਮੀ: {bikrami}) | नानकशाही {date} (बिक्रमी: {bikrami}) |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Loading | ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ | खुल रहा है |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Open to read it | ਪੜ੍ਹਨ ਲਈ ਖੋਲ੍ਹੋ | पढ़ने के लिए खोलें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | This page could not be loaded. Check your internet and try again. | ਇਹ ਪੰਨਾ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | यह पेज नहीं खुल सका। इंटरनेट देखें और फिर कोशिश करें। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | This part could not be loaded. Check your internet and try again. | ਇਹ ਹਿੱਸਾ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | यह हिस्सा नहीं खुल सका। इंटरनेट देखें और फिर कोशिश करें। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Read today's Hukamnama | ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹੋ | आज का हुकमनामा पढ़ें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Morning | ਸਵੇਰ | सुबह |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Evening | ਸ਼ਾਮ | शाम |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Night | ਰਾਤ | रात |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Morning Banis | ਸਵੇਰ ਦੀਆਂ ਬਾਣੀਆਂ | सुबह की बाणियाँ |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Read today: {count} of {total} | ਅੱਜ ਪੜ੍ਹੀਆਂ: {total} ਵਿੱਚੋਂ {count} | आज पढ़ीं: {total} में से {count} |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Continue | ਜਾਰੀ ਰੱਖੋ | जारी रखें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Read | ਪੜ੍ਹੋ | पढ़ें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | My Nitnem recordings | ਮੇਰੀਆਂ ਨਿਤਨੇਮ ਰਿਕਾਰਡਿੰਗਾਂ | मेरी नितनेम रिकॉर्डिंग |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Start meditating | ਸਿਮਰਨ ਸ਼ੁਰੂ ਕਰੋ | सिमरन शुरू करें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Continue meditating | ਸਿਮਰਨ ਜਾਰੀ ਰੱਖੋ | सिमरन जारी रखें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Pause | ਰੋਕੋ | रोकें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Punjabi translation | ਪੰਜਾਬੀ ਅਰਥ | पंजाबी अर्थ |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Hindi translation | ਹਿੰਦੀ ਅਰਥ | हिंदी अर्थ |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Remind me at {time} | ਮੈਨੂੰ {time} ਵਜੇ ਯਾਦ ਕਰਾਓ | मुझे {time} बजे याद दिलाएँ |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Daily Nitnem reminder | ਰੋਜ਼ਾਨਾ ਨਿਤਨੇਮ ਦੀ ਯਾਦ | रोज़ाना नितनेम की याद |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Nitnem reminder | ਨਿਤਨੇਮ ਦੀ ਯਾਦ | नितनेम की याद |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Use the in-app keyboard on every text box | ਹਰ ਲਿਖਣ ਵਾਲੇ ਡੱਬੇ ਵਿੱਚ ਐਪ ਦਾ ਕੀਬੋਰਡ ਵਰਤੋ | हर टेक्स्ट बॉक्स में ऐप का कीबोर्ड इस्तेमाल करें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | English, Hindi and Punjabi keys, with Phonetic typing (English letters become Gurmukhi or Devanagari). When this is off your phone's own keyboard is used, and the globe in any text box opens the in-app keyboard. | ਅੰਗਰੇਜ਼ੀ, ਹਿੰਦੀ ਅਤੇ ਪੰਜਾਬੀ ਕੁੰਜੀਆਂ, ਫ਼ੋਨੈਟਿਕ ਟਾਈਪਿੰਗ ਸਮੇਤ (ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ ਗੁਰਮੁਖੀ ਜਾਂ ਦੇਵਨਾਗਰੀ ਬਣ ਜਾਂਦੇ ਹਨ)। ਬੰਦ ਹੋਣ ਤੇ ਫ਼ੋਨ ਦਾ ਆਪਣਾ ਕੀਬੋਰਡ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ, ਅਤੇ ਕਿਸੇ ਵੀ ਡੱਬੇ ਵਿੱਚ ਗਲੋਬ ਦਬਾ ਕੇ ਐਪ ਦਾ ਕੀਬੋਰਡ ਖੁੱਲ੍ਹਦਾ ਹੈ। | अंग्रेज़ी, हिंदी और पंजाबी कुंजियाँ, फ़ोनेटिक टाइपिंग के साथ (अंग्रेज़ी अक्षर गुरमुखी या देवनागरी बन जाते हैं)। बंद होने पर फ़ोन का अपना कीबोर्ड चलता है, और किसी भी बॉक्स में ग्लोब दबाने पर ऐप का कीबोर्ड खुलता है। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Off. Nothing is shown until you switch it on here. | ਬੰਦ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇੱਥੇ ਚਾਲੂ ਨਹੀਂ ਕਰਦੇ, ਕੁਝ ਨਹੀਂ ਦਿਸੇਗਾ। | बंद। जब तक आप यहाँ चालू न करें, कुछ नहीं दिखेगा। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Paused, so nothing is shown. | ਰੋਕਿਆ ਹੋਇਆ ਹੈ, ਇਸ ਲਈ ਕੁਝ ਨਹੀਂ ਦਿਸਦਾ। | रोका हुआ है, इसलिए कुछ नहीं दिखता। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | On, but the list has no lines, so nothing is shown. | ਚਾਲੂ ਹੈ, ਪਰ ਸੂਚੀ ਖ਼ਾਲੀ ਹੈ, ਇਸ ਲਈ ਕੁਝ ਨਹੀਂ ਦਿਸਦਾ। | चालू है, पर सूची खाली है, इसलिए कुछ नहीं दिखता। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | On, but switched off for this screen. | ਚਾਲੂ ਹੈ, ਪਰ ਇਸ ਸਕਰੀਨ ਲਈ ਬੰਦ ਕੀਤਾ ਹੋਇਆ ਹੈ। | चालू है, पर इस स्क्रीन के लिए बंद किया हुआ है। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | On. Faint words show behind screens, not over Gurbani. | ਚਾਲੂ। ਸਕਰੀਨਾਂ ਦੇ ਪਿੱਛੇ ਹਲਕੇ ਸ਼ਬਦ ਦਿਸਦੇ ਹਨ, ਗੁਰਬਾਣੀ ਉੱਤੇ ਨਹੀਂ। | चालू। स्क्रीन के पीछे हल्के शब्द दिखते हैं, गुरबाणी के ऊपर नहीं। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | A calm voice reads your lines quietly. Start, voice, volume and Run all day. | ਇੱਕ ਸ਼ਾਂਤ ਆਵਾਜ਼ ਤੁਹਾਡੀਆਂ ਸਤਰਾਂ ਹੌਲੀ ਪੜ੍ਹਦੀ ਹੈ। ਸ਼ੁਰੂ, ਆਵਾਜ਼, ਅਤੇ ਸਾਰਾ ਦਿਨ ਚਲਾਓ। | एक शांत आवाज़ आपकी पंक्तियाँ धीरे पढ़ती है। शुरू, आवाज़, और पूरा दिन चलाएँ। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Custom goal: {n} (change it on the Simran tab) | ਆਪਣਾ ਟੀਚਾ: {n} (ਸਿਮਰਨ ਟੈਬ ਤੇ ਬਦਲੋ) | अपना लक्ष्य: {n} (सिमरन टैब पर बदलें) |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Gurbani text from BaniDB. Gurdwara data © OpenStreetMap contributors. | ਗੁਰਬਾਣੀ ਪਾਠ BaniDB ਤੋਂ। ਗੁਰਦੁਆਰਿਆਂ ਦੀ ਜਾਣਕਾਰੀ © OpenStreetMap ਯੋਗਦਾਨੀ। | गुरबाणी पाठ BaniDB से। गुरुद्वारों की जानकारी © OpenStreetMap योगदानकर्ता। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Timings | ਸਮਾਂ | समय |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Langar served | ਲੰਗਰ ਵਰਤਾਇਆ ਜਾਂਦਾ ਹੈ | लंगर बरताया जाता है |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Timings from OpenStreetMap. Please check with the Gurdwara. | ਸਮਾਂ OpenStreetMap ਤੋਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਗੁਰਦੁਆਰਾ ਸਾਹਿਬ ਤੋਂ ਪੁੱਛ ਲਓ। | समय OpenStreetMap से है। कृपया गुरुद्वारा साहिब से पूछ लें। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Phone | ਫ਼ੋਨ | फ़ोन |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Website | ਵੈੱਬਸਾਈਟ | वेबसाइट |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Details come from OpenStreetMap. | ਜਾਣਕਾਰੀ OpenStreetMap ਤੋਂ ਹੈ। | जानकारी OpenStreetMap से है। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Address | ਪਤਾ | पता |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Map | ਨਕਸ਼ਾ | नक्शा |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Directions | ਰਸਤਾ | रास्ता |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Share | ਸਾਂਝਾ ਕਰੋ | शेयर करें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Contact | ਸੰਪਰਕ | संपर्क |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Hide contact | ਸੰਪਰਕ ਲੁਕਾਓ | संपर्क छिपाएँ |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Use today's Hukamnama letter | ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਦਾ ਅੱਖਰ ਲਓ | आज के हुकमनामे का अक्षर लें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Looking up today's Hukamnama… | ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਲੱਭ ਰਹੇ ਹਾਂ… | आज का हुकमनामा ढूँढ रहे हैं… |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | No letter found in today's Hukamnama. | ਅੱਜ ਦੇ ਹੁਕਮਨਾਮੇ ਵਿੱਚ ਕੋਈ ਅੱਖਰ ਨਹੀਂ ਮਿਲਿਆ। | आज के हुकमनामे में कोई अक्षर नहीं मिला। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Today's Hukamnama begins with the letter {letter}: | ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਅੱਖਰ {letter} ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ: | आज का हुकमनामा अक्षर {letter} से शुरू होता है: |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | The Hukamnama of {date} begins with the letter {letter}: | {date} ਦਾ ਹੁਕਮਨਾਮਾ ਅੱਖਰ {letter} ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ: | {date} का हुकमनामा अक्षर {letter} से शुरू होता है: |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Ang {n} | ਅੰਗ {n} | अंग {n} |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Today's Hukamnama could not be loaded. Check the internet and try again. | ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आज का हुकमनामा नहीं खुल सका। इंटरनेट देखें और फिर से कोशिश करें। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Names that begin with “{q}” | “{q}” ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੇ ਨਾਮ | “{q}” से शुरू होने वाले नाम |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Names with “{q}” in them | ਜਿਨ੍ਹਾਂ ਨਾਮਾਂ ਵਿੱਚ “{q}” ਆਉਂਦਾ ਹੈ | जिन नामों में “{q}” आता है |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Found in the meaning or origin | ਅਰਥ ਜਾਂ ਮੂਲ ਵਿੱਚ ਮਿਲੇ | अर्थ या मूल में मिले |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | These letters are in the same row of the alphabet and have names. This is only a suggestion: please ask your granthi which letter to use. | ਇਹ ਅੱਖਰ ਵਰਣਮਾਲਾ ਦੀ ਉਸੇ ਕਤਾਰ ਵਿੱਚ ਹਨ ਅਤੇ ਇਨ੍ਹਾਂ ਨਾਲ ਨਾਮ ਹਨ। ਇਹ ਸਿਰਫ਼ ਇੱਕ ਸੁਝਾਅ ਹੈ: ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਗ੍ਰੰਥੀ ਜੀ ਨੂੰ ਪੁੱਛੋ ਕਿ ਕਿਹੜਾ ਅੱਖਰ ਵਰਤਣਾ ਹੈ। | ये अक्षर वर्णमाला की उसी पंक्ति में हैं और इनसे नाम हैं। यह केवल एक सुझाव है: कृपया अपने ग्रंथी जी से पूछें कि कौन सा अक्षर लेना है। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | No names starting with {letter} in the list yet. | ਸੂਚੀ ਵਿੱਚ ਅਜੇ {letter} ਨਾਲ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲਾ ਕੋਈ ਨਾਮ ਨਹੀਂ। | सूची में अभी {letter} से शुरू होने वाला कोई नाम नहीं। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Copy number | ਨੰਬਰ ਕਾਪੀ ਕਰੋ | नंबर कॉपी करें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Number copied | ਨੰਬਰ ਕਾਪੀ ਹੋ ਗਿਆ | नंबर कॉपी हो गया |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Could not copy. Select the number to copy it. | ਕਾਪੀ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਨੰਬਰ ਚੁਣ ਕੇ ਕਾਪੀ ਕਰੋ। | कॉपी नहीं हो सका। नंबर चुनकर कॉपी करें। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Today is the Sangrand of {name} | ਅੱਜ {name} ਦੀ ਸੰਗਰਾਂਦ ਹੈ | आज {name} की संगरांद है |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Sangrand of {name} | {name} ਦੀ ਸੰਗਰਾਂਦ | {name} की संगरांद |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | The month's pauri of Barah Maha Majh. {dates} | ਬਾਰਹ ਮਾਹਾ ਮਾਂਝ ਦੀ ਇਸ ਮਹੀਨੇ ਦੀ ਪਉੜੀ। {dates} | बारह माहा माझ की इस महीने की पउड़ी। {dates} |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Nanakshahi: {a}. Bikrami: {b}. | ਨਾਨਕਸ਼ਾਹੀ: {a}। ਬਿਕ੍ਰਮੀ: {b}। | नानकशाही: {a}। बिक्रमी: {b}। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | {month} (Nanakshahi) | {month} (ਨਾਨਕਸ਼ਾਹੀ) | {month} (नानकशाही) |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | {month} (Bikrami) | {month} (ਬਿਕ੍ਰਮੀ) | {month} (बिक्रमी) |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | {month} (lunar month) | {month} (ਚੰਦਰ ਮਹੀਨਾ) | {month} (चंद्र मास) |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Loading… | ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ… | खुल रहा है… |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Verse copied | ਪੰਗਤੀ ਕਾਪੀ ਹੋ ਗਈ | पंक्ति कॉपी हो गई |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Gurmukhi | ਗੁਰਮੁਖੀ | गुरमुखी |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | English | ਅੰਗਰੇਜ਼ੀ | अंग्रेज़ी |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Roman | ਰੋਮਨ | रोमन |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Hindi meaning | ਹਿੰਦੀ ਅਰਥ | हिंदी अर्थ |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Devanagari | ਦੇਵਨਾਗਰੀ | देवनागरी |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Hindi script | ਹਿੰਦੀ ਲਿਪੀ | हिंदी लिपि |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Speed: {value} | ਰਫ਼ਤਾਰ: {value} | गति: {value} |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Find | ਲੱਭੋ | खोजें |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Gurpurabs | ਗੁਰਪੁਰਬ | गुरपुरब |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Dates from the Calendar. Tap one to open that day. | ਤਾਰੀਖਾਂ ਕੈਲੰਡਰ ਤੋਂ ਹਨ। ਉਹ ਦਿਨ ਖੋਲ੍ਹਣ ਲਈ ਕਿਸੇ ਇੱਕ ਨੂੰ ਛੂਹੋ। | तारीखें कैलेंडर से हैं। वह दिन खोलने के लिए किसी एक को छुएँ। |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Last in the calendar: {date} | ਕੈਲੰਡਰ ਵਿੱਚ ਆਖ਼ਰੀ: {date} | कैलेंडर में आख़िरी: {date} |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Historical Gurdwaras | ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰੇ | ऐतिहासिक गुरुद्वारे |
| Home, Nitnem, Settings, the reader, Gurdwara cards and Baby names (the drafts of docs/NATIVE-CHECK-217.csv, still not checked) (NEW DRAFT) | Black keys here: {names} | ਇੱਥੇ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ: {names} | यहाँ काली कुंजियाँ: {names} |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Katha that explains each bani and each part of Guru Granth Sahib, shared by its sources. Choose a bani or an Ang range. | ਹਰ ਬਾਣੀ ਅਤੇ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਦੇ ਹਰ ਹਿੱਸੇ ਦੀ ਕਥਾ, ਇਸ ਦੇ ਸਰੋਤਾਂ ਵੱਲੋਂ ਸਾਂਝੀ ਕੀਤੀ ਹੋਈ। ਕੋਈ ਬਾਣੀ ਜਾਂ ਅੰਗ ਚੁਣੋ। | हर बाणी और गुरु ग्रंथ साहिब के हर भाग की कथा, इसके स्रोतों द्वारा साझा की हुई। कोई बाणी या अंग चुनें। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Path only | ਸਿਰਫ਼ ਪਾਠ | केवल पाठ |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Path with vyakhya | ਪਾਠ ਨਾਲ ਵਿਆਖਿਆ | पाठ के साथ व्याख्या |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Hear the bani, then its katha, one after the other. | ਪਹਿਲਾਂ ਬਾਣੀ ਸੁਣੋ, ਫਿਰ ਉਸ ਦੀ ਕਥਾ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ। | पहले बाणी सुनें, फिर उसकी कथा, एक के बाद एक। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Listen to vyakhya | ਵਿਆਖਿਆ ਸੁਣੋ | व्याख्या सुनें |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Listen: path, then vyakhya | ਸੁਣੋ: ਪਾਠ, ਫਿਰ ਵਿਆਖਿਆ | सुनें: पाठ, फिर व्याख्या |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | No recording of this path is listed, so the katha plays on its own. You can read the path above first. | ਇਸ ਪਾਠ ਦੀ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ, ਇਸ ਲਈ ਸਿਰਫ਼ ਕਥਾ ਚੱਲਦੀ ਹੈ। ਤੁਸੀਂ ਪਹਿਲਾਂ ਉੱਪਰ ਪਾਠ ਪੜ੍ਹ ਸਕਦੇ ਹੋ। | इस पाठ की कोई रिकॉर्डिंग सूची में नहीं है, इसलिए केवल कथा चलती है। आप पहले ऊपर पाठ पढ़ सकते हैं। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Opens in the source's own player | ਸਰੋਤ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ | स्रोत के अपने प्लेयर में खुलता है |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Read the written vyakhya | ਲਿਖੀ ਹੋਈ ਵਿਆਖਿਆ ਪੜ੍ਹੋ | लिखी हुई व्याख्या पढ़ें |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | No vyakhya is listed for this yet. The list grows as sources are added and checked. | ਇਸ ਲਈ ਅਜੇ ਕੋਈ ਵਿਆਖਿਆ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ। ਜਿਵੇਂ ਸਰੋਤ ਜੋੜੇ ਅਤੇ ਪਰਖੇ ਜਾਂਦੇ ਹਨ, ਸੂਚੀ ਵਧਦੀ ਹੈ। | इसके लिए अभी कोई व्याख्या सूची में नहीं है। जैसे-जैसे स्रोत जोड़े और जाँचे जाते हैं, सूची बढ़ती है। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Speaker | ਕਥਾਵਾਚਕ | कथावाचक |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Language | ਭਾਸ਼ਾ | भाषा |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Punjabi | ਪੰਜਾਬੀ | पंजाबी |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Hindi | ਹਿੰਦੀ | हिंदी |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Resume at {time} | {time} ਤੋਂ ਅੱਗੇ | {time} से आगे |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Vyakhya is shared by its sources, named on each item. We only link to them and are not affiliated with them. | ਵਿਆਖਿਆ ਇਸ ਦੇ ਸਰੋਤਾਂ ਵੱਲੋਂ ਸਾਂਝੀ ਕੀਤੀ ਗਈ ਹੈ, ਹਰ ਚੀਜ਼ ਉੱਤੇ ਸਰੋਤ ਦਾ ਨਾਮ ਹੈ। ਅਸੀਂ ਸਿਰਫ਼ ਲਿੰਕ ਦਿੰਦੇ ਹਾਂ, ਸਾਡਾ ਉਨ੍ਹਾਂ ਨਾਲ ਕੋਈ ਸੰਬੰਧ ਨਹੀਂ। | व्याख्या इसके स्रोतों ने साझा की है, हर चीज़ पर स्रोत का नाम है। हम केवल लिंक देते हैं, हमारा उनसे कोई संबंध नहीं। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Vyakhya is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਵਿਆਖਿਆ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस रूप में व्याख्या चालू नहीं है। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | The browser could not be opened on this device. | ਇਸ ਡਿਵਾਈਸ ਉੱਤੇ ਬ੍ਰਾਊਜ਼ਰ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ। | इस डिवाइस पर ब्राउज़र नहीं खुल सका। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Nitnem banis | ਨਿਤਨੇਮ ਦੀਆਂ ਬਾਣੀਆਂ | नितनेम की बाणियाँ |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Guru Granth Sahib by Ang | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਅੰਗ ਅਨੁਸਾਰ | गुरु ग्रंथ साहिब अंग के अनुसार |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Ang {from} to {to} | ਅੰਗ {from} ਤੋਂ {to} | अंग {from} से {to} |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Sri Dasam Granth Sahib | ਸ੍ਰੀ ਦਸਮ ਗ੍ਰੰਥ ਸਾਹਿਬ | श्री दसम ग्रंथ साहिब |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | None for these filters | ਇਸ ਚੋਣ ਲਈ ਕੁਝ ਨਹੀਂ | इस चुनाव के लिए कुछ नहीं |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | None listed yet | ਅਜੇ ਕੁਝ ਨਹੀਂ | अभी कुछ नहीं |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | {n} katha | {n} ਕਥਾ | {n} कथा |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | written | ਲਿਖੀ ਹੋਈ | लिखी हुई |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | All languages | ਸਾਰੀਆਂ ਭਾਸ਼ਾਵਾਂ | सभी भाषाएँ |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Language: {name} | ਭਾਸ਼ਾ: {name} | भाषा: {name} |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | All speakers | ਸਾਰੇ ਕਥਾਵਾਚਕ | सभी कथावाचक |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Speaker: {name} | ਕਥਾਵਾਚਕ: {name} | कथावाचक: {name} |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Speaker: {name}, from {source} | ਕਥਾਵਾਚਕ: {name}, ਸਰੋਤ {source} | कथावाचक: {name}, स्रोत {source} |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Choose a bani or an Ang range from the Vyakhya list. | ਵਿਆਖਿਆ ਦੀ ਸੂਚੀ ਵਿੱਚੋਂ ਕੋਈ ਬਾਣੀ ਜਾਂ ਅੰਗ ਚੁਣੋ। | व्याख्या की सूची में से कोई बाणी या अंग चुनें। |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | See all vyakhya | ਸਾਰੀ ਵਿਆਖਿਆ ਵੇਖੋ | सारी व्याख्या देखें |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Read the path | ਪਾਠ ਪੜ੍ਹੋ | पाठ पढ़ें |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Read from Ang {n} | ਅੰਗ {n} ਤੋਂ ਪੜ੍ਹੋ | अंग {n} से पढ़ें |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Pause vyakhya | ਵਿਆਖਿਆ ਰੋਕੋ | व्याख्या रोकें |
| app/vyakhya/index.tsx, app/vyakhya/topic.tsx, src/vyakhya/Panel.tsx (Vyakhya: the list, one topic, and the panel on a bani and an Ang) (NEW DRAFT) | Play vyakhya | ਵਿਆਖਿਆ ਚਲਾਓ | व्याख्या चलाएँ |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | Dhadi vaaran by every dhadi jatha and kavishar, and Sikh songs by artist, from SikhLive.com and SikhNet Play. Each name plays its recordings in the app’s own player. | ਹਰ ਢਾਡੀ ਜਥੇ ਅਤੇ ਕਵੀਸ਼ਰ ਦੀਆਂ ਢਾਡੀ ਵਾਰਾਂ, ਅਤੇ ਕਲਾਕਾਰ ਅਨੁਸਾਰ ਸਿੱਖ ਗੀਤ, SikhLive.com ਅਤੇ SikhNet Play ਤੋਂ। ਹਰ ਨਾਮ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਐਪ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦੀਆਂ ਹਨ। | हर ढाडी जत्थे और कवीशर की ढाडी वारें, और कलाकार के अनुसार सिख गीत, SikhLive.com और SikhNet Play से। हर नाम की रिकॉर्डिंग ऐप के अपने प्लेयर में चलती हैं। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | Dhadi Vaar and SikhSong is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਢਾਡੀ ਵਾਰਾਂ ਅਤੇ ਸਿੱਖ ਗੀਤ ਚਾਲੂ ਨਹੀਂ ਹਨ। | ऐप के इस रूप में ढाडी वारें और सिख गीत चालू नहीं हैं। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | Audio and video speeches and interviews from SikhLive.com, by speaker. Each name plays its recordings and videos inside the app. | SikhLive.com ਤੋਂ ਆਡੀਓ ਅਤੇ ਵੀਡੀਓ ਭਾਸ਼ਣ ਅਤੇ ਮੁਲਾਕਾਤਾਂ, ਬੁਲਾਰੇ ਅਨੁਸਾਰ। ਹਰ ਨਾਮ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਅਤੇ ਵੀਡੀਓ ਐਪ ਦੇ ਅੰਦਰ ਚੱਲਦੇ ਹਨ। | SikhLive.com से ऑडियो और वीडियो भाषण और मुलाक़ातें, वक्ता के अनुसार। हर नाम की रिकॉर्डिंग और वीडियो ऐप के अंदर चलते हैं। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | Speeches is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਭਾਸ਼ਣ ਚਾਲੂ ਨਹੀਂ ਹਨ। | ऐप के इस रूप में भाषण चालू नहीं हैं। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | The 10 Guru Sahib, the Gurus’ family and early Sikhs, early Gursikhs, the chronology by date, the Bhakti movement and the Bhagats, Sikh life, warriors and martyrs. Each topic opens its page on the official site, listed on the SikhLive.com History menu. | ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ, ਗੁਰੂ ਸਾਹਿਬਾਨ ਦਾ ਪਰਿਵਾਰ ਅਤੇ ਮੁੱਢਲੇ ਸਿੱਖ, ਮੁੱਢਲੇ ਗੁਰਸਿੱਖ, ਤਾਰੀਖਾਂ ਅਨੁਸਾਰ ਘਟਨਾਵਾਂ, ਭਗਤੀ ਲਹਿਰ ਅਤੇ ਭਗਤ, ਸਿੱਖ ਜੀਵਨ, ਯੋਧੇ ਅਤੇ ਸ਼ਹੀਦ। ਹਰ ਵਿਸ਼ਾ ਅਧਿਕਾਰਤ ਸਾਈਟ ਦਾ ਆਪਣਾ ਪੰਨਾ ਖੋਲ੍ਹਦਾ ਹੈ, ਜੋ SikhLive.com ਦੇ ਇਤਿਹਾਸ ਮੀਨੂ ਵਿੱਚ ਹੈ। | दस गुरु साहिबान, गुरु साहिबान का परिवार और आरंभिक सिख, आरंभिक गुरसिख, तारीख़ के अनुसार घटनाएँ, भक्ति आंदोलन और भगत, सिख जीवन, योद्धा और शहीद। हर विषय आधिकारिक साइट का अपना पन्ना खोलता है, जो SikhLive.com के इतिहास मेनू में है। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | The lives of the 10 Guru Sahib, written for this app. | ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਜੀਵਨ, ਇਸ ਐਪ ਲਈ ਲਿਖੇ ਗਏ। | दस गुरु साहिबान के जीवन, इस ऐप के लिए लिखे गए। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | The lives of the 10 Guru Sahib, written for this app, and Sikh History topics: the Gurus’ family and early Sikhs, Sikh life, warriors and martyrs. Each topic opens a copy of its page saved in the app, with its site named. | ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਜੀਵਨ, ਇਸ ਐਪ ਲਈ ਲਿਖੇ ਗਏ, ਅਤੇ ਸਿੱਖ ਇਤਿਹਾਸ ਦੇ ਵਿਸ਼ੇ: ਗੁਰੂ ਸਾਹਿਬਾਨ ਦਾ ਪਰਿਵਾਰ ਅਤੇ ਮੁੱਢਲੇ ਸਿੱਖ, ਸਿੱਖ ਜੀਵਨ, ਯੋਧੇ ਅਤੇ ਸ਼ਹੀਦ। ਹਰ ਵਿਸ਼ਾ ਐਪ ਵਿੱਚ ਸੰਭਾਲੀ ਆਪਣੇ ਪੰਨੇ ਦੀ ਕਾਪੀ ਖੋਲ੍ਹਦਾ ਹੈ, ਸਾਈਟ ਦੇ ਨਾਮ ਨਾਲ। | दस गुरु साहिबान के जीवन, इस ऐप के लिए लिखे गए, और सिख इतिहास के विषय: गुरु साहिबान का परिवार और आरंभिक सिख, सिख जीवन, योद्धा और शहीद। हर विषय ऐप में सहेजी अपने पन्ने की प्रति खोलता है, साइट के नाम के साथ। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | Sikh History is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਸਿੱਖ ਇਤਿਹਾਸ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस रूप में सिख इतिहास चालू नहीं है। |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | Official collections | ਅਧਿਕਾਰਤ ਸੰਗ੍ਰਹਿ | आधिकारिक संग्रह |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | Official paath pages | ਪਾਠ ਦੇ ਅਧਿਕਾਰਤ ਪੰਨੇ | पाठ के आधिकारिक पन्ने |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | The 10 Guru Sahib in this app | ਇਸ ਐਪ ਵਿੱਚ ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ | इस ऐप में दस गुरु साहिबान |
| app/dhadi.tsx, app/speeches.tsx, app/history.tsx (the folders of official pages: intros and notes) (NEW DRAFT) | The timeline of the Gurus’ lives, written for this app | ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਜੀਵਨ ਦਾ ਸਮਾਂ-ਕ੍ਰਮ, ਇਸ ਐਪ ਲਈ ਲਿਖਿਆ ਗਿਆ | गुरु साहिबान के जीवन का समय-क्रम, इस ऐप के लिए लिखा गया |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Stories about | ਕਿਸ ਬਾਰੇ ਸਾਖੀਆਂ | किसके बारे में साखियाँ |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Baby name shortlist | ਬੱਚਿਆਂ ਦੇ ਚੁਣੇ ਨਾਮ | बच्चों के चुने हुए नाम |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Words you hear at the gurdwara, explained simply. Search in English, ਪੰਜਾਬੀ or हिंदी. | ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਸੁਣੇ ਜਾਂਦੇ ਸ਼ਬਦ, ਸਰਲ ਬੋਲੀ ਵਿੱਚ। English, ਪੰਜਾਬੀ ਜਾਂ हिंदी ਵਿੱਚ ਖੋਜੋ। | गुरुद्वारे में सुने जाने वाले शब्द, सरल भाषा में। English, ਪੰਜਾਬੀ या हिंदी में खोजें। |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Search a word | ਸ਼ਬਦ ਖੋਜੋ | शब्द खोजें |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Search Sikh terms | ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ ਵਿੱਚ ਖੋਜੋ | सिख शब्दावली में खोजें |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | 1 term | 1 ਸ਼ਬਦ | 1 शब्द |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | {n} terms | {n} ਸ਼ਬਦ | {n} शब्द |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Timeline | ਸਮਾਂ-ਕ੍ਰਮ | समय-क्रम |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Lifetime | ਜੀਵਨ ਕਾਲ | जीवन काल |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Years as Guru | ਗੁਰਗੱਦੀ ਦੇ ਸਾਲ | गुरगद्दी के वर्ष |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | {name} is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ {name} ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस रूप में {name} चालू नहीं है। |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Sources | ਸਰੋਤ | स्रोत |
| app/sakhis.tsx, app/names.tsx, app/terms.tsx, src/gurus/GuruCards.tsx, src/review/components.tsx (Sakhis, Baby names, Sikh terms, the Gurus) (NEW DRAFT) | Read in {language} | {language} ਵਿੱਚ ਪੜ੍ਹੋ | {language} में पढ़ें |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Search by Ang number or name | ਅੰਗ ਨੰਬਰ ਜਾਂ ਨਾਮ ਨਾਲ ਖੋਜੋ | अंग नंबर या नाम से खोजें |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | From Ang {n} | ਅੰਗ {n} ਤੋਂ | अंग {n} से |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Read Ang {n} | ਅੰਗ {n} ਪੜ੍ਹੋ | अंग {n} पढ़ें |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Also in another recording: Ang {list} | ਹੋਰ ਰਿਕਾਰਡਿੰਗ ਵਿੱਚ ਵੀ: ਅੰਗ {list} | दूसरी रिकॉर्डिंग में भी: अंग {list} |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Sehaj Paath: {n} recordings of this Ang | ਸਹਿਜ ਪਾਠ: ਇਸ ਅੰਗ ਦੀਆਂ {n} ਰਿਕਾਰਡਿੰਗਾਂ | सहज पाठ: इस अंग की {n} रिकॉर्डिंग |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Sehaj Paath: 1 recording of this Ang | ਸਹਿਜ ਪਾਠ: ਇਸ ਅੰਗ ਦੀ 1 ਰਿਕਾਰਡਿੰਗ | सहज पाठ: इस अंग की 1 रिकॉर्डिंग |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | The whole of Sri Guru Granth Sahib Ji, Ang 1 to 1430, read by Giani Mehnga Singh. Play an entry, or tap its name to read its Angs. | ਸੰਪੂਰਨ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ, ਅੰਗ 1 ਤੋਂ 1430, Giani Mehnga Singh ਵੱਲੋਂ ਪਾਠ। ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ, ਜਾਂ ਉਸ ਦੇ ਅੰਗ ਪੜ੍ਹਨ ਲਈ ਨਾਮ ਦਬਾਓ। | संपूर्ण श्री गुरु ग्रंथ साहिब जी, अंग 1 से 1430, Giani Mehnga Singh द्वारा पाठ। कोई रिकॉर्डिंग चलाएँ, या उसके अंग पढ़ने के लिए नाम दबाएँ। |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Sehaj Paath is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਸਹਿਜ ਪਾਠ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस रूप में सहज पाठ चालू नहीं है। |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Playing needs the app server | ਚਲਾਉਣ ਲਈ ਐਪ ਦਾ ਸਰਵਰ ਚਾਹੀਦਾ ਹੈ | चलाने के लिए ऐप का सर्वर चाहिए |
| app/sehaj-paath.tsx, src/sehajpaath/components.tsx (Sehaj Paath) (NEW DRAFT) | Hide | ਲੁਕਾਓ | छिपाएँ |
| app/credits.tsx (Credits) (NEW DRAFT) | Credits are not switched on. | ਧੰਨਵਾਦ ਸੂਚੀ ਚਾਲੂ ਨਹੀਂ ਹੈ। | आभार सूची चालू नहीं है। |
| app/credits.tsx (Credits) (NEW DRAFT) | Pictures | ਤਸਵੀਰਾਂ | तस्वीरें |
| app/credits.tsx (Credits) (NEW DRAFT) | Drawings | ਚਿੱਤਰ | चित्र |
| app/credits.tsx (Credits) (NEW DRAFT) | Fonts | ਫੌਂਟ | फ़ॉन्ट |
| app/credits.tsx (Credits) (NEW DRAFT) | Audio | ਆਡੀਓ | ऑडियो |
| app/credits.tsx (Credits) (NEW DRAFT) | Maps | ਨਕਸ਼ੇ | नक्शे |
| app/credits.tsx (Credits) (NEW DRAFT) | By {name} | {name} ਵੱਲੋਂ | {name} द्वारा |
| app/credits.tsx (Credits) (NEW DRAFT) | Licence: {name}. | ਲਾਇਸੈਂਸ: {name}। | लाइसेंस: {name}। |
| app/credits.tsx (Credits) (NEW DRAFT) | Checked {date}. | {date} ਨੂੰ ਪਰਖਿਆ। | {date} को जाँचा। |
| app/credits.tsx (Credits) (NEW DRAFT) | Source and licence | ਸਰੋਤ ਅਤੇ ਲਾਇਸੈਂਸ | स्रोत और लाइसेंस |
| app/credits.tsx (Credits) (NEW DRAFT) | Font page | ਫੌਂਟ ਦਾ ਪੰਨਾ | फ़ॉन्ट का पन्ना |
| app/credits.tsx (Credits) (NEW DRAFT) | Source page | ਸਰੋਤ ਦਾ ਪੰਨਾ | स्रोत का पन्ना |
| app/credits.tsx (Credits) (NEW DRAFT) | The Ik Onkar sign and all other drawings in the app were drawn for Sangat Saathi. | ਇੱਕ ਓਅੰਕਾਰ ਦਾ ਚਿੰਨ੍ਹ ਅਤੇ ਐਪ ਦੇ ਬਾਕੀ ਸਾਰੇ ਚਿੱਤਰ ਸੰਗਤ ਸਾਥੀ ਲਈ ਬਣਾਏ ਗਏ ਹਨ। | इक ओंकार का चिह्न और ऐप के बाकी सभी चित्र संगत साथी के लिए बनाए गए हैं। |
| app/credits.tsx (Credits) (NEW DRAFT) | Gurbani text and translations courtesy of BaniDB (banidb.com), shown as given. | ਗੁਰਬਾਣੀ ਪਾਠ ਅਤੇ ਅਰਥ BaniDB (banidb.com) ਦੀ ਬਦੌਲਤ, ਜਿਵੇਂ ਦਿੱਤੇ ਗਏ ਉਵੇਂ ਹੀ ਦਿਖਾਏ। | गुरबाणी पाठ और अर्थ BaniDB (banidb.com) के सौजन्य से, जैसे दिए गए वैसे ही दिखाए। |
| app/credits.tsx (Credits) (NEW DRAFT) | Maps and Gurdwara details © OpenStreetMap contributors, under the Open Database Licence (openstreetmap.org/copyright). | ਨਕਸ਼ੇ ਅਤੇ ਗੁਰਦੁਆਰਿਆਂ ਦੀ ਜਾਣਕਾਰੀ © OpenStreetMap ਯੋਗਦਾਨੀ, Open Database Licence ਅਧੀਨ (openstreetmap.org/copyright)। | नक्शे और गुरुद्वारों की जानकारी © OpenStreetMap योगदानकर्ता, Open Database Licence के अंतर्गत (openstreetmap.org/copyright)। |
| app/+not-found.tsx (a wrong address) (NEW DRAFT) | Page not found | ਪੰਨਾ ਨਹੀਂ ਮਿਲਿਆ | पन्ना नहीं मिला |
| app/+not-found.tsx (a wrong address) (NEW DRAFT) | This page could not be found. It may have moved, or the address may have a typing mistake. | ਇਹ ਪੰਨਾ ਨਹੀਂ ਮਿਲਿਆ। ਹੋ ਸਕਦਾ ਹੈ ਇਹ ਕਿਤੇ ਹੋਰ ਚਲਾ ਗਿਆ ਹੋਵੇ, ਜਾਂ ਪਤਾ ਲਿਖਣ ਵਿੱਚ ਗ਼ਲਤੀ ਹੋਵੇ। | यह पन्ना नहीं मिला। हो सकता है यह कहीं और चला गया हो, या पता लिखने में ग़लती हो। |
| src/Reader.tsx (every bani, Hukamnama and shabad: labels beside the text, never the text), app/hukamnama.tsx, src/pageaudio/Recordings.tsx (NEW DRAFT) | Go to a section | ਕਿਸੇ ਹਿੱਸੇ ਤੇ ਜਾਓ | किसी हिस्से पर जाएँ |
| src/Reader.tsx (every bani, Hukamnama and shabad: labels beside the text, never the text), app/hukamnama.tsx, src/pageaudio/Recordings.tsx (NEW DRAFT) | Go back | ਪਿੱਛੇ ਜਾਓ | पीछे जाएँ |
| src/Reader.tsx (every bani, Hukamnama and shabad: labels beside the text, never the text), app/hukamnama.tsx, src/pageaudio/Recordings.tsx (NEW DRAFT) | No text returned. | ਕੋਈ ਪਾਠ ਨਹੀਂ ਮਿਲਿਆ। | कोई पाठ नहीं मिला। |
| src/Reader.tsx (every bani, Hukamnama and shabad: labels beside the text, never the text), app/hukamnama.tsx, src/pageaudio/Recordings.tsx (NEW DRAFT) | Saved Hukamnama | ਸੰਭਾਲਿਆ ਹੁਕਮਨਾਮਾ | सहेजा हुआ हुकमनामा |
| src/Reader.tsx (every bani, Hukamnama and shabad: labels beside the text, never the text), app/hukamnama.tsx, src/pageaudio/Recordings.tsx (NEW DRAFT) | Saved Hukamnama: BaniDB’s text for the date you saved. | ਸੰਭਾਲਿਆ ਹੁਕਮਨਾਮਾ: ਤੁਹਾਡੀ ਸੰਭਾਲੀ ਤਾਰੀਖ਼ ਲਈ BaniDB ਦਾ ਪਾਠ। | सहेजा हुआ हुकमनामा: आपकी सहेजी तारीख़ के लिए BaniDB का पाठ। |
| src/Reader.tsx (every bani, Hukamnama and shabad: labels beside the text, never the text), app/hukamnama.tsx, src/pageaudio/Recordings.tsx (NEW DRAFT) | Search this page | ਇਸ ਪੰਨੇ ਵਿੱਚ ਖੋਜੋ | इस पन्ने में खोजें |
| app/my-gurdwaras.tsx (My Gurdwaras) (NEW DRAFT) | Find a Gurdwara | ਗੁਰਦੁਆਰਾ ਲੱਭੋ | गुरुद्वारा खोजें |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Text size and appearance | ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ ਅਤੇ ਦਿੱਖ | अक्षरों का आकार और रूप-रंग |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Bigger words, bigger Gurbani, dark mode | ਵੱਡੇ ਅੱਖਰ, ਵੱਡੀ ਗੁਰਬਾਣੀ, ਗੂੜ੍ਹਾ ਮੋਡ | बड़े अक्षर, बड़ी गुरबाणी, गहरा मोड |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Reading and Simran | ਪੜ੍ਹਨਾ ਅਤੇ ਸਿਮਰਨ | पढ़ना और सिमरन |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Meanings under the Gurbani, Larivaar, Simran goal | ਗੁਰਬਾਣੀ ਹੇਠ ਅਰਥ, ਲੜੀਵਾਰ, ਸਿਮਰਨ ਦਾ ਟੀਚਾ | गुरबाणी के नीचे अर्थ, लड़ीवार, सिमरन का लक्ष्य |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Language and typing | ਭਾਸ਼ਾ ਅਤੇ ਟਾਈਪ ਕਰਨਾ | भाषा और टाइप करना |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | The words of the app, and its keyboard | ਐਪ ਦੇ ਸ਼ਬਦ, ਅਤੇ ਇਸ ਦਾ ਕੀਬੋਰਡ | ऐप के शब्द, और उसका कीबोर्ड |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Reminders and alarm | ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਅਲਾਰਮ | रिमाइंडर और अलार्म |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Hukamnama, Amrit Vela, Nitnem | ਹੁਕਮਨਾਮਾ, ਅੰਮ੍ਰਿਤ ਵੇਲਾ, ਨਿਤਨੇਮ | हुकमनामा, अमृत वेला, नितनेम |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | About the app | ਐਪ ਬਾਰੇ | ऐप के बारे में |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Privacy, credits, new content | ਪਰਦੇਦਾਰੀ, ਧੰਨਵਾਦ ਸੂਚੀ, ਨਵੀਂ ਸਮੱਗਰੀ | गोपनीयता, आभार, नई सामग्री |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Check for new content | ਨਵੀਂ ਸਮੱਗਰੀ ਦੇਖੋ | नई सामग्री देखें |
| app/settings.tsx (Settings: the five pages, and the row that checks for new content) (NEW DRAFT) | Updated just now | ਹੁਣੇ ਤਾਜ਼ਾ ਕੀਤਾ | अभी ताज़ा किया |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Daily Hukamnama | ਰੋਜ਼ਾਨਾ ਹੁਕਮਨਾਮਾ | रोज़ का हुकमनामा |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Today's Hukamnama is ready to read. | ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਪੜ੍ਹਨ ਲਈ ਤਿਆਰ ਹੈ। | आज का हुकमनामा पढ़ने के लिए तैयार है। |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Amrit Vela | ਅੰਮ੍ਰਿਤ ਵੇਲਾ | अमृत वेला |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | A gentle reminder for Amrit Vela. Take a quiet moment for Naam Simran. | ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦੀ ਨਿਮਰ ਯਾਦ। ਨਾਮ ਸਿਮਰਨ ਲਈ ਇੱਕ ਸ਼ਾਂਤ ਪਲ ਕੱਢੋ। | अमृत वेले की विनम्र याद। नाम सिमरन के लिए एक शांत पल निकालें। |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Time for your daily Nitnem. | ਤੁਹਾਡੇ ਰੋਜ਼ ਦੇ ਨਿਤਨੇਮ ਦਾ ਵੇਲਾ। | आपके रोज़ के नितनेम का समय। |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | This is a test. Your reminders will look like this. | ਇਹ ਇੱਕ ਪਰਖ ਹੈ। ਤੁਹਾਡੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਇਸ ਤਰ੍ਹਾਂ ਦਿਖਣਗੀਆਂ। | यह एक परीक्षण है। आपके रिमाइंडर ऐसे दिखेंगे। |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Reminders | ਯਾਦ-ਦਹਾਨੀਆਂ | रिमाइंडर |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Calendar reminders, and the daily Hukamnama, Amrit Vela and Nitnem reminders | ਕੈਲੰਡਰ ਦੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ, ਅਤੇ ਹੁਕਮਨਾਮੇ, ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਤੇ ਨਿਤਨੇਮ ਦੀਆਂ ਰੋਜ਼ ਦੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ | कैलेंडर के रिमाइंडर, और हुकमनामे, अमृत वेले तथा नितनेम के रोज़ के रिमाइंडर |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | A moment for your affirmations. | ਤੁਹਾਡੇ ਸਕਾਰਾਤਮਕ ਕਥਨਾਂ ਲਈ ਇੱਕ ਪਲ। | आपके सकारात्मक कथनों के लिए एक पल। |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Turned off: {names} | ਬੰਦ ਹੋ ਗਈਆਂ: {names} | बंद हो गए: {names} |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Notifications are not allowed for Sangat Saathi, so these reminders could not reach you and were switched off. | ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਇਹ ਯਾਦ-ਦਹਾਨੀਆਂ ਤੁਹਾਡੇ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕਦੀਆਂ ਸਨ ਅਤੇ ਬੰਦ ਕਰ ਦਿੱਤੀਆਂ ਗਈਆਂ। | संगत साथी को सूचनाओं की अनुमति नहीं है, इसलिए ये रिमाइंडर आप तक नहीं पहुँच सकते थे और बंद कर दिए गए। |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Turn on again | ਮੁੜ ਚਾਲੂ ਕਰੋ | फिर चालू करें |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | Leave off | ਬੰਦ ਰਹਿਣ ਦਿਓ | बंद रहने दें |
| src/notifications.ts (the notifications themselves: daily Hukamnama, Amrit Vela, Nitnem, the test, affirmations) and Settings > Reminders when one was turned off (NEW DRAFT) | A reminder was turned off. Tap to see why. | ਇੱਕ ਯਾਦ-ਦਹਾਨੀ ਬੰਦ ਹੋ ਗਈ। ਕਾਰਨ ਦੇਖਣ ਲਈ ਛੂਹੋ। | एक रिमाइंडर बंद हो गया। कारण देखने के लिए छुएँ। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Hint | ਸੰਕੇਤ | संकेत |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Your answer so far: {answer} | ਹੁਣ ਤੱਕ ਤੁਹਾਡਾ ਜਵਾਬ: {answer} | अब तक आपका जवाब: {answer} |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Your answer is empty | ਤੁਹਾਡਾ ਜਵਾਬ ਖ਼ਾਲੀ ਹੈ | आपका जवाब खाली है |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | {text}, tap to take back | {text}, ਵਾਪਸ ਲੈਣ ਲਈ ਦਬਾਓ | {text}, वापस लेने के लिए दबाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Tap the bubbles below in order | ਹੇਠਲੇ ਬੁਲਬੁਲੇ ਤਰਤੀਬ ਨਾਲ ਦਬਾਓ | नीचे के बुलबुले क्रम से दबाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The first {n} are right. | ਪਹਿਲੇ {n} ਸਹੀ ਹਨ। | पहले {n} सही हैं। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The first 1 is right. | ਪਹਿਲਾ ਸਹੀ ਹੈ। | पहला सही है। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Tap one on the left, then its partner on the right. | ਖੱਬੇ ਪਾਸੇ ਇੱਕ ਦਬਾਓ, ਫਿਰ ਸੱਜੇ ਪਾਸੇ ਉਸ ਦਾ ਜੋੜੀਦਾਰ। | बाईं ओर एक दबाएँ, फिर दाईं ओर उसका जोड़ीदार। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Well done. You went over the whole shape. | ਸ਼ਾਬਾਸ਼। ਤੁਸੀਂ ਪੂਰੀ ਸ਼ਕਲ ਉੱਤੇ ਲਿਖਿਆ। | शाबाश। आपने पूरे आकार पर लिखा। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Nice tracing! | ਸੋਹਣਾ ਲਿਖਿਆ! | सुंदर लिखा! |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Keep going: follow every part of the grey shape. | ਲੱਗੇ ਰਹੋ: ਸਲੇਟੀ ਸ਼ਕਲ ਦੇ ਹਰ ਹਿੱਸੇ ਉੱਤੇ ਲਿਖੋ। | लगे रहें: धूसर आकार के हर हिस्से पर लिखें। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Try to cover more of the shape, from top to bottom. | ਉੱਪਰ ਤੋਂ ਹੇਠਾਂ ਤੱਕ, ਸ਼ਕਲ ਦਾ ਹੋਰ ਹਿੱਸਾ ਢਕਣ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | ऊपर से नीचे तक, आकार का और हिस्सा ढकने की कोशिश करें। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Tracing needs a finger on the screen. You can skip it below; skipping is not marked. | ਉੱਤੇ ਲਿਖਣ ਲਈ ਸਕਰੀਨ ਉੱਤੇ ਉਂਗਲ ਚਾਹੀਦੀ ਹੈ। ਤੁਸੀਂ ਹੇਠਾਂ ਇਸ ਨੂੰ ਛੱਡ ਸਕਦੇ ਹੋ; ਛੱਡਣ ਦੇ ਅੰਕ ਨਹੀਂ ਕੱਟਦੇ। | ऊपर लिखने के लिए स्क्रीन पर उँगली चाहिए। आप नीचे इसे छोड़ सकते हैं; छोड़ने के अंक नहीं कटते। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Tracing area for {text} | {text} ਲਿਖਣ ਦੀ ਥਾਂ | {text} लिखने की जगह |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The grey shape is fainter now, because you are getting good at this. | ਸਲੇਟੀ ਸ਼ਕਲ ਹੁਣ ਹਲਕੀ ਹੈ, ਕਿਉਂਕਿ ਤੁਸੀਂ ਇਸ ਵਿੱਚ ਚੰਗੇ ਹੋ ਰਹੇ ਹੋ। | धूसर आकार अब हल्का है, क्योंकि आप इसमें अच्छे हो रहे हैं। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | This checks that you went over the shape, not your handwriting. | ਇਹ ਸਿਰਫ਼ ਦੇਖਦਾ ਹੈ ਕਿ ਤੁਸੀਂ ਸ਼ਕਲ ਉੱਤੇ ਲਿਖਿਆ, ਤੁਹਾਡੀ ਲਿਖਾਈ ਨਹੀਂ। | यह केवल देखता है कि आपने आकार पर लिखा, आपकी लिखावट नहीं। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Done | ਹੋ ਗਿਆ | हो गया |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Skip | ਛੱਡੋ | छोड़ें |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Read it, then say it out loud | ਪੜ੍ਹੋ, ਫਿਰ ਉੱਚੀ ਬੋਲੋ | पढ़ें, फिर ज़ोर से बोलें |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Your phone has no Punjabi voice, so read the spelling above out loud. | ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਉੱਪਰ ਲਿਖੇ ਸ਼ਬਦ-ਜੋੜ ਉੱਚੀ ਪੜ੍ਹੋ। | आपके फ़ोन में पंजाबी आवाज़ नहीं है, इसलिए ऊपर लिखी वर्तनी ज़ोर से पढ़ें। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The app does not listen, so this card is not marked. | ਐਪ ਸੁਣਦੀ ਨਹੀਂ, ਇਸ ਲਈ ਇਸ ਦੇ ਅੰਕ ਨਹੀਂ ਹਨ। | ऐप सुनता नहीं, इसलिए इसके अंक नहीं हैं। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Tap any word to see what it means. | ਅਰਥ ਵੇਖਣ ਲਈ ਕੋਈ ਵੀ ਸ਼ਬਦ ਦਬਾਓ। | अर्थ देखने के लिए कोई भी शब्द दबाएँ। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Hide roman | ਰੋਮਨ ਲੁਕਾਓ | रोमन छिपाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Show roman | ਰੋਮਨ ਦਿਖਾਓ | रोमन दिखाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Hide English | ਅਰਥ ਲੁਕਾਓ | अर्थ छिपाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Show English | ਅਰਥ ਦਿਖਾਓ | अर्थ दिखाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | {word}, show meaning | {word}, ਅਰਥ ਦਿਖਾਓ | {word}, अर्थ दिखाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Hear line | ਸਤਰ ਸੁਣੋ | पंक्ति सुनें |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | No meaning added for that word yet. | ਉਸ ਸ਼ਬਦ ਦਾ ਅਰਥ ਅਜੇ ਨਹੀਂ ਜੋੜਿਆ ਗਿਆ। | उस शब्द का अर्थ अभी नहीं जोड़ा गया। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Carry on | ਜਾਰੀ ਰੱਖੋ | जारी रखें |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | I have read it | ਮੈਂ ਪੜ੍ਹ ਲਿਆ | मैंने पढ़ लिया |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | End round | ਗੇੜ ਮੁਕਾਓ | दौर समाप्त करें |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | There is nothing to practise here yet. | ਇੱਥੇ ਅਜੇ ਅਭਿਆਸ ਲਈ ਕੁਝ ਨਹੀਂ। | यहाँ अभी अभ्यास के लिए कुछ नहीं। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Time: {time} | ਸਮਾਂ: {time} | समय: {time} |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Not marked | ਅੰਕ ਨਹੀਂ | अंक नहीं |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | See how I did | ਵੇਖੋ ਮੈਂ ਕਿਵੇਂ ਕੀਤਾ | देखें मैंने कैसा किया |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | {name}, learned | {name}, ਸਿੱਖਿਆ ਹੋਇਆ | {name}, सीखा हुआ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Recording needs the app's server, and this copy of the app has none. | ਰਿਕਾਰਡ ਕਰਨ ਲਈ ਐਪ ਦਾ ਸਰਵਰ ਚਾਹੀਦਾ ਹੈ, ਅਤੇ ਐਪ ਦੀ ਇਸ ਕਾਪੀ ਵਿੱਚ ਉਹ ਨਹੀਂ ਹੈ। | रिकॉर्ड करने के लिए ऐप का सर्वर चाहिए, और ऐप की इस कॉपी में वह नहीं है। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The server cannot be reached. Check the internet and try again. | ਸਰਵਰ ਤੱਕ ਪਹੁੰਚ ਨਹੀਂ ਹੋ ਸਕੀ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | सर्वर तक पहुँचा नहीं जा सका। इंटरनेट देखें और फिर कोशिश करें। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The server said no ({n}). | ਸਰਵਰ ਨੇ ਮਨ੍ਹਾ ਕਰ ਦਿੱਤਾ ({n})। | सर्वर ने मना कर दिया ({n})। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The server sent something the app cannot read. Try again later. | ਸਰਵਰ ਨੇ ਕੁਝ ਅਜਿਹਾ ਭੇਜਿਆ ਜੋ ਐਪ ਪੜ੍ਹ ਨਹੀਂ ਸਕਦੀ। ਬਾਅਦ ਵਿੱਚ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | सर्वर ने कुछ ऐसा भेजा जो ऐप पढ़ नहीं सकता। बाद में फिर कोशिश करें। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | The recording could not be read. Record it again. | ਰਿਕਾਰਡਿੰਗ ਪੜ੍ਹੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਇਸ ਨੂੰ ਦੁਬਾਰਾ ਰਿਕਾਰਡ ਕਰੋ। | रिकॉर्डिंग पढ़ी नहीं जा सकी। इसे फिर से रिकॉर्ड करें। |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Hear it now ({kind}) | ਹੁਣੇ ਸੁਣੋ ({kind}) | अभी सुनें ({kind}) |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | the course's recording | ਕੋਰਸ ਦੀ ਰਿਕਾਰਡਿੰਗ | कोर्स की रिकॉर्डिंग |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Hindi computer voice | ਹਿੰਦੀ ਕੰਪਿਊਟਰ ਆਵਾਜ਼ | हिंदी कंप्यूटर आवाज़ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | computer voice | ਕੰਪਿਊਟਰ ਆਵਾਜ਼ | कंप्यूटर आवाज़ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | In the course: your recording | ਕੋਰਸ ਵਿੱਚ: ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ | कोर्स में: आपकी रिकॉर्डिंग |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | In the course: {name} | ਕੋਰਸ ਵਿੱਚ: {name} | कोर्स में: {name} |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Sent: waiting for the owner's Approve | ਭੇਜੀ ਗਈ: ਮਾਲਕ ਦੀ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਹੈ | भेजी गई: मालिक की मंज़ूरी का इंतज़ार है |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Waiting for Approve: {name} | ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ: {name} | मंज़ूरी के इंतज़ार में: {name} |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Well done. | ਸ਼ਾਬਾਸ਼। | शाबाश। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | That is right. | ਇਹ ਸਹੀ ਹੈ। | यह सही है। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Lovely, well read. | ਬਹੁਤ ਸੋਹਣਾ, ਵਧੀਆ ਪੜ੍ਹਿਆ। | बहुत सुंदर, अच्छा पढ़ा। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Not quite. Take your time and look again. | ਪੂਰਾ ਠੀਕ ਨਹੀਂ। ਆਰਾਮ ਨਾਲ ਫਿਰ ਵੇਖੋ। | पूरी तरह सही नहीं। आराम से फिर देखें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Nearly. There is no hurry. | ਲਗਭਗ ਠੀਕ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | लगभग सही। कोई जल्दी नहीं। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Yay! You got it! | ਵਾਹ! ਤੁਸੀਂ ਕਰ ਲਿਆ! | वाह! आपने कर लिया! |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Super! | ਬਹੁਤ ਖ਼ੂਬ! | बहुत ख़ूब! |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Oops! Try again. | ਓਹੋ! ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | ओहो! फिर कोशिश करें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | So close! Have another go. | ਬਹੁਤ ਨੇੜੇ! ਇੱਕ ਵਾਰ ਹੋਰ ਕਰੋ। | बहुत पास! एक बार और करें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Nice work. | ਵਧੀਆ ਕੰਮ। | अच्छा काम। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Not quite. Try again. | ਪੂਰਾ ਠੀਕ ਨਹੀਂ। ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पूरी तरह सही नहीं। फिर कोशिश करें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Close. Have another look. | ਨੇੜੇ ਹੋ। ਇੱਕ ਵਾਰ ਹੋਰ ਵੇਖੋ। | पास हैं। एक बार और देखें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | That one is not the answer. Please choose one of the others. | ਇਹ ਜਵਾਬ ਨਹੀਂ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਕੀਆਂ ਵਿੱਚੋਂ ਇੱਕ ਚੁਣੋ। | यह जवाब नहीं है। कृपया बाकी में से एक चुनें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Not that one! Try another bubble. | ਇਹ ਨਹੀਂ! ਕੋਈ ਹੋਰ ਬੁਲਬੁਲਾ ਦਬਾਓ। | यह नहीं! कोई और बुलबुला दबाएँ। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Not this one. Try another. | ਇਹ ਨਹੀਂ। ਕੋਈ ਹੋਰ ਵੇਖੋ। | यह नहीं। कोई और देखें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | The pale bubbles are not it. Try a bright one! | ਫਿੱਕੇ ਬੁਲਬੁਲੇ ਜਵਾਬ ਨਹੀਂ ਹਨ। ਗੂੜ੍ਹੇ ਵਿੱਚੋਂ ਚੁਣੋ! | फीके बुलबुले जवाब नहीं हैं। गहरे में से चुनें! |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | The pale answers are not it. Choose from the others. | ਫਿੱਕੇ ਜਵਾਬ ਸਹੀ ਨਹੀਂ ਹਨ। ਬਾਕੀਆਂ ਵਿੱਚੋਂ ਚੁਣੋ। | फीके जवाब सही नहीं हैं। बाकी में से चुनें। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | You found it. Well done for taking your time. | ਤੁਸੀਂ ਲੱਭ ਲਿਆ। ਸ਼ਾਬਾਸ਼, ਤੁਸੀਂ ਕਾਹਲੀ ਨਹੀਂ ਕੀਤੀ। | आपने ढूँढ लिया। शाबाश, आपने जल्दी नहीं की। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | You got it! Great trying! | ਤੁਸੀਂ ਕਰ ਲਿਆ! ਬਹੁਤ ਵਧੀਆ ਕੋਸ਼ਿਸ਼! | आपने कर लिया! बहुत अच्छी कोशिश! |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | You got there. It will count next time. | ਤੁਸੀਂ ਪਹੁੰਚ ਗਏ। ਅਗਲੀ ਵਾਰ ਇਹ ਗਿਣਿਆ ਜਾਵੇਗਾ। | आप पहुँच गए। अगली बार यह गिना जाएगा। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Wonderful reading. Come back whenever you like. | ਬਹੁਤ ਸੋਹਣਾ ਪੜ੍ਹਿਆ। ਜਦੋਂ ਜੀ ਕਰੇ, ਫਿਰ ਆਓ। | बहुत सुंदर पढ़ा। जब मन करे, फिर आएँ। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Every round helps. You are doing well; there is no rush. | ਹਰ ਗੇੜ ਮਦਦ ਕਰਦਾ ਹੈ। ਤੁਸੀਂ ਵਧੀਆ ਕਰ ਰਹੇ ਹੋ; ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | हर दौर मदद करता है। आप अच्छा कर रहे हैं; कोई जल्दी नहीं। |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | You are a star! | ਤੁਸੀਂ ਤਾਰੇ ਵਾਂਗ ਚਮਕੇ! | आप तारे की तरह चमके! |
| src/learn/logic.ts (what a game says after an answer and at the end of a round) (NEW DRAFT) | Great trying! Let us play again soon. | ਬਹੁਤ ਵਧੀਆ ਕੋਸ਼ਿਸ਼! ਜਲਦੀ ਫਿਰ ਖੇਡੀਏ। | बहुत अच्छी कोशिश! जल्दी फिर खेलें। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Which letter says "{roman}"? | "{roman}" ਕਿਹੜਾ ਅੱਖਰ ਬੋਲਦਾ ਹੈ? | "{roman}" कौन-सा अक्षर बोलता है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} ({name}) says "{roman}", as in {word} {spelling}, {meaning}. | {letter} ({name}) "{roman}" ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ {word} {spelling}, {meaning}। | {letter} ({name}) "{roman}" बोलता है, जैसे {word} {spelling}, {meaning}। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} ({name}) says "{roman}". | {letter} ({name}) "{roman}" ਬੋਲਦਾ ਹੈ। | {letter} ({name}) "{roman}" बोलता है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} ({name}) says "{roman}": {sound}. | {letter} ({name}) "{roman}" ਬੋਲਦਾ ਹੈ: {sound}। | {letter} ({name}) "{roman}" बोलता है: {sound}। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} is {name} ({roman}). | {letter} ਦਾ ਨਾਮ {name} ({roman}) ਹੈ। | {letter} का नाम {name} ({roman}) है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} is {name}. | {letter} ਦਾ ਨਾਮ {name} ਹੈ। | {letter} का नाम {name} है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {name} is {letter}. | {name} {letter} ਹੈ। | {name} {letter} है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | It says "{roman}". | ਇਹ "{roman}" ਬੋਲਦਾ ਹੈ। | यह "{roman}" बोलता है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Pop the letter {asked} | ਅੱਖਰ {asked} ਫੋੜੋ | अक्षर {asked} फोड़ें |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Which one says "{roman}"? | ਕਿਹੜਾ "{roman}" ਬੋਲਦਾ ਹੈ? | कौन-सा "{roman}" बोलता है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} has {name} and says "{roman}", like {word} ({spelling}, {meaning}). | {letter} ਵਿੱਚ {name} ਹੈ ਅਤੇ ਇਹ "{roman}" ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ {word} ({spelling}, {meaning})। | {letter} में {name} है और यह "{roman}" बोलता है, जैसे {word} ({spelling}, {meaning})। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} says "{roman}" ({name}). | {letter} "{roman}" ਬੋਲਦਾ ਹੈ ({name})। | {letter} "{roman}" बोलता है ({name})। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} with no sign says "{roman}". | ਬਿਨਾਂ ਲਗ ਤੋਂ {letter} "{roman}" ਬੋਲਦਾ ਹੈ। | बिना मात्रा के {letter} "{roman}" बोलता है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | What is this vowel sign called? | ਇਸ ਲਗ ਦਾ ਨਾਮ ਕੀ ਹੈ? | इस मात्रा का नाम क्या है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {letter} has {name}: "{roman}". | {letter} ਵਿੱਚ {name} ਹੈ: "{roman}"। | {letter} में {name} है: "{roman}"। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Which word has {name}? | ਕਿਸ ਸ਼ਬਦ ਵਿੱਚ {name} ਹੈ? | किस शब्द में {name} है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {word} ({roman}, {meaning}) has {name}. | {word} ({roman}, {meaning}) ਵਿੱਚ {name} ਹੈ। | {word} ({roman}, {meaning}) में {name} है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {word} ({roman}) has {name}. | {word} ({roman}) ਵਿੱਚ {name} ਹੈ। | {word} ({roman}) में {name} है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Which word means "{meaning}"? | ਕਿਸ ਸ਼ਬਦ ਦਾ ਅਰਥ "{meaning}" ਹੈ? | किस शब्द का अर्थ "{meaning}" है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {word} ({roman}) means {meaning}. | {word} ({roman}) ਦਾ ਅਰਥ {meaning} ਹੈ। | {word} ({roman}) का अर्थ {meaning} है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | What does this word mean? | ਇਸ ਸ਼ਬਦ ਦਾ ਕੀ ਅਰਥ ਹੈ? | इस शब्द का क्या अर्थ है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {word} is "{roman}": {meaning}. | {word} "{roman}" ਹੈ: {meaning}। | {word} "{roman}" है: {meaning}। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Put the bubbles in order | ਬੁਲਬੁਲੇ ਤਰਤੀਬ ਵਿੱਚ ਰੱਖੋ | बुलबुले क्रम में रखें |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Which sentence means "{meaning}"? | ਕਿਸ ਵਾਕ ਦਾ ਅਰਥ "{meaning}" ਹੈ? | किस वाक्य का अर्थ "{meaning}" है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | {sentence} ({roman}) means "{meaning}" | {sentence} ({roman}) ਦਾ ਅਰਥ "{meaning}" ਹੈ | {sentence} ({roman}) का अर्थ "{meaning}" है |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Which line means "{meaning}"? | ਕਿਸ ਸਤਰ ਦਾ ਅਰਥ "{meaning}" ਹੈ? | किस पंक्ति का अर्थ "{meaning}" है? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | "{sentence}" means "{meaning}". | "{sentence}" ਦਾ ਅਰਥ "{meaning}" ਹੈ। | "{sentence}" का अर्थ "{meaning}" है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Trace over the grey shape with your finger | ਸਲੇਟੀ ਸ਼ਕਲ ਉੱਤੇ ਆਪਣੀ ਉਂਗਲ ਨਾਲ ਲਿਖੋ | धूसर आकार पर अपनी उँगली से लिखें |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Build the word | ਸ਼ਬਦ ਬਣਾਓ | शब्द बनाएँ |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Match each letter to its name | ਹਰ ਅੱਖਰ ਨੂੰ ਉਸ ਦੇ ਨਾਮ ਨਾਲ ਮਿਲਾਓ | हर अक्षर को उसके नाम से मिलाएँ |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Match each vowel sign to its name | ਹਰ ਲਗ ਨੂੰ ਉਸ ਦੇ ਨਾਮ ਨਾਲ ਮਿਲਾਓ | हर मात्रा को उसके नाम से मिलाएँ |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Match each sign to its name | ਹਰ ਚਿੰਨ੍ਹ ਨੂੰ ਉਸ ਦੇ ਨਾਮ ਨਾਲ ਮਿਲਾਓ | हर चिह्न को उसके नाम से मिलाएँ |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Match each word to its meaning | ਹਰ ਸ਼ਬਦ ਨੂੰ ਉਸ ਦੇ ਅਰਥ ਨਾਲ ਮਿਲਾਓ | हर शब्द को उसके अर्थ से मिलाएँ |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Listen, then say it out loud | ਸੁਣੋ, ਫਿਰ ਉੱਚੀ ਬੋਲੋ | सुनें, फिर ज़ोर से बोलें |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Make "{roman}": {letter} + ? | "{roman}" ਬਣਾਓ: {letter} + ? | "{roman}" बनाएँ: {letter} + ? |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Pick the vowel sign | ਲਗ ਚੁਣੋ | मात्रा चुनें |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Review: from an earlier step | ਦੁਹਰਾਈ: ਪਿਛਲੇ ਕਦਮ ਤੋਂ | दोहराई: पिछले कदम से |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Review. {sound} | ਦੁਹਰਾਈ। {sound} | दोहराई। {sound} |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | The sound games use 33 of the 35 letters: ਙ and ਞ are rare and have no everyday word. | ਧੁਨੀਆਂ ਵਾਲੀਆਂ ਖੇਡਾਂ 35 ਵਿੱਚੋਂ 33 ਅੱਖਰ ਵਰਤਦੀਆਂ ਹਨ: ਙ ਅਤੇ ਞ ਘੱਟ ਵਰਤੇ ਜਾਂਦੇ ਹਨ ਅਤੇ ਇਨ੍ਹਾਂ ਦਾ ਕੋਈ ਆਮ ਸ਼ਬਦ ਨਹੀਂ ਹੈ। | ध्वनि वाले खेल 35 में से 33 अक्षर इस्तेमाल करते हैं: ਙ और ਞ कम आते हैं और इनका कोई आम शब्द नहीं है। |
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Step by step: {game} | ਕਦਮ-ਦਰ-ਕਦਮ: {game} | कदम-दर-कदम: {game} |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | s as in "sun" | ਸ, ਜਿਵੇਂ "ਸੇਬ" ਵਿੱਚ | स, जैसे "सेब" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | h as in "hat" | ਹ, ਜਿਵੇਂ "ਹੱਥ" ਵਿੱਚ | ह, जैसे "हाथ" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | k as in "skip" | ਕ, ਜਿਵੇਂ "ਕੰਨ" ਵਿੱਚ | क, जैसे "कान" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | g as in "go" | ਗ, ਜਿਵੇਂ "ਗਾਂ" ਵਿੱਚ | ग, जैसे "गाय" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | ng as in "sing" | ਙ, ਨੱਕ ਵਾਲੀ ਉਹ ਧੁਨੀ ਜੋ "ਰੰਗ" ਵਿੱਚ ਗ ਤੋਂ ਪਹਿਲਾਂ ਆਉਂਦੀ ਹੈ | ङ, नाक वाली वह ध्वनि जो "रंग" में ग से पहले आती है |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | ch as in "chair" | ਚ, ਜਿਵੇਂ "ਚਾਹ" ਵਿੱਚ | च, जैसे "चाय" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | j as in "jam" | ਜ, ਜਿਵੇਂ "ਜਲ" ਵਿੱਚ | ज, जैसे "जल" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | n as in "net" | ਨ, ਜਿਵੇਂ "ਨੱਕ" ਵਿੱਚ | न, जैसे "नाक" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | p as in "spin" | ਪ, ਜਿਵੇਂ "ਪੱਤਾ" ਵਿੱਚ | प, जैसे "पत्ता" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | b as in "bat" | ਬ, ਜਿਵੇਂ "ਬਿੱਲੀ" ਵਿੱਚ | ब, जैसे "बिल्ली" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | m as in "moon" | ਮ, ਜਿਵੇਂ "ਮਾਂ" ਵਿੱਚ | म, जैसे "माँ" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | y as in "yes" | ਯ, ਜਿਵੇਂ "ਯਾਦ" ਵਿੱਚ | य, जैसे "याद" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | l as in "lamp" | ਲ, ਜਿਵੇਂ "ਲਾਲ" ਵਿੱਚ | ल, जैसे "लाल" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | aa as in "father" | ਆ, ਜਿਵੇਂ "ਕਾਰ" ਵਿੱਚ | आ, जैसे "कार" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | i as in "sit" | ਇ, ਜਿਵੇਂ "ਦਿਲ" ਵਿੱਚ | इ, जैसे "दिल" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | ee as in "see" | ਈ, ਜਿਵੇਂ "ਤੀਰ" ਵਿੱਚ | ई, जैसे "तीर" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | u as in "put" | ਉ, ਜਿਵੇਂ "ਗੁੜ" ਵਿੱਚ | उ, जैसे "गुड़" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | oo as in "moon" | ਊ, ਜਿਵੇਂ "ਸੂਈ" ਵਿੱਚ | ऊ, जैसे "सूई" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | e as in "they" | ਏ, ਜਿਵੇਂ "ਮੇਜ਼" ਵਿੱਚ | ए, जैसे "मेज़" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | ai as in "hair" | ਐ, ਜਿਵੇਂ "ਪੈਰ" ਵਿੱਚ | ऐ, जैसे "पैर" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | o as in "go" | ਓ, ਜਿਵੇਂ "ਮੋਰ" ਵਿੱਚ | ओ, जैसे "मोर" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | au as in "saw" | ਔ, ਜਿਵੇਂ "ਕੌਣ" ਵਿੱਚ | औ, जैसे "कौन" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | sh as in "shoe" | ਸ਼, ਜਿਵੇਂ "ਸ਼ੇਰ" ਵਿੱਚ | श, जैसे "शेर" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | z as in "zoo" | ਜ਼, ਜਿਵੇਂ "ਜ਼ਮੀਨ" ਵਿੱਚ | ज़, जैसे "ज़मीन" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | f as in "fan" | ਫ਼, ਜਿਵੇਂ "ਬਰਫ਼" ਵਿੱਚ | फ़, जैसे "बर्फ़" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | a short a, as in "about" | ਛੋਟਾ ਅ, ਜਿਵੇਂ "ਘਰ" ਵਿੱਚ | छोटा अ, जैसे "घर" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | a short "a", as in "about" | ਛੋਟਾ "ਅ", ਜਿਵੇਂ "ਘਰ" ਵਿੱਚ | छोटा "अ", जैसे "घर" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | carries u / oo / o | ਉ, ਊ ਅਤੇ ਓ ਦੀਆਂ ਲਗਾਂ ਲੈਂਦਾ ਹੈ | उ, ऊ और ओ की मात्राएँ लेता है |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | carries a / aa / ai / au | ਅ, ਆ, ਐ ਅਤੇ ਔ ਦੀਆਂ ਲਗਾਂ ਲੈਂਦਾ ਹੈ | अ, आ, ऐ और औ की मात्राएँ लेता है |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | carries i / ee / e | ਇ, ਈ ਅਤੇ ਏ ਦੀਆਂ ਲਗਾਂ ਲੈਂਦੀ ਹੈ | इ, ई और ए की मात्राएँ लेती है |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | kh, a k with a puff of air | ਖ, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ, ਜਿਵੇਂ "ਖੇਤ" ਵਿੱਚ | ख, हवा के झोंके के साथ, जैसे "खेत" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | g with a falling tone (tonal) | ਘ, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ, ਜਿਵੇਂ "ਘਰ" ਵਿੱਚ | ग, गिरते सुर के साथ (हिंदी का घ नहीं) |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | chh, a ch with a puff of air | ਛ, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ, ਜਿਵੇਂ "ਛੱਤ" ਵਿੱਚ | छ, हवा के झोंके के साथ, जैसे "छत" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | j with a falling tone (tonal) | ਝ, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ, ਜਿਵੇਂ "ਝੰਡਾ" ਵਿੱਚ | ज, गिरते सुर के साथ (हिंदी का झ नहीं) |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | ny, a nasal n made near the palate | ਞ, ਤਾਲੂ ਨੇੜੇ ਨੱਕ ਰਾਹੀਂ ਬੋਲਿਆ ਨ | ञ, तालू के पास नाक से बोला न |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | t with the tongue curled back | ਟ, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ, ਜਿਵੇਂ "ਟੋਪੀ" ਵਿੱਚ | ट, जीभ पीछे मोड़कर, जैसे "टोपी" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | curled-back t with a puff of air | ਠ, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ, ਜਿਵੇਂ "ਠੀਕ" ਵਿੱਚ | ठ, जीभ पीछे मोड़कर, हवा के झोंके के साथ, जैसे "ठीक" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | d with the tongue curled back | ਡ, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ, ਜਿਵੇਂ "ਡੱਬਾ" ਵਿੱਚ | ड, जीभ पीछे मोड़कर, जैसे "डिब्बा" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | curled-back d with a falling tone (tonal) | ਢ, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ, ਜਿਵੇਂ "ਢੋਲ" ਵਿੱਚ | ड, जीभ पीछे मोड़कर, गिरते सुर के साथ (हिंदी का ढ नहीं) |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | n with the tongue curled back | ਣ, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ, ਜਿਵੇਂ "ਪਾਣੀ" ਵਿੱਚ | ण, जीभ पीछे मोड़कर |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | t with the tongue on the teeth | ਤ, ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ, ਜਿਵੇਂ "ਤਾਰਾ" ਵਿੱਚ | त, जीभ दाँतों से लगाकर, जैसे "तारा" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | tooth t with a puff of air | ਥ, ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ, ਜਿਵੇਂ "ਥਾਲੀ" ਵਿੱਚ | थ, जीभ दाँतों से लगाकर, हवा के झोंके के साथ, जैसे "थाली" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | d with the tongue on the teeth | ਦ, ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ, ਜਿਵੇਂ "ਦਿਨ" ਵਿੱਚ | द, जीभ दाँतों से लगाकर, जैसे "दिन" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | tooth d with a falling tone (tonal) | ਧ, ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ, ਜਿਵੇਂ "ਧਰਤੀ" ਵਿੱਚ | द, जीभ दाँतों से लगाकर, गिरते सुर के साथ (हिंदी का ध नहीं) |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | ph, a p with a puff of air | ਫ, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ, ਜਿਵੇਂ "ਫਲ" ਵਿੱਚ | फ, हवा के झोंके के साथ, जैसे "फल" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | b with a falling tone (tonal) | ਭ, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ, ਜਿਵੇਂ "ਭਰਾ" ਵਿੱਚ | ब, गिरते सुर के साथ (हिंदी का भ नहीं) |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | r, a light tapped r | ਰ, ਜੀਭ ਦੀ ਹਲਕੀ ਛੋਹ ਨਾਲ, ਜਿਵੇਂ "ਰਾਤ" ਵਿੱਚ | र, जीभ की हल्की छुअन से, जैसे "रात" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | v, softly between v and w | ਵ, ਨਰਮੀ ਨਾਲ, ਜਿਵੇਂ "ਵਾਲ" ਵਿੱਚ | व, नरमी से, जैसे "वन" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | rh, a flapped r with the tongue curled back | ੜ, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ ਝਟਕੇ ਨਾਲ, ਜਿਵੇਂ "ਘੋੜਾ" ਵਿੱਚ | ड़, जीभ पीछे मोड़कर झटके से, जैसे "घोड़ा" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | kh from the back of the throat | ਖ਼, ਗਲੇ ਦੇ ਪਿਛਲੇ ਹਿੱਸੇ ਤੋਂ, ਜਿਵੇਂ "ਖ਼ਬਰ" ਵਿੱਚ | ख़, गले के पिछले हिस्से से, जैसे "ख़बर" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | a soft g from the back of the throat | ਗ਼, ਨਰਮੀ ਨਾਲ, ਗਲੇ ਦੇ ਪਿਛਲੇ ਹਿੱਸੇ ਤੋਂ, ਜਿਵੇਂ "ਬਾਗ਼" ਵਿੱਚ | ग़, नरमी से, गले के पिछले हिस्से से, जैसे "बाग़" में |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | l with the tongue curled back | ਲ਼, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ ਬੋਲਿਆ ਲ | ळ, जीभ पीछे मोड़कर बोला ल |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | A dot at the top right that makes the vowel nasal (through the nose). | ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ ਇੱਕ ਬਿੰਦੀ, ਜਿਸ ਨਾਲ ਆਵਾਜ਼ ਨੱਕ ਰਾਹੀਂ ਨਿਕਲਦੀ ਹੈ। | ऊपर दाईं ओर एक बिंदी, जिससे आवाज़ नाक से निकलती है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | A small curve on top that adds an n or m sound. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਘੇਰਾ, ਜੋ ਨ ਜਾਂ ਮ ਦੀ ਧੁਨੀ ਜੋੜਦਾ ਹੈ। | ऊपर एक छोटा घेरा, जो न या म की ध्वनि जोड़ता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | A small mark on top that doubles the next letter: say it twice as firmly. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਨਿਸ਼ਾਨ, ਜੋ ਅਗਲੇ ਅੱਖਰ ਨੂੰ ਦੂਹਰਾ ਕਰਦਾ ਹੈ: ਉਸ ਨੂੰ ਜ਼ੋਰ ਦੇ ਕੇ ਬੋਲੋ। | ऊपर एक छोटा निशान, जो अगले अक्षर को दोहरा करता है: उसे ज़ोर देकर बोलें। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | A small r joined under a letter, so the two sounds run together, as in "pr". | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਛੋਟਾ ਰ, ਜਿਸ ਨਾਲ ਦੋਵੇਂ ਧੁਨੀਆਂ ਜੁੜ ਜਾਂਦੀਆਂ ਹਨ, ਜਿਵੇਂ "ਪ੍ਰੀਤ" ਵਿੱਚ। | अक्षर के पैर में छोटा र, जिससे दोनों ध्वनियाँ जुड़ जाती हैं, जैसे "प्र" में। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | A small h joined under a letter. It gives the word a tone rather than a clear h sound. | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਛੋਟਾ ਹ। ਇਹ ਸਾਫ਼ ਹ ਦੀ ਥਾਂ ਸ਼ਬਦ ਨੂੰ ਸੁਰ ਦਿੰਦਾ ਹੈ। | अक्षर के पैर में छोटा ह। यह साफ़ ह की जगह शब्द को सुर देता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | A small v joined under a letter. Rare today; found mostly in older and formal words. | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਛੋਟਾ ਵ। ਅੱਜਕੱਲ੍ਹ ਘੱਟ; ਜ਼ਿਆਦਾਤਰ ਪੁਰਾਣੇ ਅਤੇ ਰਸਮੀ ਸ਼ਬਦਾਂ ਵਿੱਚ। | अक्षर के पैर में छोटा व। आजकल कम; ज़्यादातर पुराने और औपचारिक शब्दों में। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | A dot at the foot of a letter changes its sound: ਸ s becomes ਸ਼ sh, ਜ j becomes ਜ਼ z, ਫ ph becomes ਫ਼ f. | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਬਿੰਦੀ ਉਸ ਦੀ ਧੁਨੀ ਬਦਲ ਦਿੰਦੀ ਹੈ: ਸ ਤੋਂ ਸ਼, ਜ ਤੋਂ ਜ਼, ਫ ਤੋਂ ਫ਼। | अक्षर के पैर में बिंदी उसकी ध्वनि बदल देती है: ਸ (स) से ਸ਼ (श), ਜ (ज) से ਜ਼ (ज़), ਫ (फ) से ਫ਼ (फ़)। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | Used only with the vowel signs aunkar, dulainkar and hora. | ਸਿਰਫ਼ ਔਂਕੜ, ਦੁਲੈਂਕੜ ਅਤੇ ਹੋੜੇ ਨਾਲ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। | केवल औंकड़, दुलैंकड़ और होड़ा के साथ इस्तेमाल होता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | On its own it reads as a short "a". | ਇਕੱਲਾ ਇਹ ਛੋਟਾ "ਅ" ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ। | अकेला यह छोटा "अ" पढ़ा जाता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | Used only with the vowel signs sihari, bihari and lavan. | ਸਿਰਫ਼ ਸਿਹਾਰੀ, ਬਿਹਾਰੀ ਅਤੇ ਲਾਂਵ ਨਾਲ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। | केवल सिहारी, बिहारी और लांव के साथ इस्तेमाल होता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | Rare in modern words; the sound is usually written with tippi or bindi instead. | ਅੱਜ ਦੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਘੱਟ ਮਿਲਦਾ ਹੈ; ਇਹ ਧੁਨੀ ਆਮ ਤੌਰ ਤੇ ਟਿੱਪੀ ਜਾਂ ਬਿੰਦੀ ਨਾਲ ਲਿਖੀ ਜਾਂਦੀ ਹੈ। | आज के शब्दों में कम मिलता है; यह ध्वनि आम तौर पर टिप्पी या बिंदी से लिखी जाती है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | Rare in modern words; found mostly in older texts. | ਅੱਜ ਦੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਘੱਟ ਮਿਲਦਾ ਹੈ; ਜ਼ਿਆਦਾਤਰ ਪੁਰਾਣੀਆਂ ਲਿਖਤਾਂ ਵਿੱਚ। | आज के शब्दों में कम मिलता है; ज़्यादातर पुराने लेखों में। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | The dots in the name mean the tongue is curled back. The letter with the same name and no dots is said with the tongue on the teeth. | ਨਾਮ ਦੀਆਂ ਬਿੰਦੀਆਂ ਦਾ ਅਰਥ ਹੈ ਕਿ ਜੀਭ ਪਿੱਛੇ ਮੁੜੀ ਹੋਈ ਹੈ। ਇਸੇ ਨਾਮ ਵਾਲਾ ਬਿਨਾਂ ਬਿੰਦੀਆਂ ਦਾ ਅੱਖਰ ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। | नाम की बिंदियों का अर्थ है कि जीभ पीछे मुड़ी हुई है। इसी नाम वाला बिना बिंदियों का अक्षर जीभ दाँतों से लगाकर बोला जाता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | Never starts a word, so the examples have it in the middle. | ਕਦੇ ਸ਼ਬਦ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਨਹੀਂ ਆਉਂਦਾ, ਇਸ ਲਈ ਮਿਸਾਲਾਂ ਵਿੱਚ ਇਹ ਵਿਚਕਾਰ ਹੈ। | कभी शब्द के शुरू में नहीं आता, इसलिए उदाहरणों में यह बीच में है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | Never starts a word, so the examples have it in the middle or end. | ਕਦੇ ਸ਼ਬਦ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਨਹੀਂ ਆਉਂਦਾ, ਇਸ ਲਈ ਮਿਸਾਲਾਂ ਵਿੱਚ ਇਹ ਵਿਚਕਾਰ ਜਾਂ ਅੰਤ ਵਿੱਚ ਹੈ। | कभी शब्द के शुरू में नहीं आता, इसलिए उदाहरणों में यह बीच में या अंत में है। |
| src/data/gurmukhi.ts (how a letter or sign sounds: in Hindi by the nearest Hindi letter, in Punjabi by a word that has it) (NEW DRAFT) | Not used by every writer; many write ਲ instead. | ਹਰ ਲਿਖਾਰੀ ਇਸ ਨੂੰ ਨਹੀਂ ਵਰਤਦਾ; ਬਹੁਤ ਸਾਰੇ ਇਸ ਦੀ ਥਾਂ ਲ ਲਿਖਦੇ ਹਨ। | हर लेखक इसे इस्तेमाल नहीं करता; बहुत से इसकी जगह ਲ लिखते हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Say the sound to yourself, then look at the whole shape of each letter before you tap. | ਧੁਨੀ ਆਪਣੇ ਮਨ ਵਿੱਚ ਬੋਲੋ, ਫਿਰ ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਹਰ ਅੱਖਰ ਦੀ ਪੂਰੀ ਸ਼ਕਲ ਵੇਖੋ। | ध्वनि मन में बोलें, फिर दबाने से पहले हर अक्षर का पूरा आकार देखें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Look where the sign sits: before the letter, after it, on top or underneath. | ਵੇਖੋ ਲਗ ਕਿੱਥੇ ਹੈ: ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ, ਬਾਅਦ, ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ। | देखें मात्रा कहाँ है: अक्षर से पहले, बाद में, ऊपर या नीचे। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Look closely at the top of each word, and just under it, for the small marks. | ਛੋਟੇ ਨਿਸ਼ਾਨਾਂ ਲਈ ਹਰ ਸ਼ਬਦ ਦੇ ਉੱਪਰ ਅਤੇ ਠੀਕ ਹੇਠਾਂ ਧਿਆਨ ਨਾਲ ਵੇਖੋ। | छोटे निशानों के लिए हर शब्द के ऊपर और ठीक नीचे ध्यान से देखें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Read it one letter at a time, from left to right. There is no hurry. | ਖੱਬੇ ਤੋਂ ਸੱਜੇ, ਇੱਕ-ਇੱਕ ਅੱਖਰ ਕਰਕੇ ਪੜ੍ਹੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | बाएँ से दाएँ, एक-एक अक्षर करके पढ़ें। कोई जल्दी नहीं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Read the question again slowly. There is no hurry. | ਸਵਾਲ ਫਿਰ ਹੌਲੀ ਪੜ੍ਹੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | सवाल फिर धीरे पढ़ें। कोई जल्दी नहीं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Good try! Let us look together. | ਚੰਗੀ ਕੋਸ਼ਿਸ਼! ਆਓ ਇਕੱਠੇ ਵੇਖੀਏ। | अच्छी कोशिश! आइए साथ देखें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | You are learning fast! | ਤੁਸੀਂ ਤੇਜ਼ੀ ਨਾਲ ਸਿੱਖ ਰਹੇ ਹੋ! | आप तेज़ी से सीख रहे हैं! |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Oops is how we learn! | ਗ਼ਲਤੀ ਤੋਂ ਹੀ ਅਸੀਂ ਸਿੱਖਦੇ ਹਾਂ! | गलती से ही हम सीखते हैं! |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Take your time. Every try helps. | ਆਰਾਮ ਨਾਲ ਕਰੋ। ਹਰ ਕੋਸ਼ਿਸ਼ ਮਦਦ ਕਰਦੀ ਹੈ। | आराम से करें। हर कोशिश मदद करती है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | You are doing well. | ਤੁਸੀਂ ਵਧੀਆ ਕਰ ਰਹੇ ਹੋ। | आप अच्छा कर रहे हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | There is no hurry at all. | ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ ਹੈ। | कोई जल्दी नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Mistakes are how we learn. | ਗ਼ਲਤੀਆਂ ਤੋਂ ਹੀ ਅਸੀਂ ਸਿੱਖਦੇ ਹਾਂ। | गलतियों से ही हम सीखते हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Good try. You are getting closer. | ਚੰਗੀ ਕੋਸ਼ਿਸ਼। ਤੁਸੀਂ ਨੇੜੇ ਪਹੁੰਚ ਰਹੇ ਹੋ। | अच्छी कोशिश। आप पास पहुँच रहे हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Keep going. These two catch everyone out. | ਲੱਗੇ ਰਹੋ। ਇਹ ਦੋਵੇਂ ਸਭ ਨੂੰ ਉਲਝਾ ਦਿੰਦੇ ਹਨ। | लगे रहें। ये दोनों सबको उलझा देते हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | That one is {letter}, {name}. | ਇਹ {letter} ਹੈ, {name}। | यह {letter} है, {name}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | It says {sound}. | ਇਸ ਦੀ ਧੁਨੀ: {sound}। | इसकी ध्वनि: {sound}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | It {sound}. | ਇਹ {sound}। | यह {sound}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | That one has no vowel sign, so it has a short a. | ਇਸ ਉੱਤੇ ਕੋਈ ਲਗ ਨਹੀਂ, ਇਸ ਲਈ ਇਸ ਵਿੱਚ ਛੋਟਾ ਅ ਹੈ। | इस पर कोई मात्रा नहीं, इसलिए इसमें छोटा अ है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | That one has {name} ({letter}): {sound}. | ਇਸ ਵਿੱਚ {name} ({letter}) ਹੈ: {sound}। | इसमें {name} ({letter}) है: {sound}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | That one has {name}. | ਇਸ ਵਿੱਚ {name} ਹੈ। | इसमें {name} है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | That is a different letter. | ਇਹ ਵੱਖਰਾ ਅੱਖਰ ਹੈ। | यह अलग अक्षर है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | That one has a different vowel sign. | ਇਸ ਉੱਤੇ ਵੱਖਰੀ ਲਗ ਹੈ। | इस पर अलग मात्रा है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | that sign | ਉਹ ਚਿੰਨ੍ਹ | वह चिह्न |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {word} does not have {what}. | {word} ਵਿੱਚ {what} ਨਹੀਂ ਹੈ। | {word} में {what} नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | That word does not have {what}. | ਉਸ ਸ਼ਬਦ ਵਿੱਚ {what} ਨਹੀਂ ਹੈ। | उस शब्द में {what} नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | It has {name}. | ਇਸ ਵਿੱਚ {name} ਹੈ। | इसमें {name} है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {word} means "{meaning}". | {word} ਦਾ ਅਰਥ "{meaning}" ਹੈ। | {word} का अर्थ "{meaning}" है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {word} is a different word. | {word} ਵੱਖਰਾ ਸ਼ਬਦ ਹੈ। | {word} अलग शब्द है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | "{given}" is not the one. | "{given}" ਸਹੀ ਨਹੀਂ ਹੈ। | "{given}" सही नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Here it is. | ਇਹ ਰਿਹਾ। | यह रहा। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Here it is: {answer}. | ਇਹ ਰਿਹਾ: {answer}। | यह रहा: {answer}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Now build it yourself. | ਹੁਣ ਇਸ ਨੂੰ ਆਪ ਬਣਾਓ। | अब इसे खुद बनाएँ। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {word} does not come first. | {word} ਪਹਿਲਾਂ ਨਹੀਂ ਆਉਂਦਾ। | {word} पहले नहीं आता। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {word} does not come next. | {word} ਇਸ ਤੋਂ ਬਾਅਦ ਨਹੀਂ ਆਉਂਦਾ। | {word} इसके बाद नहीं आता। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Something else comes first. | ਪਹਿਲਾਂ ਕੁਝ ਹੋਰ ਆਉਂਦਾ ਹੈ। | पहले कुछ और आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Something else comes next. | ਇਸ ਤੋਂ ਬਾਅਦ ਕੁਝ ਹੋਰ ਆਉਂਦਾ ਹੈ। | इसके बाद कुछ और आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Read the line above the bubbles, then find the word that comes first. | ਬੁਲਬੁਲਿਆਂ ਤੋਂ ਉੱਪਰਲੀ ਸਤਰ ਪੜ੍ਹੋ, ਫਿਰ ਉਹ ਸ਼ਬਦ ਲੱਭੋ ਜੋ ਪਹਿਲਾਂ ਆਉਂਦਾ ਹੈ। | बुलबुलों के ऊपर की पंक्ति पढ़ें, फिर वह शब्द ढूँढें जो पहले आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Read the line above the bubbles, then find the word that comes next. | ਬੁਲਬੁਲਿਆਂ ਤੋਂ ਉੱਪਰਲੀ ਸਤਰ ਪੜ੍ਹੋ, ਫਿਰ ਉਹ ਸ਼ਬਦ ਲੱਭੋ ਜੋ ਅੱਗੇ ਆਉਂਦਾ ਹੈ। | बुलबुलों के ऊपर की पंक्ति पढ़ें, फिर वह शब्द ढूँढें जो आगे आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Say the word slowly, one sound at a time. Which sound comes next? | ਸ਼ਬਦ ਹੌਲੀ ਬੋਲੋ, ਇੱਕ-ਇੱਕ ਧੁਨੀ ਕਰਕੇ। ਅੱਗੇ ਕਿਹੜੀ ਧੁਨੀ ਆਉਂਦੀ ਹੈ? | शब्द धीरे बोलें, एक-एक ध्वनि करके। आगे कौन-सी ध्वनि आती है? |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | "{given}" goes with {letter}, not with {other}. | "{given}" {letter} ਨਾਲ ਜੁੜਦਾ ਹੈ, {other} ਨਾਲ ਨਹੀਂ। | "{given}" {letter} के साथ जुड़ता है, {other} के साथ नहीं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Look at the one on the left, say it to yourself, then find its partner. | ਖੱਬੇ ਵਾਲੇ ਨੂੰ ਵੇਖੋ, ਮਨ ਵਿੱਚ ਬੋਲੋ, ਫਿਰ ਉਸ ਦਾ ਜੋੜੀਦਾਰ ਲੱਭੋ। | बाईं ओर वाले को देखें, मन में बोलें, फिर उसका जोड़ीदार ढूँढें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {letter} goes with "{given}". | {letter} "{given}" ਨਾਲ ਜੁੜਦਾ ਹੈ। | {letter} "{given}" के साथ जुड़ता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Tap them both. | ਦੋਵਾਂ ਨੂੰ ਦਬਾਓ। | दोनों को दबाएँ। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Find the letter with no vowel sign | ਬਿਨਾਂ ਲਗ ਵਾਲਾ ਅੱਖਰ ਲੱਭੋ | बिना मात्रा वाला अक्षर ढूँढें |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Find {asked} | {asked} ਲੱਭੋ | {asked} ढूँढें |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Find {asked} ({roman}) | {asked} ({roman}) ਲੱਭੋ | {asked} ({roman}) ढूँढें |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {letter} is {name}, as in {word} ({spelling}, {meaning}). | {letter} {name} ਹੈ, ਜਿਵੇਂ {word} ({spelling}, {meaning})। | {letter} {name} है, जैसे {word} ({spelling}, {meaning})। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Nothing to practise right now. When a letter or sign trips you up, it will wait for you here. | ਇਸ ਵੇਲੇ ਅਭਿਆਸ ਲਈ ਕੁਝ ਨਹੀਂ। ਜਦੋਂ ਕੋਈ ਅੱਖਰ ਜਾਂ ਲਗ ਔਖੀ ਲੱਗੇ, ਉਹ ਇੱਥੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰੇਗੀ। | अभी अभ्यास के लिए कुछ नहीं। जब कोई अक्षर या मात्रा कठिन लगे, वह यहाँ आपका इंतज़ार करेगी। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | One letter or sign you found tricky. | ਇੱਕ ਅੱਖਰ ਜਾਂ ਲਗ ਜੋ ਤੁਹਾਨੂੰ ਔਖੀ ਲੱਗੀ। | एक अक्षर या मात्रा जो आपको कठिन लगी। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | {n} letters and signs you found tricky. | {n} ਅੱਖਰ ਅਤੇ ਲਗਾਂ ਜੋ ਤੁਹਾਨੂੰ ਔਖੇ ਲੱਗੇ। | {n} अक्षर और मात्राएँ जो आपको कठिन लगे। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Each one is shown next to the ones it is easy to mix up with. | ਹਰ ਇੱਕ ਉਨ੍ਹਾਂ ਦੇ ਨਾਲ ਦਿਖਾਇਆ ਗਿਆ ਹੈ ਜਿਨ੍ਹਾਂ ਨਾਲ ਉਹ ਰਲ ਜਾਂਦਾ ਹੈ। | हर एक उनके साथ दिखाया गया है जिनसे वह मिल जाता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters are in src/learn/lessonText.ts) (NEW DRAFT) | Get one right and it moves off the list. | ਇੱਕ ਸਹੀ ਕਰੋ ਤਾਂ ਉਹ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟ ਜਾਂਦਾ ਹੈ। | एक सही करें तो वह सूची से हट जाता है। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Every game changes by itself as you play. Do well and it gets harder: quicker bubbles, more to choose from, look-alikes, then no help. Find it hard and it gets easier again. A good round brings one new letter or word in; when the game asks, Yes brings in more. | ਹਰ ਖੇਡ ਖੇਡਦਿਆਂ ਆਪਣੇ ਆਪ ਬਦਲਦੀ ਹੈ। ਚੰਗਾ ਕਰੋ ਤਾਂ ਔਖੀ ਹੁੰਦੀ ਹੈ: ਤੇਜ਼ ਬੁਲਬੁਲੇ, ਚੁਣਨ ਲਈ ਵੱਧ, ਮਿਲਦੇ-ਜੁਲਦੇ ਅੱਖਰ, ਫਿਰ ਕੋਈ ਮਦਦ ਨਹੀਂ। ਔਖੀ ਲੱਗੇ ਤਾਂ ਫਿਰ ਸੌਖੀ ਹੋ ਜਾਂਦੀ ਹੈ। ਚੰਗਾ ਗੇੜ ਇੱਕ ਨਵਾਂ ਅੱਖਰ ਜਾਂ ਸ਼ਬਦ ਲਿਆਉਂਦਾ ਹੈ; ਜਦੋਂ ਖੇਡ ਪੁੱਛੇ, ਹਾਂ ਕਹਿਣ ਨਾਲ ਹੋਰ ਆਉਂਦੇ ਹਨ। | हर खेल खेलते हुए अपने आप बदलता है। अच्छा करें तो कठिन होता है: तेज़ बुलबुले, चुनने के लिए ज़्यादा, मिलते-जुलते अक्षर, फिर कोई मदद नहीं। कठिन लगे तो फिर आसान हो जाता है। अच्छा दौर एक नया अक्षर या शब्द लाता है; जब खेल पूछे, हाँ कहने से और आते हैं। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Finished rounds | ਪੂਰੇ ਕੀਤੇ ਗੇੜ | पूरे किए दौर |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | No finished rounds yet. Finish any round and it is listed here. | ਅਜੇ ਕੋਈ ਗੇੜ ਪੂਰਾ ਨਹੀਂ ਹੋਇਆ। ਕੋਈ ਵੀ ਗੇੜ ਪੂਰਾ ਕਰੋ, ਉਹ ਇੱਥੇ ਦਿਸੇਗਾ। | अभी कोई दौर पूरा नहीं हुआ। कोई भी दौर पूरा करें, वह यहाँ दिखेगा। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | finished | ਪੂਰਾ | पूरा |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {right} of {total} | {total} ਵਿੱਚੋਂ {right} | {total} में से {right} |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | You have reached the top level here. | ਤੁਸੀਂ ਇੱਥੇ ਸਭ ਤੋਂ ਉੱਪਰਲੇ ਪੱਧਰ ਤੇ ਪਹੁੰਚ ਗਏ ਹੋ। | आप यहाँ सबसे ऊपर के स्तर पर पहुँच गए हैं। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | You chose to keep practising here; you will be asked again later. | ਤੁਸੀਂ ਇੱਥੇ ਹੀ ਅਭਿਆਸ ਜਾਰੀ ਰੱਖਣਾ ਚੁਣਿਆ; ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਪੁੱਛਿਆ ਜਾਵੇਗਾ। | आपने यहीं अभ्यास जारी रखना चुना; बाद में फिर पूछा जाएगा। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {item}: mastered | {item}: ਪੱਕਾ | {item}: पक्का |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {item}: {percent} percent | {item}: {percent} ਪ੍ਰਤੀਸ਼ਤ | {item}: {percent} प्रतिशत |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Levels and steps | ਪੱਧਰ ਅਤੇ ਕਦਮ | स्तर और कदम |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | These scores are kept on this phone unless you save online. | ਇਹ ਅੰਕ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦੇ ਹਨ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ। | ये अंक इसी फ़ोन में रहते हैं, जब तक आप ऑनलाइन न सहेजें। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Start the games' scores again from the beginning and clear the finished rounds? Your levels and the course are not changed. | ਕੀ ਖੇਡਾਂ ਦੇ ਅੰਕ ਮੁੱਢ ਤੋਂ ਸ਼ੁਰੂ ਕਰਨੇ ਅਤੇ ਪੂਰੇ ਕੀਤੇ ਗੇੜ ਮਿਟਾਉਣੇ ਹਨ? ਤੁਹਾਡੇ ਪੱਧਰ ਅਤੇ ਕੋਰਸ ਨਹੀਂ ਬਦਲਦੇ। | क्या खेलों के अंक शुरू से शुरू करने और पूरे किए दौर मिटाने हैं? आपके स्तर और कोर्स नहीं बदलते। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Yes, start again | ਹਾਂ, ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ | हाँ, फिर से शुरू करें |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Keep my scores | ਮੇਰੇ ਅੰਕ ਰੱਖੋ | मेरे अंक रखें |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Start the scores again | ਅੰਕ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ | अंक फिर से शुरू करें |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | fewer bubbles, slow and calm, with a hint after the first try | ਘੱਟ ਬੁਲਬੁਲੇ, ਹੌਲੀ ਅਤੇ ਸ਼ਾਂਤ, ਪਹਿਲੀ ਕੋਸ਼ਿਸ਼ ਤੋਂ ਬਾਅਦ ਇੱਕ ਸੰਕੇਤ | कम बुलबुले, धीमा और शांत, पहली कोशिश के बाद एक संकेत |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | the usual game, with hints when you want them | ਆਮ ਖੇਡ, ਜਦੋਂ ਚਾਹੋ ਸੰਕੇਤ | आम खेल, जब चाहें संकेत |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | quicker bubbles, one more to choose from, and a look-alike among them | ਤੇਜ਼ ਬੁਲਬੁਲੇ, ਚੁਣਨ ਲਈ ਇੱਕ ਹੋਰ, ਅਤੇ ਉਨ੍ਹਾਂ ਵਿੱਚ ਇੱਕ ਮਿਲਦਾ-ਜੁਲਦਾ | तेज़ बुलबुले, चुनने के लिए एक और, और उनमें एक मिलता-जुलता |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | more look-alikes, fewer hints, and a fainter shape to trace | ਵੱਧ ਮਿਲਦੇ-ਜੁਲਦੇ, ਘੱਟ ਸੰਕੇਤ, ਅਤੇ ਲਿਖਣ ਲਈ ਹਲਕੀ ਸ਼ਕਲ | ज़्यादा मिलते-जुलते, कम संकेत, और लिखने के लिए हल्का आकार |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | the most bubbles, the trickiest look-alikes, and no help at all | ਸਭ ਤੋਂ ਵੱਧ ਬੁਲਬੁਲੇ, ਸਭ ਤੋਂ ਔਖੇ ਮਿਲਦੇ-ਜੁਲਦੇ, ਅਤੇ ਕੋਈ ਮਦਦ ਨਹੀਂ | सबसे ज़्यादा बुलबुले, सबसे कठिन मिलते-जुलते, और कोई मदद नहीं |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Not started yet. | ਅਜੇ ਸ਼ੁਰੂ ਨਹੀਂ ਕੀਤੀ। | अभी शुरू नहीं किया। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | 1 answer right at the first try. | ਪਹਿਲੀ ਕੋਸ਼ਿਸ਼ ਵਿੱਚ 1 ਜਵਾਬ ਸਹੀ। | पहली कोशिश में 1 जवाब सही। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {n} answers right at the first try. | ਪਹਿਲੀ ਕੋਸ਼ਿਸ਼ ਵਿੱਚ {n} ਜਵਾਬ ਸਹੀ। | पहली कोशिश में {n} जवाब सही। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Also played in the step-by-step course ({tier}). | ਕਦਮ-ਦਰ-ਕਦਮ ਕੋਰਸ ਵਿੱਚ ਵੀ ਖੇਡੀ ({tier})। | कदम-दर-कदम कोर्स में भी खेला ({tier})। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Played in the step-by-step course: {tier}. | ਕਦਮ-ਦਰ-ਕਦਮ ਕੋਰਸ ਵਿੱਚ ਖੇਡੀ: {tier}। | कदम-दर-कदम कोर्स में खेला: {tier}। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Free play here starts at {tier}. | ਇੱਥੇ ਖੁੱਲ੍ਹੀ ਖੇਡ {tier} ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | यहाँ खुला खेल {tier} से शुरू होता है। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Level up! | ਅਗਲਾ ਪੱਧਰ! | अगला स्तर! |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | You are on {tier} now: {about}. | ਹੁਣ ਤੁਸੀਂ {tier} ਉੱਤੇ ਹੋ: {about}। | अब आप {tier} पर हैं: {about}। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Let us make it a little easier for a while. | ਆਓ ਕੁਝ ਦੇਰ ਲਈ ਇਸ ਨੂੰ ਥੋੜ੍ਹਾ ਸੌਖਾ ਕਰੀਏ। | आइए कुछ देर के लिए इसे थोड़ा आसान करें। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {items} is mastered. | {items} ਪੱਕਾ ਹੋ ਗਿਆ। | {items} पक्का हो गया। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {items} are mastered. | {items} ਪੱਕੇ ਹੋ ਗਏ। | {items} पक्के हो गए। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | New for you: {items}. | ਤੁਹਾਡੇ ਲਈ ਨਵਾਂ: {items}। | आपके लिए नया: {items}। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | It will come up from now on. | ਹੁਣ ਤੋਂ ਇਹ ਵੀ ਆਵੇਗਾ। | अब से यह भी आएगा। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | They will come up from now on. | ਹੁਣ ਤੋਂ ਇਹ ਵੀ ਆਉਣਗੇ। | अब से ये भी आएँगे। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | You have opened everything in this game. | ਤੁਸੀਂ ਇਸ ਖੇਡ ਵਿੱਚ ਸਭ ਕੁਝ ਖੋਲ੍ਹ ਲਿਆ ਹੈ। | आपने इस खेल में सब कुछ खोल लिया है। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {items} needs a little more practice, so it is back in the mix. | {items} ਨੂੰ ਥੋੜ੍ਹਾ ਹੋਰ ਅਭਿਆਸ ਚਾਹੀਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਫਿਰ ਆਵੇਗਾ। | {items} को थोड़ा और अभ्यास चाहिए, इसलिए यह फिर आएगा। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | {items} need a little more practice, so they are back in the mix. | {items} ਨੂੰ ਥੋੜ੍ਹਾ ਹੋਰ ਅਭਿਆਸ ਚਾਹੀਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਫਿਰ ਆਉਣਗੇ। | {items} को थोड़ा और अभ्यास चाहिए, इसलिए ये फिर आएँगे। |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Placement check | ਪੱਧਰ ਦੀ ਜਾਂਚ | स्तर की जाँच |
| src/learn/pages/progress.tsx, src/learn/adapt.ts (My progress, and what the games say when they get harder or easier) (NEW DRAFT) | Letter practice | ਅੱਖਰਾਂ ਦਾ ਅਭਿਆਸ | अक्षरों का अभ्यास |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | What is Gurmukhi? | ਗੁਰਮੁਖੀ ਕੀ ਹੈ? | गुरमुखी क्या है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | The letters Punjabi is written in, and how to read them. | ਉਹ ਅੱਖਰ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਪੰਜਾਬੀ ਲਿਖੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਉਨ੍ਹਾਂ ਨੂੰ ਕਿਵੇਂ ਪੜ੍ਹਨਾ ਹੈ। | वे अक्षर जिनमें पंजाबी लिखी जाती है, और उन्हें कैसे पढ़ना है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Ura, Aira, Eri | ਊੜਾ, ਐੜਾ, ਈੜੀ | ऊड़ा, ऐड़ा, ईड़ी |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | The three letters that carry vowel sounds. | ਉਹ ਤਿੰਨ ਅੱਖਰ ਜਿਨ੍ਹਾਂ ਨਾਲ ਸਵਰ ਬਣਦੇ ਹਨ। | वे तीन अक्षर जिनसे स्वर बनते हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Letters, row {n} | ਅੱਖਰ, ਕਤਾਰ {n} | अक्षर, पंक्ति {n} |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Row 1: the three vowel carriers you know, then ਸ (s) and ਹ (h). | ਕਤਾਰ 1: ਤਿੰਨ ਸਵਰ ਅੱਖਰ ਜੋ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ, ਫਿਰ ਸ ਅਤੇ ਹ। | पंक्ति 1: तीन स्वर अक्षर जो आप जानते हैं, फिर ਸ (स) और ਹ (ह)। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Row 2: sounds made at the back of the mouth, like k and g. | ਕਤਾਰ 2: ਮੂੰਹ ਦੇ ਪਿਛਲੇ ਹਿੱਸੇ ਤੋਂ ਬੋਲੀਆਂ ਧੁਨੀਆਂ, ਜਿਵੇਂ ਕ ਅਤੇ ਗ। | पंक्ति 2: मुँह के पिछले हिस्से से बोली ध्वनियाँ, जैसे क और ग। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Row 3: sounds made with the middle of the tongue, like ch and j. | ਕਤਾਰ 3: ਜੀਭ ਦੇ ਵਿਚਕਾਰਲੇ ਹਿੱਸੇ ਨਾਲ ਬੋਲੀਆਂ ਧੁਨੀਆਂ, ਜਿਵੇਂ ਚ ਅਤੇ ਜ। | पंक्ति 3: जीभ के बीच के हिस्से से बोली ध्वनियाँ, जैसे च और ज। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Row 4: sounds made with the tongue curled back to touch the roof of the mouth. | ਕਤਾਰ 4: ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ ਤਾਲੂ ਨਾਲ ਲਾ ਕੇ ਬੋਲੀਆਂ ਧੁਨੀਆਂ। | पंक्ति 4: जीभ पीछे मोड़कर तालू से लगाकर बोली ध्वनियाँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Row 5: sounds made with the tongue against the top teeth. | ਕਤਾਰ 5: ਜੀਭ ਉੱਪਰਲੇ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ ਬੋਲੀਆਂ ਧੁਨੀਆਂ। | पंक्ति 5: जीभ ऊपर के दाँतों से लगाकर बोली ध्वनियाँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Row 6: sounds made with the lips, like p, b and m. | ਕਤਾਰ 6: ਬੁੱਲ੍ਹਾਂ ਨਾਲ ਬੋਲੀਆਂ ਧੁਨੀਆਂ, ਜਿਵੇਂ ਪ, ਬ ਅਤੇ ਮ। | पंक्ति 6: होंठों से बोली ध्वनियाँ, जैसे प, ब और म। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Row 7: the last five letters. After this you know all 35. | ਕਤਾਰ 7: ਆਖ਼ਰੀ ਪੰਜ ਅੱਖਰ। ਇਸ ਤੋਂ ਬਾਅਦ ਤੁਸੀਂ ਸਾਰੇ 35 ਜਾਣਦੇ ਹੋ। | पंक्ति 7: आख़िरी पाँच अक्षर। इसके बाद आप सारे 35 जानते हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | No sign (mukta) | ਕੋਈ ਲਗ ਨਹੀਂ (ਮੁਕਤਾ) | कोई मात्रा नहीं (मुक्ता) |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Every letter has a short "a" of its own. | ਹਰ ਅੱਖਰ ਵਿੱਚ ਆਪਣਾ ਛੋਟਾ "ਅ" ਹੁੰਦਾ ਹੈ। | हर अक्षर में अपना छोटा "अ" होता है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Kanna ਾ | ਕੰਨਾ ਾ | कन्ना ਾ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A standing line after the letter: aa. | ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਖੜ੍ਹੀ ਲਕੀਰ: ਆ। | अक्षर के बाद खड़ी रेखा: आ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Sihari ਿ | ਸਿਹਾਰੀ ਿ | सिहारी ਿ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Written before the letter, said after it: i. | ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ ਲਿਖੀ, ਬਾਅਦ ਵਿੱਚ ਬੋਲੀ ਜਾਂਦੀ ਹੈ: ਇ। | अक्षर से पहले लिखी, बाद में बोली जाती है: इ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Bihari ੀ | ਬਿਹਾਰੀ ੀ | बिहारी ੀ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A hooked line after the letter: ee. | ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਮੁੜੀ ਹੋਈ ਲਕੀਰ: ਈ। | अक्षर के बाद मुड़ी हुई रेखा: ई। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Aunkar ੁ | ਔਂਕੜ ੁ | औंकड़ ੁ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | One small hook under the letter: u. | ਅੱਖਰ ਹੇਠਾਂ ਇੱਕ ਛੋਟੀ ਕੁੰਡੀ: ਉ। | अक्षर के नीचे एक छोटी कुंडी: उ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Dulainkar ੂ | ਦੁਲੈਂਕੜ ੂ | दुलैंकड़ ੂ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Two small hooks under the letter: oo. | ਅੱਖਰ ਹੇਠਾਂ ਦੋ ਛੋਟੀਆਂ ਕੁੰਡੀਆਂ: ਊ। | अक्षर के नीचे दो छोटी कुंडियाँ: ऊ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Lavan ੇ | ਲਾਂਵ ੇ | लांव ੇ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | One stroke on top: e. | ਉੱਪਰ ਇੱਕ ਲਕੀਰ: ਏ। | ऊपर एक रेखा: ए। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Dulavan ੈ | ਦੁਲਾਂਵ ੈ | दुलांव ੈ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Two strokes on top: ai. | ਉੱਪਰ ਦੋ ਲਕੀਰਾਂ: ਐ। | ऊपर दो रेखाएँ: ऐ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Hora ੋ | ਹੋੜਾ ੋ | होड़ा ੋ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A curl on top: o. | ਉੱਪਰ ਇੱਕ ਘੁੰਡੀ: ਓ। | ऊपर एक घुंडी: ओ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Kanaura ੌ | ਕਨੌੜਾ ੌ | कनौड़ा ੌ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A double curl on top: au. | ਉੱਪਰ ਦੂਹਰੀ ਘੁੰਡੀ: ਔ। | ऊपर दोहरी घुंडी: औ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Bindi ਂ | ਬਿੰਦੀ ਂ | बिंदी ਂ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A dot on top: the sound goes through the nose. | ਉੱਪਰ ਇੱਕ ਬਿੰਦੀ: ਆਵਾਜ਼ ਨੱਕ ਰਾਹੀਂ ਨਿਕਲਦੀ ਹੈ। | ऊपर एक बिंदी: आवाज़ नाक से निकलती है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Tippi ੰ | ਟਿੱਪੀ ੰ | टिप्पी ੰ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A small curve on top: adds n or m. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਘੇਰਾ: ਨ ਜਾਂ ਮ ਜੋੜਦਾ ਹੈ। | ऊपर एक छोटा घेरा: न या म जोड़ता है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Addak ੱ | ਅੱਧਕ ੱ | अद्धक ੱ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A small mark on top: say the next letter twice. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਨਿਸ਼ਾਨ: ਅਗਲਾ ਅੱਖਰ ਦੂਹਰਾ ਬੋਲੋ। | ऊपर एक छोटा निशान: अगला अक्षर दोहरा बोलें। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Pairin letters | ਪੈਰੀਂ ਅੱਖਰ | पैरीं अक्षर |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Small letters joined at the foot. | ਪੈਰ ਵਿੱਚ ਜੁੜੇ ਛੋਟੇ ਅੱਖਰ। | पैर में जुड़े छोटे अक्षर। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Joining letters into words | ਅੱਖਰ ਜੋੜ ਕੇ ਸ਼ਬਦ ਬਣਾਉਣਾ | अक्षर जोड़कर शब्द बनाना |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Read a word one letter-and-sign at a time. | ਸ਼ਬਦ ਨੂੰ ਇੱਕ-ਇੱਕ ਅੱਖਰ ਅਤੇ ਲਗ ਕਰਕੇ ਪੜ੍ਹੋ। | शब्द को एक-एक अक्षर और मात्रा करके पढ़ें। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Short everyday words | ਛੋਟੇ ਆਮ ਸ਼ਬਦ | छोटे आम शब्द |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Read common words and say what they mean. | ਆਮ ਸ਼ਬਦ ਪੜ੍ਹੋ ਅਤੇ ਉਨ੍ਹਾਂ ਦਾ ਅਰਥ ਦੱਸੋ। | आम शब्द पढ़ें और उनका अर्थ बताएँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Gurbani words | ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦ | गुरबाणी के शब्द |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Waheguru and other words from Gurbani. | ਵਾਹਿਗੁਰੂ ਅਤੇ ਗੁਰਬਾਣੀ ਦੇ ਹੋਰ ਸ਼ਬਦ। | वाहेगुरु और गुरबाणी के और शब्द। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Mool Mantar, word by word | ਮੂਲ ਮੰਤਰ, ਸ਼ਬਦ-ਦਰ-ਸ਼ਬਦ | मूल मंत्र, शब्द-दर-शब्द |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | The first lines of the Guru Granth Sahib. | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਦੀਆਂ ਪਹਿਲੀਆਂ ਪੰਕਤੀਆਂ। | गुरु ग्रंथ साहिब की पहली पंक्तियाँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Which way is Gurmukhi read? | ਗੁਰਮੁਖੀ ਕਿਸ ਪਾਸੇ ਤੋਂ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ? | गुरमुखी किस ओर से पढ़ी जाती है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Left to right | ਖੱਬੇ ਤੋਂ ਸੱਜੇ | बाएँ से दाएँ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Right to left | ਸੱਜੇ ਤੋਂ ਖੱਬੇ | दाएँ से बाएँ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Top to bottom | ਉੱਪਰ ਤੋਂ ਹੇਠਾਂ | ऊपर से नीचे |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Gurmukhi is read from left to right, like English. | ਗੁਰਮੁਖੀ ਖੱਬੇ ਤੋਂ ਸੱਜੇ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ, ਜਿਵੇਂ ਅੰਗਰੇਜ਼ੀ। | गुरमुखी बाएँ से दाएँ पढ़ी जाती है, जैसे हिंदी और अंग्रेज़ी। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | How many main letters are there? | ਮੁੱਖ ਅੱਖਰ ਕਿੰਨੇ ਹਨ? | मुख्य अक्षर कितने हैं? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | There are 35 main letters. | 35 ਮੁੱਖ ਅੱਖਰ ਹਨ। | 35 मुख्य अक्षर हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | What joins the letters of a word? | ਸ਼ਬਦ ਦੇ ਅੱਖਰਾਂ ਨੂੰ ਕੀ ਜੋੜਦਾ ਹੈ? | शब्द के अक्षरों को क्या जोड़ता है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | The line along the top | ਉੱਪਰਲੀ ਲਕੀਰ | ऊपर की रेखा |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A dot between them | ਵਿਚਕਾਰ ਇੱਕ ਬਿੰਦੀ | बीच में एक बिंदी |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Nothing at all | ਕੁਝ ਵੀ ਨਹੀਂ | कुछ भी नहीं |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | The top lines of the letters join into one line. | ਅੱਖਰਾਂ ਦੀਆਂ ਉੱਪਰਲੀਆਂ ਲਕੀਰਾਂ ਮਿਲ ਕੇ ਇੱਕ ਲਕੀਰ ਬਣ ਜਾਂਦੀਆਂ ਹਨ। | अक्षरों की ऊपर की रेखाएँ मिलकर एक रेखा बन जाती हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | What does a vowel sign do? | ਲਗ ਕੀ ਕਰਦੀ ਹੈ? | मात्रा क्या करती है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Changes the vowel sound | ਸਵਰ ਦੀ ਧੁਨੀ ਬਦਲਦੀ ਹੈ | स्वर की ध्वनि बदलती है |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Makes a capital letter | ਵੱਡਾ ਅੱਖਰ ਬਣਾਉਂਦੀ ਹੈ | बड़ा अक्षर बनाती है |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | Ends a sentence | ਵਾਕ ਖ਼ਤਮ ਕਰਦੀ ਹੈ | वाक्य ख़त्म करती है |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside are in src/learn/lessonText.ts) (NEW DRAFT) | A vowel sign changes the sound, like ਕ "ka" to ਕਾ "kaa". | ਲਗ ਧੁਨੀ ਬਦਲ ਦਿੰਦੀ ਹੈ, ਜਿਵੇਂ ਕ "ka" ਤੋਂ ਕਾ "kaa"। | मात्रा ध्वनि बदल देती है, जैसे ਕ "ka" से ਕਾ "kaa"। |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Family | ਪਰਿਵਾਰ | परिवार |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Body | ਸਰੀਰ | शरीर |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Food | ਖਾਣਾ | खाना |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Animals | ਜਾਨਵਰ | जानवर |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Nature | ਕੁਦਰਤ | प्रकृति |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Clothes | ਕੱਪੜੇ | कपड़े |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Colours | ਰੰਗ | रंग |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Numbers | ਗਿਣਤੀ | गिनती |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Actions | ਕੰਮ | काम |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Feelings | ਭਾਵਨਾਵਾਂ | भावनाएँ |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Places | ਥਾਵਾਂ | जगहें |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Sangat | ਸੰਗਤ | संगत |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | The home | ਘਰ | घर |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Time | ਸਮਾਂ | समय |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | School | ਸਕੂਲ | स्कूल |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Travel | ਸਫ਼ਰ | सफ़र |
| src/learn/pages/level.tsx (the themes of the words and sentences) (NEW DRAFT) | Greetings | ਸਤਿਕਾਰ ਦੇ ਬੋਲ | अभिवादन |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | News alerts | ਖ਼ਬਰਾਂ ਦੀਆਂ ਸੂਚਨਾਵਾਂ | समाचार सूचनाएँ |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | New stories from the papers you chose | ਤੁਹਾਡੇ ਚੁਣੇ ਅਖ਼ਬਾਰਾਂ ਦੀਆਂ ਨਵੀਆਂ ਖ਼ਬਰਾਂ | आपके चुने अख़बारों की नई ख़बरें |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On | ਚਾਲੂ | चालू |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On: all papers | ਚਾਲੂ: ਸਾਰੇ ਅਖ਼ਬਾਰ | चालू: सभी अख़बार |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On: important news only | ਚਾਲੂ: ਸਿਰਫ਼ ਜ਼ਰੂਰੀ ਖ਼ਬਰਾਂ | चालू: केवल ज़रूरी ख़बरें |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On: {names} | ਚਾਲੂ: {names} | चालू: {names} |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On, but blocked here | ਚਾਲੂ, ਪਰ ਇੱਥੇ ਰੋਕੀਆਂ ਹੋਈਆਂ | चालू, पर यहाँ रोकी हुई |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Tell me when new stories come | ਨਵੀਆਂ ਖ਼ਬਰਾਂ ਆਉਣ ਤੇ ਮੈਨੂੰ ਦੱਸੋ | नई ख़बरें आने पर मुझे बताएँ |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Also when Sangat Saathi is closed. Stories that come together are one notification, at most {n} a day. | ਸੰਗਤ ਸਾਥੀ ਬੰਦ ਹੋਣ ਤੇ ਵੀ। ਇਕੱਠੀਆਂ ਆਈਆਂ ਖ਼ਬਰਾਂ ਇੱਕੋ ਸੂਚਨਾ ਵਿੱਚ ਆਉਂਦੀਆਂ ਹਨ, ਦਿਨ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n}। | संगत साथी बंद होने पर भी। साथ आई ख़बरें एक ही सूचना में आती हैं, दिन में ज़्यादा से ज़्यादा {n}। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Papers | ਅਖ਼ਬਾਰ | अख़बार |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | All papers | ਸਾਰੇ ਅਖ਼ਬਾਰ | सभी अख़बार |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Important news only | ਸਿਰਫ਼ ਜ਼ਰੂਰੀ ਖ਼ਬਰਾਂ | केवल ज़रूरी ख़बरें |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Rare | ਕਦੇ-ਕਦੇ | कभी-कभी |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Add another paper, or choose all | ਹੋਰ ਅਖ਼ਬਾਰ ਜੋੜੋ, ਜਾਂ ਸਾਰੇ ਚੁਣੋ | और अख़बार जोड़ें, या सभी चुनें |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Stop alerts from {name} | {name} ਦੀਆਂ ਸੂਚਨਾਵਾਂ ਬੰਦ ਕਰੋ | {name} की सूचनाएँ बंद करें |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Quiet at night | ਰਾਤ ਨੂੰ ਚੁੱਪ | रात में शांति |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Nothing from 10 at night to 6 in the morning, your time. What comes then waits for the morning. | ਤੁਹਾਡੇ ਸਮੇਂ ਮੁਤਾਬਕ ਰਾਤ 10 ਤੋਂ ਸਵੇਰੇ 6 ਵਜੇ ਤੱਕ ਕੁਝ ਨਹੀਂ ਆਉਂਦਾ। ਉਸ ਵੇਲੇ ਦੀਆਂ ਸੂਚਨਾਵਾਂ ਸਵੇਰੇ ਮਿਲਦੀਆਂ ਹਨ। | आपके समय के अनुसार रात 10 से सुबह 6 बजे तक कुछ नहीं आता। उस समय की सूचनाएँ सुबह मिलती हैं। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | What you hide on this page counts here too. | ਜੋ ਤੁਸੀਂ ਇਸ ਪੰਨੇ ਤੇ ਲੁਕਾਉਂਦੇ ਹੋ, ਉਸ ਦੀ ਸੂਚਨਾ ਵੀ ਨਹੀਂ ਆਉਂਦੀ। | जो आप इस पेज पर छिपाते हैं, उसकी सूचना भी नहीं आती। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | For this our server keeps an anonymous address of this device, your choice, time zone and language. Switched off, they are deleted. | ਇਸ ਲਈ ਸਾਡਾ ਸਰਵਰ ਇਸ ਡਿਵਾਈਸ ਦਾ ਬਿਨਾਂ ਨਾਮ ਦਾ ਪਤਾ, ਤੁਹਾਡੀ ਚੋਣ, ਸਮਾਂ ਖੇਤਰ ਅਤੇ ਭਾਸ਼ਾ ਰੱਖਦਾ ਹੈ। ਬੰਦ ਕਰਨ ਤੇ ਇਹ ਮਿਟਾ ਦਿੱਤੇ ਜਾਂਦੇ ਹਨ। | इसके लिए हमारा सर्वर इस डिवाइस का बिना नाम का पता, आपका चुनाव, समय क्षेत्र और भाषा रखता है। बंद करने पर ये मिटा दिए जाते हैं। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Hukamnama alert | ਹੁਕਮਨਾਮੇ ਦੀ ਸੂਚਨਾ | हुकमनामा सूचना |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Tell me when today's Hukamnama comes | ਅੱਜ ਦਾ ਹੁਕਮਨਾਮਾ ਆਉਣ ਤੇ ਮੈਨੂੰ ਦੱਸੋ | आज का हुकमनामा आने पर मुझे बताएँ |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On: once a day, when it comes | ਚਾਲੂ: ਦਿਨ ਵਿੱਚ ਇੱਕ ਵਾਰ, ਜਦੋਂ ਆਵੇ | चालू: दिन में एक बार, जब आए |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | One notification a day, also when Sangat Saathi is closed. The daily reminder at a fixed time is switched off with this on, so you never get two. | ਦਿਨ ਵਿੱਚ ਇੱਕ ਸੂਚਨਾ, ਸੰਗਤ ਸਾਥੀ ਬੰਦ ਹੋਣ ਤੇ ਵੀ। ਇਸ ਨਾਲ ਤੈਅ ਸਮੇਂ ਦੀ ਰੋਜ਼ਾਨਾ ਯਾਦ-ਦਹਾਨੀ ਬੰਦ ਹੋ ਜਾਂਦੀ ਹੈ, ਤਾਂ ਜੋ ਦੋ ਕਦੇ ਨਾ ਆਉਣ। | दिन में एक सूचना, संगत साथी बंद होने पर भी। इससे तय समय का रोज़ का रिमाइंडर बंद हो जाता है, ताकि दो कभी न आएँ। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | At a time you choose | ਤੁਹਾਡੇ ਚੁਣੇ ਸਮੇਂ ਤੇ | आपके चुने समय पर |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On. Choose the papers on the News page. | ਚਾਲੂ। ਅਖ਼ਬਾਰ ਖ਼ਬਰਾਂ ਦੇ ਪੰਨੇ ਤੇ ਚੁਣੋ। | चालू। अख़बार समाचार पेज पर चुनें। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Off. Choose the papers on the News page. | ਬੰਦ। ਅਖ਼ਬਾਰ ਖ਼ਬਰਾਂ ਦੇ ਪੰਨੇ ਤੇ ਚੁਣੋ। | बंद। अख़बार समाचार पेज पर चुनें। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | On an iPhone or iPad, first add Sangat Saathi to the Home Screen: tap Share, then Add to Home Screen. Open it from there and switch this on. | iPhone ਜਾਂ iPad ਤੇ ਪਹਿਲਾਂ ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਹੋਮ ਸਕਰੀਨ ਤੇ ਜੋੜੋ: Share ਦਬਾਓ, ਫਿਰ Add to Home Screen। ਉੱਥੋਂ ਖੋਲ੍ਹ ਕੇ ਇਸਨੂੰ ਚਾਲੂ ਕਰੋ। | iPhone या iPad पर पहले संगत साथी को होम स्क्रीन पर जोड़ें: Share दबाएँ, फिर Add to Home Screen। वहाँ से खोलकर इसे चालू करें। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | This browser cannot get notifications from a website. Open Sangat Saathi in Chrome, Edge or Firefox for this. | ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਕਿਸੇ ਵੈੱਬਸਾਈਟ ਦੀਆਂ ਸੂਚਨਾਵਾਂ ਨਹੀਂ ਲੈ ਸਕਦਾ। ਇਸ ਲਈ ਸੰਗਤ ਸਾਥੀ ਨੂੰ Chrome, Edge ਜਾਂ Firefox ਵਿੱਚ ਖੋਲ੍ਹੋ। | यह ब्राउज़र किसी वेबसाइट की सूचनाएँ नहीं ले सकता। इसके लिए संगत साथी को Chrome, Edge या Firefox में खोलें। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | This copy of the phone app cannot get alerts from our server yet. The website in Chrome can. | ਫ਼ੋਨ ਐਪ ਦੀ ਇਹ ਕਾਪੀ ਹਾਲੇ ਸਾਡੇ ਸਰਵਰ ਤੋਂ ਸੂਚਨਾਵਾਂ ਨਹੀਂ ਲੈ ਸਕਦੀ। Chrome ਵਿੱਚ ਵੈੱਬਸਾਈਟ ਲੈ ਸਕਦੀ ਹੈ। | फ़ोन ऐप की यह कॉपी अभी हमारे सर्वर से सूचनाएँ नहीं ले सकती। Chrome में वेबसाइट ले सकती है। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | Notifications are blocked for this website, so no alert can reach you. Allow them in the browser’s settings for this website, then come back here. | ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਸੂਚਨਾਵਾਂ ਰੋਕੀਆਂ ਹੋਈਆਂ ਹਨ, ਇਸ ਲਈ ਕੋਈ ਸੂਚਨਾ ਤੁਹਾਡੇ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕਦੀ। ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਸ ਵੈੱਬਸਾਈਟ ਲਈ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਇੱਥੇ ਵਾਪਸ ਆਓ। | इस वेबसाइट के लिए सूचनाएँ रोकी हुई हैं, इसलिए कोई सूचना आप तक नहीं पहुँच सकती। ब्राउज़र की सेटिंग में इस वेबसाइट के लिए अनुमति दें, फिर यहाँ वापस आएँ। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | You did not allow notifications, so nothing was switched on. | ਤੁਸੀਂ ਸੂਚਨਾਵਾਂ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੱਤੀ, ਇਸ ਲਈ ਕੁਝ ਚਾਲੂ ਨਹੀਂ ਹੋਇਆ। | आपने सूचनाओं की अनुमति नहीं दी, इसलिए कुछ चालू नहीं हुआ। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | This could not be changed just now. Check the internet and try again. | ਇਹ ਇਸ ਵੇਲੇ ਬਦਲਿਆ ਨਹੀਂ ਜਾ ਸਕਿਆ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | यह अभी बदला नहीं जा सका। इंटरनेट देखें और फिर कोशिश करें। |
| src/alerts (news alerts and the Hukamnama alert: on the News and Hukamnama pages and in Settings, Reminders; {n} is a number, {names} are papers) (NEW DRAFT) | All headlines | ਸਾਰੀਆਂ ਸੁਰਖ਼ੀਆਂ | सभी सुर्खियाँ |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Headlines from Punjabi and Sikh papers. A tap shows the paper’s own page here in the app. | ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਅਖ਼ਬਾਰਾਂ ਦੀਆਂ ਸੁਰਖ਼ੀਆਂ। ਦਬਾਉਣ ਤੇ ਅਖ਼ਬਾਰ ਦਾ ਆਪਣਾ ਪੰਨਾ ਇੱਥੇ ਐਪ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ। | पंजाबी और सिख अख़बारों की सुर्खियाँ। दबाने पर अख़बार का अपना पन्ना यहीं ऐप में खुलता है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Headlines and links from each paper. Sangat Saathi does not copy or change their stories. | ਸੁਰਖ਼ੀਆਂ ਅਤੇ ਲਿੰਕ ਹਰ ਅਖ਼ਬਾਰ ਦੇ ਆਪਣੇ ਹਨ। ਸੰਗਤ ਸਾਥੀ ਉਨ੍ਹਾਂ ਦੀਆਂ ਖ਼ਬਰਾਂ ਨਾ ਕਾਪੀ ਕਰਦਾ ਹੈ, ਨਾ ਬਦਲਦਾ ਹੈ। | सुर्खियाँ और लिंक हर अख़बार के अपने हैं। संगत साथी उनकी ख़बरें न कॉपी करता है, न बदलता है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | News is not switched on in this app. | ਇਸ ਐਪ ਵਿੱਚ ਖ਼ਬਰਾਂ ਚਾਲੂ ਨਹੀਂ ਹਨ। | इस ऐप में समाचार चालू नहीं हैं। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | News needs the Sangat Saathi server, which this build does not have. | ਖ਼ਬਰਾਂ ਲਈ ਸੰਗਤ ਸਾਥੀ ਦਾ ਸਰਵਰ ਚਾਹੀਦਾ ਹੈ, ਜੋ ਐਪ ਦੀ ਇਸ ਕਾਪੀ ਵਿੱਚ ਨਹੀਂ ਹੈ। | समाचार के लिए संगत साथी का सर्वर चाहिए, जो ऐप की इस कॉपी में नहीं है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Loading headlines… | ਸੁਰਖ਼ੀਆਂ ਖੁੱਲ੍ਹ ਰਹੀਆਂ ਹਨ… | सुर्खियाँ खुल रही हैं… |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | The headlines could not be loaded. Check the connection and try again. | ਸੁਰਖ਼ੀਆਂ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀਆਂ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | सुर्खियाँ नहीं खुल सकीं। इंटरनेट देखें और फिर कोशिश करें। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | No headlines to show. Try more topics or sources in Choose what you see. | ਦਿਖਾਉਣ ਲਈ ਕੋਈ ਸੁਰਖ਼ੀ ਨਹੀਂ। "ਚੁਣੋ ਕਿ ਕੀ ਵੇਖਣਾ ਹੈ" ਵਿੱਚ ਹੋਰ ਵਿਸ਼ੇ ਜਾਂ ਸਰੋਤ ਚੁਣੋ। | दिखाने के लिए कोई सुर्खी नहीं। "चुनें कि क्या देखना है" में और विषय या स्रोत चुनें। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Choose what you see | ਚੁਣੋ ਕਿ ਕੀ ਵੇਖਣਾ ਹੈ | चुनें कि क्या देखना है |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Topics | ਵਿਸ਼ੇ | विषय |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Latest headlines | ਤਾਜ਼ਾ ਸੁਰਖ਼ੀਆਂ | ताज़ा सुर्खियाँ |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Read full story | ਪੂਰੀ ਖ਼ਬਰ ਪੜ੍ਹੋ | पूरी ख़बर पढ़ें |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Opens the full story from {name} in the app reader. | {name} ਦੀ ਪੂਰੀ ਖ਼ਬਰ ਐਪ ਵਿੱਚ ਖੋਲ੍ਹਦਾ ਹੈ। | {name} की पूरी ख़बर ऐप में खोलता है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | If the paper does not allow that, our own card shows the headline and snippet. | ਜੇ ਅਖ਼ਬਾਰ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਨਾ ਦੇਵੇ, ਤਾਂ ਸਾਡਾ ਆਪਣਾ ਕਾਰਡ ਸੁਰਖ਼ੀ ਅਤੇ ਕੁਝ ਸਤਰਾਂ ਦਿਖਾਉਂਦਾ ਹੈ। | अगर अख़बार इसकी अनुमति न दे, तो हमारा अपना कार्ड सुर्खी और कुछ पंक्तियाँ दिखाता है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | No connection. | ਇੰਟਰਨੈੱਟ ਨਹੀਂ ਹੈ। | इंटरनेट नहीं है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Showing the headlines saved on this phone {when}. | ਇਸ ਫ਼ੋਨ ਵਿੱਚ {when} ਸੰਭਾਲੀਆਂ ਸੁਰਖ਼ੀਆਂ ਦਿਖਾਈਆਂ ਜਾ ਰਹੀਆਂ ਹਨ। | इस फ़ोन में {when} सहेजी सुर्खियाँ दिखाई जा रही हैं। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | No Sikh news to show just now. Try All, or check again later. | ਇਸ ਵੇਲੇ ਦਿਖਾਉਣ ਲਈ ਕੋਈ ਸਿੱਖ ਖ਼ਬਰ ਨਹੀਂ। "ਸਾਰੇ" ਚੁਣੋ, ਜਾਂ ਬਾਅਦ ਵਿੱਚ ਫਿਰ ਵੇਖੋ। | अभी दिखाने के लिए कोई सिख ख़बर नहीं। "सभी" चुनें, या बाद में फिर देखें। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Shows {name}’s page here in the app | {name} ਦਾ ਪੰਨਾ ਇੱਥੇ ਐਪ ਵਿੱਚ ਦਿਖਾਉਂਦਾ ਹੈ | {name} का पन्ना यहीं ऐप में दिखाता है |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Shows the full item | ਪੂਰੀ ਖ਼ਬਰ ਦਿਖਾਉਂਦਾ ਹੈ | पूरी ख़बर दिखाता है |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Photo Gallery | ਫ਼ੋਟੋ ਗੈਲਰੀ | फ़ोटो गैलरी |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | 1 photo, each with its credit | 1 ਫ਼ੋਟੋ, ਕਿਸ ਨੇ ਖਿੱਚੀ ਇਹ ਨਾਲ ਲਿਖਿਆ ਹੈ | 1 फ़ोटो, किसने खींची यह साथ लिखा है |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | {n} photos, each with its credit | {n} ਫ਼ੋਟੋਆਂ, ਹਰ ਇੱਕ ਨਾਲ ਲਿਖਿਆ ਹੈ ਕਿ ਕਿਸ ਨੇ ਖਿੱਚੀ | {n} फ़ोटो, हर एक के साथ लिखा है कि किसने खींची |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Photos added by the Sangat Saathi team | ਸੰਗਤ ਸਾਥੀ ਟੀਮ ਵੱਲੋਂ ਪਾਈਆਂ ਫ਼ੋਟੋਆਂ | संगत साथी टीम की डाली फ़ोटो |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | No photos yet. | ਅਜੇ ਕੋਈ ਫ਼ੋਟੋ ਨਹੀਂ। | अभी कोई फ़ोटो नहीं। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Photos added by the Sangat Saathi team, each with the photographer’s credit or the permission it is used with. | ਸੰਗਤ ਸਾਥੀ ਟੀਮ ਵੱਲੋਂ ਪਾਈਆਂ ਫ਼ੋਟੋਆਂ। ਹਰ ਇੱਕ ਨਾਲ ਫ਼ੋਟੋਗ੍ਰਾਫ਼ਰ ਦਾ ਨਾਮ ਜਾਂ ਵਰਤਣ ਦੀ ਇਜਾਜ਼ਤ ਲਿਖੀ ਹੈ। | संगत साथी टीम की डाली फ़ोटो। हर एक के साथ फ़ोटोग्राफ़र का नाम या इस्तेमाल की अनुमति लिखी है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Credit: {name} | ਸ਼੍ਰੇਅ: {name} | श्रेय: {name} |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | This item is no longer in News. | ਇਹ ਖ਼ਬਰ ਹੁਣ ਇੱਥੇ ਨਹੀਂ ਹੈ। | यह ख़बर अब यहाँ नहीं है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Updated {when} | {when} ਤਾਜ਼ਾ ਕੀਤਾ | {when} ताज़ा किया |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Refresh | ਤਾਜ਼ਾ ਕਰੋ | ताज़ा करें |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | This link cannot be shown in the app. | ਇਹ ਲਿੰਕ ਐਪ ਵਿੱਚ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾ ਸਕਦਾ। | यह लिंक ऐप में नहीं दिखाया जा सकता। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Checking for new headlines… | ਨਵੀਆਂ ਸੁਰਖ਼ੀਆਂ ਵੇਖ ਰਹੇ ਹਾਂ… | नई सुर्खियाँ देख रहे हैं… |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Calm view: leave out politics, crime and violence | ਸ਼ਾਂਤ ਰੂਪ: ਰਾਜਨੀਤੀ, ਅਪਰਾਧ ਅਤੇ ਹਿੰਸਾ ਛੱਡੋ | शांत रूप: राजनीति, अपराध और हिंसा छोड़ें |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Keeps Gurdwara, Gurpurab, seva, kirtan, SGPC, Akal Takht and community news; leaves out headlines about parties, elections, crime, violence and separatism, and keeps only community news from a paper that is mostly about these. It goes by words in the headline, so it can miss some. | ਗੁਰਦੁਆਰਾ, ਗੁਰਪੁਰਬ, ਸੇਵਾ, ਕੀਰਤਨ, SGPC, ਅਕਾਲ ਤਖ਼ਤ ਅਤੇ ਭਾਈਚਾਰੇ ਦੀਆਂ ਖ਼ਬਰਾਂ ਰੱਖਦਾ ਹੈ; ਪਾਰਟੀਆਂ, ਚੋਣਾਂ, ਅਪਰਾਧ, ਹਿੰਸਾ ਅਤੇ ਵੱਖਵਾਦ ਦੀਆਂ ਸੁਰਖ਼ੀਆਂ ਛੱਡਦਾ ਹੈ, ਅਤੇ ਜਿਸ ਅਖ਼ਬਾਰ ਵਿੱਚ ਜ਼ਿਆਦਾ ਇਹੀ ਹੋਵੇ ਉਸ ਦੀਆਂ ਸਿਰਫ਼ ਭਾਈਚਾਰੇ ਦੀਆਂ ਖ਼ਬਰਾਂ ਰੱਖਦਾ ਹੈ। ਇਹ ਸੁਰਖ਼ੀ ਦੇ ਸ਼ਬਦਾਂ ਤੋਂ ਪਛਾਣਦਾ ਹੈ, ਇਸ ਲਈ ਕੁਝ ਰਹਿ ਸਕਦੀਆਂ ਹਨ। | गुरुद्वारा, गुरपुरब, सेवा, कीर्तन, SGPC, अकाल तख़्त और समुदाय की ख़बरें रखता है; पार्टियों, चुनाव, अपराध, हिंसा और अलगाववाद की सुर्खियाँ छोड़ता है, और जिस अख़बार में ज़्यादा यही हो उसकी केवल समुदाय की ख़बरें रखता है। यह सुर्खी के शब्दों से पहचानता है, इसलिए कुछ छूट सकती हैं। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | 1 headline about politics or crime is left out by the calm view. | ਸ਼ਾਂਤ ਰੂਪ ਨੇ ਰਾਜਨੀਤੀ ਜਾਂ ਅਪਰਾਧ ਬਾਰੇ 1 ਸੁਰਖ਼ੀ ਛੱਡੀ ਹੈ। | शांत रूप ने राजनीति या अपराध की 1 सुर्खी छोड़ी है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | {n} headlines about politics or crime are left out by the calm view. | ਸ਼ਾਂਤ ਰੂਪ ਨੇ ਰਾਜਨੀਤੀ ਜਾਂ ਅਪਰਾਧ ਬਾਰੇ {n} ਸੁਰਖ਼ੀਆਂ ਛੱਡੀਆਂ ਹਨ। | शांत रूप ने राजनीति या अपराध की {n} सुर्खियाँ छोड़ी हैं। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Use the calm view again | ਮੁੜ ਸ਼ਾਂਤ ਰੂਪ ਵਰਤੋ | फिर शांत रूप इस्तेमाल करें |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Search headlines | ਸੁਰਖ਼ੀਆਂ ਖੋਜੋ | सुर्खियाँ खोजें |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Open the link (shown here) | ਲਿੰਕ ਖੋਲ੍ਹੋ (ਇੱਥੇ ਹੀ ਦਿਸੇਗਾ) | लिंक खोलें (यहीं दिखेगा) |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Punjabi and English | ਪੰਜਾਬੀ ਅਤੇ ਅੰਗਰੇਜ਼ੀ | पंजाबी और अंग्रेज़ी |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Photo | ਫ਼ੋਟੋ | फ़ोटो |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | just now | ਹੁਣੇ | अभी-अभी |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | {n} min ago | {n} ਮਿੰਟ ਪਹਿਲਾਂ | {n} मिनट पहले |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | {n} h ago | {n} ਘੰਟੇ ਪਹਿਲਾਂ | {n} घंटे पहले |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Gurdwaras and Panth | ਗੁਰਦੁਆਰੇ ਅਤੇ ਪੰਥ | गुरुद्वारे और पंथ |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Punjab | ਪੰਜਾਬ | पंजाब |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Sikhs abroad | ਵਿਦੇਸ਼ਾਂ ਦੇ ਸਿੱਖ | विदेशों के सिख |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Other news | ਹੋਰ ਖ਼ਬਰਾਂ | और समाचार |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | {n} m | {n} ਮੀਟਰ | {n} मीटर |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Directions to {name} | {name} ਦਾ ਰਸਤਾ | {name} का रास्ता |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Directions to {name}, inside the app | {name} ਦਾ ਰਸਤਾ, ਐਪ ਦੇ ਅੰਦਰ | {name} का रास्ता, ऐप के अंदर |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Follow {name}, kept on this phone | {name} ਨੂੰ ਫਾਲੋ ਕਰੋ, ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ | {name} को फ़ॉलो करें, इसी फ़ोन में रखा जाता है |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Mark {name} as visited today, kept on this phone | ਅੱਜ {name} ਨੂੰ ਜਾ ਚੁੱਕਾ ਚੁਣੋ, ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ | आज {name} को जा चुका चुनें, इसी फ़ोन में रखा जाता है |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Hide phone and website of {name} | {name} ਦਾ ਫ਼ੋਨ ਅਤੇ ਵੈੱਬਸਾਈਟ ਲੁਕਾਓ | {name} का फ़ोन और वेबसाइट छिपाएँ |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Show phone and website of {name} | {name} ਦਾ ਫ਼ੋਨ ਅਤੇ ਵੈੱਬਸਾਈਟ ਦਿਖਾਓ | {name} का फ़ोन और वेबसाइट दिखाएँ |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Gurdwara website | ਗੁਰਦੁਆਰੇ ਦੀ ਵੈੱਬਸਾਈਟ | गुरुद्वारे की वेबसाइट |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Open all day, every day | ਹਰ ਰੋਜ਼, ਸਾਰਾ ਦਿਨ ਖੁੱਲ੍ਹਾ | हर रोज़, पूरे दिन खुला |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Every day | ਹਰ ਰੋਜ਼ | हर रोज़ |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Public holidays | ਸਰਕਾਰੀ ਛੁੱਟੀਆਂ | सरकारी छुट्टियाँ |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | closed | ਬੰਦ | बंद |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | {a} to {b} | {a} ਤੋਂ {b} | {a} से {b} |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Langar: {text} | ਲੰਗਰ: {text} | लंगर: {text} |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | your last search | ਤੁਹਾਡੀ ਪਿਛਲੀ ਖੋਜ | आपकी पिछली खोज |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Panj Takht | ਪੰਜ ਤਖ਼ਤ | पंज तख़्त |
| src/gurdwaras/PlaceCard.tsx, src/gurdwaras/logic.ts, app/historic-gurdwaras.tsx (the Gurdwara cards: distance, timings and the names of the buttons for screen readers) (NEW DRAFT) | Shared from Sangat Saathi · Map data © OpenStreetMap contributors | ਸੰਗਤ ਸਾਥੀ ਤੋਂ ਸਾਂਝਾ ਕੀਤਾ · ਨਕਸ਼ਾ © OpenStreetMap contributors | संगत साथी से साझा किया · नक्शा © OpenStreetMap contributors |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Gurdwara map | ਗੁਰਦੁਆਰੇ ਦਾ ਨਕਸ਼ਾ | गुरुद्वारे का नक़्शा |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Google map | Google ਨਕਸ਼ਾ | Google नक़्शा |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Gurdwaras near {place} | {place} ਦੇ ਨੇੜੇ ਗੁਰਦੁਆਰੇ | {place} के पास गुरुद्वारे |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | No place was given for the map. Choose a Gurdwara first. | ਨਕਸ਼ੇ ਲਈ ਕੋਈ ਥਾਂ ਨਹੀਂ ਦਿੱਤੀ ਗਈ। ਪਹਿਲਾਂ ਕੋਈ ਗੁਰਦੁਆਰਾ ਚੁਣੋ। | नक़्शे के लिए कोई जगह नहीं दी गई। पहले कोई गुरुद्वारा चुनें। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | This is Google's own map. To show it, Google receives this place, your internet (IP) address and, for directions, the start you give. | ਇਹ Google ਦਾ ਆਪਣਾ ਨਕਸ਼ਾ ਹੈ। ਇਸ ਨੂੰ ਦਿਖਾਉਣ ਲਈ Google ਨੂੰ ਇਹ ਥਾਂ, ਤੁਹਾਡਾ ਇੰਟਰਨੈੱਟ (IP) ਪਤਾ ਅਤੇ, ਰਸਤੇ ਲਈ, ਤੁਹਾਡੀ ਦੱਸੀ ਸ਼ੁਰੂ ਦੀ ਥਾਂ ਮਿਲਦੀ ਹੈ। | यह Google का अपना नक़्शा है। इसे दिखाने के लिए Google को यह जगह, आपका इंटरनेट (IP) पता और, रास्ते के लिए, आपकी बताई शुरुआत की जगह मिलती है। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Show the Google map | Google ਨਕਸ਼ਾ ਦਿਖਾਓ | Google नक़्शा दिखाएँ |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Use OpenStreetMap | OpenStreetMap ਵਰਤੋ | OpenStreetMap इस्तेमाल करें |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Where do you start? | ਤੁਸੀਂ ਕਿੱਥੋਂ ਚੱਲਣਾ ਹੈ? | आप कहाँ से चलेंगे? |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | From where I am | ਜਿੱਥੇ ਮੈਂ ਹਾਂ, ਉੱਥੋਂ | जहाँ मैं हूँ, वहाँ से |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Or type a town, street or station | ਜਾਂ ਸ਼ਹਿਰ, ਗਲੀ ਜਾਂ ਸਟੇਸ਼ਨ ਲਿਖੋ | या शहर, गली या स्टेशन लिखें |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | By car | ਕਾਰ ਰਾਹੀਂ | कार से |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | On foot | ਪੈਦਲ | पैदल |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Bus and train | ਬੱਸ ਅਤੇ ਰੇਲ | बस और रेल |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Show the way | ਰਸਤਾ ਦਿਖਾਓ | रास्ता दिखाएँ |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Type where you start, or choose From where I am. | ਲਿਖੋ ਕਿ ਤੁਸੀਂ ਕਿੱਥੋਂ ਚੱਲਣਾ ਹੈ, ਜਾਂ "ਜਿੱਥੇ ਮੈਂ ਹਾਂ, ਉੱਥੋਂ" ਚੁਣੋ। | लिखें कि आप कहाँ से चलेंगे, या "जहाँ मैं हूँ, वहाँ से" चुनें। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | No problem. Type where you start instead. | ਕੋਈ ਗੱਲ ਨਹੀਂ। ਇਸ ਦੀ ਥਾਂ ਲਿਖੋ ਕਿ ਤੁਸੀਂ ਕਿੱਥੋਂ ਚੱਲਣਾ ਹੈ। | कोई बात नहीं। इसकी जगह लिखें कि आप कहाँ से चलेंगे। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Google receives the start (where you are is rounded to about 100 m) and the Gurdwara. We do not keep it. | Google ਨੂੰ ਸ਼ੁਰੂ ਦੀ ਥਾਂ (ਜਿੱਥੇ ਤੁਸੀਂ ਹੋ, ਲਗਭਗ 100 ਮੀਟਰ ਤੱਕ ਗੋਲ ਕੀਤੀ) ਅਤੇ ਗੁਰਦੁਆਰਾ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ। ਅਸੀਂ ਇਸ ਨੂੰ ਨਹੀਂ ਰੱਖਦੇ। | Google को शुरुआत की जगह (जहाँ आप हैं, लगभग 100 मीटर तक गोल की हुई) और गुरुद्वारा भेजा जाता है। हम इसे नहीं रखते। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | From: {place} | ਇੱਥੋਂ: {place} | यहाँ से: {place} |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Google's map did not load here, so the way cannot be shown just now. The place is on the OpenStreetMap map below. | Google ਦਾ ਨਕਸ਼ਾ ਇੱਥੇ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ, ਇਸ ਲਈ ਰਸਤਾ ਹੁਣੇ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾ ਸਕਦਾ। ਹੇਠਾਂ OpenStreetMap ਦੇ ਨਕਸ਼ੇ ਉੱਤੇ ਉਹ ਥਾਂ ਹੈ। | Google का नक़्शा यहाँ नहीं खुला, इसलिए रास्ता अभी नहीं दिखाया जा सकता। नीचे OpenStreetMap के नक़्शे पर वह जगह है। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Google's map did not load here. The OpenStreetMap map is shown below. | Google ਦਾ ਨਕਸ਼ਾ ਇੱਥੇ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਹੇਠਾਂ OpenStreetMap ਦਾ ਨਕਸ਼ਾ ਹੈ। | Google का नक़्शा यहाँ नहीं खुला। नीचे OpenStreetMap का नक़्शा है। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Google's own map, inside Sangat Saathi. If it stays empty, choose OpenStreetMap above. | Google ਦਾ ਆਪਣਾ ਨਕਸ਼ਾ, ਸੰਗਤ ਸਾਥੀ ਦੇ ਅੰਦਰ। ਜੇ ਇਹ ਖ਼ਾਲੀ ਰਹੇ, ਤਾਂ ਉੱਪਰ OpenStreetMap ਚੁਣੋ। | Google का अपना नक़्शा, संगत साथी के अंदर। अगर यह ख़ाली रहे, तो ऊपर OpenStreetMap चुनें। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | This map shows the area. The Gurdwaras found there are in the list on the page before. | ਇਹ ਨਕਸ਼ਾ ਇਲਾਕਾ ਦਿਖਾਉਂਦਾ ਹੈ। ਉੱਥੇ ਲੱਭੇ ਗੁਰਦੁਆਰੇ ਪਿਛਲੇ ਪੰਨੇ ਦੀ ਸੂਚੀ ਵਿੱਚ ਹਨ। | यह नक़्शा इलाक़ा दिखाता है। वहाँ मिले गुरुद्वारे पिछले पन्ने की सूची में हैं। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Directions on OpenStreetMap | OpenStreetMap ਉੱਤੇ ਰਸਤਾ | OpenStreetMap पर रास्ता |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | The Google map is Google’s own, shown in Google’s frame with Google’s credit. Nothing from it is copied or kept in the app. | Google ਨਕਸ਼ਾ Google ਦਾ ਆਪਣਾ ਹੈ ਅਤੇ Google ਦੇ ਕ੍ਰੈਡਿਟ ਨਾਲ Google ਦੇ ਫਰੇਮ ਵਿੱਚ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ। ਇਸ ਵਿੱਚੋਂ ਕੁਝ ਵੀ ਐਪ ਵਿੱਚ ਕਾਪੀ ਨਹੀਂ ਕੀਤਾ ਜਾਂਦਾ ਜਾਂ ਰੱਖਿਆ ਨਹੀਂ ਜਾਂਦਾ। | Google नक़्शा Google का अपना है और Google के श्रेय के साथ Google के फ़्रेम में दिखाया जाता है। इसमें से कुछ भी ऐप में कॉपी नहीं किया जाता और न रखा जाता है। |
| app/gurdwara-map.tsx, app/credits.tsx (the Gurdwara map: Google and OpenStreetMap maps, and directions; 26 Dec 2026) (NEW DRAFT) | Directions are on the Google map: choose it above. | ਰਸਤਾ Google ਨਕਸ਼ੇ ਉੱਤੇ ਹੈ: ਉਸ ਨੂੰ ਉੱਪਰੋਂ ਚੁਣੋ। | रास्ता Google नक़्शे पर है: उसे ऊपर से चुनें। |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | History | ਇਤਿਹਾਸ | इतिहास |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | The history of {name} | {name} ਦਾ ਇਤਿਹਾਸ | {name} का इतिहास |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | Searching for Gurdwaras… | ਗੁਰਦੁਆਰੇ ਲੱਭ ਰਹੇ ਹਾਂ… | गुरुद्वारे खोज रहे हैं… |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | Nobody has searched this area lately, so the map is being asked now… | ਇਸ ਇਲਾਕੇ ਵਿੱਚ ਹਾਲ ਵਿੱਚ ਕਿਸੇ ਨੇ ਨਹੀਂ ਲੱਭਿਆ, ਇਸ ਲਈ ਹੁਣ ਨਕਸ਼ੇ ਤੋਂ ਪੁੱਛ ਰਹੇ ਹਾਂ… | इस इलाक़े में हाल में किसी ने नहीं खोजा, इसलिए अब नक़्शे से पूछ रहे हैं… |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | Asking OpenStreetMap directly… | OpenStreetMap ਤੋਂ ਸਿੱਧਾ ਪੁੱਛ ਰਹੇ ਹਾਂ… | OpenStreetMap से सीधे पूछ रहे हैं… |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | What we already know is shown below meanwhile. | ਜੋ ਸਾਨੂੰ ਪਹਿਲਾਂ ਪਤਾ ਹੈ, ਉਹ ਉਦੋਂ ਤੱਕ ਹੇਠਾਂ ਹੈ। | जो हमें पहले से पता है, वह तब तक नीचे है। |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | Search in {place} | {place} ਵਿੱਚ ਲੱਭੋ | {place} में खोजें |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | Did you mean: | ਕੀ ਤੁਹਾਡਾ ਮਤਲਬ ਸੀ: | क्या आपका मतलब था: |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | See this area on the Google map | ਇਹ ਇਲਾਕਾ Google ਨਕਸ਼ੇ ਉੱਤੇ ਵੇਖੋ | यह इलाक़ा Google नक़्शे पर देखें |
| app/gurdwaras.tsx, src/gurdwaras/find.ts, src/gurdwaras/PlaceCard.tsx (the Gurdwara search: what it is doing, towns to choose, the map of the area; 26 Dec 2026) (NEW DRAFT) | See this area on the map | ਇਹ ਇਲਾਕਾ ਨਕਸ਼ੇ ਉੱਤੇ ਵੇਖੋ | यह इलाक़ा नक़्शे पर देखें |
| src/names (Baby names: what is shared; the names and their meanings stay as they are) (NEW DRAFT) | Shared from Sangat Saathi | ਸੰਗਤ ਸਾਥੀ ਤੋਂ ਸਾਂਝਾ ਕੀਤਾ | संगत साथी से साझा किया |
| src/names (Baby names: what is shared; the names and their meanings stay as they are) (NEW DRAFT) | Our baby name shortlist | ਸਾਡੀ ਬੱਚੇ ਦੇ ਨਾਮਾਂ ਦੀ ਪਸੰਦ | बच्चे के नामों की हमारी पसंद |
| src/names (Baby names: what is shared; the names and their meanings stay as they are) (NEW DRAFT) | Say it: {how} | ਇਉਂ ਬੋਲੋ: {how} | ऐसे बोलें: {how} |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Words: {score} / 100 | ਸ਼ਬਦ: {score} / 100 | शब्द: {score} / 100 |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Words: not scored | ਸ਼ਬਦ: ਅੰਕ ਨਹੀਂ ਦਿੱਤੇ | शब्द: अंक नहीं दिए गए |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Overall: {score} / 100 | ਕੁੱਲ ਮਿਲਾ ਕੇ: {score} / 100 | कुल मिलाकर: {score} / 100 |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | No sung line was inside this take, so the words were not checked. | ਇਸ ਟੇਕ ਵਿੱਚ ਕੋਈ ਗਾਈ ਲਾਈਨ ਨਹੀਂ ਸੀ, ਇਸ ਲਈ ਸ਼ਬਦ ਜਾਂਚੇ ਨਹੀਂ ਗਏ। | इस टेक में कोई गाई गई पंक्ति नहीं थी, इसलिए शब्द जाँचे नहीं गए। |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | All the words of {n} line were heard. | {n} ਲਾਈਨ ਦੇ ਸਾਰੇ ਸ਼ਬਦ ਸੁਣਾਈ ਦਿੱਤੇ। | {n} पंक्ति के सभी शब्द सुनाई दिए। |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | All the words of {n} lines were heard. | {n} ਲਾਈਨਾਂ ਦੇ ਸਾਰੇ ਸ਼ਬਦ ਸੁਣਾਈ ਦਿੱਤੇ। | {n} पंक्तियों के सभी शब्द सुनाई दिए। |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Words heard in full in {n} of {total} lines. | {total} ਵਿੱਚੋਂ {n} ਲਾਈਨਾਂ ਦੇ ਸ਼ਬਦ ਪੂਰੇ ਸੁਣਾਈ ਦਿੱਤੇ। | {total} में से {n} पंक्तियों के शब्द पूरे सुनाई दिए। |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Practise line {n} again: not heard: {words}. | ਲਾਈਨ {n} ਦਾ ਦੁਬਾਰਾ ਅਭਿਆਸ ਕਰੋ: ਇਹ ਸੁਣਾਈ ਨਹੀਂ ਦਿੱਤੇ: {words}। | पंक्ति {n} का फिर अभ्यास करें: ये सुनाई नहीं दिए: {words}। |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Gurbani, lit as it is sung. Text: BaniDB. | ਗੁਰਬਾਣੀ, ਜਿਵੇਂ-ਜਿਵੇਂ ਗਾਈ ਜਾਂਦੀ ਹੈ ਰੌਸ਼ਨ ਹੁੰਦੀ ਹੈ। ਪਾਠ: BaniDB। | गुरबाणी, जैसे-जैसे गाई जाती है रोशन होती है। पाठ: BaniDB। |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | {title}: official player | {title}: ਅਧਿਕਾਰਤ ਪਲੇਅਰ | {title}: आधिकारिक प्लेयर |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Share your practice from Sangat Saathi | ਸੰਗਤ ਸਾਥੀ ਤੋਂ ਆਪਣਾ ਅਭਿਆਸ ਸਾਂਝਾ ਕਰੋ | संगत साथी से अपना अभ्यास साझा करें |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | by {artist} | {artist} ਵੱਲੋਂ | {artist} द्वारा |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | artist not known | ਕਲਾਕਾਰ ਦਾ ਪਤਾ ਨਹੀਂ | कलाकार का पता नहीं |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Pause {title}. {detail} | {title} ਰੋਕੋ। {detail} | {title} रोकें। {detail} |
| src/library, src/listen, src/pageaudio (Library and Kirtan library: practice feedback, the player card) (NEW DRAFT) | Play {title}. {detail} | {title} ਚਲਾਓ। {detail} | {title} चलाएँ। {detail} |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | The Voice Tutor is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਵੌਇਸ ਟਿਊਟਰ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस संस्करण में वॉइस ट्यूटर चालू नहीं है। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | The Voice Tutor reads each lesson step aloud in Learn Harmonium (Start here) and Learn Gurmukhi / Punjabi, and shows the same words on screen with the sentence being spoken lit up. | ਵੌਇਸ ਟਿਊਟਰ "ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ" (ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ) ਅਤੇ "ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ" ਵਿੱਚ ਪਾਠ ਦਾ ਹਰ ਕਦਮ ਬੋਲ ਕੇ ਸੁਣਾਉਂਦਾ ਹੈ ਅਤੇ ਉਹੀ ਸ਼ਬਦ ਸਕਰੀਨ ਉੱਤੇ ਦਿਖਾਉਂਦਾ ਹੈ; ਜੋ ਵਾਕ ਬੋਲਿਆ ਜਾ ਰਿਹਾ ਹੋਵੇ ਉਹ ਰੌਸ਼ਨ ਹੁੰਦਾ ਹੈ। | वॉइस ट्यूटर "हारमोनियम सीखें" (यहाँ से शुरू करें) और "गुरमुखी / पंजाबी सीखें" में पाठ का हर कदम बोलकर सुनाता है और वही शब्द स्क्रीन पर दिखाता है; जो वाक्य बोला जा रहा हो वह रोशन होता है। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | Off by default. Remembered on this phone. | ਪਹਿਲਾਂ ਬੰਦ ਹੁੰਦਾ ਹੈ। ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਯਾਦ ਰਹਿੰਦਾ ਹੈ। | पहले से बंद रहता है। इस फ़ोन में याद रहता है। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | Auto-read | ਆਪੇ ਪੜ੍ਹੋ | अपने आप पढ़ें |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | Reads each step by itself, says what to do next, then waits for you. | ਹਰ ਕਦਮ ਆਪਣੇ-ਆਪ ਪੜ੍ਹਦਾ ਹੈ, ਦੱਸਦਾ ਹੈ ਕਿ ਅੱਗੇ ਕੀ ਕਰਨਾ ਹੈ, ਫਿਰ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦਾ ਹੈ। | हर कदम अपने-आप पढ़ता है, बताता है कि आगे क्या करना है, फिर आपका इंतज़ार करता है। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | VOICE LANGUAGE | ਆਵਾਜ਼ ਦੀ ਭਾਸ਼ਾ | आवाज़ की भाषा |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | The voice follows the app language until you choose one here. For Punjabi it is Hindi, the nearest voice. | ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇੱਥੇ ਨਹੀਂ ਚੁਣਦੇ, ਆਵਾਜ਼ ਐਪ ਦੀ ਭਾਸ਼ਾ ਵਿੱਚ ਹੁੰਦੀ ਹੈ। ਪੰਜਾਬੀ ਲਈ ਇਹ ਹਿੰਦੀ ਹੈ, ਜੋ ਸਭ ਤੋਂ ਨੇੜੇ ਦੀ ਆਵਾਜ਼ ਹੈ। | जब तक आप यहाँ नहीं चुनते, आवाज़ ऐप की भाषा में होती है। पंजाबी के लिए यह हिंदी है, जो सबसे पास की आवाज़ है। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | SPEED | ਰਫ਼ਤਾਰ | गति |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | A Hindi voice was found on this phone. | ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹਿੰਦੀ ਆਵਾਜ਼ ਮਿਲ ਗਈ। | इस फ़ोन में हिंदी आवाज़ मिल गई। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | An English voice was found on this phone. | ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਅੰਗਰੇਜ਼ੀ ਆਵਾਜ਼ ਮਿਲ ਗਈ। | इस फ़ोन में अंग्रेज़ी आवाज़ मिल गई। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | Turn on the Voice Tutor above to hear a test line. | ਪਰਖ ਲਈ ਇੱਕ ਵਾਕ ਸੁਣਨ ਵਾਸਤੇ ਉੱਪਰ ਵੌਇਸ ਟਿਊਟਰ ਚਾਲੂ ਕਰੋ। | जाँच के लिए एक वाक्य सुनने हेतु ऊपर वॉइस ट्यूटर चालू करें। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | Free and on the phone: it uses the phone's own text-to-speech voice. Nothing is downloaded, recorded, stored or sent to a server. | ਮੁਫ਼ਤ ਅਤੇ ਫ਼ੋਨ ਵਿੱਚ ਹੀ: ਇਹ ਫ਼ੋਨ ਦੀ ਆਪਣੀ ਪੜ੍ਹਨ ਵਾਲੀ ਆਵਾਜ਼ ਵਰਤਦਾ ਹੈ। ਕੁਝ ਵੀ ਡਾਊਨਲੋਡ, ਰਿਕਾਰਡ, ਜਮ੍ਹਾਂ ਜਾਂ ਸਰਵਰ ਨੂੰ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂਦਾ। | मुफ़्त और फ़ोन में ही: यह फ़ोन की अपनी पढ़ने वाली आवाज़ इस्तेमाल करता है। कुछ भी डाउनलोड, रिकॉर्ड, जमा या सर्वर को नहीं भेजा जाता। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | Gurbani and sacred words are never read by the phone voice. Learn their sound from a Giani or a teacher. | ਗੁਰਬਾਣੀ ਅਤੇ ਪਵਿੱਤਰ ਸ਼ਬਦ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਕਦੇ ਨਹੀਂ ਪੜ੍ਹਦੀ। ਉਨ੍ਹਾਂ ਦਾ ਉਚਾਰਨ ਗਿਆਨੀ ਜੀ ਜਾਂ ਅਧਿਆਪਕ ਤੋਂ ਸਿੱਖੋ। | गुरबाणी और पवित्र शब्द फ़ोन की आवाज़ कभी नहीं पढ़ती। उनका उच्चारण ज्ञानी जी या शिक्षक से सीखें। |
| app/voice.tsx (Voice Tutor settings) (NEW DRAFT) | Gurmukhi letter names and Sa Re Ga Ma are said by the Hindi voice from their Hindi spelling, so they are close but not exact. Real Punjabi sounds come only from recordings by a Punjabi speaker (Hear it), when they are added. | ਗੁਰਮੁਖੀ ਅੱਖਰਾਂ ਦੇ ਨਾਮ ਅਤੇ ਸਾ ਰੇ ਗਾ ਮਾ ਹਿੰਦੀ ਆਵਾਜ਼ ਹਿੰਦੀ ਲਿਖਤ ਤੋਂ ਬੋਲਦੀ ਹੈ, ਇਸ ਲਈ ਉਹ ਨੇੜੇ ਹਨ ਪਰ ਬਿਲਕੁਲ ਸਹੀ ਨਹੀਂ। ਅਸਲ ਪੰਜਾਬੀ ਆਵਾਜ਼ਾਂ ਸਿਰਫ਼ ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲੇ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ (ਸੁਣੋ) ਤੋਂ ਆਉਂਦੀਆਂ ਹਨ, ਜਦੋਂ ਉਹ ਜੋੜੀਆਂ ਜਾਣ। | गुरमुखी अक्षरों के नाम और सा रे ग म हिंदी आवाज़ हिंदी लिखावट से बोलती है, इसलिए वे पास हैं पर बिल्कुल सही नहीं। असली पंजाबी ध्वनियाँ केवल पंजाबी बोलने वाले की रिकॉर्डिंग (सुनें) से आती हैं, जब वे जोड़ी जाएँ। |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Turn on the Voice Tutor. It reads each step aloud in Hindi or Indian English. | ਵੌਇਸ ਟਿਊਟਰ ਚਾਲੂ ਕਰੋ। ਇਹ ਹਰ ਕਦਮ ਹਿੰਦੀ ਜਾਂ ਭਾਰਤੀ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਬੋਲ ਕੇ ਸੁਣਾਉਂਦਾ ਹੈ। | वॉइस ट्यूटर चालू करें। यह हर कदम हिंदी या भारतीय अंग्रेज़ी में बोलकर सुनाता है। |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Pause the voice | ਆਵਾਜ਼ ਰੋਕੋ | आवाज़ रोकें |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Play: read this aloud | ਚਲਾਓ: ਇਹ ਬੋਲ ਕੇ ਸੁਣਾਓ | चलाएँ: इसे बोलकर सुनाएँ |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Read it again from the start | ਸ਼ੁਰੂ ਤੋਂ ਦੁਬਾਰਾ ਪੜ੍ਹੋ | शुरू से फिर पढ़ें |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Speed: slow. Tap for normal speed | ਰਫ਼ਤਾਰ: ਹੌਲੀ। ਆਮ ਰਫ਼ਤਾਰ ਲਈ ਦਬਾਓ | गति: धीमी। सामान्य गति के लिए दबाएँ |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Speed: normal. Tap for slow speed | ਰਫ਼ਤਾਰ: ਆਮ। ਹੌਲੀ ਰਫ਼ਤਾਰ ਲਈ ਦਬਾਓ | गति: सामान्य। धीमी गति के लिए दबाएँ |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Auto-read is on: each step is read by itself, then the voice waits for you | "ਆਪੇ ਪੜ੍ਹੋ" ਚਾਲੂ ਹੈ: ਹਰ ਕਦਮ ਆਪਣੇ-ਆਪ ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ, ਫਿਰ ਆਵਾਜ਼ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ | "अपने आप पढ़ें" चालू है: हर कदम अपने-आप पढ़ा जाता है, फिर आवाज़ आपका इंतज़ार करती है |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Auto-read is off | "ਆਪੇ ਪੜ੍ਹੋ" ਬੰਦ ਹੈ | "अपने आप पढ़ें" बंद है |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Voice Tutor settings: language and more | ਵੌਇਸ ਟਿਊਟਰ ਦੀਆਂ ਸੈਟਿੰਗਾਂ: ਭਾਸ਼ਾ ਅਤੇ ਹੋਰ | वॉइस ट्यूटर की सेटिंग्स: भाषा और अन्य |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Turn off the Voice Tutor | ਵੌਇਸ ਟਿਊਟਰ ਬੰਦ ਕਰੋ | वॉइस ट्यूटर बंद करें |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | The voice waits while Listen to me is listening. | ਜਦੋਂ "ਮੈਨੂੰ ਸੁਣੋ" ਸੁਣ ਰਿਹਾ ਹੋਵੇ, ਆਵਾਜ਼ ਉਡੀਕ ਕਰਦੀ ਹੈ। | जब "मुझे सुनें" सुन रहा हो, आवाज़ इंतज़ार करती है। |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | The voice waits while the harmonium plays. | ਜਦੋਂ ਹਾਰਮੋਨੀਅਮ ਵੱਜਦਾ ਹੈ, ਆਵਾਜ਼ ਉਡੀਕ ਕਰਦੀ ਹੈ। | जब हारमोनियम बजता है, आवाज़ इंतज़ार करती है। |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | This phone has no Hindi voice yet. Add one in the phone's settings, then open the app again. | ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹਾਲੇ ਹਿੰਦੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ। ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਜੋੜੋ, ਫਿਰ ਐਪ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ। | इस फ़ोन में अभी हिंदी आवाज़ नहीं है। फ़ोन की सेटिंग्स में जोड़ें, फिर ऐप दोबारा खोलें। |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Or choose Indian English as the voice language. | ਜਾਂ ਆਵਾਜ਼ ਦੀ ਭਾਸ਼ਾ ਲਈ ਭਾਰਤੀ ਅੰਗਰੇਜ਼ੀ ਚੁਣੋ। | या आवाज़ की भाषा के लिए भारतीय अंग्रेज़ी चुनें। |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | This phone has no Indian English voice; another English voice is used. To add one: Settings > Text-to-speech (Android) or Settings > Accessibility > Spoken Content > Voices (iPhone). | ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਭਾਰਤੀ ਅੰਗਰੇਜ਼ੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ; ਅੰਗਰੇਜ਼ੀ ਦੀ ਕੋਈ ਹੋਰ ਆਵਾਜ਼ ਵਰਤੀ ਜਾ ਰਹੀ ਹੈ। ਜੋੜਨ ਲਈ: Settings > Text-to-speech (Android) ਜਾਂ Settings > Accessibility > Spoken Content > Voices (iPhone)। | इस फ़ोन में भारतीय अंग्रेज़ी आवाज़ नहीं है; अंग्रेज़ी की कोई और आवाज़ इस्तेमाल हो रही है। जोड़ने के लिए: Settings > Text-to-speech (Android) या Settings > Accessibility > Spoken Content > Voices (iPhone)। |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Use Indian English | ਭਾਰਤੀ ਅੰਗਰੇਜ਼ੀ ਵਰਤੋ | भारतीय अंग्रेज़ी इस्तेमाल करें |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Hear it: {word} | ਸੁਣੋ: {word} | सुनें: {word} |
| src/voice/components.tsx (the Voice Tutor bar in each lesson step) (NEW DRAFT) | Hear it, recorded by a Punjabi speaker: {name} | ਸੁਣੋ, ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲੇ ਦੀ ਰਿਕਾਰਡਿੰਗ: {name} | सुनें, पंजाबी बोलने वाले की रिकॉर्डिंग: {name} |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Jobs | ਨੌਕਰੀਆਂ | नौकरियाँ |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Businesses and Services | ਕਾਰੋਬਾਰ ਅਤੇ ਸੇਵਾਵਾਂ | कारोबार और सेवाएँ |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Requests | ਬੇਨਤੀਆਂ | अनुरोध |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Seva | ਸੇਵਾ | सेवा |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Satsang | ਸਤਸੰਗ | सत्संग |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Ardas | ਅਰਦਾਸ | अरदास |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Hiring | ਕੰਮ ਤੇ ਰੱਖਣਾ | काम पर रखना |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I am hiring | ਮੈਂ ਕਿਸੇ ਨੂੰ ਕੰਮ ਤੇ ਰੱਖਣਾ ਹੈ | मुझे किसी को काम पर रखना है |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Looking for work | ਕੰਮ ਦੀ ਭਾਲ | काम की तलाश |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I am looking for work | ਮੈਂ ਕੰਮ ਲੱਭ ਰਿਹਾ/ਰਹੀ ਹਾਂ | मैं काम ढूँढ रहा/रही हूँ |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Business | ਕਾਰੋਬਾਰ | कारोबार |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I run a business | ਮੇਰਾ ਕਾਰੋਬਾਰ ਹੈ | मेरा कारोबार है |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Service | ਕੰਮਕਾਜੀ ਸੇਵਾ | कामकाजी सेवा |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I offer a service | ਮੈਂ ਕੋਈ ਕੰਮ ਕਰਕੇ ਦਿੰਦਾ/ਦਿੰਦੀ ਹਾਂ | मैं कोई काम करके देता/देती हूँ |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Request | ਬੇਨਤੀ | अनुरोध |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I am asking for a service | ਮੈਨੂੰ ਕਿਸੇ ਕੰਮ ਲਈ ਮਦਦ ਚਾਹੀਦੀ ਹੈ | मुझे किसी काम के लिए मदद चाहिए |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Seva offered | ਸੇਵਾ ਦੀ ਪੇਸ਼ਕਸ਼ | सेवा की पेशकश |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I can offer seva | ਮੈਂ ਸੇਵਾ ਕਰ ਸਕਦਾ/ਸਕਦੀ ਹਾਂ | मैं सेवा कर सकता/सकती हूँ |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Seva needed | ਸੇਵਾ ਦੀ ਲੋੜ | सेवा की ज़रूरत |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I need help with seva | ਮੈਨੂੰ ਸੇਵਾ ਵਿੱਚ ਮਦਦ ਚਾਹੀਦੀ ਹੈ | मुझे सेवा में मदद चाहिए |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I am announcing a satsang | ਮੈਂ ਸਤਸੰਗ ਦੀ ਸੂਚਨਾ ਦੇਣੀ ਹੈ | मुझे सत्संग की सूचना देनी है |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Ardas request | ਅਰਦਾਸ ਲਈ ਬੇਨਤੀ | अरदास के लिए विनती |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | I would like an ardas said | ਮੈਂ ਅਰਦਾਸ ਕਰਵਾਉਣੀ ਚਾਹੁੰਦਾ/ਚਾਹੁੰਦੀ ਹਾਂ | मैं अरदास करवाना चाहता/चाहती हूँ |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Food and catering | ਖਾਣਾ ਅਤੇ ਕੇਟਰਿੰਗ | खाना और केटरिंग |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Shops and retail | ਦੁਕਾਨਾਂ | दुकानें |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Driving and transport | ਡਰਾਈਵਰੀ ਅਤੇ ਢੋਆ-ਢੁਆਈ | ड्राइविंग और परिवहन |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Construction and trades | ਉਸਾਰੀ ਅਤੇ ਮਿਸਤਰੀ ਦਾ ਕੰਮ | निर्माण और मिस्त्री का काम |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Home and repairs | ਘਰ ਅਤੇ ਮੁਰੰਮਤ | घर और मरम्मत |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Farming | ਖੇਤੀਬਾੜੀ | खेती-बाड़ी |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Office and finance | ਦਫ਼ਤਰ ਅਤੇ ਹਿਸਾਬ-ਕਿਤਾਬ | दफ़्तर और हिसाब-किताब |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Health and care | ਸਿਹਤ ਅਤੇ ਦੇਖਭਾਲ | सेहत और देखभाल |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Teaching and tutoring | ਪੜ੍ਹਾਉਣਾ ਅਤੇ ਟਿਊਸ਼ਨ | पढ़ाना और ट्यूशन |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Technology | ਤਕਨਾਲੋਜੀ | तकनीक |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Beauty and tailoring | ਬਿਊਟੀ ਅਤੇ ਸਿਲਾਈ | ब्यूटी और सिलाई |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Events and printing | ਸਮਾਗਮ ਅਤੇ ਛਪਾਈ | समारोह और छपाई |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Langar and kitchen | ਲੰਗਰ ਅਤੇ ਰਸੋਈ | लंगर और रसोई |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Cleaning and upkeep | ਸਫ਼ਾਈ ਅਤੇ ਸਾਂਭ-ਸੰਭਾਲ | सफ़ाई और रखरखाव |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Driving and lifts | ਗੱਡੀ ਚਲਾਉਣਾ ਅਤੇ ਲੈ ਕੇ ਜਾਣਾ | गाड़ी चलाना और ले जाना |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Visiting and company | ਮਿਲਣ ਜਾਣਾ ਅਤੇ ਸਾਥ ਦੇਣਾ | मिलने जाना और साथ देना |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Shopping and errands | ਖ਼ਰੀਦਦਾਰੀ ਅਤੇ ਛੋਟੇ ਕੰਮ | ख़रीदारी और छोटे काम |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Teaching and reading | ਪੜ੍ਹਾਉਣਾ ਅਤੇ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਣਾ | पढ़ाना और पढ़कर सुनाना |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Repairs and building | ਮੁਰੰਮਤ ਅਤੇ ਉਸਾਰੀ | मरम्मत और निर्माण |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Care and health support | ਦੇਖਭਾਲ ਅਤੇ ਸਿਹਤ ਵਿੱਚ ਮਦਦ | देखभाल और सेहत में मदद |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Spam or a scam | ਫ਼ਜ਼ੂਲ ਜਾਂ ਧੋਖਾ | फ़ालतू या धोखा |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Wrong or out of date | ਗ਼ਲਤ ਜਾਂ ਪੁਰਾਣੀ | ग़लत या पुरानी |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Offensive or unsafe | ਅਪਮਾਨਜਨਕ ਜਾਂ ਅਸੁਰੱਖਿਅਤ | अपमानजनक या असुरक्षित |
| src/kirat/logic.ts (Kirat: tabs, kinds of post, categories, reasons to report) (NEW DRAFT) | Something else | ਕੁਝ ਹੋਰ | कुछ और |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Find work, hire, list a business or a service, or ask for one. Offer or ask for seva, announce a satsang, or ask the sangat to join in an ardas. Every post is read before it is shown. There is no money in Kirat: no donations, payments or bookings. | ਕੰਮ ਲੱਭੋ, ਕਿਸੇ ਨੂੰ ਕੰਮ ਤੇ ਰੱਖੋ, ਆਪਣਾ ਕਾਰੋਬਾਰ ਜਾਂ ਸੇਵਾ ਦੱਸੋ, ਜਾਂ ਮਦਦ ਮੰਗੋ। ਸੇਵਾ ਕਰੋ ਜਾਂ ਸੇਵਾ ਲਈ ਬੇਨਤੀ ਕਰੋ, ਸਤਸੰਗ ਦੀ ਸੂਚਨਾ ਦਿਓ, ਜਾਂ ਸੰਗਤ ਨੂੰ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਲਈ ਬੇਨਤੀ ਕਰੋ। ਹਰ ਪੋਸਟ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। ਕਿਰਤ ਵਿੱਚ ਪੈਸੇ ਦਾ ਕੋਈ ਲੈਣ-ਦੇਣ ਨਹੀਂ: ਨਾ ਦਾਨ, ਨਾ ਭੁਗਤਾਨ, ਨਾ ਬੁਕਿੰਗ। | काम ढूँढें, किसी को काम पर रखें, अपना कारोबार या सेवा बताएँ, या मदद माँगें। सेवा करें या सेवा के लिए विनती करें, सत्संग की सूचना दें, या संगत को अरदास में शामिल होने की विनती करें। हर पोस्ट दिखाने से पहले पढ़ी जाती है। किरत में पैसे का कोई लेन-देन नहीं: न दान, न भुगतान, न बुकिंग। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Kirat is not available yet. | ਕਿਰਤ ਹਾਲੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। | किरत अभी उपलब्ध नहीं है। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Kirat needs the app to be connected to its server, which this build is not. | ਕਿਰਤ ਲਈ ਐਪ ਦਾ ਆਪਣੇ ਸਰਵਰ ਨਾਲ ਜੁੜਿਆ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ; ਐਪ ਦਾ ਇਹ ਰੂਪ ਜੁੜਿਆ ਨਹੀਂ ਹੈ। | किरत के लिए ऐप का अपने सर्वर से जुड़ा होना ज़रूरी है; ऐप का यह रूप जुड़ा नहीं है। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Search posts | ਪੋਸਟਾਂ ਖੋਜੋ | पोस्ट खोजें |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | All cities | ਸਾਰੇ ਸ਼ਹਿਰ | सभी शहर |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | All categories | ਸਾਰੀਆਂ ਸ਼੍ਰੇਣੀਆਂ | सभी श्रेणियाँ |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | City | ਸ਼ਹਿਰ | शहर |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Category | ਸ਼੍ਰੇਣੀ | श्रेणी |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Post to Kirat | ਕਿਰਤ ਵਿੱਚ ਪਾਓ | किरत में डालें |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Loading posts… | ਪੋਸਟਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ… | पोस्ट लोड हो रही हैं… |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | The posts could not be loaded. Please check your connection and try again. | ਪੋਸਟਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पोस्ट लोड नहीं हो सकीं। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No posts yet | ਹਾਲੇ ਕੋਈ ਪੋਸਟ ਨਹੀਂ | अभी कोई पोस्ट नहीं |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No post matches | ਕੋਈ ਪੋਸਟ ਮੇਲ ਨਹੀਂ ਖਾਂਦੀ | कोई पोस्ट मेल नहीं खाती |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No jobs are listed yet. Be the first to post one: you can say you are hiring, or that you are looking for work. | ਹਾਲੇ ਕੋਈ ਨੌਕਰੀ ਨਹੀਂ ਪਾਈ ਗਈ। ਪਹਿਲ ਤੁਸੀਂ ਕਰੋ: ਦੱਸੋ ਕਿ ਤੁਸੀਂ ਕਿਸੇ ਨੂੰ ਕੰਮ ਤੇ ਰੱਖਣਾ ਹੈ ਜਾਂ ਤੁਹਾਨੂੰ ਕੰਮ ਚਾਹੀਦਾ ਹੈ। | अभी कोई नौकरी नहीं डाली गई। पहल आप करें: बताएँ कि आपको किसी को काम पर रखना है या आपको काम चाहिए। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No businesses or services are listed yet. Be the first to list yours. | ਹਾਲੇ ਕੋਈ ਕਾਰੋਬਾਰ ਜਾਂ ਸੇਵਾ ਨਹੀਂ ਪਾਈ ਗਈ। ਸਭ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣੀ ਪਾਓ। | अभी कोई कारोबार या सेवा नहीं डाली गई। सबसे पहले अपनी डालें। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No seva is listed yet. You can offer your time, or ask for a helping hand. Seva here is always free. | ਹਾਲੇ ਕੋਈ ਸੇਵਾ ਨਹੀਂ ਪਾਈ ਗਈ। ਤੁਸੀਂ ਆਪਣਾ ਸਮਾਂ ਦੇ ਸਕਦੇ ਹੋ, ਜਾਂ ਮਦਦ ਮੰਗ ਸਕਦੇ ਹੋ। ਇੱਥੇ ਸੇਵਾ ਹਮੇਸ਼ਾ ਮੁਫ਼ਤ ਹੈ। | अभी कोई सेवा नहीं डाली गई। आप अपना समय दे सकते हैं, या मदद माँग सकते हैं। यहाँ सेवा हमेशा मुफ़्त है। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No satsang is announced yet. If your sangat is gathering, tell people the day, the time and the place. | ਹਾਲੇ ਕਿਸੇ ਸਤਸੰਗ ਦੀ ਸੂਚਨਾ ਨਹੀਂ ਹੈ। ਜੇ ਤੁਹਾਡੀ ਸੰਗਤ ਜੁੜ ਰਹੀ ਹੈ, ਤਾਂ ਦਿਨ, ਸਮਾਂ ਅਤੇ ਥਾਂ ਦੱਸੋ। | अभी किसी सत्संग की सूचना नहीं है। यदि आपकी संगत जुड़ रही है, तो दिन, समय और जगह बताएँ। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No ardas requests yet. If you would like the sangat to join in an ardas for you or your family, you can ask here. | ਹਾਲੇ ਅਰਦਾਸ ਲਈ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ। ਜੇ ਤੁਸੀਂ ਚਾਹੁੰਦੇ ਹੋ ਕਿ ਸੰਗਤ ਤੁਹਾਡੇ ਜਾਂ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਲਈ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਵੇ, ਤਾਂ ਇੱਥੇ ਬੇਨਤੀ ਕਰ ਸਕਦੇ ਹੋ। | अभी अरदास के लिए कोई विनती नहीं। यदि आप चाहते हैं कि संगत आपके या आपके परिवार के लिए अरदास में शामिल हो, तो यहाँ विनती कर सकते हैं। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | No requests yet. If you need a service, ask for it here. | ਹਾਲੇ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ। ਜੇ ਤੁਹਾਨੂੰ ਕੋਈ ਸੇਵਾ ਚਾਹੀਦੀ ਹੈ, ਤਾਂ ਇੱਥੇ ਪੁੱਛੋ। | अभी कोई अनुरोध नहीं। यदि आपको कोई सेवा चाहिए, तो यहाँ पूछें। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Seva is given freely. Kirat is not a place to ask for or send money. | ਸੇਵਾ ਨਿਸ਼ਕਾਮ ਹੁੰਦੀ ਹੈ। ਕਿਰਤ ਪੈਸੇ ਮੰਗਣ ਜਾਂ ਭੇਜਣ ਦੀ ਥਾਂ ਨਹੀਂ ਹੈ। | सेवा निष्काम होती है। किरत पैसे माँगने या भेजने की जगह नहीं है। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Sangat Saathi does not book places or take payments. Contact the host to ask about the gathering. | ਸੰਗਤ ਸਾਥੀ ਥਾਂ ਬੁੱਕ ਨਹੀਂ ਕਰਦਾ ਅਤੇ ਨਾ ਹੀ ਭੁਗਤਾਨ ਲੈਂਦਾ ਹੈ। ਇਕੱਠ ਬਾਰੇ ਪੁੱਛਣ ਲਈ ਪ੍ਰਬੰਧਕ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। | संगत साथी जगह बुक नहीं करता और न ही भुगतान लेता है। आयोजन के बारे में पूछने के लिए आयोजक से संपर्क करें। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Only a first name, or no name at all, is shown. Do not put phone numbers or email addresses in your request. | ਸਿਰਫ਼ ਪਹਿਲਾ ਨਾਮ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ, ਜਾਂ ਕੋਈ ਨਾਮ ਨਹੀਂ। ਆਪਣੀ ਬੇਨਤੀ ਵਿੱਚ ਫ਼ੋਨ ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਪਤੇ ਨਾ ਲਿਖੋ। | केवल पहला नाम दिखाया जाता है, या कोई नाम नहीं। अपनी विनती में फ़ोन नंबर या ईमेल पते न लिखें। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Asked by | ਬੇਨਤੀ ਕਰਨ ਵਾਲੇ | विनती करने वाले |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Anonymous | ਬਿਨਾਂ ਨਾਮ | बिना नाम |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Try other words, or clear the city and category. | ਹੋਰ ਸ਼ਬਦ ਅਜ਼ਮਾਓ, ਜਾਂ ਸ਼ਹਿਰ ਅਤੇ ਸ਼੍ਰੇਣੀ ਹਟਾਓ। | दूसरे शब्द आज़माएँ, या शहर और श्रेणी हटाएँ। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | 1 post | 1 ਪੋਸਟ | 1 पोस्ट |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | {n} posts | {n} ਪੋਸਟਾਂ | {n} पोस्ट |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Showing {shown} of {total} posts | {total} ਵਿੱਚੋਂ {shown} ਪੋਸਟਾਂ ਦਿਖਾ ਰਹੇ ਹਾਂ | {total} में से {shown} पोस्ट दिखा रहे हैं |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | More posts could not be loaded. Please check your connection and try again. | ਹੋਰ ਪੋਸਟਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | और पोस्ट लोड नहीं हो सकीं। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Posted today | ਅੱਜ ਪਾਈ | आज डाली |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Posted yesterday | ਕੱਲ੍ਹ ਪਾਈ | कल डाली |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Posted {n} days ago | {n} ਦਿਨ ਪਹਿਲਾਂ ਪਾਈ | {n} दिन पहले डाली |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Ends today | ਅੱਜ ਖ਼ਤਮ | आज समाप्त |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Ends tomorrow | ਕੱਲ੍ਹ ਖ਼ਤਮ | कल समाप्त |
| app/kirat/index.tsx (Kirat: the list of posts) (NEW DRAFT) | Ends in {n} days | {n} ਦਿਨਾਂ ਵਿੱਚ ਖ਼ਤਮ | {n} दिन में समाप्त |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | I want to post | ਮੈਂ ਪੋਸਟ ਕਰਨੀ ਹੈ | मुझे पोस्ट करना है |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Search this list | ਇਸ ਸੂਚੀ ਵਿੱਚ ਖੋਜੋ | इस सूची में खोजें |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Opens a list you can search | ਇੱਕ ਸੂਚੀ ਖੁੱਲ੍ਹਦੀ ਹੈ ਜਿਸ ਵਿੱਚ ਤੁਸੀਂ ਖੋਜ ਸਕਦੇ ਹੋ | एक सूची खुलती है जिसमें आप खोज सकते हैं |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Nothing in the list matches. | ਸੂਚੀ ਵਿੱਚ ਕੁਝ ਮੇਲ ਨਹੀਂ ਖਾਂਦਾ। | सूची में कुछ मेल नहीं खाता। |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Choose | ਚੁਣੋ | चुनें |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Use "{text}" | "{text}" ਵਰਤੋ | "{text}" इस्तेमाल करें |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | {text} (your own) | {text} (ਤੁਹਾਡਾ ਆਪਣਾ) | {text} (आपका अपना) |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Type what you want to post | ਲਿਖੋ ਕਿ ਤੁਸੀਂ ਕੀ ਪੋਸਟ ਕਰਨਾ ਹੈ | लिखें कि आपको क्या पोस्ट करना है |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | For example: Carpool, Rental room, Lost and found. | ਜਿਵੇਂ: ਸਾਂਝੀ ਗੱਡੀ, ਕਿਰਾਏ ਦਾ ਕਮਰਾ, ਗੁਆਚਿਆ ਤੇ ਲੱਭਿਆ ਸਮਾਨ। | जैसे: साझा गाड़ी, किराए का कमरा, खोया-पाया सामान। |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Type your own category | ਆਪਣੀ ਸ਼੍ਰੇਣੀ ਲਿਖੋ | अपनी श्रेणी लिखें |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | For example: Bee keeping, Pottery, Translation. | ਜਿਵੇਂ: ਮਧੂ-ਮੱਖੀ ਪਾਲਣ, ਮਿੱਟੀ ਦੇ ਭਾਂਡੇ, ਅਨੁਵਾਦ। | जैसे: मधुमक्खी पालन, मिट्टी के बर्तन, अनुवाद। |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | It is kept on this phone and offered next time. Others see it after your post is approved. | ਇਹ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੀ ਜਾਂਦੀ ਹੈ ਅਤੇ ਅਗਲੀ ਵਾਰ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ। ਬਾਕੀਆਂ ਨੂੰ ਤੁਹਾਡੀ ਪੋਸਟ ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ ਦਿਸਦੀ ਹੈ। | यह इस फ़ोन में रखी जाती है और अगली बार दिखाई जाती है। बाकी लोगों को आपकी पोस्ट मंज़ूर होने के बाद दिखती है। |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Type a name first. | ਪਹਿਲਾਂ ਨਾਮ ਲਿਖੋ। | पहले नाम लिखें। |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Write at least 2 characters. | ਘੱਟੋ-ਘੱਟ 2 ਅੱਖਰ ਲਿਖੋ। | कम से कम 2 अक्षर लिखें। |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | This can be at most {max} characters. | ਇਹ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | यह अधिक से अधिक {max} अक्षरों का हो सकता है। |
| src/kirat/Picker.tsx (Kirat: the lists you can search, and your own name under Other) (NEW DRAFT) | Write only a short name, with no phone number or email address. | ਸਿਰਫ਼ ਛੋਟਾ ਨਾਮ ਲਿਖੋ, ਬਿਨਾਂ ਫ਼ੋਨ ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਪਤੇ ਦੇ। | केवल छोटा नाम लिखें, बिना फ़ोन नंबर या ईमेल पते के। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your post is read by a person before it is shown, usually within a few days. Do not send money to anyone you do not know. | ਤੁਹਾਡੀ ਪੋਸਟ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਵਿਅਕਤੀ ਪੜ੍ਹਦਾ ਹੈ, ਆਮ ਤੌਰ ਤੇ ਕੁਝ ਦਿਨਾਂ ਵਿੱਚ। ਜਿਸ ਨੂੰ ਤੁਸੀਂ ਨਹੀਂ ਜਾਣਦੇ, ਉਸ ਨੂੰ ਪੈਸੇ ਨਾ ਭੇਜੋ। | आपकी पोस्ट दिखाने से पहले एक व्यक्ति पढ़ता है, आमतौर पर कुछ दिनों में। जिसे आप नहीं जानते, उसे पैसे न भेजें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | What do you want to post? | ਤੁਸੀਂ ਕੀ ਪੋਸਟ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ? | आप क्या पोस्ट करना चाहते हैं? |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Title | ਸਿਰਲੇਖ | शीर्षक |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Description | ਵੇਰਵਾ | विवरण |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | For example: Lifts to the gurdwara on Sundays, Help needed with langar. | ਜਿਵੇਂ: ਐਤਵਾਰ ਨੂੰ ਗੁਰਦੁਆਰੇ ਲੈ ਕੇ ਜਾਣਾ, ਲੰਗਰ ਵਿੱਚ ਮਦਦ ਚਾਹੀਦੀ ਹੈ। | जैसे: रविवार को गुरुद्वारे ले जाना, लंगर में मदद चाहिए। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | For example: Weekly satsang, Akhand path, Kirtan darbar. | ਜਿਵੇਂ: ਹਫ਼ਤਾਵਾਰੀ ਸਤਸੰਗ, ਅਖੰਡ ਪਾਠ, ਕੀਰਤਨ ਦਰਬਾਰ। | जैसे: साप्ताहिक सत्संग, अखंड पाठ, कीर्तन दरबार। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | For example: Ardas for my mother’s health. | ਜਿਵੇਂ: ਮੇਰੇ ਮਾਤਾ ਜੀ ਦੀ ਸਿਹਤ ਲਈ ਅਰਦਾਸ। | जैसे: मेरी माता जी की सेहत के लिए अरदास। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | For example: Cook needed, Truck driver looking for work, Tailoring and alterations. | ਜਿਵੇਂ: ਰਸੋਈਏ ਦੀ ਲੋੜ ਹੈ, ਟਰੱਕ ਡਰਾਈਵਰ ਨੂੰ ਕੰਮ ਚਾਹੀਦਾ ਹੈ, ਕੱਪੜਿਆਂ ਦੀ ਸਿਲਾਈ। | जैसे: रसोइए की ज़रूरत है, ट्रक ड्राइवर को काम चाहिए, कपड़ों की सिलाई। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | What help is offered or needed, when, and where. Seva is free: no payment. | ਕਿਹੜੀ ਮਦਦ ਦੇ ਸਕਦੇ ਹੋ ਜਾਂ ਚਾਹੀਦੀ ਹੈ, ਕਦੋਂ ਅਤੇ ਕਿੱਥੇ। ਸੇਵਾ ਮੁਫ਼ਤ ਹੈ: ਕੋਈ ਭੁਗਤਾਨ ਨਹੀਂ। | कौन-सी मदद दे सकते हैं या चाहिए, कब और कहाँ। सेवा मुफ़्त है: कोई भुगतान नहीं। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | What is happening, who is welcome, and anything people should know. | ਕੀ ਹੋ ਰਿਹਾ ਹੈ, ਕੌਣ ਆ ਸਕਦਾ ਹੈ, ਅਤੇ ਹੋਰ ਜੋ ਲੋਕਾਂ ਨੂੰ ਪਤਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। | क्या हो रहा है, कौन आ सकता है, और जो कुछ लोगों को पता होना चाहिए। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | What you would like the sangat to join in an ardas for. Keep it short and kind. | ਤੁਸੀਂ ਸੰਗਤ ਤੋਂ ਕਿਸ ਲਈ ਅਰਦਾਸ ਚਾਹੁੰਦੇ ਹੋ। ਛੋਟਾ ਅਤੇ ਪਿਆਰ ਨਾਲ ਲਿਖੋ। | आप संगत से किसके लिए अरदास चाहते हैं। छोटा और प्रेम से लिखें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | What the work or service is, hours, pay if you like, and anything people should know. | ਕੰਮ ਜਾਂ ਸੇਵਾ ਕੀ ਹੈ, ਸਮਾਂ, ਚਾਹੋ ਤਾਂ ਤਨਖ਼ਾਹ, ਅਤੇ ਹੋਰ ਜੋ ਲੋਕਾਂ ਨੂੰ ਪਤਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। | काम या सेवा क्या है, समय, चाहें तो वेतन, और जो कुछ लोगों को पता होना चाहिए। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your first name | ਤੁਹਾਡਾ ਪਹਿਲਾ ਨਾਮ | आपका पहला नाम |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | First name only, no surname. | ਸਿਰਫ਼ ਪਹਿਲਾ ਨਾਮ, ਗੋਤ ਨਹੀਂ। | केवल पहला नाम, उपनाम नहीं। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Post without my name (anonymous) | ਮੇਰੇ ਨਾਮ ਤੋਂ ਬਿਨਾਂ ਪੋਸਟ ਕਰੋ | मेरे नाम के बिना पोस्ट करें |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | I agree that this request, and my first name if I gave it, can be seen by anyone using Kirat. | ਮੈਂ ਸਹਿਮਤ ਹਾਂ ਕਿ ਇਹ ਬੇਨਤੀ, ਅਤੇ ਜੇ ਮੈਂ ਲਿਖਿਆ ਹੈ ਤਾਂ ਮੇਰਾ ਪਹਿਲਾ ਨਾਮ, ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਵੇਖ ਸਕਦਾ ਹੈ। | मैं सहमत हूँ कि यह विनती, और यदि मैंने लिखा है तो मेरा पहला नाम, किरत इस्तेमाल करने वाला हर कोई देख सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Venue | ਸਥਾਨ | आयोजन की जगह |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The gurdwara, hall or address where the satsang is held. | ਗੁਰਦੁਆਰਾ, ਹਾਲ ਜਾਂ ਪਤਾ ਜਿੱਥੇ ਸਤਸੰਗ ਹੋਵੇਗਾ। | गुरुद्वारा, हॉल या पता जहाँ सत्संग होगा। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Date | ਤਾਰੀਖ਼ | तारीख़ |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Year-month-day, for example 2027-01-15. | ਸਾਲ-ਮਹੀਨਾ-ਦਿਨ, ਜਿਵੇਂ 2027-01-15। | साल-महीना-दिन, जैसे 2027-01-15। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Time (optional) | ਸਮਾਂ (ਮਰਜ਼ੀ ਅਨੁਸਾਰ) | समय (वैकल्पिक) |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | On a 24-hour clock, for example 18:30. | 24 ਘੰਟੇ ਵਾਲੀ ਘੜੀ ਅਨੁਸਾਰ, ਜਿਵੇਂ 18:30। | 24 घंटे वाली घड़ी के अनुसार, जैसे 18:30। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | This post is shown until the day of the satsang has passed. | ਇਹ ਪੋਸਟ ਸਤਸੰਗ ਦਾ ਦਿਨ ਲੰਘਣ ਤੱਕ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ। | यह पोस्ट सत्संग का दिन बीतने तक दिखाई जाती है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | This post is shown for 45 days from its approval. | ਇਹ ਪੋਸਟ ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ 45 ਦਿਨ ਤੱਕ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ। | यह पोस्ट मंज़ूर होने से 45 दिन तक दिखाई जाती है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | This post stays until you delete it in My posts, or until it is taken down. | ਇਹ ਪੋਸਟ ਓਦੋਂ ਤੱਕ ਰਹਿੰਦੀ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇਸ ਨੂੰ "ਮੇਰੀਆਂ ਪੋਸਟਾਂ" ਵਿੱਚੋਂ ਨਹੀਂ ਮਿਟਾਉਂਦੇ, ਜਾਂ ਇਸ ਨੂੰ ਹਟਾਇਆ ਨਹੀਂ ਜਾਂਦਾ। | यह पोस्ट तब तक रहती है जब तक आप इसे "मेरी पोस्ट" से नहीं मिटाते, या इसे हटाया नहीं जाता। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | How can people reach you? | ਲੋਕ ਤੁਹਾਡੇ ਨਾਲ ਕਿਵੇਂ ਸੰਪਰਕ ਕਰਨ? | लोग आपसे कैसे संपर्क करें? |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Give at least one. Anyone who opens your post can see these details. | ਘੱਟੋ-ਘੱਟ ਇੱਕ ਲਿਖੋ। ਤੁਹਾਡੀ ਪੋਸਟ ਖੋਲ੍ਹਣ ਵਾਲਾ ਹਰ ਕੋਈ ਇਹ ਵੇਰਵੇ ਵੇਖ ਸਕਦਾ ਹੈ। | कम से कम एक लिखें। आपकी पोस्ट खोलने वाला हर कोई ये विवरण देख सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your name (optional) | ਤੁਹਾਡਾ ਨਾਮ (ਮਰਜ਼ੀ ਅਨੁਸਾਰ) | आपका नाम (वैकल्पिक) |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Phone number | ਫ਼ੋਨ ਨੰਬਰ | फ़ोन नंबर |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | WhatsApp number | WhatsApp ਨੰਬਰ | WhatsApp नंबर |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Email address | ਈਮੇਲ ਪਤਾ | ईमेल पता |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | I agree that anyone using Kirat can see the contact details above. | ਮੈਂ ਸਹਿਮਤ ਹਾਂ ਕਿ ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਉੱਪਰ ਲਿਖੇ ਸੰਪਰਕ ਵੇਰਵੇ ਵੇਖ ਸਕਦਾ ਹੈ। | मैं सहमत हूँ कि किरत इस्तेमाल करने वाला हर कोई ऊपर लिखे संपर्क विवरण देख सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Sending… | ਭੇਜ ਰਹੇ ਹਾਂ… | भेज रहे हैं… |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Thank you | ਧੰਨਵਾਦ | धन्यवाद |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your post has been received. It will show in Kirat once it has been read and approved. | ਤੁਹਾਡੀ ਪੋਸਟ ਮਿਲ ਗਈ ਹੈ। ਪੜ੍ਹੇ ਅਤੇ ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ ਇਹ ਕਿਰਤ ਵਿੱਚ ਦਿਸੇਗੀ। | आपकी पोस्ट मिल गई है। पढ़े और मंज़ूर होने के बाद यह किरत में दिखेगी। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Post another | ਇੱਕ ਹੋਰ ਪੋਸਟ ਕਰੋ | एक और पोस्ट करें |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The post could not be sent. Please check your connection and try again. | ਪੋਸਟ ਭੇਜੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पोस्ट भेजी नहीं जा सकी। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | You have sent a lot of posts in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਪੋਸਟਾਂ ਭੇਜੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में बहुत पोस्ट भेजी हैं। कृपया थोड़ी देर बाद फिर कोशिश करें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Kirat is very busy just now. Please try again in a day or two. | ਕਿਰਤ ਇਸ ਵੇਲੇ ਬਹੁਤ ਰੁੱਝਿਆ ਹੋਇਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ-ਦੋ ਦਿਨਾਂ ਵਿੱਚ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | किरत अभी बहुत व्यस्त है। कृपया एक-दो दिन में फिर कोशिश करें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Kirat is full just now. Please try again later. | ਕਿਰਤ ਇਸ ਵੇਲੇ ਭਰਿਆ ਹੋਇਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਬਾਅਦ ਵਿੱਚ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | किरत अभी भरा हुआ है। कृपया बाद में फिर कोशिश करें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | This post has already been sent. | ਇਹ ਪੋਸਟ ਪਹਿਲਾਂ ਹੀ ਭੇਜੀ ਜਾ ਚੁੱਕੀ ਹੈ। | यह पोस्ट पहले ही भेजी जा चुकी है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Change your post | ਆਪਣੀ ਪੋਸਟ ਬਦਲੋ | अपनी पोस्ट बदलें |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your changes are read by a person before the post is shown again. Until then it is hidden. | ਪੋਸਟ ਦੁਬਾਰਾ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਤੁਹਾਡੀਆਂ ਤਬਦੀਲੀਆਂ ਇੱਕ ਵਿਅਕਤੀ ਪੜ੍ਹਦਾ ਹੈ। ਓਦੋਂ ਤੱਕ ਇਹ ਲੁਕੀ ਰਹਿੰਦੀ ਹੈ। | पोस्ट फिर दिखाने से पहले आपके बदलाव एक व्यक्ति पढ़ता है। तब तक यह छिपी रहती है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Loading your post… | ਤੁਹਾਡੀ ਪੋਸਟ ਲੋਡ ਹੋ ਰਹੀ ਹੈ… | आपकी पोस्ट लोड हो रही है… |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your post could not be loaded. Please check your connection and try again. | ਤੁਹਾਡੀ ਪੋਸਟ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपकी पोस्ट लोड नहीं हो सकी। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | This post is not there any more, so it cannot be changed. | ਇਹ ਪੋਸਟ ਹੁਣ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਇਸ ਨੂੰ ਬਦਲਿਆ ਨਹੀਂ ਜਾ ਸਕਦਾ। | यह पोस्ट अब नहीं है, इसलिए इसे बदला नहीं जा सकता। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Send changes for approval | ਤਬਦੀਲੀਆਂ ਮਨਜ਼ੂਰੀ ਲਈ ਭੇਜੋ | बदलाव मंज़ूरी के लिए भेजें |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Changes sent | ਤਬਦੀਲੀਆਂ ਭੇਜੀਆਂ ਗਈਆਂ | बदलाव भेजे गए |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your changes have been received. The post is hidden until it has been read and approved again. | ਤੁਹਾਡੀਆਂ ਤਬਦੀਲੀਆਂ ਮਿਲ ਗਈਆਂ ਹਨ। ਪੋਸਟ ਦੁਬਾਰਾ ਪੜ੍ਹੇ ਅਤੇ ਮਨਜ਼ੂਰ ਹੋਣ ਤੱਕ ਲੁਕੀ ਰਹੇਗੀ। | आपके बदलाव मिल गए हैं। पोस्ट फिर पढ़े और मंज़ूर होने तक छिपी रहेगी। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Photos (optional) | ਤਸਵੀਰਾਂ (ਮਰਜ਼ੀ ਅਨੁਸਾਰ) | तस्वीरें (वैकल्पिक) |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Up to 4 pictures (JPEG, PNG or WebP, at most 3 MB each). They are shown only once your post is approved. Where a picture was taken is removed. | 4 ਤਸਵੀਰਾਂ ਤੱਕ (JPEG, PNG ਜਾਂ WebP, ਹਰ ਇੱਕ ਵੱਧ ਤੋਂ ਵੱਧ 3 MB)। ਇਹ ਪੋਸਟ ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ ਹੀ ਦਿਖਾਈਆਂ ਜਾਂਦੀਆਂ ਹਨ। ਤਸਵੀਰ ਕਿੱਥੇ ਖਿੱਚੀ ਗਈ ਸੀ, ਇਹ ਜਾਣਕਾਰੀ ਹਟਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ। | 4 तस्वीरें तक (JPEG, PNG या WebP, हर एक अधिक से अधिक 3 MB)। ये पोस्ट मंज़ूर होने के बाद ही दिखाई जाती हैं। तस्वीर कहाँ खींची गई थी, यह जानकारी हटा दी जाती है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Add a photo | ਤਸਵੀਰ ਜੋੜੋ | तस्वीर जोड़ें |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Add another photo | ਇੱਕ ਹੋਰ ਤਸਵੀਰ ਜੋੜੋ | एक और तस्वीर जोड़ें |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Remove photo | ਤਸਵੀਰ ਹਟਾਓ | तस्वीर हटाएँ |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Remove photo {n} | ਤਸਵੀਰ {n} ਹਟਾਓ | तस्वीर {n} हटाएँ |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Photo {n} | ਤਸਵੀਰ {n} | तस्वीर {n} |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Adding the photo… | ਤਸਵੀਰ ਜੋੜੀ ਜਾ ਰਹੀ ਹੈ… | तस्वीर जोड़ी जा रही है… |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Choose a JPEG, PNG or WebP picture. | JPEG, PNG ਜਾਂ WebP ਤਸਵੀਰ ਚੁਣੋ। | JPEG, PNG या WebP तस्वीर चुनें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Photos can be JPEG, PNG or WebP pictures. | ਤਸਵੀਰਾਂ JPEG, PNG ਜਾਂ WebP ਹੋ ਸਕਦੀਆਂ ਹਨ। | तस्वीरें JPEG, PNG या WebP हो सकती हैं। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | That photo is larger than 3 MB. Choose a smaller one. | ਉਹ ਤਸਵੀਰ 3 MB ਤੋਂ ਵੱਡੀ ਹੈ। ਛੋਟੀ ਤਸਵੀਰ ਚੁਣੋ। | वह तस्वीर 3 MB से बड़ी है। छोटी तस्वीर चुनें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The photo could not be added. Please check your connection and try again. | ਤਸਵੀਰ ਜੋੜੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | तस्वीर जोड़ी नहीं जा सकी। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Sangat Saathi needs your permission to choose a photo. You can allow it in your phone settings. | ਤਸਵੀਰ ਚੁਣਨ ਲਈ ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਤੁਹਾਡੀ ਇਜਾਜ਼ਤ ਚਾਹੀਦੀ ਹੈ। ਤੁਸੀਂ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦੇ ਸਕਦੇ ਹੋ। | तस्वीर चुनने के लिए संगत साथी को आपकी अनुमति चाहिए। आप फ़ोन की सेटिंग्स में अनुमति दे सकते हैं। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | You can add at most {max} photos. | ਤੁਸੀਂ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਤਸਵੀਰਾਂ ਜੋੜ ਸਕਦੇ ਹੋ। | आप अधिक से अधिक {max} तस्वीरें जोड़ सकते हैं। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | You have added a lot of photos in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਤਸਵੀਰਾਂ ਜੋੜੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में बहुत तस्वीरें जोड़ी हैं। कृपया थोड़ी देर बाद फिर कोशिश करें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | This photo is waiting for approval. | ਇਹ ਤਸਵੀਰ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹੈ। | यह तस्वीर मंज़ूरी के इंतज़ार में है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Video link (optional) | ਵੀਡੀਓ ਲਿੰਕ (ਮਰਜ਼ੀ ਅਨੁਸਾਰ) | वीडियो लिंक (वैकल्पिक) |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | A YouTube or Vimeo link. It opens inside the app. | YouTube ਜਾਂ Vimeo ਦਾ ਲਿੰਕ। ਇਹ ਐਪ ਦੇ ਅੰਦਰ ਹੀ ਖੁੱਲ੍ਹਦਾ ਹੈ। | YouTube या Vimeo का लिंक। यह ऐप के अंदर ही खुलता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Choose what you want to post. | ਚੁਣੋ ਕਿ ਤੁਸੀਂ ਕੀ ਪੋਸਟ ਕਰਨਾ ਹੈ। | चुनें कि आपको क्या पोस्ट करना है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write at least 2 characters, for example Carpool. | ਘੱਟੋ-ਘੱਟ 2 ਅੱਖਰ ਲਿਖੋ, ਜਿਵੇਂ ਸਾਂਝੀ ਗੱਡੀ। | कम से कम 2 अक्षर लिखें, जैसे साझा गाड़ी। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Type what you want to post, for example Carpool. | ਲਿਖੋ ਕਿ ਤੁਸੀਂ ਕੀ ਪੋਸਟ ਕਰਨਾ ਹੈ, ਜਿਵੇਂ ਸਾਂਝੀ ਗੱਡੀ। | लिखें कि आपको क्या पोस्ट करना है, जैसे साझा गाड़ी। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The title needs at least {min} characters. | ਸਿਰਲੇਖ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ {min} ਅੱਖਰ ਚਾਹੀਦੇ ਹਨ। | शीर्षक में कम से कम {min} अक्षर चाहिए। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write a title. | ਸਿਰਲੇਖ ਲਿਖੋ। | शीर्षक लिखें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The title can be at most {max} characters. | ਸਿਰਲੇਖ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | शीर्षक अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Say a little more: at least {min} characters. | ਥੋੜ੍ਹਾ ਹੋਰ ਦੱਸੋ: ਘੱਟੋ-ਘੱਟ {min} ਅੱਖਰ। | थोड़ा और बताएँ: कम से कम {min} अक्षर। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write a description. | ਵੇਰਵਾ ਲਿਖੋ। | विवरण लिखें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The description can be at most {max} characters. | ਵੇਰਵਾ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | विवरण अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write your first name, or choose to post without a name. | ਆਪਣਾ ਪਹਿਲਾ ਨਾਮ ਲਿਖੋ, ਜਾਂ ਬਿਨਾਂ ਨਾਮ ਪੋਸਟ ਕਰਨਾ ਚੁਣੋ। | अपना पहला नाम लिखें, या बिना नाम पोस्ट करना चुनें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your first name needs at least 2 characters. | ਤੁਹਾਡੇ ਪਹਿਲੇ ਨਾਮ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ 2 ਅੱਖਰ ਚਾਹੀਦੇ ਹਨ। | आपके पहले नाम में कम से कम 2 अक्षर चाहिए। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Your first name can be at most {max} characters. | ਤੁਹਾਡਾ ਪਹਿਲਾ ਨਾਮ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | आपका पहला नाम अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write your first name only: letters, with no spaces, digits or symbols. Or choose to post without a name. | ਸਿਰਫ਼ ਆਪਣਾ ਪਹਿਲਾ ਨਾਮ ਲਿਖੋ: ਅੱਖਰ, ਬਿਨਾਂ ਖ਼ਾਲੀ ਥਾਂ, ਅੰਕਾਂ ਜਾਂ ਚਿੰਨ੍ਹਾਂ ਦੇ। ਜਾਂ ਬਿਨਾਂ ਨਾਮ ਪੋਸਟ ਕਰਨਾ ਚੁਣੋ। | केवल अपना पहला नाम लिखें: अक्षर, बिना खाली जगह, अंक या चिह्नों के। या बिना नाम पोस्ट करना चुनें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Please leave phone numbers and email addresses out of an ardas request. Anyone using Kirat can read it. | ਕਿਰਪਾ ਕਰਕੇ ਅਰਦਾਸ ਦੀ ਬੇਨਤੀ ਵਿੱਚ ਫ਼ੋਨ ਨੰਬਰ ਅਤੇ ਈਮੇਲ ਪਤੇ ਨਾ ਲਿਖੋ। ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਇਸ ਨੂੰ ਪੜ੍ਹ ਸਕਦਾ ਹੈ। | कृपया अरदास की विनती में फ़ोन नंबर और ईमेल पते न लिखें। किरत इस्तेमाल करने वाला हर कोई इसे पढ़ सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Please tick the box to agree that this request, and your first name if you gave it, can be seen by anyone using Kirat. | ਕਿਰਪਾ ਕਰਕੇ ਖ਼ਾਨੇ ਤੇ ਨਿਸ਼ਾਨ ਲਾ ਕੇ ਸਹਿਮਤੀ ਦਿਓ ਕਿ ਇਹ ਬੇਨਤੀ, ਅਤੇ ਜੇ ਤੁਸੀਂ ਲਿਖਿਆ ਹੈ ਤਾਂ ਤੁਹਾਡਾ ਪਹਿਲਾ ਨਾਮ, ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਵੇਖ ਸਕਦਾ ਹੈ। | कृपया खाने पर निशान लगाकर सहमति दें कि यह विनती, और यदि आपने लिखा है तो आपका पहला नाम, किरत इस्तेमाल करने वाला हर कोई देख सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Choose a category. | ਸ਼੍ਰੇਣੀ ਚੁਣੋ। | श्रेणी चुनें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The category can be at most {max} characters. | ਸ਼੍ਰੇਣੀ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦੀ ਹੋ ਸਕਦੀ ਹੈ। | श्रेणी अधिक से अधिक {max} अक्षरों की हो सकती है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write only the name of the category, with no phone number or email address. | ਸਿਰਫ਼ ਸ਼੍ਰੇਣੀ ਦਾ ਨਾਮ ਲਿਖੋ, ਬਿਨਾਂ ਫ਼ੋਨ ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਪਤੇ ਦੇ। | केवल श्रेणी का नाम लिखें, बिना फ़ोन नंबर या ईमेल पते के। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Paste a YouTube or Vimeo link, for example https://www.youtube.com/watch?v=... Or leave it empty. | YouTube ਜਾਂ Vimeo ਦਾ ਲਿੰਕ ਪਾਓ, ਜਿਵੇਂ https://www.youtube.com/watch?v=... ਜਾਂ ਇਸ ਨੂੰ ਖ਼ਾਲੀ ਛੱਡੋ। | YouTube या Vimeo का लिंक डालें, जैसे https://www.youtube.com/watch?v=... या इसे खाली छोड़ें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The venue needs at least 3 characters. | ਸਥਾਨ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ 3 ਅੱਖਰ ਚਾਹੀਦੇ ਹਨ। | जगह के नाम में कम से कम 3 अक्षर चाहिए। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write the venue. | ਸਥਾਨ ਲਿਖੋ। | आयोजन की जगह लिखें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The venue can be at most {max} characters. | ਸਥਾਨ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | जगह का नाम अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write the date as year-month-day, for example 2027-01-15. | ਤਾਰੀਖ਼ ਸਾਲ-ਮਹੀਨਾ-ਦਿਨ ਲਿਖੋ, ਜਿਵੇਂ 2027-01-15। | तारीख़ साल-महीना-दिन लिखें, जैसे 2027-01-15। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | That date has already passed. | ਉਹ ਤਾਰੀਖ਼ ਲੰਘ ਚੁੱਕੀ ਹੈ। | वह तारीख़ बीत चुकी है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The date can be at most {max} days ahead. | ਤਾਰੀਖ਼ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਦਿਨ ਅੱਗੇ ਦੀ ਹੋ ਸਕਦੀ ਹੈ। | तारीख़ अधिक से अधिक {max} दिन आगे की हो सकती है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write the time as hours:minutes on a 24-hour clock, for example 18:30, or leave it empty. | ਸਮਾਂ 24 ਘੰਟੇ ਵਾਲੀ ਘੜੀ ਅਨੁਸਾਰ ਘੰਟੇ:ਮਿੰਟ ਲਿਖੋ, ਜਿਵੇਂ 18:30, ਜਾਂ ਖ਼ਾਲੀ ਛੱਡੋ। | समय 24 घंटे वाली घड़ी के अनुसार घंटे:मिनट लिखें, जैसे 18:30, या खाली छोड़ें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write the city. | ਸ਼ਹਿਰ ਲਿਖੋ। | शहर लिखें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The city can be at most {max} characters. | ਸ਼ਹਿਰ ਦਾ ਨਾਮ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | शहर का नाम अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Write the country. | ਦੇਸ਼ ਲਿਖੋ। | देश लिखें। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The country can be at most {max} characters. | ਦੇਸ਼ ਦਾ ਨਾਮ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | देश का नाम अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The name can be at most {max} characters. | ਨਾਮ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | नाम अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The phone number can be at most {max} characters. | ਫ਼ੋਨ ਨੰਬਰ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | फ़ोन नंबर अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The WhatsApp number can be at most {max} characters. | WhatsApp ਨੰਬਰ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | WhatsApp नंबर अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The phone number should be a phone number with 7 to 15 digits, for example +1 604 555 0123. | ਫ਼ੋਨ ਨੰਬਰ 7 ਤੋਂ 15 ਅੰਕਾਂ ਦਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ, ਜਿਵੇਂ +1 604 555 0123। | फ़ोन नंबर 7 से 15 अंकों का होना चाहिए, जैसे +1 604 555 0123। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The WhatsApp number should be a phone number with 7 to 15 digits, for example +1 604 555 0123. | WhatsApp ਨੰਬਰ 7 ਤੋਂ 15 ਅੰਕਾਂ ਦਾ ਫ਼ੋਨ ਨੰਬਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ, ਜਿਵੇਂ +1 604 555 0123। | WhatsApp नंबर 7 से 15 अंकों का फ़ोन नंबर होना चाहिए, जैसे +1 604 555 0123। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | The email address can be at most {max} characters. | ਈਮੇਲ ਪਤਾ ਵੱਧ ਤੋਂ ਵੱਧ {max} ਅੱਖਰਾਂ ਦਾ ਹੋ ਸਕਦਾ ਹੈ। | ईमेल पता अधिक से अधिक {max} अक्षरों का हो सकता है। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | That email address does not look right. It should be like name@example.com. | ਉਹ ਈਮੇਲ ਪਤਾ ਠੀਕ ਨਹੀਂ ਲੱਗਦਾ। ਇਹ name@example.com ਵਰਗਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। | वह ईमेल पता ठीक नहीं लगता। यह name@example.com जैसा होना चाहिए। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Give at least one way to reach you: a phone number, a WhatsApp number or an email address. | ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਦਾ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਤਰੀਕਾ ਲਿਖੋ: ਫ਼ੋਨ ਨੰਬਰ, WhatsApp ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਪਤਾ। | आपसे संपर्क का कम से कम एक तरीका लिखें: फ़ोन नंबर, WhatsApp नंबर या ईमेल पता। |
| app/kirat/post.tsx (Kirat: the form to post or change a post) (NEW DRAFT) | Please tick the box to agree that anyone using Kirat can see your contact details. | ਕਿਰਪਾ ਕਰਕੇ ਖ਼ਾਨੇ ਤੇ ਨਿਸ਼ਾਨ ਲਾ ਕੇ ਸਹਿਮਤੀ ਦਿਓ ਕਿ ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਤੁਹਾਡੇ ਸੰਪਰਕ ਵੇਰਵੇ ਵੇਖ ਸਕਦਾ ਹੈ। | कृपया खाने पर निशान लगाकर सहमति दें कि किरत इस्तेमाल करने वाला हर कोई आपके संपर्क विवरण देख सकता है। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | My posts | ਮੇਰੀਆਂ ਪੋਸਟਾਂ | मेरी पोस्ट |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Posts sent from this phone. You can change or delete them here. A changed post is read again before it is shown. | ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜੀਆਂ ਪੋਸਟਾਂ। ਤੁਸੀਂ ਇੱਥੇ ਇਨ੍ਹਾਂ ਨੂੰ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕਦੇ ਹੋ। ਬਦਲੀ ਹੋਈ ਪੋਸਟ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਦੁਬਾਰਾ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। | इस फ़ोन से भेजी गई पोस्ट। आप यहाँ इन्हें बदल या मिटा सकते हैं। बदली हुई पोस्ट दिखाने से पहले फिर पढ़ी जाती है। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Posts you send from this phone show here, so you can change or delete them later. | ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜੀਆਂ ਤੁਹਾਡੀਆਂ ਪੋਸਟਾਂ ਇੱਥੇ ਦਿਸਦੀਆਂ ਹਨ, ਤਾਂ ਜੋ ਤੁਸੀਂ ਬਾਅਦ ਵਿੱਚ ਇਨ੍ਹਾਂ ਨੂੰ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕੋ। | इस फ़ोन से भेजी गई आपकी पोस्ट यहाँ दिखती हैं, ताकि आप बाद में इन्हें बदल या मिटा सकें। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Loading your posts… | ਤੁਹਾਡੀਆਂ ਪੋਸਟਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ… | आपकी पोस्ट लोड हो रही हैं… |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Your posts could not be loaded. Please check your connection and try again. | ਤੁਹਾਡੀਆਂ ਪੋਸਟਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपकी पोस्ट लोड नहीं हो सकीं। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | You have opened or changed your posts many times in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਆਪਣੀਆਂ ਪੋਸਟਾਂ ਕਈ ਵਾਰ ਖੋਲ੍ਹੀਆਂ ਜਾਂ ਬਦਲੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में अपनी पोस्ट कई बार खोली या बदली हैं। कृपया थोड़ी देर बाद फिर कोशिश करें। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | This phone keeps a private key for each post you send. If you remove the app or clear its data, you can no longer change or delete those posts here; use Report on the post to ask for it to be taken down. | ਇਹ ਫ਼ੋਨ ਤੁਹਾਡੀ ਭੇਜੀ ਹਰ ਪੋਸਟ ਲਈ ਇੱਕ ਨਿੱਜੀ ਕੁੰਜੀ ਰੱਖਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਐਪ ਹਟਾ ਦਿਓ ਜਾਂ ਇਸ ਦਾ ਡਾਟਾ ਮਿਟਾ ਦਿਓ, ਤਾਂ ਤੁਸੀਂ ਉਹ ਪੋਸਟਾਂ ਇੱਥੇ ਬਦਲ ਜਾਂ ਮਿਟਾ ਨਹੀਂ ਸਕੋਗੇ; ਪੋਸਟ ਹਟਵਾਉਣ ਲਈ ਉਸ ਉੱਤੇ "ਇਸ ਪੋਸਟ ਦੀ ਰਿਪੋਰਟ ਕਰੋ" ਵਰਤੋ। | यह फ़ोन आपकी भेजी हर पोस्ट के लिए एक निजी कुंजी रखता है। यदि आप ऐप हटा दें या उसका डेटा मिटा दें, तो आप वे पोस्ट यहाँ बदल या मिटा नहीं सकेंगे; पोस्ट हटवाने के लिए उस पर "इस पोस्ट की रिपोर्ट करें" इस्तेमाल करें। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Waiting for approval | ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ | मंज़ूरी के इंतज़ार में |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Public | ਸਭ ਨੂੰ ਦਿਸਦੀ ਹੈ | सबको दिखती है |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Ended | ਖ਼ਤਮ ਹੋ ਗਈ | समाप्त हो गई |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Not approved | ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋਈ | मंज़ूर नहीं हुई |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | No longer on Kirat | ਹੁਣ ਕਿਰਤ ਉੱਤੇ ਨਹੀਂ ਹੈ | अब किरत पर नहीं है |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | It is read by a person before it is shown. | ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇਸ ਨੂੰ ਇੱਕ ਵਿਅਕਤੀ ਪੜ੍ਹਦਾ ਹੈ। | दिखाने से पहले इसे एक व्यक्ति पढ़ता है। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Anyone using Kirat can see it. | ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਇਸ ਨੂੰ ਵੇਖ ਸਕਦਾ ਹੈ। | किरत इस्तेमाल करने वाला हर कोई इसे देख सकता है। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | It is no longer shown. Change it to send it again for approval. | ਇਹ ਹੁਣ ਨਹੀਂ ਦਿਖਾਈ ਜਾਂਦੀ। ਦੁਬਾਰਾ ਮਨਜ਼ੂਰੀ ਲਈ ਭੇਜਣ ਵਾਸਤੇ ਇਸ ਨੂੰ ਬਦਲੋ। | यह अब नहीं दिखाई जाती। फिर मंज़ूरी के लिए भेजने हेतु इसे बदलें। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | It was not approved, so it is not shown. You can change it and send it again. | ਇਹ ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋਈ, ਇਸ ਲਈ ਦਿਖਾਈ ਨਹੀਂ ਜਾਂਦੀ। ਤੁਸੀਂ ਇਸ ਨੂੰ ਬਦਲ ਕੇ ਦੁਬਾਰਾ ਭੇਜ ਸਕਦੇ ਹੋ। | यह मंज़ूर नहीं हुई, इसलिए दिखाई नहीं जाती। आप इसे बदलकर फिर भेज सकते हैं। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | It has been deleted or has ended long ago. | ਇਹ ਮਿਟਾ ਦਿੱਤੀ ਗਈ ਹੈ ਜਾਂ ਬਹੁਤ ਪਹਿਲਾਂ ਖ਼ਤਮ ਹੋ ਚੁੱਕੀ ਹੈ। | यह मिटा दी गई है या बहुत पहले समाप्त हो चुकी है। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Remove from this list | ਇਸ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟਾਓ | इस सूची से हटाएँ |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Delete this post for good? This cannot be undone. | ਕੀ ਇਹ ਪੋਸਟ ਹਮੇਸ਼ਾ ਲਈ ਮਿਟਾਉਣੀ ਹੈ? ਇਸ ਨੂੰ ਵਾਪਸ ਨਹੀਂ ਲਿਆਂਦਾ ਜਾ ਸਕਦਾ। | क्या यह पोस्ट हमेशा के लिए मिटानी है? इसे वापस नहीं लाया जा सकता। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Yes, delete it | ਹਾਂ, ਮਿਟਾਓ | हाँ, मिटाएँ |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Deleting… | ਮਿਟਾ ਰਹੇ ਹਾਂ… | मिटा रहे हैं… |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | Your post has been deleted. | ਤੁਹਾਡੀ ਪੋਸਟ ਮਿਟਾ ਦਿੱਤੀ ਗਈ ਹੈ। | आपकी पोस्ट मिटा दी गई है। |
| app/kirat/mine.tsx (Kirat: My posts) (NEW DRAFT) | The post could not be deleted. Please check your connection and try again. | ਪੋਸਟ ਮਿਟਾਈ ਨਹੀਂ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पोस्ट मिटाई नहीं जा सकी। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | You have opened a lot of posts in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਪੋਸਟਾਂ ਖੋਲ੍ਹੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में बहुत पोस्ट खोली हैं। कृपया थोड़ी देर बाद फिर कोशिश करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | This post is not there any more. It may have ended or been taken down. | ਇਹ ਪੋਸਟ ਹੁਣ ਨਹੀਂ ਹੈ। ਹੋ ਸਕਦਾ ਹੈ ਇਹ ਖ਼ਤਮ ਹੋ ਗਈ ਹੋਵੇ ਜਾਂ ਹਟਾ ਦਿੱਤੀ ਗਈ ਹੋਵੇ। | यह पोस्ट अब नहीं है। हो सकता है यह समाप्त हो गई हो या हटा दी गई हो। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Sangat Saathi does not open your phone, WhatsApp or email app. Copy the detail and use it there. | ਸੰਗਤ ਸਾਥੀ ਤੁਹਾਡੀ ਫ਼ੋਨ, WhatsApp ਜਾਂ ਈਮੇਲ ਐਪ ਨਹੀਂ ਖੋਲ੍ਹਦਾ। ਵੇਰਵਾ ਕਾਪੀ ਕਰੋ ਅਤੇ ਉੱਥੇ ਵਰਤੋ। | संगत साथी आपका फ़ोन, WhatsApp या ईमेल ऐप नहीं खोलता। विवरण कॉपी करें और वहाँ इस्तेमाल करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Back to Kirat | ਕਿਰਤ ਤੇ ਵਾਪਸ | किरत पर वापस |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Email | ਈਮੇਲ | ईमेल |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Copy number to call | ਕਾਲ ਕਰਨ ਲਈ ਨੰਬਰ ਕਾਪੀ ਕਰੋ | कॉल करने के लिए नंबर कॉपी करें |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Copy WhatsApp number | WhatsApp ਨੰਬਰ ਕਾਪੀ ਕਰੋ | WhatsApp नंबर कॉपी करें |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Copy email address | ਈਮੇਲ ਪਤਾ ਕਾਪੀ ਕਰੋ | ईमेल पता कॉपी करें |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | The phone number is copied. Paste it in your phone app to call. | ਫ਼ੋਨ ਨੰਬਰ ਕਾਪੀ ਹੋ ਗਿਆ। ਕਾਲ ਕਰਨ ਲਈ ਇਸ ਨੂੰ ਆਪਣੀ ਫ਼ੋਨ ਐਪ ਵਿੱਚ ਪੇਸਟ ਕਰੋ। | फ़ोन नंबर कॉपी हो गया। कॉल करने के लिए इसे अपने फ़ोन ऐप में पेस्ट करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | The WhatsApp number is copied. Paste it in WhatsApp to message. | WhatsApp ਨੰਬਰ ਕਾਪੀ ਹੋ ਗਿਆ। ਸੁਨੇਹਾ ਭੇਜਣ ਲਈ ਇਸ ਨੂੰ WhatsApp ਵਿੱਚ ਪੇਸਟ ਕਰੋ। | WhatsApp नंबर कॉपी हो गया। संदेश भेजने के लिए इसे WhatsApp में पेस्ट करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | The email address is copied. Paste it in your email app. | ਈਮੇਲ ਪਤਾ ਕਾਪੀ ਹੋ ਗਿਆ। ਇਸ ਨੂੰ ਆਪਣੀ ਈਮੇਲ ਐਪ ਵਿੱਚ ਪੇਸਟ ਕਰੋ। | ईमेल पता कॉपी हो गया। इसे अपने ईमेल ऐप में पेस्ट करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Shared from Kirat in Sangat Saathi | ਸੰਗਤ ਸਾਥੀ ਦੇ ਕਿਰਤ ਭਾਗ ਤੋਂ ਸਾਂਝਾ ਕੀਤਾ | संगत साथी के किरत भाग से साझा किया |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Report this post | ਇਸ ਪੋਸਟ ਦੀ ਰਿਪੋਰਟ ਕਰੋ | इस पोस्ट की रिपोर्ट करें |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Why are you reporting this post? | ਤੁਸੀਂ ਇਸ ਪੋਸਟ ਦੀ ਰਿਪੋਰਟ ਕਿਉਂ ਕਰ ਰਹੇ ਹੋ? | आप इस पोस्ट की रिपोर्ट क्यों कर रहे हैं? |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Add a note (optional) | ਕੁਝ ਲਿਖੋ (ਮਰਜ਼ੀ ਅਨੁਸਾਰ) | कुछ लिखें (वैकल्पिक) |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Send report | ਰਿਪੋਰਟ ਭੇਜੋ | रिपोर्ट भेजें |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Thank you. Your report has been sent and will be looked at. | ਧੰਨਵਾਦ। ਤੁਹਾਡੀ ਰਿਪੋਰਟ ਭੇਜ ਦਿੱਤੀ ਗਈ ਹੈ ਅਤੇ ਵੇਖੀ ਜਾਵੇਗੀ। | धन्यवाद। आपकी रिपोर्ट भेज दी गई है और देखी जाएगी। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | The report could not be sent. Please check your connection and try again. | ਰਿਪੋਰਟ ਭੇਜੀ ਨਹੀਂ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | रिपोर्ट भेजी नहीं जा सकी। कृपया अपना कनेक्शन देखें और फिर कोशिश करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Choose why you are reporting this post. | ਚੁਣੋ ਕਿ ਤੁਸੀਂ ਇਸ ਪੋਸਟ ਦੀ ਰਿਪੋਰਟ ਕਿਉਂ ਕਰ ਰਹੇ ਹੋ। | चुनें कि आप इस पोस्ट की रिपोर्ट क्यों कर रहे हैं। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | You have sent a lot of reports in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਰਿਪੋਰਟਾਂ ਭੇਜੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में बहुत रिपोर्ट भेजी हैं। कृपया थोड़ी देर बाद फिर कोशिश करें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Sangat Saathi does not check the people or businesses here. Meet in a public place, and never send money before you are sure. | ਸੰਗਤ ਸਾਥੀ ਇੱਥੇ ਦੇ ਲੋਕਾਂ ਜਾਂ ਕਾਰੋਬਾਰਾਂ ਦੀ ਜਾਂਚ ਨਹੀਂ ਕਰਦਾ। ਜਨਤਕ ਥਾਂ ਤੇ ਮਿਲੋ, ਅਤੇ ਪੂਰਾ ਯਕੀਨ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ਕਦੇ ਪੈਸੇ ਨਾ ਭੇਜੋ। | संगत साथी यहाँ के लोगों या कारोबारों की जाँच नहीं करता। सार्वजनिक जगह पर मिलें, और पूरा यक़ीन होने से पहले कभी पैसे न भेजें। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | It could not be copied. You can select the text above and copy it yourself. | ਇਹ ਕਾਪੀ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਤੁਸੀਂ ਉੱਪਰਲੀ ਲਿਖਤ ਚੁਣ ਕੇ ਆਪ ਕਾਪੀ ਕਰ ਸਕਦੇ ਹੋ। | यह कॉपी नहीं हो सका। आप ऊपर का लेख चुनकर ख़ुद कॉपी कर सकते हैं। |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Video | ਵੀਡੀਓ | वीडियो |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Watch the video | ਵੀਡੀਓ ਵੇਖੋ | वीडियो देखें |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | Copy video link | ਵੀਡੀਓ ਲਿੰਕ ਕਾਪੀ ਕਰੋ | वीडियो लिंक कॉपी करें |
| app/kirat/[id].tsx (Kirat: one post, its contact and Report) (NEW DRAFT) | The video link is copied. | ਵੀਡੀਓ ਲਿੰਕ ਕਾਪੀ ਹੋ ਗਿਆ। | वीडियो लिंक कॉपी हो गया। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Calm | ਸ਼ਾਂਤੀ | शांति |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Slow down and breathe | ਹੌਲੀ ਹੋਵੋ ਅਤੇ ਸਾਹ ਲਓ | धीमे हों और साँस लें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Confidence | ਆਤਮ-ਵਿਸ਼ਵਾਸ | आत्मविश्वास |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Trust yourself | ਆਪਣੇ ਆਪ ਤੇ ਭਰੋਸਾ ਰੱਖੋ | अपने आप पर भरोसा रखें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Gratitude | ਸ਼ੁਕਰਾਨਾ | कृतज्ञता |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Notice the good | ਚੰਗੇ ਵੱਲ ਧਿਆਨ ਦਿਓ | अच्छे पर ध्यान दें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Health | ਸਿਹਤ | सेहत |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Gentle daily care | ਰੋਜ਼ ਦੀ ਨਰਮ ਸੰਭਾਲ | रोज़ की कोमल देखभाल |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Focus | ਧਿਆਨ | ध्यान |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | One thing at a time | ਇੱਕ ਵੇਲੇ ਇੱਕ ਕੰਮ | एक समय में एक काम |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Sleep | ਨੀਂਦ | नींद |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Wind down for the night | ਰਾਤ ਲਈ ਮਨ ਨੂੰ ਆਰਾਮ ਦਿਓ | रात के लिए मन को आराम दें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Courage | ਹਿੰਮਤ | हिम्मत |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Keep your spirits high | ਹੌਸਲਾ ਬੁਲੰਦ ਰੱਖੋ | हौसला बुलंद रखें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | The voice at the volume you choose. | ਆਵਾਜ਼ ਤੁਹਾਡੀ ਚੁਣੀ ਉੱਚਾਈ ਤੇ। | आवाज़ आपकी चुनी ऊँचाई पर। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Whisper | ਫੁਸਫੁਸਾਹਟ | फुसफुसाहट |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | The voice sits quietly under the background sound. It never goes below a level you can hear if you listen for it. | ਆਵਾਜ਼ ਪਿਛੋਕੜ ਦੀ ਧੁਨ ਹੇਠਾਂ ਹੌਲੀ ਰਹਿੰਦੀ ਹੈ। ਇਹ ਕਦੇ ਇੰਨੀ ਹੌਲੀ ਨਹੀਂ ਹੁੰਦੀ ਕਿ ਧਿਆਨ ਦੇਣ ਤੇ ਵੀ ਸੁਣਾਈ ਨਾ ਦੇਵੇ। | आवाज़ पृष्ठभूमि की ध्वनि के नीचे धीमी रहती है। यह कभी इतनी धीमी नहीं होती कि ध्यान देने पर भी सुनाई न दे। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Silent (Experimental) | ਚੁੱਪ (ਪਰਖ ਅਧੀਨ) | मौन (परीक्षण के तौर पर) |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Each line flashes softly on screen while a very quiet voice reads the same line, over a low background: your background sound, or else a soft noise made by the app. | ਹਰ ਸਤਰ ਸਕਰੀਨ ਉੱਤੇ ਹੌਲੀ ਜਿਹੀ ਝਪਕਦੀ ਹੈ ਅਤੇ ਬਹੁਤ ਹੌਲੀ ਆਵਾਜ਼ ਉਹੀ ਸਤਰ ਪੜ੍ਹਦੀ ਹੈ, ਮੱਧਮ ਪਿਛੋਕੜ ਦੇ ਨਾਲ: ਤੁਹਾਡੀ ਚੁਣੀ ਧੁਨ, ਜਾਂ ਐਪ ਦੀ ਬਣਾਈ ਮੱਧਮ ਆਵਾਜ਼। | हर पंक्ति स्क्रीन पर हल्के से झपकती है और बहुत धीमी आवाज़ वही पंक्ति पढ़ती है, मद्धम पृष्ठभूमि के साथ: आपकी चुनी ध्वनि, या ऐप की बनाई मद्धम आवाज़। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | No voice | ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ | कोई आवाज़ नहीं |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Words on screen only. | ਸਿਰਫ਼ ਸਕਰੀਨ ਉੱਤੇ ਸ਼ਬਦ। | केवल स्क्रीन पर शब्द। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Phone's voice | ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ | फ़ोन की आवाज़ |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Your phone reads each line aloud. Free, and works without internet. | ਤੁਹਾਡਾ ਫ਼ੋਨ ਹਰ ਸਤਰ ਬੋਲ ਕੇ ਪੜ੍ਹਦਾ ਹੈ। ਮੁਫ਼ਤ, ਅਤੇ ਬਿਨਾਂ ਇੰਟਰਨੈੱਟ ਚੱਲਦਾ ਹੈ। | आपका फ़ोन हर पंक्ति बोलकर पढ़ता है। मुफ़्त, और बिना इंटरनेट चलता है। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | My own voice | ਮੇਰੀ ਆਪਣੀ ਆਵਾਜ਼ | मेरी अपनी आवाज़ |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Lines you have recorded play in your voice. Lines without a recording use the phone's voice. | ਜਿਹੜੀਆਂ ਸਤਰਾਂ ਤੁਸੀਂ ਰਿਕਾਰਡ ਕੀਤੀਆਂ ਹਨ ਉਹ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਵਿੱਚ ਚੱਲਦੀਆਂ ਹਨ। ਬਾਕੀ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਵਿੱਚ। | जो पंक्तियाँ आपने रिकॉर्ड की हैं वे आपकी आवाज़ में चलती हैं। बाकी फ़ोन की आवाज़ में। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Cream | ਕਰੀਮ | क्रीम |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Marigold | ਗੇਂਦਾ | गेंदा |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Mint | ਪੁਦੀਨਾ | पुदीना |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Dusk | ਸ਼ਾਮ | साँझ |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Navy | ਗੂੜ੍ਹਾ ਨੀਲਾ | गहरा नीला |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Chardi Kala | ਚੜ੍ਹਦੀ ਕਲਾ | चढ़दी कला |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Positive affirmations are not switched on yet. | ਸਕਾਰਾਤਮਕ ਕਥਨ ਹਾਲੇ ਚਾਲੂ ਨਹੀਂ ਹਨ। | सकारात्मक कथन अभी चालू नहीं हैं। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Pick a theme. Short, kind sentences show on screen one at a time. You can add a voice and a soft background sound if you like. | ਇੱਕ ਵਿਸ਼ਾ ਚੁਣੋ। ਛੋਟੇ, ਪਿਆਰੇ ਵਾਕ ਇੱਕ-ਇੱਕ ਕਰਕੇ ਸਕਰੀਨ ਉੱਤੇ ਆਉਂਦੇ ਹਨ। ਚਾਹੋ ਤਾਂ ਆਵਾਜ਼ ਅਤੇ ਪਿਛੋਕੜ ਦੀ ਮੱਧਮ ਧੁਨ ਵੀ ਜੋੜ ਸਕਦੇ ਹੋ। | एक विषय चुनें। छोटे, स्नेह भरे वाक्य एक-एक करके स्क्रीन पर आते हैं। चाहें तो आवाज़ और पृष्ठभूमि की मद्धम ध्वनि भी जोड़ सकते हैं। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Positive affirmations are for encouragement. It is not a replacement for professional help: if you are struggling, please talk to a doctor or someone you trust. Do not use it while driving. | ਸਕਾਰਾਤਮਕ ਕਥਨ ਹੌਸਲਾ ਦੇਣ ਲਈ ਹਨ। ਇਹ ਮਾਹਰ ਦੀ ਮਦਦ ਦੀ ਥਾਂ ਨਹੀਂ ਲੈਂਦੇ: ਜੇ ਤੁਸੀਂ ਔਖੇ ਹੋ, ਤਾਂ ਕਿਰਪਾ ਕਰਕੇ ਡਾਕਟਰ ਜਾਂ ਕਿਸੇ ਭਰੋਸੇ ਵਾਲੇ ਨਾਲ ਗੱਲ ਕਰੋ। ਗੱਡੀ ਚਲਾਉਂਦੇ ਸਮੇਂ ਇਸ ਨੂੰ ਨਾ ਵਰਤੋ। | सकारात्मक कथन हौसला देने के लिए हैं। ये विशेषज्ञ की मदद की जगह नहीं लेते: यदि आप कठिनाई में हैं, तो कृपया डॉक्टर या किसी भरोसेमंद व्यक्ति से बात करें। गाड़ी चलाते समय इसका उपयोग न करें। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Tap “I understand” above to start. | ਸ਼ੁਰੂ ਕਰਨ ਲਈ ਉੱਪਰ "ਠੀਕ ਹੈ, ਸਮਝ ਲਿਆ" ਦਬਾਓ। | शुरू करने के लिए ऊपर "ठीक है, समझ लिया" दबाएँ। |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Themes | ਵਿਸ਼ੇ | विषय |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | My lists | ਮੇਰੀਆਂ ਸੂਚੀਆਂ | मेरी सूचियाँ |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Your own words, kept on this phone | ਤੁਹਾਡੇ ਆਪਣੇ ਸ਼ਬਦ, ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੇ ਹੋਏ | आपके अपने शब्द, इस फ़ोन में रखे हुए |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | See the words | ਸ਼ਬਦ ਵੇਖੋ | शब्द देखें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | See and change | ਵੇਖੋ ਅਤੇ ਬਦਲੋ | देखें और बदलें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Change the words | ਸ਼ਬਦ ਬਦਲੋ | शब्द बदलें |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Sound and look | ਆਵਾਜ਼ ਅਤੇ ਦਿੱਖ | आवाज़ और रूप |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Daily reminder | ਰੋਜ਼ ਯਾਦ ਕਰਾਓ | रोज़ याद दिलाएँ |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Voice | ਆਵਾਜ਼ | आवाज़ |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Voice volume | ਆਵਾਜ਼ ਦੀ ਉੱਚਾਈ | आवाज़ की ऊँचाई |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Background sound | ਪਿਛੋਕੜ ਦੀ ਧੁਨ | पृष्ठभूमि की ध्वनि |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | Background volume | ਪਿਛੋਕੜ ਦੀ ਧੁਨ ਦੀ ਉੱਚਾਈ | पृष्ठभूमि की ध्वनि की ऊँचाई |
| src/affirmations/strings.ts (Positive affirmations: themes, voice, sound and look) (NEW DRAFT) | {voice}, background sound, colours, daily reminder | {voice}, ਪਿਛੋਕੜ ਦੀ ਧੁਨ, ਰੰਗ, ਰੋਜ਼ ਯਾਦ ਕਰਾਉਣਾ | {voice}, पृष्ठभूमि की ध्वनि, रंग, रोज़ याद दिलाना |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | Next line | ਅਗਲੀ ਸਤਰ | अगली पंक्ति |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | Previous line | ਪਿਛਲੀ ਸਤਰ | पिछली पंक्ति |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | What's playing | ਕੀ ਚੱਲ ਰਿਹਾ ਹੈ | क्या चल रहा है |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | Showing now | ਹੁਣ ਦਿਸ ਰਿਹਾ | अभी दिख रहा |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | now showing | ਹੁਣ ਦਿਸ ਰਹੀ ਹੈ | अभी दिख रही है |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | All the words in this list | ਇਸ ਸੂਚੀ ਦੇ ਸਾਰੇ ਸ਼ਬਦ | इस सूची के सभी शब्द |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | Finished. Press play to start again. | ਖ਼ਤਮ ਹੋ ਗਿਆ। ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰਨ ਲਈ "ਚਲਾਓ" ਦਬਾਓ। | समाप्त हो गया। फिर शुरू करने के लिए "चलाएँ" दबाएँ। |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | The sleep timer stopped playing. | ਨੀਂਦ ਟਾਈਮਰ ਨੇ ਚੱਲਣਾ ਰੋਕ ਦਿੱਤਾ। | नींद टाइमर ने चलना रोक दिया। |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | Line {n} of {total} | {total} ਵਿੱਚੋਂ ਸਤਰ {n} | {total} में से पंक्ति {n} |
| app/affirmations/play.tsx (Positive affirmations: the player) (NEW DRAFT) | This list has no lines yet. Add some first. | ਇਸ ਸੂਚੀ ਵਿੱਚ ਹਾਲੇ ਕੋਈ ਸਤਰ ਨਹੀਂ। ਪਹਿਲਾਂ ਕੁਝ ਜੋੜੋ। | इस सूची में अभी कोई पंक्ति नहीं। पहले कुछ जोड़ें। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Punjabi versions are being checked by a Punjabi speaker. | ਪੰਜਾਬੀ ਰੂਪ ਇੱਕ ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲੇ ਵੱਲੋਂ ਜਾਂਚੇ ਜਾ ਰਹੇ ਹਨ। | पंजाबी रूप एक पंजाबी बोलने वाले द्वारा जाँचे जा रहे हैं। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Quick | ਤੇਜ਼ | तेज़ |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Bigger text | ਵੱਡੇ ਅੱਖਰ | बड़े अक्षर |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Show Punjabi too | ਪੰਜਾਬੀ ਵੀ ਦਿਖਾਓ | पंजाबी भी दिखाएँ |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Order | ਤਰਤੀਬ | क्रम |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | In order | ਤਰਤੀਬ ਨਾਲ | क्रम से |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Play again from the start (loop) | ਖ਼ਤਮ ਹੋਣ ਤੇ ਸ਼ੁਰੂ ਤੋਂ ਦੁਬਾਰਾ ਚਲਾਓ | समाप्त होने पर शुरू से फिर चलाएँ |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Choose a sound | ਧੁਨ ਚੁਣੋ | ध्वनि चुनें |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | A music track from the Library, streamed from its own link while you play. Out of respect, Kirtan, Paath, Katha and Dhadi are never used as a background. Nothing is downloaded or stored. | ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚੋਂ ਸੰਗੀਤ ਦਾ ਟਰੈਕ, ਜੋ ਚਲਾਉਣ ਵੇਲੇ ਆਪਣੇ ਲਿੰਕ ਤੋਂ ਚੱਲਦਾ ਹੈ। ਸਤਿਕਾਰ ਵਜੋਂ ਕੀਰਤਨ, ਪਾਠ, ਕਥਾ ਅਤੇ ਢਾਡੀ ਕਦੇ ਪਿਛੋਕੜ ਵਿੱਚ ਨਹੀਂ ਵਰਤੇ ਜਾਂਦੇ। ਕੁਝ ਵੀ ਡਾਊਨਲੋਡ ਜਾਂ ਜਮ੍ਹਾਂ ਨਹੀਂ ਹੁੰਦਾ। | लाइब्रेरी से संगीत का ट्रैक, जो चलाते समय अपने लिंक से चलता है। आदर के कारण कीर्तन, पाठ, कथा और ढाडी कभी पृष्ठभूमि में नहीं बजाए जाते। कुछ भी डाउनलोड या जमा नहीं होता। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Only music that is not Gurbani can be a background sound, and none matches yet. You can play positive affirmations without one. | ਸਿਰਫ਼ ਉਹ ਸੰਗੀਤ ਪਿਛੋਕੜ ਦੀ ਧੁਨ ਬਣ ਸਕਦਾ ਹੈ ਜੋ ਗੁਰਬਾਣੀ ਨਾ ਹੋਵੇ, ਅਤੇ ਹਾਲੇ ਕੋਈ ਨਹੀਂ ਮਿਲਿਆ। ਤੁਸੀਂ ਧੁਨ ਤੋਂ ਬਿਨਾਂ ਵੀ ਸਕਾਰਾਤਮਕ ਕਥਨ ਚਲਾ ਸਕਦੇ ਹੋ। | केवल वही संगीत पृष्ठभूमि की ध्वनि बन सकता है जो गुरबाणी न हो, और अभी कोई नहीं मिला। आप ध्वनि के बिना भी सकारात्मक कथन चला सकते हैं। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Background sounds come from the Library, which is not available in this version of the app. | ਪਿਛੋਕੜ ਦੀਆਂ ਧੁਨਾਂ ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚੋਂ ਆਉਂਦੀਆਂ ਹਨ, ਜੋ ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। | पृष्ठभूमि की ध्वनियाँ लाइब्रेरी से आती हैं, जो ऐप के इस रूप में उपलब्ध नहीं है। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Search the Library | ਲਾਇਬ੍ਰੇਰੀ ਵਿੱਚ ਖੋਜੋ | लाइब्रेरी में खोजें |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Type a title or artist | ਸਿਰਲੇਖ ਜਾਂ ਕਲਾਕਾਰ ਦਾ ਨਾਮ ਲਿਖੋ | शीर्षक या कलाकार का नाम लिखें |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Choose a background sound | ਪਿਛੋਕੜ ਦੀ ਧੁਨ ਚੁਣੋ | पृष्ठभूमि की ध्वनि चुनें |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Nothing found. Try other words. | ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। ਹੋਰ ਸ਼ਬਦ ਅਜ਼ਮਾਓ। | कुछ नहीं मिला। दूसरे शब्द आज़माएँ। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Could not reach the Library. Check your internet. | ਲਾਇਬ੍ਰੇਰੀ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕੇ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ। | लाइब्रेरी तक नहीं पहुँच सके। अपना इंटरनेट देखें। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Mode | ਢੰਗ | ढंग |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Show the Experimental Silent mode | ਪਰਖ ਅਧੀਨ "ਚੁੱਪ" ਢੰਗ ਦਿਖਾਓ | परीक्षण वाला "मौन" ढंग दिखाएँ |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Experimental: the voice is very quiet, so you may barely hear it, and its effects are not scientifically proven. | ਪਰਖ ਅਧੀਨ: ਆਵਾਜ਼ ਬਹੁਤ ਹੌਲੀ ਹੈ, ਇਸ ਲਈ ਮੁਸ਼ਕਲ ਨਾਲ ਸੁਣਾਈ ਦੇ ਸਕਦੀ ਹੈ, ਅਤੇ ਇਸ ਦਾ ਅਸਰ ਵਿਗਿਆਨਕ ਤੌਰ ਤੇ ਸਾਬਤ ਨਹੀਂ ਹੈ। | परीक्षण के तौर पर: आवाज़ बहुत धीमी है, इसलिए मुश्किल से सुनाई दे सकती है, और इसका असर वैज्ञानिक रूप से सिद्ध नहीं है। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Soft noise (made by the app) | ਮੱਧਮ ਆਵਾਜ਼ (ਐਪ ਦੀ ਬਣਾਈ) | मद्धम आवाज़ (ऐप की बनाई) |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | No background sound chosen: a soft noise made by the app plays under the quiet voice. | ਪਿਛੋਕੜ ਦੀ ਕੋਈ ਧੁਨ ਨਹੀਂ ਚੁਣੀ: ਹੌਲੀ ਆਵਾਜ਼ ਹੇਠਾਂ ਐਪ ਦੀ ਬਣਾਈ ਮੱਧਮ ਆਵਾਜ਼ ਚੱਲਦੀ ਹੈ। | पृष्ठभूमि की कोई ध्वनि नहीं चुनी: धीमी आवाज़ के नीचे ऐप की बनाई मद्धम आवाज़ चलती है। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Flashing words | ਝਪਕਦੇ ਸ਼ਬਦ | झपकते शब्द |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | In Silent mode the words flash on and off the screen (softly, never more than 3 times a second). If you or anyone watching has epilepsy or seizures, or is light-sensitive, do not use Silent mode. Stop at once if you feel unwell. | "ਚੁੱਪ" ਢੰਗ ਵਿੱਚ ਸ਼ਬਦ ਸਕਰੀਨ ਉੱਤੇ ਝਪਕਦੇ ਹਨ (ਹੌਲੀ, ਇੱਕ ਸਕਿੰਟ ਵਿੱਚ 3 ਵਾਰ ਤੋਂ ਵੱਧ ਕਦੇ ਨਹੀਂ)। ਜੇ ਤੁਹਾਨੂੰ ਜਾਂ ਵੇਖਣ ਵਾਲੇ ਕਿਸੇ ਨੂੰ ਮਿਰਗੀ ਜਾਂ ਦੌਰੇ ਪੈਂਦੇ ਹਨ, ਜਾਂ ਰੌਸ਼ਨੀ ਤੋਂ ਤਕਲੀਫ਼ ਹੁੰਦੀ ਹੈ, ਤਾਂ "ਚੁੱਪ" ਢੰਗ ਨਾ ਵਰਤੋ। ਜੇ ਤਬੀਅਤ ਠੀਕ ਨਾ ਲੱਗੇ ਤਾਂ ਤੁਰੰਤ ਬੰਦ ਕਰੋ। | "मौन" ढंग में शब्द स्क्रीन पर झपकते हैं (हल्के से, एक सेकंड में 3 बार से अधिक कभी नहीं)। यदि आपको या देखने वाले किसी को मिर्गी या दौरे पड़ते हैं, या रोशनी से तकलीफ़ होती है, तो "मौन" ढंग का उपयोग न करें। तबीयत ठीक न लगे तो तुरंत बंद करें। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Turn on | ਚਾਲੂ ਕਰੋ | चालू करें |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Volumes are capped at a safe level. | ਆਵਾਜ਼ ਸੁਰੱਖਿਅਤ ਹੱਦ ਤੋਂ ਉੱਪਰ ਨਹੀਂ ਜਾਂਦੀ। | आवाज़ सुरक्षित सीमा से ऊपर नहीं जाती। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Keep the screen on while playing | ਚੱਲਣ ਵੇਲੇ ਸਕਰੀਨ ਚਾਲੂ ਰੱਖੋ | चलते समय स्क्रीन चालू रखें |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Playing carries on with the screen off or the app in the background while a sound is playing. If you use only the phone's voice, some phones pause it in the background. | ਜਦੋਂ ਧੁਨ ਚੱਲ ਰਹੀ ਹੋਵੇ, ਸਕਰੀਨ ਬੰਦ ਹੋਣ ਜਾਂ ਐਪ ਪਿੱਛੇ ਹੋਣ ਤੇ ਵੀ ਚੱਲਣਾ ਜਾਰੀ ਰਹਿੰਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਸਿਰਫ਼ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਵਰਤਦੇ ਹੋ, ਤਾਂ ਕੁਝ ਫ਼ੋਨ ਉਸ ਨੂੰ ਪਿੱਛੇ ਰੋਕ ਦਿੰਦੇ ਹਨ। | जब ध्वनि चल रही हो, स्क्रीन बंद होने या ऐप पीछे होने पर भी चलना जारी रहता है। यदि आप केवल फ़ोन की आवाज़ इस्तेमाल करते हैं, तो कुछ फ़ोन उसे पीछे रोक देते हैं। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Remind me every day | ਮੈਨੂੰ ਰੋਜ਼ ਯਾਦ ਕਰਾਓ | मुझे रोज़ याद दिलाएँ |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Reminders are blocked for this app in your phone settings. | ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਸ ਐਪ ਲਈ ਯਾਦ ਕਰਾਉਣਾ ਬੰਦ ਕੀਤਾ ਹੋਇਆ ਹੈ। | आपके फ़ोन की सेटिंग्स में इस ऐप के लिए याद दिलाना बंद किया हुआ है। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Choose a background sound first. | ਪਹਿਲਾਂ ਪਿਛੋਕੜ ਦੀ ਧੁਨ ਚੁਣੋ। | पहले पृष्ठभूमि की ध्वनि चुनें। |
| app/affirmations/settings.tsx (Positive affirmations: Sound and look) (NEW DRAFT) | Choose a voice first. | ਪਹਿਲਾਂ ਆਵਾਜ਼ ਚੁਣੋ। | पहले आवाज़ चुनें। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | This list is not on this phone any more. | ਇਹ ਸੂਚੀ ਹੁਣ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਨਹੀਂ ਹੈ। | यह सूची अब इस फ़ोन में नहीं है। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | New list | ਨਵੀਂ ਸੂਚੀ | नई सूची |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | For example: Morning words | ਜਿਵੇਂ: ਸਵੇਰ ਦੇ ਸ਼ਬਦ | जैसे: सुबह के शब्द |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Create | ਬਣਾਓ | बनाएँ |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Add a line to this list to play it. | ਇਸ ਸੂਚੀ ਨੂੰ ਚਲਾਉਣ ਲਈ ਇੱਕ ਸਤਰ ਜੋੜੋ। | इस सूची को चलाने के लिए एक पंक्ति जोड़ें। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Rename | ਨਾਮ ਬਦਲੋ | नाम बदलें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Delete list | ਸੂਚੀ ਮਿਟਾਓ | सूची मिटाएँ |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Tap again to delete this list | ਇਹ ਸੂਚੀ ਮਿਟਾਉਣ ਲਈ ਦੁਬਾਰਾ ਦਬਾਓ | यह सूची मिटाने के लिए फिर दबाएँ |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Add a line | ਇੱਕ ਸਤਰ ਜੋੜੋ | एक पंक्ति जोड़ें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Write a short, kind sentence | ਇੱਕ ਛੋਟਾ, ਪਿਆਰਾ ਵਾਕ ਲਿਖੋ | एक छोटा, स्नेह भरा वाक्य लिखें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Add | ਜੋੜੋ | जोड़ें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Edit | ਬਦਲੋ | बदलें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Move up | ਉੱਪਰ ਕਰੋ | ऊपर करें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Move down | ਹੇਠਾਂ ਕਰੋ | नीचे करें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Copy into my lists | ਮੇਰੀਆਂ ਸੂਚੀਆਂ ਵਿੱਚ ਕਾਪੀ ਕਰੋ | मेरी सूचियों में कॉपी करें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Copied into My lists. | "ਮੇਰੀਆਂ ਸੂਚੀਆਂ" ਵਿੱਚ ਕਾਪੀ ਹੋ ਗਈ। | "मेरी सूचियाँ" में कॉपी हो गई। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | My words: {theme} | ਮੇਰੇ ਸ਼ਬਦ: {theme} | मेरे शब्द: {theme} |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Play this list | ਇਹ ਸੂਚੀ ਚਲਾਓ | यह सूची चलाएँ |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Keep each line short (140 letters or fewer). | ਹਰ ਸਤਰ ਛੋਟੀ ਰੱਖੋ (140 ਅੱਖਰ ਜਾਂ ਘੱਟ)। | हर पंक्ति छोटी रखें (140 अक्षर या कम)। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Gurbani is read with respect in the Reader and is not looped here. Please write your own words instead. | ਗੁਰਬਾਣੀ ਸਤਿਕਾਰ ਨਾਲ ਪਾਠ ਵਾਲੇ ਪੰਨੇ ਤੇ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ ਅਤੇ ਇੱਥੇ ਵਾਰ-ਵਾਰ ਨਹੀਂ ਚਲਾਈ ਜਾਂਦੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣੇ ਸ਼ਬਦ ਲਿਖੋ। | गुरबाणी आदर के साथ पाठ वाले पन्ने पर पढ़ी जाती है और यहाँ बार-बार नहीं चलाई जाती। कृपया अपने शब्द लिखें। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Write something first. | ਪਹਿਲਾਂ ਕੁਝ ਲਿਖੋ। | पहले कुछ लिखें। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Send to TV | ਟੀਵੀ ਤੇ ਭੇਜੋ | टीवी पर भेजें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | TV code | ਟੀਵੀ ਕੋਡ | टीवी कोड |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | The 6 letters on the TV | ਟੀਵੀ ਉੱਤੇ ਦਿਸਦੇ 6 ਅੱਖਰ | टीवी पर दिख रहे 6 अक्षर |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Send | ਭੇਜੋ | भेजें |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Open the Sangat Saathi TV app and type the code it shows. This sends a copy of the words in this list (text only) to the TV. Changing the copy on the TV never changes this list, and the other way round. The copy is kept on our server for 30 days after you last send it; the TV can delete it any time in its Settings. | ਸੰਗਤ ਸਾਥੀ ਦੀ ਟੀਵੀ ਐਪ ਖੋਲ੍ਹੋ ਅਤੇ ਜੋ ਕੋਡ ਦਿਸੇ ਉਹ ਇੱਥੇ ਲਿਖੋ। ਇਸ ਨਾਲ ਇਸ ਸੂਚੀ ਦੇ ਸ਼ਬਦਾਂ ਦੀ ਕਾਪੀ (ਸਿਰਫ਼ ਲਿਖਤ) ਟੀਵੀ ਨੂੰ ਜਾਂਦੀ ਹੈ। ਟੀਵੀ ਵਾਲੀ ਕਾਪੀ ਬਦਲਣ ਨਾਲ ਇਹ ਸੂਚੀ ਕਦੇ ਨਹੀਂ ਬਦਲਦੀ, ਅਤੇ ਨਾ ਹੀ ਇਸ ਦੇ ਉਲਟ। ਕਾਪੀ ਆਖ਼ਰੀ ਵਾਰ ਭੇਜਣ ਤੋਂ 30 ਦਿਨ ਬਾਅਦ ਤੱਕ ਸਾਡੇ ਸਰਵਰ ਤੇ ਰਹਿੰਦੀ ਹੈ; ਟੀਵੀ ਆਪਣੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚੋਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ ਮਿਟਾ ਸਕਦਾ ਹੈ। | संगत साथी का टीवी ऐप खोलें और जो कोड दिखे वह यहाँ लिखें। इससे इस सूची के शब्दों की कॉपी (केवल लिखावट) टीवी को जाती है। टीवी वाली कॉपी बदलने से यह सूची कभी नहीं बदलती, और न ही इसका उल्टा। कॉपी आख़िरी बार भेजने के 30 दिन बाद तक हमारे सर्वर पर रहती है; टीवी अपनी सेटिंग्स से इसे कभी भी मिटा सकता है। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Type the 6 letters and numbers shown on the TV. | ਟੀਵੀ ਉੱਤੇ ਦਿਸਦੇ 6 ਅੱਖਰ ਅਤੇ ਅੰਕ ਲਿਖੋ। | टीवी पर दिख रहे 6 अक्षर और अंक लिखें। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Could not reach the server. Check your internet and try again. | ਸਰਵਰ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕੇ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | सर्वर तक नहीं पहुँच सके। अपना इंटरनेट देखें और फिर कोशिश करें। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Sent. On the TV, press Refresh lists (yellow button). | ਭੇਜ ਦਿੱਤੀ। ਟੀਵੀ ਉੱਤੇ "Refresh lists" (ਪੀਲਾ ਬਟਨ) ਦਬਾਓ। | भेज दी गई। टीवी पर "Refresh lists" (पीला बटन) दबाएँ। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Sent again: the copy on the TV is updated. On the TV, press Refresh lists. | ਦੁਬਾਰਾ ਭੇਜੀ: ਟੀਵੀ ਵਾਲੀ ਕਾਪੀ ਨਵੀਂ ਹੋ ਗਈ। ਟੀਵੀ ਉੱਤੇ "Refresh lists" ਦਬਾਓ। | फिर भेजी: टीवी वाली कॉपी नई हो गई। टीवी पर "Refresh lists" दबाएँ। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | {n} line was left out because Gurbani is not used here. | {n} ਸਤਰ ਛੱਡੀ ਗਈ ਕਿਉਂਕਿ ਗੁਰਬਾਣੀ ਇੱਥੇ ਨਹੀਂ ਵਰਤੀ ਜਾਂਦੀ। | {n} पंक्ति छोड़ी गई क्योंकि गुरबाणी यहाँ इस्तेमाल नहीं होती। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | {n} lines were left out because Gurbani is not used here. | {n} ਸਤਰਾਂ ਛੱਡੀਆਂ ਗਈਆਂ ਕਿਉਂਕਿ ਗੁਰਬਾਣੀ ਇੱਥੇ ਨਹੀਂ ਵਰਤੀ ਜਾਂਦੀ। | {n} पंक्तियाँ छोड़ी गईं क्योंकि गुरबाणी यहाँ इस्तेमाल नहीं होती। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Send to TV needs the app to be connected to its server. | ਟੀਵੀ ਤੇ ਭੇਜਣ ਲਈ ਐਪ ਦਾ ਆਪਣੇ ਸਰਵਰ ਨਾਲ ਜੁੜਿਆ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ। | टीवी पर भेजने के लिए ऐप का अपने सर्वर से जुड़ा होना ज़रूरी है। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Recording… tap to stop | ਰਿਕਾਰਡ ਹੋ ਰਿਹਾ ਹੈ… ਰੋਕਣ ਲਈ ਦਬਾਓ | रिकॉर्ड हो रहा है… रोकने के लिए दबाएँ |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Delete recording | ਰਿਕਾਰਡਿੰਗ ਮਿਟਾਓ | रिकॉर्डिंग मिटाएँ |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Recorded | ਰਿਕਾਰਡ ਹੋ ਗਈ | रिकॉर्ड हो गई |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | The app needs the microphone to record your voice. You can allow it in your phone settings. | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰਨ ਲਈ ਐਪ ਨੂੰ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਚਾਹੀਦਾ ਹੈ। ਤੁਸੀਂ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦੇ ਸਕਦੇ ਹੋ। | आपकी आवाज़ रिकॉर्ड करने के लिए ऐप को माइक्रोफ़ोन चाहिए। आप फ़ोन की सेटिंग्स में अनुमति दे सकते हैं। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Recording your voice works in the phone app. | ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰਨਾ ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ ਚੱਲਦਾ ਹੈ। | अपनी आवाज़ रिकॉर्ड करना फ़ोन वाले ऐप में चलता है। |
| app/affirmations/list.tsx, lists.tsx (Positive affirmations: your own lists) (NEW DRAFT) | Your recording stays in this app on this phone. It is never uploaded. | ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ, ਇਸੇ ਐਪ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ। ਇਹ ਕਦੇ ਕਿਤੇ ਨਹੀਂ ਭੇਜੀ ਜਾਂਦੀ। | आपकी रिकॉर्डिंग इसी फ़ोन में, इसी ऐप में रहती है। यह कभी कहीं नहीं भेजी जाती। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Good morning. | ਸ਼ੁਭ ਸਵੇਰ। | सुप्रभात। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Good afternoon. | ਸ਼ੁਭ ਦੁਪਹਿਰ। | शुभ दोपहर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Good evening. | ਸ਼ੁਭ ਸ਼ਾਮ। | शुभ संध्या। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | I am your harmonium teacher guide. We start with one note, Sa, and add one note at a time. I will say what to practise and why, and tell you how each round went. | ਮੈਂ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖਣ ਵਿੱਚ ਤੁਹਾਡਾ ਸਹਾਇਕ ਹਾਂ। ਅਸੀਂ ਇੱਕ ਸੁਰ, ਸਾ, ਤੋਂ ਸ਼ੁਰੂ ਕਰਦੇ ਹਾਂ ਅਤੇ ਇੱਕ-ਇੱਕ ਸੁਰ ਜੋੜਦੇ ਹਾਂ। ਮੈਂ ਦੱਸਾਂਗਾ ਕਿ ਕੀ ਅਭਿਆਸ ਕਰਨਾ ਹੈ ਅਤੇ ਕਿਉਂ, ਅਤੇ ਹਰ ਗੇੜ ਕਿਵੇਂ ਰਿਹਾ। | मैं हारमोनियम सीखने में आपका सहायक हूँ। हम एक सुर, सा, से शुरू करते हैं और एक-एक सुर जोड़ते हैं। मैं बताऊँगा कि क्या अभ्यास करना है और क्यों, और हर दौर कैसा रहा। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Welcome back. | ਮੁੜ ਜੀ ਆਇਆਂ ਨੂੰ। | फिर से स्वागत है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You have passed all {n} levels. | ਤੁਸੀਂ ਸਾਰੇ {n} ਪੱਧਰ ਪਾਸ ਕਰ ਲਏ ਹਨ। | आपने सभी {n} स्तर पास कर लिए हैं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Now we keep the notes clean and steady. | ਹੁਣ ਅਸੀਂ ਸੁਰਾਂ ਨੂੰ ਸਾਫ਼ ਅਤੇ ਟਿਕਵੇਂ ਰੱਖਦੇ ਹਾਂ। | अब हम सुरों को साफ़ और सधा हुआ रखते हैं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You have passed {n} of {total} levels. | ਤੁਸੀਂ {total} ਵਿੱਚੋਂ {n} ਪੱਧਰ ਪਾਸ ਕੀਤੇ ਹਨ। | आपने {total} में से {n} स्तर पास किए हैं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Last time you practised your weak notes. | ਪਿਛਲੀ ਵਾਰ ਤੁਸੀਂ ਆਪਣੇ ਕਮਜ਼ੋਰ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ ਕੀਤਾ। | पिछली बार आपने अपने कमज़ोर सुरों का अभ्यास किया। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Last time you played level {n}. | ਪਿਛਲੀ ਵਾਰ ਤੁਸੀਂ ਪੱਧਰ {n} ਵਜਾਇਆ। | पिछली बार आपने स्तर {n} बजाया। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Keep your hand still. The new note is {surs}: say the name in your head before you press. | ਆਪਣਾ ਹੱਥ ਟਿਕਾ ਕੇ ਰੱਖੋ। ਨਵਾਂ ਸੁਰ {surs} ਹੈ: ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਮਨ ਵਿੱਚ ਨਾਮ ਬੋਲੋ। | अपना हाथ टिकाए रखें। नया सुर {surs} है: दबाने से पहले मन में नाम बोलें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Keep your hand still. The new notes are {surs}: say the name in your head before you press. | ਆਪਣਾ ਹੱਥ ਟਿਕਾ ਕੇ ਰੱਖੋ। ਨਵੇਂ ਸੁਰ {surs} ਹਨ: ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਮਨ ਵਿੱਚ ਨਾਮ ਬੋਲੋ। | अपना हाथ टिकाए रखें। नए सुर {surs} हैं: दबाने से पहले मन में नाम बोलें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Play it slowly the first time. Right notes first; the speed comes by itself. | ਪਹਿਲੀ ਵਾਰ ਹੌਲੀ ਵਜਾਓ। ਪਹਿਲਾਂ ਸਹੀ ਸੁਰ; ਰਫ਼ਤਾਰ ਆਪਣੇ ਆਪ ਆਉਂਦੀ ਹੈ। | पहली बार धीरे बजाएँ। पहले सही सुर; गति अपने आप आती है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Listen to the four clicks first, then press one note on each click, at {n} beats a minute. | ਪਹਿਲਾਂ ਚਾਰ ਕਲਿੱਕ ਸੁਣੋ, ਫਿਰ ਹਰ ਕਲਿੱਕ ਤੇ ਇੱਕ ਸੁਰ ਦਬਾਓ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ {n} ਤਾਲਾਂ ਤੇ। | पहले चार क्लिक सुनें, फिर हर क्लिक पर एक सुर दबाएँ, एक मिनट में {n} ताल पर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | The tutor waits for every key, so there is no hurry. | ਸਿਖਾਂਦਰੂ ਹਰ ਕੁੰਜੀ ਦੀ ਉਡੀਕ ਕਰਦਾ ਹੈ, ਇਸ ਲਈ ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | शिक्षक हर कुंजी का इंतज़ार करता है, इसलिए कोई जल्दी नहीं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Keep the bellows moving gently with your left hand. | ਖੱਬੇ ਹੱਥ ਨਾਲ ਧੌਂਕਣੀ ਹੌਲੀ-ਹੌਲੀ ਚਲਦੀ ਰੱਖੋ। | बाएँ हाथ से धौंकनी धीरे-धीरे चलती रखें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Every note on the harmonium is found from Sa, so Sa comes first. | ਹਾਰਮੋਨੀਅਮ ਦਾ ਹਰ ਸੁਰ ਸਾ ਤੋਂ ਲੱਭਿਆ ਜਾਂਦਾ ਹੈ, ਇਸ ਲਈ ਸਾ ਪਹਿਲਾਂ ਆਉਂਦਾ ਹੈ। | हारमोनियम का हर सुर सा से ढूँढा जाता है, इसलिए सा पहले आता है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | It brings in {surs}, next to the notes you already know. | ਇਸ ਵਿੱਚ {surs} ਜੁੜਦਾ ਹੈ, ਉਨ੍ਹਾਂ ਸੁਰਾਂ ਦੇ ਨਾਲ ਜੋ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ। | इसमें {surs} जुड़ता है, उन सुरों के साथ जो आप जानते हैं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You know these notes now. This pattern teaches the fingers to move between them without looking. | ਤੁਸੀਂ ਹੁਣ ਇਹ ਸੁਰ ਜਾਣਦੇ ਹੋ। ਇਹ ਅਭਿਆਸ ਉਂਗਲਾਂ ਨੂੰ ਬਿਨਾਂ ਵੇਖੇ ਇਨ੍ਹਾਂ ਵਿਚਕਾਰ ਚੱਲਣਾ ਸਿਖਾਉਂਦਾ ਹੈ। | आप अब ये सुर जानते हैं। यह अभ्यास उँगलियों को बिना देखे इनके बीच चलना सिखाता है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You can find the notes. Now they come on a steady click, as they do in kirtan. | ਤੁਸੀਂ ਸੁਰ ਲੱਭ ਲੈਂਦੇ ਹੋ। ਹੁਣ ਉਹ ਟਿਕਵੇਂ ਕਲਿੱਕ ਉੱਤੇ ਆਉਂਦੇ ਹਨ, ਜਿਵੇਂ ਕੀਰਤਨ ਵਿੱਚ। | आप सुर ढूँढ लेते हैं। अब वे सधे हुए क्लिक पर आते हैं, जैसे कीर्तन में। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | This short melody puts together everything from the levels before it. | ਇਹ ਛੋਟੀ ਧੁਨ ਪਹਿਲੇ ਪੱਧਰਾਂ ਦਾ ਸਭ ਕੁਝ ਜੋੜਦੀ ਹੈ। | यह छोटी धुन पहले के स्तरों का सब कुछ जोड़ती है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You passed it before with {percent}% right. Playing it again keeps it clean. | ਤੁਸੀਂ ਇਸ ਨੂੰ ਪਹਿਲਾਂ {percent}% ਸਹੀ ਨਾਲ ਪਾਸ ਕੀਤਾ ਸੀ। ਦੁਬਾਰਾ ਵਜਾਉਣ ਨਾਲ ਇਹ ਸਾਫ਼ ਰਹਿੰਦਾ ਹੈ। | आपने इसे पहले {percent}% सही के साथ पास किया था। फिर बजाने से यह साफ़ रहता है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Your best so far is {percent}% right, and it needs {n}%. | ਹੁਣ ਤੱਕ ਤੁਹਾਡਾ ਸਭ ਤੋਂ ਵਧੀਆ {percent}% ਸਹੀ ਹੈ, ਅਤੇ {n}% ਚਾਹੀਦਾ ਹੈ। | अब तक आपका सबसे अच्छा {percent}% सही है, और {n}% चाहिए। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Slow down: one right note at a time. | ਹੌਲੀ ਕਰੋ: ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਸਹੀ ਸੁਰ। | धीरे करें: एक बार में एक सही सुर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Your notes are right ({percent}%). | ਤੁਹਾਡੇ ਸੁਰ ਸਹੀ ਹਨ ({percent}%)। | आपके सुर सही हैं ({percent}%)। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Now a little quicker: your best is {n} notes a minute, and it needs about {m}. | ਹੁਣ ਥੋੜ੍ਹਾ ਤੇਜ਼: ਤੁਹਾਡਾ ਸਭ ਤੋਂ ਵਧੀਆ ਇੱਕ ਮਿੰਟ ਵਿੱਚ {n} ਸੁਰ ਹੈ, ਅਤੇ ਲਗਭਗ {m} ਚਾਹੀਦੇ ਹਨ। | अब थोड़ा तेज़: आपका सबसे अच्छा एक मिनट में {n} सुर है, और लगभग {m} चाहिए। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Now keep them on the click: wait for each click, then press. | ਹੁਣ ਇਨ੍ਹਾਂ ਨੂੰ ਕਲਿੱਕ ਉੱਤੇ ਰੱਖੋ: ਹਰ ਕਲਿੱਕ ਦੀ ਉਡੀਕ ਕਰੋ, ਫਿਰ ਦਬਾਓ। | अब इन्हें क्लिक पर रखें: हर क्लिक का इंतज़ार करें, फिर दबाएँ। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You are close: one more try should do it. | ਤੁਸੀਂ ਨੇੜੇ ਹੋ: ਇੱਕ ਹੋਰ ਕੋਸ਼ਿਸ਼ ਨਾਲ ਹੋ ਜਾਵੇਗਾ। | आप पास हैं: एक और प्रयास से हो जाएगा। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You are close: another try should do it. | ਤੁਸੀਂ ਨੇੜੇ ਹੋ: ਇੱਕ ਹੋਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ, ਹੋ ਜਾਵੇਗਾ। | आप पास हैं: एक और बार करें, हो जाएगा। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Warm up with level {n}: {title} | ਪੱਧਰ {n} ਨਾਲ ਤਿਆਰੀ ਕਰੋ: {title} | स्तर {n} से तैयारी करें: {title} |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Play level {n} once, then come back to level {m}. | ਪੱਧਰ {n} ਇੱਕ ਵਾਰ ਵਜਾਓ, ਫਿਰ ਪੱਧਰ {m} ਤੇ ਵਾਪਸ ਆਓ। | स्तर {n} एक बार बजाएँ, फिर स्तर {m} पर वापस आएँ। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Level {n} has taken {m} tries so far. | ਪੱਧਰ {n} ਵਿੱਚ ਹੁਣ ਤੱਕ {m} ਕੋਸ਼ਿਸ਼ਾਂ ਹੋ ਚੁੱਕੀਆਂ ਹਨ। | स्तर {n} में अब तक {m} प्रयास हो चुके हैं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | That is normal. | ਇਹ ਆਮ ਗੱਲ ਹੈ। | यह सामान्य है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | A round of the level before it, which you already passed, settles the fingers before you try again. | ਇਸ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲੇ ਪੱਧਰ ਦਾ ਇੱਕ ਗੇੜ, ਜੋ ਤੁਸੀਂ ਪਾਸ ਕਰ ਚੁੱਕੇ ਹੋ, ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਤੋਂ ਪਹਿਲਾਂ ਉਂਗਲਾਂ ਨੂੰ ਟਿਕਾ ਦਿੰਦਾ ਹੈ। | इससे पहले वाले स्तर का एक दौर, जो आप पास कर चुके हैं, फिर प्रयास से पहले उँगलियों को सधा देता है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Practise my weak notes first | ਪਹਿਲਾਂ ਮੇਰੇ ਕਮਜ਼ੋਰ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ | पहले मेरे कमज़ोर सुरों का अभ्यास |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | A short round of only the notes you miss most: {surs}, each between steady neighbours. | ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਸੁਰਾਂ ਦਾ ਛੋਟਾ ਗੇੜ ਜੋ ਸਭ ਤੋਂ ਵੱਧ ਖੁੰਝਦੇ ਹਨ: {surs}, ਹਰ ਇੱਕ ਪੱਕੇ ਗੁਆਂਢੀ ਸੁਰਾਂ ਵਿਚਕਾਰ। | केवल उन सुरों का छोटा दौर जो सबसे अधिक छूटते हैं: {surs}, हर एक जाने-पहचाने पड़ोसी सुरों के बीच। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Your saved marks show {surs}. | ਤੁਹਾਡੇ ਸਾਂਭੇ ਅੰਕ ਦੱਸਦੇ ਹਨ: {surs}। | आपके सहेजे अंक बताते हैं: {surs}। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | A few minutes on just those notes makes every level easier straight after. | ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਸੁਰਾਂ ਤੇ ਕੁਝ ਮਿੰਟ ਲਾਉਣ ਨਾਲ ਹਰ ਪੱਧਰ ਤੁਰੰਤ ਸੌਖਾ ਹੋ ਜਾਂਦਾ ਹੈ। | केवल उन सुरों पर कुछ मिनट देने से हर स्तर तुरंत आसान हो जाता है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | A few minutes on just those notes makes level {n} easier straight after. | ਸਿਰਫ਼ ਉਨ੍ਹਾਂ ਸੁਰਾਂ ਤੇ ਕੁਝ ਮਿੰਟ ਲਾਉਣ ਨਾਲ ਪੱਧਰ {n} ਤੁਰੰਤ ਸੌਖਾ ਹੋ ਜਾਂਦਾ ਹੈ। | केवल उन सुरों पर कुछ मिनट देने से स्तर {n} तुरंत आसान हो जाता है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Press the key that glows. Look at it before you press, not after. | ਜੋ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ ਉਹ ਦਬਾਓ। ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਵੇਖੋ, ਬਾਅਦ ਵਿੱਚ ਨਹੀਂ। | जो कुंजी चमकती है उसे दबाएँ। दबाने से पहले देखें, बाद में नहीं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Say each note name in your head as you press it. | ਹਰ ਸੁਰ ਦਬਾਉਂਦੇ ਹੋਏ ਮਨ ਵਿੱਚ ਉਸ ਦਾ ਨਾਮ ਬੋਲੋ। | हर सुर दबाते हुए मन में उसका नाम बोलें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Play level {n} again: {title} | ਪੱਧਰ {n} ਫਿਰ ਵਜਾਓ: {title} | स्तर {n} फिर बजाएँ: {title} |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Play level {n} again and aim for every note right. | ਪੱਧਰ {n} ਫਿਰ ਵਜਾਓ ਅਤੇ ਹਰ ਸੁਰ ਸਹੀ ਵਜਾਉਣ ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | स्तर {n} फिर बजाएँ और हर सुर सही बजाने की कोशिश करें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | All levels are passed. | ਸਾਰੇ ਪੱਧਰ ਪਾਸ ਹੋ ਗਏ ਹਨ। | सभी स्तर पास हो गए हैं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Level {n} has your lowest best mark ({percent}% right), so it gains the most from another round. | ਪੱਧਰ {n} ਵਿੱਚ ਤੁਹਾਡੇ ਅੰਕ ਸਭ ਤੋਂ ਘੱਟ ਹਨ ({percent}% ਸਹੀ), ਇਸ ਲਈ ਇੱਕ ਹੋਰ ਗੇੜ ਨਾਲ ਸਭ ਤੋਂ ਵੱਧ ਫ਼ਾਇਦਾ ਇੱਥੇ ਹੈ। | स्तर {n} में आपके अंक सबसे कम हैं ({percent}% सही), इसलिए एक और दौर से सबसे अधिक लाभ यहीं है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Start level {n}: {title} | ਪੱਧਰ {n} ਸ਼ੁਰੂ ਕਰੋ: {title} | स्तर {n} शुरू करें: {title} |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Try level {n}: {title} | ਪੱਧਰ {n} ਦੀ ਕੋਸ਼ਿਸ਼ ਕਰੋ: {title} | स्तर {n} का प्रयास करें: {title} |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Every note right, first time. | ਹਰ ਸੁਰ ਪਹਿਲੀ ਵਾਰ ਵਿੱਚ ਸਹੀ। | हर सुर पहली बार में सही। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | {percent}% right: above the {n}% this level needs. | {percent}% ਸਹੀ: ਇਸ ਪੱਧਰ ਲਈ ਚਾਹੀਦੇ {n}% ਤੋਂ ਉੱਪਰ। | {percent}% सही: इस स्तर के लिए चाहिए {n}% से ऊपर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | That is better than your best of {percent}% right. | ਇਹ ਤੁਹਾਡੇ ਪਹਿਲੇ ਸਭ ਤੋਂ ਵਧੀਆ {percent}% ਸਹੀ ਤੋਂ ਚੰਗਾ ਹੈ। | यह आपके पहले के सबसे अच्छे {percent}% सही से बेहतर है। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | A good pace: {n} notes a minute. | ਚੰਗੀ ਰਫ਼ਤਾਰ: ਇੱਕ ਮਿੰਟ ਵਿੱਚ {n} ਸੁਰ। | अच्छी गति: एक मिनट में {n} सुर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You stayed with the clicks: {percent}% of notes on the beat. | ਤੁਸੀਂ ਕਲਿੱਕਾਂ ਦੇ ਨਾਲ ਰਹੇ: {percent}% ਸੁਰ ਤਾਲ ਉੱਤੇ। | आप क्लिक के साथ रहे: {percent}% सुर ताल पर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | {surs}: look at the glowing key and say its name before you press. | {surs}: ਚਮਕਦੀ ਕੁੰਜੀ ਵੇਖੋ ਅਤੇ ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਉਸ ਦਾ ਨਾਮ ਬੋਲੋ। | {surs}: चमकती कुंजी देखें और दबाने से पहले उसका नाम बोलें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | {surs} came slowly. Rest a finger over it before it is due. | {surs} ਹੌਲੀ ਆਇਆ। ਵਾਰੀ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਉਸ ਉੱਤੇ ਉਂਗਲ ਰੱਖੋ। | {surs} धीरे आया। बारी आने से पहले उस पर उँगली रखें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | {surs} came slowly. Rest a finger over them before they are due. | {surs} ਹੌਲੀ ਆਏ। ਵਾਰੀ ਆਉਣ ਤੋਂ ਪਹਿਲਾਂ ਉਨ੍ਹਾਂ ਉੱਤੇ ਉਂਗਲ ਰੱਖੋ। | {surs} धीरे आए। बारी आने से पहले उन पर उँगली रखें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Next time a little quicker: about {n} notes a minute. | ਅਗਲੀ ਵਾਰ ਥੋੜ੍ਹਾ ਤੇਜ਼: ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਲਗਭਗ {n} ਸੁਰ। | अगली बार थोड़ा तेज़: एक मिनट में लगभग {n} सुर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Some notes came before or after the click. Count the clicks quietly and press on each one. | ਕੁਝ ਸੁਰ ਕਲਿੱਕ ਤੋਂ ਪਹਿਲਾਂ ਜਾਂ ਬਾਅਦ ਆਏ। ਮਨ ਵਿੱਚ ਕਲਿੱਕ ਗਿਣੋ ਅਤੇ ਹਰ ਇੱਕ ਤੇ ਦਬਾਓ। | कुछ सुर क्लिक से पहले या बाद में आए। मन में क्लिक गिनें और हर एक पर दबाएँ। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Go slower to get more notes right: {n}% is needed, you had {percent}%. | ਵੱਧ ਸੁਰ ਸਹੀ ਵਜਾਉਣ ਲਈ ਹੌਲੀ ਚੱਲੋ: {n}% ਚਾਹੀਦੇ ਹਨ, ਤੁਹਾਡੇ {percent}% ਸਨ। | अधिक सुर सही बजाने के लिए धीरे चलें: {n}% चाहिए, आपके {percent}% थे। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Well practised. Those notes are steadier now. | ਵਧੀਆ ਅਭਿਆਸ। ਉਹ ਸੁਰ ਹੁਣ ਪੱਕੇ ਹੋ ਰਹੇ ਹਨ। | अच्छा अभ्यास। वे सुर अब पक्के हो रहे हैं। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Good practice. The notes you still missed stay on your list for next time. | ਚੰਗਾ ਅਭਿਆਸ। ਜਿਹੜੇ ਸੁਰ ਹਾਲੇ ਵੀ ਖੁੰਝੇ, ਉਹ ਅਗਲੀ ਵਾਰ ਲਈ ਸੂਚੀ ਵਿੱਚ ਰਹਿਣਗੇ। | अच्छा अभ्यास। जो सुर अब भी छूटे, वे अगली बार के लिए सूची में रहेंगे। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Every weak note played right. | ਹਰ ਕਮਜ਼ੋਰ ਸੁਰ ਸਹੀ ਵੱਜਿਆ। | हर कमज़ोर सुर सही बजा। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Level {n} again, and still passed. | ਪੱਧਰ {n} ਫਿਰ, ਅਤੇ ਫਿਰ ਪਾਸ। | स्तर {n} फिर, और फिर पास। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Well done: level {n} passed. | ਸ਼ਾਬਾਸ਼: ਪੱਧਰ {n} ਪਾਸ। | शाबाश: स्तर {n} पास। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Not passed yet, but better than before. | ਹਾਲੇ ਪਾਸ ਨਹੀਂ, ਪਰ ਪਹਿਲਾਂ ਨਾਲੋਂ ਚੰਗਾ। | अभी पास नहीं, पर पहले से बेहतर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Not passed yet. That is how learning goes: one more round. | ਹਾਲੇ ਪਾਸ ਨਹੀਂ। ਸਿੱਖਣਾ ਇੰਝ ਹੀ ਹੁੰਦਾ ਹੈ: ਇੱਕ ਹੋਰ ਗੇੜ। | अभी पास नहीं। सीखना ऐसे ही होता है: एक और दौर। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You played {n} note through to the end. | ਤੁਸੀਂ {n} ਸੁਰ ਅੰਤ ਤੱਕ ਵਜਾਇਆ। | आपने {n} सुर अंत तक बजाया। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You played {n} notes through to the end. | ਤੁਸੀਂ {n} ਸੁਰ ਅੰਤ ਤੱਕ ਵਜਾਏ। | आपने {n} सुर अंत तक बजाए। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | You started the round. | ਤੁਸੀਂ ਗੇੜ ਸ਼ੁਰੂ ਕੀਤਾ। | आपने दौर शुरू किया। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Nothing to fix. Keep the same calm pace. | ਕੁਝ ਠੀਕ ਕਰਨ ਵਾਲਾ ਨਹੀਂ। ਇਹੀ ਸ਼ਾਂਤ ਰਫ਼ਤਾਰ ਰੱਖੋ। | कुछ ठीक करने को नहीं। यही शांत गति रखें। |
| src/harmonium/tutor/teacher.ts (Harmonium tutor: Your teacher guide) (NEW DRAFT) | Your teacher guide: this round is {surs}, the notes your saved marks show you miss most. | ਤੁਹਾਡਾ ਸਹਾਇਕ: ਇਸ ਗੇੜ ਵਿੱਚ {surs} ਹਨ, ਜੋ ਤੁਹਾਡੇ ਸਾਂਭੇ ਅੰਕਾਂ ਅਨੁਸਾਰ ਸਭ ਤੋਂ ਵੱਧ ਖੁੰਝਦੇ ਹਨ। | आपका सहायक: इस दौर में {surs} हैं, जो आपके सहेजे अंकों के अनुसार सबसे अधिक छूटते हैं। |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Your teacher guide | ਤੁਹਾਡਾ ਸਹਾਇਕ | आपका सहायक |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Your teacher guide: {text} | ਤੁਹਾਡਾ ਸਹਾਇਕ: {text} | आपका सहायक: {text} |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Next: {text} | ਅੱਗੇ: {text} | आगे: {text} |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Why: {text} | ਕਿਉਂ: {text} | क्यों: {text} |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Next step: {text} | ਅਗਲਾ ਕਦਮ: {text} | अगला कदम: {text} |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | How to practise | ਅਭਿਆਸ ਕਿਵੇਂ ਕਰੀਏ | अभ्यास कैसे करें |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | What went well | ਕੀ ਚੰਗਾ ਰਿਹਾ | क्या अच्छा रहा |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | What to work on | ਕਿਸ ਉੱਤੇ ਮਿਹਨਤ ਕਰਨੀ ਹੈ | किस पर मेहनत करनी है |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Harmonium keyboard, three octaves. Touch keys to play; several at once is fine. The next key glows. | ਹਾਰਮੋਨੀਅਮ ਦਾ ਕੀ-ਬੋਰਡ, ਤਿੰਨ ਸਪਤਕ। ਵਜਾਉਣ ਲਈ ਕੁੰਜੀਆਂ ਛੂਹੋ; ਇੱਕੋ ਵੇਲੇ ਕਈ ਵੀ ਠੀਕ ਹਨ। ਅਗਲੀ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ। | हारमोनियम का कीबोर्ड, तीन सप्तक। बजाने के लिए कुंजियाँ छुएँ; एक साथ कई भी ठीक हैं। अगली कुंजी चमकती है। |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Show lower keys | ਨੀਵੀਆਂ ਕੁੰਜੀਆਂ ਦਿਖਾਓ | नीचे की कुंजियाँ दिखाएँ |
| src/harmonium/tutor/screens.tsx (Harmonium tutor: headings of Your teacher guide) (NEW DRAFT) | Show higher keys | ਉੱਚੀਆਂ ਕੁੰਜੀਆਂ ਦਿਖਾਓ | ऊँची कुंजियाँ दिखाएँ |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Correct! That is {sur}. | ਸਹੀ! ਇਹ {sur} ਹੈ। | सही! यह {sur} है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | A bit low. Move up a little to reach {sur}. | ਥੋੜ੍ਹਾ ਨੀਵਾਂ ਹੈ। {sur} ਤੱਕ ਪਹੁੰਚਣ ਲਈ ਥੋੜ੍ਹਾ ਉੱਪਰ ਜਾਓ। | थोड़ा नीचा है। {sur} तक पहुँचने के लिए थोड़ा ऊपर जाएँ। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | A bit high. Move down a little to reach {sur}. | ਥੋੜ੍ਹਾ ਉੱਚਾ ਹੈ। {sur} ਤੱਕ ਪਹੁੰਚਣ ਲਈ ਥੋੜ੍ਹਾ ਹੇਠਾਂ ਆਓ। | थोड़ा ऊँचा है। {sur} तक पहुँचने के लिए थोड़ा नीचे आएँ। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Too low: that sounds like {sur}. | ਬਹੁਤ ਨੀਵਾਂ: ਇਹ {sur} ਵਰਗਾ ਲੱਗਦਾ ਹੈ। | बहुत नीचा: यह {sur} जैसा लगता है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Too high: that sounds like {sur}. | ਬਹੁਤ ਉੱਚਾ: ਇਹ {sur} ਵਰਗਾ ਲੱਗਦਾ ਹੈ। | बहुत ऊँचा: यह {sur} जैसा लगता है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Move up to {sur}. | {sur} ਤੱਕ ਉੱਪਰ ਜਾਓ। | {sur} तक ऊपर जाएँ। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Move down to {sur}. | {sur} ਤੱਕ ਹੇਠਾਂ ਆਓ। | {sur} तक नीचे आएँ। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Move up to {sur}, just next to it. | {sur} ਤੱਕ ਉੱਪਰ ਜਾਓ, ਜੋ ਬਿਲਕੁਲ ਨਾਲ ਹੈ। | {sur} तक ऊपर जाएँ, जो बिल्कुल पास है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Move down to {sur}, just next to it. | {sur} ਤੱਕ ਹੇਠਾਂ ਆਓ, ਜੋ ਬਿਲਕੁਲ ਨਾਲ ਹੈ। | {sur} तक नीचे आएँ, जो बिल्कुल पास है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | On the keys, {sur} is to the right. | ਕੁੰਜੀਆਂ ਉੱਤੇ {sur} ਸੱਜੇ ਪਾਸੇ ਹੈ। | कुंजियों पर {sur} दाईं ओर है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | On the keys, {sur} is to the left. | ਕੁੰਜੀਆਂ ਉੱਤੇ {sur} ਖੱਬੇ ਪਾਸੇ ਹੈ। | कुंजियों पर {sur} बाईं ओर है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Press any key. Nothing is lit on this screen. | ਕੋਈ ਵੀ ਕੁੰਜੀ ਦਬਾਓ। ਇਸ ਸਕਰੀਨ ਉੱਤੇ ਕੋਈ ਕੁੰਜੀ ਨਹੀਂ ਚਮਕਦੀ। | कोई भी कुंजी दबाएँ। इस स्क्रीन पर कोई कुंजी नहीं चमकती। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Press {sur} ({oct} octave), the lit key. | {sur} ({oct}) ਦਬਾਓ, ਜੋ ਕੁੰਜੀ ਚਮਕ ਰਹੀ ਹੈ। | {sur} ({oct}) दबाएँ, जो कुंजी चमक रही है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | {sur}: right. Well done. | {sur}: ਸਹੀ। ਸ਼ਾਬਾਸ਼। | {sur}: सही। शाबाश। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Every note right, first time. Wonderful! | ਹਰ ਸੁਰ ਪਹਿਲੀ ਵਾਰ ਵਿੱਚ ਸਹੀ। ਬਹੁਤ ਵਧੀਆ! | हर सुर पहली बार में सही। बहुत बढ़िया! |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Well done. Only a few slips, and you fixed every one. | ਸ਼ਾਬਾਸ਼। ਸਿਰਫ਼ ਕੁਝ ਭੁੱਲਾਂ, ਅਤੇ ਤੁਸੀਂ ਹਰ ਇੱਕ ਠੀਕ ਕਰ ਲਈ। | शाबाश। केवल कुछ चूकें, और आपने हर एक ठीक कर ली। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | You got there, and that is how everyone learns. The notes you missed are saved in Practice what I missed. | ਤੁਸੀਂ ਕਰ ਲਿਆ, ਅਤੇ ਸਾਰੇ ਇੰਝ ਹੀ ਸਿੱਖਦੇ ਹਨ। ਜਿਹੜੇ ਸੁਰ ਖੁੰਝੇ, ਉਹ "ਜੋ ਮੈਥੋਂ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ" ਵਿੱਚ ਸਾਂਭੇ ਹੋਏ ਹਨ। | आपने कर लिया, और सब ऐसे ही सीखते हैं। जो सुर छूटे, वे "जो मुझसे छूटा उसका अभ्यास" में सहेजे हुए हैं। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | No notes played yet. | ਹਾਲੇ ਕੋਈ ਸੁਰ ਨਹੀਂ ਵਜਾਇਆ। | अभी कोई सुर नहीं बजाया। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Harmonium score: {percent} / 100 ({n} note, {m} slip). Your playing only; singing is scored on its own. | ਹਾਰਮੋਨੀਅਮ ਦੇ ਅੰਕ: {percent} / 100 ({n} ਸੁਰ, {m} ਭੁੱਲ)। ਸਿਰਫ਼ ਤੁਹਾਡਾ ਵਜਾਉਣਾ; ਗਾਉਣ ਦੇ ਅੰਕ ਵੱਖਰੇ ਹਨ। | हारमोनियम के अंक: {percent} / 100 ({n} सुर, {m} चूक)। केवल आपका बजाना; गाने के अंक अलग हैं। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Harmonium score: {percent} / 100 ({n} note, {m} slips). Your playing only; singing is scored on its own. | ਹਾਰਮੋਨੀਅਮ ਦੇ ਅੰਕ: {percent} / 100 ({n} ਸੁਰ, {m} ਭੁੱਲਾਂ)। ਸਿਰਫ਼ ਤੁਹਾਡਾ ਵਜਾਉਣਾ; ਗਾਉਣ ਦੇ ਅੰਕ ਵੱਖਰੇ ਹਨ। | हारमोनियम के अंक: {percent} / 100 ({n} सुर, {m} चूकें)। केवल आपका बजाना; गाने के अंक अलग हैं। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Harmonium score: {percent} / 100 ({n} notes, {m} slip). Your playing only; singing is scored on its own. | ਹਾਰਮੋਨੀਅਮ ਦੇ ਅੰਕ: {percent} / 100 ({n} ਸੁਰ, {m} ਭੁੱਲ)। ਸਿਰਫ਼ ਤੁਹਾਡਾ ਵਜਾਉਣਾ; ਗਾਉਣ ਦੇ ਅੰਕ ਵੱਖਰੇ ਹਨ। | हारमोनियम के अंक: {percent} / 100 ({n} सुर, {m} चूक)। केवल आपका बजाना; गाने के अंक अलग हैं। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Harmonium score: {percent} / 100 ({n} notes, {m} slips). Your playing only; singing is scored on its own. | ਹਾਰਮੋਨੀਅਮ ਦੇ ਅੰਕ: {percent} / 100 ({n} ਸੁਰ, {m} ਭੁੱਲਾਂ)। ਸਿਰਫ਼ ਤੁਹਾਡਾ ਵਜਾਉਣਾ; ਗਾਉਣ ਦੇ ਅੰਕ ਵੱਖਰੇ ਹਨ। | हारमोनियम के अंक: {percent} / 100 ({n} सुर, {m} चूकें)। केवल आपका बजाना; गाने के अंक अलग हैं। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | {sur} ({oct} octave), missed once | {sur} ({oct}), ਇੱਕ ਵਾਰ ਖੁੰਝਿਆ | {sur} ({oct}), एक बार छूटा |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | {sur} ({oct} octave), missed twice | {sur} ({oct}), ਦੋ ਵਾਰ ਖੁੰਝਿਆ | {sur} ({oct}), दो बार छूटा |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | {sur} ({oct} octave), missed {n} times | {sur} ({oct}), {n} ਵਾਰ ਖੁੰਝਿਆ | {sur} ({oct}), {n} बार छूटा |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Yes, that one. | ਹਾਂ, ਇਹੀ। | हाँ, यही। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | That was {sur}. | ਉਹ {sur} ਸੀ। | वह {sur} था। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Right note, but the {oct} one: look for the glow further to the right. | ਸੁਰ ਸਹੀ ਹੈ, ਪਰ {oct} ਵਾਲਾ ਚਾਹੀਦਾ ਹੈ: ਹੋਰ ਸੱਜੇ ਪਾਸੇ ਚਮਕ ਲੱਭੋ। | सुर सही है, पर {oct} वाला चाहिए: और दाईं ओर चमक ढूँढें। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Right note, but the {oct} one: look for the glow further to the left. | ਸੁਰ ਸਹੀ ਹੈ, ਪਰ {oct} ਵਾਲਾ ਚਾਹੀਦਾ ਹੈ: ਹੋਰ ਖੱਬੇ ਪਾਸੇ ਚਮਕ ਲੱਭੋ। | सुर सही है, पर {oct} वाला चाहिए: और बाईं ओर चमक ढूँढें। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | So close: the glowing key is the very next one to the right. | ਬਹੁਤ ਨੇੜੇ: ਚਮਕਦੀ ਕੁੰਜੀ ਬਿਲਕੁਲ ਨਾਲ ਵਾਲੀ ਹੈ, ਸੱਜੇ ਪਾਸੇ। | बहुत पास: चमकती कुंजी बिल्कुल साथ वाली है, दाईं ओर। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | So close: the glowing key is the very next one to the left. | ਬਹੁਤ ਨੇੜੇ: ਚਮਕਦੀ ਕੁੰਜੀ ਬਿਲਕੁਲ ਨਾਲ ਵਾਲੀ ਹੈ, ਖੱਬੇ ਪਾਸੇ। | बहुत पास: चमकती कुंजी बिल्कुल साथ वाली है, बाईं ओर। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | The glowing key is a little to the right. | ਚਮਕਦੀ ਕੁੰਜੀ ਥੋੜ੍ਹਾ ਸੱਜੇ ਹੈ। | चमकती कुंजी थोड़ा दाईं ओर है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | The glowing key is a little to the left. | ਚਮਕਦੀ ਕੁੰਜੀ ਥੋੜ੍ਹਾ ਖੱਬੇ ਹੈ। | चमकती कुंजी थोड़ा बाईं ओर है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | The glowing key is further to the right. | ਚਮਕਦੀ ਕੁੰਜੀ ਹੋਰ ਸੱਜੇ ਹੈ। | चमकती कुंजी और दाईं ओर है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | The glowing key is further to the left. | ਚਮਕਦੀ ਕੁੰਜੀ ਹੋਰ ਖੱਬੇ ਹੈ। | चमकती कुंजी और बाईं ओर है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | That is the {part}. Now tap the glowing part: the {where}. | ਇਹ {part} ਹੈ। ਹੁਣ ਚਮਕਦਾ ਹਿੱਸਾ ਦਬਾਓ: {where}। | यह {part} है। अब चमकता हिस्सा दबाएँ: {where}। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Nearly. Tick the glowing line first; the lines go in order. | ਲਗਭਗ ਠੀਕ। ਪਹਿਲਾਂ ਚਮਕਦੀ ਲਾਈਨ ਤੇ ਨਿਸ਼ਾਨ ਲਾਓ; ਲਾਈਨਾਂ ਤਰਤੀਬ ਨਾਲ ਹਨ। | लगभग ठीक। पहले चमकती पंक्ति पर निशान लगाएँ; पंक्तियाँ क्रम से हैं। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | That was {kind}. This beat is {what}. | ਉਹ {kind} ਸੀ। ਇਹ ਮਾਤਰਾ {what} ਦੀ ਹੈ। | वह {kind} थी। यह मात्रा {what} की है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Slide across the pad, then lift your finger. | ਪੈਡ ਉੱਤੇ ਉਂਗਲ ਫੇਰੋ, ਫਿਰ ਚੁੱਕ ਲਓ। | पैड पर उँगली फेरें, फिर उठा लें। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Hold it longer: keep the key down for all {n} counts, then let go. | ਹੋਰ ਦੇਰ ਰੱਖੋ: ਸਾਰੀਆਂ {n} ਗਿਣਤੀਆਂ ਤੱਕ ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ, ਫਿਰ ਛੱਡੋ। | और देर रखें: पूरी {n} गिनती तक कुंजी दबी रखें, फिर छोड़ें। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Keep the beats even, like walking: no rushing, no long stops. Start again from beat 1. | ਤਾਲ ਇੱਕਸਾਰ ਰੱਖੋ, ਜਿਵੇਂ ਤੁਰਦੇ ਹਾਂ: ਨਾ ਕਾਹਲੀ, ਨਾ ਲੰਮਾ ਰੁਕਣਾ। ਮਾਤਰਾ 1 ਤੋਂ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ। | ताल एक-सी रखें, जैसे चलते हैं: न जल्दी, न लंबा रुकना। मात्रा 1 से फिर शुरू करें। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Go at a walking pace: about one beat a second. Start again from beat 1. | ਤੁਰਨ ਦੀ ਰਫ਼ਤਾਰ ਰੱਖੋ: ਲਗਭਗ ਇੱਕ ਸਕਿੰਟ ਵਿੱਚ ਇੱਕ ਮਾਤਰਾ। ਮਾਤਰਾ 1 ਤੋਂ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ। | चलने की गति रखें: लगभग एक सेकंड में एक मात्रा। मात्रा 1 से फिर शुरू करें। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Count {n} | ਗਿਣੋ {n} | गिनें {n} |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Hold for {counts} | ਦੱਬੀ ਰੱਖੋ: {counts} | दबाए रखें: {counts} |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | All the notes, in order. Try it in waiting mode, with no clock at all. | ਸਾਰੇ ਸੁਰ, ਤਰਤੀਬ ਨਾਲ। ਇਸ ਨੂੰ ਉਡੀਕ ਵਾਲੇ ਢੰਗ ਵਿੱਚ ਅਜ਼ਮਾਓ, ਜਿਸ ਵਿੱਚ ਕੋਈ ਘੜੀ ਨਹੀਂ। | सभी सुर, क्रम से। इसे इंतज़ार वाले ढंग में आज़माएँ, जिसमें कोई घड़ी नहीं। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Every note in order. Next time stay a little closer to the beat, or use waiting mode. | ਹਰ ਸੁਰ ਤਰਤੀਬ ਨਾਲ। ਅਗਲੀ ਵਾਰ ਤਾਲ ਦੇ ਥੋੜ੍ਹਾ ਹੋਰ ਨੇੜੇ ਰਹੋ, ਜਾਂ ਉਡੀਕ ਵਾਲਾ ਢੰਗ ਵਰਤੋ। | हर सुर क्रम से। अगली बार ताल के थोड़ा और पास रहें, या इंतज़ार वाला ढंग इस्तेमाल करें। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Keep going, one key at a time. | ਲੱਗੇ ਰਹੋ, ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਕੁੰਜੀ। | लगे रहें, एक बार में एक कुंजी। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Beautifully played. Well done. | ਬਹੁਤ ਸੋਹਣਾ ਵਜਾਇਆ। ਸ਼ਾਬਾਸ਼। | बहुत सुंदर बजाया। शाबाश। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | You played it all! Super! | ਤੁਸੀਂ ਸਾਰਾ ਵਜਾ ਲਿਆ! ਵਾਹ! | आपने सब बजा लिया! वाह! |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Every note in order, first time. Wonderful! | ਹਰ ਸੁਰ ਤਰਤੀਬ ਨਾਲ, ਪਹਿਲੀ ਵਾਰ ਵਿੱਚ। ਬਹੁਤ ਵਧੀਆ! | हर सुर क्रम से, पहली बार में। बहुत बढ़िया! |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Played in order. Well done. | ਤਰਤੀਬ ਨਾਲ ਵਜਾਇਆ। ਸ਼ਾਬਾਸ਼। | क्रम से बजाया। शाबाश। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Checked by {name}. | {name} ਨੇ ਜਾਂਚਿਆ। | {name} ने जाँचा। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Checked by {name} on {date}. | {name} ਨੇ {date} ਨੂੰ ਜਾਂਚਿਆ। | {name} ने {date} को जाँचा। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Worked out from a recording by the app and corrected in the dashboard. To be checked by a teacher. | ਐਪ ਨੇ ਰਿਕਾਰਡਿੰਗ ਤੋਂ ਕੱਢਿਆ ਅਤੇ ਬਾਅਦ ਵਿੱਚ ਸੋਧਿਆ ਗਿਆ। ਅਧਿਆਪਕ ਨੇ ਹਾਲੇ ਜਾਂਚਣਾ ਹੈ। | ऐप ने रिकॉर्डिंग से निकाला और बाद में सुधारा गया। शिक्षक को अभी जाँचना है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Worked out from a recording by the app, to be checked by a teacher. The notes follow how this ragi sings it; a teacher may change some. | ਐਪ ਨੇ ਰਿਕਾਰਡਿੰਗ ਤੋਂ ਕੱਢਿਆ, ਅਧਿਆਪਕ ਨੇ ਹਾਲੇ ਜਾਂਚਣਾ ਹੈ। ਸੁਰ ਇਸ ਰਾਗੀ ਦੇ ਗਾਇਨ ਅਨੁਸਾਰ ਹਨ; ਅਧਿਆਪਕ ਕੁਝ ਬਦਲ ਸਕਦਾ ਹੈ। | ऐप ने रिकॉर्डिंग से निकाला, शिक्षक को अभी जाँचना है। सुर इस रागी के गायन के अनुसार हैं; शिक्षक कुछ बदल सकता है। |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | The whole shabad | ਪੂਰਾ ਸ਼ਬਦ | पूरा शबद |
| src/harmonium/coach.ts, logic.ts (Learn Harmonium: Listen to me, hints and the end of a step) (NEW DRAFT) | Line {n} (rahao) | ਤੁਕ {n} (ਰਹਾਉ) | पंक्ति {n} (रहाउ) |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Bellows | ਧੌਂਕਣੀ | धौंकनी |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Keys | ਕੁੰਜੀਆਂ | कुंजियाँ |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Stops | ਸਟਾਪ | स्टॉप |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Drone stops | ਡਰੋਨ ਸਟਾਪ | ड्रोन स्टॉप |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | bellows | ਧੌਂਕਣੀ | धौंकनी |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | keys | ਕੁੰਜੀਆਂ | कुंजियाँ |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | stops | ਸਟਾਪ | स्टॉप |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | drone stops | ਡਰੋਨ ਸਟਾਪ | ड्रोन स्टॉप |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | {label}, glowing: tap it | {label}, ਚਮਕ ਰਿਹਾ ਹੈ: ਦਬਾਓ | {label}, चमक रहा है: दबाएँ |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | {label}, found | {label}, ਲੱਭ ਲਿਆ | {label}, मिल गया |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Drawing of the keyboard. | ਕੀ-ਬੋਰਡ ਦੀ ਤਸਵੀਰ। | कीबोर्ड का चित्र। |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Drawing of the keyboard. The keys for this step are lit: {names}. | ਕੀ-ਬੋਰਡ ਦੀ ਤਸਵੀਰ। ਇਸ ਕਦਮ ਦੀਆਂ ਕੁੰਜੀਆਂ ਚਮਕਦੀਆਂ ਹਨ: {names}। | कीबोर्ड का चित्र। इस कदम की कुंजियाँ चमकती हैं: {names}। |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Bellows pad. Stroke {n} of {total}. Slide across to pump. | ਧੌਂਕਣੀ ਦਾ ਪੈਡ। {total} ਵਿੱਚੋਂ ਧੱਕਾ {n}। ਚਲਾਉਣ ਲਈ ਉਂਗਲ ਫੇਰੋ। | धौंकनी का पैड। {total} में से धक्का {n}। चलाने के लिए उँगली फेरें। |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | {n} of {total} strokes | {total} ਵਿੱਚੋਂ {n} ਧੱਕੇ | {total} में से {n} धक्के |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Clap | ਤਾਲੀ | ताली |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Wave | ਖਾਲੀ | खाली |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Tap | ਉਂਗਲ | उँगली |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Clap (tali) | ਤਾਲੀ ਮਾਰੋ | ताली बजाएँ |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Wave (khali) | ਖਾਲੀ: ਹੱਥ ਹਿਲਾਓ | खाली: हाथ हिलाएँ |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Finger tap | ਉਂਗਲ ਨਾਲ ਥਪਕੀ | उँगली से थपकी |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | a clap (tali) | ਤਾਲੀ | ताली |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | a wave (khali) | ਖਾਲੀ | खाली |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | a finger tap | ਉਂਗਲ ਦੀ ਥਪਕੀ | उँगली की थपकी |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Round {n} of {total} | {total} ਵਿੱਚੋਂ ਗੇੜ {n} | {total} में से दौर {n} |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | Beat {n}: {name} | ਮਾਤਰਾ {n}: {name} | मात्रा {n}: {name} |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | the sam | ਸਮ | सम |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | done | ਹੋ ਗਿਆ | हो गया |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | All the words, in plain English | ਸਾਰੇ ਸ਼ਬਦਾਂ ਦੇ ਅਰਥ, ਸੌਖੀ ਬੋਲੀ ਵਿੱਚ | सभी शब्दों के अर्थ, सरल भाषा में |
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | next | ਅਗਲੀ | अगली |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The trust streams every day on its YouTube channel, with Sukhmani Sahib path and live kirtan. Watch it here, with nothing to install. | ਟਰੱਸਟ ਹਰ ਰੋਜ਼ ਆਪਣੇ YouTube ਚੈਨਲ ਤੇ ਸੁਖਮਨੀ ਸਾਹਿਬ ਦੇ ਪਾਠ ਅਤੇ ਲਾਈਵ ਕੀਰਤਨ ਦਾ ਪ੍ਰਸਾਰਣ ਕਰਦਾ ਹੈ। ਇੱਥੇ ਹੀ ਵੇਖੋ, ਕੁਝ ਇੰਸਟਾਲ ਕਰਨ ਦੀ ਲੋੜ ਨਹੀਂ। | ट्रस्ट हर रोज़ अपने YouTube चैनल पर सुखमनी साहिब के पाठ और लाइव कीर्तन का प्रसारण करता है। यहीं देखें, कुछ इंस्टॉल करने की ज़रूरत नहीं। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Watch | ਵੇਖੋ | देखें |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Loads the YouTube player for the AMRITVELA TRUST LIVE channel. Nothing plays until you press play. | AMRITVELA TRUST LIVE ਚੈਨਲ ਦਾ YouTube ਪਲੇਅਰ ਖੋਲ੍ਹਦਾ ਹੈ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ "ਚਲਾਓ" ਨਹੀਂ ਦਬਾਉਂਦੇ, ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ। | AMRITVELA TRUST LIVE चैनल का YouTube प्लेयर खोलता है। जब तक आप "चलाएँ" नहीं दबाते, कुछ नहीं चलता। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The player loads when you tap Watch. Nothing plays until you press play. | "ਵੇਖੋ" ਦਬਾਉਣ ਤੇ ਪਲੇਅਰ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ "ਚਲਾਓ" ਨਹੀਂ ਦਬਾਉਂਦੇ, ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ। | "देखें" दबाने पर प्लेयर खुलता है। जब तक आप "चलाएँ" नहीं दबाते, कुछ नहीं चलता। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Loading the YouTube player | YouTube ਪਲੇਅਰ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ | YouTube प्लेयर खुल रहा है |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Checking whether the channel is live now. | ਵੇਖ ਰਹੇ ਹਾਂ ਕਿ ਚੈਨਲ ਹੁਣ ਲਾਈਵ ਹੈ ਜਾਂ ਨਹੀਂ। | देख रहे हैं कि चैनल अभी लाइव है या नहीं। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Watching live | ਲਾਈਵ ਵੇਖ ਰਹੇ ਹੋ | लाइव देख रहे हैं |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | This is the channel’s live stream right now. | ਇਹ ਚੈਨਲ ਦਾ ਇਸ ਵੇਲੇ ਦਾ ਲਾਈਵ ਪ੍ਰਸਾਰਣ ਹੈ। | यह चैनल का इस समय का लाइव प्रसारण है। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Watching a recent video | ਹਾਲ ਦੀ ਵੀਡੀਓ ਵੇਖ ਰਹੇ ਹੋ | हाल का वीडियो देख रहे हैं |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The channel is not live right now, so these are its latest videos. | ਚੈਨਲ ਇਸ ਵੇਲੇ ਲਾਈਵ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਇਹ ਉਸ ਦੀਆਂ ਸਭ ਤੋਂ ਨਵੀਆਂ ਵੀਡੀਓ ਹਨ। | चैनल इस समय लाइव नहीं है, इसलिए ये उसके सबसे नए वीडियो हैं। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The video could not be shown here | ਵੀਡੀਓ ਇੱਥੇ ਨਹੀਂ ਦਿਖਾਈ ਜਾ ਸਕੀ | वीडियो यहाँ नहीं दिखाया जा सका |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Check the connection and try again, or try "Latest videos" under More from the trust. | ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ, ਜਾਂ "ਟਰੱਸਟ ਵੱਲੋਂ ਹੋਰ" ਹੇਠਾਂ "ਨਵੀਆਂ ਵੀਡੀਓ" ਵੇਖੋ। | कनेक्शन देखें और फिर कोशिश करें, या "ट्रस्ट की ओर से और" के नीचे "नए वीडियो" देखें। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Amritvela is provided by Amritvela Trust. Videos play from YouTube. We are not affiliated with them. | ਅੰਮ੍ਰਿਤ ਵੇਲਾ, ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਵੱਲੋਂ ਹੈ। ਵੀਡੀਓ YouTube ਤੋਂ ਚੱਲਦੀਆਂ ਹਨ। ਸਾਡਾ ਉਨ੍ਹਾਂ ਨਾਲ ਕੋਈ ਸੰਬੰਧ ਨਹੀਂ ਹੈ। | अमृत वेला, अमृत वेला ट्रस्ट की ओर से है। वीडियो YouTube से चलते हैं। हमारा उनसे कोई संबंध नहीं है। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Amritvela Trust is not switched on in this version of the app. | ਐਪ ਦੇ ਇਸ ਰੂਪ ਵਿੱਚ ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप के इस रूप में अमृत वेला ट्रस्ट चालू नहीं है। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Listen: kirtan on SoundCloud | ਸੁਣੋ: SoundCloud ਉੱਤੇ ਕੀਰਤਨ | सुनें: SoundCloud पर कीर्तन |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Recordings from the trust’s own SoundCloud account, in SoundCloud’s player. The player loads when you tap Listen. Nothing plays until you press play. | ਟਰੱਸਟ ਦੇ ਆਪਣੇ SoundCloud ਖਾਤੇ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, SoundCloud ਦੇ ਪਲੇਅਰ ਵਿੱਚ। "ਸੁਣੋ" ਦਬਾਉਣ ਤੇ ਪਲੇਅਰ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ "ਚਲਾਓ" ਨਹੀਂ ਦਬਾਉਂਦੇ, ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ। | ट्रस्ट के अपने SoundCloud खाते की रिकॉर्डिंग, SoundCloud के प्लेयर में। "सुनें" दबाने पर प्लेयर खुलता है। जब तक आप "चलाएँ" नहीं दबाते, कुछ नहीं चलता। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Loads SoundCloud’s player for the Amritvela Trust account. Nothing plays until you press play. | ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਦੇ ਖਾਤੇ ਦਾ SoundCloud ਪਲੇਅਰ ਖੋਲ੍ਹਦਾ ਹੈ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ "ਚਲਾਓ" ਨਹੀਂ ਦਬਾਉਂਦੇ, ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ। | अमृत वेला ट्रस्ट के खाते का SoundCloud प्लेयर खोलता है। जब तक आप "चलाएँ" नहीं दबाते, कुछ नहीं चलता। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Loading the SoundCloud player | SoundCloud ਪਲੇਅਰ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ | SoundCloud प्लेयर खुल रहा है |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The SoundCloud player could not be shown here | SoundCloud ਪਲੇਅਰ ਇੱਥੇ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕਿਆ | SoundCloud प्लेयर यहाँ नहीं खुल सका |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Check the connection and try again. | ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | कनेक्शन देखें और फिर कोशिश करें। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Audio plays from SoundCloud, from the Amritvela Trust account. | ਆਵਾਜ਼ SoundCloud ਤੋਂ, ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਦੇ ਖਾਤੇ ਤੋਂ ਚੱਲਦੀ ਹੈ। | आवाज़ SoundCloud से, अमृत वेला ट्रस्ट के खाते से चलती है। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | More from the trust | ਟਰੱਸਟ ਵੱਲੋਂ ਹੋਰ | ट्रस्ट की ओर से और |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Latest videos, or Live now | ਨਵੀਆਂ ਵੀਡੀਓ, ਜਾਂ ਹੁਣ ਲਾਈਵ | नए वीडियो, या अभी लाइव |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The trust’s round-the-clock channel | ਟਰੱਸਟ ਦਾ ਦਿਨ-ਰਾਤ ਚੱਲਣ ਵਾਲਾ ਚੈਨਲ | ट्रस्ट का दिन-रात चलने वाला चैनल |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The trust’s own account | ਟਰੱਸਟ ਦਾ ਆਪਣਾ ਖਾਤਾ | ट्रस्ट का अपना खाता |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Albums, in Apple Music’s player (previews unless signed in to Apple Music) | ਐਲਬਮ, Apple Music ਦੇ ਪਲੇਅਰ ਵਿੱਚ (Apple Music ਵਿੱਚ ਸਾਈਨ-ਇਨ ਬਿਨਾਂ ਸਿਰਫ਼ ਝਲਕ) | एल्बम, Apple Music के प्लेयर में (Apple Music में साइन-इन के बिना केवल झलक) |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Plays here, in the provider's own player. | ਇੱਥੇ ਹੀ, ਸਰੋਤ ਦੇ ਆਪਣੇ ਪਲੇਅਰ ਵਿੱਚ ਚੱਲਦਾ ਹੈ। | यहीं, स्रोत के अपने प्लेयर में चलता है। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | {title}: YouTube video player | {title}: YouTube ਵੀਡੀਓ ਪਲੇਅਰ | {title}: YouTube वीडियो प्लेयर |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | {title}: SoundCloud player | {title}: SoundCloud ਪਲੇਅਰ | {title}: SoundCloud प्लेयर |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Recordings from the Trust | ਟਰੱਸਟ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ | ट्रस्ट की रिकॉर्डिंग |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Recording by Amritvela Trust. | ਅੰਮ੍ਰਿਤ ਵੇਲਾ ਟਰੱਸਟ ਦੀ ਰਿਕਾਰਡਿੰਗ। | अमृत वेला ट्रस्ट की रिकॉर्डिंग। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Loading the recordings… | ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ… | रिकॉर्डिंग लोड हो रही हैं… |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | No recordings are available here yet. | ਇੱਥੇ ਹਾਲੇ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। | यहाँ अभी कोई रिकॉर्डिंग उपलब्ध नहीं है। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | The recordings could not be loaded. The trust's online players below still work. | ਰਿਕਾਰਡਿੰਗਾਂ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕੀਆਂ। ਹੇਠਾਂ ਟਰੱਸਟ ਦੇ ਔਨਲਾਈਨ ਪਲੇਅਰ ਅਜੇ ਵੀ ਚੱਲਦੇ ਹਨ। | रिकॉर्डिंग लोड नहीं हो सकीं। नीचे ट्रस्ट के ऑनलाइन प्लेयर अब भी चलते हैं। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | You are offline. The trust's online players below work when you are back online. | ਤੁਸੀਂ ਔਫ਼ਲਾਈਨ ਹੋ। ਇੰਟਰਨੈੱਟ ਵਾਪਸ ਆਉਣ ਤੇ ਹੇਠਾਂ ਟਰੱਸਟ ਦੇ ਔਨਲਾਈਨ ਪਲੇਅਰ ਚੱਲਣਗੇ। | आप ऑफ़लाइन हैं। इंटरनेट वापस आने पर नीचे ट्रस्ट के ऑनलाइन प्लेयर चलेंगे। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | Search recordings | ਰਿਕਾਰਡਿੰਗਾਂ ਖੋਜੋ | रिकॉर्डिंग खोजें |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | No recording matches. | ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਮੇਲ ਨਹੀਂ ਖਾਂਦੀ। | कोई रिकॉर्डिंग मेल नहीं खाती। |
| src/amritvela/logic.ts, local.ts (Amritvela Trust: the player, loading, offline and nothing found) (NEW DRAFT) | This recording could not be played here. Use the trust's online player below. | ਇਹ ਰਿਕਾਰਡਿੰਗ ਇੱਥੇ ਨਹੀਂ ਚੱਲ ਸਕੀ। ਹੇਠਾਂ ਟਰੱਸਟ ਦਾ ਔਨਲਾਈਨ ਪਲੇਅਰ ਵਰਤੋ। | यह रिकॉर्डिंग यहाँ नहीं चल सकी। नीचे ट्रस्ट का ऑनलाइन प्लेयर इस्तेमाल करें। |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Nanak Dev Ji | ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ | गुरु नानक देव जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Angad Dev Ji | ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ | गुरु अंगद देव जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Amar Das Ji | ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ | गुरु अमर दास जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Ram Das Ji | ਗੁਰੂ ਰਾਮ ਦਾਸ ਜੀ | गुरु राम दास जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Arjan Dev Ji | ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ | गुरु अर्जन देव जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Hargobind Sahib Ji | ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ | गुरु हरगोबिंद साहिब जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Har Rai Sahib Ji | ਗੁਰੂ ਹਰਿ ਰਾਇ ਸਾਹਿਬ ਜੀ | गुरु हर राय साहिब जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Har Krishan Sahib Ji | ਗੁਰੂ ਹਰਿਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ | गुरु हर कृष्ण साहिब जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Tegh Bahadur Sahib Ji | ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ | गुरु तेग बहादुर साहिब जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru Gobind Singh Ji | ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ | गुरु गोबिंद सिंह जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Baba Banda Singh Bahadur | ਬਾਬਾ ਬੰਦਾ ਸਿੰਘ ਬਹਾਦਰ | बाबा बंदा सिंह बहादुर |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Baba Deep Singh Ji | ਬਾਬਾ ਦੀਪ ਸਿੰਘ ਜੀ | बाबा दीप सिंह जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Bhai Kanhaiya Ji | ਭਾਈ ਕਨ੍ਹਈਆ ਜੀ | भाई कन्हैया जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Bhai Mani Singh Ji | ਭਾਈ ਮਨੀ ਸਿੰਘ ਜੀ | भाई मनी सिंह जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Mata Khivi Ji | ਮਾਤਾ ਖੀਵੀ ਜੀ | माता खीवी जी |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | Guru {n} – {m} | ਗੁਰਿਆਈ {n} – {m} | गुरिआई {n} – {m} |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | under a year | ਇੱਕ ਸਾਲ ਤੋਂ ਘੱਟ | एक साल से कम |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | about 1 year | ਲਗਭਗ 1 ਸਾਲ | लगभग 1 साल |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | about {n} years | ਲਗਭਗ {n} ਸਾਲ | लगभग {n} साल |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | (approx.) | (ਲਗਭਗ) | (लगभग) |
| src/gurus, src/sakhis (the names of the Gurus and of the people of the stories, above their pages) (NEW DRAFT) | (approx. date) | (ਲਗਭਗ ਤਾਰੀਖ਼) | (लगभग तारीख़) |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Puranmashi of {month} (lunar month) | {month} (ਚੰਦਰ ਮਹੀਨਾ) ਦੀ ਪੂਰਨਮਾਸ਼ੀ | {month} (चंद्र मास) की पूरनमाशी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Masya of {month} (lunar month) | {month} (ਚੰਦਰ ਮਹੀਨਾ) ਦੀ ਮੱਸਿਆ | {month} (चंद्र मास) की मस्सिया |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Panchami of {month} (lunar month) | {month} (ਚੰਦਰ ਮਹੀਨਾ) ਦੀ ਪੰਚਮੀ | {month} (चंद्र मास) की पंचमी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Sangrand of {month} (Nanakshahi) | {month} (ਨਾਨਕਸ਼ਾਹੀ) ਦੀ ਸੰਗਰਾਂਦ | {month} (नानकशाही) की संगरांद |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Gobind Singh Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ | प्रकाश पुरब: गुरु गोबिंद सिंह जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Maghi: Chali Mukte | ਮਾਘੀ: ਚਾਲੀ ਮੁਕਤੇ | माघी: चाली मुक्ते |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Har Rai Sahib Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਰਾਇ ਸਾਹਿਬ ਜੀ | प्रकाश पुरब: गुरु हर राय साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Bhagat Ravidas Ji Jayanti | ਭਗਤ ਰਵਿਦਾਸ ਜੀ ਜਨਮ ਦਿਹਾੜਾ | भगत रविदास जी जयंती |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Hola Mohalla | ਹੋਲਾ ਮਹੱਲਾ | होला मोहल्ला |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Har Rai Sahib Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਰਾਇ ਸਾਹਿਬ ਜੀ | गुरगद्दी दिवस: गुरु हर राय साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Hargobind Sahib Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ | ज्योति जोत दिवस: गुरु हरगोबिंद साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Vaisakhi: Khalsa Sajna Divas | ਵੈਸਾਖੀ: ਖ਼ਾਲਸਾ ਸਾਜਨਾ ਦਿਵਸ | बैसाखी: ख़ालसा साजना दिवस |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Angad Dev Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ | ज्योति जोत दिवस: गुरु अंगद देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Amar Das Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਅਮਰਦਾਸ ਜੀ | गुरगद्दी दिवस: गुरु अमर दास जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Har Krishan Sahib Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ | ज्योति जोत दिवस: गुरु हर कृष्ण साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Tegh Bahadur Sahib Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ | गुरगद्दी दिवस: गुरु तेग बहादुर साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Angad Dev Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ | प्रकाश पुरब: गुरु अंगद देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Tegh Bahadur Sahib Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ | प्रकाश पुरब: गुरु तेग बहादुर साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Bhagat Dhanna Ji Jayanti | ਭਗਤ ਧੰਨਾ ਜੀ ਜਨਮ ਦਿਹਾੜਾ | भगत धन्ना जी जयंती |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Arjan Dev Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ | प्रकाश पुरब: गुरु अर्जन देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Amar Das Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਅਮਰਦਾਸ ਜੀ | प्रकाश पुरब: गुरु अमर दास जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Hargobind Sahib Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ | गुरगद्दी दिवस: गुरु हरगोबिंद साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Shaheedi: Guru Arjan Dev Ji | ਸ਼ਹੀਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ | शहीदी दिवस: गुरु अर्जन देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Shaheedi: Baba Banda Singh Bahadur | ਸ਼ਹੀਦੀ ਦਿਵਸ ਬਾਬਾ ਬੰਦਾ ਸਿੰਘ ਬਹਾਦਰ | शहीदी दिवस: बाबा बंदा सिंह बहादुर |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Bhagat Kabir Ji Jayanti | ਭਗਤ ਕਬੀਰ ਜੀ ਜਨਮ ਦਿਹਾੜਾ | भगत कबीर जी जयंती |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Hargobind Sahib Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ | प्रकाश पुरब: गुरु हरगोबिंद साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Har Krishan Sahib Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ | प्रकाश पुरब: गुरु हर कृष्ण साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | First Prakash: Guru Granth Sahib Ji | ਪਹਿਲਾ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ | पहला प्रकाश पुरब: गुरु ग्रंथ साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Amar Das Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਅਮਰਦਾਸ ਜੀ | ज्योति जोत दिवस: गुरु अमर दास जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Ram Das Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਰਾਮਦਾਸ ਜੀ | गुरगद्दी दिवस: गुरु राम दास जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Ram Das Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਰਾਮਦਾਸ ਜੀ | ज्योति जोत दिवस: गुरु राम दास जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Arjan Dev Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ | गुरगद्दी दिवस: गुरु अर्जन देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Angad Dev Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ | गुरगद्दी दिवस: गुरु अंगद देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Nanak Dev Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ | ज्योति जोत दिवस: गुरु नानक देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Ram Das Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਰਾਮਦਾਸ ਜੀ | प्रकाश पुरब: गुरु राम दास जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Har Rai Sahib Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਰਾਇ ਸਾਹਿਬ ਜੀ | ज्योति जोत दिवस: गुरु हर राय साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Har Krishan Sahib Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ | गुरगद्दी दिवस: गुरु हर कृष्ण साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurta Gaddi: Guru Granth Sahib Ji | ਗੁਰਤਾ ਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ | गुरता गद्दी दिवस: गुरु ग्रंथ साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Jyoti Jot: Guru Gobind Singh Ji | ਜੋਤੀ ਜੋਤਿ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ | ज्योति जोत दिवस: गुरु गोबिंद सिंह जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Bandi Chhor Divas | ਬੰਦੀ ਛੋੜ ਦਿਵਸ | बंदी छोड़ दिवस |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Shaheedi: Baba Deep Singh Ji | ਸ਼ਹੀਦੀ ਦਿਵਸ ਬਾਬਾ ਦੀਪ ਸਿੰਘ ਜੀ | शहीदी दिवस: बाबा दीप सिंह जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Bhagat Namdev Ji Jayanti | ਭਗਤ ਨਾਮਦੇਵ ਜੀ ਜਨਮ ਦਿਹਾੜਾ | भगत नामदेव जी जयंती |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Prakash Purab: Guru Nanak Dev Ji | ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਸ੍ਰੀ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ | प्रकाश पुरब: गुरु नानक देव जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Gurgaddi: Guru Gobind Singh Ji | ਗੁਰਗੱਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ | गुरगद्दी दिवस: गुरु गोबिंद सिंह जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Shaheedi: Guru Tegh Bahadur Sahib Ji | ਸ਼ਹੀਦੀ ਦਿਵਸ ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਸਾਹਿਬ ਜੀ | शहीदी दिवस: गुरु तेग बहादुर साहिब जी |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Shaheedi: Vade Sahibzade | ਸ਼ਹੀਦੀ ਦਿਵਸ ਵੱਡੇ ਸਾਹਿਬਜ਼ਾਦੇ | शहीदी दिवस: बड़े साहिबज़ादे |
| src/data/seed/events.json (the names of the calendar’s days; the Punjabi is the list’s own Gurmukhi title) (NEW DRAFT) | Shaheedi: Chhote Sahibzade and Mata Gujri Ji | ਸ਼ਹੀਦੀ ਦਿਵਸ ਛੋਟੇ ਸਾਹਿਬਜ਼ਾਦੇ ਅਤੇ ਮਾਤਾ ਗੁਜਰੀ ਜੀ | शहीदी दिवस: छोटे साहिबज़ादे और माता गुजरी जी |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Your companion on the path | ਰਾਹ ਵਿੱਚ ਤੁਹਾਡਾ ਸਾਥੀ | राह में आपका साथी |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Khanda | ਖੰਡਾ | खंडा |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Sikh news | ਸਿੱਖ ਖ਼ਬਰਾਂ | सिख समाचार |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Sikh history | ਸਿੱਖ ਇਤਿਹਾਸ | सिख इतिहास |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Gurdwara and SGPC | ਗੁਰਦੁਆਰੇ ਅਤੇ SGPC | गुरुद्वारे और SGPC |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Diaspora | ਵਿਦੇਸ਼ਾਂ ਵਿੱਚ ਸਿੱਖ | विदेशों में सिख |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Events | ਸਮਾਗਮ | कार्यक्रम |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | This text was not found. Go back and choose it from the list. | ਇਹ ਪਾਠ ਨਹੀਂ ਮਿਲਿਆ। ਵਾਪਸ ਜਾ ਕੇ ਸੂਚੀ ਵਿੱਚੋਂ ਚੁਣੋ ਜੀ। | यह पाठ नहीं मिला। वापस जाकर सूची से चुनें। |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | This is taking too long. Check your connection, then tap Retry. | ਬਹੁਤ ਸਮਾਂ ਲੱਗ ਰਿਹਾ ਹੈ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ, ਫਿਰ "ਮੁੜ ਕੋਸ਼ਿਸ਼" ਦਬਾਓ। | बहुत समय लग रहा है। अपना इंटरनेट देखें, फिर "फिर कोशिश" दबाएँ। |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | You are offline. Connect to the internet, then tap Retry. | ਤੁਸੀਂ ਆਫ਼ਲਾਈਨ ਹੋ। ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ, ਫਿਰ "ਮੁੜ ਕੋਸ਼ਿਸ਼" ਦਬਾਓ। | आप ऑफ़लाइन हैं। इंटरनेट से जुड़ें, फिर "फिर कोशिश" दबाएँ। |
| app/(tabs)/index.tsx, src/home, src/news, src/offline (Home, the topics of News, a text that did not load) (NEW DRAFT) | Could not load. Check your connection and try again. | ਖੁੱਲ੍ਹ ਨਹੀਂ ਸਕਿਆ। ਆਪਣਾ ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | खुल नहीं सका। अपना इंटरनेट देखें और फिर कोशिश करें। |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Typing in {language} | {language} ਵਿੱਚ ਲਿਖ ਰਹੇ ਹੋ | {language} में लिख रहे हैं |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Typing in {language} (Phonetic) | {language} (ਫ਼ੋਨੈਟਿਕ) ਵਿੱਚ ਲਿਖ ਰਹੇ ਹੋ | {language} (फ़ोनेटिक) में लिख रहे हैं |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Hide keyboard | ਕੀ-ਬੋਰਡ ਲੁਕਾਓ | कीबोर्ड छिपाएँ |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Shift | ਸ਼ਿਫ਼ਟ | शिफ़्ट |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Space | ਖ਼ਾਲੀ ਥਾਂ | खाली जगह |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Enter | ਐਂਟਰ | एंटर |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | New line | ਨਵੀਂ ਲਾਈਨ | नई लाइन |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Numbers and symbols | ਅੰਕ ਅਤੇ ਚਿੰਨ੍ਹ | अंक और चिह्न |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Language, now changes to {language} | ਭਾਸ਼ਾ, ਹੁਣ {language} ਵਿੱਚ ਬਦਲੇਗੀ | भाषा, अब {language} में बदलेगी |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Phonetic typing is on: type in English letters | ਫ਼ੋਨੈਟਿਕ ਟਾਈਪਿੰਗ ਚਾਲੂ ਹੈ: ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖੋ | फ़ोनेटिक टाइपिंग चालू है: अंग्रेज़ी अक्षरों में लिखें |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Phonetic typing is off | ਫ਼ੋਨੈਟਿਕ ਟਾਈਪਿੰਗ ਬੰਦ ਹੈ | फ़ोनेटिक टाइपिंग बंद है |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | In-app keyboard: English, Hindi and Punjabi | ਐਪ ਦਾ ਕੀ-ਬੋਰਡ: ਅੰਗਰੇਜ਼ੀ, ਹਿੰਦੀ ਅਤੇ ਪੰਜਾਬੀ | ऐप का कीबोर्ड: अंग्रेज़ी, हिंदी और पंजाबी |
| src/keyboard/logic.ts (the in-app keyboard: names of the keys for screen readers, the line above the keys, the hint under a box) (NEW DRAFT) | Close the in-app keyboard | ਐਪ ਦਾ ਕੀ-ਬੋਰਡ ਬੰਦ ਕਰੋ | ऐप का कीबोर्ड बंद करें |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Paath | ਪਾਠ | पाठ |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Dhadi Vaar | ਢਾਡੀ ਵਾਰ | ढाडी वार |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhSong | ਸਿੱਖ ਗੀਤ | सिख गीत |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Turban tying | ਦਸਤਾਰ ਸਜਾਉਣੀ | दस्तार सजाना |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Browse by orator | ਕਥਾਵਾਚਕ ਅਨੁਸਾਰ | कथावाचक अनुसार |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Browse by artist | ਕਲਾਕਾਰ ਅਨੁਸਾਰ | कलाकार अनुसार |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Kirtan with katha | ਕਥਾ ਸਮੇਤ ਕੀਰਤਨ | कथा सहित कीर्तन |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Other sites | ਹੋਰ ਸਾਈਟਾਂ | अन्य साइटें |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | The 10 Guru Sahib | ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ | दस गुरु साहिबान |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Gurus family and early Sikhs | ਗੁਰੂ ਪਰਿਵਾਰ ਅਤੇ ਮੁੱਢਲੇ ਸਿੱਖ | गुरु परिवार और आरंभिक सिख |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Early Gursikhs | ਮੁੱਢਲੇ ਗੁਰਸਿੱਖ | आरंभिक गुरसिख |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Chronology | ਸਮੇਂ ਅਨੁਸਾਰ | समय-क्रम |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Bhakti movement and Bhagats | ਭਗਤੀ ਲਹਿਰ ਅਤੇ ਭਗਤ | भक्ति आंदोलन और भगत |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Sikh life | ਸਿੱਖ ਜੀਵਨ | सिख जीवन |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Warriors and martyrs | ਯੋਧੇ ਅਤੇ ਸ਼ਹੀਦ | योद्धा और शहीद |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhNet Play collections | ਸਿੱਖਨੈੱਟ ਪਲੇ ਸੰਗ੍ਰਹਿ | सिखनेट प्ले संग्रह |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhNet Play orators | ਸਿੱਖਨੈੱਟ ਪਲੇ ਦੇ ਕਥਾਵਾਚਕ | सिखनेट प्ले के कथावाचक |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhNet Play readers | ਸਿੱਖਨੈੱਟ ਪਲੇ ਦੇ ਪਾਠੀ | सिखनेट प्ले के पाठी |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhNet Play artists: {initial} | ਸਿੱਖਨੈੱਟ ਪਲੇ ਦੇ ਕਲਾਕਾਰ: {initial} | सिखनेट प्ले के कलाकार: {initial} |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhNet Play dhadi jathas and kavishars | ਸਿੱਖਨੈੱਟ ਪਲੇ ਦੇ ਢਾਡੀ ਜਥੇ ਅਤੇ ਕਵੀਸ਼ਰ | सिखनेट प्ले के ढाडी जत्थे और कविशर |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com artists A to Z | SikhLive.com ਦੇ ਕਲਾਕਾਰ A ਤੋਂ Z | SikhLive.com के कलाकार A से Z |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com albums and single tracks | SikhLive.com ਦੀਆਂ ਐਲਬਮਾਂ ਅਤੇ ਇਕੱਲੇ ਟਰੈਕ | SikhLive.com के एल्बम और अकेले ट्रैक |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com ragis and jathas | SikhLive.com ਦੇ ਰਾਗੀ ਅਤੇ ਜਥੇ | SikhLive.com के रागी और जत्थे |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com katha artists A to Z | SikhLive.com ਦੇ ਕਥਾਵਾਚਕ A ਤੋਂ Z | SikhLive.com के कथावाचक A से Z |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com katha vachaks | SikhLive.com ਦੇ ਕਥਾਵਾਚਕ | SikhLive.com के कथावाचक |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com kirtan with katha | SikhLive.com ਉੱਤੇ ਕਥਾ ਸਮੇਤ ਕੀਰਤਨ | SikhLive.com पर कथा सहित कीर्तन |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com paath | SikhLive.com ਦਾ ਪਾਠ | SikhLive.com का पाठ |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com videos | SikhLive.com ਦੀਆਂ ਵੀਡੀਓ | SikhLive.com के वीडियो |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com history | SikhLive.com ਉੱਤੇ ਇਤਿਹਾਸ | SikhLive.com पर इतिहास |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com speeches | SikhLive.com ਦੇ ਭਾਸ਼ਣ | SikhLive.com के भाषण |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com dhadi vaaran | SikhLive.com ਦੀਆਂ ਢਾਡੀ ਵਾਰਾਂ | SikhLive.com की ढाडी वारें |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | SikhLive.com Sikh songs | SikhLive.com ਦੇ ਸਿੱਖ ਗੀਤ | SikhLive.com के सिख गीत |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Sikh song videos | ਸਿੱਖ ਗੀਤਾਂ ਦੀਆਂ ਵੀਡੀਓ | सिख गीतों के वीडियो |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Katha videos: {name} | ਕਥਾ ਦੀਆਂ ਵੀਡੀਓ: {name} | कथा के वीडियो: {name} |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Audio speeches: {name} | ਆਡੀਓ ਭਾਸ਼ਣ: {name} | ऑडियो भाषण: {name} |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Video speeches: {name} | ਵੀਡੀਓ ਭਾਸ਼ਣ: {name} | वीडियो भाषण: {name} |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Video speeches: other speakers | ਵੀਡੀਓ ਭਾਸ਼ਣ: ਹੋਰ ਬੁਲਾਰੇ | वीडियो भाषण: अन्य वक्ता |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Video: human rights interviews | ਵੀਡੀਓ: ਮਨੁੱਖੀ ਹੱਕਾਂ ਬਾਰੇ ਮੁਲਾਕਾਤਾਂ | वीडियो: मानव अधिकारों पर साक्षात्कार |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | The Golden Temple | ਸ੍ਰੀ ਹਰਿਮੰਦਰ ਸਾਹਿਬ | श्री हरिमंदर साहिब |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Artists A to Z | ਕਲਾਕਾਰ A ਤੋਂ Z | कलाकार A से Z |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Sikh Gurus History | ਗੁਰੂ ਸਾਹਿਬਾਨ ਦਾ ਇਤਿਹਾਸ | गुरु साहिबान का इतिहास |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | CHALIYA2020 album | ਚਾਲੀਆ 2020 ਐਲਬਮ | चालीहा 2020 एल्बम |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Other recordings | ਹੋਰ ਰਿਕਾਰਡਿੰਗਾਂ | अन्य रिकॉर्डिंग |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Recordings of {year} | {year} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ | {year} की रिकॉर्डिंग |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Releases | ਜਾਰੀ ਕੀਤੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ | जारी की गई रिकॉर्डिंग |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Released {date} | {date} ਨੂੰ ਜਾਰੀ | {date} को जारी |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Chaliya | ਚਾਲੀਆ | चालीहा |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Summer Chaliya | ਗਰਮੀਆਂ ਦਾ ਚਾਲੀਆ | गर्मियों का चालीहा |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Day {n} | ਦਿਨ {n} | दिन {n} |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Videos from the trust’s channels | ਟਰੱਸਟ ਦੇ ਚੈਨਲਾਂ ਦੀਆਂ ਵੀਡੀਓ | ट्रस्ट के चैनलों के वीडियो |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Playlists made by other channels | ਹੋਰ ਚੈਨਲਾਂ ਦੀਆਂ ਬਣਾਈਆਂ ਸੂਚੀਆਂ | अन्य चैनलों की बनाई सूचियाँ |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | The trust’s account | ਟਰੱਸਟ ਦਾ ਖਾਤਾ | ट्रस्ट का खाता |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Uploads by other accounts | ਹੋਰ ਖਾਤਿਆਂ ਵੱਲੋਂ ਪਾਈਆਂ | अन्य खातों से डाली गईं |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Artist pages | ਕਲਾਕਾਰਾਂ ਦੇ ਪੰਨੇ | कलाकारों के पन्ने |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Collections | ਸੰਗ੍ਰਹਿ | संग्रह |
| src/officiallinks (Katha, Dhadi, Videos, Kirtan, Speeches, Amritvela: the names of the sections and groups of links) (NEW DRAFT) | Music services | ਸੰਗੀਤ ਸੇਵਾਵਾਂ | संगीत सेवाएँ |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | Resized to 1280 px wide by Wikimedia Commons; shown cropped to a wide band. Shared under the same licence. | Wikimedia Commons ਨੇ ਚੌੜਾਈ 1280 px ਕੀਤੀ; ਇੱਥੇ ਚੌੜੀ ਪੱਟੀ ਵਿੱਚ ਕੱਟ ਕੇ ਦਿਖਾਈ ਗਈ। ਉਸੇ ਲਾਇਸੈਂਸ ਅਧੀਨ ਸਾਂਝੀ। | Wikimedia Commons ने चौड़ाई 1280 px की; यहाँ चौड़ी पट्टी में काटकर दिखाई गई। उसी लाइसेंस के अंतर्गत साझा। |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | Headings and Gurbani text. | ਸਿਰਲੇਖ ਅਤੇ ਗੁਰਬਾਣੀ ਦੀ ਲਿਖਤ। | शीर्षक और गुरबाणी का पाठ। |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | Hindi text. | ਹਿੰਦੀ ਲਿਖਤ। | हिंदी पाठ। |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | Hindi body text. | ਆਮ ਹਿੰਦੀ ਲਿਖਤ। | सामान्य हिंदी पाठ। |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | Buttons, labels and Punjabi and English body text. | ਬਟਨ, ਲੇਬਲ ਅਤੇ ਆਮ ਪੰਜਾਬੀ ਤੇ ਅੰਗਰੇਜ਼ੀ ਲਿਖਤ। | बटन, लेबल और सामान्य पंजाबी व अंग्रेज़ी पाठ। |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | SikhLive.com and the artists named under each track | SikhLive.com ਅਤੇ ਹਰ ਟਰੈਕ ਹੇਠ ਲਿਖੇ ਕਲਾਕਾਰਾਂ | SikhLive.com और हर ट्रैक के नीचे लिखे कलाकारों |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | Streamed with permission from SikhLive.com; never copied into the app | SikhLive.com ਦੀ ਆਗਿਆ ਨਾਲ ਚਲਾਇਆ ਜਾਂਦਾ ਹੈ; ਐਪ ਵਿੱਚ ਕਦੇ ਕਾਪੀ ਨਹੀਂ ਕੀਤਾ ਜਾਂਦਾ | SikhLive.com की अनुमति से चलाया जाता है; ऐप में कभी कॉपी नहीं किया जाता |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | Khanda, public domain (CC0), freesvg.org/sikh-emblem, originally published to Wikimedia by Fred the Oyster, 2014. | ਖੰਡਾ, ਸਭ ਲਈ ਖੁੱਲ੍ਹਾ (CC0), freesvg.org/sikh-emblem, ਪਹਿਲਾਂ Wikimedia ਉੱਤੇ Fred the Oyster ਨੇ 2014 ਵਿੱਚ ਪਾਇਆ। | खंडा, सबके लिए खुला (CC0), freesvg.org/sikh-emblem, पहले Wikimedia पर Fred the Oyster ने 2014 में डाला। |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | {site} is not one of the sites checked to allow being shown inside another website. | {site} ਉਨ੍ਹਾਂ ਜਾਂਚੀਆਂ ਸਾਈਟਾਂ ਵਿੱਚੋਂ ਨਹੀਂ ਜੋ ਹੋਰ ਵੈੱਬਸਾਈਟ ਦੇ ਅੰਦਰ ਦਿਖਾਉਣ ਦੀ ਆਗਿਆ ਦਿੰਦੀਆਂ ਹਨ। | {site} उन जाँची हुई साइटों में नहीं है जो दूसरी वेबसाइट के अंदर दिखाने की अनुमति देती हैं। |
| src/credits/records.ts, src/links/webFrame.ts (notes of the Credits page) (NEW DRAFT) | The source page opens inside the Sangat Saathi phone app. | ਸਰੋਤ ਵਾਲਾ ਪੰਨਾ ਸੰਗਤ ਸਾਥੀ ਦੀ ਫ਼ੋਨ ਐਪ ਵਿੱਚ ਖੁੱਲ੍ਹਦਾ ਹੈ। | स्रोत का पन्ना संगत साथी के फ़ोन ऐप में खुलता है। |
| src/data/seed/history_links.json (Sikh History: the groups of pages) (NEW DRAFT) | The family of {name} | {name} ਦਾ ਪਰਿਵਾਰ | {name} का परिवार |
| src/data/seed/history_links.json (Sikh History: the groups of pages) (NEW DRAFT) | The {n}s | ਸੰਨ {n} ਵਾਲੀ ਸਦੀ | सन {n} वाली सदी |
| src/data/seed/history_links.json (Sikh History: the groups of pages) (NEW DRAFT) | The Bhakti movement and the Bhagats | ਭਗਤੀ ਲਹਿਰ ਅਤੇ ਭਗਤ | भक्ति आंदोलन और भगत |
| src/data/seed/history_links.json (Sikh History: the groups of pages) (NEW DRAFT) | Sikh life, part {n} | ਸਿੱਖ ਜੀਵਨ, ਭਾਗ {n} | सिख जीवन, भाग {n} |
| src/data/seed/history_links.json (Sikh History: the groups of pages) (NEW DRAFT) | Great Sikh Warriors | ਮਹਾਨ ਸਿੱਖ ਯੋਧੇ | महान सिख योद्धा |
| src/data/seed/history_links.json (Sikh History: the groups of pages) (NEW DRAFT) | Martyrs | ਸ਼ਹੀਦ | शहीद |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | My private library | ਮੇਰੀ ਨਿੱਜੀ ਲਾਇਬ੍ਰੇਰੀ | मेरी निजी लाइब्रेरी |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Owner | ਮਾਲਕ | मालिक |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Nitnem and paath | ਨਿਤਨੇਮ ਅਤੇ ਪਾਠ | नितनेम और पाठ |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Kirtan by ragi | ਰਾਗੀ ਅਨੁਸਾਰ ਕੀਰਤਨ | रागी अनुसार कीर्तन |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Nitnem and paath by bani | ਬਾਣੀ ਅਨੁਸਾਰ ਨਿਤਨੇਮ ਅਤੇ ਪਾਠ | बाणी अनुसार नितनेम और पाठ |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Your own readings of the banis from your PC, by bani and then by reciter. Only you can open them. | ਤੁਹਾਡੇ ਕੰਪਿਊਟਰ ਤੋਂ ਬਾਣੀਆਂ ਦੇ ਤੁਹਾਡੇ ਆਪਣੇ ਪਾਠ, ਪਹਿਲਾਂ ਬਾਣੀ ਅਤੇ ਫਿਰ ਪਾਠੀ ਅਨੁਸਾਰ। ਇਨ੍ਹਾਂ ਨੂੰ ਸਿਰਫ਼ ਤੁਸੀਂ ਖੋਲ੍ਹ ਸਕਦੇ ਹੋ। | आपके कंप्यूटर से बाणियों के आपके अपने पाठ, पहले बाणी और फिर पाठी अनुसार। इन्हें केवल आप खोल सकते हैं। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | No Nitnem or paath recordings are listed yet. On your PC run scripts/scan-gurmat.mjs, then open this page again. | ਅਜੇ ਨਿਤਨੇਮ ਜਾਂ ਪਾਠ ਦੀ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ। ਆਪਣੇ ਕੰਪਿਊਟਰ ਉੱਤੇ scripts/scan-gurmat.mjs ਚਲਾਓ, ਫਿਰ ਇਹ ਪੰਨਾ ਮੁੜ ਖੋਲ੍ਹੋ। | अभी नितनेम या पाठ की कोई रिकॉर्डिंग सूची में नहीं है। अपने कंप्यूटर पर scripts/scan-gurmat.mjs चलाएँ, फिर यह पन्ना दोबारा खोलें। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Owner only: your own recordings by ragi | ਸਿਰਫ਼ ਮਾਲਕ ਲਈ: ਰਾਗੀ ਅਨੁਸਾਰ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ | केवल मालिक के लिए: रागी अनुसार आपकी अपनी रिकॉर्डिंग |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Your own kirtan and shabad recordings from your PC, by ragi. Only you can open them: sign in with the same password as the dashboard. They are played from your server and are never public. | ਤੁਹਾਡੇ ਕੰਪਿਊਟਰ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਕੀਰਤਨ ਅਤੇ ਸ਼ਬਦ ਰਿਕਾਰਡਿੰਗਾਂ, ਰਾਗੀ ਅਨੁਸਾਰ। ਇਨ੍ਹਾਂ ਨੂੰ ਸਿਰਫ਼ ਤੁਸੀਂ ਖੋਲ੍ਹ ਸਕਦੇ ਹੋ: ਡੈਸ਼ਬੋਰਡ ਵਾਲੇ ਪਾਸਵਰਡ ਨਾਲ ਸਾਈਨ ਇਨ ਕਰੋ। ਇਹ ਤੁਹਾਡੇ ਸਰਵਰ ਤੋਂ ਚੱਲਦੀਆਂ ਹਨ ਅਤੇ ਕਦੇ ਜਨਤਕ ਨਹੀਂ ਹੁੰਦੀਆਂ। | आपके कंप्यूटर की आपकी अपनी कीर्तन और शबद रिकॉर्डिंग, रागी अनुसार। इन्हें केवल आप खोल सकते हैं: डैशबोर्ड वाले पासवर्ड से साइन इन करें। ये आपके सर्वर से चलती हैं और कभी सार्वजनिक नहीं होतीं। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Dashboard password | ਡੈਸ਼ਬੋਰਡ ਦਾ ਪਾਸਵਰਡ | डैशबोर्ड का पासवर्ड |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Sign in | ਸਾਈਨ ਇਨ ਕਰੋ | साइन इन करें |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Signing in | ਸਾਈਨ ਇਨ ਹੋ ਰਿਹਾ ਹੈ | साइन इन हो रहा है |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Sign out of this library | ਇਸ ਲਾਇਬ੍ਰੇਰੀ ਤੋਂ ਸਾਈਨ ਆਊਟ ਕਰੋ | इस लाइब्रेरी से साइन आउट करें |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | That password did not work. | ਇਹ ਪਾਸਵਰਡ ਨਹੀਂ ਚੱਲਿਆ। | यह पासवर्ड नहीं चला। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Could not reach the server. Check the connection and try again. | ਸਰਵਰ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕੇ। ਇੰਟਰਨੈੱਟ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | सर्वर तक नहीं पहुँच सके। इंटरनेट देखें और फिर कोशिश करें। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | The private library is turned off. | ਨਿੱਜੀ ਲਾਇਬ੍ਰੇਰੀ ਬੰਦ ਹੈ। | निजी लाइब्रेरी बंद है। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Your sign-in ended. Please sign in again. | ਤੁਹਾਡਾ ਸਾਈਨ ਇਨ ਖ਼ਤਮ ਹੋ ਗਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਮੁੜ ਸਾਈਨ ਇਨ ਕਰੋ। | आपका साइन इन समाप्त हो गया। कृपया फिर साइन इन करें। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | No recordings are listed yet. On your PC run scripts/scan-gurmat.mjs, then open this page again. | ਅਜੇ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਸੂਚੀ ਵਿੱਚ ਨਹੀਂ। ਆਪਣੇ ਕੰਪਿਊਟਰ ਉੱਤੇ scripts/scan-gurmat.mjs ਚਲਾਓ, ਫਿਰ ਇਹ ਪੰਨਾ ਮੁੜ ਖੋਲ੍ਹੋ। | अभी कोई रिकॉर्डिंग सूची में नहीं है। अपने कंप्यूटर पर scripts/scan-gurmat.mjs चलाएँ, फिर यह पन्ना दोबारा खोलें। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | This build has no server address, so the library cannot be reached. | ਇਸ ਬਿਲਡ ਵਿੱਚ ਸਰਵਰ ਦਾ ਪਤਾ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਲਾਇਬ੍ਰੇਰੀ ਤੱਕ ਪਹੁੰਚ ਨਹੀਂ ਹੋ ਸਕਦੀ। | इस बिल्ड में सर्वर का पता नहीं है, इसलिए लाइब्रेरी तक पहुँच नहीं हो सकती। |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | recording | ਰਿਕਾਰਡਿੰਗ | रिकॉर्डिंग |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | recordings | ਰਿਕਾਰਡਿੰਗਾਂ | रिकॉर्डिंग |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Title made by the app, not yet checked | ਐਪ ਦਾ ਬਣਾਇਆ ਸਿਰਲੇਖ, ਅਜੇ ਜਾਂਚਿਆ ਨਹੀਂ ਗਿਆ | ऐप का बनाया शीर्षक, अभी जाँचा नहीं गया |
| src/locallibrary/logic.ts (My private library: the owner’s own page, and its row in Settings) (NEW DRAFT) | Singles | ਇਕੱਲੇ ਟਰੈਕ | अकेले ट्रैक |
| src/share.ts, app/news.tsx (a browser that cannot share; the name of a source of news) (NEW DRAFT) | Copied | ਕਾਪੀ ਹੋ ਗਿਆ | कॉपी हो गया |
| src/share.ts, app/news.tsx (a browser that cannot share; the name of a source of news) (NEW DRAFT) | This browser cannot share, so the words are copied. Paste them where you like. | ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਸਾਂਝਾ ਨਹੀਂ ਕਰ ਸਕਦਾ, ਇਸ ਲਈ ਲਿਖਤ ਕਾਪੀ ਕਰ ਲਈ ਗਈ ਹੈ। ਜਿੱਥੇ ਚਾਹੋ, ਪੇਸਟ ਕਰੋ। | यह ब्राउज़र साझा नहीं कर सकता, इसलिए पाठ कॉपी कर लिया गया है। जहाँ चाहें, पेस्ट करें। |
| src/share.ts, app/news.tsx (a browser that cannot share; the name of a source of news) (NEW DRAFT) | Could not copy | ਕਾਪੀ ਨਹੀਂ ਹੋ ਸਕਿਆ | कॉपी नहीं हो सका |
| src/share.ts, app/news.tsx (a browser that cannot share; the name of a source of news) (NEW DRAFT) | This browser cannot share or copy these words. | ਇਹ ਬ੍ਰਾਊਜ਼ਰ ਇਹ ਲਿਖਤ ਸਾਂਝੀ ਜਾਂ ਕਾਪੀ ਨਹੀਂ ਕਰ ਸਕਦਾ। | यह ब्राउज़र इस पाठ को साझा या कॉपी नहीं कर सकता। |
| src/share.ts, app/news.tsx (a browser that cannot share; the name of a source of news) (NEW DRAFT) | SGPC (official) | SGPC (ਅਧਿਕਾਰਤ) | SGPC (आधिकारिक) |
| src/points/diary.ts (Seva as a private diary, feat_seva_private_diary) (NEW DRAFT) | This is your private diary. Only you see it. Devotion is not a contest. | ਇਹ ਤੁਹਾਡੀ ਨਿੱਜੀ ਡਾਇਰੀ ਹੈ। ਇਸਨੂੰ ਸਿਰਫ਼ ਤੁਸੀਂ ਵੇਖਦੇ ਹੋ। ਸ਼ਰਧਾ ਕੋਈ ਮੁਕਾਬਲਾ ਨਹੀਂ। | यह आपकी निजी डायरी है। इसे केवल आप देखते हैं। श्रद्धा कोई मुक़ाबला नहीं है। |
| src/points/diary.ts (Seva as a private diary, feat_seva_private_diary) (NEW DRAFT) | Today: {n} paaths, {m} malas | ਅੱਜ: {n} ਪਾਠ, {m} ਮਾਲਾ | आज: {n} पाठ, {m} माला |
| src/points/diary.ts (Seva as a private diary, feat_seva_private_diary) (NEW DRAFT) | Your days | ਤੁਹਾਡੇ ਦਿਨ | आपके दिन |
| src/points/diary.ts (Seva as a private diary, feat_seva_private_diary) (NEW DRAFT) | sign {k} | ਚਿੰਨ੍ਹ {k} | चिह्न {k} |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | This page tried to open something that is not a web page. It was not opened. | ਇਸ ਪੰਨੇ ਨੇ ਕੁਝ ਅਜਿਹਾ ਖੋਲ੍ਹਣ ਦੀ ਕੋਸ਼ਿਸ਼ ਕੀਤੀ ਜੋ ਵੈੱਬ ਪੰਨਾ ਨਹੀਂ ਹੈ। ਇਹ ਖੋਲ੍ਹਿਆ ਨਹੀਂ ਗਿਆ। | इस पन्ने ने कुछ ऐसा खोलने की कोशिश की जो वेब पन्ना नहीं है। उसे खोला नहीं गया। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | This link would open {app}. Sangat Saathi does not open other apps, so it was not opened. | ਇਹ ਲਿੰਕ {app} ਖੋਲ੍ਹਦਾ। ਸੰਗਤ ਸਾਥੀ ਹੋਰ ਐਪ ਨਹੀਂ ਖੋਲ੍ਹਦਾ, ਇਸ ਲਈ ਇਹ ਨਹੀਂ ਖੋਲ੍ਹਿਆ ਗਿਆ। | यह लिंक {app} खोलता। संगत साथी दूसरे ऐप नहीं खोलता, इसलिए इसे नहीं खोला गया। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | Checking whether {site} can be shown here… | ਵੇਖ ਰਹੇ ਹਾਂ ਕਿ {site} ਇੱਥੇ ਦਿਖਾਇਆ ਜਾ ਸਕਦਾ ਹੈ ਜਾਂ ਨਹੀਂ… | देख रहे हैं कि {site} यहाँ दिखाया जा सकता है या नहीं… |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | This page cannot be shown inside the app here | ਇਹ ਪੰਨਾ ਇੱਥੇ ਐਪ ਦੇ ਅੰਦਰ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾ ਸਕਦਾ | यह पन्ना यहाँ ऐप के अंदर नहीं दिखाया जा सकता |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site} does not allow its pages to be shown inside other apps on the web. We respect that, so the page is not copied or shown here. | {site} ਵੈੱਬ ਉੱਤੇ ਆਪਣੇ ਪੰਨੇ ਹੋਰ ਐਪਾਂ ਦੇ ਅੰਦਰ ਦਿਖਾਉਣ ਦੀ ਆਗਿਆ ਨਹੀਂ ਦਿੰਦਾ। ਅਸੀਂ ਇਸ ਦਾ ਸਤਿਕਾਰ ਕਰਦੇ ਹਾਂ, ਇਸ ਲਈ ਪੰਨਾ ਇੱਥੇ ਨਾ ਕਾਪੀ ਕੀਤਾ ਗਿਆ ਹੈ ਅਤੇ ਨਾ ਦਿਖਾਇਆ ਗਿਆ ਹੈ। | {site} वेब पर अपने पन्ने दूसरे ऐप के अंदर दिखाने की अनुमति नहीं देता। हम इसका सम्मान करते हैं, इसलिए पन्ना यहाँ न कॉपी किया गया है और न दिखाया गया है। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site} could not be checked just now, so the page is not shown inside the app. | {site} ਦੀ ਇਸ ਵੇਲੇ ਜਾਂਚ ਨਹੀਂ ਹੋ ਸਕੀ, ਇਸ ਲਈ ਪੰਨਾ ਐਪ ਦੇ ਅੰਦਰ ਨਹੀਂ ਦਿਖਾਇਆ ਗਿਆ। | {site} की अभी जाँच नहीं हो सकी, इसलिए पन्ना ऐप के अंदर नहीं दिखाया गया। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | On the Sangat Saathi phone app this page opens inside the app. | ਸੰਗਤ ਸਾਥੀ ਦੀ ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ ਇਹ ਪੰਨਾ ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹਦਾ ਹੈ। | संगत साथी के फ़ोन वाले ऐप में यह पन्ना ऐप के अंदर खुलता है। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | On the website, Sangat Saathi shows official players and the pages of sites that allow it, never another site’s page without that, so {site}’s page is not shown or copied here. | ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਸੰਗਤ ਸਾਥੀ ਸਿਰਫ਼ ਅਧਿਕਾਰਤ ਪਲੇਅਰ ਅਤੇ ਉਨ੍ਹਾਂ ਸਾਈਟਾਂ ਦੇ ਪੰਨੇ ਦਿਖਾਉਂਦਾ ਹੈ ਜੋ ਇਸ ਦੀ ਆਗਿਆ ਦਿੰਦੀਆਂ ਹਨ, ਇਸ ਲਈ {site} ਦਾ ਪੰਨਾ ਇੱਥੇ ਨਾ ਦਿਖਾਇਆ ਗਿਆ ਹੈ ਅਤੇ ਨਾ ਕਾਪੀ ਕੀਤਾ ਗਿਆ ਹੈ। | वेबसाइट पर संगत साथी केवल आधिकारिक प्लेयर और उन साइटों के पन्ने दिखाता है जो इसकी अनुमति देती हैं, इसलिए {site} का पन्ना यहाँ न दिखाया गया है और न कॉपी किया गया है। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site}’s page cannot be shown inside the app here, so this is the headline as the paper gave it. Sangat Saathi does not copy the story. | {site} ਦਾ ਪੰਨਾ ਇੱਥੇ ਐਪ ਦੇ ਅੰਦਰ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾ ਸਕਦਾ, ਇਸ ਲਈ ਇਹ ਅਖ਼ਬਾਰ ਦੀ ਦਿੱਤੀ ਸੁਰਖੀ ਹੈ। ਸੰਗਤ ਸਾਥੀ ਖ਼ਬਰ ਕਾਪੀ ਨਹੀਂ ਕਰਦਾ। | {site} का पन्ना यहाँ ऐप के अंदर नहीं दिखाया जा सकता, इसलिए यह अख़बार की दी हुई सुर्खी है। संगत साथी ख़बर कॉपी नहीं करता। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | This link would open another app. Sangat Saathi does not open other apps. | ਇਹ ਲਿੰਕ ਕੋਈ ਹੋਰ ਐਪ ਖੋਲ੍ਹਦਾ। ਸੰਗਤ ਸਾਥੀ ਹੋਰ ਐਪ ਨਹੀਂ ਖੋਲ੍ਹਦਾ। | यह लिंक कोई दूसरा ऐप खोलता। संगत साथी दूसरे ऐप नहीं खोलता। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | The page did not load. Check the connection and try again. | ਪੰਨਾ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पन्ना नहीं खुला। कनेक्शन देखें और फिर कोशिश करें। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site}'s own player, inside Sangat Saathi. Nothing plays until you press play. | {site} ਦਾ ਆਪਣਾ ਪਲੇਅਰ, ਸੰਗਤ ਸਾਥੀ ਦੇ ਅੰਦਰ। ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ "ਚਲਾਓ" ਨਹੀਂ ਦਬਾਉਂਦੇ, ਕੁਝ ਨਹੀਂ ਚੱਲਦਾ। | {site} का अपना प्लेयर, संगत साथी के अंदर। जब तक आप "चलाएँ" नहीं दबाते, कुछ नहीं चलता। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site}'s own map, inside Sangat Saathi. | {site} ਦਾ ਆਪਣਾ ਨਕਸ਼ਾ, ਸੰਗਤ ਸਾਥੀ ਦੇ ਅੰਦਰ। | {site} का अपना नक़्शा, संगत साथी के अंदर। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site}'s map did not load here. Check the connection and try again. | {site} ਦਾ ਨਕਸ਼ਾ ਇੱਥੇ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | {site} का नक़्शा यहाँ नहीं खुला। कनेक्शन देखें और फिर कोशिश करें। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site}'s player did not load here. Check the connection and try again. | {site} ਦਾ ਪਲੇਅਰ ਇੱਥੇ ਨਹੀਂ ਖੁੱਲ੍ਹਿਆ। ਕਨੈਕਸ਼ਨ ਵੇਖੋ ਅਤੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | {site} का प्लेयर यहाँ नहीं खुला। कनेक्शन देखें और फिर कोशिश करें। |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | Live now | ਹੁਣ ਲਾਈਵ | अभी लाइव |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | Latest videos | ਨਵੀਆਂ ਵੀਡੀਓ | नए वीडियो |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | Show {what} | {what} ਦਿਖਾਓ | {what} दिखाएँ |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | the first player | ਪਹਿਲਾ ਪਲੇਅਰ | पहला प्लेयर |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site} map: {title} | {site} ਨਕਸ਼ਾ: {title} | {site} नक़्शा: {title} |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site} player: {title} | {site} ਪਲੇਅਰ: {title} | {site} प्लेयर: {title} |
| src/links/logic.ts (a link opened inside the app: loading, not shown, offline) (NEW DRAFT) | {site}: page | {site}: ਪੰਨਾ | {site}: पन्ना |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Resume {title} from {time} | {title} {time} ਤੋਂ ਅੱਗੇ ਚਲਾਓ | {title} {time} से आगे चलाएँ |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | {time} of {total} | {total} ਵਿੱਚੋਂ {time} | {total} में से {time} |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Next {cap} starts that {word}’s recordings as the list; this choice then applies to them. | "ਅਗਲਾ {cap}" ਉਸ {word} ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਦੀ ਸੂਚੀ ਸ਼ੁਰੂ ਕਰਦਾ ਹੈ; ਫਿਰ ਇਹ ਚੋਣ ਉਨ੍ਹਾਂ ਤੇ ਲਾਗੂ ਹੁੰਦੀ ਹੈ। | "अगला {cap}" उस {word} की रिकॉर्डिंग की सूची शुरू करता है; फिर यह चुनाव उन पर लागू होता है। |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Sing {title}, {ragi} | {title}, {ragi} ਗਾਓ | {title}, {ragi} गाएँ |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Music only ready | ਸਿਰਫ਼ ਸੰਗੀਤ ਤਿਆਰ | केवल संगीत तैयार |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Now: {line} | ਹੁਣ: {line} | अभी: {line} |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Bani {n} | ਬਾਣੀ {n} | बाणी {n} |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Sangrand reading | ਸੰਗਰਾਂਦ ਦਾ ਪਾਠ | संगरांद का पाठ |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | {name} section, {n} | {name} ਭਾਗ, {n} | {name} भाग, {n} |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Keypad language | ਕੀ-ਪੈਡ ਦੀ ਭਾਸ਼ਾ | कीपैड की भाषा |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Gurmukhi letters | ਗੁਰਮੁਖੀ ਅੱਖਰ | गुरमुखी अक्षर |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Hindi letters | ਹਿੰਦੀ ਅੱਖਰ | हिंदी अक्षर |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | English letters | ਅੰਗਰੇਜ਼ੀ ਅੱਖਰ | अंग्रेज़ी अक्षर |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Timeline {from} to {to}, showing when {name} was Guru | {from} ਤੋਂ {to} ਤੱਕ ਦੀ ਸਮਾਂ-ਰੇਖਾ, {name} ਦਾ ਗੁਰਿਆਈ ਸਮਾਂ | {from} से {to} तक की समय-रेखा, {name} का गुरिआई समय |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Timeline of the ten Gurus from {from} to {to} | {from} ਤੋਂ {to} ਤੱਕ ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੀ ਸਮਾਂ-ਰੇਖਾ | {from} से {to} तक दस गुरु साहिबान की समय-रेखा |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Auto-scroll | ਆਪੇ ਸਕਰੋਲ | अपने आप स्क्रोल |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Stop scroll | ਸਕਰੋਲ ਰੋਕੋ | स्क्रोल रोकें |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Text | ਲਿਖਤ | पाठ |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Reading options | ਪੜ੍ਹਨ ਦੀਆਂ ਚੋਣਾਂ | पढ़ने के विकल्प |
| src/listen, app/kirtan-karaoke.tsx, src/keyboard, src/gurus (names read to a screen reader, and small notes) (NEW DRAFT) | Playing now | ਹੁਣ ਚੱਲ ਰਿਹਾ | अभी चल रहा |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Welcome | ਜੀ ਆਇਆਂ ਨੂੰ | स्वागत है |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Gurmukhi is the set of letters used to write Punjabi. | ਗੁਰਮੁਖੀ ਉਹ ਅੱਖਰ ਹਨ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਪੰਜਾਬੀ ਲਿਖੀ ਜਾਂਦੀ ਹੈ। | गुरमुखी वे अक्षर हैं जिनमें पंजाबी लिखी जाती है। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | It is also the writing of Gurbani, the words of the Sikh Gurus. By the end of this course you will read the first lines of Gurbani yourself. | ਸਿੱਖ ਗੁਰੂਆਂ ਦੇ ਬੋਲ, ਯਾਨੀ ਗੁਰਬਾਣੀ, ਵੀ ਇਸੇ ਲਿਪੀ ਵਿੱਚ ਲਿਖੀ ਹੋਈ ਹੈ। ਇਸ ਕੋਰਸ ਦੇ ਅਖ਼ੀਰ ਤੱਕ ਤੁਸੀਂ ਗੁਰਬਾਣੀ ਦੀਆਂ ਪਹਿਲੀਆਂ ਸਤਰਾਂ ਆਪ ਪੜ੍ਹ ਲਵੋਗੇ। | सिख गुरुओं के बोल, यानी गुरबाणी, भी इसी लिपि में लिखी है। इस कोर्स के अंत तक आप गुरबाणी की पहली पंक्तियाँ ख़ुद पढ़ लेंगे। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Gurmukhi | ਗੁਰਮੁਖੀ | गुरमुखी |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | the letters Punjabi is written in (say: gur-mu-khee) | ਉਹ ਅੱਖਰ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਪੰਜਾਬੀ ਲਿਖੀ ਜਾਂਦੀ ਹੈ | वे अक्षर जिनमें पंजाबी लिखी जाती है (बोलें: गुर-मु-खी) |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Punjabi | ਪੰਜਾਬੀ | पंजाबी |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | the language spoken in Punjab and by Punjabis all over the world | ਪੰਜਾਬ ਵਿੱਚ, ਅਤੇ ਸਾਰੀ ਦੁਨੀਆ ਦੇ ਪੰਜਾਬੀਆਂ ਵੱਲੋਂ ਬੋਲੀ ਜਾਂਦੀ ਭਾਸ਼ਾ | पंजाब में, और दुनिया भर के पंजाबियों द्वारा बोली जाने वाली भाषा |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Gurbani | ਗੁਰਬਾਣੀ | गुरबाणी |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | the words of the Sikh Gurus, in the Guru Granth Sahib | ਸਿੱਖ ਗੁਰੂਆਂ ਦੇ ਬੋਲ, ਜੋ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਵਿੱਚ ਹਨ | सिख गुरुओं के बोल, जो गुरु ग्रंथ साहिब में हैं |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | There are no capital letters. Each letter has one shape. | ਇਸ ਵਿੱਚ ਅੰਗਰੇਜ਼ੀ ਵਾਂਗ ਵੱਡੇ ਅਤੇ ਛੋਟੇ ਅੱਖਰ ਵੱਖਰੇ ਨਹੀਂ ਹੁੰਦੇ। ਹਰ ਅੱਖਰ ਦੀ ਇੱਕੋ ਸ਼ਕਲ ਹੈ। | इसमें अंग्रेज़ी की तरह बड़े और छोटे अक्षर अलग नहीं होते। हर अक्षर का एक ही आकार है। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | The line on top | ਉੱਪਰਲੀ ਲਕੀਰ | ऊपर की रेखा |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | ghar (home) | ghar (ਜਿੱਥੇ ਅਸੀਂ ਰਹਿੰਦੇ ਹਾਂ) | ghar (घर) |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Most letters have a line along the top. In a word, these lines join up, so the word looks like it hangs from one line. | ਬਹੁਤੇ ਅੱਖਰਾਂ ਦੇ ਉੱਪਰ ਇੱਕ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। ਸ਼ਬਦ ਵਿੱਚ ਇਹ ਲਕੀਰਾਂ ਜੁੜ ਜਾਂਦੀਆਂ ਹਨ, ਤੇ ਪੂਰਾ ਸ਼ਬਦ ਇੱਕੋ ਲਕੀਰ ਨਾਲ ਲਟਕਦਾ ਲੱਗਦਾ ਹੈ। | ज़्यादातर अक्षरों के ऊपर एक रेखा होती है। शब्द में ये रेखाएँ जुड़ जाती हैं, और पूरा शब्द एक ही रेखा से लटका हुआ लगता है, जैसे हिंदी में। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | The word above is two letters, ਘ and ਰ, joined by the top line. | ਉੱਪਰਲੇ ਸ਼ਬਦ ਵਿੱਚ ਦੋ ਅੱਖਰ ਹਨ, ਘ ਅਤੇ ਰ, ਜੋ ਉੱਪਰਲੀ ਲਕੀਰ ਨਾਲ ਜੁੜੇ ਹੋਏ ਹਨ। | ऊपर के शब्द में दो अक्षर हैं, ਘ और ਰ, जो ऊपर की रेखा से जुड़े हैं। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Letters and signs | ਅੱਖਰ ਅਤੇ ਲਗਾਂ | अक्षर और मात्राएँ |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | There are 35 main letters. Each one is a sound. | ਮੁੱਖ ਅੱਖਰ 35 ਹਨ। ਹਰ ਅੱਖਰ ਦੀ ਆਪਣੀ ਧੁਨੀ ਹੈ। | मुख्य अक्षर 35 हैं। हर अक्षर की अपनी ध्वनि है। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Small signs added around a letter change its vowel sound, like the line after ਕ that turns "ka" into "kaa". | ਅੱਖਰ ਦੇ ਆਲੇ-ਦੁਆਲੇ ਲੱਗਣ ਵਾਲੇ ਛੋਟੇ ਚਿੰਨ੍ਹ ਉਸ ਦੇ ਸਵਰ ਦੀ ਆਵਾਜ਼ ਬਦਲ ਦਿੰਦੇ ਹਨ, ਜਿਵੇਂ ਕ ਤੋਂ ਬਾਅਦ ਲੱਗੀ ਲਕੀਰ ਨਾਲ "ka" ਤੋਂ "kaa" ਬਣ ਜਾਂਦਾ ਹੈ। | अक्षर के आसपास लगने वाले छोटे चिह्न उसके स्वर की आवाज़ बदल देते हैं, जैसे ਕ के बाद लगी रेखा से "ka" (क) का "kaa" (का) बन जाता है। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | You will learn the letters first, a few at a time, then the signs one by one. | ਪਹਿਲਾਂ ਤੁਸੀਂ ਅੱਖਰ ਸਿੱਖੋਗੇ, ਥੋੜ੍ਹੇ-ਥੋੜ੍ਹੇ ਕਰਕੇ, ਫਿਰ ਲਗਾਂ, ਇੱਕ-ਇੱਕ ਕਰਕੇ। | पहले आप अक्षर सीखेंगे, थोड़े-थोड़े करके, फिर मात्राएँ, एक-एक करके। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | letter (akhar, ਅੱਖਰ) | ਅੱਖਰ | अक्षर (ਅੱਖਰ) |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | one of the 35 main shapes | 35 ਮੁੱਖ ਸ਼ਕਲਾਂ ਵਿੱਚੋਂ ਇੱਕ | 35 मुख्य आकारों में से एक |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | vowel sound | ਸਵਰ | स्वर |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | a sound like a, ee, oo or o, that you can hold | ਅ, ਈ, ਊ ਜਾਂ ਓ ਵਰਗੀ ਆਵਾਜ਼, ਜਿਸ ਨੂੰ ਲੰਮਾ ਖਿੱਚਿਆ ਜਾ ਸਕਦਾ ਹੈ | अ, ई, ऊ या ओ जैसी आवाज़, जिसे देर तक खींचा जा सकता है |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | How this course works | ਇਹ ਕੋਰਸ ਕਿਵੇਂ ਚੱਲਦਾ ਹੈ | यह कोर्स कैसे चलता है |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Every step is short. Read the pages, using Back and Repeat as often as you like. | ਹਰ ਕਦਮ ਛੋਟਾ ਹੈ। ਪੰਨੇ ਪੜ੍ਹੋ, ਅਤੇ "ਪਿੱਛੇ" ਤੇ "ਦੁਹਰਾਓ" ਜਿੰਨੀ ਵਾਰ ਚਾਹੋ ਦਬਾਓ। | हर कदम छोटा है। पन्ने पढ़ें, और "पीछे" और "दोहराएँ" जितनी बार चाहें दबाएँ। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Then a quick check of a few questions. Pass it and go on to the next step. If not, read the step again; there is no limit and no hurry. Every step is open, so you can also go straight to the one you want. | ਫਿਰ ਕੁਝ ਸਵਾਲਾਂ ਦੀ ਇੱਕ ਛੋਟੀ ਜਾਂਚ ਹੁੰਦੀ ਹੈ। ਪਾਸ ਹੋ ਜਾਓ ਤਾਂ ਅਗਲੇ ਕਦਮ ਤੇ ਜਾਓ। ਨਹੀਂ ਤਾਂ ਕਦਮ ਫਿਰ ਪੜ੍ਹ ਲਵੋ; ਨਾ ਕੋਈ ਹੱਦ ਹੈ, ਨਾ ਕੋਈ ਕਾਹਲੀ। ਹਰ ਕਦਮ ਖੁੱਲ੍ਹਾ ਹੈ, ਇਸ ਲਈ ਤੁਸੀਂ ਸਿੱਧਾ ਆਪਣੀ ਪਸੰਦ ਦੇ ਕਦਮ ਤੇ ਵੀ ਜਾ ਸਕਦੇ ਹੋ। | फिर कुछ सवालों की एक छोटी जाँच होती है। पास हो जाएँ तो अगले कदम पर जाएँ। नहीं तो कदम फिर पढ़ लें; न कोई सीमा है, न कोई जल्दी। हर कदम खुला है, इसलिए आप सीधे अपनी पसंद के कदम पर भी जा सकते हैं। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | After the check, Play a game uses only what you have learned so far. Letters you find hard come back later for review. | ਜਾਂਚ ਤੋਂ ਬਾਅਦ "ਇੱਕ ਖੇਡ ਖੇਡੋ" ਵਿੱਚ ਸਿਰਫ਼ ਉਹੀ ਆਉਂਦਾ ਹੈ ਜੋ ਤੁਸੀਂ ਹੁਣ ਤੱਕ ਸਿੱਖਿਆ ਹੈ। ਜਿਹੜੇ ਅੱਖਰ ਔਖੇ ਲੱਗਣ, ਉਹ ਬਾਅਦ ਵਿੱਚ ਦੁਹਰਾਈ ਲਈ ਫਿਰ ਆਉਂਦੇ ਹਨ। | जाँच के बाद "एक खेल खेलें" में सिर्फ़ वही आता है जो आपने अब तक सीखा है। जो अक्षर कठिन लगें, वे बाद में दोहराने के लिए फिर आते हैं। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Everything is saved on this phone and works without the internet. | ਸਭ ਕੁਝ ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ ਸੰਭਾਲਿਆ ਜਾਂਦਾ ਹੈ ਅਤੇ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਚੱਲਦਾ ਹੈ। | सब कुछ इसी फ़ोन में सहेजा जाता है और बिना इंटरनेट के चलता है। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | The first three letters | ਪਹਿਲੇ ਤਿੰਨ ਅੱਖਰ | पहले तीन अक्षर |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Ura Aira Eri | ਊੜਾ ਐੜਾ ਈੜੀ | ऊड़ा ऐड़ा ईड़ी |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | The 35 letters start with these three. Their names are Ura, Aira and Eri (also spelled oorha, airha and eerhi). | 35 ਅੱਖਰ ਇਨ੍ਹਾਂ ਤਿੰਨਾਂ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੇ ਹਨ। ਇਨ੍ਹਾਂ ਦੇ ਨਾਮ ਊੜਾ, ਐੜਾ ਅਤੇ ਈੜੀ ਹਨ (ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ oorha, airha ਅਤੇ eerhi)। | 35 अक्षर इन तीन से शुरू होते हैं। इनके नाम ऊड़ा, ऐड़ा और ईड़ी हैं (अंग्रेज़ी अक्षरों में oorha, airha और eerhi)। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | They are special: they carry vowel sounds. When a word starts with a vowel sound, like "a" or "ee", it starts with one of these. | ਇਹ ਖ਼ਾਸ ਹਨ: ਇਨ੍ਹਾਂ ਨਾਲ ਸਵਰ ਲਿਖੇ ਜਾਂਦੇ ਹਨ। ਜਦੋਂ ਕੋਈ ਸ਼ਬਦ ਅ ਜਾਂ ਈ ਵਰਗੇ ਸਵਰ ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ, ਤਾਂ ਉਹ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕਿਸੇ ਇੱਕ ਨਾਲ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। | ये ख़ास हैं: इनसे स्वर लिखे जाते हैं। जब कोई शब्द अ या ई जैसे स्वर से शुरू होता है, तो वह इन्हीं में से किसी एक से शुरू होता है। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | Aira on its own says a short "a". Ura and Eri are almost always written with a vowel sign, which you will learn later. | ਇਕੱਲਾ ਐੜਾ ਛੋਟਾ "ਅ" ਬੋਲਦਾ ਹੈ। ਊੜਾ ਅਤੇ ਈੜੀ ਲਗਭਗ ਹਮੇਸ਼ਾ ਕਿਸੇ ਲਗ ਨਾਲ ਲਿਖੇ ਜਾਂਦੇ ਹਨ, ਜੋ ਤੁਸੀਂ ਅੱਗੇ ਸਿੱਖੋਗੇ। | अकेला ऐड़ा छोटा "अ" बोलता है। ऊड़ा और ईड़ी लगभग हमेशा किसी मात्रा के साथ लिखे जाते हैं, जो आप आगे सीखेंगे। |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | vowel carrier | ਸਵਰ ਵਾਹਕ | स्वर वाहक |
| src/data/course.ts (the lesson pages: What is Gurmukhi?, and the first three letters) (NEW DRAFT) | a letter whose job is to hold a vowel sound at the start of a word or syllable | ਉਹ ਅੱਖਰ ਜਿਸ ਦਾ ਕੰਮ ਸ਼ਬਦ ਜਾਂ ਉਸ ਦੇ ਕਿਸੇ ਟੁਕੜੇ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਸਵਰ ਦੀ ਆਵਾਜ਼ ਦੇਣਾ ਹੈ | वह अक्षर जिसका काम शब्द या उसके किसी टुकड़े के शुरू में स्वर की आवाज़ देना है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | Row {n} of the 35 letters | 35 ਅੱਖਰਾਂ ਦੀ ਕਤਾਰ {n} | 35 अक्षरों की पंक्ति {n} |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | Next, one page for each letter: its name, its sound written in English letters, and an everyday word that uses it. | ਅੱਗੇ ਹਰ ਅੱਖਰ ਦਾ ਇੱਕ ਪੰਨਾ ਹੈ: ਉਸ ਦਾ ਨਾਮ, ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖੀ ਉਸ ਦੀ ਧੁਨੀ, ਅਤੇ ਉਸ ਵਾਲਾ ਇੱਕ ਆਮ ਸ਼ਬਦ। | आगे हर अक्षर का एक पन्ना है: उसका नाम, अंग्रेज़ी अक्षरों में लिखी उसकी ध्वनि, और उस वाला एक आम शब्द। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | Only ਸ and ਹ are new here. | ਇੱਥੇ ਸਿਰਫ਼ ਸ ਅਤੇ ਹ ਨਵੇਂ ਹਨ। | यहाँ सिर्फ़ ਸ और ਹ नए हैं। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | Some letters are said "with a puff of air": hold your hand in front of your mouth and you feel the air. Others have a "falling tone": the voice drops a little, like a sigh. | ਕੁਝ ਅੱਖਰ "ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ" ਬੋਲੇ ਜਾਂਦੇ ਹਨ: ਮੂੰਹ ਅੱਗੇ ਹੱਥ ਰੱਖੋ ਤਾਂ ਹਵਾ ਮਹਿਸੂਸ ਹੁੰਦੀ ਹੈ। ਕੁਝ ਵਿੱਚ "ਡਿੱਗਦੀ ਸੁਰ" ਹੁੰਦੀ ਹੈ: ਆਵਾਜ਼ ਥੋੜ੍ਹੀ ਹੇਠਾਂ ਆਉਂਦੀ ਹੈ, ਜਿਵੇਂ ਹਉਕਾ ਲੈਂਦਿਆਂ। | कुछ अक्षर "हवा के झोंके के साथ" बोले जाते हैं: मुँह के आगे हाथ रखें तो हवा महसूस होती है। कुछ में "गिरता सुर" होता है: आवाज़ थोड़ी नीचे आती है, जैसे आह भरते समय। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | English has no exact match. Curl the tip of your tongue up and back, then say t or d. | ਇਹ ਟ ਅਤੇ ਡ ਵਾਲੀਆਂ ਧੁਨੀਆਂ ਹਨ: ਜੀਭ ਦੀ ਨੋਕ ਉੱਪਰ ਅਤੇ ਪਿੱਛੇ ਵੱਲ ਮੋੜੋ, ਫਿਰ ਬੋਲੋ। ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਇਨ੍ਹਾਂ ਵਰਗੀ ਪੂਰੀ ਧੁਨੀ ਨਹੀਂ ਹੈ। | ये हिंदी के ट और ड जैसी ध्वनियाँ हैं: जीभ की नोक ऊपर और पीछे की ओर मोड़ें, फिर बोलें। अंग्रेज़ी में इनके जैसी पूरी ध्वनि नहीं है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | Compare with row 4: here the tongue stays flat and touches the teeth. | ਕਤਾਰ 4 ਨਾਲ ਮਿਲਾ ਕੇ ਵੇਖੋ: ਇੱਥੇ ਜੀਭ ਸਿੱਧੀ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਦੰਦਾਂ ਨੂੰ ਛੂੰਹਦੀ ਹੈ। | पंक्ति 4 से मिलाकर देखें: यहाँ जीभ सीधी रहती है और दाँतों को छूती है, जैसे हिंदी के त और द में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | {asked}: says "{roman}" | {asked}: "{roman}" ਬੋਲਦਾ ਹੈ | {asked}: "{roman}" बोलता है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | Sound: {sound}. | ਧੁਨੀ: {sound}। | ध्वनि: {sound}। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | Everyday word: {word} ({spelling}), {meaning}. | ਆਮ ਸ਼ਬਦ: {word} ({spelling}), {meaning}। | आम शब्द: {word} ({spelling}), {meaning}। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | You will be able to read words like this after the vowel signs. | ਲਗਾਂ ਸਿੱਖਣ ਤੋਂ ਬਾਅਦ ਤੁਸੀਂ ਅਜਿਹੇ ਸ਼ਬਦ ਪੜ੍ਹ ਸਕੋਗੇ। | मात्राएँ सीखने के बाद आप ऐसे शब्द पढ़ सकेंगे। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the letters) (NEW DRAFT) | To write it: draw the body of the letter first, from the left, then the line along the top. Trace it a few times in the game. | ਲਿਖਣ ਲਈ: ਪਹਿਲਾਂ ਖੱਬੇ ਪਾਸਿਓਂ ਅੱਖਰ ਦਾ ਮੁੱਖ ਹਿੱਸਾ ਬਣਾਓ, ਫਿਰ ਉੱਪਰਲੀ ਲਕੀਰ। ਖੇਡ ਵਿੱਚ ਕੁਝ ਵਾਰ ਇਸ ਦੇ ਉੱਤੇ ਉਂਗਲ ਫੇਰੋ। | लिखने के लिए: पहले बाईं ओर से अक्षर का मुख्य हिस्सा बनाएँ, फिर ऊपर की रेखा। खेल में कुछ बार इसके ऊपर उँगली फेरें। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Letters with no sign | ਬਿਨਾਂ ਲਗ ਵਾਲੇ ਅੱਖਰ | बिना मात्रा वाले अक्षर |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | A letter with no vowel sign has a short "a" sound in it: ਕ says "ka", ਮ says "ma". | ਜਿਸ ਅੱਖਰ ਨਾਲ ਕੋਈ ਲਗ ਨਹੀਂ, ਉਸ ਵਿੱਚ ਛੋਟਾ "ਅ" ਹੁੰਦਾ ਹੈ: ਕ "ka" ਬੋਲਦਾ ਹੈ, ਮ "ma"। | जिस अक्षर के साथ कोई मात्रा नहीं, उसमें छोटा "अ" होता है: ਕ "ka" (क) बोलता है, ਮ "ma" (म)। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | This is called mukta. It is the first of the vowel signs, and it has no shape at all. | ਇਸ ਨੂੰ ਮੁਕਤਾ ਕਹਿੰਦੇ ਹਨ। ਲਗਾਂ ਵਿੱਚ ਇਹ ਪਹਿਲੀ ਹੈ, ਅਤੇ ਇਸ ਦੀ ਕੋਈ ਸ਼ਕਲ ਨਹੀਂ ਹੁੰਦੀ। | इसे मुक्ता कहते हैं। मात्राओं में यह पहली है, और इसका कोई आकार नहीं होता। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | At the end of a word the "a" is usually not said: ਘਰ is "ghar", not "ghara". | ਸ਼ਬਦ ਦੇ ਅਖ਼ੀਰ ਵਿੱਚ ਇਹ "ਅ" ਆਮ ਤੌਰ ਤੇ ਨਹੀਂ ਬੋਲਿਆ ਜਾਂਦਾ: ਘਰ "ghar" ਹੈ, "ghara" ਨਹੀਂ। | शब्द के अंत में यह "अ" आम तौर पर नहीं बोला जाता, हिंदी की तरह: ਘਰ "ghar" है, "ghara" नहीं। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | mukta (ਮੁਕਤਾ) | ਮੁਕਤਾ | मुक्ता (ਮੁਕਤਾ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | no vowel sign; the letter says its short "a" | ਕੋਈ ਲਗ ਨਹੀਂ; ਅੱਖਰ ਆਪਣਾ ਛੋਟਾ "ਅ" ਬੋਲਦਾ ਹੈ | कोई मात्रा नहीं; अक्षर अपना छोटा "अ" बोलता है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | lagan matra (ਲਗਾਂ ਮਾਤਰਾਂ) | ਲਗਾਂ ਮਾਤਰਾਂ | लगाँ मात्राँ (ਲਗਾਂ ਮਾਤਰਾਂ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel signs: small marks added to a letter to change its vowel sound | ਸਵਰਾਂ ਦੇ ਚਿੰਨ੍ਹ: ਛੋਟੇ ਨਿਸ਼ਾਨ ਜੋ ਅੱਖਰ ਨਾਲ ਲੱਗ ਕੇ ਉਸ ਦੇ ਸਵਰ ਦੀ ਆਵਾਜ਼ ਬਦਲਦੇ ਹਨ | मात्राएँ: छोटे निशान जो अक्षर के साथ लगकर उसके स्वर की आवाज़ बदलते हैं |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | {name} on letters you know | ਜਾਣੇ-ਪਛਾਣੇ ਅੱਖਰਾਂ ਨਾਲ {name} | जाने-पहचाने अक्षरों के साथ {name} |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Read each one: the letter's sound, then the vowel. | ਹਰ ਇੱਕ ਨੂੰ ਪੜ੍ਹੋ: ਪਹਿਲਾਂ ਅੱਖਰ ਦੀ ਧੁਨੀ, ਫਿਰ ਲਗ ਦੀ। | हर एक को पढ़ें: पहले अक्षर की ध्वनि, फिर मात्रा की। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Words you can read now | ਸ਼ਬਦ ਜੋ ਤੁਸੀਂ ਹੁਣ ਪੜ੍ਹ ਸਕਦੇ ਹੋ | शब्द जो आप अब पढ़ सकते हैं |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Read each word in pieces, then check the meaning. | ਹਰ ਸ਼ਬਦ ਟੁਕੜਿਆਂ ਵਿੱਚ ਪੜ੍ਹੋ, ਫਿਰ ਉਸ ਦਾ ਅਰਥ ਵੇਖੋ। | हर शब्द टुकड़ों में पढ़ें, फिर उसका अर्थ देखें। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | {word} {roman}: {meaning} | {word} {roman}: {meaning} | {word} {roman}: {meaning} |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Kanna is a standing line written after the letter. It makes a long "aa", as in "father". | ਕੰਨਾ ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਲਿਖੀ ਖੜ੍ਹੀ ਲਕੀਰ ਹੈ। ਇਸ ਨਾਲ ਲੰਮਾ "ਆ" ਬਣਦਾ ਹੈ, ਜਿਵੇਂ "ਕਾਰ" ਵਿੱਚ। | कन्ना अक्षर के बाद लिखी खड़ी रेखा है। इससे लंबा "आ" बनता है, जैसे "कार" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | ਕ + ਾ = ਕਾ (kaa). On Aira it makes ਆ (aa). | ਕ + ਾ = ਕਾ (kaa)। ਐੜੇ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਆ (aa) ਬਣਦਾ ਹੈ। | ਕ + ਾ = ਕਾ (kaa)। ऐड़े के साथ लगकर यह ਆ (aa) बनता है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | kanna (ਕੰਨਾ) | ਕੰਨਾ | कन्ना (ਕੰਨਾ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ਾ, says "aa" | ਲਗ ਾ, "ਆ" ਬੋਲਦੀ ਹੈ | मात्रा ਾ, "आ" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Sihari is a line with a hook, written BEFORE the letter. But it is said AFTER it: ਕਿ is "ki", a short i as in "sit". | ਸਿਹਾਰੀ ਕੁੰਡੀ ਵਾਲੀ ਲਕੀਰ ਹੈ, ਜੋ ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ ਲਿਖੀ ਜਾਂਦੀ ਹੈ, ਪਰ ਬੋਲੀ ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਜਾਂਦੀ ਹੈ: ਕਿ "ki" ਹੈ, ਛੋਟੀ "ਇ", ਜਿਵੇਂ "ਦਿਲ" ਵਿੱਚ। | सिहारी कुंडी वाली रेखा है, जो अक्षर से पहले लिखी जाती है, पर बोली अक्षर के बाद जाती है, हिंदी की छोटी इ की मात्रा की तरह: ਕਿ "ki" है, छोटी "इ", जैसे "दिल" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | This is the only sign that goes before its letter. Read the letter first, then the sound. | ਸਿਰਫ਼ ਇਹੀ ਲਗ ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ ਲੱਗਦੀ ਹੈ। ਪਹਿਲਾਂ ਅੱਖਰ ਪੜ੍ਹੋ, ਫਿਰ ਲਗ ਦੀ ਆਵਾਜ਼। | सिर्फ़ यही मात्रा अक्षर से पहले लगती है। पहले अक्षर पढ़ें, फिर मात्रा की आवाज़। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Eri it makes ਇ (i). | ਈੜੀ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਇ (i) ਬਣਦੀ ਹੈ। | ईड़ी के साथ लगकर यह ਇ (i) बनती है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | sihari (ਸਿਹਾਰੀ) | ਸਿਹਾਰੀ | सिहारी (ਸਿਹਾਰੀ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ਿ, says a short "i" | ਲਗ ਿ, ਛੋਟੀ "ਇ" ਬੋਲਦੀ ਹੈ | मात्रा ਿ, छोटी "इ" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Bihari is a line with a hook, written AFTER the letter. It says a long "ee", as in "see". | ਬਿਹਾਰੀ ਕੁੰਡੀ ਵਾਲੀ ਲਕੀਰ ਹੈ, ਜੋ ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਲਿਖੀ ਜਾਂਦੀ ਹੈ। ਇਹ ਲੰਮੀ "ਈ" ਬੋਲਦੀ ਹੈ, ਜਿਵੇਂ "ਤੀਰ" ਵਿੱਚ। | बिहारी कुंडी वाली रेखा है, जो अक्षर के बाद लिखी जाती है। यह लंबी "ई" बोलती है, जैसे "तीर" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Sihari (before) is short i; bihari (after) is long ee. | ਸਿਹਾਰੀ (ਪਹਿਲਾਂ) ਛੋਟੀ ਇ ਹੈ; ਬਿਹਾਰੀ (ਬਾਅਦ ਵਿੱਚ) ਲੰਮੀ ਈ ਹੈ। | सिहारी (पहले) छोटी इ है; बिहारी (बाद में) लंबी ई है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Eri it makes ਈ (ee). | ਈੜੀ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਈ (ee) ਬਣਦੀ ਹੈ। | ईड़ी के साथ लगकर यह ਈ (ee) बनती है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | bihari (ਬਿਹਾਰੀ) | ਬਿਹਾਰੀ | बिहारी (ਬਿਹਾਰੀ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ੀ, says "ee" | ਲਗ ੀ, "ਈ" ਬੋਲਦੀ ਹੈ | मात्रा ੀ, "ई" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Aunkar is one small hook under the letter. It says a short "u", as in "put". | ਔਂਕੜ ਅੱਖਰ ਦੇ ਹੇਠਾਂ ਇੱਕ ਛੋਟੀ ਕੁੰਡੀ ਹੈ। ਇਹ ਛੋਟਾ "ਉ" ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਗੁੜ" ਵਿੱਚ। | औंकड़ अक्षर के नीचे एक छोटी कुंडी है। यह छोटा "उ" बोलता है, जैसे "गुड़" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Ura it makes ਉ (u). | ਊੜੇ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਉ (u) ਬਣਦਾ ਹੈ। | ऊड़े के साथ लगकर यह ਉ (u) बनता है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | aunkar (ਔਂਕੜ) | ਔਂਕੜ | औंकड़ (ਔਂਕੜ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ੁ, says a short "u" | ਲਗ ੁ, ਛੋਟਾ "ਉ" ਬੋਲਦੀ ਹੈ | मात्रा ੁ, छोटा "उ" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Dulainkar is two small hooks under the letter. It says a long "oo", as in "moon". | ਦੁਲੈਂਕੜ ਅੱਖਰ ਦੇ ਹੇਠਾਂ ਦੋ ਛੋਟੀਆਂ ਕੁੰਡੀਆਂ ਹਨ। ਇਹ ਲੰਮਾ "ਊ" ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਸੂਈ" ਵਿੱਚ। | दुलैंकड़ अक्षर के नीचे दो छोटी कुंडियाँ हैं। यह लंबा "ऊ" बोलता है, जैसे "सूई" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | One hook (aunkar) is short u; two hooks (dulainkar) is long oo. | ਇੱਕ ਕੁੰਡੀ (ਔਂਕੜ) ਛੋਟਾ ਉ ਹੈ; ਦੋ ਕੁੰਡੀਆਂ (ਦੁਲੈਂਕੜ) ਲੰਮਾ ਊ। | एक कुंडी (औंकड़) छोटा उ है; दो कुंडियाँ (दुलैंकड़) लंबा ऊ। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Ura it makes ਊ (oo). | ਊੜੇ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਊ (oo) ਬਣਦਾ ਹੈ। | ऊड़े के साथ लगकर यह ਊ (oo) बनता है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | dulainkar (ਦੁਲੈਂਕੜ) | ਦੁਲੈਂਕੜ | दुलैंकड़ (ਦੁਲੈਂਕੜ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ੂ, says "oo" | ਲਗ ੂ, "ਊ" ਬੋਲਦੀ ਹੈ | मात्रा ੂ, "ऊ" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Lavan is one small stroke on top of the letter. It says "e", as in "they". | ਲਾਂਵ ਅੱਖਰ ਦੇ ਉੱਪਰ ਇੱਕ ਛੋਟੀ ਲਕੀਰ ਹੈ। ਇਹ "ਏ" ਬੋਲਦੀ ਹੈ, ਜਿਵੇਂ "ਮੇਜ਼" ਵਿੱਚ। | लांव अक्षर के ऊपर एक छोटी रेखा है। यह "ए" बोलती है, जैसे "मेज़" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Eri it makes ਏ (e). | ਈੜੀ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਏ (e) ਬਣਦੀ ਹੈ। | ईड़ी के साथ लगकर यह ਏ (e) बनती है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | lavan (ਲਾਂਵ) | ਲਾਂਵ | लांव (ਲਾਂਵ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ੇ, says "e" | ਲਗ ੇ, "ਏ" ਬੋਲਦੀ ਹੈ | मात्रा ੇ, "ए" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Dulavan is two small strokes on top. It says "ai", as in "hair". | ਦੁਲਾਂਵ ਉੱਪਰ ਦੋ ਛੋਟੀਆਂ ਲਕੀਰਾਂ ਹਨ। ਇਹ "ਐ" ਬੋਲਦੀ ਹੈ, ਜਿਵੇਂ "ਪੈਰ" ਵਿੱਚ। | दुलांव ऊपर दो छोटी रेखाएँ हैं। यह "ऐ" बोलती है, जैसे "पैर" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | One stroke (lavan) is "e"; two strokes (dulavan) is "ai". | ਇੱਕ ਲਕੀਰ (ਲਾਂਵ) "ਏ" ਹੈ; ਦੋ ਲਕੀਰਾਂ (ਦੁਲਾਂਵ) "ਐ"। | एक रेखा (लांव) "ए" है; दो रेखाएँ (दुलांव) "ऐ"। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Aira it makes ਐ (ai). | ਐੜੇ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਐ (ai) ਬਣਦੀ ਹੈ। | ऐड़े के साथ लगकर यह ਐ (ai) बनती है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | dulavan (ਦੁਲਾਂਵ) | ਦੁਲਾਂਵ | दुलांव (ਦੁਲਾਂਵ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ੈ, says "ai" | ਲਗ ੈ, "ਐ" ਬੋਲਦੀ ਹੈ | मात्रा ੈ, "ऐ" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Hora is a small curl on top of the letter. It says "o", as in "go". | ਹੋੜਾ ਅੱਖਰ ਦੇ ਉੱਪਰ ਇੱਕ ਛੋਟੀ ਘੁੰਡੀ ਹੈ। ਇਹ "ਓ" ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਮੋਰ" ਵਿੱਚ। | होड़ा अक्षर के ऊपर एक छोटी घुंडी है। यह "ओ" बोलता है, जैसे "मोर" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Ura it makes ਓ (o). Notice that ਓ has its own open shape on top. | ਊੜੇ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਓ (o) ਬਣਦਾ ਹੈ। ਧਿਆਨ ਦਿਓ, ਓ ਦੀ ਉੱਪਰੋਂ ਆਪਣੀ ਖੁੱਲ੍ਹੀ ਸ਼ਕਲ ਹੈ। | ऊड़े के साथ लगकर यह ਓ (o) बनता है। ध्यान दें, ਓ का ऊपर से अपना खुला आकार है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | hora (ਹੋੜਾ) | ਹੋੜਾ | होड़ा (ਹੋੜਾ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ੋ, says "o" | ਲਗ ੋ, "ਓ" ਬੋਲਦੀ ਹੈ | मात्रा ੋ, "ओ" बोलती है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | Kanaura has two parts on top. It says "au", as in "saw". | ਕਨੌੜੇ ਦੇ ਉੱਪਰ ਦੋ ਹਿੱਸੇ ਹੁੰਦੇ ਹਨ। ਇਹ "ਔ" ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਕੌਣ" ਵਿੱਚ। | कनौड़े के ऊपर दो हिस्से होते हैं। यह "औ" बोलता है, जैसे "कौन" में। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | On Aira it makes ਔ (au). | ਐੜੇ ਨਾਲ ਲੱਗ ਕੇ ਇਹ ਔ (au) ਬਣਦਾ ਹੈ। | ऐड़े के साथ लगकर यह ਔ (au) बनता है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | That is all ten vowel signs. You can now read many words. | ਇਹ ਦਸ ਦੀਆਂ ਦਸ ਲਗਾਂ ਹੋ ਗਈਆਂ। ਹੁਣ ਤੁਸੀਂ ਬਹੁਤ ਸਾਰੇ ਸ਼ਬਦ ਪੜ੍ਹ ਸਕਦੇ ਹੋ। | ये सारी दस मात्राएँ हो गईं। अब आप बहुत से शब्द पढ़ सकते हैं। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | kanaura (ਕਨੌੜਾ) | ਕਨੌੜਾ | कनौड़ा (ਕਨੌੜਾ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages of the vowel signs) (NEW DRAFT) | the vowel sign ੌ, says "au" | ਲਗ ੌ, "ਔ" ਬੋਲਦੀ ਹੈ | मात्रा ੌ, "औ" बोलती है |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | maan (mother) | maan (ਜਿਸ ਨੇ ਸਾਨੂੰ ਜਨਮ ਦਿੱਤਾ) | maan (माँ) |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Bindi is a small dot on the top right. It makes the vowel go through the nose, like the end of the French word "bon". | ਬਿੰਦੀ ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ ਇੱਕ ਛੋਟਾ ਜਿਹਾ ਬਿੰਦੂ ਹੈ। ਇਸ ਨਾਲ ਸਵਰ ਦੀ ਆਵਾਜ਼ ਨੱਕ ਵਿੱਚੋਂ ਨਿਕਲਦੀ ਹੈ, ਜਿਵੇਂ "ਮਾਂ" ਦੇ ਅਖ਼ੀਰ ਵਿੱਚ। | बिंदी ऊपर दाईं ओर एक छोटा सा बिंदु है। इससे स्वर की आवाज़ नाक से निकलती है, जैसे हिंदी में "माँ" का चंद्रबिंदु। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | It goes with these vowel signs: kanna, bihari, lavan, dulavan, hora and kanaura. It is also used on ਉ and ਊ, as in ਉਂਗਲ (ungal, finger). | ਇਹ ਇਨ੍ਹਾਂ ਲਗਾਂ ਨਾਲ ਲੱਗਦੀ ਹੈ: ਕੰਨਾ, ਬਿਹਾਰੀ, ਲਾਂਵ, ਦੁਲਾਂਵ, ਹੋੜਾ ਅਤੇ ਕਨੌੜਾ। ਇਹ ਉ ਅਤੇ ਊ ਉੱਤੇ ਵੀ ਲੱਗਦੀ ਹੈ, ਜਿਵੇਂ ਉਂਗਲ (ungal) ਵਿੱਚ। | यह इन मात्राओं के साथ लगती है: कन्ना, बिहारी, लांव, दुलांव, होड़ा और कनौड़ा। यह ਉ और ਊ पर भी लगती है, जैसे ਉਂਗਲ (ungal, उँगली) में। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | ਮਾ is "maa"; ਮਾਂ is "maan", with the sound in the nose. | ਮਾ "maa" ਹੈ; ਮਾਂ "maan" ਹੈ, ਜਿਸ ਵਿੱਚ ਆਵਾਜ਼ ਨੱਕ ਵਿੱਚ ਜਾਂਦੀ ਹੈ। | ਮਾ "maa" (मा) है; ਮਾਂ "maan" (माँ) है, जिसमें आवाज़ नाक में जाती है। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | bindi (ਬਿੰਦੀ) | ਬਿੰਦੀ | बिंदी (ਬਿੰਦੀ) |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | the dot ਂ that makes a vowel nasal | ਉਹ ਬਿੰਦੂ ਂ ਜਿਸ ਨਾਲ ਸਵਰ ਨੱਕ ਵਿੱਚੋਂ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ | वह बिंदु ਂ जिससे स्वर नाक से बोला जाता है |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | nasal | ਨਾਸਿਕ | नासिक्य |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | said partly through the nose | ਜੋ ਕੁਝ-ਕੁਝ ਨੱਕ ਵਿੱਚੋਂ ਬੋਲਿਆ ਜਾਵੇ | जो कुछ-कुछ नाक से बोला जाए |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | amb (mango) | amb (ਗਰਮੀਆਂ ਦਾ ਮਿੱਠਾ ਪੀਲਾ ਫਲ) | amb (आम) |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Tippi is a small curve on top. It adds an "n" or "m" sound. | ਟਿੱਪੀ ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਘੇਰਾ ਹੈ। ਇਹ "ਨ" ਜਾਂ "ਮ" ਦੀ ਧੁਨੀ ਜੋੜਦੀ ਹੈ। | टिप्पी ऊपर एक छोटा घेरा है। यह "न" या "म" की ध्वनि जोड़ती है। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | It goes with no sign (mukta), sihari, aunkar and dulainkar, as in ਮੂੰਹ (moonh, mouth). | ਇਹ ਮੁਕਤੇ, ਸਿਹਾਰੀ, ਔਂਕੜ ਅਤੇ ਦੁਲੈਂਕੜ ਨਾਲ ਲੱਗਦੀ ਹੈ, ਜਿਵੇਂ ਮੂੰਹ (moonh) ਵਿੱਚ। | यह मुक्ता, सिहारी, औंकड़ और दुलैंकड़ के साथ लगती है, जैसे ਮੂੰਹ (moonh, मुँह) में। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Bindi and tippi do a similar job; which one is used depends on the vowel. | ਬਿੰਦੀ ਅਤੇ ਟਿੱਪੀ ਦਾ ਕੰਮ ਮਿਲਦਾ-ਜੁਲਦਾ ਹੈ; ਕਿਹੜੀ ਲੱਗੇਗੀ, ਇਹ ਲਗ ਉੱਤੇ ਨਿਰਭਰ ਕਰਦਾ ਹੈ। | बिंदी और टिप्पी का काम मिलता-जुलता है; कौन-सी लगेगी, यह मात्रा पर निर्भर करता है। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | tippi (ਟਿੱਪੀ) | ਟਿੱਪੀ | टिप्पी (ਟਿੱਪੀ) |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | the curve ੰ that adds n or m | ਉਹ ਘੇਰਾ ੰ ਜੋ ਨ ਜਾਂ ਮ ਜੋੜਦਾ ਹੈ | वह घेरा ੰ जो न या म जोड़ता है |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | billi (cat) | billi (ਮਿਆਊਂ ਕਰਨ ਵਾਲਾ ਜਾਨਵਰ) | billi (बिल्ली) |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Addak is a small curved mark on top (also spelled adhak). It doubles the NEXT letter: you hold it a moment, firmly. | ਅੱਧਕ ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਮੁੜਿਆ ਹੋਇਆ ਨਿਸ਼ਾਨ ਹੈ। ਇਹ ਅਗਲੇ ਅੱਖਰ ਨੂੰ ਦੂਹਰਾ ਕਰਦਾ ਹੈ: ਉਸ ਨੂੰ ਜ਼ੋਰ ਨਾਲ, ਪਲ ਭਰ ਰੋਕ ਕੇ ਬੋਲੋ। | अद्धक ऊपर एक छोटा मुड़ा हुआ निशान है। यह अगले अक्षर को दोहरा करता है: उसे ज़ोर से, पल भर रोककर बोलें। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | ਬਿਲੀ would be "bi-li"; ਬਿੱਲੀ is "bil-li". | ਬਿਲੀ "bi-li" ਹੁੰਦਾ; ਬਿੱਲੀ "bil-li" ਹੈ। | ਬਿਲੀ "bi-li" होता; ਬਿੱਲੀ "bil-li" है। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | addak (ਅੱਧਕ) | ਅੱਧਕ | अद्धक (ਅੱਧਕ) |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | the mark ੱ that doubles the next letter | ਉਹ ਨਿਸ਼ਾਨ ੱ ਜੋ ਅਗਲੇ ਅੱਖਰ ਨੂੰ ਦੂਹਰਾ ਕਰਦਾ ਹੈ | वह निशान ੱ जो अगले अक्षर को दोहरा करता है |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Letters at the foot | ਪੈਰ ਵਿੱਚ ਪੈਣ ਵਾਲੇ ਅੱਖਰ | पैर में लगने वाले अक्षर |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Three letters can be written small, under another letter: ਰ, ਹ and ਵ. These are called pairin letters ("at the feet"). | ਤਿੰਨ ਅੱਖਰ ਕਿਸੇ ਦੂਜੇ ਅੱਖਰ ਦੇ ਹੇਠਾਂ ਛੋਟੇ ਕਰਕੇ ਲਿਖੇ ਜਾ ਸਕਦੇ ਹਨ: ਰ, ਹ ਅਤੇ ਵ। ਇਨ੍ਹਾਂ ਨੂੰ ਪੈਰੀਂ ਅੱਖਰ ਕਹਿੰਦੇ ਹਨ। | तीन अक्षर किसी दूसरे अक्षर के नीचे छोटे करके लिखे जा सकते हैं: ਰ, ਹ और ਵ। इन्हें पैरीं अक्षर कहते हैं (यानी "पैरों में")। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Pairin rara joins an r to the sound: ਪ੍ਰ is "pr", as in ਪ੍ਰੀਤ (preet, love). | ਪੈਰੀਂ ਰਾਰਾ ਧੁਨੀ ਨਾਲ ਰ ਜੋੜਦਾ ਹੈ: ਪ੍ਰ "pr" ਹੈ, ਜਿਵੇਂ ਪ੍ਰੀਤ (preet) ਵਿੱਚ, ਜਿਸ ਦਾ ਅਰਥ ਪਿਆਰ ਹੈ। | पैरीं रारा ध्वनि के साथ र जोड़ता है: ਪ੍ਰ "pr" (प्र) है, जैसे ਪ੍ਰੀਤ (preet, प्रेम) में। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Pairin haha gives a tone rather than a clear h: ਪੜ੍ਹਨਾ (parhnaa, to read). | ਪੈਰੀਂ ਹਾਹਾ ਸਾਫ਼ ਹ ਨਹੀਂ ਬੋਲਦਾ, ਸਗੋਂ ਸ਼ਬਦ ਨੂੰ ਸੁਰ ਦਿੰਦਾ ਹੈ: ਪੜ੍ਹਨਾ (parhnaa)। | पैरीं हाहा साफ़ ह नहीं बोलता, बल्कि शब्द को सुर देता है: ਪੜ੍ਹਨਾ (parhnaa, पढ़ना)। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | Pairin vava is rare today. | ਪੈਰੀਂ ਵਾਵਾ ਅੱਜਕੱਲ੍ਹ ਘੱਟ ਮਿਲਦਾ ਹੈ। | पैरीं वावा आजकल कम मिलता है। |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | pairin (ਪੈਰੀਂ) | ਪੈਰੀਂ | पैरीं (ਪੈਰੀਂ) |
| src/data/course.ts (the lesson pages of bindi, tippi, addak and the letters at the foot) (NEW DRAFT) | a small letter joined under another one | ਦੂਜੇ ਅੱਖਰ ਦੇ ਹੇਠਾਂ ਜੁੜਿਆ ਛੋਟਾ ਅੱਖਰ | दूसरे अक्षर के नीचे जुड़ा छोटा अक्षर |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Read in pieces | ਟੁਕੜਿਆਂ ਵਿੱਚ ਪੜ੍ਹੋ | टुकड़ों में पढ़ें |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | A word is a row of letters, each with its signs. Read each letter with its sign, left to right, then put them together. | ਸ਼ਬਦ ਅੱਖਰਾਂ ਦੀ ਇੱਕ ਲੜੀ ਹੈ, ਹਰ ਅੱਖਰ ਆਪਣੀਆਂ ਲਗਾਂ ਨਾਲ। ਖੱਬੇ ਤੋਂ ਸੱਜੇ, ਹਰ ਅੱਖਰ ਨੂੰ ਉਸ ਦੀ ਲਗ ਨਾਲ ਪੜ੍ਹੋ, ਫਿਰ ਸਭ ਨੂੰ ਜੋੜ ਲਵੋ। | शब्द अक्षरों की एक लड़ी है, हर अक्षर अपनी मात्राओं के साथ। बाएँ से दाएँ, हर अक्षर को उसकी मात्रा के साथ पढ़ें, फिर सबको जोड़ लें। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | ਕਿ (ki) + ਤਾ (taa) + ਬ (b) = ਕਿਤਾਬ, "kitaab", a book. | ਕਿ (ki) + ਤਾ (taa) + ਬ (b) = ਕਿਤਾਬ, "kitaab"। | ਕਿ (ki) + ਤਾ (taa) + ਬ (b) = ਕਿਤਾਬ, "kitaab", यानी किताब। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Remember: sihari is written before its letter but said after. | ਯਾਦ ਰੱਖੋ: ਸਿਹਾਰੀ ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ ਲਿਖੀ ਜਾਂਦੀ ਹੈ ਪਰ ਬੋਲੀ ਬਾਅਦ ਵਿੱਚ ਜਾਂਦੀ ਹੈ। | याद रखें: सिहारी अक्षर से पहले लिखी जाती है पर बोली बाद में जाती है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | The end of a word | ਸ਼ਬਦ ਦਾ ਅਖ਼ੀਰ | शब्द का अंत |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | The short "a" of the last letter is usually not said. | ਆਖ਼ਰੀ ਅੱਖਰ ਦਾ ਛੋਟਾ "ਅ" ਆਮ ਤੌਰ ਤੇ ਨਹੀਂ ਬੋਲਿਆ ਜਾਂਦਾ। | आख़िरी अक्षर का छोटा "अ" आम तौर पर नहीं बोला जाता। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Read slowly at first. Speed comes by itself. | ਪਹਿਲਾਂ ਹੌਲੀ-ਹੌਲੀ ਪੜ੍ਹੋ। ਰਫ਼ਤਾਰ ਆਪਣੇ ਆਪ ਆ ਜਾਂਦੀ ਹੈ। | पहले धीरे-धीरे पढ़ें। रफ़्तार अपने आप आ जाती है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Build it | ਸ਼ਬਦ ਜੋੜੋ | शब्द जोड़ें |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | In the check you will build words from bubbles. Each bubble is one letter with its signs. Tap them in order, left to right. | ਜਾਂਚ ਵਿੱਚ ਤੁਸੀਂ ਬੁਲਬੁਲਿਆਂ ਤੋਂ ਸ਼ਬਦ ਬਣਾਓਗੇ। ਹਰ ਬੁਲਬੁਲਾ ਆਪਣੀਆਂ ਲਗਾਂ ਸਮੇਤ ਇੱਕ ਅੱਖਰ ਹੈ। ਇਨ੍ਹਾਂ ਨੂੰ ਖੱਬੇ ਤੋਂ ਸੱਜੇ, ਤਰਤੀਬ ਨਾਲ ਦਬਾਓ। | जाँच में आप बुलबुलों से शब्द बनाएँगे। हर बुलबुला अपनी मात्राओं समेत एक अक्षर है। इन्हें बाएँ से दाएँ, क्रम से दबाएँ। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Words you can read | ਸ਼ਬਦ ਜੋ ਤੁਸੀਂ ਪੜ੍ਹ ਸਕਦੇ ਹੋ | शब्द जो आप पढ़ सकते हैं |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | You know all the letters and signs you need. Next come everyday words: family, food, the home. | ਜਿਹੜੇ ਅੱਖਰ ਅਤੇ ਲਗਾਂ ਚਾਹੀਦੀਆਂ ਹਨ, ਉਹ ਸਭ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ। ਹੁਣ ਆਉਂਦੇ ਹਨ ਆਮ ਸ਼ਬਦ: ਪਰਿਵਾਰ, ਖਾਣਾ, ਘਰ। | जो अक्षर और मात्राएँ चाहिए, वे सब आप जानते हैं। अब आते हैं आम शब्द: परिवार, खाना, घर। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Read each one in pieces, then check the meaning. | ਹਰ ਇੱਕ ਨੂੰ ਟੁਕੜਿਆਂ ਵਿੱਚ ਪੜ੍ਹੋ, ਫਿਰ ਅਰਥ ਵੇਖੋ। | हर एक को टुकड़ों में पढ़ें, फिर अर्थ देखें। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Everyday words, part {n} | ਆਮ ਸ਼ਬਦ, ਭਾਗ {n} | आम शब्द, भाग {n} |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Read, then check the meaning. | ਪੜ੍ਹੋ, ਫਿਰ ਅਰਥ ਵੇਖੋ। | पढ़ें, फिर अर्थ देखें। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | In pieces: {word} | ਟੁਕੜਿਆਂ ਵਿੱਚ: {word} | टुकड़ों में: {word} |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Words from Gurbani | ਗੁਰਬਾਣੀ ਵਿੱਚੋਂ ਸ਼ਬਦ | गुरबाणी से शब्द |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Now some words you will meet in Gurbani and at the Gurdwara. | ਹੁਣ ਕੁਝ ਸ਼ਬਦ ਜੋ ਤੁਹਾਨੂੰ ਗੁਰਬਾਣੀ ਵਿੱਚ ਅਤੇ ਗੁਰਦੁਆਰੇ ਮਿਲਣਗੇ। | अब कुछ शब्द जो आपको गुरबाणी में और गुरुद्वारे में मिलेंगे। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Gurbani is read with respect. Many people cover their head and sit calmly when they read it. | ਗੁਰਬਾਣੀ ਸਤਿਕਾਰ ਨਾਲ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। ਬਹੁਤ ਲੋਕ ਇਸ ਨੂੰ ਪੜ੍ਹਨ ਵੇਲੇ ਸਿਰ ਢੱਕ ਕੇ ਸ਼ਾਂਤ ਬੈਠਦੇ ਹਨ। | गुरबाणी आदर से पढ़ी जाती है। बहुत से लोग इसे पढ़ते समय सिर ढककर शांत बैठते हैं। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | In Gurbani, a sihari or aunkar at the very end of a word is often grammar, not a sound. The notes tell you when. | ਗੁਰਬਾਣੀ ਵਿੱਚ ਸ਼ਬਦ ਦੇ ਬਿਲਕੁਲ ਅਖ਼ੀਰ ਵਿੱਚ ਲੱਗੇ ਸਿਹਾਰੀ ਜਾਂ ਔਂਕੜ ਅਕਸਰ ਵਿਆਕਰਨ ਲਈ ਹੁੰਦੇ ਹਨ, ਬੋਲਣ ਲਈ ਨਹੀਂ। ਕਦੋਂ, ਇਹ ਨਾਲ ਲਿਖੇ ਨੋਟ ਦੱਸਦੇ ਹਨ। | गुरबाणी में शब्द के बिल्कुल अंत में लगे सिहारी या औंकड़ अक्सर व्याकरण के लिए होते हैं, बोलने के लिए नहीं। कब, यह साथ लिखे नोट बताते हैं। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Gurdwara | ਗੁਰਦੁਆਰਾ | गुरुद्वारा |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | a Sikh place of worship | ਸਿੱਖਾਂ ਦਾ ਧਾਰਮਿਕ ਅਸਥਾਨ | सिखों का धार्मिक स्थान |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | The Mool Mantar | ਮੂਲ ਮੰਤਰ | मूल मंत्र |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | These are the first words of the Guru Granth Sahib. Mool Mantar means "the root teaching". | ਇਹ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਦੇ ਪਹਿਲੇ ਸ਼ਬਦ ਹਨ। ਮੂਲ ਮੰਤਰ ਦਾ ਅਰਥ ਹੈ "ਮੁੱਢਲਾ ਉਪਦੇਸ਼"। | ये गुरु ग्रंथ साहिब के पहले शब्द हैं। मूल मंत्र का अर्थ है "मूल उपदेश"। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | The steps before this teach every letter and sign in it except the first one, ੴ, which comes next. Then one word at a time, with what it means. | ਇਸ ਦਾ ਹਰ ਅੱਖਰ ਅਤੇ ਚਿੰਨ੍ਹ ਪਿਛਲੇ ਕਦਮਾਂ ਵਿੱਚ ਸਿਖਾਇਆ ਗਿਆ ਹੈ, ਪਹਿਲੇ ੴ ਤੋਂ ਬਿਨਾਂ, ਜੋ ਹੁਣ ਅੱਗੇ ਆਉਂਦਾ ਹੈ। ਫਿਰ ਇੱਕ-ਇੱਕ ਸ਼ਬਦ, ਉਸ ਦੇ ਅਰਥ ਨਾਲ। | इसका हर अक्षर और चिह्न पिछले कदमों में सिखाया गया है, पहले ੴ को छोड़कर, जो अब आगे आता है। फिर एक-एक शब्द, उसके अर्थ के साथ। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Please ask a Giani or teacher to listen to you read it; that is the best way to learn the right sound. | ਕਿਰਪਾ ਕਰਕੇ ਕਿਸੇ ਗਿਆਨੀ ਜੀ ਜਾਂ ਅਧਿਆਪਕ ਨੂੰ ਪੜ੍ਹ ਕੇ ਸੁਣਾਓ; ਸਹੀ ਉਚਾਰਨ ਸਿੱਖਣ ਦਾ ਇਹੀ ਸਭ ਤੋਂ ਚੰਗਾ ਤਰੀਕਾ ਹੈ। | कृपया किसी ज्ञानी जी या शिक्षक को पढ़कर सुनाएँ; सही उच्चारण सीखने का यही सबसे अच्छा तरीका है। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Mool Mantar (ਮੂਲ ਮੰਤਰ) | ਮੂਲ ਮੰਤਰ | मूल मंत्र (ਮੂਲ ਮੰਤਰ) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | the opening lines of the Guru Granth Sahib | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਦੀਆਂ ਸ਼ੁਰੂ ਦੀਆਂ ਪੰਕਤੀਆਂ | गुरु ग्रंथ साहिब की शुरू की पंक्तियाँ |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Guru Granth Sahib | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ | गुरु ग्रंथ साहिब |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | the holy book of the Sikhs, honoured as the living Guru | ਸਿੱਖਾਂ ਦਾ ਪਵਿੱਤਰ ਗ੍ਰੰਥ, ਜਿਸ ਦਾ ਜੀਵਤ ਗੁਰੂ ਵਜੋਂ ਸਤਿਕਾਰ ਕੀਤਾ ਜਾਂਦਾ ਹੈ | सिखों का पवित्र ग्रंथ, जिसका जीवित गुरु के रूप में आदर किया जाता है |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Giani | ਗਿਆਨੀ | ज्ञानी |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | a person learned in Gurbani | ਗੁਰਬਾਣੀ ਦੀ ਡੂੰਘੀ ਜਾਣਕਾਰੀ ਰੱਖਣ ਵਾਲਾ ਵਿਅਕਤੀ | गुरबाणी की गहरी जानकारी रखने वाला व्यक्ति |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | The end mark | ਅੰਤ ਦਾ ਨਿਸ਼ਾਨ | अंत का निशान |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Two standing lines mark the end of a line in Gurbani. It is not said out loud; just pause. | ਗੁਰਬਾਣੀ ਵਿੱਚ ਦੋ ਖੜ੍ਹੀਆਂ ਲਕੀਰਾਂ ਪੰਕਤੀ ਦਾ ਅੰਤ ਦੱਸਦੀਆਂ ਹਨ। ਇਨ੍ਹਾਂ ਨੂੰ ਬੋਲਿਆ ਨਹੀਂ ਜਾਂਦਾ; ਬੱਸ ਰੁਕੋ। | गुरबाणी में दो खड़ी रेखाएँ पंक्ति का अंत बताती हैं। इन्हें बोला नहीं जाता; बस रुकें। |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | double danda (॥) | ਦੋ ਡੰਡੀਆਂ (॥) | दोहरा दंड (॥) |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | the mark at the end of a line of Gurbani | ਗੁਰਬਾਣੀ ਦੀ ਪੰਕਤੀ ਦੇ ਅੰਤ ਦਾ ਨਿਸ਼ਾਨ | गुरबाणी की पंक्ति के अंत का निशान |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Word {n} of {total}: {roman} | {total} ਵਿੱਚੋਂ ਸ਼ਬਦ {n}: {roman} | {total} में से शब्द {n}: {roman} |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | All together | ਸਾਰਾ ਇਕੱਠਾ | सब एक साथ |
| src/data/course.ts and src/learn/logic.ts (the lesson pages on reading words, and the two read-along steps; no Gurbani is translated) (NEW DRAFT) | Read it slowly, one word at a time. The steps before this teach every letter and sign in it. | ਇਸ ਨੂੰ ਹੌਲੀ-ਹੌਲੀ, ਇੱਕ-ਇੱਕ ਸ਼ਬਦ ਕਰਕੇ ਪੜ੍ਹੋ। ਇਸ ਦਾ ਹਰ ਅੱਖਰ ਅਤੇ ਚਿੰਨ੍ਹ ਪਿਛਲੇ ਕਦਮਾਂ ਵਿੱਚ ਸਿਖਾਇਆ ਗਿਆ ਹੈ। | इसे धीरे-धीरे, एक-एक शब्द करके पढ़ें। इसका हर अक्षर और चिह्न पिछले कदमों में सिखाया गया है। |
| src/learn/logic.ts, src/learn/coach.ts (lines put together in the games) (NEW DRAFT) | {letter} + {name} = {word}, "{roman}". | {letter} + {name} = {word}, "{roman}"। | {letter} + {name} = {word}, "{roman}"। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Back of the tongue touches the soft part of the roof of the mouth. | ਜੀਭ ਦਾ ਪਿਛਲਾ ਹਿੱਸਾ ਤਾਲੂ ਦੇ ਨਰਮ ਹਿੱਸੇ ਨੂੰ ਛੂੰਹਦਾ ਹੈ। | जीभ का पिछला हिस्सा तालू के नरम हिस्से को छूता है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The middle of the tongue touches the hard roof of the mouth. | ਜੀਭ ਦਾ ਵਿਚਕਾਰਲਾ ਹਿੱਸਾ ਸਖ਼ਤ ਤਾਲੂ ਨੂੰ ਛੂੰਹਦਾ ਹੈ। | जीभ का बीच का हिस्सा सख़्त तालू को छूता है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The tongue tip curls back and touches the roof of the mouth. | ਜੀਭ ਦੀ ਨੋਕ ਪਿੱਛੇ ਮੁੜ ਕੇ ਤਾਲੂ ਨੂੰ ਛੂੰਹਦੀ ਹੈ। | जीभ की नोक पीछे मुड़कर तालू को छूती है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The tongue tip touches the back of the upper teeth. | ਜੀਭ ਦੀ ਨੋਕ ਉੱਪਰਲੇ ਦੰਦਾਂ ਦੇ ਪਿਛਲੇ ਪਾਸੇ ਲੱਗਦੀ ਹੈ। | जीभ की नोक ऊपर के दाँतों के पिछले हिस्से को छूती है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The lips close and then open. | ਬੁੱਲ੍ਹ ਬੰਦ ਹੋ ਕੇ ਖੁੱਲ੍ਹਦੇ ਹਨ। | होंठ बंद होकर खुलते हैं। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Let out a small puff of air as you say it. | ਬੋਲਦਿਆਂ ਹਵਾ ਦਾ ਇੱਕ ਛੋਟਾ ਬੁੱਲਾ ਬਾਹਰ ਛੱਡੋ। | बोलते समय हवा का एक छोटा झोंका बाहर छोड़ें। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Say it with a low, falling tone on the vowel after it. | ਇਸ ਤੋਂ ਬਾਅਦ ਆਉਣ ਵਾਲੇ ਸਵਰ ਨੂੰ ਨੀਵੀਂ, ਡਿੱਗਦੀ ਸੁਰ ਵਿੱਚ ਬੋਲੋ। | इसके बाद आने वाले स्वर को नीचे, गिरते सुर में बोलें। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Let the sound come out through the nose. | ਆਵਾਜ਼ ਨੱਕ ਰਾਹੀਂ ਨਿਕਲਣ ਦਿਓ। | आवाज़ नाक से निकलने दें। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Mouth relaxed. This letter only carries a vowel. | ਮੂੰਹ ਢਿੱਲਾ ਰੱਖੋ। ਇਹ ਅੱਖਰ ਸਿਰਫ਼ ਸਵਰ ਲਈ ਹੈ। | मुँह ढीला रखें। यह अक्षर सिर्फ़ स्वर के लिए है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Mouth relaxed and open. This letter only carries a vowel. | ਮੂੰਹ ਢਿੱਲਾ ਅਤੇ ਖੁੱਲ੍ਹਾ ਰੱਖੋ। ਇਹ ਅੱਖਰ ਸਿਰਫ਼ ਸਵਰ ਲਈ ਹੈ। | मुँह ढीला और खुला रखें। यह अक्षर सिर्फ़ स्वर के लिए है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Tongue tip near the upper teeth. Push air through the gap. | ਜੀਭ ਦੀ ਨੋਕ ਉੱਪਰਲੇ ਦੰਦਾਂ ਦੇ ਨੇੜੇ ਰੱਖੋ। ਵਿਚਕਾਰਲੀ ਵਿੱਥ ਵਿੱਚੋਂ ਹਵਾ ਕੱਢੋ। | जीभ की नोक ऊपर के दाँतों के पास रखें। बीच की जगह से हवा निकालें। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | Open the mouth a little and breathe out from the throat. | ਮੂੰਹ ਥੋੜ੍ਹਾ ਖੋਲ੍ਹੋ ਅਤੇ ਗਲੇ ਵਿੱਚੋਂ ਸਾਹ ਬਾਹਰ ਕੱਢੋ। | मुँह थोड़ा खोलें और गले से साँस बाहर छोड़ें। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The middle of the tongue lifts towards the roof of the mouth. | ਜੀਭ ਦਾ ਵਿਚਕਾਰਲਾ ਹਿੱਸਾ ਤਾਲੂ ਵੱਲ ਉੱਠਦਾ ਹੈ। | जीभ का बीच का हिस्सा तालू की ओर उठता है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The tongue tip taps the ridge just behind the upper teeth. | ਜੀਭ ਦੀ ਨੋਕ ਉੱਪਰਲੇ ਦੰਦਾਂ ਦੇ ਠੀਕ ਪਿੱਛੇ ਮਸੂੜੇ ਨੂੰ ਹਲਕੀ ਜਿਹੀ ਛੋਹ ਕੇ ਹਟ ਜਾਂਦੀ ਹੈ। | जीभ की नोक ऊपर के दाँतों के ठीक पीछे मसूड़े को हल्का सा छूकर हट जाती है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The tongue tip touches the ridge behind the upper teeth. Air passes on both sides. | ਜੀਭ ਦੀ ਨੋਕ ਉੱਪਰਲੇ ਦੰਦਾਂ ਦੇ ਪਿੱਛੇ ਮਸੂੜੇ ਨੂੰ ਛੂੰਹਦੀ ਹੈ। ਹਵਾ ਦੋਵਾਂ ਪਾਸਿਆਂ ਤੋਂ ਲੰਘਦੀ ਹੈ। | जीभ की नोक ऊपर के दाँतों के पीछे मसूड़े को छूती है। हवा दोनों ओर से निकलती है। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The lips come close and almost touch the teeth. | ਬੁੱਲ੍ਹ ਨੇੜੇ ਆਉਂਦੇ ਹਨ ਅਤੇ ਦੰਦਾਂ ਨੂੰ ਲਗਭਗ ਛੂੰਹਦੇ ਹਨ। | होंठ पास आते हैं और दाँतों को लगभग छूते हैं। |
| src/gurmukhi/sound.ts (where the mouth goes for each letter, in the pronunciation tutor) (NEW DRAFT) | The tongue tip curls back and flicks forward quickly. | ਜੀਭ ਦੀ ਨੋਕ ਪਿੱਛੇ ਮੁੜਦੀ ਹੈ ਅਤੇ ਝੱਟ ਅੱਗੇ ਨੂੰ ਆਉਂਦੀ ਹੈ। | जीभ की नोक पीछे मुड़ती है और झट से आगे आती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਕ is a plain k. ਖ has a puff of air after it. Hold your hand in front of your mouth: for ਖ you feel the air. | ਕ ਸਾਦਾ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। ਖ ਨਾਲ ਹਵਾ ਦਾ ਬੁੱਲਾ ਨਿਕਲਦਾ ਹੈ। ਮੂੰਹ ਅੱਗੇ ਹੱਥ ਰੱਖੋ: ਖ ਬੋਲਣ ਤੇ ਹਵਾ ਮਹਿਸੂਸ ਹੁੰਦੀ ਹੈ। | ਕ सादा क है। ਖ के साथ हवा का झोंका निकलता है, जैसे ख में। मुँह के आगे हाथ रखें: ਖ बोलने पर हवा महसूस होती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਚ is a plain ch. ਛ has a puff of air after it, like a little breath out. | ਚ ਸਾਦਾ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। ਛ ਨਾਲ ਹਵਾ ਦਾ ਬੁੱਲਾ ਨਿਕਲਦਾ ਹੈ, ਜਿਵੇਂ ਥੋੜ੍ਹਾ ਜਿਹਾ ਸਾਹ ਛੱਡਿਆ ਹੋਵੇ। | ਚ सादा च है। ਛ के साथ हवा का झोंका निकलता है, जैसे छ में, मानो थोड़ी सी साँस छोड़ी हो। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both have the tongue on the teeth. ਤ is plain. ਥ has a puff of air after it. | ਦੋਵਾਂ ਵਿੱਚ ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲੱਗਦੀ ਹੈ। ਤ ਸਾਦਾ ਹੈ। ਥ ਨਾਲ ਹਵਾ ਦਾ ਬੁੱਲਾ ਨਿਕਲਦਾ ਹੈ। | दोनों में जीभ दाँतों से लगती है। ਤ सादा त है। ਥ के साथ हवा का झोंका निकलता है, जैसे थ में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both have the tongue curled back. ਟ is plain. ਠ has a puff of air after it. | ਦੋਵਾਂ ਵਿੱਚ ਜੀਭ ਪਿੱਛੇ ਮੁੜਦੀ ਹੈ। ਟ ਸਾਦਾ ਹੈ। ਠ ਨਾਲ ਹਵਾ ਦਾ ਬੁੱਲਾ ਨਿਕਲਦਾ ਹੈ। | दोनों में जीभ पीछे मुड़ती है। ਟ सादा ट है। ਠ के साथ हवा का झोंका निकलता है, जैसे ठ में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਪ is a plain p. ਫ has a puff of air after it, so the lips pop open with a breath. | ਪ ਸਾਦਾ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। ਫ ਨਾਲ ਹਵਾ ਦਾ ਬੁੱਲਾ ਨਿਕਲਦਾ ਹੈ, ਇਸ ਲਈ ਬੁੱਲ੍ਹ ਸਾਹ ਨਾਲ ਝੱਟ ਖੁੱਲ੍ਹਦੇ ਹਨ। | ਪ सादा प है। ਫ के साथ हवा का झोंका निकलता है, जैसे फ में, इसलिए होंठ साँस के साथ झट से खुलते हैं। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਗ is a plain g. ਘ is said with a falling tone: your voice steps down, as if you were sighing. | ਗ ਸਾਦਾ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। ਘ ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ: ਆਵਾਜ਼ ਹੇਠਾਂ ਉਤਰਦੀ ਹੈ, ਜਿਵੇਂ ਹਉਕਾ ਲੈ ਰਹੇ ਹੋਵੋ। | ਗ सादा ग है। ਘ गिरते सुर के साथ बोला जाता है: आवाज़ नीचे उतरती है, मानो आप आह भर रहे हों। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਜ is a plain j. ਝ is said with a falling tone: your voice steps down. | ਜ ਸਾਦਾ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। ਝ ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ: ਆਵਾਜ਼ ਹੇਠਾਂ ਉਤਰਦੀ ਹੈ। | ਜ सादा ज है। ਝ गिरते सुर के साथ बोला जाता है: आवाज़ नीचे उतरती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both have the tongue on the teeth. ਦ is plain. ਧ is said with a falling tone. | ਦੋਵਾਂ ਵਿੱਚ ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲੱਗਦੀ ਹੈ। ਦ ਸਾਦਾ ਹੈ। ਧ ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। | दोनों में जीभ दाँतों से लगती है। ਦ सादा द है। ਧ गिरते सुर के साथ बोला जाता है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both have the tongue curled back. ਡ is plain. ਢ is said with a falling tone. | ਦੋਵਾਂ ਵਿੱਚ ਜੀਭ ਪਿੱਛੇ ਮੁੜਦੀ ਹੈ। ਡ ਸਾਦਾ ਹੈ। ਢ ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। | दोनों में जीभ पीछे मुड़ती है। ਡ सादा ड है। ਢ गिरते सुर के साथ बोला जाता है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਬ is a plain b. ਭ is said with a falling tone: your voice steps down. | ਬ ਸਾਦਾ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। ਭ ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ: ਆਵਾਜ਼ ਹੇਠਾਂ ਉਤਰਦੀ ਹੈ। | ਬ सादा ब है। ਭ गिरते सुर के साथ बोला जाता है: आवाज़ नीचे उतरती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both are a kind of t. For ਟ curl your tongue back to the roof of your mouth. For ਤ put your tongue on the back of your top teeth. | ਫ਼ਰਕ ਜੀਭ ਦਾ ਹੈ। ਟ ਲਈ ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ ਤਾਲੂ ਨਾਲ ਲਾਓ। ਤ ਲਈ ਜੀਭ ਉੱਪਰਲੇ ਦੰਦਾਂ ਦੇ ਪਿੱਛੇ ਲਾਓ। | फ़र्क जीभ का है, जैसे हिंदी के ट और त में। ਟ के लिए जीभ पीछे मोड़कर तालू से लगाएँ। ਤ के लिए जीभ ऊपर के दाँतों के पीछे लगाएँ। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both are a t with a puff of air. For ਠ curl your tongue back. For ਥ put your tongue on your teeth. | ਦੋਵਾਂ ਵਿੱਚ ਹਵਾ ਦਾ ਬੁੱਲਾ ਨਿਕਲਦਾ ਹੈ। ਠ ਲਈ ਜੀਭ ਪਿੱਛੇ ਮੋੜੋ। ਥ ਲਈ ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾਓ। | दोनों में हवा का झोंका निकलता है। ਠ के लिए जीभ पीछे मोड़ें, जैसे ठ में। ਥ के लिए जीभ दाँतों से लगाएँ, जैसे थ में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | The names are close: ḍaḍḍa and dadda, so listen to the tongue. For ਡ curl your tongue back. For ਦ put your tongue on your teeth. | ਨਾਮ ਮਿਲਦੇ-ਜੁਲਦੇ ਹਨ: ਡੱਡਾ ਅਤੇ ਦੱਦਾ, ਇਸ ਲਈ ਜੀਭ ਵੱਲ ਧਿਆਨ ਦਿਓ। ਡ ਲਈ ਜੀਭ ਪਿੱਛੇ ਮੋੜੋ। ਦ ਲਈ ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾਓ। | नाम मिलते-जुलते हैं: डड्डा और दद्दा, इसलिए जीभ पर ध्यान दें। ਡ के लिए जीभ पीछे मोड़ें। ਦ के लिए जीभ दाँतों से लगाएँ। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | The names are close: ḍhaḍḍa and dhadda, and both have a falling tone. For ਢ curl your tongue back. For ਧ put your tongue on your teeth. | ਨਾਮ ਮਿਲਦੇ-ਜੁਲਦੇ ਹਨ: ਢੱਡਾ ਅਤੇ ਧੱਦਾ, ਅਤੇ ਦੋਵਾਂ ਵਿੱਚ ਡਿੱਗਦੀ ਸੁਰ ਹੈ। ਢ ਲਈ ਜੀਭ ਪਿੱਛੇ ਮੋੜੋ। ਧ ਲਈ ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾਓ। | नाम मिलते-जुलते हैं: ढड्डा और धद्दा, और दोनों में गिरता सुर है। ਢ के लिए जीभ पीछे मोड़ें। ਧ के लिए जीभ दाँतों से लगाएँ। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਨ is the n in "net". For ਣ curl your tongue back. ਣ never starts a word, so a word that starts with n uses ਨ. | ਨ ਉਹ ਹੈ ਜੋ "ਨੱਕ" ਵਿੱਚ ਹੈ। ਣ ਲਈ ਜੀਭ ਪਿੱਛੇ ਮੋੜੋ। ਣ ਨਾਲ ਕੋਈ ਸ਼ਬਦ ਸ਼ੁਰੂ ਨਹੀਂ ਹੁੰਦਾ, ਇਸ ਲਈ ਸ਼ਬਦ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਹਮੇਸ਼ਾ ਨ ਆਉਂਦਾ ਹੈ। | ਨ वह न है जो "नाक" में है। ਣ के लिए जीभ पीछे मोड़ें, जैसे ण में। ਣ से कोई शब्द शुरू नहीं होता, इसलिए शब्द के शुरू में हमेशा ਨ आता है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਰ is a light tap of the tongue. For ੜ curl your tongue back and flick it forward. ੜ never starts a word. | ਰ ਵਿੱਚ ਜੀਭ ਹਲਕੀ ਜਿਹੀ ਛੋਹ ਦਿੰਦੀ ਹੈ। ੜ ਲਈ ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ ਝਟਕੇ ਨਾਲ ਅੱਗੇ ਲਿਆਓ। ੜ ਨਾਲ ਕੋਈ ਸ਼ਬਦ ਸ਼ੁਰੂ ਨਹੀਂ ਹੁੰਦਾ। | ਰ में जीभ हल्का सा छूती है, जैसे र में। ੜ के लिए जीभ पीछे मोड़कर झटके से आगे लाएँ, जैसे ड़ में। ੜ से कोई शब्द शुरू नहीं होता। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | For ਬ your lips close and open. For ਵ your lips stay apart: it is soft, between a v and a w. | ਬ ਲਈ ਬੁੱਲ੍ਹ ਬੰਦ ਹੋ ਕੇ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਵ ਲਈ ਬੁੱਲ੍ਹ ਵੱਖਰੇ ਹੀ ਰਹਿੰਦੇ ਹਨ: ਇਹ ਨਰਮੀ ਨਾਲ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। | ਬ के लिए होंठ बंद होकर खुलते हैं, जैसे ब में। ਵ के लिए होंठ अलग ही रहते हैं: यह नरमी से बोला जाता है, जैसे व। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Look at the top left. ਮ has a small closed loop there. ਸ has an open curl. | ਉੱਪਰ ਖੱਬੇ ਪਾਸੇ ਵੇਖੋ। ਮ ਵਿੱਚ ਉੱਥੇ ਇੱਕ ਛੋਟੀ ਬੰਦ ਘੁੰਡੀ ਹੈ। ਸ ਵਿੱਚ ਘੁੰਡੀ ਖੁੱਲ੍ਹੀ ਹੈ। | ऊपर बाईं ओर देखें। ਮ में वहाँ एक छोटी बंद घुंडी है। ਸ में घुंडी खुली है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ਠ is round, like a ball hanging from the line. ਟ is open, with a tail. | ਠ ਗੋਲ ਹੈ, ਜਿਵੇਂ ਲਕੀਰ ਨਾਲ ਲਟਕਦੀ ਗੇਂਦ। ਟ ਖੁੱਲ੍ਹਾ ਹੈ ਅਤੇ ਉਸ ਦੀ ਪੂਛ ਹੈ। | ਠ गोल है, जैसे रेखा से लटकती गेंद। ਟ खुला है और उसकी पूँछ है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ੳ carries the u, oo and o sounds. ੲ carries the i, ee and e sounds. Look at the vowel sign to know which one it needs. | ੳ ਨਾਲ ਉ, ਊ ਅਤੇ ਓ ਬਣਦੇ ਹਨ। ੲ ਨਾਲ ਇ, ਈ ਅਤੇ ਏ ਬਣਦੇ ਹਨ। ਕਿਹੜਾ ਅੱਖਰ ਚਾਹੀਦਾ ਹੈ, ਇਹ ਲਗ ਵੇਖ ਕੇ ਪਤਾ ਲੱਗਦਾ ਹੈ। | ੳ से उ, ऊ और ओ बनते हैं। ੲ से इ, ई और ए बनते हैं। कौन-सा अक्षर चाहिए, यह मात्रा देखकर पता चलता है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ੳ carries only u, oo and o. ਅ carries a, aa, ai and au. | ੳ ਨਾਲ ਸਿਰਫ਼ ਉ, ਊ ਅਤੇ ਓ ਬਣਦੇ ਹਨ। ਅ ਨਾਲ ਅ, ਆ, ਐ ਅਤੇ ਔ ਬਣਦੇ ਹਨ। | ੳ से सिर्फ़ उ, ऊ और ओ बनते हैं। ਅ से अ, आ, ऐ और औ बनते हैं। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | ੲ carries only i, ee and e. ਅ carries a, aa, ai and au. | ੲ ਨਾਲ ਸਿਰਫ਼ ਇ, ਈ ਅਤੇ ਏ ਬਣਦੇ ਹਨ। ਅ ਨਾਲ ਅ, ਆ, ਐ ਅਤੇ ਔ ਬਣਦੇ ਹਨ। | ੲ से सिर्फ़ इ, ई और ए बनते हैं। ਅ से अ, आ, ऐ और औ बनते हैं। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Sihari (ਿ) is a short i, as in "sit", and is written before the letter even though you say it after. Bihari (ੀ) is a long ee, as in "see", and comes after the letter. | ਸਿਹਾਰੀ (ਿ) ਛੋਟੀ ਇ ਹੈ, ਜਿਵੇਂ "ਦਿਲ" ਵਿੱਚ, ਅਤੇ ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ ਲਿਖੀ ਜਾਂਦੀ ਹੈ, ਭਾਵੇਂ ਬੋਲੀ ਬਾਅਦ ਵਿੱਚ ਜਾਂਦੀ ਹੈ। ਬਿਹਾਰੀ (ੀ) ਲੰਮੀ ਈ ਹੈ, ਜਿਵੇਂ "ਤੀਰ" ਵਿੱਚ, ਅਤੇ ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਆਉਂਦੀ ਹੈ। | सिहारी (ਿ) छोटी इ है, जैसे "दिल" में, और अक्षर से पहले लिखी जाती है, हालाँकि बोली बाद में जाती है। बिहारी (ੀ) लंबी ई है, जैसे "तीर" में, और अक्षर के बाद आती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both sit under the letter. Aunkar (ੁ) has one hook: a short u, as in "put". Dulainkar (ੂ) has two: a long oo, as in "moon". One hook short, two hooks long. | ਦੋਵੇਂ ਅੱਖਰ ਦੇ ਹੇਠਾਂ ਲੱਗਦੇ ਹਨ। ਔਂਕੜ (ੁ) ਦੀ ਇੱਕ ਕੁੰਡੀ ਹੈ: ਛੋਟਾ ਉ, ਜਿਵੇਂ "ਗੁੜ" ਵਿੱਚ। ਦੁਲੈਂਕੜ (ੂ) ਦੀਆਂ ਦੋ ਹਨ: ਲੰਮਾ ਊ, ਜਿਵੇਂ "ਸੂਈ" ਵਿੱਚ। ਇੱਕ ਕੁੰਡੀ ਛੋਟਾ, ਦੋ ਕੁੰਡੀਆਂ ਲੰਮਾ। | दोनों अक्षर के नीचे लगते हैं। औंकड़ (ੁ) की एक कुंडी है: छोटा उ, जैसे "गुड़" में। दुलैंकड़ (ੂ) की दो हैं: लंबा ऊ, जैसे "सूई" में। एक कुंडी छोटा, दो कुंडियाँ लंबा। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both sit on top. Lavan (ੇ) has one stroke: e, as in "they". Dulavan (ੈ) has two strokes: ai, as in "hair". | ਦੋਵੇਂ ਉੱਪਰ ਲੱਗਦੀਆਂ ਹਨ। ਲਾਂਵ (ੇ) ਦੀ ਇੱਕ ਲਕੀਰ ਹੈ: ਏ, ਜਿਵੇਂ "ਮੇਜ਼" ਵਿੱਚ। ਦੁਲਾਂਵ (ੈ) ਦੀਆਂ ਦੋ ਲਕੀਰਾਂ ਹਨ: ਐ, ਜਿਵੇਂ "ਪੈਰ" ਵਿੱਚ। | दोनों ऊपर लगती हैं। लांव (ੇ) की एक रेखा है: ए, जैसे "मेज़" में। दुलांव (ੈ) की दो रेखाएँ हैं: ऐ, जैसे "पैर" में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both sit on top. Hora (ੋ) says o, as in "go". Kanaura (ੌ) says au, as in "saw": your mouth opens wider. | ਦੋਵੇਂ ਉੱਪਰ ਲੱਗਦੇ ਹਨ। ਹੋੜਾ (ੋ) ਓ ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਮੋਰ" ਵਿੱਚ। ਕਨੌੜਾ (ੌ) ਔ ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਕੌਣ" ਵਿੱਚ: ਮੂੰਹ ਵੱਧ ਖੁੱਲ੍ਹਦਾ ਹੈ। | दोनों ऊपर लगते हैं। होड़ा (ੋ) ओ बोलता है, जैसे "मोर" में। कनौड़ा (ੌ) औ बोलता है, जैसे "कौन" में: मुँह ज़्यादा खुलता है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Kanna (ਾ) is a standing line after the letter and makes a long aa, as in "father". With no sign at all the letter has a short a, as in "about". | ਕੰਨਾ (ਾ) ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਖੜ੍ਹੀ ਲਕੀਰ ਹੈ ਅਤੇ ਲੰਮਾ ਆ ਬਣਾਉਂਦਾ ਹੈ, ਜਿਵੇਂ "ਕਾਰ" ਵਿੱਚ। ਕੋਈ ਲਗ ਨਾ ਹੋਵੇ ਤਾਂ ਅੱਖਰ ਵਿੱਚ ਛੋਟਾ ਅ ਹੁੰਦਾ ਹੈ, ਜਿਵੇਂ "ਘਰ" ਵਿੱਚ। | कन्ना (ਾ) अक्षर के बाद खड़ी रेखा है और लंबा आ बनाता है, जैसे "कार" में। कोई मात्रा न हो तो अक्षर में छोटा अ होता है, जैसे "घर" में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Kanna (ਾ) is a plain standing line. Bihari (ੀ) is the same line with a curl at the top. | ਕੰਨਾ (ਾ) ਸਾਦੀ ਖੜ੍ਹੀ ਲਕੀਰ ਹੈ। ਬਿਹਾਰੀ (ੀ) ਉਹੀ ਲਕੀਰ ਹੈ, ਪਰ ਉੱਪਰੋਂ ਮੁੜੀ ਹੋਈ। | कन्ना (ਾ) सादी खड़ी रेखा है। बिहारी (ੀ) वही रेखा है, पर ऊपर से मुड़ी हुई। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Kanna (ਾ) is a plain line after the letter. Sihari (ਿ) has a curl at the top and stands before the letter. | ਕੰਨਾ (ਾ) ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਸਾਦੀ ਲਕੀਰ ਹੈ। ਸਿਹਾਰੀ (ਿ) ਉੱਪਰੋਂ ਮੁੜੀ ਹੁੰਦੀ ਹੈ ਅਤੇ ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ ਲੱਗਦੀ ਹੈ। | कन्ना (ਾ) अक्षर के बाद सादी रेखा है। सिहारी (ਿ) ऊपर से मुड़ी होती है और अक्षर से पहले लगती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Bihari (ੀ) is a long ee, as in "see", on a line after the letter. Lavan (ੇ) is e, as in "they", and sits on top. | ਬਿਹਾਰੀ (ੀ) ਲੰਮੀ ਈ ਹੈ, ਜਿਵੇਂ "ਤੀਰ" ਵਿੱਚ, ਅਤੇ ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਲਕੀਰ ਵਜੋਂ ਲੱਗਦੀ ਹੈ। ਲਾਂਵ (ੇ) ਏ ਹੈ, ਜਿਵੇਂ "ਮੇਜ਼" ਵਿੱਚ, ਅਤੇ ਉੱਪਰ ਲੱਗਦੀ ਹੈ। | बिहारी (ੀ) लंबी ई है, जैसे "तीर" में, और अक्षर के बाद रेखा के रूप में लगती है। लांव (ੇ) ए है, जैसे "मेज़" में, और ऊपर लगती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Aunkar (ੁ) sits under the letter and says u, as in "put". Hora (ੋ) sits on top and says o, as in "go". | ਔਂਕੜ (ੁ) ਅੱਖਰ ਦੇ ਹੇਠਾਂ ਲੱਗਦਾ ਹੈ ਅਤੇ ਉ ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਗੁੜ" ਵਿੱਚ। ਹੋੜਾ (ੋ) ਉੱਪਰ ਲੱਗਦਾ ਹੈ ਅਤੇ ਓ ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਮੋਰ" ਵਿੱਚ। | औंकड़ (ੁ) अक्षर के नीचे लगता है और उ बोलता है, जैसे "गुड़" में। होड़ा (ੋ) ऊपर लगता है और ओ बोलता है, जैसे "मोर" में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both sit on top. Dulavan (ੈ) says ai, as in "hair". Kanaura (ੌ) says au, as in "saw". | ਦੋਵੇਂ ਉੱਪਰ ਲੱਗਦੇ ਹਨ। ਦੁਲਾਂਵ (ੈ) ਐ ਬੋਲਦੀ ਹੈ, ਜਿਵੇਂ "ਪੈਰ" ਵਿੱਚ। ਕਨੌੜਾ (ੌ) ਔ ਬੋਲਦਾ ਹੈ, ਜਿਵੇਂ "ਕੌਣ" ਵਿੱਚ। | दोनों ऊपर लगते हैं। दुलांव (ੈ) ऐ बोलती है, जैसे "पैर" में। कनौड़ा (ੌ) औ बोलता है, जैसे "कौन" में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both send some of the sound through your nose. Bindi is a dot at the top right. Tippi is a small curve on top and adds an n or m sound. | ਦੋਵਾਂ ਨਾਲ ਕੁਝ ਆਵਾਜ਼ ਨੱਕ ਵਿੱਚੋਂ ਨਿਕਲਦੀ ਹੈ। ਬਿੰਦੀ ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ ਇੱਕ ਬਿੰਦੂ ਹੈ। ਟਿੱਪੀ ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਘੇਰਾ ਹੈ ਅਤੇ ਨ ਜਾਂ ਮ ਦੀ ਧੁਨੀ ਜੋੜਦੀ ਹੈ। | दोनों से कुछ आवाज़ नाक से निकलती है। बिंदी ऊपर दाईं ओर एक बिंदु है। टिप्पी ऊपर एक छोटा घेरा है और न या म की ध्वनि जोड़ती है। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Both are small marks on top. Tippi adds an n or m sound. Addak makes you hold the next letter twice as long, as in ਬਿੱਲੀ (bil-li). | ਦੋਵੇਂ ਉੱਪਰ ਲੱਗਣ ਵਾਲੇ ਛੋਟੇ ਨਿਸ਼ਾਨ ਹਨ। ਟਿੱਪੀ ਨ ਜਾਂ ਮ ਦੀ ਧੁਨੀ ਜੋੜਦੀ ਹੈ। ਅੱਧਕ ਨਾਲ ਅਗਲਾ ਅੱਖਰ ਦੁੱਗਣਾ ਰੋਕ ਕੇ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ, ਜਿਵੇਂ ਬਿੱਲੀ (bil-li) ਵਿੱਚ। | दोनों ऊपर लगने वाले छोटे निशान हैं। टिप्पी न या म की ध्वनि जोड़ती है। अद्धक से अगला अक्षर दुगुना रोककर बोला जाता है, जैसे ਬਿੱਲੀ (bil-li) में। |
| src/data/confusions.ts (the coach: how to tell apart two letters or signs that are easy to mix up) (NEW DRAFT) | Bindi is a round dot and makes the sound go through your nose. Addak is a small curve and doubles the next letter. | ਬਿੰਦੀ ਗੋਲ ਬਿੰਦੂ ਹੈ ਅਤੇ ਆਵਾਜ਼ ਨੂੰ ਨੱਕ ਵਿੱਚੋਂ ਕੱਢਦੀ ਹੈ। ਅੱਧਕ ਛੋਟਾ ਘੇਰਾ ਹੈ ਅਤੇ ਅਗਲੇ ਅੱਖਰ ਨੂੰ ਦੂਹਰਾ ਕਰਦਾ ਹੈ। | बिंदी गोल बिंदु है और आवाज़ को नाक से निकालती है। अद्धक छोटा घेरा है और अगले अक्षर को दोहरा करता है। |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | oorha | ਊੜਾ | ऊड़ा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | airha | ਐੜਾ | ऐड़ा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | eerhi | ਈੜੀ | ईड़ी |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | sassa | ਸੱਸਾ | ससा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | haha | ਹਾਹਾ | हाहा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | kakka | ਕੱਕਾ | कक्का |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | khakha | ਖੱਖਾ | खख्खा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | gagga | ਗੱਗਾ | गग्गा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | ghagga | ਘੱਗਾ | घग्गा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | nganga | ਙੰਙਾ | ङङ्ङा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | chachcha | ਚੱਚਾ | चच्चा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | chhachha | ਛੱਛਾ | छछ्छा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | jajja | ਜੱਜਾ | जज्जा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | jhajja | ਝੱਜਾ | झज्जा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | njanja | ਞੰਞਾ | ञञ्ञा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | tainka | ਟੈਂਕਾ | टैंका |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | ṭhaṭṭha | ਠੱਠਾ | ठठ्ठा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | ḍaḍḍa | ਡੱਡਾ | डड्डा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | ḍhaḍḍa | ਢੱਡਾ | ढड्डा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | naana | ਣਾਣਾ | णाणा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | tatta | ਤੱਤਾ | तत्ता |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | thattha | ਥੱਥਾ | थथ्था |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | dadda | ਦੱਦਾ | दद्दा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | dhadda | ਧੱਦਾ | धद्दा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | nanna | ਨੱਨਾ | नन्ना |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | pappa | ਪੱਪਾ | पप्पा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | phappha | ਫੱਫਾ | फफ्फा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | babba | ਬੱਬਾ | बब्बा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | bhabba | ਭੱਬਾ | भब्बा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | mamma | ਮੱਮਾ | मम्मा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | yayya | ਯੱਯਾ | यय्या |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | rara | ਰਾਰਾ | रारा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | lalla | ਲੱਲਾ | लल्ला |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | vava | ਵਾਵਾ | वावा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | rarha | ੜਾੜਾ | ड़ाड़ा |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | sassa pair bindi | ਸੱਸਾ ਪੈਰ ਬਿੰਦੀ | ससा पैर बिंदी |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | khakha pair bindi | ਖੱਖਾ ਪੈਰ ਬਿੰਦੀ | खख्खा पैर बिंदी |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | gagga pair bindi | ਗੱਗਾ ਪੈਰ ਬਿੰਦੀ | गग्गा पैर बिंदी |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | jajja pair bindi | ਜੱਜਾ ਪੈਰ ਬਿੰਦੀ | जज्जा पैर बिंदी |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | phappha pair bindi | ਫੱਫਾ ਪੈਰ ਬਿੰਦੀ | फफ्फा पैर बिंदी |
| src/learn/lessonText.ts: the names of the letters (NEW DRAFT) | lalla pair bindi | ਲੱਲਾ ਪੈਰ ਬਿੰਦੀ | लल्ला पैर बिंदी |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | a pairin letter | ਪੈਰੀਂ ਅੱਖਰ | पैरीं अक्षर |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | mukta | ਮੁਕਤਾ | मुक्ता |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | kanna | ਕੰਨਾ | कन्ना |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | sihari | ਸਿਹਾਰੀ | सिहारी |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | bihari | ਬਿਹਾਰੀ | बिहारी |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | aunkar | ਔਂਕੜ | औंकड़ |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | dulainkar | ਦੁਲੈਂਕੜ | दुलैंकड़ |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | lavan | ਲਾਂਵ | लांव |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | dulavan | ਦੁਲਾਂਵ | दुलांव |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | hora | ਹੋੜਾ | होड़ा |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | kanaura | ਕਨੌੜਾ | कनौड़ा |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | bindi | ਬਿੰਦੀ | बिंदी |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | tippi | ਟਿੱਪੀ | टिप्पी |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | adhak | ਅੱਧਕ | अद्धक |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | addak | ਅੱਧਕ | अद्धक |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | pairin rara | ਪੈਰੀਂ ਰਾਰਾ | पैरीं रारा |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | pairin haha | ਪੈਰੀਂ ਹਾਹਾ | पैरीं हाहा |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | pairin vava | ਪੈਰੀਂ ਵਾਵਾ | पैरीं वावा |
| src/learn/lessonText.ts: the names of the vowel signs and signs (NEW DRAFT) | pair bindi | ਪੈਰ ਬਿੰਦੀ | पैर बिंदी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | mother | ਜਿਸ ਨੇ ਸਾਨੂੰ ਜਨਮ ਦਿੱਤਾ | माँ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | father | ਸਾਡੇ ਬਾਪੂ ਜੀ | पिता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | grandmother (father's mother) | ਪਿਤਾ ਦੀ ਮਾਤਾ | दादी (पिता की माँ) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | grandfather (father's father) | ਪਿਤਾ ਦੇ ਪਿਤਾ | दादा (पिता के पिता) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | grandmother (mother's mother) | ਮਾਤਾ ਦੀ ਮਾਤਾ | नानी (माँ की माँ) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | grandfather (mother's father) | ਮਾਤਾ ਦੇ ਪਿਤਾ | नाना (माँ के पिता) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | brother | ਇੱਕੋ ਮਾਪਿਆਂ ਦਾ ਦੂਜਾ ਪੁੱਤਰ, ਵੀਰ | भाई |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sister | ਇੱਕੋ ਮਾਪਿਆਂ ਦੀ ਦੂਜੀ ਧੀ | बहन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | son | ਮਾਪਿਆਂ ਦਾ ਮੁੰਡਾ | बेटा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | daughter | ਮਾਪਿਆਂ ਦੀ ਕੁੜੀ | बेटी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | child | ਛੋਟੀ ਉਮਰ ਦਾ ਮੁੰਡਾ ਜਾਂ ਕੁੜੀ | बच्चा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | uncle (father's younger brother) | ਪਿਤਾ ਦਾ ਛੋਟਾ ਭਰਾ | चाचा (पिता के छोटे भाई) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | aunt (mother's sister) | ਮਾਤਾ ਦੀ ਭੈਣ | मौसी (माँ की बहन) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | uncle (mother's brother) | ਮਾਤਾ ਦਾ ਭਰਾ | मामा (माँ के भाई) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | family | ਇੱਕ ਘਰ ਦੇ ਸਾਰੇ ਜੀਅ | परिवार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | friend | ਸਾਥੀ, ਬੇਲੀ | दोस्त |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | head | ਸਰੀਰ ਦਾ ਸਭ ਤੋਂ ਉੱਪਰਲਾ ਹਿੱਸਾ | सिर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | eye | ਜਿਸ ਨਾਲ ਅਸੀਂ ਵੇਖਦੇ ਹਾਂ | आँख |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | ear | ਜਿਸ ਨਾਲ ਅਸੀਂ ਸੁਣਦੇ ਹਾਂ | कान |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | nose | ਜਿਸ ਨਾਲ ਅਸੀਂ ਸੁੰਘਦੇ ਹਾਂ | नाक |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | mouth, face | ਜਿਸ ਨਾਲ ਅਸੀਂ ਖਾਂਦੇ ਅਤੇ ਬੋਲਦੇ ਹਾਂ; ਚਿਹਰਾ | मुँह, चेहरा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | tooth | ਜਿਸ ਨਾਲ ਅਸੀਂ ਭੋਜਨ ਚਬਾਉਂਦੇ ਹਾਂ | दाँत |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | hand | ਜਿਸ ਨਾਲ ਅਸੀਂ ਚੀਜ਼ਾਂ ਫੜਦੇ ਹਾਂ | हाथ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | foot | ਜਿਸ ਉੱਤੇ ਅਸੀਂ ਖੜ੍ਹੇ ਹੁੰਦੇ ਹਾਂ | पैर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | hair | ਸਿਰ ਦੇ ਕੇਸ | बाल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | leg | ਪੱਟ ਤੋਂ ਗਿੱਟੇ ਤੱਕ ਸਰੀਰ ਦਾ ਹਿੱਸਾ | टाँग |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | finger | ਹੱਥ ਦੇ ਪੰਜ ਹਿੱਸਿਆਂ ਵਿੱਚੋਂ ਇੱਕ | उँगली |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | heart | ਜੋ ਛਾਤੀ ਵਿੱਚ ਧੜਕਦਾ ਹੈ | दिल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | flatbread | ਤਵੇ ਉੱਤੇ ਪੱਕਿਆ ਫੁਲਕਾ | रोटी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | lentils | ਮੂੰਗ, ਮਸਰ ਜਾਂ ਮਾਂਹ, ਜੋ ਰਿੰਨ੍ਹ ਕੇ ਖਾਂਦੇ ਹਾਂ | दाल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | rice | ਝੋਨੇ ਵਿੱਚੋਂ ਨਿਕਲੇ ਚਿੱਟੇ ਦਾਣੇ | चावल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | milk | ਗਾਂ ਜਾਂ ਮੱਝ ਤੋਂ ਮਿਲਦੀ ਚਿੱਟੀ ਪੀਣ ਵਾਲੀ ਚੀਜ਼ | दूध |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | water | ਜੋ ਅਸੀਂ ਪਿਆਸ ਲੱਗਣ ਤੇ ਪੀਂਦੇ ਹਾਂ | पानी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | tea | ਪੱਤੀ ਉਬਾਲ ਕੇ ਬਣਾਈ ਗਰਮ ਪੀਣ ਵਾਲੀ ਚੀਜ਼ | चाय |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | mango | ਗਰਮੀਆਂ ਦਾ ਮਿੱਠਾ ਪੀਲਾ ਫਲ | आम |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | apple | ਲਾਲ ਜਾਂ ਹਰਾ ਗੋਲ ਫਲ, ਜੋ ਪਹਾੜਾਂ ਵਿੱਚ ਹੁੰਦਾ ਹੈ | सेब |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | banana | ਲੰਮਾ ਪੀਲਾ ਫਲ, ਜਿਸ ਦੀ ਛਿੱਲ ਲਾਹ ਕੇ ਖਾਂਦੇ ਹਾਂ | केला |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | potato | ਜ਼ਮੀਨ ਹੇਠਾਂ ਉੱਗਦੀ ਸਬਜ਼ੀ, ਜੋ ਸਮੋਸੇ ਵਿੱਚ ਪੈਂਦੀ ਹੈ | आलू |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | carrot | ਲੰਮੀ ਸੰਤਰੀ ਜਾਂ ਲਾਲ ਜੜ੍ਹ, ਜਿਸ ਦਾ ਹਲਵਾ ਬਣਦਾ ਹੈ | गाजर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | salt | ਜਿਸ ਨਾਲ ਖਾਣਾ ਸਲੂਣਾ ਹੁੰਦਾ ਹੈ | नमक |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sugar | ਚੀਨੀ, ਜਿਸ ਨਾਲ ਚਾਹ ਮਿੱਠੀ ਕਰਦੇ ਹਾਂ | चीनी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | yoghurt | ਜਾਗ ਲਾ ਕੇ ਜਮਾਇਆ ਦੁੱਧ | दही |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | butter | ਰਿੜਕ ਕੇ ਕੱਢੀ ਚਿਕਨਾਈ, ਜਿਸ ਤੋਂ ਘਿਓ ਬਣਦਾ ਹੈ | मक्खन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | vegetables, curry | ਰੋਟੀ ਨਾਲ ਖਾਧੀ ਜਾਂਦੀ ਭਾਜੀ, ਤਰਕਾਰੀ | सब्ज़ी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | yoghurt drink | ਦਹੀਂ ਰਿੜਕ ਕੇ ਬਣਾਈ ਪੀਣ ਵਾਲੀ ਚੀਜ਼ | लस्सी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cow | ਵੱਛੇ ਦੀ ਮਾਂ, ਦੁੱਧ ਦੇਣ ਵਾਲਾ ਪਸ਼ੂ | गाय |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | buffalo | ਕਾਲੇ ਰੰਗ ਦਾ ਦੁੱਧ ਦੇਣ ਵਾਲਾ ਪਸ਼ੂ | भैंस |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | dog | ਭੌਂਕਣ ਵਾਲਾ ਜਾਨਵਰ, ਜੋ ਘਰ ਦੀ ਰਾਖੀ ਕਰਦਾ ਹੈ | कुत्ता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cat | ਮਿਆਊਂ ਕਰਨ ਵਾਲਾ ਜਾਨਵਰ | बिल्ली |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | horse | ਜਾਨਵਰ ਜਿਸ ਉੱਤੇ ਕਾਠੀ ਪਾ ਕੇ ਸਵਾਰੀ ਕਰਦੇ ਹਾਂ | घोड़ा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | elephant | ਸੁੰਡ ਵਾਲਾ ਸਭ ਤੋਂ ਵੱਡਾ ਜਾਨਵਰ | हाथी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | lion | ਜੰਗਲ ਦਾ ਰਾਜਾ | शेर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | goat | ਮੈਂ-ਮੈਂ ਕਰਨ ਵਾਲਾ ਪਸ਼ੂ | बकरी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | parrot | ਹਰਾ ਪੰਛੀ, ਜਿਸ ਦੀ ਚੁੰਝ ਲਾਲ ਹੁੰਦੀ ਹੈ | तोता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | peacock | ਖੰਭ ਖਿਲਾਰ ਕੇ ਨੱਚਣ ਵਾਲਾ ਪੰਛੀ | मोर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sparrow | ਚੀਂ-ਚੀਂ ਕਰਨ ਵਾਲਾ ਛੋਟਾ ਭੂਰਾ ਪੰਛੀ | गौरैया, चिड़िया |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | fish | ਪਾਣੀ ਵਿੱਚ ਤਰਨ ਵਾਲਾ ਜੀਵ | मछली |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | monkey | ਰੁੱਖਾਂ ਉੱਤੇ ਛਾਲਾਂ ਮਾਰਨ ਵਾਲਾ ਜਾਨਵਰ | बंदर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | butterfly | ਫੁੱਲਾਂ ਉੱਤੇ ਉੱਡਦਾ ਰੰਗ-ਬਰੰਗੇ ਖੰਭਾਂ ਵਾਲਾ ਜੀਵ | तितली |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | rooster | ਸਵੇਰੇ ਬਾਂਗ ਦੇਣ ਵਾਲਾ ਪੰਛੀ | मुर्गा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sun | ਜੋ ਦਿਨ ਵੇਲੇ ਅਸਮਾਨ ਵਿੱਚ ਚਮਕਦਾ ਹੈ | सूरज |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | moon | ਜੋ ਰਾਤ ਨੂੰ ਅਸਮਾਨ ਵਿੱਚ ਘਟਦਾ-ਵਧਦਾ ਦਿਸਦਾ ਹੈ | चाँद |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | star | ਰਾਤ ਨੂੰ ਟਿਮਟਿਮਾਉਂਦੀ ਛੋਟੀ ਰੌਸ਼ਨੀ | तारा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sky | ਧਰਤੀ ਦੇ ਉੱਪਰ ਦਿਸਦਾ ਨੀਲਾ ਅੰਬਰ | आसमान |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cloud | ਜਿਸ ਵਿੱਚੋਂ ਮੀਂਹ ਵਰ੍ਹਦਾ ਹੈ | बादल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | rain | ਬੱਦਲਾਂ ਵਿੱਚੋਂ ਡਿੱਗਦਾ ਪਾਣੀ | बारिश |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | tree | ਦਰਖ਼ਤ | पेड़ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | flower | ਬੂਟੇ ਉੱਤੇ ਖਿੜਦੀ ਖ਼ੁਸ਼ਬੂਦਾਰ ਚੀਜ਼, ਜਿਵੇਂ ਗੁਲਾਬ | फूल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | leaf | ਟਾਹਣੀ ਨਾਲ ਲੱਗਾ ਹਰਾ ਹਿੱਸਾ | पत्ता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | river | ਪਹਾੜਾਂ ਤੋਂ ਸਮੁੰਦਰ ਤੱਕ ਵਗਦਾ ਪਾਣੀ, ਦਰਿਆ | नदी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | mountain | ਧਰਤੀ ਦਾ ਬਹੁਤ ਉੱਚਾ ਹਿੱਸਾ, ਪਰਬਤ | पहाड़ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | wind, air | ਜਿਸ ਵਿੱਚ ਅਸੀਂ ਸਾਹ ਲੈਂਦੇ ਹਾਂ | हवा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | wind | ਪੱਤਿਆਂ ਨੂੰ ਹਿਲਾਉਣ ਵਾਲੀ ਪੌਣ | हवा, पवन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | fire | ਜੋ ਬਲਦੀ ਹੈ ਅਤੇ ਸਾੜਦੀ ਹੈ | आग |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | earth | ਜਿਸ ਉੱਤੇ ਅਸੀਂ ਸਾਰੇ ਰਹਿੰਦੇ ਹਾਂ, ਜ਼ਮੀਨ | धरती |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cold weather | ਸਿਆਲ ਦਾ ਮੌਸਮ, ਜਦੋਂ ਸਵੈਟਰ ਪਾਉਂਦੇ ਹਾਂ | ठंड |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | heat, summer | ਜੇਠ-ਹਾੜ੍ਹ ਦਾ ਮੌਸਮ, ਜਦੋਂ ਪਸੀਨਾ ਆਉਂਦਾ ਹੈ | गर्मी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | snow, ice | ਜੰਮਿਆ ਹੋਇਆ ਠੰਢਾ ਪਾਣੀ | बर्फ़ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | home, house | ਜਿੱਥੇ ਪਰਿਵਾਰ ਰਹਿੰਦਾ ਹੈ | घर, मकान |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | home | ਜਿੱਥੇ ਅਸੀਂ ਰਹਿੰਦੇ ਹਾਂ | घर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | room | ਘਰ ਦਾ ਚਾਰ ਕੰਧਾਂ ਵਾਲਾ ਹਿੱਸਾ | कमरा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | door | ਜਿਸ ਰਾਹੀਂ ਘਰ ਦੇ ਅੰਦਰ ਆਉਂਦੇ ਹਾਂ, ਬੂਹਾ | दरवाज़ा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | window | ਕੰਧ ਵਿੱਚ ਹਵਾ ਅਤੇ ਰੌਸ਼ਨੀ ਲਈ ਬਾਰੀ | खिड़की |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cot, bed | ਸੌਣ ਲਈ ਬੁਣੀ ਹੋਈ ਚਾਰਪਾਈ | चारपाई, खाट |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | chair | ਇੱਕ ਜਣੇ ਦੇ ਬੈਠਣ ਲਈ ਚਾਰ ਲੱਤਾਂ ਵਾਲੀ ਚੀਜ਼ | कुर्सी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | roof | ਘਰ ਦਾ ਉੱਪਰਲਾ ਹਿੱਸਾ, ਕੋਠਾ | छत |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | kitchen | ਘਰ ਵਿੱਚ ਖਾਣਾ ਬਣਾਉਣ ਦੀ ਥਾਂ | रसोई |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | pot, dish | ਜਿਸ ਵਿੱਚ ਖਾਣਾ ਪਕਾਉਂਦੇ ਜਾਂ ਪਾਉਂਦੇ ਹਾਂ, ਬਰਤਨ | बर्तन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | plate | ਗੋਲ ਚਪਟਾ ਭਾਂਡਾ, ਜਿਸ ਵਿੱਚ ਰੋਟੀ ਖਾਂਦੇ ਹਾਂ | थाली |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | key | ਜਿਸ ਨਾਲ ਜਿੰਦਰਾ ਖੁੱਲ੍ਹਦਾ ਹੈ | चाबी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | oil lamp | ਤੇਲ ਅਤੇ ਬੱਤੀ ਨਾਲ ਜਗਣ ਵਾਲੀ ਜੋਤ | दीया |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | clock, watch | ਜੋ ਸਮਾਂ ਦੱਸਦੀ ਹੈ | घड़ी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | mirror | ਜਿਸ ਵਿੱਚ ਆਪਣਾ ਮੂੰਹ ਦਿਸਦਾ ਹੈ | शीशा, आईना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | bucket | ਪਾਣੀ ਭਰਨ ਲਈ ਹੱਥੀ ਵਾਲਾ ਡੂੰਘਾ ਭਾਂਡਾ | बाल्टी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | clothes | ਜੋ ਅਸੀਂ ਤਨ ਉੱਤੇ ਪਾਉਂਦੇ ਹਾਂ | कपड़े |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | shirt | ਬਟਨਾਂ ਵਾਲਾ ਉੱਪਰਲਾ ਕੱਪੜਾ | कमीज़ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | shoe | ਜੋ ਪੈਰਾਂ ਵਿੱਚ ਪਾ ਕੇ ਬਾਹਰ ਜਾਂਦੇ ਹਾਂ | जूता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cap | ਸਿਰ ਉੱਤੇ ਰੱਖੀ ਜਾਂਦੀ ਸੀਤੀ ਹੋਈ ਚੀਜ਼ | टोपी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | turban | ਦਸਤਾਰ | पगड़ी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | long scarf | ਸਿਰ ਅਤੇ ਮੋਢਿਆਂ ਉੱਤੇ ਲੈਣ ਵਾਲਾ ਲੰਮਾ ਦੁਪੱਟਾ | चुन्नी, दुपट्टा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sock | ਜੋ ਜੁੱਤੀ ਤੋਂ ਪਹਿਲਾਂ ਪੈਰ ਉੱਤੇ ਚੜ੍ਹਾਉਂਦੇ ਹਾਂ | मोज़ा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | glasses | ਸਾਫ਼ ਵੇਖਣ ਲਈ ਅੱਖਾਂ ਉੱਤੇ ਲਾਇਆ ਜਾਂਦਾ ਚਸ਼ਮਾ | चश्मा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | red | ਟਮਾਟਰ ਦਾ ਰੰਗ | लाल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | green | ਘਾਹ ਦਾ ਰੰਗ | हरा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | blue | ਸਾਫ਼ ਅਸਮਾਨ ਦਾ ਰੰਗ | नीला |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | yellow | ਸਰ੍ਹੋਂ ਦੇ ਫੁੱਲ ਦਾ ਰੰਗ | पीला |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | white | ਦੁੱਧ ਦਾ ਰੰਗ | सफ़ेद |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | black | ਕੋਲੇ ਦਾ ਰੰਗ | काला |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | orange (colour) | ਲਾਲ ਅਤੇ ਪੀਲਾ ਮਿਲਾ ਕੇ ਬਣਿਆ ਰੰਗ | नारंगी (रंग) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | pink | ਲਾਲ ਅਤੇ ਚਿੱਟਾ ਮਿਲਾ ਕੇ ਬਣਿਆ ਰੰਗ | गुलाबी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | one | 1 | एक |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | two | 2 | दो |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | three | 3 | तीन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | four | 4 | चार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | five | 5 | पाँच |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | six | 6 | छह |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | seven | 7 | सात |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | eight | 8 | आठ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | nine | 9 | नौ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | ten | 10 | दस |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | day | ਸੂਰਜ ਚੜ੍ਹਨ ਤੋਂ ਡੁੱਬਣ ਤੱਕ ਦਾ ਸਮਾਂ | दिन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | night | ਸੂਰਜ ਡੁੱਬਣ ਤੋਂ ਬਾਅਦ ਹਨੇਰੇ ਦਾ ਸਮਾਂ | रात |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | morning | ਦਿਨ ਚੜ੍ਹਨ ਦਾ ਵੇਲਾ | सुबह |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | evening | ਸੂਰਜ ਡੁੱਬਣ ਦਾ ਵੇਲਾ | शाम |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | today | ਇਹੋ ਦਿਨ, ਜੋ ਹੁਣ ਚੱਲ ਰਿਹਾ ਹੈ | आज |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | yesterday, tomorrow | ਜਿਹੜਾ ਦਿਨ ਲੰਘ ਗਿਆ, ਜਾਂ ਜਿਹੜਾ ਅੱਗੇ ਆਉਣਾ ਹੈ | कल (बीता या आने वाला) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | week | ਸੱਤ ਦਿਨਾਂ ਦਾ ਸਮਾਂ | हफ़्ता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | month | ਲਗਭਗ ਤੀਹ ਦਿਨਾਂ ਦਾ ਸਮਾਂ | महीना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | year | ਬਾਰਾਂ ਮਹੀਨਿਆਂ ਦਾ ਸਮਾਂ | साल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | time | ਜੋ ਘੜੀ ਵੇਖ ਕੇ ਪਤਾ ਲੱਗਦਾ ਹੈ, ਵਕਤ | समय |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to eat; food | ਮੂੰਹ ਵਿੱਚ ਪਾ ਕੇ ਚਬਾਉਣਾ; ਭੋਜਨ | खाना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to drink | ਪਾਣੀ ਜਾਂ ਦੁੱਧ ਮੂੰਹ ਰਾਹੀਂ ਅੰਦਰ ਲੈਣਾ | पीना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to sleep | ਰਾਤ ਨੂੰ ਨੀਂਦ ਲੈਣਾ | सोना (नींद लेना) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to get up | ਜਾਗ ਕੇ ਮੰਜੇ ਤੋਂ ਖੜ੍ਹੇ ਹੋਣਾ | उठना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to walk | ਪੈਰੀਂ ਹੌਲੀ-ਹੌਲੀ ਅੱਗੇ ਜਾਣਾ, ਚੱਲਣਾ | चलना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to run | ਪੈਰੀਂ ਬਹੁਤ ਤੇਜ਼ ਜਾਣਾ, ਭੱਜਣਾ | दौड़ना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to sit | ਕੁਰਸੀ ਜਾਂ ਜ਼ਮੀਨ ਉੱਤੇ ਟਿਕਣਾ | बैठना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to read, to study | ਕਿਤਾਬ ਵਿੱਚੋਂ ਸ਼ਬਦ ਵੇਖ ਕੇ ਸਮਝਣਾ; ਵਿੱਦਿਆ ਲੈਣਾ | पढ़ना, पढ़ाई करना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to read | ਲਿਖੇ ਹੋਏ ਸ਼ਬਦ ਵੇਖ ਕੇ ਸਮਝਣਾ | पढ़ना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to write | ਕਲਮ ਨਾਲ ਕਾਗ਼ਜ਼ ਉੱਤੇ ਅੱਖਰ ਪਾਉਣਾ | लिखना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to speak | ਮੂੰਹੋਂ ਗੱਲ ਕਹਿਣਾ | बोलना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to listen | ਕੰਨ ਲਾ ਕੇ ਆਵਾਜ਼ ਵੱਲ ਧਿਆਨ ਦੇਣਾ | सुनना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to see, to watch | ਅੱਖਾਂ ਨਾਲ ਨਜ਼ਰ ਪਾਉਣਾ, ਤੱਕਣਾ | देखना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to play | ਬੱਚਿਆਂ ਵਾਂਗ ਗੇਂਦ ਜਾਂ ਗੁੱਡੀ ਨਾਲ ਮਨ ਪਰਚਾਉਣਾ | खेलना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to sing | ਸੁਰ ਵਿੱਚ ਗੀਤ ਬੋਲਣਾ | गाना (गीत) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to bathe | ਪਾਣੀ ਨਾਲ ਸਰੀਰ ਧੋਣਾ, ਇਸ਼ਨਾਨ ਕਰਨਾ | नहाना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | to laugh | ਖ਼ੁਸ਼ੀ ਵਿੱਚ ਹਾ-ਹਾ ਕਰਨਾ | हँसना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | happy | ਜਿਸ ਦਾ ਮਨ ਰਾਜ਼ੀ ਹੋਵੇ, ਪ੍ਰਸੰਨ | ख़ुश |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sad | ਜਿਸ ਦਾ ਮਨ ਦੁਖੀ ਹੋਵੇ | उदास |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | anger | ਜਦੋਂ ਕਿਸੇ ਗੱਲ ਤੇ ਮਨ ਭਖ ਜਾਵੇ, ਕ੍ਰੋਧ | गुस्सा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | fear | ਖ਼ਤਰਾ ਵੇਖ ਕੇ ਮਨ ਵਿੱਚ ਪੈਦਾ ਹੋਇਆ ਭੈ | डर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | love | ਕਿਸੇ ਲਈ ਦਿਲੋਂ ਮੋਹ, ਪ੍ਰੇਮ | प्यार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | love, affection | ਦਿਲੋਂ ਮੋਹ, ਪਿਆਰ | प्रीति, प्यार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | tiredness | ਬਹੁਤ ਕੰਮ ਕਰਨ ਤੋਂ ਬਾਅਦ ਆਰਾਮ ਦੀ ਲੋੜ | थकावट |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | hunger | ਕੁਝ ਖਾਣ ਦੀ ਲੋੜ | भूख |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | thirst | ਪਾਣੀ ਪੀਣ ਦੀ ਲੋੜ | प्यास |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | village | ਖੇਤਾਂ ਵਿਚਕਾਰ ਵੱਸੀ ਛੋਟੀ ਬਸਤੀ, ਗਰਾਂ | गाँव |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | city | ਬਹੁਤ ਲੋਕਾਂ ਅਤੇ ਇਮਾਰਤਾਂ ਵਾਲੀ ਵੱਡੀ ਬਸਤੀ | शहर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | school | ਜਿੱਥੇ ਬੱਚੇ ਪੜ੍ਹਨ ਜਾਂਦੇ ਹਨ | स्कूल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | market | ਜਿੱਥੇ ਬਹੁਤ ਸਾਰੀਆਂ ਦੁਕਾਨਾਂ ਹੁੰਦੀਆਂ ਹਨ | बाज़ार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | field | ਜਿੱਥੇ ਕਿਸਾਨ ਫ਼ਸਲ ਬੀਜਦਾ ਹੈ | खेत |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | hospital | ਜਿੱਥੇ ਡਾਕਟਰ ਮਰੀਜ਼ਾਂ ਦਾ ਇਲਾਜ ਕਰਦੇ ਹਨ | अस्पताल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | shop | ਜਿੱਥੋਂ ਅਸੀਂ ਸੌਦਾ ਖ਼ਰੀਦਦੇ ਹਾਂ, ਹੱਟੀ | दुकान |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | road | ਜਿਸ ਉੱਤੇ ਮੋਟਰਾਂ ਚੱਲਦੀਆਂ ਹਨ, ਪੱਕਾ ਰਾਹ | सड़क |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Gurdwara | ਸਿੱਖਾਂ ਦਾ ਧਾਰਮਿਕ ਅਸਥਾਨ | गुरुद्वारा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | garden | ਫੁੱਲਾਂ ਅਤੇ ਰੁੱਖਾਂ ਵਾਲੀ ਹਰੀ ਥਾਂ | बाग |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | community kitchen | ਗੁਰਦੁਆਰੇ ਦੀ ਸਾਂਝੀ ਰਸੋਈ | लंगर (साझी रसोई) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | blessed food | ਸਤਿਕਾਰ ਨਾਲ ਵੰਡਿਆ ਜਾਂਦਾ ਪਵਿੱਤਰ ਭੋਜਨ | प्रसाद |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | steel bracelet | ਗੁੱਟ ਵਿੱਚ ਪਾਇਆ ਜਾਂਦਾ ਸਟੀਲ ਦਾ ਗੋਲ ਚੱਕਰ | कड़ा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | book | ਬਹੁਤ ਸਾਰੇ ਛਪੇ ਪੰਨਿਆਂ ਵਾਲੀ ਚੀਜ਼, ਜਿਸ ਨੂੰ ਪੜ੍ਹਦੇ ਹਾਂ | किताब |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | notebook | ਕੋਰੇ ਪੰਨੇ, ਜਿਨ੍ਹਾਂ ਉੱਤੇ ਸਕੂਲ ਦਾ ਕੰਮ ਲਿਖਦੇ ਹਾਂ | कॉपी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | pen | ਸਿਆਹੀ ਨਾਲ ਲਿਖਣ ਵਾਲੀ ਚੀਜ਼ | कलम |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | pencil | ਸਿੱਕੇ ਨਾਲ ਲਿਖਣ ਵਾਲੀ ਚੀਜ਼, ਜਿਸ ਦਾ ਲਿਖਿਆ ਰਬੜ ਨਾਲ ਮਿਟਦਾ ਹੈ | पेंसिल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | school bag | ਕਿਤਾਬਾਂ ਪਾ ਕੇ ਸਕੂਲ ਲਿਜਾਣ ਵਾਲਾ ਝੋਲਾ | बस्ता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | teacher | ਸਕੂਲ ਵਿੱਚ ਪੜ੍ਹਾਉਣ ਵਾਲਾ, ਮਾਸਟਰ | शिक्षक |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | lesson | ਕਿਤਾਬ ਦਾ ਉਹ ਹਿੱਸਾ ਜੋ ਯਾਦ ਕਰਨਾ ਹੈ, ਪਾਠ | सबक, पाठ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | letter (of the alphabet) | ਵਰਨਮਾਲਾ ਦਾ ਇੱਕ ਵਰਨ, ਜਿਵੇਂ ਕ ਜਾਂ ਮ | अक्षर (वर्णमाला का) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | car, cart | ਪਹੀਆਂ ਵਾਲੀ ਸਵਾਰੀ | गाड़ी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | car | ਚਾਰ ਪਹੀਆਂ ਵਾਲੀ ਛੋਟੀ ਮੋਟਰ | कार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | bus | ਬਹੁਤ ਸਵਾਰੀਆਂ ਵਾਲੀ ਵੱਡੀ ਮੋਟਰ | बस |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | bicycle | ਪੈਡਲ ਮਾਰ ਕੇ ਚੱਲਣ ਵਾਲੀ ਦੋ ਪਹੀਆਂ ਦੀ ਸਵਾਰੀ | साइकिल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | aeroplane, ship | ਅਸਮਾਨ ਵਿੱਚ ਉੱਡਣ ਜਾਂ ਸਮੁੰਦਰ ਵਿੱਚ ਤਰਨ ਵਾਲੀ ਵੱਡੀ ਸਵਾਰੀ | जहाज़ (हवाई या पानी का) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | train | ਪਟੜੀ ਉੱਤੇ ਚੱਲਣ ਵਾਲੀ ਲੰਮੀ ਸਵਾਰੀ | रेलगाड़ी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | up, above | ਹੇਠਾਂ ਦਾ ਉਲਟ | ऊपर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | owl | ਰਾਤ ਨੂੰ ਜਾਗਣ ਵਾਲਾ ਪੰਛੀ | उल्लू |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | that, he/she | ਜੋ ਨੇੜੇ ਨਹੀਂ, ਪਰ੍ਹਾਂ ਹੈ | वह |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | brick | ਜਿਸ ਨਾਲ ਕੰਧ ਉਸਾਰੀ ਜਾਂਦੀ ਹੈ | ईंट |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | here | ਇਸ ਥਾਂ | यहाँ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | song | ਜੋ ਸੁਰ ਵਿੱਚ ਗਾਇਆ ਜਾਂਦਾ ਹੈ | गीत |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | grass | ਜ਼ਮੀਨ ਉੱਤੇ ਉੱਗਦੀ ਹਰੀ ਪੱਤੀ, ਜੋ ਗਾਂ ਖਾਂਦੀ ਹੈ | घास |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | umbrella | ਜੋ ਮੀਂਹ ਜਾਂ ਧੁੱਪ ਵਿੱਚ ਸਿਰ ਉੱਤੇ ਤਾਣਦੇ ਹਾਂ | छतरी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | forest | ਬਹੁਤ ਸਾਰੇ ਰੁੱਖਾਂ ਵਾਲੀ ਥਾਂ, ਜਿੱਥੇ ਸ਼ੇਰ ਰਹਿੰਦਾ ਹੈ | जंगल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | flag | ਕੱਪੜੇ ਦਾ ਨਿਸ਼ਾਨ, ਜੋ ਡੰਡੇ ਨਾਲ ਲਹਿਰਾਉਂਦਾ ਹੈ | झंडा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | lake | ਚਾਰੇ ਪਾਸਿਓਂ ਜ਼ਮੀਨ ਨਾਲ ਘਿਰਿਆ ਪਾਣੀ | झील |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | swing | ਪੀਂਘ | झूला |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | tomato | ਲਾਲ ਰਸਦਾਰ ਸਬਜ਼ੀ, ਜੋ ਤੜਕੇ ਵਿੱਚ ਪੈਂਦੀ ਹੈ | टमाटर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | branch | ਰੁੱਖ ਦੀ ਬਾਂਹ, ਜਿਸ ਨਾਲ ਪੱਤੇ ਲੱਗਦੇ ਹਨ | टहनी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | fine, right | ਸਹੀ, ਚੰਗਾ-ਭਲਾ | ठीक |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | chin | ਮੂੰਹ ਦੇ ਹੇਠਾਂ ਚਿਹਰੇ ਦਾ ਸਿਰਾ | ठुड्डी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | box | ਚੀਜ਼ਾਂ ਰੱਖਣ ਲਈ ਢੱਕਣ ਵਾਲਾ ਖੋਖਾ | डिब्बा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | stick | ਲੱਕੜ ਦੀ ਸੋਟੀ | डंडा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | post, mail | ਚਿੱਠੀਆਂ, ਜੋ ਡਾਕੀਆ ਲਿਆਉਂਦਾ ਹੈ | डाक |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | drum | ਡੱਗੇ ਨਾਲ ਵਜਾਉਣ ਵਾਲਾ ਵੱਡਾ ਸਾਜ਼, ਭੰਗੜੇ ਵਿੱਚ ਵੱਜਦਾ | ढोल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | belly | ਪੇਟ | पेट |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | lid | ਜਿਸ ਨਾਲ ਡੱਬਾ ਜਾਂ ਪਤੀਲਾ ਬੰਦ ਕਰਦੇ ਹਾਂ | ढक्कन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | food | ਭੋਜਨ, ਰੋਟੀ-ਪਾਣੀ | खाना, भोजन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | queen | ਰਾਜੇ ਦੀ ਪਤਨੀ | रानी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | bag | ਸੌਦਾ ਪਾਉਣ ਵਾਲਾ ਝੋਲਾ | थैला |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | below | ਹੇਠਾਂ | नीचे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sunshine | ਸੂਰਜ ਦੀ ਗਰਮ ਰੌਸ਼ਨੀ | धूप |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | thread | ਸੂਈ ਵਿੱਚ ਪਾ ਕੇ ਸਿਊਣ ਵਾਲੀ ਚੀਜ਼ | धागा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | bird | ਖੰਭਾਂ ਨਾਲ ਉੱਡਣ ਵਾਲਾ ਜੀਵ | पक्षी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | fruit | ਰੁੱਖ ਨੂੰ ਲੱਗਦੀ ਮਿੱਠੀ ਚੀਜ਼, ਜਿਵੇਂ ਅੰਬ ਜਾਂ ਸੇਬ | फल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | again, then | ਇੱਕ ਵਾਰ ਹੋਰ; ਉਸ ਤੋਂ ਬਾਅਦ | फिर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | fly | ਖਾਣੇ ਉੱਤੇ ਬੈਠਣ ਵਾਲਾ ਛੋਟਾ ਉੱਡਣ ਵਾਲਾ ਕੀੜਾ | मक्खी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | memory | ਮਨ ਵਿੱਚ ਵੱਸੀ ਪੁਰਾਣੀ ਗੱਲ, ਚੇਤਾ | याद |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | effort | ਕੋਸ਼ਿਸ਼, ਉੱਦਮ | यत्न, कोशिश |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | big | ਛੋਟੇ ਦਾ ਉਲਟ | बड़ा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | time, moment | ਘੜੀ, ਮੌਕਾ | समय, पल |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cloth | ਜਿਸ ਤੋਂ ਦਰਜ਼ੀ ਕਮੀਜ਼ ਸਿਊਂਦਾ ਹੈ | कपड़ा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | arrow | ਜੋ ਕਮਾਨ ਵਿੱਚੋਂ ਛੱਡਿਆ ਜਾਂਦਾ ਹੈ | तीर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | jaggery | ਗੰਨੇ ਦੇ ਰਸ ਤੋਂ ਬਣੀ ਮਿੱਠੀ ਰੋੜੀ | गुड़ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | needle | ਜਿਸ ਵਿੱਚ ਧਾਗਾ ਪਾ ਕੇ ਕੱਪੜਾ ਸਿਊਂਦੇ ਹਾਂ | सूई |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | table | ਚਾਰ ਲੱਤਾਂ ਵਾਲਾ ਫੱਟਾ, ਜਿਸ ਉੱਤੇ ਰੱਖ ਕੇ ਲਿਖਦੇ ਹਾਂ | मेज़ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | who | ਕਿਹੜਾ ਬੰਦਾ? (ਪੁੱਛਣ ਲਈ) | कौन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | a title of respect | ਨਾਮ ਤੋਂ ਪਹਿਲਾਂ ਸਤਿਕਾਰ ਲਈ ਲਾਇਆ ਜਾਂਦਾ ਸ਼ਬਦ | आदर का शब्द, श्री |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | open (please) | "ਬੰਦ ਕਰੋ" ਦਾ ਉਲਟ | खोलिए |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | vowel, musical note | ਅ, ਆ, ਇ ਵਰਗੀ ਧੁਨੀ; ਸੰਗੀਤ ਦੀ ਸੁਰ | स्वर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | land | ਧਰਤੀ, ਭੋਇੰ | ज़मीन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | paper | ਜਿਸ ਉੱਤੇ ਅਸੀਂ ਲਿਖਦੇ ਹਾਂ | कागज़ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | news | ਅਖ਼ਬਾਰ ਵਿੱਚ ਛਪੀ ਨਵੀਂ ਜਾਣਕਾਰੀ | ख़बर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | How are you? | ਅਸੀਂ ਕਿਸੇ ਦੀ ਸੁੱਖ-ਸਾਂਦ ਪੁੱਛ ਰਹੇ ਹਾਂ। | आप कैसे हैं? |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I am fine. | ਮੇਰੀ ਸਿਹਤ ਚੰਗੀ ਹੈ। | मैं ठीक हूँ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | What is your name? | ਤੁਹਾਨੂੰ ਲੋਕ ਕੀ ਕਹਿ ਕੇ ਬੁਲਾਉਂਦੇ ਹਨ? | आपका नाम क्या है? |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My name is Jeet. | ਮੈਨੂੰ ਸਾਰੇ ਜੀਤ ਕਹਿ ਕੇ ਬੁਲਾਉਂਦੇ ਹਨ। | मेरा नाम जीत है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Thank you very much. | ਮੈਂ ਤੁਹਾਡਾ ਦਿਲੋਂ ਸ਼ੁਕਰਗੁਜ਼ਾਰ ਹਾਂ। | आपका बहुत धन्यवाद। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | We will meet again. | ਅਸੀਂ ਇੱਕ ਦੂਜੇ ਨੂੰ ਬਾਅਦ ਵਿੱਚ ਵੇਖਾਂਗੇ। | हम फिर मिलेंगे। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Welcome. | ਤੁਹਾਡੇ ਆਉਣ ਦੀ ਸਾਨੂੰ ਬਹੁਤ ਖ਼ੁਸ਼ੀ ਹੈ। | आपका स्वागत है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | This is my mother. | ਮੈਂ ਆਪਣੀ ਮਾਤਾ ਜੀ ਨਾਲ ਤੁਹਾਨੂੰ ਮਿਲਾ ਰਿਹਾ ਹਾਂ। | ये मेरी माँ हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | This is my father. | ਮੈਂ ਆਪਣੇ ਬਾਪੂ ਜੀ ਨਾਲ ਤੁਹਾਨੂੰ ਮਿਲਾ ਰਿਹਾ ਹਾਂ। | ये मेरे पिता जी हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My grandmother tells a story. | ਪਿਤਾ ਜੀ ਦੀ ਮਾਤਾ ਮੈਨੂੰ ਬਾਤ ਪਾਉਂਦੀ ਹੈ। | मेरी दादी कहानी सुनाती हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My brother goes to school. | ਮੇਰਾ ਵੀਰ ਪੜ੍ਹਨ ਜਾਂਦਾ ਹੈ। | मेरा भाई स्कूल जाता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My sister sings a song. | ਮਾਂ ਦੀ ਦੂਜੀ ਧੀ ਸੁਰ ਵਿੱਚ ਕੁਝ ਗਾ ਰਹੀ ਹੈ। | मेरी बहन गीत गाती है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Grandfather is in the garden. | ਮਾਂ ਦੇ ਪਿਤਾ ਜੀ ਫੁੱਲਾਂ ਅਤੇ ਰੁੱਖਾਂ ਵਾਲੀ ਥਾਂ ਤੇ ਹਨ। | नाना जी बाग में हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Our family is big. | ਸਾਡੇ ਘਰ ਵਿੱਚ ਬਹੁਤ ਜੀਅ ਹਨ। | हमारा परिवार बड़ा है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Auntie will come tomorrow. | ਮਾਂ ਦੀ ਭੈਣ ਅੱਜ ਨਹੀਂ, ਅਗਲੇ ਦਿਨ ਸਾਡੇ ਘਰ ਪਹੁੰਚੇਗੀ। | मौसी जी कल आएँगी। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I am hungry. | ਮੇਰਾ ਕੁਝ ਖਾਣ ਨੂੰ ਜੀ ਕਰਦਾ ਹੈ। | मुझे भूख लगी है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I need water. | ਮੈਂ ਪਿਆਸਾ ਹਾਂ, ਕੁਝ ਪੀਣ ਨੂੰ ਦਿਓ। | मुझे पानी चाहिए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The roti is hot. | ਫੁਲਕਾ ਹੁਣੇ ਤਵੇ ਤੋਂ ਲੱਥਾ ਹੈ, ਠੰਢਾ ਨਹੀਂ। | रोटी गर्म है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Mother makes daal. | ਮਾਤਾ ਜੀ ਮੂੰਗ-ਮਸਰ ਰਿੰਨ੍ਹਦੇ ਹਨ। | माँ दाल बनाती हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The children drink milk. | ਮੁੰਡੇ-ਕੁੜੀਆਂ ਉਹ ਚਿੱਟੀ ਚੀਜ਼ ਪੀਂਦੇ ਹਨ ਜੋ ਗਾਂ ਦਿੰਦੀ ਹੈ। | बच्चे दूध पीते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The mango is very sweet. | ਗਰਮੀਆਂ ਦੇ ਇਸ ਪੀਲੇ ਫਲ ਦਾ ਸੁਆਦ ਖੰਡ ਵਰਗਾ ਹੈ। | आम बहुत मीठा है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The tea is ready. | ਪੱਤੀ ਉਬਲ ਗਈ ਹੈ, ਹੁਣ ਕੱਪਾਂ ਵਿੱਚ ਪਾ ਲਵੋ। | चाय तैयार है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | We eat food together. | ਸਾਰਾ ਟੱਬਰ ਇੱਕੋ ਵੇਲੇ ਬੈਠ ਕੇ ਰੋਟੀ ਛਕਦਾ ਹੈ। | हम साथ में खाना खाते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The cat drinks milk. | ਮਿਆਊਂ ਕਰਨ ਵਾਲੀ ਉਹ ਚਿੱਟੀ ਚੀਜ਼ ਪੀਂਦੀ ਹੈ ਜੋ ਗਾਂ ਦਿੰਦੀ ਹੈ। | बिल्ली दूध पीती है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The dog runs fast. | ਭੌਂਕਣ ਵਾਲਾ ਜਾਨਵਰ ਛੇਤੀ-ਛੇਤੀ ਭੱਜਦਾ ਹੈ। | कुत्ता तेज़ दौड़ता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The peacock dances. | ਰੰਗਦਾਰ ਖੰਭਾਂ ਵਾਲਾ ਪੰਛੀ ਪੈਲ ਪਾਉਂਦਾ ਹੈ। | मोर नाचता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The parrot is green. | ਲਾਲ ਚੁੰਝ ਵਾਲੇ ਪੰਛੀ ਦਾ ਰੰਗ ਘਾਹ ਵਰਗਾ ਹੈ। | तोता हरा है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The cow is in the field. | ਦੁੱਧ ਦੇਣ ਵਾਲਾ ਪਸ਼ੂ ਫ਼ਸਲ ਵਾਲੀ ਥਾਂ ਤੇ ਹੈ। | गाय खेत में है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The sun shines. | ਦਿਨ ਨੂੰ ਅਸਮਾਨ ਵਿੱਚੋਂ ਧੁੱਪ ਆਉਂਦੀ ਹੈ। | सूरज चमकता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | It is raining today. | ਇਸ ਵੇਲੇ ਬੱਦਲ ਵਰ੍ਹ ਰਹੇ ਹਨ। | आज बारिश हो रही है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The sky is blue. | ਉੱਪਰ ਅੰਬਰ ਦਾ ਰੰਗ ਸਮੁੰਦਰ ਵਰਗਾ ਹੈ। | आसमान नीला है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Stars shine at night. | ਹਨੇਰੇ ਵਿੱਚ ਉੱਪਰ ਛੋਟੀਆਂ-ਛੋਟੀਆਂ ਰੌਸ਼ਨੀਆਂ ਟਿਮਟਿਮਾਉਂਦੀਆਂ ਹਨ। | रात को तारे चमकते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | A sparrow is sitting on the tree. | ਚੀਂ-ਚੀਂ ਕਰਨ ਵਾਲਾ ਪੰਛੀ ਟਾਹਣੀ ਤੇ ਟਿਕਿਆ ਹੈ। | पेड़ पर चिड़िया बैठी है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The flower is very beautiful. | ਗੁਲਾਬ ਵਰਗਾ ਖਿੜਿਆ ਇਹ ਵੇਖਣ ਨੂੰ ਬੜਾ ਚੰਗਾ ਲੱਗਦਾ ਹੈ। | फूल बहुत सुंदर है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | It is very cold today. | ਬਾਹਰ ਸਿਆਲ ਦਾ ਜ਼ੋਰ ਹੈ, ਸਵੈਟਰ ਪਾ ਲਵੋ। | आज बहुत ठंड है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I get up early in the morning. | ਸੂਰਜ ਚੜ੍ਹਨ ਵੇਲੇ ਤੱਕ ਮੈਂ ਜਾਗ ਪੈਂਦਾ ਹਾਂ। | मैं सुबह जल्दी उठता हूँ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Open the door. | ਬੂਹਾ ਬੰਦ ਨਾ ਰੱਖੋ। | दरवाज़ा खोलो। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Close the window. | ਬਾਰੀ ਖੁੱਲ੍ਹੀ ਨਾ ਰੱਖੋ। | खिड़की बंद करो। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Please sit down. | ਖੜ੍ਹੇ ਨਾ ਰਹੋ ਜੀ, ਕੁਰਸੀ ਤੇ ਟਿਕ ਜਾਓ। | कृपया बैठिए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Where is my key? | ਜਿਸ ਨਾਲ ਮੈਂ ਜਿੰਦਰਾ ਖੋਲ੍ਹਦਾ ਹਾਂ, ਉਹ ਲੱਭ ਨਹੀਂ ਰਹੀ। | मेरी चाबी कहाँ है? |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The clock is on the wall. | ਸਮਾਂ ਦੱਸਣ ਵਾਲੀ ਚੀਜ਼ ਕਮਰੇ ਵਿੱਚ ਉੱਪਰ ਟੰਗੀ ਹੈ। | घड़ी दीवार पर है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Now it is time to sleep. | ਰਾਤ ਹੋ ਗਈ ਹੈ, ਮੰਜੇ ਤੇ ਪੈ ਜਾਓ। | अब सोने का समय है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Wash your hands before eating. | ਪਹਿਲਾਂ ਸਾਬਣ ਲਾਓ, ਫਿਰ ਰੋਟੀ ਨੂੰ ਛੂਹੋ। | खाने से पहले हाथ धोओ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I read a book. | ਮੈਂ ਛਪੇ ਪੰਨਿਆਂ ਦੇ ਸ਼ਬਦ ਵੇਖ ਕੇ ਸਮਝਦਾ ਹਾਂ। | मैं किताब पढ़ता हूँ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | She writes with a pencil. | ਉਸ ਕੁੜੀ ਦਾ ਲਿਖਿਆ ਰਬੜ ਨਾਲ ਮਿਟ ਜਾਂਦਾ ਹੈ। | वह पेंसिल से लिखती है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The teacher teaches the lesson. | ਮਾਸਟਰ ਜੀ ਜਮਾਤ ਨੂੰ ਪਾਠ ਸਮਝਾਉਂਦੇ ਹਨ। | शिक्षक पाठ पढ़ाते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My school bag is heavy. | ਮੇਰੇ ਕਿਤਾਬਾਂ ਵਾਲੇ ਝੋਲੇ ਦਾ ਵਜ਼ਨ ਬਹੁਤ ਹੈ। | मेरा बस्ता भारी है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I am learning Punjabi. | ਪੰਜਾਬ ਦੀ ਬੋਲੀ ਬੋਲਣੀ ਅਤੇ ਪੜ੍ਹਨੀ ਮੈਨੂੰ ਆ ਰਹੀ ਹੈ। | मैं पंजाबी सीख रहा हूँ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Which letter is this? | ਕੀ ਇਹ ਕ ਹੈ, ਮ ਹੈ ਜਾਂ ਕੁਝ ਹੋਰ? | यह कौन-सा अक्षर है? |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Please speak slowly. | ਗੱਲ ਕਰਨ ਵਿੱਚ ਕਾਹਲੀ ਨਾ ਕਰੋ। | धीरे-धीरे बोलिए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Please tell me once more. | ਮੈਨੂੰ ਸਮਝ ਨਹੀਂ ਲੱਗੀ, ਆਪਣੀ ਗੱਲ ਦੁਹਰਾ ਦਿਓ। | एक बार फिर बताइए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | We go to the Gurdwara. | ਅਸੀਂ ਮੱਥਾ ਟੇਕਣ ਜਾਂਦੇ ਹਾਂ। | हम गुरुद्वारे जाते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Langar is ready. | ਸਾਂਝੀ ਰਸੋਈ ਵਿੱਚ ਪਰਸ਼ਾਦਾ ਬਣ ਗਿਆ ਹੈ। | लंगर तैयार है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Everyone sits together in a row. | ਸਾਰੇ ਬਰਾਬਰ ਇੱਕ ਕਤਾਰ ਵਿੱਚ ਟਿਕਦੇ ਹਨ। | सब लोग पंगत में बैठते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The children do seva. | ਮੁੰਡੇ-ਕੁੜੀਆਂ ਬਿਨਾਂ ਕੁਝ ਲਏ ਦੂਜਿਆਂ ਲਈ ਕੰਮ ਕਰਦੇ ਹਨ। | बच्चे सेवा करते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The sangat listens to kirtan. | ਇਕੱਠੇ ਹੋਏ ਲੋਕ ਸ਼ਬਦ ਗਾਇਨ ਵੱਲ ਧਿਆਨ ਦਿੰਦੇ ਹਨ। | संगत कीर्तन सुनती है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Cover your head and go inside. | ਰੁਮਾਲ ਜਾਂ ਚੁੰਨੀ ਲੈ ਕੇ ਹੀ ਅੱਗੇ ਲੰਘੋ। | सिर ढककर अंदर जाओ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The market is near. | ਦੁਕਾਨਾਂ ਵਾਲੀ ਥਾਂ ਦੂਰ ਨਹੀਂ। | बाज़ार पास है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My village is in Punjab. | ਮੈਂ ਪੰਜ ਦਰਿਆਵਾਂ ਦੀ ਧਰਤੀ ਦੇ ਇੱਕ ਗਰਾਂ ਤੋਂ ਹਾਂ। | मेरा गाँव पंजाब में है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | When will the bus come? | ਵੱਡੀ ਮੋਟਰ ਕਿੰਨੇ ਵਜੇ ਪਹੁੰਚੇਗੀ? | बस कब आएगी? |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I am very happy today. | ਇਸ ਵੇਲੇ ਮੇਰਾ ਮਨ ਬੜਾ ਪ੍ਰਸੰਨ ਹੈ। | मैं आज बहुत ख़ुश हूँ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | He is a little sad. | ਉਸ ਦਾ ਮਨ ਕੁਝ ਦੁਖੀ ਹੈ। | वह थोड़ा उदास है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Don't be afraid. | ਹੌਸਲਾ ਰੱਖੋ। | डरो मत। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | You are very kind. | ਤੁਹਾਡਾ ਸੁਭਾਅ ਬੜਾ ਨੇਕ ਹੈ। | आप बहुत अच्छे हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I am feeling sleepy. | ਮੇਰੀਆਂ ਅੱਖਾਂ ਬੰਦ ਹੋ ਰਹੀਆਂ ਹਨ, ਸੌਣ ਨੂੰ ਜੀ ਕਰਦਾ ਹੈ। | मुझे नींद आ रही है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I am glad to meet you. | ਤੁਹਾਡੇ ਨਾਲ ਜਾਣ-ਪਛਾਣ ਕਰਕੇ ਮਨ ਪ੍ਰਸੰਨ ਹੋਇਆ। | आपसे मिलकर ख़ुशी हुई। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I have two books. | ਮੇਰੇ ਬਸਤੇ ਵਿੱਚ ਪੜ੍ਹਨ ਵਾਲੀਆਂ 2 ਚੀਜ਼ਾਂ ਹਨ। | मेरे पास दो किताबें हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | There are seven days in a week. | ਸੋਮਵਾਰ ਤੋਂ ਐਤਵਾਰ ਤੱਕ 7 ਵਾਰ ਗਿਣੇ ਜਾਂਦੇ ਹਨ। | हफ़्ते में सात दिन होते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | A hand has five fingers. | ਹਥੇਲੀ ਨਾਲ ਅੰਗੂਠੇ ਸਮੇਤ 5 ਲੱਗੀਆਂ ਹੁੰਦੀਆਂ ਹਨ। | हाथ में पाँच उँगलियाँ होती हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | What time is it now? | ਘੜੀ ਵੇਖ ਕੇ ਸਮਾਂ ਦੱਸੋ। | अभी कितने बजे हैं? |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Tomorrow is Sunday. | ਅੱਜ ਸ਼ਨਿੱਚਰਵਾਰ ਹੈ, ਅਗਲਾ ਵਾਰ ਛੁੱਟੀ ਦਾ ਹੈ। | कल रविवार है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My family | ਘਰ ਦੇ ਸਾਰੇ ਜੀਆਂ ਬਾਰੇ | मेरा परिवार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Morning | ਦਿਨ ਚੜ੍ਹਨ ਵੇਲੇ ਬਾਰੇ | सुबह |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Langar | ਗੁਰਦੁਆਰੇ ਦੀ ਸਾਂਝੀ ਰਸੋਈ ਬਾਰੇ | लंगर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Rain | ਬੱਦਲਾਂ ਦੇ ਵਰ੍ਹਨ ਬਾਰੇ | बारिश |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The market | ਦੁਕਾਨਾਂ ਵਾਲੀ ਥਾਂ ਬਾਰੇ | बाज़ार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My village | ਮੇਰੇ ਗਰਾਂ ਬਾਰੇ | मेरा गाँव |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | A new friend | ਇੱਕ ਨਵੇਂ ਸਾਥੀ ਬਾਰੇ | नया दोस्त |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Grandmother's little garden | ਪਿਤਾ ਜੀ ਦੀ ਮਾਤਾ ਦੇ ਫੁੱਲਾਂ ਬਾਰੇ | दादी जी की छोटी बगीची |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | There are five people in our home. | ਅਸੀਂ ਘਰ ਵਿੱਚ 5 ਜਣੇ ਰਹਿੰਦੇ ਹਾਂ। | हमारे घर में पाँच लोग हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My grandfather walks in the garden in the morning. | ਮੇਰੇ ਪਿਤਾ ਜੀ ਦੇ ਪਿਤਾ ਦਿਨ ਚੜ੍ਹਦੇ ਫੁੱਲਾਂ ਵਾਲੀ ਥਾਂ ਸੈਰ ਕਰਦੇ ਹਨ। | मेरे दादा जी सुबह बाग में टहलते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My mother makes tasty roti. | ਮਾਤਾ ਜੀ ਦੇ ਹੱਥ ਦੇ ਫੁਲਕੇ ਬਹੁਤ ਸੁਆਦ ਹੁੰਦੇ ਹਨ। | मेरी माँ स्वादिष्ट रोटी बनाती हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My little sister plays with me. | ਮੈਥੋਂ ਛੋਟੀ ਕੁੜੀ ਅਤੇ ਮੈਂ ਇਕੱਠੇ ਮਨ ਪਰਚਾਉਂਦੇ ਹਾਂ। | मेरी छोटी बहन मेरे साथ खेलती है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | We all love one another. | ਸਾਡਾ ਆਪਸ ਵਿੱਚ ਬਹੁਤ ਮੋਹ ਹੈ। | हम सब एक दूसरे से प्यार करते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The sun has come up. | ਦਿਨ ਹੋ ਗਿਆ ਹੈ ਅਤੇ ਧੁੱਪ ਨਿਕਲ ਆਈ ਹੈ। | सूरज निकल आया है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The sparrows are singing. | ਛੋਟੇ ਪੰਛੀ ਚਹਿਕ ਰਹੇ ਹਨ। | चिड़ियाँ गीत गा रही हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I get up and wash my face. | ਜਾਗ ਕੇ ਮੈਂ ਆਪਣਾ ਚਿਹਰਾ ਸਾਫ਼ ਕਰਦਾ ਹਾਂ। | मैं उठकर मुँह धोता हूँ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Grandmother makes tea. | ਪਿਤਾ ਜੀ ਦੀ ਮਾਤਾ ਪੱਤੀ ਉਬਾਲਦੀ ਹੈ। | दादी जी चाय बनाती हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Then I get ready for school. | ਉਸ ਤੋਂ ਬਾਅਦ ਮੈਂ ਵਰਦੀ ਪਾ ਕੇ ਪੜ੍ਹਨ ਜਾਣ ਲੱਗਦਾ ਹਾਂ। | फिर मैं स्कूल के लिए तैयार होता हूँ। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | On Sunday we go to the Gurdwara. | ਛੁੱਟੀ ਵਾਲੇ ਦਿਨ ਅਸੀਂ ਮੱਥਾ ਟੇਕਣ ਜਾਂਦੇ ਹਾਂ। | रविवार को हम गुरुद्वारे जाते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Langar is made there for everyone. | ਉਸ ਥਾਂ ਸਾਰਿਆਂ ਵਾਸਤੇ ਪਰਸ਼ਾਦਾ ਤਿਆਰ ਹੁੰਦਾ ਹੈ। | वहाँ सबके लिए लंगर बनता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Someone cooks rotis, someone washes the dishes. | ਕੁਝ ਜਣੇ ਫੁਲਕੇ ਸੇਕਦੇ ਹਨ ਅਤੇ ਕੁਝ ਥਾਲੀਆਂ ਸਾਫ਼ ਕਰਦੇ ਹਨ। | कोई रोटियाँ पकाता है, कोई बर्तन धोता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Everyone sits together in rows. | ਸਾਰੇ ਬਰਾਬਰ ਕਤਾਰਾਂ ਵਿੱਚ ਟਿਕਦੇ ਹਨ। | सब लोग पंगत में साथ बैठते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Doing seva makes the heart glad. | ਦੂਜਿਆਂ ਦੇ ਕੰਮ ਆ ਕੇ ਦਿਲ ਨੂੰ ਚੰਗਾ ਲੱਗਦਾ ਹੈ। | सेवा करके मन ख़ुश होता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Dark clouds came into the sky. | ਉੱਪਰ ਅੰਬਰ ਵਿੱਚ ਘਟਾ ਚੜ੍ਹ ਆਈ। | आसमान में काले बादल आ गए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | A cool wind began to blow. | ਪੌਣ ਵਿੱਚ ਠੰਢਕ ਆ ਗਈ। | ठंडी हवा चलने लगी। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Then it began to rain hard. | ਉਸ ਤੋਂ ਬਾਅਦ ਬੱਦਲ ਖੁੱਲ੍ਹ ਕੇ ਵਰ੍ਹੇ। | फिर ज़ोर से बारिश होने लगी। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The children make paper boats. | ਮੁੰਡੇ-ਕੁੜੀਆਂ ਪਾਣੀ ਵਿੱਚ ਤਾਰਨ ਲਈ ਬੇੜੀਆਂ ਮੋੜ ਕੇ ਤਿਆਰ ਕਰਦੇ ਹਨ। | बच्चे कागज़ की नावें बनाते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The peacock dances with joy. | ਰੰਗਦਾਰ ਖੰਭਾਂ ਵਾਲਾ ਪੰਛੀ ਪ੍ਰਸੰਨ ਹੋ ਕੇ ਪੈਲ ਪਾਉਂਦਾ ਹੈ। | मोर ख़ुश होकर नाचता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Grandmother and I went to the market. | ਮਾਂ ਦੀ ਮਾਂ ਮੈਨੂੰ ਨਾਲ ਲੈ ਕੇ ਦੁਕਾਨਾਂ ਤੇ ਗਈ। | नानी जी और मैं बाज़ार गए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | We bought apples, bananas and mangoes. | ਅਸੀਂ ਤਿੰਨ ਤਰ੍ਹਾਂ ਦੇ ਫਲ ਖ਼ਰੀਦੇ। | हमने सेब, केले और आम लिए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | The shopkeeper asked, "Do you need anything else?" | ਸੌਦਾ ਵੇਚਣ ਵਾਲੇ ਨੇ ਪੁੱਛਿਆ ਕਿ ਕੀ ਅਸੀਂ ਕੁਝ ਹੋਰ ਵੀ ਲੈਣਾ ਹੈ। | दुकानदार ने पूछा, "कुछ और चाहिए?" |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Grandmother said, "No, thank you." | ਮਾਂ ਦੀ ਮਾਂ ਨੇ ਸ਼ੁਕਰੀਆ ਕਰਕੇ ਨਾਂਹ ਕਰ ਦਿੱਤੀ। | नानी जी ने कहा, "नहीं, धन्यवाद।" |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | When we got home we ate the fruit. | ਵਾਪਸ ਪਹੁੰਚ ਕੇ ਅਸੀਂ ਖ਼ਰੀਦੀਆਂ ਚੀਜ਼ਾਂ ਛਕੀਆਂ। | घर आकर हमने फल खाए। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | My village is on the bank of a river. | ਮੇਰਾ ਗਰਾਂ ਵਗਦੇ ਪਾਣੀ ਦੇ ਕੋਲ ਵੱਸਿਆ ਹੈ। | मेरा गाँव एक नदी के किनारे है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | There are green fields all around the village. | ਚਾਰੇ ਪਾਸੇ ਫ਼ਸਲਾਂ ਲਹਿਰਾਉਂਦੀਆਂ ਹਨ। | गाँव के चारों ओर हरे खेत हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Farmers work in the fields in the morning. | ਦਿਨ ਚੜ੍ਹਦੇ ਹੀ ਵਾਹੀ ਕਰਨ ਵਾਲੇ ਹਲ ਵਾਹੁਣ ਲੱਗ ਪੈਂਦੇ ਹਨ। | किसान सुबह खेतों में काम करते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | In the evening the elders sit under a tree and talk. | ਦਿਨ ਢਲੇ ਵੱਡੀ ਉਮਰ ਦੇ ਲੋਕ ਛਾਂ ਵਾਲੀ ਥਾਂ ਜੁੜ ਕੇ ਬਾਤਾਂ ਪਾਉਂਦੇ ਹਨ। | शाम को बुज़ुर्ग पेड़ के नीचे बैठकर बातें करते हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | I like my village very much. | ਆਪਣੇ ਗਰਾਂ ਨਾਲ ਮੇਰਾ ਬਹੁਤ ਮੋਹ ਹੈ। | मुझे अपना गाँव बहुत अच्छा लगता है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Today a new child came to school. | ਸਾਡੀ ਜਮਾਤ ਵਿੱਚ ਇੱਕ ਮੁੰਡਾ ਪਹਿਲੀ ਵਾਰ ਆਇਆ। | आज स्कूल में एक नया बच्चा आया। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | He was sitting alone. | ਉਸ ਦੇ ਕੋਲ ਕੋਈ ਨਹੀਂ ਸੀ। | वह अकेला बैठा था। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | He smiled. | ਉਸ ਦੇ ਚਿਹਰੇ ਤੇ ਖ਼ੁਸ਼ੀ ਆ ਗਈ। | वह मुस्कुरा दिया। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Now we are close friends. | ਅੱਜਕੱਲ੍ਹ ਸਾਡੀ ਗੂੜ੍ਹੀ ਯਾਰੀ ਹੈ। | अब हम पक्के दोस्त हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Grandmother has a little garden. | ਪਿਤਾ ਜੀ ਦੀ ਮਾਤਾ ਨੇ ਥੋੜ੍ਹੀ ਜਿਹੀ ਥਾਂ ਵਿੱਚ ਬੂਟੇ ਲਾਏ ਹਨ। | दादी जी की एक छोटी बगीची है। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | It has red and yellow flowers. | ਉੱਥੇ ਟਮਾਟਰ ਅਤੇ ਸਰ੍ਹੋਂ ਦੇ ਰੰਗ ਵਰਗਾ ਬਹੁਤ ਕੁਝ ਖਿੜਿਆ ਹੈ। | उसमें लाल और पीले फूल हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Every morning she waters the plants. | ਰੋਜ਼ ਦਿਨ ਚੜ੍ਹਦੇ ਉਹ ਪੌਦਿਆਂ ਨੂੰ ਸਿੰਜਦੇ ਹਨ। | हर सुबह वे पौधों को पानी देती हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Butterflies fly over the flowers. | ਰੰਗ-ਬਰੰਗੇ ਖੰਭਾਂ ਵਾਲੇ ਜੀਵ ਖਿੜੇ ਬੂਟਿਆਂ ਉੱਪਰ ਮੰਡਰਾਉਂਦੇ ਹਨ। | तितलियाँ फूलों पर उड़ती हैं। |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Grandmother says, "With patience every plant grows." | ਉਹ ਆਖਦੇ ਹਨ ਕਿ ਕਾਹਲੀ ਨਾ ਕਰੋ, ਪੌਦਾ ਹੌਲੀ-ਹੌਲੀ ਵੱਡਾ ਹੁੰਦਾ ਹੈ। | दादी जी कहती हैं, "सब्र से हर पौधा बढ़ता है।" |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | member (of a family) | ਘਰ ਦਾ ਇੱਕ ਮੈਂਬਰ | (घर का) सदस्य |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | tasty | ਖਾਣ ਵਿੱਚ ਚੰਗੀ, ਮਜ਼ੇਦਾਰ | स्वादिष्ट |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | little, younger (for a girl) | ਉਮਰ ਜਾਂ ਕੱਦ ਵਿੱਚ ਘੱਟ | छोटी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | with | ਇਕੱਠੇ, ਸਾਥ ਵਿੱਚ | साथ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | all | ਸਭ, ਕੋਈ ਨਾ ਛੱਡ ਕੇ | सब, सारे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | one another | ਆਪਸ ਵਿੱਚ | एक दूसरे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | in the morning | ਦਿਨ ਚੜ੍ਹਦੇ | सुबह, सवेरे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | walk | ਪੈਰੀਂ ਚੱਲਦੇ | टहलते, चलते |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | makes | ਤਿਆਰ ਕਰਦੀ | बनाती |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | plays | ਮਨ ਪਰਚਾਉਂਦੀ | खेलती |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | our | ਅਸੀਂ ਜਿਸ ਦੇ ਮਾਲਕ ਹਾਂ, ਆਪਣੇ | हमारे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | in | ਅੰਦਰ | में |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | has risen | ਉੱਪਰ ਆ ਗਿਆ | चढ़ गया, निकल आया |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | sparrows | ਚੀਂ-ਚੀਂ ਕਰਨ ਵਾਲੇ ਛੋਟੇ ਪੰਛੀ | चिड़ियाँ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | are singing | ਸੁਰ ਵਿੱਚ ਬੋਲ ਰਹੀਆਂ | गा रही |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | after getting up | ਜਾਗ ਕੇ, ਖੜ੍ਹੇ ਹੋ ਕੇ | उठकर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | wash | ਪਾਣੀ ਨਾਲ ਸਾਫ਼ ਕਰਦਾ | धोता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | then | ਉਸ ਤੋਂ ਬਾਅਦ | फिर, तब |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | for | ਵਾਸਤੇ | के लिए |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | ready | ਜੋ ਜਾਣ ਜਾਂ ਵਰਤਣ ਜੋਗਾ ਹੋ ਗਿਆ | तैयार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | Sunday | ਸ਼ਨਿੱਚਰਵਾਰ ਤੋਂ ਅਗਲਾ ਦਿਨ | रविवार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | there | ਉਸ ਥਾਂ | वहाँ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | all, everyone | ਸਾਰੇ ਲੋਕ | सब, सभी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | is made | ਤਿਆਰ ਹੁੰਦਾ | बनता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | someone | ਇੱਕ ਜਣਾ, ਜਿਸ ਦਾ ਨਾਮ ਨਹੀਂ ਦੱਸਿਆ | कोई |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cooks | ਅੱਗ ਉੱਤੇ ਤਿਆਰ ਕਰਦਾ, ਰਿੰਨ੍ਹਦਾ | पकाता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | dishes | ਬਰਤਨ | बर्तन (बहुत से) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | people | ਬਹੁਤ ਸਾਰੇ ਬੰਦੇ, ਜਣੇ | लोग |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | row of people sitting to eat | ਖਾਣ ਲਈ ਬੈਠੇ ਲੋਕਾਂ ਦੀ ਕਤਾਰ | पंगत (खाने के लिए बैठी कतार) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | together | ਇੱਕ ਦੂਜੇ ਨਾਲ, ਰਲ ਕੇ | इकट्ठे, साथ-साथ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | mind, heart | ਦਿਲ, ਅੰਦਰਲੀ ਸੋਚ | मन |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | black, dark | ਕੋਲੇ ਦੇ ਰੰਗ ਵਰਗੇ | काले |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | came | ਪਹੁੰਚ ਗਏ | आ गए, आया |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | cool, cold | ਜੋ ਗਰਮ ਨਾ ਹੋਵੇ | ठंडी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | began to blow | ਵਗਣੀ ਸ਼ੁਰੂ ਹੋਈ | चलने लगी |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | hard, with force | ਬਹੁਤ ਤੇਜ਼ੀ ਨਾਲ | ज़ोर से |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | began to fall | ਵਰ੍ਹਨਾ ਸ਼ੁਰੂ ਹੋਇਆ | होने लगा, पड़ने लगा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | boats | ਬੇੜੀਆਂ | नावें |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | dances | ਪੈਲ ਪਾਉਂਦਾ, ਝੂਮਦਾ | नाचता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | and | ਤੇ | और |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | went | ਤੁਰ ਕੇ ਪਹੁੰਚੇ | गए |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | bananas | ਲੰਮੇ ਪੀਲੇ ਫਲ | केले |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | took, bought | ਮੁੱਲ ਦੇ ਕੇ ਆਪਣੇ ਕੀਤੇ, ਖ਼ਰੀਦੇ | लिए, ख़रीदे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | shopkeeper | ਹੱਟੀ ਵਾਲਾ, ਸੌਦਾ ਵੇਚਣ ਵਾਲਾ | दुकानदार |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | asked | ਸਵਾਲ ਕੀਤਾ | पूछा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | more, else | ਇਸ ਤੋਂ ਇਲਾਵਾ, ਵੱਧ | और |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | something | ਕੋਈ ਚੀਜ਼ | कुछ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | said | ਆਖਿਆ | कहा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | no | ਨਾਂਹ | नहीं |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | thank you | ਸ਼ੁਕਰੀਆ | धन्यवाद |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | ate | ਛਕੇ | खाए |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | on the bank | ਪਾਣੀ ਦੇ ਕੋਲ, ਕਿਨਾਰੇ | किनारे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | all around | ਚਾਰੇ ਪਾਸੇ | चारों ओर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | farmer | ਖੇਤੀ ਕਰਨ ਵਾਲਾ, ਵਾਹੀਵਾਨ | किसान |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | fields | ਫ਼ਸਲ ਵਾਲੀਆਂ ਥਾਵਾਂ, ਪੈਲੀਆਂ | खेतों |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | work | ਮਿਹਨਤ, ਕਿਰਤ | काम |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | elders | ਵੱਡੀ ਉਮਰ ਦੇ ਲੋਕ | बुज़ुर्ग |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | under | ਉੱਪਰ ਦਾ ਉਲਟ | नीचे (किसी चीज़ के) |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | talk, chat | ਬਾਤਾਂ, ਗੱਲਬਾਤ | बातें |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | my own | ਜੋ ਮੇਰਾ ਹੈ | अपना |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | like | ਮਨ ਨੂੰ ਭਾਉਂਦਾ | अच्छा लगता |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | new | ਪੁਰਾਣੇ ਦਾ ਉਲਟ | नया |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | alone | ਜਿਸ ਦੇ ਨਾਲ ਕੋਈ ਨਾ ਹੋਵੇ | अकेला |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | was sitting | ਖੜ੍ਹਾ ਨਹੀਂ ਸੀ, ਟਿਕਿਆ ਹੋਇਆ ਸੀ | बैठा था |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | will you play | ਕੀ ਰਲ ਕੇ ਮਨ ਪਰਚਾਵੋਗੇ? | खेलोगे |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | smiled | ਬੁੱਲ੍ਹਾਂ ਵਿੱਚ ਹੱਸਿਆ | मुस्कुरा दिया |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | now | ਇਸ ਵੇਲੇ | अब |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | firm, close | ਗੂੜ੍ਹੇ, ਨਾ ਟੁੱਟਣ ਵਾਲੇ | पक्के |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | small garden | ਫੁੱਲਾਂ ਵਾਲੀ ਛੋਟੀ ਥਾਂ | बगीची |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | in it | ਉਹਦੇ ਅੰਦਰ | उसमें |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | every | ਸਾਰਿਆਂ ਵਿੱਚੋਂ ਇੱਕ-ਇੱਕ | हर |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | plants | ਪੌਦਿਆਂ | पौधों |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | give | ਹੱਥੋਂ ਦੂਜੇ ਨੂੰ ਫੜਾਉਂਦੇ; ਇੱਥੇ: ਪਾਉਂਦੇ | देते |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | butterflies | ਰੰਗ-ਬਰੰਗੇ ਖੰਭਾਂ ਵਾਲੇ ਉੱਡਦੇ ਜੀਵ | तितलियाँ |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | flowers | ਬੂਟਿਆਂ ਉੱਤੇ ਖਿੜੇ, ਜਿਵੇਂ ਗੁਲਾਬ | फूलों |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | say | ਆਖਦੇ | कहते |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | patience | ਕਾਹਲੀ ਨਾ ਕਰਨਾ, ਧੀਰਜ | सब्र |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | plant | ਪੌਦਾ | पौधा |
| src/learn/lessonText.ts: what a word, sentence or line of a lesson means (the Punjabi describes it and must not hold the word itself) (NEW DRAFT) | grows | ਵੱਡਾ ਹੁੰਦਾ | बढ़ता |

## Listening screens: drafts for a native reader (517)

Radio, Kirtan library, Listen, Katha, Videos, downloads (Saved for offline), the player and Sing. Every line is a DRAFT written on 24 Dec 2026, NOT read by a native speaker. They are in src/listen/words.ts and show only with feat_chrome_i18n on and Punjabi or Hindi as the app language. No Gurbani, BaniDB text or person's name is in them. When a line is checked, correct it in src/listen/words.ts and run this script again.

| English | Punjabi draft | Hindi draft | Status |
|---|---|---|---|
| its own page | ਇਸ ਦਾ ਆਪਣਾ ਪੰਨਾ | इसका अपना पेज | draft, needs a native reader |
| Not available now | ਹੁਣ ਉਪਲਬਧ ਨਹੀਂ | अभी उपलब्ध नहीं | draft, needs a native reader |
| This station is not live right now. It is offered again in an hour. | ਇਹ ਸਟੇਸ਼ਨ ਇਸ ਵੇਲੇ ਲਾਈਵ ਨਹੀਂ ਹੈ। ਇੱਕ ਘੰਟੇ ਬਾਅਦ ਇਹ ਫਿਰ ਦਿਖਾਇਆ ਜਾਵੇਗਾ। | यह स्टेशन अभी लाइव नहीं है। एक घंटे बाद यह फिर दिखाया जाएगा। | draft, needs a native reader |
| Less | ਘੱਟ | कम | draft, needs a native reader |
| More player controls | ਪਲੇਅਰ ਦੇ ਹੋਰ ਕੰਟਰੋਲ | प्लेयर के और नियंत्रण | draft, needs a native reader |
| Fewer player controls | ਪਲੇਅਰ ਦੇ ਘੱਟ ਕੰਟਰੋਲ | प्लेयर के कम नियंत्रण | draft, needs a native reader |
| Open the page it came from | ਉਹ ਪੰਨਾ ਖੋਲ੍ਹੋ ਜਿੱਥੋਂ ਇਹ ਚਲਾਇਆ | वह पेज खोलें जहाँ से यह चलाया | draft, needs a native reader |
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
| Katha recordings | ਕਥਾ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ | कथा की रिकॉर्डिंग | draft, needs a native reader |
| Show all {n} parts | ਸਾਰੇ {n} ਭਾਗ ਦਿਖਾਓ | सभी {n} भाग दिखाएँ | draft, needs a native reader |
| Parts listed here: {n}. The source may have more. | ਇੱਥੇ ਦਿੱਤੇ ਭਾਗ: {n}। ਸਰੋਤ ਕੋਲ ਹੋਰ ਵੀ ਹੋ ਸਕਦੇ ਹਨ। | यहाँ दिए गए भाग: {n}। स्रोत के पास और भी हो सकते हैं। | draft, needs a native reader |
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

### Drafts for a native reader: Learn Gurmukhi and its games, Baby names, Gurus, Sakhis, History (516)

Written in src/chrome/learnArea.ts and shown while `feat_chrome_i18n` is on. Every line is a DRAFT for a native reader: none has been checked by a Punjabi or Hindi speaker. No Gurbani, BaniDB text or person's name is in it. "Screen" is the file the words are grouped under; the words may also show in the pieces that screen uses.

| Screen | English | Punjabi draft | Hindi draft |
|---|---|---|---|
| app/learn/index.tsx | Who is learning? | ਕੌਣ ਸਿੱਖ ਰਿਹਾ ਹੈ? | कौन सीख रहा है? |
| app/learn/index.tsx | The levels are the same for everyone; this changes text size, pace and hints. It is kept on this phone unless you save online, needs no account, and you can change it any time. | ਪੱਧਰ ਸਾਰਿਆਂ ਲਈ ਇੱਕੋ ਜਿਹੇ ਹਨ; ਇਸ ਨਾਲ ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ, ਰਫ਼ਤਾਰ ਅਤੇ ਸੰਕੇਤ ਬਦਲਦੇ ਹਨ। ਇਹ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ, ਖਾਤੇ ਦੀ ਲੋੜ ਨਹੀਂ, ਅਤੇ ਤੁਸੀਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ। | स्तर सबके लिए एक जैसे हैं; इससे अक्षरों का आकार, गति और संकेत बदलते हैं। यह इसी फ़ोन में रहता है, जब तक आप ऑनलाइन न सहेजें, खाते की ज़रूरत नहीं, और आप इसे कभी भी बदल सकते हैं। |
| app/learn/index.tsx | Or start with the letters | ਜਾਂ ਅੱਖਰਾਂ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ | या अक्षरों से शुरू करें |
| app/learn/index.tsx | Step {n} of {total}: {title} | {total} ਵਿੱਚੋਂ ਕਦਮ {n}: {title} | {total} में से कदम {n}: {title} |
| app/learn/index.tsx | Learn to read Gurmukhi one small step at a time, from the first letter to the Mool Mantar. The practice levels below open as you pass each part. | ਪਹਿਲੇ ਅੱਖਰ ਤੋਂ ਮੂਲ ਮੰਤਰ ਤੱਕ, ਇੱਕ-ਇੱਕ ਛੋਟਾ ਕਦਮ ਕਰਕੇ ਗੁਰਮੁਖੀ ਪੜ੍ਹਨੀ ਸਿੱਖੋ। ਹੇਠਾਂ ਅਭਿਆਸ ਦੇ ਪੱਧਰ ਹਰ ਹਿੱਸਾ ਪਾਸ ਕਰਨ ਨਾਲ ਖੁੱਲ੍ਹਦੇ ਜਾਂਦੇ ਹਨ। | पहले अक्षर से मूल मंत्र तक, एक-एक छोटा कदम करके गुरमुखी पढ़ना सीखें। नीचे अभ्यास के स्तर हर हिस्सा पास करने पर खुलते जाते हैं। |
| app/learn/index.tsx | {passed} of {total} steps passed · {due} letters and words due for review | {total} ਵਿੱਚੋਂ {passed} ਕਦਮ ਪਾਸ · {due} ਅੱਖਰ ਅਤੇ ਸ਼ਬਦ ਦੁਹਰਾਉਣ ਲਈ | {total} में से {passed} कदम पास · {due} अक्षर और शब्द दोहराने के लिए |
| app/learn/index.tsx | Continue: step {n} | ਜਾਰੀ ਰੱਖੋ: ਕਦਮ {n} | जारी रखें: कदम {n} |
| app/learn/index.tsx | Start step 1 | ਕਦਮ 1 ਸ਼ੁਰੂ ਕਰੋ | कदम 1 शुरू करें |
| app/learn/index.tsx | See all the steps | ਸਾਰੇ ਕਦਮ ਵੇਖੋ | सारे कदम देखें |
| app/learn/index.tsx | Practise: Level {n}, {title} | ਅਭਿਆਸ: ਪੱਧਰ {n}, {title} | अभ्यास: स्तर {n}, {title} |
| app/learn/index.tsx | Level {n}: {title} | ਪੱਧਰ {n}: {title} | स्तर {n}: {title} |
| app/learn/index.tsx | Whenever you are ready, a short round is waiting. | ਜਦੋਂ ਵੀ ਤੁਸੀਂ ਤਿਆਰ ਹੋਵੋ, ਇੱਕ ਛੋਟਾ ਗੇੜ ਉਡੀਕ ਰਿਹਾ ਹੈ। | जब भी आप तैयार हों, एक छोटा दौर इंतज़ार कर रहा है। |
| app/learn/index.tsx | Ready to play? | ਖੇਡਣ ਲਈ ਤਿਆਰ ਹੋ? | खेलने के लिए तैयार हो? |
| app/learn/index.tsx | A short round a day keeps it fresh. | ਰੋਜ਼ ਇੱਕ ਛੋਟਾ ਗੇੜ ਯਾਦ ਨੂੰ ਤਾਜ਼ਾ ਰੱਖਦਾ ਹੈ। | रोज़ एक छोटा दौर याद को ताज़ा रखता है। |
| app/learn/index.tsx | You practised {n} today. Well done. | ਅੱਜ ਤੁਸੀਂ {n} ਦਾ ਅਭਿਆਸ ਕੀਤਾ। ਬਹੁਤ ਵਧੀਆ। | आज आपने {n} का अभ्यास किया। बहुत बढ़िया। |
| app/learn/index.tsx | {right} of {answered} right today. Nice work. | ਅੱਜ {answered} ਵਿੱਚੋਂ {right} ਸਹੀ। ਵਧੀਆ ਕੰਮ। | आज {answered} में से {right} सही। अच्छा काम। |
| app/learn/index.tsx | {answered} answered today · {due} due for review | ਅੱਜ {answered} ਦੇ ਜਵਾਬ ਦਿੱਤੇ · {due} ਦੁਹਰਾਉਣ ਲਈ | आज {answered} के जवाब दिए · {due} दोहराने के लिए |
| app/learn/index.tsx | 1 day of practice in a row | ਲਗਾਤਾਰ 1 ਦਿਨ ਦਾ ਅਭਿਆਸ | लगातार 1 दिन का अभ्यास |
| app/learn/index.tsx | {n} days of practice in a row | ਲਗਾਤਾਰ {n} ਦਿਨਾਂ ਦਾ ਅਭਿਆਸ | लगातार {n} दिनों का अभ्यास |
| app/learn/index.tsx | Start your streak today | ਅੱਜ ਤੋਂ ਲਗਾਤਾਰ ਅਭਿਆਸ ਸ਼ੁਰੂ ਕਰੋ | आज से लगातार अभ्यास शुरू करें |
| app/learn/index.tsx | . One missed day was forgiven. Two in a row end the streak. | । ਇੱਕ ਖੁੰਝਿਆ ਦਿਨ ਮਾਫ਼ ਕੀਤਾ ਗਿਆ। ਲਗਾਤਾਰ ਦੋ ਦਿਨ ਖੁੰਝਣ ਨਾਲ ਲੜੀ ਟੁੱਟ ਜਾਂਦੀ ਹੈ। | । एक छूटा दिन माफ़ किया गया। लगातार दो दिन छूटने पर सिलसिला टूट जाता है। |
| app/learn/index.tsx | Continue: Level {n} | ਜਾਰੀ ਰੱਖੋ: ਪੱਧਰ {n} | जारी रखें: स्तर {n} |
| app/learn/index.tsx | Already read some Gurmukhi? | ਕੀ ਤੁਸੀਂ ਪਹਿਲਾਂ ਹੀ ਕੁਝ ਗੁਰਮੁਖੀ ਪੜ੍ਹ ਲੈਂਦੇ ਹੋ? | क्या आप पहले से कुछ गुरमुखी पढ़ लेते हैं? |
| app/learn/index.tsx | A short check (about 12 questions) opens the practice levels you are ready for. The steps above still start where you are. | ਇੱਕ ਛੋਟੀ ਜਾਂਚ (ਲਗਭਗ 12 ਸਵਾਲ) ਉਹ ਅਭਿਆਸ ਪੱਧਰ ਖੋਲ੍ਹਦੀ ਹੈ ਜਿਨ੍ਹਾਂ ਲਈ ਤੁਸੀਂ ਤਿਆਰ ਹੋ। ਉੱਪਰਲੇ ਕਦਮ ਫਿਰ ਵੀ ਉੱਥੋਂ ਹੀ ਸ਼ੁਰੂ ਹੁੰਦੇ ਹਨ ਜਿੱਥੇ ਤੁਸੀਂ ਹੋ। | एक छोटी जाँच (लगभग 12 सवाल) वे अभ्यास स्तर खोलती है जिनके लिए आप तैयार हैं। ऊपर के कदम फिर भी वहीं से शुरू होते हैं जहाँ आप हैं। |
| app/learn/index.tsx | Take the short check | ਛੋਟੀ ਜਾਂਚ ਕਰੋ | छोटी जाँच करें |
| app/learn/index.tsx | New here? | ਇੱਥੇ ਨਵੇਂ ਹੋ? | यहाँ नए हैं? |
| app/learn/index.tsx | Take a short check (about 12 questions) to find your level, or simply start at Level 1. Earlier levels always stay open. | ਆਪਣਾ ਪੱਧਰ ਲੱਭਣ ਲਈ ਇੱਕ ਛੋਟੀ ਜਾਂਚ (ਲਗਭਗ 12 ਸਵਾਲ) ਕਰੋ, ਜਾਂ ਸਿੱਧਾ ਪੱਧਰ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਪਹਿਲੇ ਪੱਧਰ ਹਮੇਸ਼ਾ ਖੁੱਲ੍ਹੇ ਰਹਿੰਦੇ ਹਨ। | अपना स्तर जानने के लिए एक छोटी जाँच (लगभग 12 सवाल) करें, या सीधे स्तर 1 से शुरू करें। पहले के स्तर हमेशा खुले रहते हैं। |
| app/learn/index.tsx | Start at Level 1 | ਪੱਧਰ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ | स्तर 1 से शुरू करें |
| app/learn/index.tsx | Practice levels | ਅਭਿਆਸ ਦੇ ਪੱਧਰ | अभ्यास के स्तर |
| app/learn/index.tsx | Your levels | ਤੁਹਾਡੇ ਪੱਧਰ | आपके स्तर |
| app/learn/index.tsx | Games that practise what the steps teach. Levels 2 to 5 open when you pass that part of the steps; every level also opens at 80% in the level before. | ਖੇਡਾਂ ਜੋ ਕਦਮਾਂ ਵਿੱਚ ਸਿਖਾਈ ਗੱਲ ਦਾ ਅਭਿਆਸ ਕਰਵਾਉਂਦੀਆਂ ਹਨ। ਪੱਧਰ 2 ਤੋਂ 5 ਕਦਮਾਂ ਦਾ ਉਹ ਹਿੱਸਾ ਪਾਸ ਕਰਨ ਨਾਲ ਖੁੱਲ੍ਹਦੇ ਹਨ; ਹਰ ਪੱਧਰ ਪਿਛਲੇ ਪੱਧਰ ਵਿੱਚ 80% ਹੋਣ ਨਾਲ ਵੀ ਖੁੱਲ੍ਹਦਾ ਹੈ। | खेल जो कदमों में सिखाई बात का अभ्यास कराते हैं। स्तर 2 से 5 कदमों का वह हिस्सा पास करने पर खुलते हैं; हर स्तर पिछले स्तर में 80% होने पर भी खुलता है। |
| app/learn/index.tsx | Opens with the steps, or at 80% in level {n} | ਕਦਮਾਂ ਨਾਲ ਖੁੱਲ੍ਹਦਾ ਹੈ, ਜਾਂ ਪੱਧਰ {n} ਵਿੱਚ 80% ਹੋਣ ਨਾਲ | कदमों से खुलता है, या स्तर {n} में 80% होने पर |
| app/learn/index.tsx | Opens at 80% in level {n} | ਪੱਧਰ {n} ਵਿੱਚ 80% ਹੋਣ ਨਾਲ ਖੁੱਲ੍ਹਦਾ ਹੈ | स्तर {n} में 80% होने पर खुलता है |
| app/learn/index.tsx | Level {n}, {title}. {percent} percent mastered | ਪੱਧਰ {n}, {title}। {percent} ਪ੍ਰਤੀਸ਼ਤ ਪੱਕਾ | स्तर {n}, {title}। {percent} प्रतिशत पक्का |
| app/learn/index.tsx | Level {n}, {title}. Locked. Pass that part of the steps, or reach 80 percent in level {before}, to open it. | ਪੱਧਰ {n}, {title}। ਬੰਦ। ਇਸ ਨੂੰ ਖੋਲ੍ਹਣ ਲਈ ਕਦਮਾਂ ਦਾ ਉਹ ਹਿੱਸਾ ਪਾਸ ਕਰੋ, ਜਾਂ ਪੱਧਰ {before} ਵਿੱਚ 80 ਪ੍ਰਤੀਸ਼ਤ ਤੱਕ ਪਹੁੰਚੋ। | स्तर {n}, {title}। बंद। इसे खोलने के लिए कदमों का वह हिस्सा पास करें, या स्तर {before} में 80 प्रतिशत तक पहुँचें। |
| app/learn/index.tsx | Level {n}, {title}. Locked. Reach 80 percent in level {before} to open it. | ਪੱਧਰ {n}, {title}। ਬੰਦ। ਇਸ ਨੂੰ ਖੋਲ੍ਹਣ ਲਈ ਪੱਧਰ {before} ਵਿੱਚ 80 ਪ੍ਰਤੀਸ਼ਤ ਤੱਕ ਪਹੁੰਚੋ। | स्तर {n}, {title}। बंद। इसे खोलने के लिए स्तर {before} में 80 प्रतिशत तक पहुँचें। |
| app/learn/index.tsx | Games | ਖੇਡਾਂ | खेल |
| app/learn/index.tsx | Every game changes by itself: harder when you do well, easier when it is tricky. | ਹਰ ਖੇਡ ਆਪਣੇ ਆਪ ਬਦਲਦੀ ਹੈ: ਜਦੋਂ ਤੁਸੀਂ ਚੰਗਾ ਕਰਦੇ ਹੋ ਤਾਂ ਔਖੀ, ਜਦੋਂ ਮੁਸ਼ਕਲ ਲੱਗੇ ਤਾਂ ਸੌਖੀ। | हर खेल अपने आप बदलता है: जब आप अच्छा करते हैं तो कठिन, जब मुश्किल लगे तो आसान। |
| app/learn/index.tsx | Learner and game settings | ਸਿੱਖਣ ਵਾਲਾ ਅਤੇ ਖੇਡ ਦੀਆਂ ਸੈਟਿੰਗਾਂ | सीखने वाला और खेल की सेटिंग्स |
| app/learn/index.tsx | Learner and game settings. Learner: {age}. Open | ਸਿੱਖਣ ਵਾਲਾ ਅਤੇ ਖੇਡ ਦੀਆਂ ਸੈਟਿੰਗਾਂ। ਸਿੱਖਣ ਵਾਲਾ: {age}। ਖੋਲ੍ਹੋ | सीखने वाला और खेल की सेटिंग्स। सीखने वाला: {age}। खोलें |
| app/learn/index.tsx | Learner and game settings. Learner: {age}. Close | ਸਿੱਖਣ ਵਾਲਾ ਅਤੇ ਖੇਡ ਦੀਆਂ ਸੈਟਿੰਗਾਂ। ਸਿੱਖਣ ਵਾਲਾ: {age}। ਬੰਦ ਕਰੋ | सीखने वाला और खेल की सेटिंग्स। सीखने वाला: {age}। बंद करें |
| app/learn/index.tsx | {age} · Easy mode on | {age} · ਸੌਖਾ ਢੰਗ ਚਾਲੂ | {age} · आसान मोड चालू |
| app/learn/index.tsx | {age} · Easy mode off | {age} · ਸੌਖਾ ਢੰਗ ਬੰਦ | {age} · आसान मोड बंद |
| app/learn/index.tsx | Learner: {age}. Close | ਸਿੱਖਣ ਵਾਲਾ: {age}। ਬੰਦ ਕਰੋ | सीखने वाला: {age}। बंद करें |
| app/learn/index.tsx | Learner: {age}. Change | ਸਿੱਖਣ ਵਾਲਾ: {age}। ਬਦਲੋ | सीखने वाला: {age}। बदलें |
| app/learn/index.tsx | Learner | ਸਿੱਖਣ ਵਾਲਾ | सीखने वाला |
| app/learn/index.tsx | Change | ਬਦਲੋ | बदलें |
| app/learn/index.tsx | Easy mode | ਸੌਖਾ ਢੰਗ | आसान मोड |
| app/learn/index.tsx | Fewer bubbles, and a hint after the first try | ਘੱਟ ਬੁਲਬੁਲੇ, ਅਤੇ ਪਹਿਲੀ ਕੋਸ਼ਿਸ਼ ਤੋਂ ਬਾਅਦ ਇੱਕ ਸੰਕੇਤ | कम बुलबुले, और पहली कोशिश के बाद एक संकेत |
| app/learn/index.tsx | Calm motion | ਸ਼ਾਂਤ ਹਿਲਜੁਲ | शांत हलचल |
| app/learn/index.tsx | Bubbles stay still (also on when your phone asks for reduced motion) | ਬੁਲਬੁਲੇ ਟਿਕੇ ਰਹਿੰਦੇ ਹਨ (ਜਦੋਂ ਤੁਹਾਡਾ ਫ਼ੋਨ ਘੱਟ ਹਿਲਜੁਲ ਮੰਗੇ ਤਾਂ ਵੀ ਚਾਲੂ) | बुलबुले स्थिर रहते हैं (जब आपका फ़ोन कम हलचल माँगे तब भी चालू) |
| app/learn/index.tsx | Stopwatch | ਸਟਾਪਵਾਚ | स्टॉपवॉच |
| app/learn/index.tsx | Shows how long a round takes. Nothing ever runs out. | ਦਿਖਾਉਂਦੀ ਹੈ ਕਿ ਇੱਕ ਗੇੜ ਵਿੱਚ ਕਿੰਨਾ ਸਮਾਂ ਲੱਗਦਾ ਹੈ। ਕਦੇ ਵੀ ਸਮਾਂ ਖ਼ਤਮ ਨਹੀਂ ਹੁੰਦਾ। | दिखाती है कि एक दौर में कितना समय लगता है। कभी भी समय ख़त्म नहीं होता। |
| app/learn/index.tsx | Record the letters. For the person the owner chose; needs a recorder code. | ਅੱਖਰ ਰਿਕਾਰਡ ਕਰੋ। ਉਸ ਵਿਅਕਤੀ ਲਈ ਜਿਸ ਨੂੰ ਮਾਲਕ ਨੇ ਚੁਣਿਆ; ਰਿਕਾਰਡਰ ਕੋਡ ਚਾਹੀਦਾ ਹੈ। | अक्षर रिकॉर्ड करें। उस व्यक्ति के लिए जिसे मालिक ने चुना; रिकॉर्डर कोड चाहिए। |
| app/learn/index.tsx | Record the letters | ਅੱਖਰ ਰਿਕਾਰਡ ਕਰੋ | अक्षर रिकॉर्ड करें |
| app/learn/index.tsx | For the person the owner chose to record the sounds (needs a recorder code) | ਉਸ ਵਿਅਕਤੀ ਲਈ ਜਿਸ ਨੂੰ ਮਾਲਕ ਨੇ ਆਵਾਜ਼ਾਂ ਰਿਕਾਰਡ ਕਰਨ ਲਈ ਚੁਣਿਆ (ਰਿਕਾਰਡਰ ਕੋਡ ਚਾਹੀਦਾ ਹੈ) | उस व्यक्ति के लिए जिसे मालिक ने आवाज़ें रिकॉर्ड करने के लिए चुना (रिकॉर्डर कोड चाहिए) |
| app/learn/index.tsx | Take the placement check | ਪੱਧਰ ਦੀ ਜਾਂਚ ਕਰੋ | स्तर की जाँच करें |
| app/learn/index.tsx | Take the placement check (last result: Level {n}) | ਪੱਧਰ ਦੀ ਜਾਂਚ ਕਰੋ (ਪਿਛਲਾ ਨਤੀਜਾ: ਪੱਧਰ {n}) | स्तर की जाँच करें (पिछला नतीजा: स्तर {n}) |
| app/learn/index.tsx | Clear the game progress on this phone? Levels go back to Level {n}, because the steps you passed keep their levels open. To clear the steps too, use Clear steps on the steps page. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਖੇਡਾਂ ਦੀ ਤਰੱਕੀ ਮਿਟਾਉਣੀ ਹੈ? ਪੱਧਰ ਵਾਪਸ ਪੱਧਰ {n} ਤੇ ਆ ਜਾਣਗੇ, ਕਿਉਂਕਿ ਪਾਸ ਕੀਤੇ ਕਦਮ ਆਪਣੇ ਪੱਧਰ ਖੁੱਲ੍ਹੇ ਰੱਖਦੇ ਹਨ। ਕਦਮ ਵੀ ਮਿਟਾਉਣ ਲਈ, ਕਦਮਾਂ ਵਾਲੇ ਪੰਨੇ ਤੇ ਕਦਮ ਮਿਟਾਓ ਵਰਤੋ। | क्या इस फ़ोन से खेलों की प्रगति मिटानी है? स्तर वापस स्तर {n} पर आ जाएँगे, क्योंकि पास किए कदम अपने स्तर खुले रखते हैं। कदम भी मिटाने के लिए, कदमों वाले पेज पर कदम मिटाएँ इस्तेमाल करें। |
| app/learn/index.tsx | Clear all Learn Gurmukhi / Punjabi progress on this phone? Levels go back to Level 1. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖਣ ਦੀ ਸਾਰੀ ਤਰੱਕੀ ਮਿਟਾਉਣੀ ਹੈ? ਪੱਧਰ ਵਾਪਸ ਪੱਧਰ 1 ਤੇ ਆ ਜਾਣਗੇ। | क्या इस फ़ोन से गुरमुखी / पंजाबी सीखने की सारी प्रगति मिटानी है? स्तर वापस स्तर 1 पर आ जाएँगे। |
| app/learn/index.tsx | Clear progress | ਤਰੱਕੀ ਮਿਟਾਓ | प्रगति मिटाएँ |
| app/learn/index.tsx | Keep it | ਰਹਿਣ ਦਿਓ | रहने दें |
| app/learn/index.tsx | Clear my progress | ਮੇਰੀ ਤਰੱਕੀ ਮਿਟਾਓ | मेरी प्रगति मिटाएँ |
| app/learn/index.tsx | Learn Gurmukhi / Punjabi is not switched on yet. | ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ। | गुरमुखी / पंजाबी सीखें अभी चालू नहीं है। |
| app/learn/index.tsx | Little learners | ਨੰਨ੍ਹੇ ਸਿਖਿਆਰਥੀ | नन्हे सीखने वाले |
| app/learn/index.tsx | Ages 4 to 7 | ਉਮਰ 4 ਤੋਂ 7 | उम्र 4 से 7 |
| app/learn/index.tsx | Big letters, short rounds, a few large bubbles | ਵੱਡੇ ਅੱਖਰ, ਛੋਟੇ ਗੇੜ, ਕੁਝ ਵੱਡੇ ਬੁਲਬੁਲੇ | बड़े अक्षर, छोटे दौर, कुछ बड़े बुलबुले |
| app/learn/index.tsx | Kids | ਬੱਚੇ | बच्चे |
| app/learn/index.tsx | Ages 8 to 12 | ਉਮਰ 8 ਤੋਂ 12 | उम्र 8 से 12 |
| app/learn/index.tsx | Bubble games with hints | ਸੰਕੇਤਾਂ ਵਾਲੀਆਂ ਬੁਲਬੁਲਾ ਖੇਡਾਂ | संकेतों वाले बुलबुला खेल |
| app/learn/index.tsx | Teens | ਨੌਜਵਾਨ | किशोर |
| app/learn/index.tsx | Ages 13 to 17 | ਉਮਰ 13 ਤੋਂ 17 | उम्र 13 से 17 |
| app/learn/index.tsx | Quicker rounds, more words and sentences | ਤੇਜ਼ ਗੇੜ, ਵੱਧ ਸ਼ਬਦ ਅਤੇ ਵਾਕ | तेज़ दौर, ज़्यादा शब्द और वाक्य |
| app/learn/index.tsx | Adults | ਵੱਡੇ | वयस्क |
| app/learn/index.tsx | Ages 18 to 59 | ਉਮਰ 18 ਤੋਂ 59 | उम्र 18 से 59 |
| app/learn/index.tsx | Clear lessons at your own pace | ਆਪਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਸਾਫ਼ ਪਾਠ | अपनी गति से साफ़ पाठ |
| app/learn/index.tsx | Seniors | ਬਜ਼ੁਰਗ | बुज़ुर्ग |
| app/learn/index.tsx | Ages 60 and over | ਉਮਰ 60 ਅਤੇ ਵੱਧ | उम्र 60 और ऊपर |
| app/learn/index.tsx | Largest text, high contrast, slow and calm, never a timer | ਸਭ ਤੋਂ ਵੱਡੇ ਅੱਖਰ, ਗੂੜ੍ਹਾ ਫ਼ਰਕ, ਹੌਲੀ ਅਤੇ ਸ਼ਾਂਤ, ਕਦੇ ਟਾਈਮਰ ਨਹੀਂ | सबसे बड़े अक्षर, गहरा अंतर, धीमा और शांत, कभी टाइमर नहीं |
| app/learn/index.tsx | Sounds | ਧੁਨੀਆਂ | ध्वनियाँ |
| app/learn/index.tsx | Letters | ਅੱਖਰ | अक्षर |
| app/learn/index.tsx | Vowel signs | ਲਗਾਂ ਮਾਤਰਾਂ | मात्राएँ |
| app/learn/index.tsx | Special signs | ਖ਼ਾਸ ਚਿੰਨ੍ਹ | विशेष चिह्न |
| app/learn/index.tsx | Words | ਸ਼ਬਦ | शब्द |
| app/learn/index.tsx | Sentences | ਵਾਕ | वाक्य |
| app/learn/index.tsx | Writing | ਲਿਖਣਾ | लिखना |
| app/learn/index.tsx | Spelling | ਸ਼ਬਦ-ਜੋੜ | वर्तनी |
| app/learn/index.tsx | Mastery review | ਪੱਕੀ ਦੁਹਰਾਈ | पक्की दोहराई |
| app/learn/index.tsx | Letter Pop | ਅੱਖਰ ਫੋੜੋ | अक्षर फोड़ो |
| app/learn/index.tsx | Pop the bubble that matches. | ਮਿਲਦਾ ਬੁਲਬੁਲਾ ਫੋੜੋ। | मिलता हुआ बुलबुला फोड़ें। |
| app/learn/index.tsx | Word Builder | ਸ਼ਬਦ ਬਣਾਓ | शब्द बनाओ |
| app/learn/index.tsx | Tap letter bubbles in order to build a word. | ਸ਼ਬਦ ਬਣਾਉਣ ਲਈ ਅੱਖਰਾਂ ਦੇ ਬੁਲਬੁਲੇ ਤਰਤੀਬ ਨਾਲ ਦਬਾਓ। | शब्द बनाने के लिए अक्षरों के बुलबुले क्रम से दबाएँ। |
| app/learn/index.tsx | Sentence Bubbles | ਵਾਕ ਬਣਾਓ | वाक्य बनाओ |
| app/learn/index.tsx | Tap word bubbles in order to make a sentence. | ਵਾਕ ਬਣਾਉਣ ਲਈ ਸ਼ਬਦਾਂ ਦੇ ਬੁਲਬੁਲੇ ਤਰਤੀਬ ਨਾਲ ਦਬਾਓ। | वाक्य बनाने के लिए शब्दों के बुलबुले क्रम से दबाएँ। |
| app/learn/index.tsx | Match Pairs | ਜੋੜੇ ਮਿਲਾਓ | जोड़े मिलाओ |
| app/learn/index.tsx | Join each Gurmukhi bubble with its partner. | ਹਰ ਗੁਰਮੁਖੀ ਬੁਲਬੁਲੇ ਨੂੰ ਉਸ ਦੇ ਜੋੜੀਦਾਰ ਨਾਲ ਮਿਲਾਓ। | हर गुरमुखी बुलबुले को उसके जोड़ीदार से मिलाएँ। |
| app/learn/index.tsx | Trace It | ਉੱਤੇ ਲਿਖੋ | ऊपर लिखो |
| app/learn/index.tsx | Trace letters and words with your finger. | ਉਂਗਲ ਨਾਲ ਅੱਖਰਾਂ ਅਤੇ ਸ਼ਬਦਾਂ ਉੱਤੇ ਲਿਖੋ। | उँगली से अक्षरों और शब्दों के ऊपर लिखें। |
| app/learn/index.tsx | Sign Mixer | ਲਗਾਂ ਜੋੜੋ | मात्रा जोड़ो |
| app/learn/index.tsx | Add the vowel sign that makes the sound. | ਉਹ ਲਗ ਜੋੜੋ ਜੋ ਇਹ ਧੁਨੀ ਬਣਾਉਂਦੀ ਹੈ। | वह मात्रा जोड़ें जो यह ध्वनि बनाती है। |
| app/learn/letters.tsx | {n} of {total} learned | {total} ਵਿੱਚੋਂ {n} ਸਿੱਖੇ | {total} में से {n} सीखे |
| app/learn/letters.tsx | Best practice score: {best} / {total} | ਅਭਿਆਸ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ: {best} / {total} | अभ्यास का सबसे अच्छा स्कोर: {best} / {total} |
| app/learn/letters.tsx | No practice rounds yet. | ਅਜੇ ਕੋਈ ਅਭਿਆਸ ਗੇੜ ਨਹੀਂ। | अभी कोई अभ्यास दौर नहीं। |
| app/learn/letters.tsx | Share picture | ਤਸਵੀਰ ਸਾਂਝੀ ਕਰੋ | तस्वीर साझा करें |
| app/learn/letters.tsx | Practice | ਅਭਿਆਸ | अभ्यास |
| app/learn/letters.tsx | Sound quiz | ਆਵਾਜ਼ ਵਾਲੀ ਪ੍ਰਸ਼ਨੋਤਰੀ | आवाज़ वाली प्रश्नोत्तरी |
| app/learn/letters.tsx | Back to letters | ਅੱਖਰਾਂ ਤੇ ਵਾਪਸ | अक्षरों पर वापस |
| app/learn/letters.tsx | Tap a letter to see it large, hear how it sounds in English letters, and try some words. | ਕਿਸੇ ਅੱਖਰ ਨੂੰ ਵੱਡਾ ਵੇਖਣ, ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਉਸ ਦੀ ਧੁਨੀ ਜਾਣਨ ਅਤੇ ਕੁਝ ਸ਼ਬਦ ਅਜ਼ਮਾਉਣ ਲਈ ਉਸ ਨੂੰ ਦਬਾਓ। | किसी अक्षर को बड़ा देखने, अंग्रेज़ी अक्षरों में उसकी ध्वनि जानने और कुछ शब्द आज़माने के लिए उसे दबाएँ। |
| app/learn/letters.tsx | Tap a letter to see it large, hear how it sounds in English letters, and try some words. Audio may come in a later update. | ਕਿਸੇ ਅੱਖਰ ਨੂੰ ਵੱਡਾ ਵੇਖਣ, ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਉਸ ਦੀ ਧੁਨੀ ਜਾਣਨ ਅਤੇ ਕੁਝ ਸ਼ਬਦ ਅਜ਼ਮਾਉਣ ਲਈ ਉਸ ਨੂੰ ਦਬਾਓ। ਆਵਾਜ਼ ਕਿਸੇ ਅਗਲੇ ਅੱਪਡੇਟ ਵਿੱਚ ਆ ਸਕਦੀ ਹੈ। | किसी अक्षर को बड़ा देखने, अंग्रेज़ी अक्षरों में उसकी ध्वनि जानने और कुछ शब्द आज़माने के लिए उसे दबाएँ। आवाज़ किसी अगले अपडेट में आ सकती है। |
| app/learn/letters.tsx | Practice: {n} questions | ਅਭਿਆਸ: {n} ਸਵਾਲ | अभ्यास: {n} सवाल |
| app/learn/letters.tsx | Barakhadi: every letter with every vowel sign | ਬਾਰਾਖੜੀ: ਹਰ ਅੱਖਰ ਹਰ ਲਗ ਨਾਲ | बारहखड़ी: हर अक्षर हर मात्रा के साथ |
| app/learn/letters.tsx | Each sign is shown on ਕ. With no sign (mukta), ਕ reads "ka". | ਹਰ ਲਗ ਕ ਉੱਤੇ ਦਿਖਾਈ ਗਈ ਹੈ। ਬਿਨਾਂ ਲਗ (ਮੁਕਤਾ) ਤੋਂ ਕ ਨੂੰ "ka" ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ। | हर मात्रा ਕ पर दिखाई गई है। बिना मात्रा (मुक्ता) के ਕ को "ka" पढ़ा जाता है। |
| app/learn/letters.tsx | Letter {n} of {total} | {total} ਵਿੱਚੋਂ ਅੱਖਰ {n} | {total} में से अक्षर {n} |
| app/learn/letters.tsx | Sound: {sound} | ਧੁਨੀ: {sound} | ध्वनि: {sound} |
| app/learn/letters.tsx | Example words | ਮਿਸਾਲੀ ਸ਼ਬਦ | उदाहरण के शब्द |
| app/learn/letters.tsx | Audio for each letter may come in a later update. | ਹਰ ਅੱਖਰ ਦੀ ਆਵਾਜ਼ ਕਿਸੇ ਅਗਲੇ ਅੱਪਡੇਟ ਵਿੱਚ ਆ ਸਕਦੀ ਹੈ। | हर अक्षर की आवाज़ किसी अगले अपडेट में आ सकती है। |
| app/learn/letters.tsx | Learned (tap to undo) | ਸਿੱਖ ਲਿਆ (ਵਾਪਸ ਲੈਣ ਲਈ ਦਬਾਓ) | सीख लिया (वापस लेने के लिए दबाएँ) |
| app/learn/letters.tsx | Mark as learned | ਸਿੱਖਿਆ ਹੋਇਆ ਨਿਸ਼ਾਨ ਲਾਓ | सीखा हुआ चिह्नित करें |
| app/learn/letters.tsx | Previous letter | ਪਿਛਲਾ ਅੱਖਰ | पिछला अक्षर |
| app/learn/letters.tsx | Next letter | ਅਗਲਾ ਅੱਖਰ | अगला अक्षर |
| app/learn/letters.tsx | Every one right. Wonderful! | ਸਾਰੇ ਸਹੀ। ਕਮਾਲ! | सब सही। कमाल! |
| app/learn/letters.tsx | Lovely work. | ਬਹੁਤ ਸੋਹਣਾ ਕੰਮ। | बहुत सुंदर काम। |
| app/learn/letters.tsx | Good progress. Keep going. | ਚੰਗੀ ਤਰੱਕੀ। ਜਾਰੀ ਰੱਖੋ। | अच्छी प्रगति। जारी रखें। |
| app/learn/letters.tsx | A gentle start. Each round helps. | ਇੱਕ ਨਰਮ ਸ਼ੁਰੂਆਤ। ਹਰ ਗੇੜ ਮਦਦ ਕਰਦਾ ਹੈ। | एक हल्की शुरुआत। हर दौर मदद करता है। |
| app/learn/letters.tsx | Round complete | ਗੇੜ ਪੂਰਾ | दौर पूरा |
| app/learn/letters.tsx | New best score! | ਨਵਾਂ ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ! | नया सबसे अच्छा स्कोर! |
| app/learn/letters.tsx | Best score: {best} / {total} | ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ: {best} / {total} | सबसे अच्छा स्कोर: {best} / {total} |
| app/learn/letters.tsx | Play again | ਫਿਰ ਖੇਡੋ | फिर खेलें |
| app/learn/letters.tsx | Question {n} of {total} | {total} ਵਿੱਚੋਂ ਸਵਾਲ {n} | {total} में से सवाल {n} |
| app/learn/letters.tsx | Score {n} | ਸਕੋਰ {n} | स्कोर {n} |
| app/learn/letters.tsx | What is this letter called? | ਇਸ ਅੱਖਰ ਦਾ ਨਾਮ ਕੀ ਹੈ? | इस अक्षर का नाम क्या है? |
| app/learn/letters.tsx | Which letter is this? | ਇਹ ਕਿਹੜਾ ਅੱਖਰ ਹੈ? | यह कौन-सा अक्षर है? |
| app/learn/letters.tsx | this letter | ਇਹ ਅੱਖਰ | यह अक्षर |
| app/learn/letters.tsx | Letter {name} | ਅੱਖਰ {name} | अक्षर {name} |
| app/learn/letters.tsx | Correct! | ਸਹੀ! | सही! |
| app/learn/letters.tsx | Not quite. {glyph} is {name} ({roman}). | ਪੂਰਾ ਠੀਕ ਨਹੀਂ। {glyph} {name} ({roman}) ਹੈ। | पूरी तरह सही नहीं। {glyph} {name} ({roman}) है। |
| app/learn/letters.tsx | Next question | ਅਗਲਾ ਸਵਾਲ | अगला सवाल |
| app/learn/letters.tsx | See my score | ਮੇਰਾ ਸਕੋਰ ਵੇਖੋ | मेरा स्कोर देखें |
| app/learn/letters.tsx | End practice | ਅਭਿਆਸ ਖ਼ਤਮ ਕਰੋ | अभ्यास ख़त्म करें |
| app/learn/letters.tsx | Hear it | ਸੁਣੋ | सुनें |
| app/learn/letters.tsx | Hear it slowly | ਹੌਲੀ ਸੁਣੋ | धीरे सुनें |
| app/learn/letters.tsx | Hear {name} | {name} ਸੁਣੋ | {name} सुनें |
| app/learn/letters.tsx | Hear {name} slowly | {name} ਹੌਲੀ ਸੁਣੋ | {name} धीरे सुनें |
| app/learn/letters.tsx | Sound not added yet | ਆਵਾਜ਼ ਅਜੇ ਨਹੀਂ ਜੋੜੀ ਗਈ | आवाज़ अभी नहीं जोड़ी गई |
| app/learn/letters.tsx | Looking for recordings | ਰਿਕਾਰਡਿੰਗਾਂ ਲੱਭ ਰਹੇ ਹਾਂ | रिकॉर्डिंग ढूँढ रहे हैं |
| app/learn/letters.tsx | Offline: recordings cannot be reached, so the phone's own voice is used when it has one. | ਔਫ਼ਲਾਈਨ: ਰਿਕਾਰਡਿੰਗਾਂ ਤੱਕ ਨਹੀਂ ਪਹੁੰਚ ਸਕਦੇ, ਇਸ ਲਈ ਜੇ ਫ਼ੋਨ ਦੀ ਆਪਣੀ ਆਵਾਜ਼ ਹੋਵੇ ਤਾਂ ਉਹ ਵਰਤੀ ਜਾਂਦੀ ਹੈ। | ऑफ़लाइन: रिकॉर्डिंग तक नहीं पहुँच सकते, इसलिए फ़ोन की अपनी आवाज़ हो तो वही इस्तेमाल होती है। |
| app/learn/letters.tsx | Barakhadi: a letter with each vowel sign | ਬਾਰਾਖੜੀ: ਹਰ ਲਗ ਨਾਲ ਇੱਕ ਅੱਖਰ | बारहखड़ी: हर मात्रा के साथ एक अक्षर |
| app/learn/letters.tsx | Pick a letter, then tap each box to hear it. | ਇੱਕ ਅੱਖਰ ਚੁਣੋ, ਫਿਰ ਸੁਣਨ ਲਈ ਹਰ ਖ਼ਾਨਾ ਦਬਾਓ। | एक अक्षर चुनें, फिर सुनने के लिए हर खाना दबाएँ। |
| app/learn/letters.tsx | {letter} with {sign} | {sign} ਨਾਲ {letter} | {sign} के साथ {letter} |
| app/learn/letters.tsx | Pronunciation tutor | ਉਚਾਰਨ ਅਭਿਆਸ | उच्चारण अभ्यास |
| app/learn/letters.tsx | Step {n} of 3 | 3 ਵਿੱਚੋਂ ਕਦਮ {n} | 3 में से कदम {n} |
| app/learn/letters.tsx | Mouth position | ਮੂੰਹ ਦੀ ਸਥਿਤੀ | मुँह की स्थिति |
| app/learn/letters.tsx | A guide in words. | ਸ਼ਬਦਾਂ ਵਿੱਚ ਇੱਕ ਸੇਧ। | शब्दों में एक मार्गदर्शन। |
| app/learn/letters.tsx | Hear the sound a few times, slowly first. | ਆਵਾਜ਼ ਕੁਝ ਵਾਰ ਸੁਣੋ, ਪਹਿਲਾਂ ਹੌਲੀ। | आवाज़ कुछ बार सुनें, पहले धीरे। |
| app/learn/letters.tsx | Say it | ਬੋਲੋ | बोलें |
| app/learn/letters.tsx | Now say it out loud. Take your time. | ਹੁਣ ਇਸ ਨੂੰ ਉੱਚੀ ਬੋਲੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | अब इसे ज़ोर से बोलें। कोई जल्दी नहीं। |
| app/learn/letters.tsx | Compare | ਤੁਲਨਾ ਕਰੋ | तुलना करें |
| app/learn/letters.tsx | Hear the sound again and compare it with yours. | ਆਵਾਜ਼ ਫਿਰ ਸੁਣੋ ਅਤੇ ਆਪਣੀ ਆਵਾਜ਼ ਨਾਲ ਤੁਲਨਾ ਕਰੋ। | आवाज़ फिर सुनें और अपनी आवाज़ से तुलना करें। |
| app/learn/letters.tsx | Next step | ਅਗਲਾ ਕਦਮ | अगला कदम |
| app/learn/letters.tsx | Start again | ਫਿਰ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ | फिर से शुरू करें |
| app/learn/letters.tsx | You can record yourself to compare. The recording stays on this phone or in this browser, is used only here, and is deleted when you leave this letter. It is never sent anywhere. | ਤੁਲਨਾ ਲਈ ਤੁਸੀਂ ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰ ਸਕਦੇ ਹੋ। ਰਿਕਾਰਡਿੰਗ ਇਸ ਫ਼ੋਨ ਜਾਂ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਹੀ ਰਹਿੰਦੀ ਹੈ, ਸਿਰਫ਼ ਇੱਥੇ ਵਰਤੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਇਹ ਅੱਖਰ ਛੱਡਣ ਤੇ ਮਿਟ ਜਾਂਦੀ ਹੈ। ਇਹ ਕਦੇ ਕਿਤੇ ਨਹੀਂ ਭੇਜੀ ਜਾਂਦੀ। | तुलना के लिए आप अपनी आवाज़ रिकॉर्ड कर सकते हैं। रिकॉर्डिंग इसी फ़ोन या इसी ब्राउज़र में रहती है, सिर्फ़ यहीं इस्तेमाल होती है, और यह अक्षर छोड़ने पर मिट जाती है। इसे कभी कहीं नहीं भेजा जाता। |
| app/learn/letters.tsx | Record myself | ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਕਰੋ | अपनी आवाज़ रिकॉर्ड करें |
| app/learn/letters.tsx | Stop recording | ਰਿਕਾਰਡਿੰਗ ਬੰਦ ਕਰੋ | रिकॉर्डिंग बंद करें |
| app/learn/letters.tsx | Play my recording | ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਚਲਾਓ | मेरी रिकॉर्डिंग चलाएँ |
| app/learn/letters.tsx | Delete my recording | ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਮਿਟਾਓ | मेरी रिकॉर्डिंग मिटाएँ |
| app/learn/letters.tsx | Record again | ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ | फिर से रिकॉर्ड करें |
| app/learn/letters.tsx | No voice was heard. Check that the microphone is on, then try again. | ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ। ਵੇਖੋ ਕਿ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਚਾਲੂ ਹੈ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | कोई आवाज़ नहीं सुनाई दी। देखें कि माइक्रोफ़ोन चालू है, फिर दोबारा कोशिश करें। |
| app/learn/letters.tsx | Recorded. Go to the next step to compare it with the sound. | ਰਿਕਾਰਡ ਹੋ ਗਿਆ। ਆਵਾਜ਼ ਨਾਲ ਤੁਲਨਾ ਕਰਨ ਲਈ ਅਗਲੇ ਕਦਮ ਤੇ ਜਾਓ। | रिकॉर्ड हो गया। आवाज़ से तुलना करने के लिए अगले कदम पर जाएँ। |
| app/learn/letters.tsx | The microphone was not allowed, so recording is off. You can still say it out loud. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਮਿਲੀ, ਇਸ ਲਈ ਰਿਕਾਰਡਿੰਗ ਬੰਦ ਹੈ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਉੱਚੀ ਬੋਲ ਸਕਦੇ ਹੋ। | माइक्रोफ़ोन की अनुमति नहीं मिली, इसलिए रिकॉर्डिंग बंद है। आप फिर भी ज़ोर से बोल सकते हैं। |
| app/learn/letters.tsx | Recording yourself is not available here. You can still say it out loud. | ਇੱਥੇ ਆਪਣੀ ਆਵਾਜ਼ ਰਿਕਾਰਡ ਨਹੀਂ ਹੋ ਸਕਦੀ। ਤੁਸੀਂ ਫਿਰ ਵੀ ਉੱਚੀ ਬੋਲ ਸਕਦੇ ਹੋ। | यहाँ अपनी आवाज़ रिकॉर्ड नहीं हो सकती। आप फिर भी ज़ोर से बोल सकते हैं। |
| app/learn/letters.tsx | Listen, then pick the letter | ਸੁਣੋ, ਫਿਰ ਅੱਖਰ ਚੁਣੋ | सुनें, फिर अक्षर चुनें |
| app/learn/letters.tsx | The sound quiz needs a recording, or a Punjabi or Hindi voice on this phone, and none is here yet. | ਆਵਾਜ਼ ਵਾਲੀ ਪ੍ਰਸ਼ਨੋਤਰੀ ਲਈ ਇੱਕ ਰਿਕਾਰਡਿੰਗ, ਜਾਂ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਜਾਂ ਹਿੰਦੀ ਆਵਾਜ਼ ਚਾਹੀਦੀ ਹੈ, ਅਤੇ ਅਜੇ ਕੋਈ ਨਹੀਂ ਹੈ। | आवाज़ वाली प्रश्नोत्तरी के लिए एक रिकॉर्डिंग, या इस फ़ोन में पंजाबी या हिंदी आवाज़ चाहिए, और अभी कोई नहीं है। |
| app/learn/letters.tsx | Recording: {name} | ਰਿਕਾਰਡਿੰਗ: {name} | रिकॉर्डिंग: {name} |
| app/learn/letters.tsx | Recording | ਰਿਕਾਰਡਿੰਗ | रिकॉर्डिंग |
| app/learn/letters.tsx | Computer voice | ਕੰਪਿਊਟਰ ਦੀ ਆਵਾਜ਼ | कंप्यूटर की आवाज़ |
| app/learn/letters.tsx | Hindi computer voice, close to the Punjabi sound | ਹਿੰਦੀ ਕੰਪਿਊਟਰ ਆਵਾਜ਼, ਪੰਜਾਬੀ ਧੁਨੀ ਦੇ ਨੇੜੇ | हिंदी कंप्यूटर आवाज़, पंजाबी ध्वनि के क़रीब |
| app/learn/letters.tsx | correct | ਸਹੀ | सही |
| app/learn/letters.tsx | tried already | ਪਹਿਲਾਂ ਅਜ਼ਮਾਇਆ | पहले आज़माया |
| app/learn/letters.tsx | selected | ਚੁਣਿਆ ਹੋਇਆ | चुना हुआ |
| app/learn/letters.tsx | hidden by a hint | ਸੰਕੇਤ ਨਾਲ ਲੁਕਾਇਆ | संकेत से छिपाया |
| app/learn/course.tsx | You have finished every step | ਤੁਸੀਂ ਹਰ ਕਦਮ ਪੂਰਾ ਕਰ ਲਿਆ ਹੈ | आपने हर कदम पूरा कर लिया है |
| app/learn/course.tsx | You can read the Mool Mantar. Go back to any step to read it again, or play the games. | ਤੁਸੀਂ ਮੂਲ ਮੰਤਰ ਪੜ੍ਹ ਸਕਦੇ ਹੋ। ਇਸ ਨੂੰ ਫਿਰ ਪੜ੍ਹਨ ਲਈ ਕਿਸੇ ਵੀ ਕਦਮ ਤੇ ਵਾਪਸ ਜਾਓ, ਜਾਂ ਖੇਡਾਂ ਖੇਡੋ। | आप मूल मंत्र पढ़ सकते हैं। इसे फिर पढ़ने के लिए किसी भी कदम पर वापस जाएँ, या खेल खेलें। |
| app/learn/course.tsx | Short steps. Follow them in order, or open any step you like, the Mool Mantar too. Most end with a quick check and a game. Your progress is saved on this phone. | ਛੋਟੇ ਕਦਮ। ਵਾਰੀ-ਵਾਰੀ ਕਰੋ, ਜਾਂ ਜਿਹੜਾ ਕਦਮ ਚਾਹੋ ਖੋਲ੍ਹੋ, ਮੂਲ ਮੰਤਰ ਵੀ। ਬਹੁਤੇ ਕਦਮ ਇੱਕ ਛੋਟੀ ਜਾਂਚ ਅਤੇ ਇੱਕ ਖੇਡ ਨਾਲ ਮੁੱਕਦੇ ਹਨ। ਤੁਹਾਡੀ ਤਰੱਕੀ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸੰਭਾਲੀ ਜਾਂਦੀ ਹੈ। | छोटे कदम। बारी-बारी से करें, या जो कदम चाहें खोलें, मूल मंत्र भी। ज़्यादातर कदम एक छोटी जाँच और एक खेल के साथ ख़त्म होते हैं। आपकी प्रगति इस फ़ोन में सहेजी जाती है। |
| app/learn/course.tsx | {passed} of {total} steps passed | {total} ਵਿੱਚੋਂ {passed} ਕਦਮ ਪਾਸ | {total} में से {passed} कदम पास |
| app/learn/course.tsx | Read the Mool Mantar again | ਮੂਲ ਮੰਤਰ ਫਿਰ ਪੜ੍ਹੋ | मूल मंत्र फिर पढ़ें |
| app/learn/course.tsx | Continue with step {n} | ਕਦਮ {n} ਨਾਲ ਜਾਰੀ ਰੱਖੋ | कदम {n} के साथ जारी रखें |
| app/learn/course.tsx | Time to review | ਦੁਹਰਾਉਣ ਦਾ ਸਮਾਂ | दोहराने का समय |
| app/learn/course.tsx | One thing you found hard is ready to practise again. A short review helps them stay with you. | ਇੱਕ ਚੀਜ਼ ਜੋ ਤੁਹਾਨੂੰ ਔਖੀ ਲੱਗੀ, ਫਿਰ ਅਭਿਆਸ ਲਈ ਤਿਆਰ ਹੈ। ਇੱਕ ਛੋਟੀ ਦੁਹਰਾਈ ਨਾਲ ਇਹ ਯਾਦ ਰਹਿੰਦੀ ਹੈ। | एक चीज़ जो आपको कठिन लगी, फिर से अभ्यास के लिए तैयार है। एक छोटी दोहराई से वह याद रहती है। |
| app/learn/course.tsx | {n} things you found hard are ready to practise again. A short review helps them stay with you. | {n} ਚੀਜ਼ਾਂ ਜੋ ਤੁਹਾਨੂੰ ਔਖੀਆਂ ਲੱਗੀਆਂ, ਫਿਰ ਅਭਿਆਸ ਲਈ ਤਿਆਰ ਹਨ। ਇੱਕ ਛੋਟੀ ਦੁਹਰਾਈ ਨਾਲ ਇਹ ਯਾਦ ਰਹਿੰਦੀਆਂ ਹਨ। | {n} चीज़ें जो आपको कठिन लगीं, फिर से अभ्यास के लिए तैयार हैं। एक छोटी दोहराई से वे याद रहती हैं। |
| app/learn/course.tsx | Review now | ਹੁਣੇ ਦੁਹਰਾਓ | अभी दोहराएँ |
| app/learn/course.tsx | Start here | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ | यहाँ से शुरू करें |
| app/learn/course.tsx | The 35 letters | 35 ਅੱਖਰ | 35 अक्षर |
| app/learn/course.tsx | Vowel signs (lagan matra) | ਲਗਾਂ ਮਾਤਰਾਂ | मात्राएँ (लगाँ मात्राँ) |
| app/learn/course.tsx | More signs | ਹੋਰ ਚਿੰਨ੍ਹ | और चिह्न |
| app/learn/course.tsx | Reading words | ਸ਼ਬਦ ਪੜ੍ਹਨਾ | शब्द पढ़ना |
| app/learn/course.tsx | Step {n}, {title}. | ਕਦਮ {n}, {title}। | कदम {n}, {title}। |
| app/learn/course.tsx | Passed. | ਪਾਸ। | पास। |
| app/learn/course.tsx | Open. | ਖੁੱਲ੍ਹਾ। | खुला। |
| app/learn/course.tsx | Start over | ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ | फिर से शुरू करें |
| app/learn/course.tsx | Clear the step-by-step progress on this phone? Every step starts again as not passed. Level and game progress stays. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਕਦਮ-ਦਰ-ਕਦਮ ਦੀ ਤਰੱਕੀ ਮਿਟਾਉਣੀ ਹੈ? ਹਰ ਕਦਮ ਫਿਰ ਤੋਂ ਪਾਸ ਨਾ ਹੋਇਆ ਗਿਣਿਆ ਜਾਵੇਗਾ। ਪੱਧਰਾਂ ਅਤੇ ਖੇਡਾਂ ਦੀ ਤਰੱਕੀ ਰਹੇਗੀ। | क्या इस फ़ोन से कदम-दर-कदम की प्रगति मिटानी है? हर कदम फिर से पास न हुआ गिना जाएगा। स्तरों और खेलों की प्रगति बनी रहेगी। |
| app/learn/course.tsx | Clear steps | ਕਦਮ ਮਿਟਾਓ | कदम मिटाएँ |
| app/learn/course.tsx | Keep them | ਰਹਿਣ ਦਿਓ | रहने दें |
| app/learn/course.tsx | Clear my step-by-step progress | ਮੇਰੀ ਕਦਮ-ਦਰ-ਕਦਮ ਤਰੱਕੀ ਮਿਟਾਓ | मेरी कदम-दर-कदम प्रगति मिटाएँ |
| app/learn/course.tsx | As in {word}, {meaning} | ਜਿਵੇਂ {word}, {meaning} | जैसे {word}, {meaning} |
| app/learn/course.tsx | Hear the word | ਸ਼ਬਦ ਸੁਣੋ | शब्द सुनें |
| app/learn/course.tsx | Look for this | ਇਹ ਲੱਭੋ | यह ढूँढें |
| app/learn/course.tsx | You picked | ਤੁਸੀਂ ਚੁਣਿਆ | आपने चुना |
| app/learn/course.tsx | Show me | ਮੈਨੂੰ ਵਿਖਾਓ | मुझे दिखाएँ |
| app/learn/course.tsx | Practice what I missed | ਜੋ ਮੈਥੋਂ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ | जो मुझसे छूटा उसका अभ्यास |
| app/learn/course.tsx | One letter or sign tripped you up. A few minutes on them now makes them stick. | ਇੱਕ ਅੱਖਰ ਜਾਂ ਚਿੰਨ੍ਹ ਨੇ ਤੁਹਾਨੂੰ ਉਲਝਾਇਆ। ਹੁਣ ਇਸ ਉੱਤੇ ਕੁਝ ਮਿੰਟ ਲਾਉਣ ਨਾਲ ਇਹ ਪੱਕਾ ਹੋ ਜਾਂਦਾ ਹੈ। | एक अक्षर या चिह्न ने आपको उलझाया। अभी इस पर कुछ मिनट लगाने से यह पक्का हो जाता है। |
| app/learn/course.tsx | {n} letters and signs tripped you up. A few minutes on them now makes them stick. | {n} ਅੱਖਰਾਂ ਅਤੇ ਚਿੰਨ੍ਹਾਂ ਨੇ ਤੁਹਾਨੂੰ ਉਲਝਾਇਆ। ਹੁਣ ਇਹਨਾਂ ਉੱਤੇ ਕੁਝ ਮਿੰਟ ਲਾਉਣ ਨਾਲ ਇਹ ਪੱਕੇ ਹੋ ਜਾਂਦੇ ਹਨ। | {n} अक्षरों और चिह्नों ने आपको उलझाया। अभी इन पर कुछ मिनट लगाने से ये पक्के हो जाते हैं। |
| app/learn/course.tsx | Practise them | ਇਹਨਾਂ ਦਾ ਅਭਿਆਸ ਕਰੋ | इनका अभ्यास करें |
| app/learn/placement.tsx | Find your level | ਆਪਣਾ ਪੱਧਰ ਲੱਭੋ | अपना स्तर जानें |
| app/learn/placement.tsx | A short check | ਇੱਕ ਛੋਟੀ ਜਾਂਚ | एक छोटी जाँच |
| app/learn/placement.tsx | About 12 questions, from sounds up to sentences. There is no timer and nothing is lost: it only opens levels, and every earlier level stays open. | ਲਗਭਗ 12 ਸਵਾਲ, ਧੁਨੀਆਂ ਤੋਂ ਵਾਕਾਂ ਤੱਕ। ਕੋਈ ਟਾਈਮਰ ਨਹੀਂ ਅਤੇ ਕੁਝ ਨਹੀਂ ਗੁਆਚਦਾ: ਇਹ ਸਿਰਫ਼ ਪੱਧਰ ਖੋਲ੍ਹਦੀ ਹੈ, ਅਤੇ ਹਰ ਪਹਿਲਾ ਪੱਧਰ ਖੁੱਲ੍ਹਾ ਰਹਿੰਦਾ ਹੈ। | लगभग 12 सवाल, ध्वनियों से वाक्यों तक। कोई टाइमर नहीं और कुछ नहीं खोता: यह केवल स्तर खोलती है, और हर पहले का स्तर खुला रहता है। |
| app/learn/placement.tsx | Start the check | ਜਾਂਚ ਸ਼ੁਰੂ ਕਰੋ | जाँच शुरू करें |
| app/learn/placement.tsx | Not now | ਹੁਣ ਨਹੀਂ | अभी नहीं |
| app/learn/placement.tsx | Suggested start | ਸੁਝਾਈ ਸ਼ੁਰੂਆਤ | सुझाई गई शुरुआत |
| app/learn/placement.tsx | Level {n} | ਪੱਧਰ {n} | स्तर {n} |
| app/learn/placement.tsx | You already have up to Level {n} open; that stays as it is. | ਤੁਹਾਡੇ ਲਈ ਪੱਧਰ {n} ਤੱਕ ਪਹਿਲਾਂ ਹੀ ਖੁੱਲ੍ਹਾ ਹੈ; ਉਹ ਉਵੇਂ ਹੀ ਰਹੇਗਾ। | आपके लिए स्तर {n} तक पहले से खुला है; वह वैसा ही रहेगा। |
| app/learn/placement.tsx | Start at Level {n} | ਪੱਧਰ {n} ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ | स्तर {n} से शुरू करें |
| app/learn/placement.tsx | Start at Level 1 instead | ਇਸ ਦੀ ਥਾਂ ਪੱਧਰ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ | इसके बजाय स्तर 1 से शुरू करें |
| app/learn/placement.tsx | Hear and say the sound of each letter, and find the letter that makes it. | ਹਰ ਅੱਖਰ ਦੀ ਧੁਨੀ ਸੁਣੋ ਅਤੇ ਬੋਲੋ, ਅਤੇ ਉਹ ਅੱਖਰ ਲੱਭੋ ਜੋ ਇਹ ਧੁਨੀ ਬਣਾਉਂਦਾ ਹੈ। | हर अक्षर की ध्वनि सुनें और बोलें, और वह अक्षर ढूँढें जो यह ध्वनि बनाता है। |
| app/learn/placement.tsx | Know all 35 letters by name and shape. | ਸਾਰੇ 35 ਅੱਖਰ ਨਾਮ ਅਤੇ ਸ਼ਕਲ ਤੋਂ ਪਛਾਣੋ। | सभी 35 अक्षर नाम और आकार से पहचानें। |
| app/learn/placement.tsx | Add the vowel signs (laga matra) to letters: ਕ, ਕਾ, ਕਿ, ਕੀ... | ਅੱਖਰਾਂ ਨਾਲ ਲਗਾਂ ਮਾਤਰਾਂ ਲਾਓ: ਕ, ਕਾ, ਕਿ, ਕੀ... | अक्षरों के साथ मात्राएँ (लगाँ मात्राँ) लगाएँ: ਕ, ਕਾ, ਕਿ, ਕੀ... |
| app/learn/placement.tsx | Bindi, tippi, adhak, joined letters and the dot at the foot. | ਬਿੰਦੀ, ਟਿੱਪੀ, ਅੱਧਕ, ਪੈਰ ਵਿੱਚ ਅੱਖਰ ਅਤੇ ਪੈਰ ਬਿੰਦੀ। | बिंदी, टिप्पी, अधक, पैर में अक्षर और पैर बिंदी। |
| app/learn/placement.tsx | Everyday words by theme. | ਵਿਸ਼ੇ ਅਨੁਸਾਰ ਰੋਜ਼ਾਨਾ ਦੇ ਸ਼ਬਦ। | विषय के अनुसार रोज़मर्रा के शब्द। |
| app/learn/placement.tsx | Put scrambled word bubbles in order to make a sentence. | ਵਾਕ ਬਣਾਉਣ ਲਈ ਰਲੇ-ਮਿਲੇ ਸ਼ਬਦਾਂ ਦੇ ਬੁਲਬੁਲੇ ਤਰਤੀਬ ਵਿੱਚ ਲਾਓ। | वाक्य बनाने के लिए उलझे शब्दों के बुलबुले क्रम में लगाएँ। |
| app/learn/placement.tsx | Read short passages. Tap any word to see what it means. | ਛੋਟੇ ਪਾਠ ਪੜ੍ਹੋ। ਕਿਸੇ ਵੀ ਸ਼ਬਦ ਦਾ ਅਰਥ ਵੇਖਣ ਲਈ ਉਸ ਨੂੰ ਦਬਾਓ। | छोटे पाठ पढ़ें। किसी भी शब्द का अर्थ देखने के लिए उसे दबाएँ। |
| app/learn/placement.tsx | Trace letters and short words with your finger. | ਉਂਗਲ ਨਾਲ ਅੱਖਰਾਂ ਅਤੇ ਛੋਟੇ ਸ਼ਬਦਾਂ ਉੱਤੇ ਲਿਖੋ। | उँगली से अक्षरों और छोटे शब्दों के ऊपर लिखें। |
| app/learn/placement.tsx | Build words from letter bubbles. Listen and spell when your phone can speak Punjabi. | ਅੱਖਰਾਂ ਦੇ ਬੁਲਬੁਲਿਆਂ ਤੋਂ ਸ਼ਬਦ ਬਣਾਓ। ਜਦੋਂ ਤੁਹਾਡਾ ਫ਼ੋਨ ਪੰਜਾਬੀ ਬੋਲ ਸਕੇ, ਸੁਣੋ ਅਤੇ ਸ਼ਬਦ-ਜੋੜ ਕਰੋ। | अक्षरों के बुलबुलों से शब्द बनाएँ। जब आपका फ़ोन पंजाबी बोल सके, सुनें और वर्तनी लिखें। |
| app/learn/placement.tsx | Short reviews of what is due, spaced out so it stays with you. | ਜੋ ਦੁਹਰਾਉਣ ਵਾਲਾ ਹੈ ਉਸ ਦੀਆਂ ਛੋਟੀਆਂ ਦੁਹਰਾਈਆਂ, ਵਕਫ਼ੇ ਨਾਲ, ਤਾਂ ਜੋ ਯਾਦ ਰਹੇ। | जो दोहराना है उसकी छोटी दोहराइयाँ, अंतराल के साथ, ताकि याद रहे। |
| app/learn/missed.tsx | One is still on your list. | ਇੱਕ ਅਜੇ ਵੀ ਤੁਹਾਡੀ ਸੂਚੀ ਵਿੱਚ ਹੈ। | एक अभी भी आपकी सूची में है। |
| app/learn/missed.tsx | {n} are still on your list. | {n} ਅਜੇ ਵੀ ਤੁਹਾਡੀ ਸੂਚੀ ਵਿੱਚ ਹਨ। | {n} अभी भी आपकी सूची में हैं। |
| app/learn/missed.tsx | Your list is clear. Well done! | ਤੁਹਾਡੀ ਸੂਚੀ ਖ਼ਾਲੀ ਹੈ। ਸ਼ਾਬਾਸ਼! | आपकी सूची खाली है। शाबाश! |
| app/learn/missed.tsx | Practise again | ਫਿਰ ਅਭਿਆਸ ਕਰੋ | फिर से अभ्यास करें |
| app/learn/missed.tsx | Stop for now | ਹੁਣ ਲਈ ਰੁਕੋ | अभी के लिए रुकें |
| app/learn/missed.tsx | The list is kept on this phone unless you save online. | ਇਹ ਸੂਚੀ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦੀ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ। | यह सूची इसी फ़ोन में रहती है, जब तक आप ऑनलाइन न सहेजें। |
| app/learn/missed.tsx | Clear my list | ਮੇਰੀ ਸੂਚੀ ਮਿਟਾਓ | मेरी सूची मिटाएँ |
| app/learn/missed.tsx | Your list was cleared. | ਤੁਹਾਡੀ ਸੂਚੀ ਮਿਟਾਈ ਗਈ। | आपकी सूची मिटा दी गई। |
| app/learn/missed.tsx | Undo | ਵਾਪਸ ਲਿਆਓ | वापस लाएँ |
| app/learn/barakhadi.tsx | Barakhadi | ਬਾਰਾਖੜੀ | बारहखड़ी |
| app/learn/barakhadi.tsx | The Barakhadi chart is not switched on yet. | ਬਾਰਾਖੜੀ ਦਾ ਚਾਰਟ ਅਜੇ ਚਾਲੂ ਨਹੀਂ ਹੈ। | बारहखड़ी का चार्ट अभी चालू नहीं है। |
| app/learn/barakhadi.tsx | Loading your progress… | ਤੁਹਾਡੀ ਤਰੱਕੀ ਲੋਡ ਹੋ ਰਹੀ ਹੈ… | आपकी प्रगति लोड हो रही है… |
| app/learn/barakhadi.tsx | Practise {name} | {name} ਦਾ ਅਭਿਆਸ ਕਰੋ | {name} का अभ्यास करें |
| app/learn/barakhadi.tsx | Could not make a round for this row. Please go back and try again. | ਇਸ ਕਤਾਰ ਲਈ ਗੇੜ ਨਹੀਂ ਬਣ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਵਾਪਸ ਜਾਓ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | इस पंक्ति के लिए दौर नहीं बन सका। कृपया वापस जाएँ और दोबारा कोशिश करें। |
| app/learn/barakhadi.tsx | {right} of {total} right | {total} ਵਿੱਚੋਂ {right} ਸਹੀ | {total} में से {right} सही |
| app/learn/barakhadi.tsx | {n} of {total} sounds in this row are mastered. | ਇਸ ਕਤਾਰ ਦੀਆਂ {total} ਵਿੱਚੋਂ {n} ਧੁਨੀਆਂ ਪੱਕੀਆਂ ਹੋ ਗਈਆਂ ਹਨ। | इस पंक्ति की {total} में से {n} ध्वनियाँ पक्की हो गई हैं। |
| app/learn/barakhadi.tsx | Practise this row again | ਇਸ ਕਤਾਰ ਦਾ ਫਿਰ ਅਭਿਆਸ ਕਰੋ | इस पंक्ति का फिर से अभ्यास करें |
| app/learn/barakhadi.tsx | Back to the chart | ਚਾਰਟ ਤੇ ਵਾਪਸ | चार्ट पर वापस |
| app/learn/barakhadi.tsx | Question {n} of {total}. How does this sound? | {total} ਵਿੱਚੋਂ ਸਵਾਲ {n}। ਇਹ ਕਿਵੇਂ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ? | {total} में से सवाल {n}। यह कैसे बोला जाता है? |
| app/learn/barakhadi.tsx | Syllable {text} | ਅੱਖਰ-ਧੁਨੀ {text} | अक्षर-ध्वनि {text} |
| app/learn/barakhadi.tsx | Stop and go back | ਰੁਕੋ ਅਤੇ ਵਾਪਸ ਜਾਓ | रुकें और वापस जाएँ |
| app/learn/barakhadi.tsx | {section}: each letter with every vowel sign. Tap a sound to see it large and hear it, or practise one row. | {section}: ਹਰ ਅੱਖਰ ਹਰ ਲਗ ਨਾਲ। ਕਿਸੇ ਧੁਨੀ ਨੂੰ ਵੱਡਾ ਵੇਖਣ ਅਤੇ ਸੁਣਨ ਲਈ ਦਬਾਓ, ਜਾਂ ਇੱਕ ਕਤਾਰ ਦਾ ਅਭਿਆਸ ਕਰੋ। | {section}: हर अक्षर हर मात्रा के साथ। किसी ध्वनि को बड़ा देखने और सुनने के लिए दबाएँ, या एक पंक्ति का अभ्यास करें। |
| app/learn/barakhadi.tsx | {section}: each letter with every vowel sign. Tap a sound to see it large, or practise one row. There is no recording for these sounds yet, so they are shown in English letters. | {section}: ਹਰ ਅੱਖਰ ਹਰ ਲਗ ਨਾਲ। ਕਿਸੇ ਧੁਨੀ ਨੂੰ ਵੱਡਾ ਵੇਖਣ ਲਈ ਦਬਾਓ, ਜਾਂ ਇੱਕ ਕਤਾਰ ਦਾ ਅਭਿਆਸ ਕਰੋ। ਇਹਨਾਂ ਧੁਨੀਆਂ ਦੀ ਅਜੇ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ, ਇਸ ਲਈ ਇਹ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਦਿਖਾਈਆਂ ਗਈਆਂ ਹਨ। | {section}: हर अक्षर हर मात्रा के साथ। किसी ध्वनि को बड़ा देखने के लिए दबाएँ, या एक पंक्ति का अभ्यास करें। इन ध्वनियों की अभी कोई रिकॉर्डिंग नहीं है, इसलिए ये अंग्रेज़ी अक्षरों में दिखाई गई हैं। |
| app/learn/barakhadi.tsx | no sign | ਕੋਈ ਲਗ ਨਹੀਂ | कोई मात्रा नहीं |
| app/learn/barakhadi.tsx | {n} of {total} mastered | {total} ਵਿੱਚੋਂ {n} ਪੱਕੇ | {total} में से {n} पक्के |
| app/learn/level.tsx | Level {n} of {total} | {total} ਵਿੱਚੋਂ ਪੱਧਰ {n} | {total} में से स्तर {n} |
| app/learn/level.tsx | Speak | ਬੋਲਣਾ | बोलना |
| app/learn/level.tsx | Understand | ਸਮਝਣਾ | समझना |
| app/learn/level.tsx | Write | ਲਿਖਣਾ | लिखना |
| app/learn/level.tsx | {right} of your last {total} answers right. | ਤੁਹਾਡੇ ਪਿਛਲੇ {total} ਜਵਾਬਾਂ ਵਿੱਚੋਂ {right} ਸਹੀ। | आपके पिछले {total} जवाबों में से {right} सही। |
| app/learn/level.tsx | Level {n} is open. | ਪੱਧਰ {n} ਖੁੱਲ੍ਹਾ ਹੈ। | स्तर {n} खुला है। |
| app/learn/level.tsx | {percent}% opens Level {n}. | {percent}% ਨਾਲ ਪੱਧਰ {n} ਖੁੱਲ੍ਹਦਾ ਹੈ। | {percent}% होने पर स्तर {n} खुलता है। |
| app/learn/level.tsx | Keep reviewing what is due. | ਜੋ ਦੁਹਰਾਉਣ ਵਾਲਾ ਹੈ ਉਸ ਨੂੰ ਦੁਹਰਾਉਂਦੇ ਰਹੋ। | जो दोहराना है उसे दोहराते रहें। |
| app/learn/level.tsx | This level opens when you pass that part of the steps, or reach 80% in Level {before}, or after the placement check. | ਇਹ ਪੱਧਰ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਕਦਮਾਂ ਦਾ ਉਹ ਹਿੱਸਾ ਪਾਸ ਕਰੋ, ਜਾਂ ਪੱਧਰ {before} ਵਿੱਚ 80% ਤੱਕ ਪਹੁੰਚੋ, ਜਾਂ ਜਾਂਚ ਤੋਂ ਬਾਅਦ। | यह स्तर तब खुलता है जब आप कदमों का वह हिस्सा पास करें, या स्तर {before} में 80% तक पहुँचें, या जाँच के बाद। |
| app/learn/level.tsx | This level opens when you reach 80% in Level {before}, or when you skip tracing there. | ਇਹ ਪੱਧਰ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਪੱਧਰ {before} ਵਿੱਚ 80% ਤੇ ਪਹੁੰਚੋ, ਜਾਂ ਉੱਥੇ ਉੱਤੇ-ਲਿਖਣਾ ਛੱਡ ਦਿਓ। | यह स्तर तब खुलता है जब आप स्तर {before} में 80% तक पहुँचें, या वहाँ ऊपर-लिखना छोड़ दें। |
| app/learn/level.tsx | Skip tracing and open Level {n} | ਉੱਤੇ-ਲਿਖਣਾ ਛੱਡੋ ਅਤੇ ਪੱਧਰ {n} ਖੋਲ੍ਹੋ | ऊपर-लिखना छोड़ें और स्तर {n} खोलें |
| app/learn/level.tsx | This level opens when you reach 80% in Level {before}, or after the placement check. | ਇਹ ਪੱਧਰ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਪੱਧਰ {before} ਵਿੱਚ 80% ਤੱਕ ਪਹੁੰਚੋ, ਜਾਂ ਜਾਂਚ ਤੋਂ ਬਾਅਦ। | यह स्तर तब खुलता है जब आप स्तर {before} में 80% तक पहुँचें, या जाँच के बाद। |
| app/learn/level.tsx | Read and answer | ਪੜ੍ਹੋ ਅਤੇ ਜਵਾਬ ਦਿਓ | पढ़ें और जवाब दें |
| app/learn/level.tsx | Practise this level | ਇਸ ਪੱਧਰ ਦਾ ਅਭਿਆਸ ਕਰੋ | इस स्तर का अभ्यास करें |
| app/learn/level.tsx | Hear | ਸੁਣੋ | सुनें |
| app/learn/level.tsx | Tap a letter to see its name and sound. | ਕਿਸੇ ਅੱਖਰ ਦਾ ਨਾਮ ਅਤੇ ਧੁਨੀ ਵੇਖਣ ਲਈ ਉਸ ਨੂੰ ਦਬਾਓ। | किसी अक्षर का नाम और ध्वनि देखने के लिए उसे दबाएँ। |
| app/learn/level.tsx | {name}, says {sound} | {name}, ਧੁਨੀ {sound} | {name}, ध्वनि {sound} |
| app/learn/level.tsx | Sound: {base}. {sound} | ਧੁਨੀ: {base}। {sound} | ध्वनि: {base}। {sound} |
| app/learn/level.tsx | As in {examples} | ਜਿਵੇਂ {examples} | जैसे {examples} |
| app/learn/level.tsx | Vowel signs on ਕ | ਕ ਉੱਤੇ ਲਗਾਂ ਮਾਤਰਾਂ | ਕ पर मात्राएँ |
| app/learn/level.tsx | With no sign (mukta), ਕ reads "ka". | ਬਿਨਾਂ ਲਗ (ਮੁਕਤਾ) ਦੇ, ਕ "ka" ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ। | बिना मात्रा (मुक्ता) के, ਕ "ka" पढ़ा जाता है। |
| app/learn/level.tsx | Letters with a dot at the foot | ਪੈਰ ਵਿੱਚ ਬਿੰਦੀ ਵਾਲੇ ਅੱਖਰ | पैर में बिंदी वाले अक्षर |
| app/learn/level.tsx | Words by theme | ਵਿਸ਼ੇ ਅਨੁਸਾਰ ਸ਼ਬਦ | विषय के अनुसार शब्द |
| app/learn/level.tsx | Sentences by theme | ਵਿਸ਼ੇ ਅਨੁਸਾਰ ਵਾਕ | विषय के अनुसार वाक्य |
| app/learn/level.tsx | Passages | ਪਾਠ | पाठ |
| app/learn/level.tsx | {n} lines | {n} ਸਤਰਾਂ | {n} पंक्तियाँ |
| app/learn/level.tsx | Read {title} | {title} ਪੜ੍ਹੋ | {title} पढ़ें |
| app/learn/level.tsx | How tracing works | ਉੱਤੇ ਲਿਖਣਾ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ | ऊपर लिखना कैसे काम करता है |
| app/learn/level.tsx | How spelling works | ਸ਼ਬਦ-ਜੋੜ ਕਿਵੇਂ ਕੰਮ ਕਰਦਾ ਹੈ | वर्तनी कैसे काम करती है |
| app/learn/level.tsx | How review works | ਦੁਹਰਾਈ ਕਿਵੇਂ ਕੰਮ ਕਰਦੀ ਹੈ | दोहराई कैसे काम करती है |
| app/learn/level.tsx | A grey letter or word appears. Go over it with your finger, then tap Done. The app only checks that you covered the shape; it does not read handwriting. | ਇੱਕ ਸਲੇਟੀ ਅੱਖਰ ਜਾਂ ਸ਼ਬਦ ਦਿਸਦਾ ਹੈ। ਉਸ ਉੱਤੇ ਉਂਗਲ ਫੇਰੋ, ਫਿਰ "ਹੋ ਗਿਆ" ਦਬਾਓ। ਐਪ ਸਿਰਫ਼ ਇਹ ਵੇਖਦੀ ਹੈ ਕਿ ਤੁਸੀਂ ਸ਼ਕਲ ਢੱਕੀ ਹੈ; ਉਹ ਹੱਥ-ਲਿਖਤ ਨਹੀਂ ਪੜ੍ਹਦੀ। | एक धूसर अक्षर या शब्द दिखता है। उस पर उँगली फेरें, फिर "हो गया" दबाएँ। ऐप केवल यह देखती है कि आपने आकार ढका है; वह हस्तलेख नहीं पढ़ती। |
| app/learn/level.tsx | Listen to the word (or read its meaning), then tap the letter bubbles in order to build it. | ਸ਼ਬਦ ਸੁਣੋ (ਜਾਂ ਉਸ ਦਾ ਅਰਥ ਪੜ੍ਹੋ), ਫਿਰ ਅੱਖਰਾਂ ਦੇ ਬੁਲਬੁਲਿਆਂ ਨੂੰ ਕ੍ਰਮ ਵਿੱਚ ਦਬਾ ਕੇ ਇਸ ਨੂੰ ਬਣਾਓ। | शब्द सुनें (या उसका अर्थ पढ़ें), फिर अक्षरों के बुलबुलों को क्रम से दबाकर उसे बनाएँ। |
| app/learn/level.tsx | Read the meaning, then tap the letter bubbles in order to build the word. Your phone has no Punjabi voice, so listening is not available. | ਅਰਥ ਪੜ੍ਹੋ, ਫਿਰ ਅੱਖਰਾਂ ਦੇ ਬੁਲਬੁਲਿਆਂ ਨੂੰ ਕ੍ਰਮ ਵਿੱਚ ਦਬਾ ਕੇ ਸ਼ਬਦ ਬਣਾਓ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਸੁਣਨਾ ਉਪਲਬਧ ਨਹੀਂ। | अर्थ पढ़ें, फिर अक्षरों के बुलबुलों को क्रम से दबाकर शब्द बनाएँ। आपके फ़ोन में पंजाबी आवाज़ नहीं है, इसलिए सुनना उपलब्ध नहीं है। |
| app/learn/level.tsx | Things you have learned come back after 1, 3, 7, 14 and 30 days. A miss brings an item back the same day, so it gets another chance. | ਜੋ ਤੁਸੀਂ ਸਿੱਖਿਆ ਹੈ ਉਹ 1, 3, 7, 14 ਅਤੇ 30 ਦਿਨਾਂ ਬਾਅਦ ਮੁੜ ਆਉਂਦਾ ਹੈ। ਗ਼ਲਤੀ ਹੋਣ ਤੇ ਚੀਜ਼ ਉਸੇ ਦਿਨ ਮੁੜ ਆ ਜਾਂਦੀ ਹੈ, ਤਾਂ ਜੋ ਇੱਕ ਹੋਰ ਮੌਕਾ ਮਿਲੇ। | जो आपने सीखा है वह 1, 3, 7, 14 और 30 दिन बाद फिर आता है। गलती होने पर चीज़ उसी दिन लौट आती है, ताकि एक और मौका मिले। |
| app/learn/play.tsx | Game | ਖੇਡ | खेल |
| app/learn/play.tsx | Review | ਦੁਹਰਾਈ | दोहराई |
| app/learn/play.tsx | Step {n}: {game} | ਕਦਮ {n}: {game} | कदम {n}: {game} |
| app/learn/play.tsx | Gentle | ਕੋਮਲ | कोमल |
| app/learn/play.tsx | Steady | ਸਥਿਰ | स्थिर |
| app/learn/play.tsx | Quicker | ਤੇਜ਼ | तेज़ |
| app/learn/play.tsx | Tricky | ਔਖਾ | कठिन |
| app/learn/play.tsx | Expert | ਮਾਹਰ | विशेषज्ञ |
| app/learn/play.tsx | vowel signs | ਲਗਾਂ ਮਾਤਰਾਂ | मात्राएँ |
| app/learn/play.tsx | words | ਸ਼ਬਦ | शब्द |
| app/learn/play.tsx | letters | ਅੱਖਰ | अक्षर |
| app/learn/play.tsx | letter sounds | ਅੱਖਰਾਂ ਦੀਆਂ ਧੁਨੀਆਂ | अक्षरों की ध्वनियाँ |
| app/learn/play.tsx | sentences | ਵਾਕ | वाक्य |
| app/learn/play.tsx | words to spell | ਸ਼ਬਦ-ਜੋੜ ਲਈ ਸ਼ਬਦ | वर्तनी के लिए शब्द |
| app/learn/play.tsx | letters and words to trace | ਉੱਤੇ ਲਿਖਣ ਲਈ ਅੱਖਰ ਅਤੇ ਸ਼ਬਦ | ऊपर लिखने के लिए अक्षर और शब्द |
| app/learn/play.tsx | {open} of {total} {label} | {total} {label} ਵਿੱਚੋਂ {open} | {total} {label} में से {open} |
| app/learn/play.tsx | {n} mastered | {n} ਪੱਕੇ | {n} पक्के |
| app/learn/play.tsx | Difficulty: {name}, {n} of {total}. It changes by itself as you play. | ਔਖਿਆਈ: {name}, {total} ਵਿੱਚੋਂ {n}। ਇਹ ਖੇਡਦੇ ਸਮੇਂ ਆਪਣੇ-ਆਪ ਬਦਲਦੀ ਹੈ। | कठिनाई: {name}, {total} में से {n}। यह खेलते समय अपने-आप बदलती है। |
| app/learn/play.tsx | {open} of {total} {label} open, {mastered} mastered. | {total} {label} ਵਿੱਚੋਂ {open} ਖੁੱਲ੍ਹੇ, {mastered} ਪੱਕੇ। | {total} {label} में से {open} खुले, {mastered} पक्के। |
| app/learn/play.tsx | This level is not open yet. Reach 80% in Level {before} first, or take the placement check. | ਇਹ ਪੱਧਰ ਅਜੇ ਖੁੱਲ੍ਹਾ ਨਹੀਂ। ਪਹਿਲਾਂ ਪੱਧਰ {before} ਵਿੱਚ 80% ਤੱਕ ਪਹੁੰਚੋ, ਜਾਂ ਜਾਂਚ ਕਰੋ। | यह स्तर अभी खुला नहीं है। पहले स्तर {before} में 80% तक पहुँचें, या जाँच करें। |
| app/learn/play.tsx | You are doing great, shall we move on to the next step? | ਤੁਸੀਂ ਬਹੁਤ ਵਧੀਆ ਕਰ ਰਹੇ ਹੋ, ਕੀ ਅਸੀਂ ਅਗਲੇ ਕਦਮ ਤੇ ਚੱਲੀਏ? | आप बहुत अच्छा कर रहे हैं, क्या हम अगले कदम पर चलें? |
| app/learn/play.tsx | Of course. We will keep practising these, and ask again after a few more right answers. | ਬਿਲਕੁਲ। ਅਸੀਂ ਇਨ੍ਹਾਂ ਦਾ ਅਭਿਆਸ ਜਾਰੀ ਰੱਖਾਂਗੇ, ਅਤੇ ਕੁਝ ਹੋਰ ਸਹੀ ਜਵਾਬਾਂ ਤੋਂ ਬਾਅਦ ਦੁਬਾਰਾ ਪੁੱਛਾਂਗੇ। | बिलकुल। हम इनका अभ्यास जारी रखेंगे, और कुछ और सही जवाबों के बाद फिर पूछेंगे। |
| app/learn/play.tsx | Last time you chose to keep practising here. That is fine too. | ਪਿਛਲੀ ਵਾਰ ਤੁਸੀਂ ਇੱਥੇ ਹੀ ਅਭਿਆਸ ਜਾਰੀ ਰੱਖਣਾ ਚੁਣਿਆ ਸੀ। ਇਹ ਵੀ ਠੀਕ ਹੈ। | पिछली बार आपने यहीं अभ्यास जारी रखना चुना था। यह भी ठीक है। |
| app/learn/play.tsx | Yes | ਹਾਂ | हाँ |
| app/learn/play.tsx | Keep practising here | ਇੱਥੇ ਹੀ ਅਭਿਆਸ ਜਾਰੀ ਰੱਖੋ | यहीं अभ्यास जारी रखें |
| app/learn/play.tsx | See my progress | ਮੇਰੀ ਤਰੱਕੀ ਵੇਖੋ | मेरी प्रगति देखें |
| app/learn/step.tsx | Step {n}: {title} | ਕਦਮ {n}: {title} | कदम {n}: {title} |
| app/learn/step.tsx | Games start after the first letters, in the next step. | ਖੇਡਾਂ ਪਹਿਲੇ ਅੱਖਰਾਂ ਤੋਂ ਬਾਅਦ, ਅਗਲੇ ਕਦਮ ਵਿੱਚ ਸ਼ੁਰੂ ਹੁੰਦੀਆਂ ਹਨ। | खेल पहले अक्षरों के बाद, अगले कदम में शुरू होते हैं। |
| app/learn/step.tsx | Quick check | ਛੋਟੀ ਜਾਂਚ | छोटी जाँच |
| app/learn/step.tsx | Well done. You have finished the course. | ਸ਼ਾਬਾਸ਼। ਤੁਸੀਂ ਕੋਰਸ ਪੂਰਾ ਕਰ ਲਿਆ ਹੈ। | शाबाश। आपने कोर्स पूरा कर लिया है। |
| app/learn/step.tsx | Step {n} passed. Next is step {next}. | ਕਦਮ {n} ਪਾਸ। ਅਗਲਾ ਕਦਮ {next} ਹੈ। | कदम {n} पास। अगला कदम {next} है। |
| app/learn/step.tsx | Not yet. Read the step again, then try the check once more. There is no limit. | ਅਜੇ ਨਹੀਂ। ਕਦਮ ਨੂੰ ਫਿਰ ਪੜ੍ਹੋ, ਫਿਰ ਜਾਂਚ ਇੱਕ ਵਾਰ ਹੋਰ ਕਰੋ। ਕੋਈ ਹੱਦ ਨਹੀਂ ਹੈ। | अभी नहीं। कदम को फिर पढ़ें, फिर जाँच एक बार और करें। कोई सीमा नहीं है। |
| app/learn/step.tsx | To pass, get {need} of {total} right at the first try. | ਪਾਸ ਹੋਣ ਲਈ, ਪਹਿਲੀ ਕੋਸ਼ਿਸ਼ ਵਿੱਚ {total} ਵਿੱਚੋਂ {need} ਸਹੀ ਕਰੋ। | पास होने के लिए, पहली कोशिश में {total} में से {need} सही करें। |
| app/learn/step.tsx | Play a game | ਇੱਕ ਖੇਡ ਖੇਡੋ | एक खेल खेलें |
| app/learn/step.tsx | Next: step {n} | ਅਗਲਾ: ਕਦਮ {n} | अगला: कदम {n} |
| app/learn/step.tsx | Try the check again | ਜਾਂਚ ਫਿਰ ਕਰੋ | जाँच फिर करें |
| app/learn/step.tsx | Repeat the lesson | ਪਾਠ ਦੁਹਰਾਓ | पाठ दोहराएँ |
| app/learn/step.tsx | All steps | ਸਾਰੇ ਕਦਮ | सारे कदम |
| app/learn/step.tsx | These games only use what you have learned up to step {n}. | ਇਹ ਖੇਡਾਂ ਸਿਰਫ਼ ਉਹੀ ਵਰਤਦੀਆਂ ਹਨ ਜੋ ਤੁਸੀਂ ਕਦਮ {n} ਤੱਕ ਸਿੱਖਿਆ ਹੈ। | ये खेल केवल वही उपयोग करते हैं जो आपने कदम {n} तक सीखा है। |
| app/learn/step.tsx | Step {n} of {total} | {total} ਵਿੱਚੋਂ ਕਦਮ {n} | {total} में से कदम {n} |
| app/learn/step.tsx | passed | ਪਾਸ | पास |
| app/learn/step.tsx | Page {n} of {total} | {total} ਵਿੱਚੋਂ ਪੰਨਾ {n} | {total} में से पृष्ठ {n} |
| app/learn/step.tsx | Step {n} quick check | ਕਦਮ {n} ਦੀ ਛੋਟੀ ਜਾਂਚ | कदम {n} की छोटी जाँच |
| app/learn/step.tsx | Back to the lesson | ਪਾਠ ਤੇ ਵਾਪਸ | पाठ पर वापस |
| app/learn/step.tsx | Repeat goes back to the first page of this step. | "ਦੁਹਰਾਓ" ਇਸ ਕਦਮ ਦੇ ਪਹਿਲੇ ਪੰਨੇ ਤੇ ਲੈ ਜਾਂਦਾ ਹੈ। | "दोहराएँ" इस कदम के पहले पृष्ठ पर ले जाता है। |
| app/learn/step.tsx | It says the page again. | ਇਹ ਪੰਨਾ ਫਿਰ ਬੋਲਦਾ ਹੈ। | यह पृष्ठ फिर बोलता है। |
| app/learn/step.tsx | This phone has no Punjabi voice yet | ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਅਜੇ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ | इस फ़ोन में अभी पंजाबी आवाज़ नहीं है |
| app/learn/step.tsx | Until it has one, a Hindi computer voice reads the sounds Hindi shares with Punjabi: close, but not exact. The tonal letters (ਘ ਝ ਢ ਧ ਭ) are left for a recording. | ਜਦੋਂ ਤੱਕ ਇਹ ਨਹੀਂ ਮਿਲਦੀ, ਇੱਕ ਹਿੰਦੀ ਕੰਪਿਊਟਰ ਆਵਾਜ਼ ਉਹ ਧੁਨੀਆਂ ਪੜ੍ਹਦੀ ਹੈ ਜੋ ਹਿੰਦੀ ਪੰਜਾਬੀ ਨਾਲ ਸਾਂਝੀਆਂ ਕਰਦੀ ਹੈ: ਨੇੜੇ ਦੀਆਂ, ਪਰ ਬਿਲਕੁਲ ਨਹੀਂ। ਸੁਰ ਵਾਲੇ ਅੱਖਰ (ਘ ਝ ਢ ਧ ਭ) ਰਿਕਾਰਡਿੰਗ ਲਈ ਛੱਡੇ ਗਏ ਹਨ। | जब तक यह नहीं मिलती, एक हिंदी कंप्यूटर आवाज़ वे ध्वनियाँ पढ़ती है जो हिंदी पंजाबी के साथ साझा करती है: पास की, पर बिल्कुल नहीं। सुर वाले अक्षर (ਘ ਝ ਢ ਧ ਭ) रिकॉर्डिंग के लिए छोड़े गए हैं। |
| app/learn/step.tsx | For the real Punjabi sound you can add one: open Settings, then Accessibility, then Text-to-speech output, choose Google's engine and install the Punjabi (India) voice. Then close and open the app again. | ਅਸਲੀ ਪੰਜਾਬੀ ਧੁਨੀ ਲਈ ਤੁਸੀਂ ਇੱਕ ਜੋੜ ਸਕਦੇ ਹੋ: ਸੈਟਿੰਗਜ਼ ਖੋਲ੍ਹੋ, ਫਿਰ ਐਕਸੈਸਬਿਲਟੀ, ਫਿਰ ਟੈਕਸਟ-ਟੂ-ਸਪੀਚ ਆਉਟਪੁੱਟ, ਗੂਗਲ ਦਾ ਇੰਜਣ ਚੁਣੋ ਅਤੇ ਪੰਜਾਬੀ (ਭਾਰਤ) ਆਵਾਜ਼ ਇੰਸਟਾਲ ਕਰੋ। ਫਿਰ ਐਪ ਬੰਦ ਕਰਕੇ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ। | असली पंजाबी ध्वनि के लिए आप एक जोड़ सकते हैं: सेटिंग्स खोलें, फिर एक्सेसिबिलिटी, फिर टेक्स्ट-टू-स्पीच आउटपुट, गूगल का इंजन चुनें और पंजाबी (भारत) आवाज़ इंस्टॉल करें। फिर ऐप बंद करके दोबारा खोलें। |
| app/learn/step.tsx | For the real Punjabi sound, ask a Punjabi reader to say the letters with you. | ਅਸਲੀ ਪੰਜਾਬੀ ਧੁਨੀ ਲਈ, ਕਿਸੇ ਪੰਜਾਬੀ ਪੜ੍ਹਨ ਵਾਲੇ ਨੂੰ ਆਪਣੇ ਨਾਲ ਅੱਖਰ ਬੋਲਣ ਲਈ ਕਹੋ। | असली पंजाबी ध्वनि के लिए, किसी पंजाबी पढ़ने वाले से अपने साथ अक्षर बोलने को कहें। |
| app/learn/step.tsx | So the sounds are written in English letters. You can add one: open Settings, then Accessibility, then Text-to-speech output, choose Google's engine and install the Punjabi (India) voice. Then close and open the app again. It is a computer voice, so check Gurbani with a Giani or teacher. | ਇਸ ਲਈ ਧੁਨੀਆਂ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖੀਆਂ ਹਨ। ਤੁਸੀਂ ਇੱਕ ਜੋੜ ਸਕਦੇ ਹੋ: ਸੈਟਿੰਗਜ਼ ਖੋਲ੍ਹੋ, ਫਿਰ ਐਕਸੈਸਬਿਲਟੀ, ਫਿਰ ਟੈਕਸਟ-ਟੂ-ਸਪੀਚ ਆਉਟਪੁੱਟ, ਗੂਗਲ ਦਾ ਇੰਜਣ ਚੁਣੋ ਅਤੇ ਪੰਜਾਬੀ (ਭਾਰਤ) ਆਵਾਜ਼ ਇੰਸਟਾਲ ਕਰੋ। ਫਿਰ ਐਪ ਬੰਦ ਕਰਕੇ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ। ਇਹ ਕੰਪਿਊਟਰ ਦੀ ਆਵਾਜ਼ ਹੈ, ਇਸ ਲਈ ਗੁਰਬਾਣੀ ਕਿਸੇ ਗਿਆਨੀ ਜਾਂ ਅਧਿਆਪਕ ਤੋਂ ਪੱਕੀ ਕਰੋ। | इसलिए ध्वनियाँ अंग्रेज़ी अक्षरों में लिखी हैं। आप एक जोड़ सकते हैं: सेटिंग्स खोलें, फिर एक्सेसिबिलिटी, फिर टेक्स्ट-टू-स्पीच आउटपुट, गूगल का इंजन चुनें और पंजाबी (भारत) आवाज़ इंस्टॉल करें। फिर ऐप बंद करके दोबारा खोलें। यह कंप्यूटर की आवाज़ है, इसलिए गुरबाणी किसी ज्ञानी या शिक्षक से पक्की कर लें। |
| app/learn/step.tsx | So the sounds are written in English letters. This device has no Punjabi text-to-speech voice, so ask a Punjabi reader to say the letters with you. | ਇਸ ਲਈ ਧੁਨੀਆਂ ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਵਿੱਚ ਲਿਖੀਆਂ ਹਨ। ਇਸ ਡਿਵਾਈਸ ਵਿੱਚ ਪੰਜਾਬੀ ਟੈਕਸਟ-ਟੂ-ਸਪੀਚ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਕਿਸੇ ਪੰਜਾਬੀ ਪੜ੍ਹਨ ਵਾਲੇ ਨੂੰ ਆਪਣੇ ਨਾਲ ਅੱਖਰ ਬੋਲਣ ਲਈ ਕਹੋ। | इसलिए ध्वनियाँ अंग्रेज़ी अक्षरों में लिखी हैं। इस डिवाइस में पंजाबी टेक्स्ट-टू-स्पीच आवाज़ नहीं है, इसलिए किसी पंजाबी पढ़ने वाले से अपने साथ अक्षर बोलने को कहें। |
| app/learn/step.tsx | New words | ਨਵੇਂ ਸ਼ਬਦ | नए शब्द |
| app/learn/step.tsx | Next page | ਅਗਲਾ ਪੰਨਾ | अगला पृष्ठ |
| app/learn/step.tsx | I have read along | ਮੈਂ ਨਾਲ-ਨਾਲ ਪੜ੍ਹ ਲਿਆ ਹੈ | मैंने साथ-साथ पढ़ लिया है |
| app/learn/step.tsx | Read it again | ਫਿਰ ਪੜ੍ਹੋ | फिर पढ़ें |
| app/learn/step.tsx | You have read this step along. Well done. | ਤੁਸੀਂ ਇਹ ਕਦਮ ਨਾਲ-ਨਾਲ ਪੜ੍ਹ ਲਿਆ ਹੈ। ਬਹੁਤ ਵਧੀਆ। | आपने यह कदम साथ-साथ पढ़ लिया है। बहुत बढ़िया। |
| app/learn/step.tsx | You have finished the course. | ਤੁਸੀਂ ਕੋਰਸ ਪੂਰਾ ਕਰ ਲਿਆ ਹੈ। | आपने कोर्स पूरा कर लिया है। |
| app/learn/step.tsx | Gurbani is read along here, slowly and with respect. There is no check and no score. | ਗੁਰਬਾਣੀ ਇੱਥੇ ਨਾਲ-ਨਾਲ, ਹੌਲੀ ਅਤੇ ਸਤਿਕਾਰ ਨਾਲ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। ਕੋਈ ਜਾਂਚ ਨਹੀਂ ਅਤੇ ਕੋਈ ਅੰਕ ਨਹੀਂ। | गुरबाणी यहाँ साथ-साथ, धीरे और आदर से पढ़ी जाती है। कोई जाँच नहीं और कोई अंक नहीं। |
| app/learn/step.tsx | No one has recorded this yet, and a computer voice never reads Gurbani here. Please learn its sound from a Giani or a teacher. | ਇਸ ਦੀ ਰਿਕਾਰਡਿੰਗ ਅਜੇ ਕਿਸੇ ਨੇ ਨਹੀਂ ਕੀਤੀ, ਅਤੇ ਕੰਪਿਊਟਰ ਦੀ ਆਵਾਜ਼ ਇੱਥੇ ਗੁਰਬਾਣੀ ਕਦੇ ਨਹੀਂ ਪੜ੍ਹਦੀ। ਇਸ ਦਾ ਉਚਾਰਨ ਕਿਸੇ ਗਿਆਨੀ ਜੀ ਜਾਂ ਅਧਿਆਪਕ ਤੋਂ ਸਿੱਖੋ। | इसकी रिकॉर्डिंग अभी किसी ने नहीं की, और कंप्यूटर की आवाज़ यहाँ गुरबाणी कभी नहीं पढ़ती। इसका उच्चारण किसी ज्ञानी जी या अध्यापक से सीखें। |
| app/learn/step.tsx | Take the quick check again | ਛੋਟੀ ਜਾਂਚ ਫਿਰ ਕਰੋ | छोटी जाँच फिर करें |
| app/learn/step.tsx | Start the quick check | ਛੋਟੀ ਜਾਂਚ ਸ਼ੁਰੂ ਕਰੋ | छोटी जाँच शुरू करें |
| app/learn/record.tsx | Recording the letters in the app is not switched on. | ਐਪ ਵਿੱਚ ਅੱਖਰਾਂ ਦੀ ਰਿਕਾਰਡਿੰਗ ਚਾਲੂ ਨਹੀਂ ਹੈ। | ऐप में अक्षरों की रिकॉर्डिंग चालू नहीं है। |
| app/learn/record.tsx | Opening the recorder | ਰਿਕਾਰਡਰ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ | रिकॉर्डर खुल रहा है |
| app/learn/record.tsx | This is for the person the app's owner chose to record the Gurmukhi letters, vowel signs and words, so learners hear a real voice instead of a computer voice. | ਇਹ ਉਸ ਵਿਅਕਤੀ ਲਈ ਹੈ ਜਿਸ ਨੂੰ ਐਪ ਦੇ ਮਾਲਕ ਨੇ ਗੁਰਮੁਖੀ ਅੱਖਰ, ਲਗਾਂ ਮਾਤਰਾਂ ਅਤੇ ਸ਼ਬਦ ਰਿਕਾਰਡ ਕਰਨ ਲਈ ਚੁਣਿਆ ਹੈ, ਤਾਂ ਜੋ ਸਿੱਖਣ ਵਾਲੇ ਕੰਪਿਊਟਰ ਦੀ ਆਵਾਜ਼ ਦੀ ਥਾਂ ਅਸਲੀ ਆਵਾਜ਼ ਸੁਣਨ। | यह उस व्यक्ति के लिए है जिसे ऐप के मालिक ने गुरमुखी अक्षर, मात्राएँ और शब्द रिकॉर्ड करने के लिए चुना है, ताकि सीखने वाले कंप्यूटर की आवाज़ की जगह असली आवाज़ सुनें। |
| app/learn/record.tsx | Enter the recorder code the owner gave you. It looks like ABCD-EFGH-JKMN. It is kept on this phone or in this browser only, until you sign out here. | ਮਾਲਕ ਵੱਲੋਂ ਦਿੱਤਾ ਰਿਕਾਰਡਰ ਕੋਡ ਭਰੋ। ਇਹ ABCD-EFGH-JKMN ਵਰਗਾ ਦਿਸਦਾ ਹੈ। ਇਹ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਜਾਂ ਇਸ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਇੱਥੋਂ ਸਾਈਨ ਆਊਟ ਨਹੀਂ ਕਰਦੇ। | मालिक का दिया रिकॉर्डर कोड भरें। यह ABCD-EFGH-JKMN जैसा दिखता है। यह केवल इसी फ़ोन या इसी ब्राउज़र में रखा जाता है, जब तक आप यहाँ से साइन आउट नहीं करते। |
| app/learn/record.tsx | Recorder code | ਰਿਕਾਰਡਰ ਕੋਡ | रिकॉर्डर कोड |
| app/learn/record.tsx | A code has 12 letters and digits, like ABCD-EFGH-JKMN. | ਕੋਡ ਵਿੱਚ 12 ਅੱਖਰ ਅਤੇ ਅੰਕ ਹੁੰਦੇ ਹਨ, ਜਿਵੇਂ ABCD-EFGH-JKMN। | कोड में 12 अक्षर और अंक होते हैं, जैसे ABCD-EFGH-JKMN। |
| app/learn/record.tsx | Start recording | ਰਿਕਾਰਡਿੰਗ ਸ਼ੁਰੂ ਕਰੋ | रिकॉर्डिंग शुरू करें |
| app/learn/record.tsx | Recording as {name} | {name} ਵਜੋਂ ਰਿਕਾਰਡਿੰਗ | {name} के रूप में रिकॉर्डिंग |
| app/learn/record.tsx | Your recordings go straight into the course, where learners hear them before the phone's voice. | ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਸਿੱਧੀਆਂ ਕੋਰਸ ਵਿੱਚ ਜਾਂਦੀਆਂ ਹਨ, ਜਿੱਥੇ ਸਿੱਖਣ ਵਾਲੇ ਉਨ੍ਹਾਂ ਨੂੰ ਫ਼ੋਨ ਦੀ ਆਵਾਜ਼ ਤੋਂ ਪਹਿਲਾਂ ਸੁਣਦੇ ਹਨ। | आपकी रिकॉर्डिंग सीधे कोर्स में जाती हैं, जहाँ सीखने वाले उन्हें फ़ोन की आवाज़ से पहले सुनते हैं। |
| app/learn/record.tsx | Your recordings go to the owner, who approves each one before learners hear it. | ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਮਾਲਕ ਕੋਲ ਜਾਂਦੀਆਂ ਹਨ, ਜੋ ਸਿੱਖਣ ਵਾਲਿਆਂ ਦੇ ਸੁਣਨ ਤੋਂ ਪਹਿਲਾਂ ਹਰ ਇੱਕ ਨੂੰ ਮਨਜ਼ੂਰ ਕਰਦਾ ਹੈ। | आपकी रिकॉर्डिंग मालिक के पास जाती हैं, जो सीखने वालों के सुनने से पहले हर एक को मंज़ूर करता है। |
| app/learn/record.tsx | {approved} of {total} in the course · {pending} waiting for Approve · {none} not recorded yet | {total} ਵਿੱਚੋਂ {approved} ਕੋਰਸ ਵਿੱਚ · {pending} ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ · {none} ਅਜੇ ਰਿਕਾਰਡ ਨਹੀਂ ਹੋਏ | {total} में से {approved} कोर्स में · {pending} मंज़ूरी की प्रतीक्षा में · {none} अभी रिकॉर्ड नहीं हुए |
| app/learn/record.tsx | Sign out of the recorder on this device | ਇਸ ਡਿਵਾਈਸ ਤੇ ਰਿਕਾਰਡਰ ਤੋਂ ਸਾਈਨ ਆਊਟ ਕਰੋ | इस डिवाइस पर रिकॉर्डर से साइन आउट करें |
| app/learn/record.tsx | I agree my voice recordings are used in Sangat Saathi | ਮੈਂ ਸਹਿਮਤ ਹਾਂ ਕਿ ਮੇਰੀਆਂ ਆਵਾਜ਼ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਸੰਗਤ ਸਾਥੀ ਵਿੱਚ ਵਰਤੀਆਂ ਜਾਣ | मैं सहमत हूँ कि मेरी आवाज़ की रिकॉर्डिंग संगत साथी में उपयोग की जाएँ |
| app/learn/record.tsx | Learners of the app hear them. You can take your own recordings out here at any time. | ਐਪ ਦੇ ਸਿੱਖਣ ਵਾਲੇ ਉਨ੍ਹਾਂ ਨੂੰ ਸੁਣਦੇ ਹਨ। ਤੁਸੀਂ ਆਪਣੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਕਿਸੇ ਵੀ ਸਮੇਂ ਇੱਥੋਂ ਹਟਾ ਸਕਦੇ ਹੋ। | ऐप के सीखने वाले उन्हें सुनते हैं। आप अपनी रिकॉर्डिंग कभी भी यहाँ से हटा सकते हैं। |
| app/learn/record.tsx | {kind} ({n} left) | {kind} ({n} ਬਾਕੀ) | {kind} ({n} बाकी) |
| app/learn/record.tsx | Not recorded yet | ਅਜੇ ਰਿਕਾਰਡ ਨਹੀਂ ਹੋਏ | अभी रिकॉर्ड नहीं हुए |
| app/learn/record.tsx | In the course | ਕੋਰਸ ਵਿੱਚ | कोर्स में |
| app/learn/record.tsx | Waiting | ਉਡੀਕ ਵਿੱਚ | प्रतीक्षा में |
| app/learn/record.tsx | Everything here has a recording. Choose All to hear or redo one. | ਇੱਥੇ ਹਰ ਚੀਜ਼ ਦੀ ਰਿਕਾਰਡਿੰਗ ਹੈ। ਸੁਣਨ ਜਾਂ ਦੁਬਾਰਾ ਕਰਨ ਲਈ "ਸਾਰੇ" ਚੁਣੋ। | यहाँ हर चीज़ की रिकॉर्डिंग है। सुनने या दोबारा करने के लिए "सभी" चुनें। |
| app/learn/record.tsx | Nothing here. | ਇੱਥੇ ਕੁਝ ਨਹੀਂ। | यहाँ कुछ नहीं। |
| app/learn/record.tsx | Tick that you agree first (above), then use the recording. | ਪਹਿਲਾਂ (ਉੱਪਰ) ਟਿੱਕ ਕਰੋ ਕਿ ਤੁਸੀਂ ਸਹਿਮਤ ਹੋ, ਫਿਰ ਰਿਕਾਰਡਿੰਗ ਵਰਤੋ। | पहले (ऊपर) टिक करें कि आप सहमत हैं, फिर रिकॉर्डिंग उपयोग करें। |
| app/learn/record.tsx | Saved. Learners now hear your recording in the course. | ਸੰਭਾਲ ਲਈ ਗਈ। ਸਿੱਖਣ ਵਾਲੇ ਹੁਣ ਕੋਰਸ ਵਿੱਚ ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ ਸੁਣਦੇ ਹਨ। | सहेज ली गई। सीखने वाले अब कोर्स में आपकी रिकॉर्डिंग सुनते हैं। |
| app/learn/record.tsx | Sent. It waits for the owner's Approve. | ਭੇਜ ਦਿੱਤੀ ਗਈ। ਇਹ ਮਾਲਕ ਦੀ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | भेज दी गई। यह मालिक की मंज़ूरी की प्रतीक्षा करती है। |
| app/learn/record.tsx | Taken out of the course. Learners hear the computer voice for it again, where there is one. | ਕੋਰਸ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤੀ ਗਈ। ਸਿੱਖਣ ਵਾਲੇ ਇਸ ਲਈ ਫਿਰ ਕੰਪਿਊਟਰ ਦੀ ਆਵਾਜ਼ ਸੁਣਦੇ ਹਨ, ਜਿੱਥੇ ਇਹ ਹੈ। | कोर्स से हटा दी गई। सीखने वाले इसके लिए फिर कंप्यूटर की आवाज़ सुनते हैं, जहाँ वह है। |
| app/learn/record.tsx | Taken out. It is no longer waiting for Approve. | ਹਟਾ ਦਿੱਤੀ ਗਈ। ਇਹ ਹੁਣ ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ ਨਹੀਂ ਹੈ। | हटा दी गई। यह अब मंज़ूरी की प्रतीक्षा में नहीं है। |
| app/learn/record.tsx | Your recording of this one is approved and in the course. To record it again, ask the owner to send it back to pending first. | ਇਸ ਦੀ ਤੁਹਾਡੀ ਰਿਕਾਰਡਿੰਗ ਮਨਜ਼ੂਰ ਹੋ ਕੇ ਕੋਰਸ ਵਿੱਚ ਹੈ। ਇਸ ਨੂੰ ਦੁਬਾਰਾ ਰਿਕਾਰਡ ਕਰਨ ਲਈ, ਪਹਿਲਾਂ ਮਾਲਕ ਨੂੰ ਇਸ ਨੂੰ ਉਡੀਕ ਵਿੱਚ ਵਾਪਸ ਭੇਜਣ ਲਈ ਕਹੋ। | इसकी आपकी रिकॉर्डिंग मंज़ूर होकर कोर्स में है। इसे दोबारा रिकॉर्ड करने के लिए, पहले मालिक से इसे प्रतीक्षा में वापस भेजने को कहें। |
| app/learn/record.tsx | This one already has a recording by someone else. Only the owner can replace it. | ਇਸ ਦੀ ਰਿਕਾਰਡਿੰਗ ਪਹਿਲਾਂ ਹੀ ਕਿਸੇ ਹੋਰ ਨੇ ਕੀਤੀ ਹੈ। ਸਿਰਫ਼ ਮਾਲਕ ਇਸ ਨੂੰ ਬਦਲ ਸਕਦਾ ਹੈ। | इसकी रिकॉर्डिंग पहले ही किसी और ने की है। केवल मालिक इसे बदल सकता है। |
| app/learn/record.tsx | This device cannot record here. On a computer, use a browser with a microphone and allow it when asked. | ਇਹ ਡਿਵਾਈਸ ਇੱਥੇ ਰਿਕਾਰਡ ਨਹੀਂ ਕਰ ਸਕਦਾ। ਕੰਪਿਊਟਰ ਤੇ, ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਵਾਲਾ ਬ੍ਰਾਊਜ਼ਰ ਵਰਤੋ ਅਤੇ ਪੁੱਛਣ ਤੇ ਇਜਾਜ਼ਤ ਦਿਓ। | यह डिवाइस यहाँ रिकॉर्ड नहीं कर सकता। कंप्यूटर पर, माइक्रोफ़ोन वाला ब्राउज़र उपयोग करें और पूछने पर अनुमति दें। |
| app/learn/record.tsx | The microphone was not allowed. Allow it in the phone's or browser's settings, then try again. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਦਿੱਤੀ ਗਈ। ਫ਼ੋਨ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦੀਆਂ ਸੈਟਿੰਗਜ਼ ਵਿੱਚ ਇਜਾਜ਼ਤ ਦਿਓ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | माइक्रोफ़ोन की अनुमति नहीं दी गई। फ़ोन या ब्राउज़र की सेटिंग्स में अनुमति दें, फिर दोबारा कोशिश करें। |
| app/learn/record.tsx | No voice was heard. Check that the microphone is on, then record again. | ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ ਸੁਣੀ ਗਈ। ਵੇਖੋ ਕਿ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਚਾਲੂ ਹੈ, ਫਿਰ ਦੁਬਾਰਾ ਰਿਕਾਰਡ ਕਰੋ। | कोई आवाज़ नहीं सुनी गई। देखें कि माइक्रोफ़ोन चालू है, फिर दोबारा रिकॉर्ड करें। |
| app/learn/record.tsx | Stop (stops by itself in {n} s) | ਰੁਕੋ (ਆਪਣੇ-ਆਪ {n} ਸਕਿੰਟ ਵਿੱਚ ਰੁਕਦੀ ਹੈ) | रुकें (अपने-आप {n} सेकंड में रुकती है) |
| app/learn/record.tsx | Redo: record again | ਦੁਬਾਰਾ: ਫਿਰ ਰਿਕਾਰਡ ਕਰੋ | दोबारा: फिर रिकॉर्ड करें |
| app/learn/record.tsx | Record | ਰਿਕਾਰਡ ਕਰੋ | रिकॉर्ड करें |
| app/learn/record.tsx | Record a new one | ਨਵੀਂ ਰਿਕਾਰਡ ਕਰੋ | नई रिकॉर्ड करें |
| app/learn/record.tsx | Say it once, clearly, as you would teach it. Recording stops by itself after {n} seconds. | ਇਸ ਨੂੰ ਇੱਕ ਵਾਰ, ਸਾਫ਼, ਉਵੇਂ ਬੋਲੋ ਜਿਵੇਂ ਤੁਸੀਂ ਸਿਖਾਓਗੇ। ਰਿਕਾਰਡਿੰਗ {n} ਸਕਿੰਟ ਬਾਅਦ ਆਪਣੇ-ਆਪ ਰੁਕ ਜਾਂਦੀ ਹੈ। | इसे एक बार, साफ़, वैसे बोलें जैसे आप सिखाएँगे। रिकॉर्डिंग {n} सेकंड बाद अपने-आप रुक जाती है। |
| app/learn/record.tsx | Hear my recording | ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਸੁਣੋ | मेरी रिकॉर्डिंग सुनें |
| app/learn/record.tsx | Sending | ਭੇਜ ਰਿਹਾ ਹੈ | भेज रहा है |
| app/learn/record.tsx | Use this recording | ਇਹ ਰਿਕਾਰਡਿੰਗ ਵਰਤੋ | यह रिकॉर्डिंग उपयोग करें |
| app/learn/record.tsx | Send for approval | ਮਨਜ਼ੂਰੀ ਲਈ ਭੇਜੋ | मंज़ूरी के लिए भेजें |
| app/learn/record.tsx | Next not recorded | ਅਗਲੀ ਜੋ ਰਿਕਾਰਡ ਨਹੀਂ ਹੋਈ | अगली जो रिकॉर्ड नहीं हुई |
| app/learn/record.tsx | Take my recording out | ਮੇਰੀ ਰਿਕਾਰਡਿੰਗ ਹਟਾਓ | मेरी रिकॉर्डिंग हटाएँ |
| app/gurus.tsx | The Ten Gurus | ਦਸ ਗੁਰੂ ਸਾਹਿਬਾਨ | दस गुरु साहिबान |
| app/gurus.tsx | Ten lives, one light, passed from Guru to Guru. | ਦਸ ਜੀਵਨ, ਇੱਕ ਜੋਤ, ਗੁਰੂ ਤੋਂ ਗੁਰੂ ਤੱਕ ਸੌਂਪੀ ਗਈ। | दस जीवन, एक ज्योति, गुरु से गुरु को सौंपी गई। |
| app/gurus.tsx | No Gurus to show yet. | ਅਜੇ ਦਿਖਾਉਣ ਲਈ ਕੋਈ ਗੁਰੂ ਨਹੀਂ। | अभी दिखाने के लिए कोई गुरु नहीं। |
| app/guru/[id].tsx | Next Guru | ਅਗਲੇ ਗੁਰੂ | अगले गुरु |
| app/guru/[id].tsx | Previous Guru | ਪਿਛਲੇ ਗੁਰੂ | पिछले गुरु |
| app/guru/[id].tsx | Next Guru: {name} | ਅਗਲੇ ਗੁਰੂ: {name} | अगले गुरु: {name} |
| app/guru/[id].tsx | Previous Guru: {name} | ਪਿਛਲੇ ਗੁਰੂ: {name} | पिछले गुरु: {name} |
| app/guru/[id].tsx | This page isn't available. It may have been removed or renamed. | ਇਹ ਪੰਨਾ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਹੋ ਸਕਦਾ ਹੈ ਇਹ ਹਟਾ ਦਿੱਤਾ ਗਿਆ ਹੋਵੇ ਜਾਂ ਇਸ ਦਾ ਨਾਮ ਬਦਲ ਗਿਆ ਹੋਵੇ। | यह पेज उपलब्ध नहीं है। हो सकता है इसे हटा दिया गया हो या इसका नाम बदल गया हो। |
| app/guru/[id].tsx | All Gurus | ਸਾਰੇ ਗੁਰੂ ਸਾਹਿਬਾਨ | सभी गुरु साहिबान |
| app/guru/[id].tsx | The first Guru | ਪਹਿਲੇ ਗੁਰੂ | पहले गुरु |
| app/guru/[id].tsx | The second Guru | ਦੂਜੇ ਗੁਰੂ | दूसरे गुरु |
| app/guru/[id].tsx | The third Guru | ਤੀਜੇ ਗੁਰੂ | तीसरे गुरु |
| app/guru/[id].tsx | The fourth Guru | ਚੌਥੇ ਗੁਰੂ | चौथे गुरु |
| app/guru/[id].tsx | The fifth Guru | ਪੰਜਵੇਂ ਗੁਰੂ | पाँचवें गुरु |
| app/guru/[id].tsx | The sixth Guru | ਛੇਵੇਂ ਗੁਰੂ | छठे गुरु |
| app/guru/[id].tsx | The seventh Guru | ਸੱਤਵੇਂ ਗੁਰੂ | सातवें गुरु |
| app/guru/[id].tsx | The eighth Guru | ਅੱਠਵੇਂ ਗੁਰੂ | आठवें गुरु |
| app/guru/[id].tsx | The ninth Guru | ਨੌਵੇਂ ਗੁਰੂ | नौवें गुरु |
| app/guru/[id].tsx | The tenth Guru | ਦਸਵੇਂ ਗੁਰੂ | दसवें गुरु |
| app/guru/[id].tsx | Born | ਜਨਮ | जन्म |
| app/guru/[id].tsx | Place of birth | ਜਨਮ ਸਥਾਨ | जन्म स्थान |
| app/guru/[id].tsx | Guru (founder) | ਗੁਰੂ (ਬਾਨੀ) | गुरु (संस्थापक) |
| app/guru/[id].tsx | Guruship | ਗੁਰਗੱਦੀ | गुरुगद्दी |
| app/guru/[id].tsx | Life | ਜੀਵਨ | जीवन |
| app/guru/[id].tsx | Key teachings | ਮੁੱਖ ਸਿੱਖਿਆਵਾਂ | मुख्य शिक्षाएँ |
| app/guru/[id].tsx | Related sakhis | ਸੰਬੰਧਿਤ ਸਾਖੀਆਂ | संबंधित साखियाँ |
| app/guru/[id].tsx | , day to be confirmed with your Gurdwara | , ਦਿਨ ਆਪਣੇ ਗੁਰਦੁਆਰੇ ਤੋਂ ਪੱਕਾ ਕਰੋ | , दिन अपने गुरुद्वारे से पक्का करें |
| app/guru/[id].tsx | Banis whose heading names this Guru, or that the text above names. Not every shabad of the Guru is listed here. | ਉਹ ਬਾਣੀਆਂ ਜਿਨ੍ਹਾਂ ਦੇ ਸਿਰਲੇਖ ਵਿੱਚ, ਜਾਂ ਉੱਪਰਲੀ ਲਿਖਤ ਵਿੱਚ, ਇਹਨਾਂ ਗੁਰੂ ਸਾਹਿਬ ਦਾ ਨਾਮ ਹੈ। ਗੁਰੂ ਸਾਹਿਬ ਦੇ ਸਾਰੇ ਸ਼ਬਦ ਇੱਥੇ ਨਹੀਂ ਹਨ। | वे बाणियाँ जिनके शीर्षक में, या ऊपर के लेख में, इन गुरु साहिब का नाम है। गुरु साहिब के सभी शबद यहाँ नहीं हैं। |
| app/guru/[id].tsx | Banis | ਬਾਣੀਆਂ | बाणियाँ |
| app/guru/[id].tsx | , date to be confirmed | , ਤਾਰੀਖ਼ ਦੀ ਪੁਸ਼ਟੀ ਬਾਕੀ | , तारीख़ की पुष्टि बाकी |
| app/guru/[id].tsx | Open this day in the Calendar | ਇਸ ਦਿਨ ਨੂੰ ਕੈਲੰਡਰ ਵਿੱਚ ਖੋਲ੍ਹੋ | इस दिन को कैलेंडर में खोलें |
| app/guru/[id].tsx | Open its history | ਇਸ ਦਾ ਇਤਿਹਾਸ ਖੋਲ੍ਹੋ | इसका इतिहास खोलें |
| app/sakhis.tsx | {n} stories from Sikh history, told simply. | ਸਿੱਖ ਇਤਿਹਾਸ ਦੀਆਂ {n} ਕਹਾਣੀਆਂ, ਸਰਲ ਢੰਗ ਨਾਲ ਸੁਣਾਈਆਂ ਗਈਆਂ। | सिख इतिहास की {n} कहानियाँ, सरल ढंग से सुनाई गईं। |
| app/sakhis.tsx | Search stories | ਕਹਾਣੀਆਂ ਖੋਜੋ | कहानियाँ खोजें |
| app/sakhis.tsx | All stories | ਸਾਰੀਆਂ ਕਹਾਣੀਆਂ | सभी कहानियाँ |
| app/sakhis.tsx | Stories about {name} | {name} ਬਾਰੇ ਕਹਾਣੀਆਂ | {name} के बारे में कहानियाँ |
| app/sakhis.tsx | 1 story | 1 ਕਹਾਣੀ | 1 कहानी |
| app/sakhis.tsx | {n} stories | {n} ਕਹਾਣੀਆਂ | {n} कहानियाँ |
| app/sakhis.tsx | No stories match your search. | ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਕੋਈ ਕਹਾਣੀ ਨਹੀਂ ਮਿਲਦੀ। | आपकी खोज से कोई कहानी नहीं मिलती। |
| app/sakhis.tsx | No stories yet. | ਅਜੇ ਕੋਈ ਕਹਾਣੀ ਨਹੀਂ। | अभी कोई कहानी नहीं। |
| app/sakhis.tsx | Show all stories | ਸਾਰੀਆਂ ਕਹਾਣੀਆਂ ਵੇਖੋ | सभी कहानियाँ देखें |
| app/sakhi/[id].tsx | Sakhi | ਸਾਖੀ | साखी |
| app/sakhi/[id].tsx | Next | ਅਗਲੀ | अगली |
| app/sakhi/[id].tsx | Previous | ਪਿਛਲੀ | पिछली |
| app/sakhi/[id].tsx | Next story: {title} | ਅਗਲੀ ਕਹਾਣੀ: {title} | अगली कहानी: {title} |
| app/sakhi/[id].tsx | Previous story: {title} | ਪਿਛਲੀ ਕਹਾਣੀ: {title} | पिछली कहानी: {title} |
| app/sakhi/[id].tsx | This story isn't available. It may have been removed or renamed. | ਇਹ ਕਹਾਣੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। ਹੋ ਸਕਦਾ ਹੈ ਇਹ ਹਟਾ ਦਿੱਤੀ ਗਈ ਹੋਵੇ ਜਾਂ ਇਸ ਦਾ ਨਾਮ ਬਦਲ ਗਿਆ ਹੋਵੇ। | यह कहानी उपलब्ध नहीं है। हो सकता है इसे हटा दिया गया हो या इसका नाम बदल गया हो। |
| app/sakhi/[id].tsx | Smaller text | ਛੋਟੇ ਅੱਖਰ | छोटे अक्षर |
| app/sakhi/[id].tsx | Larger text | ਵੱਡੇ ਅੱਖਰ | बड़े अक्षर |
| app/sakhi/[id].tsx | Remove from Saved | ਸੰਭਾਲੇ ਹੋਏ ਵਿੱਚੋਂ ਹਟਾਓ | सहेजे हुए से हटाएँ |
| app/sakhi/[id].tsx | Save story | ਕਹਾਣੀ ਸੰਭਾਲੋ | कहानी सहेजें |
| app/sakhi/[id].tsx | Share story | ਕਹਾਣੀ ਸਾਂਝੀ ਕਰੋ | कहानी साझा करें |
| app/sakhi/[id].tsx | What it teaches | ਇਹ ਕੀ ਸਿਖਾਉਂਦੀ ਹੈ | यह क्या सिखाती है |
| app/names.tsx | {n} names with meanings, to choose with love. | ਪਿਆਰ ਨਾਲ ਚੁਣਨ ਲਈ ਅਰਥਾਂ ਸਮੇਤ {n} ਨਾਮ। | प्यार से चुनने के लिए अर्थ सहित {n} नाम। |
| app/names.tsx | Names with meanings, to choose with love. | ਪਿਆਰ ਨਾਲ ਚੁਣਨ ਲਈ ਅਰਥਾਂ ਸਮੇਤ ਨਾਮ। | प्यार से चुनने के लिए अर्थ सहित नाम। |
| app/names.tsx | Search names or meanings | ਨਾਮ ਜਾਂ ਅਰਥ ਖੋਜੋ | नाम या अर्थ खोजें |
| app/names.tsx | All names | ਸਾਰੇ ਨਾਮ | सभी नाम |
| app/names.tsx | My shortlist | ਮੇਰੀ ਪਸੰਦ ਦੀ ਸੂਚੀ | मेरी पसंद की सूची |
| app/names.tsx | My shortlist · {n} | ਮੇਰੀ ਪਸੰਦ ਦੀ ਸੂਚੀ · {n} | मेरी पसंद की सूची · {n} |
| app/names.tsx | Offline: showing the names saved in the app. | ਔਫ਼ਲਾਈਨ: ਐਪ ਵਿੱਚ ਸੰਭਾਲੇ ਨਾਮ ਦਿਖਾਏ ਜਾ ਰਹੇ ਹਨ। | ऑफ़लाइन: ऐप में सहेजे गए नाम दिखाए जा रहे हैं। |
| app/names.tsx | Loading names… | ਨਾਮ ਲੋਡ ਹੋ ਰਹੇ ਹਨ… | नाम लोड हो रहे हैं… |
| app/names.tsx | At Naam Karan the Hukamnama gives the first letter of the name. | ਨਾਮ ਕਰਨ ਵੇਲੇ ਹੁਕਮਨਾਮਾ ਨਾਮ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਦੱਸਦਾ ਹੈ। | नाम करण के समय हुकमनामा नाम का पहला अक्षर बताता है। |
| app/names.tsx | First letter (from the Hukamnama at Naam Karan) | ਪਹਿਲਾ ਅੱਖਰ (ਨਾਮ ਕਰਨ ਵੇਲੇ ਹੁਕਮਨਾਮੇ ਤੋਂ) | पहला अक्षर (नाम करण के समय हुकमनामे से) |
| app/names.tsx | 1 name kept | 1 ਨਾਮ ਸੰਭਾਲਿਆ | 1 नाम सहेजा |
| app/names.tsx | {n} names kept | {n} ਨਾਮ ਸੰਭਾਲੇ | {n} नाम सहेजे |
| app/names.tsx | 1 name | 1 ਨਾਮ | 1 नाम |
| app/names.tsx | {n} names | {n} ਨਾਮ | {n} नाम |
| app/names.tsx | Showing {shown} of {total} names | {total} ਵਿੱਚੋਂ {shown} ਨਾਮ ਦਿਖਾਏ ਜਾ ਰਹੇ ਹਨ | {total} में से {shown} नाम दिखाए जा रहे हैं |
| app/names.tsx | Remove filter {label} | ਫਿਲਟਰ {label} ਹਟਾਓ | फ़िल्टर {label} हटाएँ |
| app/names.tsx | Remove search {q} | ਖੋਜ {q} ਹਟਾਓ | खोज {q} हटाएँ |
| app/names.tsx | Remove first letter {letter} | ਪਹਿਲਾ ਅੱਖਰ {letter} ਹਟਾਓ | पहला अक्षर {letter} हटाएँ |
| app/names.tsx | Boys | ਮੁੰਡੇ | लड़के |
| app/names.tsx | Girls | ਕੁੜੀਆਂ | लड़कियाँ |
| app/names.tsx | Unisex | ਦੋਹਾਂ ਲਈ | दोनों के लिए |
| app/names.tsx | Boy | ਮੁੰਡਾ | लड़का |
| app/names.tsx | Girl | ਕੁੜੀ | लड़की |
| app/names.tsx | Unisex names only | ਸਿਰਫ਼ ਦੋਹਾਂ ਲਈ ਨਾਮ | केवल दोनों के लिए नाम |
| app/names.tsx | {label} names, including unisex | {label} ਦੇ ਨਾਮ, ਦੋਹਾਂ ਲਈ ਨਾਮ ਸਮੇਤ | {label} के नाम, दोनों के लिए नाम सहित |
| app/names.tsx | All first letters | ਸਾਰੇ ਪਹਿਲੇ ਅੱਖਰ | सभी पहले अक्षर |
| app/names.tsx | Names starting with {letter}, {count} | {letter} ਤੋਂ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੇ ਨਾਮ, {count} | {letter} से शुरू होने वाले नाम, {count} |
| app/names.tsx | loading | ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ | लोड हो रहा है |
| app/names.tsx | none yet | ਅਜੇ ਕੋਈ ਨਹੀਂ | अभी कोई नहीं |
| app/names.tsx | No names match your search. | ਤੁਹਾਡੀ ਖੋਜ ਨਾਲ ਕੋਈ ਨਾਮ ਨਹੀਂ ਮਿਲਦਾ। | आपकी खोज से कोई नाम नहीं मिलता। |
| app/names.tsx | No names yet. | ਅਜੇ ਕੋਈ ਨਾਮ ਨਹੀਂ। | अभी कोई नाम नहीं। |
| app/names.tsx | Show all names | ਸਾਰੇ ਨਾਮ ਵੇਖੋ | सभी नाम देखें |
| app/names.tsx | Show more names | ਹੋਰ ਨਾਮ ਵੇਖੋ | और नाम देखें |
| app/names.tsx | Your shortlist is empty. Tap the heart next to any name to keep it here. | ਤੁਹਾਡੀ ਪਸੰਦ ਦੀ ਸੂਚੀ ਖ਼ਾਲੀ ਹੈ। ਕਿਸੇ ਨਾਮ ਕੋਲ ਦਿਲ ਦਬਾਓ ਤਾਂ ਉਹ ਇੱਥੇ ਰਹੇਗਾ। | आपकी पसंद की सूची खाली है। किसी नाम के पास दिल दबाएँ तो वह यहाँ रहेगा। |
| app/names.tsx | Browse names | ਨਾਮ ਵੇਖੋ | नाम देखें |
| app/names.tsx | Share shortlist | ਸੂਚੀ ਸਾਂਝੀ ਕਰੋ | सूची साझा करें |
| app/names.tsx | Gender | ਲਿੰਗ | लिंग |
| app/names.tsx | First letter | ਪਹਿਲਾ ਅੱਖਰ | पहला अक्षर |
| app/names.tsx | Other names | ਹੋਰ ਨਾਮ | अन्य नाम |
| app/names.tsx | Names starting with {letter} | {letter} ਤੋਂ ਸ਼ੁਰੂ ਹੋਣ ਵਾਲੇ ਨਾਮ | {letter} से शुरू होने वाले नाम |
| app/names.tsx | Clear all | ਸਭ ਹਟਾਓ | सब हटाएँ |
| app/names.tsx | Clear all filters | ਸਾਰੇ ਫਿਲਟਰ ਹਟਾਓ | सभी फ़िल्टर हटाएँ |
| app/names.tsx | Shows the meaning and how to say it | ਅਰਥ ਅਤੇ ਬੋਲਣ ਦਾ ਢੰਗ ਦਿਖਾਉਂਦਾ ਹੈ | अर्थ और बोलने का तरीका दिखाता है |
| app/names.tsx | Remove {name} from shortlist | {name} ਨੂੰ ਪਸੰਦ ਦੀ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟਾਓ | {name} को पसंद की सूची से हटाएँ |
| app/names.tsx | Add {name} to shortlist | {name} ਨੂੰ ਪਸੰਦ ਦੀ ਸੂਚੀ ਵਿੱਚ ਜੋੜੋ | {name} को पसंद की सूची में जोड़ें |
| app/names.tsx | First letter {letter}, for Naam Karan | ਪਹਿਲਾ ਅੱਖਰ {letter}, ਨਾਮ ਕਰਨ ਲਈ | पहला अक्षर {letter}, नाम करण के लिए |
| app/names.tsx | First letter, for Naam Karan: | ਪਹਿਲਾ ਅੱਖਰ, ਨਾਮ ਕਰਨ ਲਈ: | पहला अक्षर, नाम करण के लिए: |
| app/names.tsx | Meaning | ਅਰਥ | अर्थ |
| app/names.tsx | No meaning added yet. | ਅਜੇ ਕੋਈ ਅਰਥ ਨਹੀਂ ਜੋੜਿਆ ਗਿਆ। | अभी कोई अर्थ नहीं जोड़ा गया। |
| app/names.tsx | The spelling and meaning are still to be checked by a Punjabi speaker. | ਸ਼ਬਦ-ਜੋੜ ਅਤੇ ਅਰਥ ਅਜੇ ਪੰਜਾਬੀ ਬੋਲਣ ਵਾਲੇ ਤੋਂ ਜਾਂਚਣੇ ਬਾਕੀ ਹਨ। | वर्तनी और अर्थ की जाँच अभी किसी पंजाबी भाषी से होनी बाकी है। |
| app/names.tsx | Where it comes from | ਇਹ ਕਿੱਥੋਂ ਆਇਆ | यह कहाँ से आया |
| app/names.tsx | How to say it | ਇਹ ਕਿਵੇਂ ਬੋਲਣਾ ਹੈ | इसे कैसे बोलें |
| app/names.tsx | A rough English guide. Capitals show the stressed part. | ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਮੋਟਾ ਜਿਹਾ ਸੰਕੇਤ। ਵੱਡੇ ਅੱਖਰ ਜ਼ੋਰ ਵਾਲਾ ਹਿੱਸਾ ਦਿਖਾਉਂਦੇ ਹਨ। | अंग्रेज़ी में मोटा-सा संकेत। बड़े अक्षर ज़ोर वाला हिस्सा दिखाते हैं। |
| app/names.tsx | Remove from shortlist | ਪਸੰਦ ਦੀ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟਾਓ | पसंद की सूची से हटाएँ |
| app/names.tsx | Add to shortlist | ਪਸੰਦ ਦੀ ਸੂਚੀ ਵਿੱਚ ਜੋੜੋ | पसंद की सूची में जोड़ें |
| app/personalities.tsx | Personalities and martyrs | ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ | व्यक्तित्व और शहीद |
| app/personalities.tsx | Short pages in our own words, with the sources the facts were checked in. | ਸਾਡੇ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਛੋਟੇ ਪੰਨੇ, ਉਹਨਾਂ ਸਰੋਤਾਂ ਸਮੇਤ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਤੱਥ ਪਰਖੇ ਗਏ। | हमारे अपने शब्दों में छोटे पेज, उन स्रोतों सहित जिनमें तथ्य जाँचे गए। |
| app/personalities.tsx | Search names | ਨਾਮ ਖੋਜੋ | नाम खोजें |
| app/personalities.tsx | Search personalities and martyrs | ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ ਖੋਜੋ | व्यक्तित्व और शहीद खोजें |
| app/personalities.tsx | Read the page | ਪੰਨਾ ਪੜ੍ਹੋ | पेज पढ़ें |
| app/personalities.tsx | Hide the page | ਪੰਨਾ ਲੁਕਾਓ | पेज छिपाएँ |
| app/historic-gurdwaras.tsx | Country | ਦੇਸ਼ | देश |
| app/history.tsx | About Sikhism | ਸਿੱਖ ਧਰਮ ਬਾਰੇ | सिख धर्म के बारे में |
| app/history.tsx | A short introduction in English, ਪੰਜਾਬੀ and हिंदी | ਅੰਗਰੇਜ਼ੀ, ਪੰਜਾਬੀ ਅਤੇ ਹਿੰਦੀ ਵਿੱਚ ਇੱਕ ਛੋਟੀ ਜਾਣ-ਪਛਾਣ | अंग्रेज़ी, पंजाबी और हिंदी में एक छोटा परिचय |
| app/history.tsx | Sikh personalities and martyrs | ਸਿੱਖ ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ | सिख व्यक्तित्व और शहीद |
| app/history.tsx | Short pages in our own words, with sources | ਸਾਡੇ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਛੋਟੇ ਪੰਨੇ, ਹਵਾਲਿਆਂ ਸਮੇਤ | हमारे अपने शब्दों में छोटे पेज, स्रोतों सहित |
| app/history.tsx | India and Pakistan: history, search and map | ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ: ਇਤਿਹਾਸ, ਖੋਜ ਅਤੇ ਨਕਸ਼ਾ | भारत और पाकिस्तान: इतिहास, खोज और नक्शा |
| app/history.tsx | Sikh terms and meanings | ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ ਅਤੇ ਅਰਥ | सिख शब्दावली और अर्थ |
| app/history.tsx | Searchable, in three languages | ਖੋਜਣਯੋਗ, ਤਿੰਨ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ | खोजने योग्य, तीन भाषाओं में |

## Privacy policy page: drafts for a native reader (96)

Written on 24 Dec 2026 in src/privacy/translations.ts, NOT read by a native speaker. The English itself still waits for the owner. This page is a promise to the people who use the app, so please check that each line says exactly what the English says, no more and no less ("only", "may", "never", numbers, days, who gets what), and then the language. {holes} are the owner's details. Until these are checked the page says at the top that it is a draft and that the English counts. When a line is checked, correct it in that file and run this script again.

| English | Punjabi draft | Hindi draft |
|---|---|---|
| (above a translation) This translation is still a draft and waits to be checked. Until then the English text is the one that counts. | ਇਹ ਅਨੁਵਾਦ ਅਜੇ ਖਰੜਾ ਹੈ ਅਤੇ ਇਸ ਦੀ ਜਾਂਚ ਬਾਕੀ ਹੈ। ਜਾਂਚ ਹੋਣ ਤੱਕ ਅੰਗਰੇਜ਼ੀ ਲਿਖਤ ਹੀ ਮੰਨੀ ਜਾਵੇਗੀ। | यह अनुवाद अभी मसौदा है और इसकी जाँच बाकी है। जाँच होने तक अंग्रेज़ी पाठ ही माना जाएगा। |
| (button) Read this page in English | ਇਹ ਪੰਨਾ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਪੜ੍ਹੋ | यह पन्ना अंग्रेज़ी में पढ़ें |
| (button) Read this page in Punjabi / in Hindi | ਇਹ ਪੰਨਾ ਪੰਜਾਬੀ ਵਿੱਚ ਪੜ੍ਹੋ | यह पन्ना हिंदी में पढ़ें |
| Last updated {date}. | ਆਖ਼ਰੀ ਵਾਰ {date} ਨੂੰ ਬਦਲੀ ਗਈ। | आख़िरी बार {date} को बदली गई। |
| Sangat Saathi is made by {owner}. | ਸੰਗਤ ਸਾਥੀ {owner} ਵੱਲੋਂ ਬਣਾਈ ਜਾਂਦੀ ਹੈ। | संगत साथी {owner} द्वारा बनाया जाता है। |
| This page says what happens to your information when you use Sangat Saathi on a phone or tablet, or on our website. | ਇਹ ਪੰਨਾ ਦੱਸਦਾ ਹੈ ਕਿ ਜਦੋਂ ਤੁਸੀਂ ਫ਼ੋਨ ਜਾਂ ਟੈਬਲੇਟ ਉੱਤੇ, ਜਾਂ ਸਾਡੀ ਵੈੱਬਸਾਈਟ ਉੱਤੇ ਸੰਗਤ ਸਾਥੀ ਵਰਤਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਦਾ ਕੀ ਹੁੰਦਾ ਹੈ। | यह पन्ना बताता है कि जब आप फ़ोन या टैबलेट पर, या हमारी वेबसाइट पर संगत साथी इस्तेमाल करते हैं, तो आपकी जानकारी का क्या होता है। |
| This page says what happens to your information when you use Sangat Saathi on a phone or tablet, or on our website, {website}. | ਇਹ ਪੰਨਾ ਦੱਸਦਾ ਹੈ ਕਿ ਜਦੋਂ ਤੁਸੀਂ ਫ਼ੋਨ ਜਾਂ ਟੈਬਲੇਟ ਉੱਤੇ, ਜਾਂ ਸਾਡੀ ਵੈੱਬਸਾਈਟ {website} ਉੱਤੇ ਸੰਗਤ ਸਾਥੀ ਵਰਤਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ ਦਾ ਕੀ ਹੁੰਦਾ ਹੈ। | यह पन्ना बताता है कि जब आप फ़ोन या टैबलेट पर, या हमारी वेबसाइट {website} पर संगत साथी इस्तेमाल करते हैं, तो आपकी जानकारी का क्या होता है। |
| In short | ਸੰਖੇਪ ਵਿੱਚ | संक्षेप में |
| You do not need an account. An account is only for saving your progress online. | ਤੁਹਾਨੂੰ ਖਾਤੇ ਦੀ ਲੋੜ ਨਹੀਂ ਹੈ। ਖਾਤਾ ਸਿਰਫ਼ ਤੁਹਾਡੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲਣ ਲਈ ਹੈ। | आपको खाते की ज़रूरत नहीं है। खाता केवल आपकी प्रगति ऑनलाइन सहेजने के लिए है। |
| You do not need an account. | ਤੁਹਾਨੂੰ ਖਾਤੇ ਦੀ ਲੋੜ ਨਹੀਂ ਹੈ। | आपको खाते की ज़रूरत नहीं है। |
| We ask for contact details only if you choose to post on Kirat, because people use them to reach you. | ਅਸੀਂ ਸੰਪਰਕ ਵੇਰਵੇ ਸਿਰਫ਼ ਉਦੋਂ ਮੰਗਦੇ ਹਾਂ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਕਿਰਤ ਵਿੱਚ ਪੋਸਟ ਪਾਉਂਦੇ ਹੋ, ਕਿਉਂਕਿ ਲੋਕ ਇਨ੍ਹਾਂ ਰਾਹੀਂ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਦੇ ਹਨ। | हम संपर्क विवरण केवल तब माँगते हैं जब आप अपनी मर्ज़ी से किरत में पोस्ट डालते हैं, क्योंकि लोग इन्हीं से आपसे संपर्क करते हैं। |
| The app does not ask for your name, email address or phone number. | ਐਪ ਤੁਹਾਡਾ ਨਾਮ, ਈਮੇਲ ਪਤਾ ਜਾਂ ਫ਼ੋਨ ਨੰਬਰ ਨਹੀਂ ਮੰਗਦੀ। | ऐप आपका नाम, ईमेल पता या फ़ोन नंबर नहीं माँगता। |
| Send feedback has a box for your name or contact, which you can leave empty. | "ਸੁਝਾਅ ਭੇਜੋ" ਵਿੱਚ ਤੁਹਾਡੇ ਨਾਮ ਜਾਂ ਸੰਪਰਕ ਲਈ ਇੱਕ ਖ਼ਾਨਾ ਹੈ, ਜਿਸ ਨੂੰ ਤੁਸੀਂ ਖ਼ਾਲੀ ਛੱਡ ਸਕਦੇ ਹੋ। | "सुझाव भेजें" में आपके नाम या संपर्क के लिए एक खाना है, जिसे आप खाली छोड़ सकते हैं। |
| What you save in the app stays on your device, unless you choose one of the features described below that send it. | ਜੋ ਕੁਝ ਤੁਸੀਂ ਐਪ ਵਿੱਚ ਸੰਭਾਲਦੇ ਹੋ, ਉਹ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਹੇਠਾਂ ਦੱਸੀਆਂ ਉਨ੍ਹਾਂ ਸਹੂਲਤਾਂ ਵਿੱਚੋਂ ਕੋਈ ਨਹੀਂ ਚੁਣਦੇ ਜੋ ਇਸ ਨੂੰ ਭੇਜਦੀਆਂ ਹਨ। | आप ऐप में जो कुछ सहेजते हैं, वह आपके डिवाइस में ही रहता है, जब तक आप नीचे बताई गई उन सुविधाओं में से कोई नहीं चुनते जो उसे भेजती हैं। |
| The app has no advertising, no analytics and no crash reporting, and it does not follow you across other apps or websites. We do not sell personal information. | ਐਪ ਵਿੱਚ ਨਾ ਇਸ਼ਤਿਹਾਰ ਹਨ, ਨਾ ਵਰਤੋਂ ਦਾ ਵਿਸ਼ਲੇਸ਼ਣ (ਐਨਾਲਿਟਿਕਸ) ਅਤੇ ਨਾ ਖ਼ਰਾਬੀ ਦੀਆਂ ਰਿਪੋਰਟਾਂ (ਕਰੈਸ਼ ਰਿਪੋਰਟਿੰਗ), ਅਤੇ ਇਹ ਹੋਰ ਐਪਾਂ ਜਾਂ ਵੈੱਬਸਾਈਟਾਂ ਉੱਤੇ ਤੁਹਾਡਾ ਪਿੱਛਾ ਨਹੀਂ ਕਰਦੀ। ਅਸੀਂ ਨਿੱਜੀ ਜਾਣਕਾਰੀ ਨਹੀਂ ਵੇਚਦੇ। | ऐप में न विज्ञापन हैं, न इस्तेमाल का विश्लेषण (एनालिटिक्स) और न ख़राबी की रिपोर्टें (क्रैश रिपोर्टिंग), और यह दूसरे ऐप या वेबसाइटों पर आपका पीछा नहीं करता। हम निजी जानकारी नहीं बेचते। |
| What stays on your device | ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ | आपके डिवाइस में क्या रहता है |
| The app keeps these in its own storage on your phone or in your browser: | ਐਪ ਇਹ ਚੀਜ਼ਾਂ ਤੁਹਾਡੇ ਫ਼ੋਨ ਜਾਂ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਵਿੱਚ, ਆਪਣੀ ਸਟੋਰੇਜ ਵਿੱਚ ਰੱਖਦੀ ਹੈ: | ऐप ये चीज़ें आपके फ़ोन या आपके ब्राउज़र में, अपनी स्टोरेज में रखता है: |
| settings, such as text size, language, translations and dark mode | ਸੈਟਿੰਗਾਂ, ਜਿਵੇਂ ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ, ਭਾਸ਼ਾ, ਅਨੁਵਾਦ ਅਤੇ ਗੂੜ੍ਹਾ ਮੋਡ | सेटिंग, जैसे अक्षरों का आकार, भाषा, अनुवाद और गहरा मोड |
| favourites, saved Hukamnamas, recent searches, and where you stopped reading or listening | ਮਨਪਸੰਦ ਚੀਜ਼ਾਂ, ਸੰਭਾਲੇ ਹੁਕਮਨਾਮੇ, ਹਾਲ ਦੀਆਂ ਖੋਜਾਂ, ਅਤੇ ਤੁਸੀਂ ਪੜ੍ਹਨਾ ਜਾਂ ਸੁਣਨਾ ਕਿੱਥੇ ਛੱਡਿਆ ਸੀ | पसंदीदा चीज़ें, सहेजे गए हुकमनामे, हाल की खोजें, और आपने पढ़ना या सुनना कहाँ छोड़ा था |
| Simran counts and goals, reminders and alarm times | ਸਿਮਰਨ ਦੀ ਗਿਣਤੀ ਅਤੇ ਟੀਚੇ, ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਅਲਾਰਮ ਦੇ ਸਮੇਂ | सिमरन की गिनती और लक्ष्य, रिमाइंडर और अलार्म के समय |
| your progress and practice in Learn | "ਸਿੱਖੋ" ਵਿੱਚ ਤੁਹਾਡੀ ਤਰੱਕੀ ਅਤੇ ਅਭਿਆਸ | "सीखें" में आपकी प्रगति और अभ्यास |
| recordings you download to listen offline, and recordings of your own voice | ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਸੁਣਨ ਲਈ ਤੁਹਾਡੀਆਂ ਡਾਊਨਲੋਡ ਕੀਤੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ, ਅਤੇ ਤੁਹਾਡੀ ਆਪਣੀ ਆਵਾਜ਼ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ | इंटरनेट के बिना सुनने के लिए आपकी डाउनलोड की गई रिकॉर्डिंग, और आपकी अपनी आवाज़ की रिकॉर्डिंग |
| the last Gurdwaras found, and the Gurdwaras you follow or have visited (the places, never where you were) | ਪਿਛਲੀ ਵਾਰ ਲੱਭੇ ਗੁਰਦੁਆਰੇ, ਅਤੇ ਉਹ ਗੁਰਦੁਆਰੇ ਜਿਨ੍ਹਾਂ ਨੂੰ ਤੁਸੀਂ ਫਾਲੋ ਕਰਦੇ ਹੋ ਜਾਂ ਜਿੱਥੇ ਜਾ ਚੁੱਕੇ ਹੋ (ਸਿਰਫ਼ ਥਾਵਾਂ, ਇਹ ਕਦੇ ਨਹੀਂ ਕਿ ਤੁਸੀਂ ਕਿੱਥੇ ਸੀ) | पिछली बार मिले गुरुद्वारे, और वे गुरुद्वारे जिन्हें आप फ़ॉलो करते हैं या जहाँ जा चुके हैं (केवल जगहें, यह कभी नहीं कि आप कहाँ थे) |
| your family tree and its photos | ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦਾ ਰੁੱਖ ਅਤੇ ਉਸ ਦੀਆਂ ਤਸਵੀਰਾਂ | आपके परिवार का वृक्ष और उसकी तस्वीरें |
| the list of Kirat posts you sent from this device, with the key that lets you change or delete them | ਇਸ ਡਿਵਾਈਸ ਤੋਂ ਭੇਜੀਆਂ ਤੁਹਾਡੀਆਂ ਕਿਰਤ ਪੋਸਟਾਂ ਦੀ ਸੂਚੀ, ਉਸ ਕੁੰਜੀ ਸਮੇਤ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕਦੇ ਹੋ | इस डिवाइस से भेजी गई आपकी किरत पोस्टों की सूची, उस कुंजी के साथ जिससे आप उन्हें बदल या मिटा सकते हैं |
| They are removed when you uninstall the app or clear its storage. If your phone makes its own backup, for example to Google or iCloud, that backup may hold a copy, under your phone’s settings. | ਜਦੋਂ ਤੁਸੀਂ ਐਪ ਨੂੰ ਫ਼ੋਨ ਤੋਂ ਹਟਾਉਂਦੇ ਹੋ ਜਾਂ ਉਸ ਦੀ ਸਟੋਰੇਜ ਸਾਫ਼ ਕਰਦੇ ਹੋ, ਤਾਂ ਇਹ ਚੀਜ਼ਾਂ ਮਿਟ ਜਾਂਦੀਆਂ ਹਨ। ਜੇ ਤੁਹਾਡਾ ਫ਼ੋਨ ਆਪਣਾ ਬੈਕਅੱਪ ਬਣਾਉਂਦਾ ਹੈ, ਜਿਵੇਂ Google ਜਾਂ iCloud ਵਿੱਚ, ਤਾਂ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਅਨੁਸਾਰ ਉਸ ਬੈਕਅੱਪ ਵਿੱਚ ਇਨ੍ਹਾਂ ਦੀ ਕਾਪੀ ਹੋ ਸਕਦੀ ਹੈ। | जब आप ऐप को फ़ोन से हटाते हैं या उसकी स्टोरेज साफ़ करते हैं, तो ये चीज़ें मिट जाती हैं। अगर आपका फ़ोन अपना बैकअप बनाता है, जैसे Google या iCloud में, तो आपके फ़ोन की सेटिंग के अनुसार उस बैकअप में इनकी कॉपी हो सकती है। |
| A family tree backup file is made, and shared, only when you ask for it. | ਪਰਿਵਾਰ ਦੇ ਰੁੱਖ ਦੀ ਬੈਕਅੱਪ ਫ਼ਾਈਲ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਕਹਿਣ ਤੇ ਬਣਾਈ ਅਤੇ ਸਾਂਝੀ ਕੀਤੀ ਜਾਂਦੀ ਹੈ। | परिवार के वृक्ष की बैकअप फ़ाइल केवल आपके कहने पर बनाई और साझा की जाती है। |
| Where the app gets its content | ਐਪ ਆਪਣੀ ਸਮੱਗਰੀ ਕਿੱਥੋਂ ਲੈਂਦੀ ਹੈ | ऐप अपनी सामग्री कहाँ से लेता है |
| To show and play content, the app asks these services for it. Like any request on the internet, each one receives your device’s IP address so that it can answer. | ਸਮੱਗਰੀ ਦਿਖਾਉਣ ਅਤੇ ਚਲਾਉਣ ਲਈ, ਐਪ ਇਨ੍ਹਾਂ ਸੇਵਾਵਾਂ ਤੋਂ ਉਹ ਮੰਗਦੀ ਹੈ। ਇੰਟਰਨੈੱਟ ਦੀ ਹਰ ਬੇਨਤੀ ਵਾਂਗ, ਹਰ ਸੇਵਾ ਨੂੰ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਦਾ IP ਪਤਾ ਮਿਲਦਾ ਹੈ, ਤਾਂ ਜੋ ਉਹ ਜਵਾਬ ਦੇ ਸਕੇ। | सामग्री दिखाने और चलाने के लिए, ऐप इन सेवाओं से उसे माँगता है। इंटरनेट के हर अनुरोध की तरह, हर सेवा को आपके डिवाइस का IP पता मिलता है, ताकि वह जवाब दे सके। |
| BaniDB, for Gurbani text and translations. When you search Gurbani, the words you type are sent to BaniDB. | BaniDB, ਗੁਰਬਾਣੀ ਦੇ ਪਾਠ ਅਤੇ ਅਨੁਵਾਦਾਂ ਲਈ। ਜਦੋਂ ਤੁਸੀਂ ਗੁਰਬਾਣੀ ਖੋਜਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੇ ਲਿਖੇ ਸ਼ਬਦ BaniDB ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ। | BaniDB, गुरबाणी के पाठ और अनुवादों के लिए। जब आप गुरबाणी खोजते हैं, तो आपके लिखे शब्द BaniDB को भेजे जाते हैं। |
| Our own server, for lists, settings and other content. When you search a list that is kept there, the words you type are sent to it. It does not keep a record of requests. To stop misuse it counts how often an IP address asks, in memory only. | ਸਾਡਾ ਆਪਣਾ ਸਰਵਰ, ਸੂਚੀਆਂ, ਸੈਟਿੰਗਾਂ ਅਤੇ ਹੋਰ ਸਮੱਗਰੀ ਲਈ। ਜਦੋਂ ਤੁਸੀਂ ਉੱਥੇ ਰੱਖੀ ਕਿਸੇ ਸੂਚੀ ਵਿੱਚ ਖੋਜਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੇ ਲਿਖੇ ਸ਼ਬਦ ਉਸ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ। ਇਹ ਬੇਨਤੀਆਂ ਦਾ ਰਿਕਾਰਡ ਨਹੀਂ ਰੱਖਦਾ। ਦੁਰਵਰਤੋਂ ਰੋਕਣ ਲਈ ਇਹ ਗਿਣਦਾ ਹੈ ਕਿ ਕੋਈ IP ਪਤਾ ਕਿੰਨੀ ਵਾਰ ਮੰਗਦਾ ਹੈ, ਅਤੇ ਇਹ ਗਿਣਤੀ ਸਿਰਫ਼ ਆਰਜ਼ੀ ਮੈਮਰੀ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ। | हमारा अपना सर्वर, सूचियों, सेटिंग और दूसरी सामग्री के लिए। जब आप वहाँ रखी किसी सूची में खोजते हैं, तो आपके लिखे शब्द उसे भेजे जाते हैं। यह अनुरोधों का रिकॉर्ड नहीं रखता। दुरुपयोग रोकने के लिए यह गिनता है कि कोई IP पता कितनी बार माँगता है, और यह गिनती केवल अस्थायी मेमोरी में रहती है। |
| The place that holds what you play. Audio and video come from the broadcaster, SikhLive.com, SGPC, SikhNet or our own server, or from the official YouTube, SoundCloud, Spotify or Apple Music players shown inside the app. Some pages also open inside the app. These services may use cookies under their own privacy policies. | ਉਹ ਥਾਂ ਜਿੱਥੇ ਤੁਹਾਡੀ ਚਲਾਈ ਚੀਜ਼ ਰੱਖੀ ਹੈ। ਆਡੀਓ ਅਤੇ ਵੀਡੀਓ ਪ੍ਰਸਾਰਕ, SikhLive.com, SGPC, SikhNet ਜਾਂ ਸਾਡੇ ਆਪਣੇ ਸਰਵਰ ਤੋਂ, ਜਾਂ ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਏ YouTube, SoundCloud, Spotify ਜਾਂ Apple Music ਦੇ ਅਧਿਕਾਰਤ ਪਲੇਅਰਾਂ ਤੋਂ ਆਉਂਦੇ ਹਨ। ਕੁਝ ਪੰਨੇ ਵੀ ਐਪ ਦੇ ਅੰਦਰ ਖੁੱਲ੍ਹਦੇ ਹਨ। ਇਹ ਸੇਵਾਵਾਂ ਆਪਣੀਆਂ ਪਰਦੇਦਾਰੀ ਨੀਤੀਆਂ ਅਨੁਸਾਰ ਕੂਕੀਜ਼ ਵਰਤ ਸਕਦੀਆਂ ਹਨ। | वह जगह जहाँ आपकी चलाई चीज़ रखी है। ऑडियो और वीडियो प्रसारक, SikhLive.com, SGPC, SikhNet या हमारे अपने सर्वर से, या ऐप के अंदर दिखाए गए YouTube, SoundCloud, Spotify या Apple Music के आधिकारिक प्लेयर से आते हैं। कुछ पन्ने भी ऐप के अंदर खुलते हैं। ये सेवाएँ अपनी गोपनीयता नीतियों के अनुसार कुकीज़ इस्तेमाल कर सकती हैं। |
| Google, for the map and directions you open for a Gurdwara. | Google, ਉਸ ਨਕਸ਼ੇ ਅਤੇ ਰਸਤੇ ਲਈ ਜੋ ਤੁਸੀਂ ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਲਈ ਖੋਲ੍ਹਦੇ ਹੋ। | Google, उस नक़्शे और रास्ते के लिए जो आप किसी गुरुद्वारे के लिए खोलते हैं। |
| OpenStreetMap, for maps and directions shown inside the app. | OpenStreetMap, ਐਪ ਦੇ ਅੰਦਰ ਦਿਖਾਏ ਨਕਸ਼ਿਆਂ ਅਤੇ ਰਸਤਿਆਂ ਲਈ। | OpenStreetMap, ऐप के अंदर दिखाए गए नक़्शों और रास्तों के लिए। |
| Finding Gurdwaras near you | ਤੁਹਾਡੇ ਨੇੜੇ ਗੁਰਦੁਆਰੇ ਲੱਭਣਾ | आपके पास गुरुद्वारे खोजना |
| Only when you ask for Gurdwaras near you, and allow it, the app reads your location. It rounds it to about 1 km and sends that area to our server, which asks OpenStreetMap and keeps only what the map answers for that area, never who asked. If our server does not answer, the app sends an area rounded to about 100 metres to the OpenStreetMap search service at overpass-api.de, or to overpass.private.coffee, a community copy that OpenStreetMap does not run. | ਐਪ ਤੁਹਾਡੀ ਥਾਂ (ਲੋਕੇਸ਼ਨ) ਸਿਰਫ਼ ਉਦੋਂ ਪੜ੍ਹਦੀ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ ਮੰਗਦੇ ਹੋ ਅਤੇ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਦਿੰਦੇ ਹੋ। ਇਹ ਉਸ ਨੂੰ ਲਗਭਗ 1 ਕਿਲੋਮੀਟਰ ਤੱਕ ਗੋਲ ਕਰ ਕੇ ਉਹ ਇਲਾਕਾ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜਦੀ ਹੈ, ਜੋ OpenStreetMap ਤੋਂ ਪੁੱਛਦਾ ਹੈ ਅਤੇ ਸਿਰਫ਼ ਉਹੀ ਰੱਖਦਾ ਹੈ ਜੋ ਨਕਸ਼ਾ ਉਸ ਇਲਾਕੇ ਲਈ ਦੱਸਦਾ ਹੈ, ਇਹ ਕਦੇ ਨਹੀਂ ਕਿ ਕਿਸ ਨੇ ਪੁੱਛਿਆ। ਜੇ ਸਾਡਾ ਸਰਵਰ ਜਵਾਬ ਨਾ ਦੇਵੇ, ਤਾਂ ਐਪ ਲਗਭਗ 100 ਮੀਟਰ ਤੱਕ ਗੋਲ ਕੀਤਾ ਇਲਾਕਾ OpenStreetMap ਦੀ ਖੋਜ ਸੇਵਾ overpass-api.de ਨੂੰ, ਜਾਂ overpass.private.coffee ਨੂੰ ਭੇਜਦੀ ਹੈ, ਜੋ ਇੱਕ ਭਾਈਚਾਰਕ ਕਾਪੀ ਹੈ ਅਤੇ ਜਿਸ ਨੂੰ OpenStreetMap ਨਹੀਂ ਚਲਾਉਂਦਾ। | ऐप आपकी लोकेशन केवल तब पढ़ता है जब आप अपने पास के गुरुद्वारे माँगते हैं और इसकी अनुमति देते हैं। यह उसे लगभग 1 किलोमीटर तक गोल करके वह इलाक़ा हमारे सर्वर को भेजता है, जो OpenStreetMap से पूछता है और केवल वही रखता है जो नक़्शा उस इलाक़े के लिए बताता है, यह कभी नहीं कि किसने पूछा। अगर हमारा सर्वर जवाब न दे, तो ऐप लगभग 100 मीटर तक गोल किया हुआ इलाक़ा OpenStreetMap की खोज सेवा overpass-api.de को, या overpass.private.coffee को भेजता है, जो एक सामुदायिक कॉपी है और जिसे OpenStreetMap नहीं चलाता। |
| If you type a town that the app does not know, its name is sent to our server, which asks OpenStreetMap’s place search, nominatim.openstreetmap.org. If our server does not answer, the app asks that search itself. Our server may keep where a town is, never who asked, and your own location is not saved. | ਜੇ ਤੁਸੀਂ ਕੋਈ ਅਜਿਹਾ ਸ਼ਹਿਰ ਲਿਖਦੇ ਹੋ ਜੋ ਐਪ ਨੂੰ ਪਤਾ ਨਹੀਂ, ਤਾਂ ਉਸ ਦਾ ਨਾਮ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ, ਜੋ OpenStreetMap ਦੀ ਥਾਵਾਂ ਦੀ ਖੋਜ nominatim.openstreetmap.org ਤੋਂ ਪੁੱਛਦਾ ਹੈ। ਜੇ ਸਾਡਾ ਸਰਵਰ ਜਵਾਬ ਨਾ ਦੇਵੇ, ਤਾਂ ਐਪ ਆਪ ਉਸ ਖੋਜ ਤੋਂ ਪੁੱਛਦੀ ਹੈ। ਸਾਡਾ ਸਰਵਰ ਇਹ ਰੱਖ ਸਕਦਾ ਹੈ ਕਿ ਕੋਈ ਸ਼ਹਿਰ ਕਿੱਥੇ ਹੈ, ਇਹ ਕਦੇ ਨਹੀਂ ਕਿ ਕਿਸ ਨੇ ਪੁੱਛਿਆ, ਅਤੇ ਤੁਹਾਡੀ ਆਪਣੀ ਥਾਂ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾਂਦੀ। | अगर आप कोई ऐसा शहर लिखते हैं जो ऐप को पता नहीं, तो उसका नाम हमारे सर्वर को भेजा जाता है, जो OpenStreetMap की जगहों की खोज nominatim.openstreetmap.org से पूछता है। अगर हमारा सर्वर जवाब न दे, तो ऐप ख़ुद उस खोज से पूछता है। हमारा सर्वर यह रख सकता है कि कोई शहर कहाँ है, यह कभी नहीं कि किसने पूछा, और आपकी अपनी लोकेशन सहेजी नहीं जाती। |
| When you open the Google map of a Gurdwara, a town or the area around you (rounded to about 1 km), Google receives that place and your IP address. If you ask it for directions, Google also receives the start you type, or where you are, rounded to about 100 metres. The app says this before the first Google map, and Google handles it under its own privacy policy. | ਜਦੋਂ ਤੁਸੀਂ ਕਿਸੇ ਗੁਰਦੁਆਰੇ, ਸ਼ਹਿਰ ਜਾਂ ਆਪਣੇ ਆਲੇ-ਦੁਆਲੇ ਦੇ ਇਲਾਕੇ (ਲਗਭਗ 1 ਕਿਲੋਮੀਟਰ ਤੱਕ ਗੋਲ ਕੀਤਾ) ਦਾ Google ਨਕਸ਼ਾ ਖੋਲ੍ਹਦੇ ਹੋ, ਤਾਂ Google ਨੂੰ ਉਹ ਥਾਂ ਅਤੇ ਤੁਹਾਡਾ IP ਪਤਾ ਮਿਲਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਉਸ ਤੋਂ ਰਸਤਾ ਪੁੱਛਦੇ ਹੋ, ਤਾਂ Google ਨੂੰ ਤੁਹਾਡੀ ਲਿਖੀ ਸ਼ੁਰੂ ਦੀ ਥਾਂ, ਜਾਂ ਜਿੱਥੇ ਤੁਸੀਂ ਹੋ, ਲਗਭਗ 100 ਮੀਟਰ ਤੱਕ ਗੋਲ ਕੀਤੀ, ਵੀ ਮਿਲਦੀ ਹੈ। ਐਪ ਇਹ ਪਹਿਲੇ Google ਨਕਸ਼ੇ ਤੋਂ ਪਹਿਲਾਂ ਦੱਸਦੀ ਹੈ, ਅਤੇ Google ਇਸ ਨੂੰ ਆਪਣੀ ਪਰਦੇਦਾਰੀ ਨੀਤੀ ਅਨੁਸਾਰ ਵਰਤਦਾ ਹੈ। | जब आप किसी गुरुद्वारे, शहर या अपने आसपास के इलाक़े (लगभग 1 किलोमीटर तक गोल किया हुआ) का Google नक़्शा खोलते हैं, तो Google को वह जगह और आपका IP पता मिलता है। अगर आप उससे रास्ता पूछते हैं, तो Google को आपकी लिखी शुरुआत की जगह, या जहाँ आप हैं, लगभग 100 मीटर तक गोल की हुई, भी मिलती है। ऐप यह पहले Google नक़्शे से पहले बताता है, और Google इसे अपनी निजता नीति के अनुसार इस्तेमाल करता है। |
| Only when you ask for Gurdwaras near you, and allow it, the app reads your location. It rounds it to about 100 metres and sends that area to the OpenStreetMap search service at overpass-api.de. If that does not answer, the same search goes to overpass.private.coffee, a community copy that OpenStreetMap does not run. | ਐਪ ਤੁਹਾਡੀ ਥਾਂ (ਲੋਕੇਸ਼ਨ) ਸਿਰਫ਼ ਉਦੋਂ ਪੜ੍ਹਦੀ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ ਮੰਗਦੇ ਹੋ ਅਤੇ ਇਸ ਦੀ ਇਜਾਜ਼ਤ ਦਿੰਦੇ ਹੋ। ਇਹ ਉਸ ਨੂੰ ਲਗਭਗ 100 ਮੀਟਰ ਤੱਕ ਗੋਲ ਕਰ ਕੇ ਉਹ ਇਲਾਕਾ OpenStreetMap ਦੀ ਖੋਜ ਸੇਵਾ overpass-api.de ਨੂੰ ਭੇਜਦੀ ਹੈ। ਜੇ ਉੱਥੋਂ ਜਵਾਬ ਨਾ ਆਵੇ, ਤਾਂ ਉਹੀ ਖੋਜ overpass.private.coffee ਨੂੰ ਜਾਂਦੀ ਹੈ, ਜੋ ਇੱਕ ਭਾਈਚਾਰਕ ਕਾਪੀ ਹੈ ਅਤੇ ਜਿਸ ਨੂੰ OpenStreetMap ਨਹੀਂ ਚਲਾਉਂਦਾ। | ऐप आपकी लोकेशन केवल तब पढ़ता है जब आप अपने पास के गुरुद्वारे माँगते हैं और इसकी अनुमति देते हैं। यह उसे लगभग 100 मीटर तक गोल करके वह इलाक़ा OpenStreetMap की खोज सेवा overpass-api.de को भेजता है। अगर वहाँ से जवाब न आए, तो वही खोज overpass.private.coffee को जाती है, जो एक सामुदायिक कॉपी है और जिसे OpenStreetMap नहीं चलाता। |
| If you type a town instead, its name is sent to OpenStreetMap’s place search, nominatim.openstreetmap.org. Your location is not saved and is never sent to our server. | ਜੇ ਤੁਸੀਂ ਇਸ ਦੇ ਬਦਲੇ ਕਿਸੇ ਸ਼ਹਿਰ ਦਾ ਨਾਮ ਲਿਖਦੇ ਹੋ, ਤਾਂ ਉਹ ਨਾਮ OpenStreetMap ਦੀ ਥਾਵਾਂ ਦੀ ਖੋਜ nominatim.openstreetmap.org ਨੂੰ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ। ਤੁਹਾਡੀ ਥਾਂ ਸੰਭਾਲੀ ਨਹੀਂ ਜਾਂਦੀ ਅਤੇ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਕਦੇ ਨਹੀਂ ਭੇਜੀ ਜਾਂਦੀ। | अगर आप इसके बदले किसी शहर का नाम लिखते हैं, तो वह नाम OpenStreetMap की जगहों की खोज nominatim.openstreetmap.org को भेजा जाता है। आपकी लोकेशन सहेजी नहीं जाती और हमारे सर्वर को कभी नहीं भेजी जाती। |
| We ask for contact details only if you choose to post on Kirat or list yourself in Professionals, because people use them to reach you. | ਅਸੀਂ ਸੰਪਰਕ ਵੇਰਵੇ ਸਿਰਫ਼ ਉਦੋਂ ਮੰਗਦੇ ਹਾਂ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਕਿਰਤ ਵਿੱਚ ਪੋਸਟ ਪਾਉਂਦੇ ਹੋ ਜਾਂ ਪੇਸ਼ੇਵਰਾਂ ਵਿੱਚ ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰਦੇ ਹੋ, ਕਿਉਂਕਿ ਲੋਕ ਇਨ੍ਹਾਂ ਰਾਹੀਂ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਦੇ ਹਨ। | हम संपर्क विवरण केवल तब माँगते हैं जब आप अपनी मर्ज़ी से किरत में पोस्ट डालते हैं या पेशेवरों में अपना नाम दर्ज करते हैं, क्योंकि लोग इन्हीं से आपसे संपर्क करते हैं। |
| We ask for contact details only if you choose to list yourself in Professionals, because people use them to reach you. | ਅਸੀਂ ਸੰਪਰਕ ਵੇਰਵੇ ਸਿਰਫ਼ ਉਦੋਂ ਮੰਗਦੇ ਹਾਂ ਜਦੋਂ ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਪੇਸ਼ੇਵਰਾਂ ਵਿੱਚ ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰਦੇ ਹੋ, ਕਿਉਂਕਿ ਲੋਕ ਇਨ੍ਹਾਂ ਰਾਹੀਂ ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਕਰਦੇ ਹਨ। | हम संपर्क विवरण केवल तब माँगते हैं जब आप अपनी मर्ज़ी से पेशेवरों में अपना नाम दर्ज करते हैं, क्योंकि लोग इन्हीं से आपसे संपर्क करते हैं। |
| Punjabi and Sikh Professionals | ਪੰਜਾਬੀ ਅਤੇ ਸਿੱਖ ਪੇਸ਼ੇਵਰ | पंजाबी और सिख पेशेवर |
| If you list yourself, your name, profession, city, years of experience, languages, phone number and registration number are sent to our server. We look at each entry first. Once it is approved, anyone using the app can see it, and can ask for its phone number, as you agree on the form. The registration number is only for us to check and is never shown. | ਜੇ ਤੁਸੀਂ ਆਪਣਾ ਨਾਂ ਦਰਜ ਕਰਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡਾ ਨਾਂ, ਪੇਸ਼ਾ, ਸ਼ਹਿਰ, ਤਜਰਬੇ ਦੇ ਸਾਲ, ਭਾਸ਼ਾਵਾਂ, ਫ਼ੋਨ ਨੰਬਰ ਅਤੇ ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ। ਅਸੀਂ ਪਹਿਲਾਂ ਹਰ ਨਾਂ ਵੇਖਦੇ ਹਾਂ। ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ, ਐਪ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਇਸ ਨੂੰ ਵੇਖ ਸਕਦਾ ਹੈ, ਅਤੇ ਇਸ ਦਾ ਫ਼ੋਨ ਨੰਬਰ ਮੰਗ ਸਕਦਾ ਹੈ, ਜਿਵੇਂ ਤੁਸੀਂ ਫ਼ਾਰਮ ਉੱਤੇ ਸਹਿਮਤੀ ਦਿੰਦੇ ਹੋ। ਰਜਿਸਟ੍ਰੇਸ਼ਨ ਨੰਬਰ ਸਿਰਫ਼ ਸਾਡੀ ਜਾਂਚ ਲਈ ਹੈ ਅਤੇ ਕਦੇ ਨਹੀਂ ਦਿਖਾਇਆ ਜਾਂਦਾ। | अगर आप अपना नाम दर्ज करते हैं, तो आपका नाम, पेशा, शहर, अनुभव के साल, भाषाएँ, फ़ोन नंबर और रजिस्ट्रेशन नंबर हमारे सर्वर को भेजे जाते हैं। हम पहले हर नाम देखते हैं। मंज़ूर होने के बाद, ऐप इस्तेमाल करने वाला हर कोई उसे देख सकता है, और उसका फ़ोन नंबर माँग सकता है, जैसी सहमति आप फ़ॉर्म पर देते हैं। रजिस्ट्रेशन नंबर केवल हमारी जाँच के लिए है और कभी नहीं दिखाया जाता। |
| An entry stays until you, or we, delete it. One that is not approved is deleted 30 days later. | ਦਰਜ ਕੀਤਾ ਨਾਂ ਉਦੋਂ ਤੱਕ ਰਹਿੰਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਜਾਂ ਅਸੀਂ ਇਸ ਨੂੰ ਮਿਟਾ ਨਹੀਂ ਦਿੰਦੇ। ਜਿਹੜਾ ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੁੰਦਾ, ਉਹ 30 ਦਿਨਾਂ ਬਾਅਦ ਮਿਟਾ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ। | दर्ज नाम तब तक रहता है जब तक आप या हम उसे मिटा नहीं देते। जो मंज़ूर नहीं होता, वह 30 दिन बाद मिटा दिया जाता है। |
| You can change or remove your entry at any time in My entry, on the device that sent it. A changed entry is checked again, and is hidden until then. | ਤੁਸੀਂ “ਮੇਰਾ ਨਾਂ” ਵਿੱਚ, ਉਸ ਡਿਵਾਈਸ ਉੱਤੇ ਜਿਸ ਤੋਂ ਭੇਜਿਆ ਸੀ, ਕਿਸੇ ਵੀ ਵੇਲੇ ਆਪਣੀ ਜਾਣਕਾਰੀ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ। ਬਦਲੀ ਹੋਈ ਜਾਣਕਾਰੀ ਮੁੜ ਜਾਂਚੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਉਦੋਂ ਤੱਕ ਲੁਕੀ ਰਹਿੰਦੀ ਹੈ। | आप “मेरा नाम” में, उस डिवाइस पर जिससे भेजा था, कभी भी अपनी जानकारी बदल या हटा सकते हैं। बदली हुई जानकारी फिर से जाँची जाती है, और तब तक छिपी रहती है। |
| From another device, ask us with Send feedback in the app. | ਕਿਸੇ ਹੋਰ ਡਿਵਾਈਸ ਤੋਂ, ਐਪ ਵਿੱਚ “ਸੁਝਾਅ ਭੇਜੋ” ਰਾਹੀਂ ਸਾਨੂੰ ਕਹੋ। | किसी और डिवाइस से, ऐप में “सुझाव भेजें” से हमें कहें। |
| the entry you sent to Professionals from this device, with the key that lets you change or remove it | ਇਸ ਡਿਵਾਈਸ ਤੋਂ ਪੇਸ਼ੇਵਰਾਂ ਵਿੱਚ ਭੇਜਿਆ ਤੁਹਾਡਾ ਨਾਂ, ਅਤੇ ਉਹ ਕੁੰਜੀ ਜਿਸ ਨਾਲ ਤੁਸੀਂ ਇਸ ਨੂੰ ਬਦਲ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹੋ | इस डिवाइस से पेशेवरों में भेजा गया आपका नाम, और वह कुंजी जिससे आप उसे बदल या हटा सकते हैं |
| Kirat posts | ਕਿਰਤ ਦੀਆਂ ਪੋਸਟਾਂ | किरत की पोस्ट |
| If you post on Kirat, your words, town, photos and the contact details you type are sent to our server. We check each post first. Once it is approved, anyone using Kirat can see it, with your contact details, as you agree on the form. An Ardas request holds no contact details, and can have no name. | ਜੇ ਤੁਸੀਂ ਕਿਰਤ ਵਿੱਚ ਪੋਸਟ ਪਾਉਂਦੇ ਹੋ, ਤਾਂ ਤੁਹਾਡੀ ਲਿਖਤ, ਸ਼ਹਿਰ, ਤਸਵੀਰਾਂ ਅਤੇ ਤੁਹਾਡੇ ਲਿਖੇ ਸੰਪਰਕ ਵੇਰਵੇ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ। ਅਸੀਂ ਪਹਿਲਾਂ ਹਰ ਪੋਸਟ ਜਾਂਚਦੇ ਹਾਂ। ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ, ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਹਰ ਕੋਈ ਇਸ ਨੂੰ ਤੁਹਾਡੇ ਸੰਪਰਕ ਵੇਰਵਿਆਂ ਸਮੇਤ ਵੇਖ ਸਕਦਾ ਹੈ, ਜਿਵੇਂ ਤੁਸੀਂ ਫ਼ਾਰਮ ਉੱਤੇ ਸਹਿਮਤੀ ਦਿੰਦੇ ਹੋ। ਅਰਦਾਸ ਦੀ ਬੇਨਤੀ ਵਿੱਚ ਕੋਈ ਸੰਪਰਕ ਵੇਰਵਾ ਨਹੀਂ ਹੁੰਦਾ, ਅਤੇ ਇਹ ਨਾਮ ਤੋਂ ਬਿਨਾਂ ਵੀ ਹੋ ਸਕਦੀ ਹੈ। | अगर आप किरत में पोस्ट डालते हैं, तो आपकी लिखी बात, शहर, तस्वीरें और आपके लिखे संपर्क विवरण हमारे सर्वर को भेजे जाते हैं। हम पहले हर पोस्ट जाँचते हैं। मंज़ूर होने के बाद, किरत इस्तेमाल करने वाला हर कोई उसे आपके संपर्क विवरण सहित देख सकता है, जैसी सहमति आप फ़ॉर्म पर देते हैं। अरदास की विनती में कोई संपर्क विवरण नहीं होता, और वह बिना नाम के भी हो सकती है। |
| Where a photo was taken is removed from it. Job, seva and Ardas posts end 45 days after approval, and a satsang ends after its date. An ended post, or one that was not approved, is deleted 30 days later. Other posts stay until they are deleted. You can delete your own post at any time in My posts, on the device that sent it. If you report a post, only the reason and your note are kept. | ਤਸਵੀਰ ਕਿੱਥੇ ਖਿੱਚੀ ਗਈ ਸੀ, ਇਹ ਜਾਣਕਾਰੀ ਉਸ ਵਿੱਚੋਂ ਹਟਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ। ਨੌਕਰੀ, ਸੇਵਾ ਅਤੇ ਅਰਦਾਸ ਦੀਆਂ ਪੋਸਟਾਂ ਮਨਜ਼ੂਰੀ ਤੋਂ 45 ਦਿਨ ਬਾਅਦ ਖ਼ਤਮ ਹੋ ਜਾਂਦੀਆਂ ਹਨ, ਅਤੇ ਸਤਸੰਗ ਦੀ ਪੋਸਟ ਉਸ ਦੀ ਤਾਰੀਖ਼ ਲੰਘਣ ਤੋਂ ਬਾਅਦ। ਜਿਹੜੀ ਪੋਸਟ ਖ਼ਤਮ ਹੋ ਗਈ ਹੋਵੇ, ਜਾਂ ਮਨਜ਼ੂਰ ਨਾ ਹੋਈ ਹੋਵੇ, ਉਹ ਉਸ ਤੋਂ 30 ਦਿਨ ਬਾਅਦ ਮਿਟਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ। ਬਾਕੀ ਪੋਸਟਾਂ ਮਿਟਾਏ ਜਾਣ ਤੱਕ ਰਹਿੰਦੀਆਂ ਹਨ। ਤੁਸੀਂ ਆਪਣੀ ਪੋਸਟ ਕਿਸੇ ਵੀ ਵੇਲੇ "ਮੇਰੀਆਂ ਪੋਸਟਾਂ" ਵਿੱਚ, ਉਸੇ ਡਿਵਾਈਸ ਤੋਂ ਮਿਟਾ ਸਕਦੇ ਹੋ ਜਿਸ ਤੋਂ ਭੇਜੀ ਸੀ। ਜੇ ਤੁਸੀਂ ਕਿਸੇ ਪੋਸਟ ਦੀ ਰਿਪੋਰਟ ਕਰਦੇ ਹੋ, ਤਾਂ ਸਿਰਫ਼ ਕਾਰਨ ਅਤੇ ਤੁਹਾਡਾ ਨੋਟ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ। | तस्वीर कहाँ खींची गई थी, यह जानकारी उसमें से हटा दी जाती है। नौकरी, सेवा और अरदास की पोस्ट मंज़ूरी के 45 दिन बाद समाप्त हो जाती हैं, और सत्संग की पोस्ट उसकी तारीख़ बीतने के बाद। जो पोस्ट समाप्त हो गई हो, या मंज़ूर न हुई हो, वह उसके 30 दिन बाद मिटा दी जाती है। बाकी पोस्ट मिटाए जाने तक रहती हैं। आप अपनी पोस्ट किसी भी समय "मेरी पोस्ट" में, उसी डिवाइस से मिटा सकते हैं जिससे भेजी थी। अगर आप किसी पोस्ट की रिपोर्ट करते हैं, तो केवल कारण और आपका नोट रखा जाता है। |
| When something does not play | ਜਦੋਂ ਕੋਈ ਚੀਜ਼ ਨਾ ਚੱਲੇ | जब कोई चीज़ न चले |
| If a radio station or a recording from one of the app’s lists fails to play, the app tells our server which one it was and a word for why, for example “timeout”. Nothing about you or your device is in the report. Only a count, the times and those words are kept, so that broken links can be mended. | ਜੇ ਕੋਈ ਰੇਡੀਓ ਸਟੇਸ਼ਨ ਜਾਂ ਐਪ ਦੀ ਕਿਸੇ ਸੂਚੀ ਦੀ ਰਿਕਾਰਡਿੰਗ ਨਾ ਚੱਲੇ, ਤਾਂ ਐਪ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਦੱਸਦੀ ਹੈ ਕਿ ਉਹ ਕਿਹੜੀ ਸੀ, ਅਤੇ ਇੱਕ ਸ਼ਬਦ ਵਿੱਚ ਕਾਰਨ, ਜਿਵੇਂ “timeout”। ਇਸ ਰਿਪੋਰਟ ਵਿੱਚ ਤੁਹਾਡੇ ਜਾਂ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਬਾਰੇ ਕੁਝ ਨਹੀਂ ਹੁੰਦਾ। ਸਿਰਫ਼ ਗਿਣਤੀ, ਸਮੇਂ ਅਤੇ ਉਹ ਸ਼ਬਦ ਰੱਖੇ ਜਾਂਦੇ ਹਨ, ਤਾਂ ਜੋ ਖ਼ਰਾਬ ਲਿੰਕ ਠੀਕ ਕੀਤੇ ਜਾ ਸਕਣ। | अगर कोई रेडियो स्टेशन या ऐप की किसी सूची की रिकॉर्डिंग न चले, तो ऐप हमारे सर्वर को बताता है कि वह कौन सी थी, और एक शब्द में कारण, जैसे “timeout”। इस रिपोर्ट में आपके या आपके डिवाइस के बारे में कुछ नहीं होता। केवल गिनती, समय और वे शब्द रखे जाते हैं, ताकि ख़राब लिंक ठीक किए जा सकें। |
| Recording letters with a recorder code | ਰਿਕਾਰਡਰ ਕੋਡ ਨਾਲ ਅੱਖਰ ਰਿਕਾਰਡ ਕਰਨਾ | रिकॉर्डर कोड से अक्षर रिकॉर्ड करना |
| A few people are given a code to help record the sounds of Gurmukhi. If you enter such a code, agree, and send a recording, it goes to our server and is played to learners in the app with the name given with your code. You can take your own recording out in the app until it is approved; after that, only if your code lets you publish. The sound file itself may stay on our server. Without a code, nothing you record is sent. | ਗੁਰਮੁਖੀ ਦੀਆਂ ਧੁਨੀਆਂ ਰਿਕਾਰਡ ਕਰਨ ਵਿੱਚ ਮਦਦ ਲਈ ਕੁਝ ਲੋਕਾਂ ਨੂੰ ਇੱਕ ਕੋਡ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਅਜਿਹਾ ਕੋਡ ਭਰਦੇ ਹੋ, ਸਹਿਮਤੀ ਦਿੰਦੇ ਹੋ, ਅਤੇ ਰਿਕਾਰਡਿੰਗ ਭੇਜਦੇ ਹੋ, ਤਾਂ ਉਹ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਜਾਂਦੀ ਹੈ ਅਤੇ ਐਪ ਵਿੱਚ ਸਿੱਖਣ ਵਾਲਿਆਂ ਨੂੰ ਉਸ ਨਾਮ ਨਾਲ ਸੁਣਾਈ ਜਾਂਦੀ ਹੈ ਜੋ ਤੁਹਾਡੇ ਕੋਡ ਨਾਲ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਮਨਜ਼ੂਰ ਹੋਣ ਤੱਕ ਤੁਸੀਂ ਆਪਣੀ ਰਿਕਾਰਡਿੰਗ ਐਪ ਵਿੱਚੋਂ ਹਟਾ ਸਕਦੇ ਹੋ; ਉਸ ਤੋਂ ਬਾਅਦ, ਸਿਰਫ਼ ਤਾਂ ਜੇ ਤੁਹਾਡਾ ਕੋਡ ਤੁਹਾਨੂੰ ਪ੍ਰਕਾਸ਼ਿਤ ਕਰਨ ਦਿੰਦਾ ਹੈ। ਆਵਾਜ਼ ਦੀ ਫ਼ਾਈਲ ਆਪ ਸਾਡੇ ਸਰਵਰ ਉੱਤੇ ਰਹਿ ਸਕਦੀ ਹੈ। ਕੋਡ ਤੋਂ ਬਿਨਾਂ, ਤੁਹਾਡਾ ਰਿਕਾਰਡ ਕੀਤਾ ਕੁਝ ਵੀ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂਦਾ। | गुरमुखी की ध्वनियाँ रिकॉर्ड करने में मदद के लिए कुछ लोगों को एक कोड दिया जाता है। अगर आप ऐसा कोड भरते हैं, सहमति देते हैं, और रिकॉर्डिंग भेजते हैं, तो वह हमारे सर्वर को जाती है और ऐप में सीखने वालों को उस नाम के साथ सुनाई जाती है जो आपके कोड के साथ दिया गया है। मंज़ूर होने तक आप अपनी रिकॉर्डिंग ऐप में से हटा सकते हैं; उसके बाद, केवल तब जब आपका कोड आपको प्रकाशित करने देता है। आवाज़ की फ़ाइल ख़ुद हमारे सर्वर पर रह सकती है। कोड के बिना, आपका रिकॉर्ड किया कुछ भी नहीं भेजा जाता। |
| Saving your progress online | ਆਪਣੀ ਤਰੱਕੀ ਆਨਲਾਈਨ ਸੰਭਾਲਣਾ | अपनी प्रगति ऑनलाइन सहेजना |
| If you make an account, our server keeps the username you choose, your password and recovery code (only in a scrambled form that cannot be read back), and your progress in Learn. | ਜੇ ਤੁਸੀਂ ਖਾਤਾ ਬਣਾਉਂਦੇ ਹੋ, ਤਾਂ ਸਾਡਾ ਸਰਵਰ ਤੁਹਾਡਾ ਚੁਣਿਆ ਯੂਜ਼ਰਨੇਮ, ਤੁਹਾਡਾ ਪਾਸਵਰਡ ਅਤੇ ਰਿਕਵਰੀ ਕੋਡ (ਸਿਰਫ਼ ਅਜਿਹੇ ਬਦਲੇ ਹੋਏ ਰੂਪ ਵਿੱਚ ਜੋ ਵਾਪਸ ਪੜ੍ਹਿਆ ਨਹੀਂ ਜਾ ਸਕਦਾ), ਅਤੇ "ਸਿੱਖੋ" ਵਿੱਚ ਤੁਹਾਡੀ ਤਰੱਕੀ ਰੱਖਦਾ ਹੈ। | अगर आप खाता बनाते हैं, तो हमारा सर्वर आपका चुना यूज़रनेम, आपका पासवर्ड और रिकवरी कोड (केवल ऐसे बदले हुए रूप में जो वापस पढ़ा नहीं जा सकता), और "सीखें" में आपकी प्रगति रखता है। |
| It also keeps your own affirmation lists. | ਇਹ ਸਕਾਰਾਤਮਕ ਕਥਨਾਂ ਦੀਆਂ ਤੁਹਾਡੀਆਂ ਆਪਣੀਆਂ ਸੂਚੀਆਂ ਵੀ ਰੱਖਦਾ ਹੈ। | यह सकारात्मक कथनों की आपकी अपनी सूचियाँ भी रखता है। |
| It also keeps your Saved items and your Simran count for each day. | ਇਹ ਤੁਹਾਡੀਆਂ ਸੰਭਾਲੀਆਂ ਚੀਜ਼ਾਂ ਅਤੇ ਹਰ ਦਿਨ ਦੀ ਤੁਹਾਡੀ ਸਿਮਰਨ ਦੀ ਗਿਣਤੀ ਵੀ ਰੱਖਦਾ ਹੈ। | यह आपकी सहेजी चीज़ें और हर दिन की आपकी सिमरन की गिनती भी रखता है। |
| We send no emails, even if your username is an email address. | ਅਸੀਂ ਕੋਈ ਈਮੇਲ ਨਹੀਂ ਭੇਜਦੇ, ਭਾਵੇਂ ਤੁਹਾਡਾ ਯੂਜ਼ਰਨੇਮ ਕੋਈ ਈਮੇਲ ਪਤਾ ਹੋਵੇ। | हम कोई ईमेल नहीं भेजते, भले ही आपका यूज़रनेम कोई ईमेल पता हो। |
| If you sign in with Google or Apple, we keep only an account number made for this app, never your name, email or photo. | ਜੇ ਤੁਸੀਂ Google ਜਾਂ Apple ਨਾਲ ਸਾਈਨ ਇਨ ਕਰਦੇ ਹੋ, ਤਾਂ ਅਸੀਂ ਸਿਰਫ਼ ਇਸ ਐਪ ਲਈ ਬਣਿਆ ਇੱਕ ਖਾਤਾ ਨੰਬਰ ਰੱਖਦੇ ਹਾਂ, ਤੁਹਾਡਾ ਨਾਮ, ਈਮੇਲ ਜਾਂ ਫ਼ੋਟੋ ਕਦੇ ਨਹੀਂ। | अगर आप Google या Apple से साइन इन करते हैं, तो हम केवल इस ऐप के लिए बना एक खाता नंबर रखते हैं, आपका नाम, ईमेल या फ़ोटो कभी नहीं। |
| You can download everything kept for you, or delete the account and all of it, on the same screen. | ਤੁਹਾਡੇ ਲਈ ਰੱਖਿਆ ਸਭ ਕੁਝ ਤੁਸੀਂ ਉਸੇ ਸਕਰੀਨ ਤੋਂ ਡਾਊਨਲੋਡ ਕਰ ਸਕਦੇ ਹੋ, ਜਾਂ ਖਾਤਾ ਅਤੇ ਉਹ ਸਭ ਕੁਝ ਮਿਟਾ ਸਕਦੇ ਹੋ। | आपके लिए रखा सब कुछ आप उसी स्क्रीन से डाउनलोड कर सकते हैं, या खाता और वह सब कुछ मिटा सकते हैं। |
| Seva and streak | ਸੇਵਾ ਅਤੇ ਲਗਾਤਾਰਤਾ | सेवा और निरंतरता |
| Your diary of paath and simran stays on your device while you are signed out. Signed in, it is kept with your account. Other people see it only if you join the board: then they see the nickname you pick, your country if you add one, your points and your streak. You can leave the board at any time, and your entry is hidden at once. | ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਸਾਈਨ ਇਨ ਨਹੀਂ ਹੋ, ਪਾਠ ਅਤੇ ਸਿਮਰਨ ਦੀ ਤੁਹਾਡੀ ਡਾਇਰੀ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰਹਿੰਦੀ ਹੈ। ਸਾਈਨ ਇਨ ਹੋਣ ਤੇ, ਇਹ ਤੁਹਾਡੇ ਖਾਤੇ ਨਾਲ ਰੱਖੀ ਜਾਂਦੀ ਹੈ। ਹੋਰ ਲੋਕ ਇਸ ਨੂੰ ਸਿਰਫ਼ ਉਦੋਂ ਵੇਖਦੇ ਹਨ ਜਦੋਂ ਤੁਸੀਂ ਸੰਗਤ ਸੂਚੀ ਵਿੱਚ ਸ਼ਾਮਲ ਹੁੰਦੇ ਹੋ: ਤਦ ਉਹ ਤੁਹਾਡਾ ਚੁਣਿਆ ਉਪਨਾਮ, ਜੇ ਤੁਸੀਂ ਪਾਇਆ ਹੈ ਤਾਂ ਤੁਹਾਡਾ ਦੇਸ਼, ਤੁਹਾਡੇ ਅੰਕ ਅਤੇ ਤੁਹਾਡੀ ਲੜੀ (ਲਗਾਤਾਰ ਦਿਨ) ਵੇਖਦੇ ਹਨ। ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਵੇਲੇ ਸੰਗਤ ਸੂਚੀ ਛੱਡ ਸਕਦੇ ਹੋ, ਅਤੇ ਤੁਹਾਡੀ ਕਤਾਰ ਉਸੇ ਵੇਲੇ ਲੁਕਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ। | जब तक आप साइन इन नहीं हैं, पाठ और सिमरन की आपकी डायरी आपके डिवाइस में रहती है। साइन इन होने पर, यह आपके खाते के साथ रखी जाती है। दूसरे लोग इसे केवल तब देखते हैं जब आप संगत सूची में शामिल होते हैं: तब वे आपका चुना उपनाम, अगर आपने डाला है तो आपका देश, आपके अंक और आपका सिलसिला (लगातार दिन) देखते हैं। आप किसी भी समय संगत सूची छोड़ सकते हैं, और आपकी पंक्ति उसी समय छिपा दी जाती है। |
| Send feedback | ਸੁਝਾਅ ਭੇਜੋ | सुझाव भेजें |
| Your message, its subject, a name or contact if you add one, the screen you came from, the app version and the language are sent to our server and read there. They are kept until they are deleted. | ਤੁਹਾਡਾ ਸੁਨੇਹਾ, ਉਸ ਦਾ ਵਿਸ਼ਾ, ਜੇ ਤੁਸੀਂ ਲਿਖੋ ਤਾਂ ਨਾਮ ਜਾਂ ਸੰਪਰਕ, ਜਿਸ ਸਕਰੀਨ ਤੋਂ ਤੁਸੀਂ ਆਏ, ਐਪ ਦਾ ਵਰਜਨ ਅਤੇ ਭਾਸ਼ਾ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਭੇਜੇ ਜਾਂਦੇ ਹਨ ਅਤੇ ਉੱਥੇ ਪੜ੍ਹੇ ਜਾਂਦੇ ਹਨ। ਇਹ ਮਿਟਾਏ ਜਾਣ ਤੱਕ ਰੱਖੇ ਜਾਂਦੇ ਹਨ। | आपका संदेश, उसका विषय, अगर आप लिखें तो नाम या संपर्क, जिस स्क्रीन से आप आए, ऐप का वर्शन और भाषा हमारे सर्वर को भेजे जाते हैं और वहाँ पढ़े जाते हैं। ये मिटाए जाने तक रखे जाते हैं। |
| Ask Sangat Saathi | ਸੰਗਤ ਸਾਥੀ ਨੂੰ ਪੁੱਛੋ | संगत साथी से पूछें |
| Your question goes to our server, which looks for sources, in BaniDB too, and sends the question with them to Anthropic’s Claude, an AI service, to write the answer. We do not keep questions. If you mark an answer as wrong, that question, the answer and the names of its sources are kept in our feedback inbox so that it can be put right. | ਤੁਹਾਡਾ ਸਵਾਲ ਸਾਡੇ ਸਰਵਰ ਨੂੰ ਜਾਂਦਾ ਹੈ, ਜੋ ਸਰੋਤ ਲੱਭਦਾ ਹੈ, BaniDB ਵਿੱਚ ਵੀ, ਅਤੇ ਜਵਾਬ ਲਿਖਣ ਲਈ ਸਵਾਲ ਨੂੰ ਉਨ੍ਹਾਂ ਸਰੋਤਾਂ ਸਮੇਤ Anthropic ਦੇ Claude ਨੂੰ ਭੇਜਦਾ ਹੈ, ਜੋ ਇੱਕ AI ਸੇਵਾ ਹੈ। ਅਸੀਂ ਸਵਾਲ ਨਹੀਂ ਰੱਖਦੇ। ਜੇ ਤੁਸੀਂ ਕਿਸੇ ਜਵਾਬ ਨੂੰ ਗਲਤ ਦੱਸਦੇ ਹੋ, ਤਾਂ ਉਹ ਸਵਾਲ, ਉਹ ਜਵਾਬ ਅਤੇ ਉਸ ਦੇ ਸਰੋਤਾਂ ਦੇ ਨਾਮ ਸਾਡੇ ਸੁਝਾਵਾਂ ਦੇ ਇਨਬਾਕਸ ਵਿੱਚ ਰੱਖੇ ਜਾਂਦੇ ਹਨ, ਤਾਂ ਜੋ ਉਸ ਨੂੰ ਠੀਕ ਕੀਤਾ ਜਾ ਸਕੇ। | आपका सवाल हमारे सर्वर को जाता है, जो स्रोत खोजता है, BaniDB में भी, और जवाब लिखने के लिए सवाल को उन स्रोतों सहित Anthropic के Claude को भेजता है, जो एक AI सेवा है। हम सवाल नहीं रखते। अगर आप किसी जवाब को गलत बताते हैं, तो वह सवाल, वह जवाब और उसके स्रोतों के नाम हमारे सुझावों के इनबॉक्स में रखे जाते हैं, ताकि उसे ठीक किया जा सके। |
| News and Hukamnama alerts | ਖ਼ਬਰਾਂ ਅਤੇ ਹੁਕਮਨਾਮੇ ਦੀਆਂ ਸੂਚਨਾਵਾਂ | समाचार और हुकमनामा की सूचनाएँ |
| If you ask to be told of new stories or of the day’s Hukamnama, our server keeps an anonymous address for your device or browser, what you chose (the papers, and what you hide on the News page), your time zone, your language, and up to where you have been told, so that nothing comes twice. All of it is deleted when you turn the alerts off. | ਜੇ ਤੁਸੀਂ ਨਵੀਆਂ ਖ਼ਬਰਾਂ ਜਾਂ ਦਿਨ ਦੇ ਹੁਕਮਨਾਮੇ ਦੀ ਸੂਚਨਾ ਮੰਗਦੇ ਹੋ, ਤਾਂ ਸਾਡਾ ਸਰਵਰ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਜਾਂ ਬ੍ਰਾਊਜ਼ਰ ਦਾ ਇੱਕ ਬਿਨਾਂ ਨਾਮ ਦਾ ਪਤਾ, ਤੁਹਾਡੀ ਚੋਣ (ਅਖ਼ਬਾਰ, ਅਤੇ ਜੋ ਤੁਸੀਂ ਖ਼ਬਰਾਂ ਦੇ ਪੰਨੇ ਤੇ ਲੁਕਾਉਂਦੇ ਹੋ), ਤੁਹਾਡਾ ਸਮਾਂ ਖੇਤਰ, ਤੁਹਾਡੀ ਭਾਸ਼ਾ, ਅਤੇ ਤੁਹਾਨੂੰ ਕਿੱਥੋਂ ਤੱਕ ਦੱਸਿਆ ਜਾ ਚੁੱਕਾ ਹੈ ਰੱਖਦਾ ਹੈ, ਤਾਂ ਜੋ ਕੁਝ ਵੀ ਦੋ ਵਾਰ ਨਾ ਆਵੇ। ਸੂਚਨਾਵਾਂ ਬੰਦ ਕਰਨ ਤੇ ਇਹ ਸਭ ਮਿਟਾ ਦਿੱਤਾ ਜਾਂਦਾ ਹੈ। | अगर आप नई ख़बरों या दिन के हुकमनामे की सूचना माँगते हैं, तो हमारा सर्वर आपके डिवाइस या ब्राउज़र का एक बिना नाम का पता, आपका चुनाव (अख़बार, और जो आप समाचार पेज पर छिपाते हैं), आपका समय क्षेत्र, आपकी भाषा, और आपको कहाँ तक बताया जा चुका है रखता है, ताकि कुछ भी दो बार न आए। सूचनाएँ बंद करने पर यह सब मिटा दिया जाता है। |
| On their way they pass through the notification service of your browser (Google, Mozilla, Microsoft or Apple), which cannot read them, or in the phone app through Expo and then Google or Apple. | ਰਸਤੇ ਵਿੱਚ ਇਹ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਦੀ ਸੂਚਨਾ ਸੇਵਾ (Google, Mozilla, Microsoft ਜਾਂ Apple) ਵਿੱਚੋਂ ਲੰਘਦੀਆਂ ਹਨ, ਜੋ ਇਨ੍ਹਾਂ ਨੂੰ ਪੜ੍ਹ ਨਹੀਂ ਸਕਦੀ, ਜਾਂ ਫ਼ੋਨ ਐਪ ਵਿੱਚ Expo ਅਤੇ ਫਿਰ Google ਜਾਂ Apple ਵਿੱਚੋਂ। | रास्ते में ये आपके ब्राउज़र की सूचना सेवा (Google, Mozilla, Microsoft या Apple) से गुज़रती हैं, जो इन्हें पढ़ नहीं सकती, या फ़ोन ऐप में Expo और फिर Google या Apple से। |
| Send to TV | ਟੀਵੀ ਤੇ ਭੇਜੋ | टीवी पर भेजें |
| If you send an affirmation list to your TV, a copy of its name and lines is kept on our server under the code your TV shows. Nothing links it to you. It is deleted 30 days after its last change. | ਜੇ ਤੁਸੀਂ ਸਕਾਰਾਤਮਕ ਕਥਨਾਂ ਦੀ ਕੋਈ ਸੂਚੀ ਆਪਣੇ ਟੀਵੀ ਤੇ ਭੇਜਦੇ ਹੋ, ਤਾਂ ਉਸ ਦੇ ਨਾਮ ਅਤੇ ਸਤਰਾਂ ਦੀ ਕਾਪੀ ਸਾਡੇ ਸਰਵਰ ਉੱਤੇ ਉਸ ਕੋਡ ਹੇਠ ਰੱਖੀ ਜਾਂਦੀ ਹੈ ਜੋ ਤੁਹਾਡਾ ਟੀਵੀ ਦਿਖਾਉਂਦਾ ਹੈ। ਕੋਈ ਵੀ ਚੀਜ਼ ਇਸ ਨੂੰ ਤੁਹਾਡੇ ਨਾਲ ਨਹੀਂ ਜੋੜਦੀ। ਇਹ ਆਪਣੀ ਆਖ਼ਰੀ ਤਬਦੀਲੀ ਤੋਂ 30 ਦਿਨ ਬਾਅਦ ਮਿਟਾ ਦਿੱਤੀ ਜਾਂਦੀ ਹੈ। | अगर आप सकारात्मक कथनों की कोई सूची अपने टीवी पर भेजते हैं, तो उसके नाम और पंक्तियों की कॉपी हमारे सर्वर पर उस कोड के नीचे रखी जाती है जो आपका टीवी दिखाता है। कोई भी चीज़ इसे आपसे नहीं जोड़ती। यह अपने आख़िरी बदलाव के 30 दिन बाद मिटा दी जाती है। |
| Reminders | ਯਾਦ-ਦਹਾਨੀਆਂ | रिमाइंडर |
| In the phone app, reminders and alarms are set on your device and do not come from a server. | ਫ਼ੋਨ ਵਾਲੀ ਐਪ ਵਿੱਚ, ਯਾਦ-ਦਹਾਨੀਆਂ ਅਤੇ ਅਲਾਰਮ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਹੀ ਲਗਾਏ ਜਾਂਦੇ ਹਨ ਅਤੇ ਕਿਸੇ ਸਰਵਰ ਤੋਂ ਨਹੀਂ ਆਉਂਦੇ। | फ़ोन वाले ऐप में, रिमाइंडर और अलार्म आपके डिवाइस में ही लगाए जाते हैं और किसी सर्वर से नहीं आते। |
| On the website, calendar reminders are sent by our server at their time, so it keeps an anonymous address for your browser, with the time and words of each reminder, until you remove them. | ਵੈੱਬਸਾਈਟ ਉੱਤੇ, ਕੈਲੰਡਰ ਦੀਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਸਾਡਾ ਸਰਵਰ ਉਨ੍ਹਾਂ ਦੇ ਸਮੇਂ ਤੇ ਭੇਜਦਾ ਹੈ, ਇਸ ਲਈ ਇਹ ਤੁਹਾਡੇ ਬ੍ਰਾਊਜ਼ਰ ਦਾ ਇੱਕ ਗੁਮਨਾਮ ਪਤਾ, ਹਰ ਯਾਦ-ਦਹਾਨੀ ਦੇ ਸਮੇਂ ਅਤੇ ਸ਼ਬਦਾਂ ਸਮੇਤ, ਉਦੋਂ ਤੱਕ ਰੱਖਦਾ ਹੈ ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਹਟਾ ਨਹੀਂ ਦਿੰਦੇ। | वेबसाइट पर, कैलेंडर के रिमाइंडर हमारा सर्वर उनके समय पर भेजता है, इसलिए यह आपके ब्राउज़र का एक गुमनाम पता, हर रिमाइंडर के समय और शब्दों सहित, तब तक रखता है जब तक आप उन्हें हटा नहीं देते। |
| What the app asks your phone for | ਐਪ ਤੁਹਾਡੇ ਫ਼ੋਨ ਤੋਂ ਕੀ ਮੰਗਦੀ ਹੈ | ऐप आपके फ़ोन से क्या माँगता है |
| You can say no to any of these. The rest of the app keeps working. | ਤੁਸੀਂ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕਿਸੇ ਲਈ ਵੀ ਨਾਂਹ ਕਰ ਸਕਦੇ ਹੋ। ਬਾਕੀ ਐਪ ਚੱਲਦੀ ਰਹਿੰਦੀ ਹੈ। | आप इनमें से किसी के लिए भी मना कर सकते हैं। बाकी ऐप चलता रहता है। |
| Location: only to find Gurdwaras near you, or the way to one, when you ask. | ਥਾਂ (ਲੋਕੇਸ਼ਨ): ਸਿਰਫ਼ ਤੁਹਾਡੇ ਨੇੜੇ ਦੇ ਗੁਰਦੁਆਰੇ, ਜਾਂ ਕਿਸੇ ਗੁਰਦੁਆਰੇ ਦਾ ਰਸਤਾ ਲੱਭਣ ਲਈ, ਜਦੋਂ ਤੁਸੀਂ ਕਹੋ। | लोकेशन: केवल आपके पास के गुरुद्वारे, या किसी गुरुद्वारे का रास्ता खोजने के लिए, जब आप कहें। |
| Notifications and alarms: for the reminders you set. | ਸੂਚਨਾਵਾਂ ਅਤੇ ਅਲਾਰਮ: ਤੁਹਾਡੀਆਂ ਲਗਾਈਆਂ ਯਾਦ-ਦਹਾਨੀਆਂ ਲਈ। | सूचनाएँ और अलार्म: आपके लगाए रिमाइंडर के लिए। |
| Microphone: only when you choose something that listens or records, such as Sing Kirtan or Learn. What it hears stays on your device, unless you send a recording with a recorder code. | ਮਾਈਕ੍ਰੋਫ਼ੋਨ: ਸਿਰਫ਼ ਉਦੋਂ ਜਦੋਂ ਤੁਸੀਂ ਕੋਈ ਅਜਿਹੀ ਚੀਜ਼ ਚੁਣਦੇ ਹੋ ਜੋ ਸੁਣਦੀ ਜਾਂ ਰਿਕਾਰਡ ਕਰਦੀ ਹੈ, ਜਿਵੇਂ "ਕੀਰਤਨ ਗਾਓ" ਜਾਂ "ਸਿੱਖੋ"। ਜੋ ਇਹ ਸੁਣਦਾ ਹੈ, ਉਹ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਰਿਕਾਰਡਰ ਕੋਡ ਨਾਲ ਕੋਈ ਰਿਕਾਰਡਿੰਗ ਨਹੀਂ ਭੇਜਦੇ। | माइक्रोफ़ोन: केवल तब जब आप कोई ऐसी चीज़ चुनते हैं जो सुनती या रिकॉर्ड करती है, जैसे "कीर्तन गाएँ" या "सीखें"। जो यह सुनता है, वह आपके डिवाइस में रहता है, जब तक आप रिकॉर्डर कोड से कोई रिकॉर्डिंग नहीं भेजते। |
| Photos: only the ones you choose, for a Kirat post or your family tree. | ਤਸਵੀਰਾਂ: ਸਿਰਫ਼ ਉਹ ਜੋ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ, ਕਿਰਤ ਦੀ ਪੋਸਟ ਜਾਂ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦੇ ਰੁੱਖ ਲਈ। | तस्वीरें: केवल वे जो आप चुनते हैं, किरत की पोस्ट या आपके परिवार के वृक्ष के लिए। |
| Photos: only the ones you choose, for a Kirat post. | ਤਸਵੀਰਾਂ: ਸਿਰਫ਼ ਉਹ ਜੋ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ, ਕਿਰਤ ਦੀ ਪੋਸਟ ਲਈ। | तस्वीरें: केवल वे जो आप चुनते हैं, किरत की पोस्ट के लिए। |
| Photos: only the ones you choose, for your family tree. | ਤਸਵੀਰਾਂ: ਸਿਰਫ਼ ਉਹ ਜੋ ਤੁਸੀਂ ਚੁਣਦੇ ਹੋ, ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਦੇ ਰੁੱਖ ਲਈ। | तस्वीरें: केवल वे जो आप चुनते हैं, आपके परिवार के वृक्ष के लिए। |
| Showing over other apps (Android): only if you switch on affirmations over other apps. | ਹੋਰ ਐਪਾਂ ਦੇ ਉੱਪਰ ਦਿਖਾਉਣਾ (Android): ਸਿਰਫ਼ ਤਾਂ ਜੇ ਤੁਸੀਂ ਹੋਰ ਐਪਾਂ ਦੇ ਉੱਪਰ ਸਕਾਰਾਤਮਕ ਕਥਨ ਚਾਲੂ ਕਰਦੇ ਹੋ। | दूसरे ऐप के ऊपर दिखाना (Android): केवल तब जब आप दूसरे ऐप के ऊपर सकारात्मक कथन चालू करते हैं। |
| Children | ਬੱਚੇ | बच्चे |
| The app has no advertising and no chat, and we do not knowingly collect personal information from children. | ਐਪ ਵਿੱਚ ਨਾ ਇਸ਼ਤਿਹਾਰ ਹਨ ਅਤੇ ਨਾ ਚੈਟ, ਅਤੇ ਅਸੀਂ ਜਾਣ-ਬੁੱਝ ਕੇ ਬੱਚਿਆਂ ਤੋਂ ਨਿੱਜੀ ਜਾਣਕਾਰੀ ਇਕੱਠੀ ਨਹੀਂ ਕਰਦੇ। | ऐप में न विज्ञापन हैं और न चैट, और हम जान-बूझकर बच्चों से निजी जानकारी इकट्ठा नहीं करते। |
| Security | ਸੁਰੱਖਿਆ | सुरक्षा |
| The app connects only over secure (https) addresses. What stays on your device is kept in the app’s own storage. | ਐਪ ਸਿਰਫ਼ ਸੁਰੱਖਿਅਤ (https) ਪਤਿਆਂ ਰਾਹੀਂ ਜੁੜਦੀ ਹੈ। ਜੋ ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰਹਿੰਦਾ ਹੈ, ਉਹ ਐਪ ਦੀ ਆਪਣੀ ਸਟੋਰੇਜ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ। | ऐप केवल सुरक्षित (https) पतों से जुड़ता है। जो आपके डिवाइस में रहता है, वह ऐप की अपनी स्टोरेज में रखा जाता है। |
| Your choices | ਤੁਹਾਡੀਆਂ ਚੋਣਾਂ | आपके विकल्प |
| Clear the app’s storage, or uninstall it, to remove everything kept on your device. | ਆਪਣੇ ਡਿਵਾਈਸ ਵਿੱਚ ਰੱਖਿਆ ਸਭ ਕੁਝ ਮਿਟਾਉਣ ਲਈ, ਐਪ ਦੀ ਸਟੋਰੇਜ ਸਾਫ਼ ਕਰੋ ਜਾਂ ਐਪ ਨੂੰ ਹਟਾ ਦਿਓ। | अपने डिवाइस में रखा सब कुछ मिटाने के लिए, ऐप की स्टोरेज साफ़ करें या ऐप को हटा दें। |
| You can delete an account on its own screen, and a Kirat post in My posts. | ਤੁਸੀਂ ਖਾਤਾ ਉਸ ਦੀ ਆਪਣੀ ਸਕਰੀਨ ਉੱਤੇ, ਅਤੇ ਕਿਰਤ ਦੀ ਪੋਸਟ "ਮੇਰੀਆਂ ਪੋਸਟਾਂ" ਵਿੱਚ ਮਿਟਾ ਸਕਦੇ ਹੋ। | आप खाता उसकी अपनी स्क्रीन पर, और किरत की पोस्ट "मेरी पोस्ट" में मिटा सकते हैं। |
| You can delete an account on its own screen. | ਤੁਸੀਂ ਖਾਤਾ ਉਸ ਦੀ ਆਪਣੀ ਸਕਰੀਨ ਉੱਤੇ ਮਿਟਾ ਸਕਦੇ ਹੋ। | आप खाता उसकी अपनी स्क्रीन पर मिटा सकते हैं। |
| You can delete a Kirat post in My posts. | ਤੁਸੀਂ ਕਿਰਤ ਦੀ ਪੋਸਟ "ਮੇਰੀਆਂ ਪੋਸਟਾਂ" ਵਿੱਚ ਮਿਟਾ ਸਕਦੇ ਹੋ। | आप किरत की पोस्ट "मेरी पोस्ट" में मिटा सकते हैं। |
| When we delete something you sent us, a copy can stay on our server for up to 24 hours, so that a mistake can be put right. Then it is gone. When you delete it yourself, no copy is kept. | ਜਦੋਂ ਅਸੀਂ ਤੁਹਾਡੀ ਭੇਜੀ ਕੋਈ ਚੀਜ਼ ਮਿਟਾਉਂਦੇ ਹਾਂ, ਤਾਂ ਉਸ ਦੀ ਕਾਪੀ ਵੱਧ ਤੋਂ ਵੱਧ 24 ਘੰਟੇ ਸਾਡੇ ਸਰਵਰ ਉੱਤੇ ਰਹਿ ਸਕਦੀ ਹੈ, ਤਾਂ ਜੋ ਕੋਈ ਗਲਤੀ ਠੀਕ ਕੀਤੀ ਜਾ ਸਕੇ। ਫਿਰ ਉਹ ਖ਼ਤਮ ਹੋ ਜਾਂਦੀ ਹੈ। ਜਦੋਂ ਤੁਸੀਂ ਆਪ ਮਿਟਾਉਂਦੇ ਹੋ, ਤਾਂ ਕੋਈ ਕਾਪੀ ਨਹੀਂ ਰੱਖੀ ਜਾਂਦੀ। | जब हम आपकी भेजी कोई चीज़ मिटाते हैं, तो उसकी कॉपी ज़्यादा से ज़्यादा 24 घंटे हमारे सर्वर पर रह सकती है, ताकि कोई गलती ठीक की जा सके। फिर वह ख़त्म हो जाती है। जब आप ख़ुद मिटाते हैं, तो कोई कॉपी नहीं रखी जाती। |
| To ask about your information, or to have something you sent us deleted, write to {email}. | ਆਪਣੀ ਜਾਣਕਾਰੀ ਬਾਰੇ ਪੁੱਛਣ ਲਈ, ਜਾਂ ਸਾਨੂੰ ਭੇਜੀ ਕੋਈ ਚੀਜ਼ ਮਿਟਵਾਉਣ ਲਈ, {email} ਤੇ ਲਿਖੋ। | अपनी जानकारी के बारे में पूछने के लिए, या हमें भेजी कोई चीज़ मिटवाने के लिए, {email} पर लिखें। |
| To ask about your information, or to have something you sent us deleted, use Send feedback in the app. | ਆਪਣੀ ਜਾਣਕਾਰੀ ਬਾਰੇ ਪੁੱਛਣ ਲਈ, ਜਾਂ ਸਾਨੂੰ ਭੇਜੀ ਕੋਈ ਚੀਜ਼ ਮਿਟਵਾਉਣ ਲਈ, ਐਪ ਵਿੱਚ "ਸੁਝਾਅ ਭੇਜੋ" ਵਰਤੋ। | अपनी जानकारी के बारे में पूछने के लिए, या हमें भेजी कोई चीज़ मिटवाने के लिए, ऐप में "सुझाव भेजें" इस्तेमाल करें। |
| We answer within {days} days. | ਅਸੀਂ {days} ਦਿਨਾਂ ਦੇ ਅੰਦਰ ਜਵਾਬ ਦਿੰਦੇ ਹਾਂ। | हम {days} दिनों के अंदर जवाब देते हैं। |
| Changes to this policy | ਇਸ ਨੀਤੀ ਵਿੱਚ ਤਬਦੀਲੀਆਂ | इस नीति में बदलाव |
| If the app starts to handle information in another way, this page changes with it. | ਜੇ ਐਪ ਜਾਣਕਾਰੀ ਨੂੰ ਕਿਸੇ ਹੋਰ ਤਰੀਕੇ ਨਾਲ ਵਰਤਣ ਲੱਗੇ, ਤਾਂ ਇਹ ਪੰਨਾ ਵੀ ਨਾਲ ਹੀ ਬਦਲਦਾ ਹੈ। | अगर ऐप जानकारी को किसी और तरीके से इस्तेमाल करने लगे, तो यह पन्ना भी साथ ही बदलता है। |
| Contact | ਸੰਪਰਕ | संपर्क |

## Drafts for the daily screens (0): written 24 Dec 2026, NOT read by a native speaker

Home, Hukamnama, Sangrand, Calendar and reminders, Gurdwaras, Simran. They are in the table of src/chrome/strings.ts (shown when `feat_chrome_i18n` is on and the app language is Punjabi or Hindi) and (below) for the reader to correct; a CSV copy, docs/NATIVE-CHECK-DAILY.csv, is only on the machine that made it, because *.csv is git-ignored; the Hukamnama button labels are in `TEXT` of src/dailyhukamnama/logic.ts. Event titles, Gurdwara names, people's names and all Gurbani stay as they are. The Latin names Guru Arjan Dev Ji and Barah Maha Majh are kept on purpose.

| Screen | English | Punjabi draft | Hindi draft |
|---|---|---|---|

## A. Tables with a Punjabi or Hindi line missing or still English (35)

Each row is one `{ en, pa, hi }` entry. "Missing" means the app falls back to another language for it.

### Learn Harmonium (another worker's part: listed only) (20)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/harmonium/coach.ts:222 | Hindi missing |  | ਸ਼ਾਬਾਸ਼ | (none) |
| src/harmonium/course.ts:16 | Hindi missing |  | ਹਾਰਮੋਨੀਅਮ (ਵਾਜਾ) | (none) |
| src/harmonium/course.ts:18 | Hindi missing |  | ਧੌਂਕਣੀ | (none) |
| src/harmonium/course.ts:21 | Hindi missing |  | ਕੀਰਤਨ | (none) |
| src/harmonium/course.ts:24 | Hindi missing |  | ਸਾ | (none) |
| src/harmonium/course.ts:26 | Hindi missing |  | ਸਪਤਕ | (none) |
| src/harmonium/course.ts:27 | Hindi missing |  | ਸੁਰ | (none) |
| src/harmonium/course.ts:28 | Hindi missing |  | ਸਰਗਮ | (none) |
| src/harmonium/course.ts:29 | Hindi missing |  | ਸ਼ੁੱਧ | (none) |
| src/harmonium/course.ts:30 | Hindi missing |  | ਕੋਮਲ | (none) |
| src/harmonium/course.ts:31 | Hindi missing |  | ਤੀਵਰ | (none) |
| src/harmonium/course.ts:33 | Hindi missing |  | ਆਰੋਹ | (none) |
| src/harmonium/course.ts:34 | Hindi missing |  | ਅਵਰੋਹ | (none) |
| src/harmonium/course.ts:36 | Hindi missing |  | ਅਲੰਕਾਰ | (none) |
| src/harmonium/course.ts:37 | Hindi missing |  | ਮਾਤਰਾ | (none) |
| src/harmonium/course.ts:42 | Hindi missing |  | ਤਾਲ | (none) |
| src/harmonium/course.ts:43 | Hindi missing |  | ਸਮ | (none) |
| src/harmonium/course.ts:44 | Hindi missing |  | ਤਾਲੀ | (none) |
| src/harmonium/course.ts:45 | Hindi missing |  | ਖਾਲੀ | (none) |
| src/harmonium/course.ts:49 | Hindi missing |  | ਰਿਆਜ਼ | (none) |

### Other screens (1)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/keyboard/logic.ts:52 | Punjabi is still English, Hindi is still English | English | Punjabi | Hindi |

### Gurbani reading (11)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/sources/logic.ts:24 | Hindi missing | Sri Guru Granth Sahib Ji | ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ | (none) |
| src/sources/logic.ts:25 | Hindi missing | Dasam Bani | ਦਸਮ ਬਾਣੀ | (none) |
| src/sources/logic.ts:26 | Hindi missing | Bhai Gurdas Ji Vaaran | ਭਾਈ ਗੁਰਦਾਸ ਜੀ ਵਾਰਾਂ | (none) |
| src/sources/logic.ts:27 | Hindi missing | Bhai Gurdas Singh Ji Vaaran | ਭਾਈ ਗੁਰਦਾਸ ਸਿੰਘ ਜੀ ਵਾਰਾਂ | (none) |
| src/sources/logic.ts:28 | Hindi missing | Bhai Nand Lal Ji | ਭਾਈ ਨੰਦ ਲਾਲ ਜੀ | (none) |
| src/sources/logic.ts:29 | Hindi missing | Amrit Keertan | ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ | (none) |
| src/sources/logic.ts:30 | Hindi missing | Codes of Conduct and Other Panthic Sources | ਰਹਿਤਨਾਮੇ ਅਤੇ ਪੰਥਕ ਲਿਖ਼ਤਾਂ | (none) |
| src/sources/logic.ts:75 | Hindi missing | Jaap Sahib | ਜਾਪੁ ਸਾਹਿਬ | (none) |
| src/sources/logic.ts:76 | Hindi missing | Bachittar Natak | ਬਚਿਤ੍ਰ ਨਾਟਕ | (none) |
| src/sources/logic.ts:77 | Hindi missing | Zafarnama | ਜ਼ਫ਼ਰਨਾਮਹ | (none) |
| src/vyakhya/logic.ts:35 | Punjabi is still English, Hindi is still English | English | Punjabi | Hindi |

### Voice Tutor (3)

| Where | Problem | English | Punjabi now | Hindi now |
|---|---|---|---|---|
| src/voice/notes.ts:7 | Punjabi missing | This phone has no Hindi voice yet. Add one in the phone's settings, then open the app again. | (none) | इस फ़ोन में हिंदी आवाज़ नहीं मिली। फ़ोन की सेटिंग में हिंदी आवाज़ डाउनलोड कीजिए, फिर ऐप दोबारा खोलिए। |
| src/voice/notes.ts:15 | Punjabi missing | Hello! I am your Voice Tutor. I will read each step to you, slowly. | (none) | नमस्ते! यह आपका वॉइस ट्यूटर है। हर स्टेप आपको धीरे-धीरे पढ़कर सुनाया जाएगा। |
| src/voice/scripts.ts:482 | Punjabi missing | Take your time. If something goes wrong, the coach will help. | (none) | आराम से खेलिए। कुछ छूट जाए तो कोच मदद करेगा। |

## B. English written straight into a screen, with no Punjabi or Hindi (155)

Each needs a Punjabi and a Hindi line, then the screen must read it through a table (for the main screens, `ct()` and src/chrome/strings.ts). `${...}` is a value filled in at run time. Kind is where it shows: `text` on screen, `title`/`label`/`body` a button or heading, `accessibilityLabel` read aloud by a screen reader, `alert` a pop-up.

### Family tree (4)

| Where | Kind | English |
|---|---|---|
| app/familytree/person.tsx:107 | accessibilityLabel | ${S.unlink} ${nameOf(x)} |
| app/familytree/person.tsx:186 | accessibilityLabel | ${S.deleteNote}: ${n.text} |
| app/familytree/tree.tsx:98 | text | Promise |
| src/familytree/SavedCopies.tsx:26 | text | Promise |

### Gurbani reading (21)

| Where | Kind | English |
|---|---|---|
| app/bani/[id].tsx:27 | text | Promise |
| app/granths/banis.tsx:64 | detail | ${f.banis.length}${(DEBUG && !hideDev) && f.needsReview ? |
| app/granths/sidhgosht.tsx:36 | label | ${w('ang')} ${num(a, lang)} |
| app/hukamnama.tsx:26 | title | Hukamnama |
| app/pothi/gutka.tsx:41 | accessibilityLabel | ${listName(l, S)}, ${S.shabads(l.items.length)} |
| app/pothi/gutka.tsx:49 | label | ${S.moveUp}: ${l.name} |
| app/pothi/gutka.tsx:50 | label | ${S.moveDown}: ${l.name} |
| app/pothi/index.tsx:88 | label | ${S.inRaag(raagIn(lang, chosenRaag))} × |
| app/pothi/index.tsx:239 | label | ${S.allSources} (${state.list.shabads.length}) |
| app/pothi/index.tsx:239 | label | ${sourceIn(lang, x.code, x.label)} (${x.count}) |
| app/pothi/index.tsx:244 | label | ${S.allSources} (${state.list.shabads.length}) |
| app/pothi/index.tsx:245 | label | ${sourceIn(lang, x.code, x.label)} (${x.count}) |
| app/sggs.tsx:46 | title | Guru Granth Sahib |
| src/pothi/components.tsx:41 | accessibilityLabel | ${line \|\| r.first \|\| plainRoman(r.roman)}. ${where} |
| src/Reader.tsx:93 | text | Promise |
| src/Reader.tsx:665 | label | ${along.paceLabel}: ${along.paceName(p)} |
| src/reader/PolishSectionsPane.tsx:51 | accessibilityLabel | ${k + 1}. ${s.label}${here ? ', ' + reading : ''} |
| src/reader/SectionsPane.tsx:82 | accessibilityLabel | ${nameOf(si)}. ${lineIn(verses[item], script)} |
| src/sggs/ShabadSearch.tsx:76 | accessibilityLabel | ${tr(S.modeLabel, lang)}: ${tr(S[m], lang)} |
| src/vyakhya/Panel.tsx:162 | accessibilityLabel | ${ct(now && listen.phase === 'playing' ? 'Pause {title}' : 'Play {title}', { title: it.title })}, ${creditLine(it)}${left ? |
| src/vyakhya/Panel.tsx:212 | label | ${ct(TEXT.readWritten)} · ${creditLine(it)} |

### Learn Gurmukhi / Punjabi (2)

| Where | Kind | English |
|---|---|---|
| src/learn/pages/progress.tsx:113 | accessibilityLabel | ${ct(played ? 'Play' : 'Start')}: ${title} |
| src/learn/pages/record.tsx:130 | accessibilityLabel | ${i.name ? say(i.name) : i.text}. ${say(statusLabel(i))} |

### Learn Harmonium (another worker's part: listed only) (10)

| Where | Kind | English |
|---|---|---|
| src/harmonium/pages/play.tsx:172 | label | Listen |
| src/harmonium/pages/play.tsx:172 | label | Waiting |
| src/harmonium/pages/play.tsx:172 | label | Slow |
| src/harmonium/pages/practice.tsx:17 | title | Tunes |
| src/harmonium/pages/practice.tsx:18 | title | Alankars |
| src/harmonium/pages/practice.tsx:19 | title | Fingers and scales |
| src/harmonium/pages/practice.tsx:20 | title | Reading and rhythm |
| src/harmonium/pages/practice.tsx:21 | title | Komal and tivra |
| src/harmonium/pages/practice.tsx:22 | title | Singing and chords |
| src/harmonium/pages/practice.tsx:39 | title | Practice melodies |

### Listen, Library and Sing (28)

| Where | Kind | English |
|---|---|---|
| app/(tabs)/listen.tsx:42 | label | Radio |
| app/(tabs)/listen.tsx:43 | label | Kirtan |
| app/(tabs)/listen.tsx:48 | title | Listen |
| app/(tabs)/listen.tsx:136 | accessibilityLabel | ${label}: ${v === ALL ? ct(ALL) : v} |
| app/library/artist.tsx:48 | accessibilityLabel | ${albumName(a.name)}, ${trCount(ct, a.count, 'track')} |
| app/paath/bani.tsx:52 | title | ${r.name} · ${versionsText(r.versions.length, lang)} |
| app/paath/index.tsx:70 | accessibilityLabel | ${baniIn(lang, f.baniId, nameOf(f.baniId))}, ${versionsText(f.count, lang)} |
| app/sikhnet-play.tsx:70 | accessibilityLabel | ${readableTitle(r[0])}. ${detail}. ${here ? here.words : L.open} |
| app/sikhnet-play.tsx:121 | detail | ${L.tracks}: ${n.toLocaleString()} |
| app/sing/[id].tsx:60 | label | Soft |
| app/sing/[id].tsx:60 | label | Middle |
| app/sing/[id].tsx:60 | label | Full |
| src/kirtanlibrary/KirtanLibraryView.tsx:150 | label | ${L.karaokeOnly} (${page.karaoke.toLocaleString()}) |
| src/kirtanlibrary/KirtanLibraryView.tsx:151 | accessibilityLabel | ${L.karaokeOnly}. ${L.karaokeNote} |
| src/kirtanlibrary/KirtanLibraryView.tsx:165 | accessibilityLabel | ${title}. ${detail}. ${recordingCount(count, lang)} |
| src/kirtanlibrary/KirtanLibraryView.tsx:238 | title | ${L.allRecordings} (${page.total.toLocaleString()}) |
| src/kirtanlibrary/KirtanLibraryView.tsx:251 | detail | ${g.detail ? g.detail + ' · ' : ''}${g.count.toLocaleString()} |
| src/kirtanlibrary/KirtanLibraryView.tsx:291 | accessibilityLabel | ${L.order}: ${orderLabel(o, lang)} |
| src/library/components.tsx:109 | accessibilityLabel | ${ct(active ? 'Pause {title}' : 'Play {title}', { title: shownTitle })}${spoken ? |
| src/library/ReaderAudio.tsx:221 | label | ${artistName(x.artist)} · ${x.title} |
| src/listen/MiniPlayer.tsx:85 | accessibilityLabel | ${ct(PLAY_TEXT.openOnSite)}: ${item.title} |
| src/listen/NowPlaying.tsx:121 | accessibilityLabel | ${ct(phase === 'error' ? 'Retry' : on ? 'Pause' : 'Play')}: ${shown} |
| src/listen/NowPlaying.tsx:261 | accessibilityLabel | ${ct(PLAY_TEXT.openOnSite)}: ${shown} |
| src/listen/NowPlaying.tsx:319 | accessibilityLabel | ${ct(cur ? 'Playing now: {name}' : 'Play {name}', { name: q.title })}${q.artist ? |
| src/listen/VolumeControl.tsx:27 | label | ${ct(VOLUME_TEXT.button)}, ${shown}. ${ct(open ? 'Hide volume controls' : 'Show volume controls')} |
| src/listen/VolumeControl.tsx:128 | accessibilityLabel | ${ct(VOLUME_TEXT.evenOn)}. ${ct(VOLUME_TEXT.evenNote)} |
| src/listen/VolumeControl.tsx:141 | accessibilityLabel | ${ct(VOLUME_TEXT.boostName)}. ${ct(VOLUME_TEXT.boostNote)} |
| src/paath/components.tsx:49 | accessibilityLabel | ${has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}: ${item.title}, ${creditLine(item)} |

### Other screens (87)

| Where | Kind | English |
|---|---|---|
| app/(tabs)/nitnem.tsx:33 | title | Nitnem |
| app/(tabs)/nitnem.tsx:99 | accessibilityLabel | ${name}, ${ct(when)}${status ? ', ' + status : ''} |
| app/(tabs)/simran.tsx:24 | title | Simran |
| app/account.tsx:105 | accessibilityLabel | ${S.codeTitle}: ${code.split('').join(' ')} |
| app/account.tsx:134 | text | Promise |
| app/affirmations/index.tsx:71 | accessibilityLabel | ${on('affirm_edit') ? S.openEdit : S.open}: ${THEME_TEXT[th].label} |
| app/affirmations/list.tsx:217 | label | ${L(EDIT.lineOn)}: ${l.text} |
| app/affirmations/list.tsx:219 | label | ${L(EDIT.restoreLine)}: ${l.text} |
| app/affirmations/list.tsx:220 | label | ${S.moveUp}: ${l.text} |
| app/affirmations/list.tsx:221 | label | ${S.moveDown}: ${l.text} |
| app/affirmations/lists.tsx:57 | label | ${S.moveUp}: ${l.name} |
| app/affirmations/lists.tsx:58 | label | ${S.moveDown}: ${l.name} |
| app/affirmations/play.tsx:144 | accessibilityLabel | ${S.textSize} ${size} |
| app/affirmations/play.tsx:232 | label | ${VOICE_TEXT[voiceIn(mode, prefs.voice)].label} · ${percent(p.volumes.voice)} |
| app/affirmations/settings.tsx:147 | accessibilityLabel | ${S.reminderTime} ${formatTime(prefs.reminder.hour, prefs.reminder.minute)} |
| app/amritvela.tsx:91 | accessibilityLabel | ${TEXT.watch}. ${TEXT.watchHint} |
| app/amritvela.tsx:120 | accessibilityLabel | ${SOUND_TEXT.listen}. ${SOUND_TEXT.listenHint} |
| app/ask.tsx:121 | accessibilityLabel | [${s.n}] ${s.label}. ${s.title \|\| s.gurmukhi \|\| ''}. ${s.ref}. ${target ? A.opens : A.notLinked} |
| app/calendar.tsx:96 | title | Calendar |
| app/favorites.tsx:47 | label | Nitnem |
| app/favorites.tsx:48 | label | Hukamnama |
| app/favorites.tsx:49 | label | Guru Granth Sahib |
| app/favorites.tsx:50 | label | Shabads |
| app/favorites.tsx:51 | label | Stories |
| app/favorites.tsx:52 | label | Baby names |
| app/favorites.tsx:53 | label | Granths and Banis |
| app/favorites.tsx:54 | label | Radio stations |
| app/favorites.tsx:55 | label | Other |
| app/gurdwara-map.tsx:25 | title | Gurdwara map |
| app/gurdwaras.tsx:28 | title | Gurdwaras |
| app/gurdwaras.tsx:116 | label | your location |
| app/guru/[id].tsx:73 | title | The Gurus |
| app/guru/[id].tsx:168 | label | ${s.title}, ${readingTime(s.body, ct)} |
| app/gurus.tsx:22 | title | The Gurus |
| app/history.tsx:19 | label | About Sikhism |
| app/history.tsx:20 | label | Sikh personalities and martyrs |
| app/history.tsx:20 | detail | Short pages in our own words, with sources |
| app/history.tsx:21 | label | Historical Gurdwaras |
| app/history.tsx:21 | detail | India and Pakistan: history, search and map |
| app/history.tsx:22 | label | Sikh terms and meanings |
| app/history.tsx:22 | detail | Searchable, in three languages |
| app/names.tsx:30 | title | Baby names |
| app/news.tsx:185 | accessibilityLabel | ${i.title}. ${i.sourceName}. ${when} |
| app/professionals/index.tsx:43 | accessibilityLabel | ${p.name}. ${prof ? nameIn(prof, lang) : ''}. ${p.city} |
| app/professionals/register.tsx:56 | body | ${w(editId ? 'changed' : 'thanks', lang)}${keyLost ? ' ' + w('keyLost', lang) : ''} |
| app/sakhi/[id].tsx:61 | title | Sakhi |
| app/sakhis.tsx:28 | title | Sakhis |
| app/sakhis.tsx:93 | label | ${x.title}${s.guru ? ', ' + ct(s.guru) : ''}, ${readingTime(x.body, ct)} |
| app/search.tsx:139 | accessibilityLabel | ${tr(S.language, l)}: ${LANG_NAME[l]} |
| app/search.tsx:186 | accessibilityLabel | ${tr(S.continue, lang)}: ${openedTitle(cont, lang)} |
| app/search.tsx:240 | title | ${tr(GROUP[g.kind], lang)} (${g.hits.length > MAX_SHOWN ? MAX_SHOWN + '+' : g.hits.length}) |
| app/search.tsx:262 | accessibilityLabel | ${tr(S.removeFrom, lang)} ${label} |
| app/settings.tsx:333 | text | Promise |
| app/seva/board.tsx:73 | label | ${e.rank}. ${e.nickname}${e.nickname === mine ? |
| app/terms.tsx:35 | label | ${x.term}: ${termMeaning(x, lang)} |
| src/accounts/SocialButtons.tsx:11 | text | Promise |
| src/affirmations/components.tsx:93 | accessibilityLabel | ${label} ${percent(value)}${disabled && reason ? |
| src/affirmations/components.tsx:94 | label | ${S.volumeDown}: ${label} |
| src/affirmations/components.tsx:96 | label | ${S.volumeUp}: ${label} |
| src/art/Symbols.tsx:19 | label | Khanda |
| src/art/Symbols.tsx:35 | accessibilityLabel | Ik Onkar |
| src/calendar/RemindersPanel.tsx:50 | accessibilityLabel | ${w.edit}: ${r.title}. ${rule}. ${nextText} |
| src/content.tsx:174 | text | Promise |
| src/dailyquote/MeaningSettings.tsx:40 | accessibilityLabel | ${w('quote')}: ${m === 'same' ? w('same') : LANG_NAMES[m]} |
| src/dropdown/Dropdown.tsx:37 | text | Choice |
| src/favourites/FavFolders.tsx:99 | accessibilityLabel | ${i.title}${i.note ? ', ' + i.note : ''} |
| src/favourites/FavFolders.tsx:155 | accessibilityLabel | ${S.sortBy}: ${S.sorts[s]} |
| src/favourites/NitnemFolder.tsx:73 | accessibilityLabel | ${N.playAll}. ${N.resumeAt} |
| src/gurdwaras/PlaceCard.tsx:184 | text | OpenStreetMap contributors |
| src/home/TodayBlock.tsx:90 | label | ${i + 1}. ${baniIn(words, b.id, b.title)} |
| src/inapp/ExternalPlayer.tsx:58 | label | SoundCloud: ${shown} |
| src/kirat/Picker.tsx:55 | accessibilityLabel | ${label}: ${value \|\| empty} |
| src/kirat/Picker.tsx:109 | accessibilityLabel | ${TEXT.otherLabel}. ${other.title} |
| src/links/Viewer.web.tsx:85 | title | ${LINK_TEXT.searchApp[lang as 'en' \| 'pa' \| 'hi'] \|\| LINK_TEXT.searchApp.en} “${q}” |
| src/names/NameRow.tsx:38 | accessibilityLabel | ${n.name}, ${gender}${n.meaning ? ', ' + n.meaning : ''} |
| src/nitnem/PolishRows.tsx:40 | accessibilityLabel | ${title ?? gurmukhi}${when ? ', ' + when : ''}${status ? ', ' + status : ''} |
| src/officiallinks/KathaFound.tsx:49 | accessibilityLabel | ${ct(playing ? 'Pause {title}' : 'Play {title}', { title: it.title })}, ${creditLine(it)} |
| src/offline/SaveNitnem.tsx:33 | text | Promise |
| src/onboarding/store.tsx:32 | text | Promise |
| src/page/LazyPage.tsx:16 | text | React.ComponentType |
| src/pageaudio/Recordings.tsx:95 | title | ${words('playAll', lang)} (${items.length}) |
| src/pageaudio/Recordings.tsx:102 | title | ${words('recordings', lang)} · ${audio.length} |
| src/pageaudio/Recordings.tsx:127 | title | ${words('videos', lang)} · ${videos.length} |
| src/pageaudio/Recordings.tsx:159 | title | ${words('more', lang)} · ${a.folders.length} |
| src/pageaudio/Recordings.tsx:163 | accessibilityLabel | ${f.title}. ${words('opens', lang)} |
| src/search/SectionResults.tsx:75 | text | Promise |
| src/store.tsx:33 | text | Partial |
| src/ui.tsx:196 | label | Loading |

### Voice Tutor (3)

| Where | Kind | English |
|---|---|---|
| app/affirmations/voice.tsx:46 | label | ${minusLabel}: ${label} |
| app/affirmations/voice.tsx:48 | label | ${plusLabel}: ${label} |
| app/affirmations/voice.tsx:185 | accessibilityLabel | ${L(V.preview)}: ${L(V.sampleLine)} |

