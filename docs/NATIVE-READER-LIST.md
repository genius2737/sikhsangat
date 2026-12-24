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
| app/harmonium/glossary.tsx (Words) (NEW DRAFT) | Words in plain English | ਸਾਦੀ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਸ਼ਬਦ | सादी अंग्रेज़ी में शब्द |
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
| app/settings.tsx, app/credits.tsx, app/account.tsx, app/privacy.tsx (Privacy policy) (NEW DRAFT) | Privacy policy | ਪਰਦੇਦਾਰੀ ਨੀਤੀ | गोपनीयता नीति |
| app/settings.tsx, app/credits.tsx, app/account.tsx, app/privacy.tsx (Privacy policy) (NEW DRAFT) | What stays on your device, and what is sent | ਤੁਹਾਡੇ ਡਿਵਾਈਸ ਵਿੱਚ ਕੀ ਰਹਿੰਦਾ ਹੈ, ਅਤੇ ਕੀ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ | आपके डिवाइस में क्या रहता है, और क्या भेजा जाता है |
| app/settings.tsx, app/credits.tsx, app/account.tsx, app/privacy.tsx (Privacy policy) (NEW DRAFT) | This page is in English for now. | ਇਹ ਪੰਨਾ ਅਜੇ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਹੈ। | यह पन्ना अभी अंग्रेज़ी में है। |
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
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Hide English | ਅੰਗਰੇਜ਼ੀ ਲੁਕਾਓ | अंग्रेज़ी छिपाएँ |
| src/learn/games.tsx (the games of Learn Gurmukhi: buttons and notes) (NEW DRAFT) | Show English | ਅੰਗਰੇਜ਼ੀ ਦਿਖਾਓ | अंग्रेज़ी दिखाएँ |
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
| src/learn/logic.ts (the questions of the games and checks, and the line that explains the answer; the letters, words, roman spellings and English meanings in them come from the lesson data) (NEW DRAFT) | Pop the letter {name} | ਅੱਖਰ {name} ਫੋੜੋ | अक्षर {name} फोड़ें |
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
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | {roman} as in "{en}" | {roman}, ਜਿਵੇਂ "{en}" ਵਿੱਚ | {roman}, जैसे "{en}" में |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | a short a, as in "about" | ਛੋਟਾ a, ਜਿਵੇਂ "about" ਵਿੱਚ | छोटा a, जैसे "about" में |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | a short "a", as in "about" | ਛੋਟਾ "a", ਜਿਵੇਂ "about" ਵਿੱਚ | छोटा "a", जैसे "about" में |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | carries u / oo / o | u / oo / o ਦੀਆਂ ਲਗਾਂ ਲੈਂਦਾ ਹੈ | u / oo / o की मात्राएँ लेता है |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | carries a / aa / ai / au | a / aa / ai / au ਦੀਆਂ ਲਗਾਂ ਲੈਂਦਾ ਹੈ | a / aa / ai / au की मात्राएँ लेता है |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | carries i / ee / e | i / ee / e ਦੀਆਂ ਲਗਾਂ ਲੈਂਦਾ ਹੈ | i / ee / e की मात्राएँ लेता है |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | kh, a k with a puff of air | kh, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ k | kh, हवा के झोंके के साथ k |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | g with a falling tone (tonal) | g, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ | g, गिरते सुर के साथ |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | chh, a ch with a puff of air | chh, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ ch | chh, हवा के झोंके के साथ ch |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | j with a falling tone (tonal) | j, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ | j, गिरते सुर के साथ |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | ny, a nasal n made near the palate | ny, ਤਾਲੂ ਨੇੜੇ ਨੱਕ ਰਾਹੀਂ ਬੋਲਿਆ n | ny, तालू के पास नाक से बोला n |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | t with the tongue curled back | t, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ | t, जीभ पीछे मोड़कर |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | curled-back t with a puff of air | ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ t, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ | जीभ पीछे मोड़कर t, हवा के झोंके के साथ |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | d with the tongue curled back | d, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ | d, जीभ पीछे मोड़कर |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | curled-back d with a falling tone (tonal) | ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ d, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ | जीभ पीछे मोड़कर d, गिरते सुर के साथ |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | n with the tongue curled back | n, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ | n, जीभ पीछे मोड़कर |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | t with the tongue on the teeth | t, ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ | t, जीभ दाँतों से लगाकर |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | tooth t with a puff of air | ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ t, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ | जीभ दाँतों से लगाकर t, हवा के झोंके के साथ |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | d with the tongue on the teeth | d, ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ | d, जीभ दाँतों से लगाकर |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | tooth d with a falling tone (tonal) | ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ d, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ | जीभ दाँतों से लगाकर d, गिरते सुर के साथ |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | ph, a p with a puff of air | ph, ਹਵਾ ਦੇ ਬੁੱਲੇ ਨਾਲ p | ph, हवा के झोंके के साथ p |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | b with a falling tone (tonal) | b, ਡਿੱਗਦੀ ਸੁਰ ਨਾਲ | b, गिरते सुर के साथ |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | r, a light tapped r | r, ਜੀਭ ਦੀ ਹਲਕੀ ਛੋਹ ਵਾਲਾ r | r, जीभ की हल्की छुअन वाला r |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | v, softly between v and w | v, v ਅਤੇ w ਦੇ ਵਿਚਕਾਰ, ਨਰਮ | v, v और w के बीच, नरम |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | rh, a flapped r with the tongue curled back | rh, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ ਝਟਕੇ ਵਾਲਾ r | rh, जीभ पीछे मोड़कर झटके वाला r |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | kh from the back of the throat | kh, ਗਲੇ ਦੇ ਪਿਛਲੇ ਹਿੱਸੇ ਤੋਂ | kh, गले के पिछले हिस्से से |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | a soft g from the back of the throat | ਨਰਮ g, ਗਲੇ ਦੇ ਪਿਛਲੇ ਹਿੱਸੇ ਤੋਂ | नरम g, गले के पिछले हिस्से से |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | l with the tongue curled back | l, ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ | l, जीभ पीछे मोड़कर |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | A dot at the top right that makes the vowel nasal (through the nose). | ਉੱਪਰ ਸੱਜੇ ਪਾਸੇ ਇੱਕ ਬਿੰਦੀ, ਜਿਸ ਨਾਲ ਆਵਾਜ਼ ਨੱਕ ਰਾਹੀਂ ਨਿਕਲਦੀ ਹੈ। | ऊपर दाईं ओर एक बिंदी, जिससे आवाज़ नाक से निकलती है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | A small curve on top that adds an n or m sound. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਘੇਰਾ, ਜੋ n ਜਾਂ m ਦੀ ਧੁਨੀ ਜੋੜਦਾ ਹੈ। | ऊपर एक छोटा घेरा, जो n या m की ध्वनि जोड़ता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | A small mark on top that doubles the next letter: say it twice as firmly. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਨਿਸ਼ਾਨ, ਜੋ ਅਗਲੇ ਅੱਖਰ ਨੂੰ ਦੂਹਰਾ ਕਰਦਾ ਹੈ: ਉਸ ਨੂੰ ਜ਼ੋਰ ਦੇ ਕੇ ਬੋਲੋ। | ऊपर एक छोटा निशान, जो अगले अक्षर को दोहरा करता है: उसे ज़ोर देकर बोलें। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | A small r joined under a letter, so the two sounds run together, as in "pr". | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਛੋਟਾ r, ਜਿਸ ਨਾਲ ਦੋਵੇਂ ਧੁਨੀਆਂ ਜੁੜ ਜਾਂਦੀਆਂ ਹਨ, ਜਿਵੇਂ "pr"। | अक्षर के पैर में छोटा r, जिससे दोनों ध्वनियाँ जुड़ जाती हैं, जैसे "pr"। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | A small h joined under a letter. It gives the word a tone rather than a clear h sound. | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਛੋਟਾ h। ਇਹ ਸਾਫ਼ h ਦੀ ਥਾਂ ਸ਼ਬਦ ਨੂੰ ਸੁਰ ਦਿੰਦਾ ਹੈ। | अक्षर के पैर में छोटा h। यह साफ़ h की जगह शब्द को सुर देता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | A small v joined under a letter. Rare today; found mostly in older and formal words. | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਛੋਟਾ v। ਅੱਜਕੱਲ੍ਹ ਘੱਟ; ਜ਼ਿਆਦਾਤਰ ਪੁਰਾਣੇ ਅਤੇ ਰਸਮੀ ਸ਼ਬਦਾਂ ਵਿੱਚ। | अक्षर के पैर में छोटा v। आजकल कम; ज़्यादातर पुराने और औपचारिक शब्दों में। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | A dot at the foot of a letter changes its sound: ਸ s becomes ਸ਼ sh, ਜ j becomes ਜ਼ z, ਫ ph becomes ਫ਼ f. | ਅੱਖਰ ਦੇ ਪੈਰ ਵਿੱਚ ਬਿੰਦੀ ਉਸ ਦੀ ਧੁਨੀ ਬਦਲ ਦਿੰਦੀ ਹੈ: ਸ s ਤੋਂ ਸ਼ sh, ਜ j ਤੋਂ ਜ਼ z, ਫ ph ਤੋਂ ਫ਼ f। | अक्षर के पैर में बिंदी उसकी ध्वनि बदल देती है: ਸ s से ਸ਼ sh, ਜ j से ਜ਼ z, ਫ ph से ਫ਼ f। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | Used only with the vowel signs aunkar, dulainkar and hora. | ਸਿਰਫ਼ ਔਂਕੜ, ਦੁਲੈਂਕੜ ਅਤੇ ਹੋੜੇ ਨਾਲ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। | केवल औंकड़, दुलैंकड़ और होड़ा के साथ इस्तेमाल होता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | On its own it reads as a short "a". | ਇਕੱਲਾ ਇਹ ਛੋਟਾ "a" ਪੜ੍ਹਿਆ ਜਾਂਦਾ ਹੈ। | अकेला यह छोटा "a" पढ़ा जाता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | Used only with the vowel signs sihari, bihari and lavan. | ਸਿਰਫ਼ ਸਿਹਾਰੀ, ਬਿਹਾਰੀ ਅਤੇ ਲਾਂਵ ਨਾਲ ਵਰਤਿਆ ਜਾਂਦਾ ਹੈ। | केवल सिहारी, बिहारी और लांव के साथ इस्तेमाल होता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | Rare in modern words; the sound is usually written with tippi or bindi instead. | ਅੱਜ ਦੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਘੱਟ ਮਿਲਦਾ ਹੈ; ਇਹ ਧੁਨੀ ਆਮ ਤੌਰ ਤੇ ਟਿੱਪੀ ਜਾਂ ਬਿੰਦੀ ਨਾਲ ਲਿਖੀ ਜਾਂਦੀ ਹੈ। | आज के शब्दों में कम मिलता है; यह ध्वनि आम तौर पर टिप्पी या बिंदी से लिखी जाती है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | Rare in modern words; found mostly in older texts. | ਅੱਜ ਦੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਘੱਟ ਮਿਲਦਾ ਹੈ; ਜ਼ਿਆਦਾਤਰ ਪੁਰਾਣੀਆਂ ਲਿਖਤਾਂ ਵਿੱਚ। | आज के शब्दों में कम मिलता है; ज़्यादातर पुराने लेखों में। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | The dots in the name mean the tongue is curled back. The letter with the same name and no dots is said with the tongue on the teeth. | ਨਾਮ ਦੀਆਂ ਬਿੰਦੀਆਂ ਦਾ ਅਰਥ ਹੈ ਕਿ ਜੀਭ ਪਿੱਛੇ ਮੁੜੀ ਹੋਈ ਹੈ। ਇਸੇ ਨਾਮ ਵਾਲਾ ਬਿਨਾਂ ਬਿੰਦੀਆਂ ਦਾ ਅੱਖਰ ਜੀਭ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ ਬੋਲਿਆ ਜਾਂਦਾ ਹੈ। | नाम की बिंदियों का अर्थ है कि जीभ पीछे मुड़ी हुई है। इसी नाम वाला बिना बिंदियों का अक्षर जीभ दाँतों से लगाकर बोला जाता है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | Never starts a word, so the examples have it in the middle. | ਕਦੇ ਸ਼ਬਦ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਨਹੀਂ ਆਉਂਦਾ, ਇਸ ਲਈ ਮਿਸਾਲਾਂ ਵਿੱਚ ਇਹ ਵਿਚਕਾਰ ਹੈ। | कभी शब्द के शुरू में नहीं आता, इसलिए उदाहरणों में यह बीच में है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | Never starts a word, so the examples have it in the middle or end. | ਕਦੇ ਸ਼ਬਦ ਦੇ ਸ਼ੁਰੂ ਵਿੱਚ ਨਹੀਂ ਆਉਂਦਾ, ਇਸ ਲਈ ਮਿਸਾਲਾਂ ਵਿੱਚ ਇਹ ਵਿਚਕਾਰ ਜਾਂ ਅੰਤ ਵਿੱਚ ਹੈ। | कभी शब्द के शुरू में नहीं आता, इसलिए उदाहरणों में यह बीच में या अंत में है। |
| src/data/gurmukhi.ts (how a letter or sign sounds; the English example words stay, because the sound is explained by them) (NEW DRAFT) | Not used by every writer; many write ਲ instead. | ਹਰ ਲਿਖਾਰੀ ਇਸ ਨੂੰ ਨਹੀਂ ਵਰਤਦਾ; ਬਹੁਤ ਸਾਰੇ ਇਸ ਦੀ ਥਾਂ ਲ ਲਿਖਦੇ ਹਨ। | हर लेखक इसे इस्तेमाल नहीं करता; बहुत से इसकी जगह ਲ लिखते हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Say the sound to yourself, then look at the whole shape of each letter before you tap. | ਧੁਨੀ ਆਪਣੇ ਮਨ ਵਿੱਚ ਬੋਲੋ, ਫਿਰ ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਹਰ ਅੱਖਰ ਦੀ ਪੂਰੀ ਸ਼ਕਲ ਵੇਖੋ। | ध्वनि मन में बोलें, फिर दबाने से पहले हर अक्षर का पूरा आकार देखें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Look where the sign sits: before the letter, after it, on top or underneath. | ਵੇਖੋ ਲਗ ਕਿੱਥੇ ਹੈ: ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ, ਬਾਅਦ, ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ। | देखें मात्रा कहाँ है: अक्षर से पहले, बाद में, ऊपर या नीचे। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Look closely at the top of each word, and just under it, for the small marks. | ਛੋਟੇ ਨਿਸ਼ਾਨਾਂ ਲਈ ਹਰ ਸ਼ਬਦ ਦੇ ਉੱਪਰ ਅਤੇ ਠੀਕ ਹੇਠਾਂ ਧਿਆਨ ਨਾਲ ਵੇਖੋ। | छोटे निशानों के लिए हर शब्द के ऊपर और ठीक नीचे ध्यान से देखें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Read it one letter at a time, from left to right. There is no hurry. | ਖੱਬੇ ਤੋਂ ਸੱਜੇ, ਇੱਕ-ਇੱਕ ਅੱਖਰ ਕਰਕੇ ਪੜ੍ਹੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | बाएँ से दाएँ, एक-एक अक्षर करके पढ़ें। कोई जल्दी नहीं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Read the question again slowly. There is no hurry. | ਸਵਾਲ ਫਿਰ ਹੌਲੀ ਪੜ੍ਹੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | सवाल फिर धीरे पढ़ें। कोई जल्दी नहीं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Good try! Let us look together. | ਚੰਗੀ ਕੋਸ਼ਿਸ਼! ਆਓ ਇਕੱਠੇ ਵੇਖੀਏ। | अच्छी कोशिश! आइए साथ देखें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | You are learning fast! | ਤੁਸੀਂ ਤੇਜ਼ੀ ਨਾਲ ਸਿੱਖ ਰਹੇ ਹੋ! | आप तेज़ी से सीख रहे हैं! |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Oops is how we learn! | ਗ਼ਲਤੀ ਤੋਂ ਹੀ ਅਸੀਂ ਸਿੱਖਦੇ ਹਾਂ! | गलती से ही हम सीखते हैं! |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Take your time. Every try helps. | ਆਰਾਮ ਨਾਲ ਕਰੋ। ਹਰ ਕੋਸ਼ਿਸ਼ ਮਦਦ ਕਰਦੀ ਹੈ। | आराम से करें। हर कोशिश मदद करती है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | You are doing well. | ਤੁਸੀਂ ਵਧੀਆ ਕਰ ਰਹੇ ਹੋ। | आप अच्छा कर रहे हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | There is no hurry at all. | ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ ਹੈ। | कोई जल्दी नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Mistakes are how we learn. | ਗ਼ਲਤੀਆਂ ਤੋਂ ਹੀ ਅਸੀਂ ਸਿੱਖਦੇ ਹਾਂ। | गलतियों से ही हम सीखते हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Good try. You are getting closer. | ਚੰਗੀ ਕੋਸ਼ਿਸ਼। ਤੁਸੀਂ ਨੇੜੇ ਪਹੁੰਚ ਰਹੇ ਹੋ। | अच्छी कोशिश। आप पास पहुँच रहे हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Keep going. These two catch everyone out. | ਲੱਗੇ ਰਹੋ। ਇਹ ਦੋਵੇਂ ਸਭ ਨੂੰ ਉਲਝਾ ਦਿੰਦੇ ਹਨ। | लगे रहें। ये दोनों सबको उलझा देते हैं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | That one is {letter}, {name}. | ਇਹ {letter} ਹੈ, {name}। | यह {letter} है, {name}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | It says {sound}. | ਇਸ ਦੀ ਧੁਨੀ: {sound}। | इसकी ध्वनि: {sound}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | It {sound}. | ਇਹ {sound}। | यह {sound}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | That one has no vowel sign, so it has a short a. | ਇਸ ਉੱਤੇ ਕੋਈ ਲਗ ਨਹੀਂ, ਇਸ ਲਈ ਇਸ ਵਿੱਚ ਛੋਟਾ a ਹੈ। | इस पर कोई मात्रा नहीं, इसलिए इसमें छोटा a है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | That one has {name} ({letter}): {sound}. | ਇਸ ਵਿੱਚ {name} ({letter}) ਹੈ: {sound}। | इसमें {name} ({letter}) है: {sound}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | That one has {name}. | ਇਸ ਵਿੱਚ {name} ਹੈ। | इसमें {name} है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | That is a different letter. | ਇਹ ਵੱਖਰਾ ਅੱਖਰ ਹੈ। | यह अलग अक्षर है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | That one has a different vowel sign. | ਇਸ ਉੱਤੇ ਵੱਖਰੀ ਲਗ ਹੈ। | इस पर अलग मात्रा है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | that sign | ਉਹ ਚਿੰਨ੍ਹ | वह चिह्न |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {word} does not have {what}. | {word} ਵਿੱਚ {what} ਨਹੀਂ ਹੈ। | {word} में {what} नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | That word does not have {what}. | ਉਸ ਸ਼ਬਦ ਵਿੱਚ {what} ਨਹੀਂ ਹੈ। | उस शब्द में {what} नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | It has {name}. | ਇਸ ਵਿੱਚ {name} ਹੈ। | इसमें {name} है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {word} means "{meaning}". | {word} ਦਾ ਅਰਥ "{meaning}" ਹੈ। | {word} का अर्थ "{meaning}" है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {word} is a different word. | {word} ਵੱਖਰਾ ਸ਼ਬਦ ਹੈ। | {word} अलग शब्द है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | "{given}" is not the one. | "{given}" ਸਹੀ ਨਹੀਂ ਹੈ। | "{given}" सही नहीं है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Here it is. | ਇਹ ਰਿਹਾ। | यह रहा। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Here it is: {answer}. | ਇਹ ਰਿਹਾ: {answer}। | यह रहा: {answer}। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Now build it yourself. | ਹੁਣ ਇਸ ਨੂੰ ਆਪ ਬਣਾਓ। | अब इसे खुद बनाएँ। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {word} does not come first. | {word} ਪਹਿਲਾਂ ਨਹੀਂ ਆਉਂਦਾ। | {word} पहले नहीं आता। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {word} does not come next. | {word} ਇਸ ਤੋਂ ਬਾਅਦ ਨਹੀਂ ਆਉਂਦਾ। | {word} इसके बाद नहीं आता। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Something else comes first. | ਪਹਿਲਾਂ ਕੁਝ ਹੋਰ ਆਉਂਦਾ ਹੈ। | पहले कुछ और आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Something else comes next. | ਇਸ ਤੋਂ ਬਾਅਦ ਕੁਝ ਹੋਰ ਆਉਂਦਾ ਹੈ। | इसके बाद कुछ और आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Read the line above the bubbles, then find the word that comes first. | ਬੁਲਬੁਲਿਆਂ ਤੋਂ ਉੱਪਰਲੀ ਸਤਰ ਪੜ੍ਹੋ, ਫਿਰ ਉਹ ਸ਼ਬਦ ਲੱਭੋ ਜੋ ਪਹਿਲਾਂ ਆਉਂਦਾ ਹੈ। | बुलबुलों के ऊपर की पंक्ति पढ़ें, फिर वह शब्द ढूँढें जो पहले आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Read the line above the bubbles, then find the word that comes next. | ਬੁਲਬੁਲਿਆਂ ਤੋਂ ਉੱਪਰਲੀ ਸਤਰ ਪੜ੍ਹੋ, ਫਿਰ ਉਹ ਸ਼ਬਦ ਲੱਭੋ ਜੋ ਅੱਗੇ ਆਉਂਦਾ ਹੈ। | बुलबुलों के ऊपर की पंक्ति पढ़ें, फिर वह शब्द ढूँढें जो आगे आता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Say the word slowly, one sound at a time. Which sound comes next? | ਸ਼ਬਦ ਹੌਲੀ ਬੋਲੋ, ਇੱਕ-ਇੱਕ ਧੁਨੀ ਕਰਕੇ। ਅੱਗੇ ਕਿਹੜੀ ਧੁਨੀ ਆਉਂਦੀ ਹੈ? | शब्द धीरे बोलें, एक-एक ध्वनि करके। आगे कौन-सी ध्वनि आती है? |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | "{given}" goes with {letter}, not with {other}. | "{given}" {letter} ਨਾਲ ਜੁੜਦਾ ਹੈ, {other} ਨਾਲ ਨਹੀਂ। | "{given}" {letter} के साथ जुड़ता है, {other} के साथ नहीं। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Look at the one on the left, say it to yourself, then find its partner. | ਖੱਬੇ ਵਾਲੇ ਨੂੰ ਵੇਖੋ, ਮਨ ਵਿੱਚ ਬੋਲੋ, ਫਿਰ ਉਸ ਦਾ ਜੋੜੀਦਾਰ ਲੱਭੋ। | बाईं ओर वाले को देखें, मन में बोलें, फिर उसका जोड़ीदार ढूँढें। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {letter} goes with "{given}". | {letter} "{given}" ਨਾਲ ਜੁੜਦਾ ਹੈ। | {letter} "{given}" के साथ जुड़ता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Tap them both. | ਦੋਵਾਂ ਨੂੰ ਦਬਾਓ। | दोनों को दबाएँ। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Find the letter with no vowel sign | ਬਿਨਾਂ ਲਗ ਵਾਲਾ ਅੱਖਰ ਲੱਭੋ | बिना मात्रा वाला अक्षर ढूँढें |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Find {name} | {name} ਲੱਭੋ | {name} ढूँढें |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {letter} is {name}, as in {word} ({spelling}, {meaning}). | {letter} {name} ਹੈ, ਜਿਵੇਂ {word} ({spelling}, {meaning})। | {letter} {name} है, जैसे {word} ({spelling}, {meaning})। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Nothing to practise right now. When a letter or sign trips you up, it will wait for you here. | ਇਸ ਵੇਲੇ ਅਭਿਆਸ ਲਈ ਕੁਝ ਨਹੀਂ। ਜਦੋਂ ਕੋਈ ਅੱਖਰ ਜਾਂ ਲਗ ਔਖੀ ਲੱਗੇ, ਉਹ ਇੱਥੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰੇਗੀ। | अभी अभ्यास के लिए कुछ नहीं। जब कोई अक्षर या मात्रा कठिन लगे, वह यहाँ आपका इंतज़ार करेगी। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | One letter or sign you found tricky. | ਇੱਕ ਅੱਖਰ ਜਾਂ ਲਗ ਜੋ ਤੁਹਾਨੂੰ ਔਖੀ ਲੱਗੀ। | एक अक्षर या मात्रा जो आपको कठिन लगी। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | {n} letters and signs you found tricky. | {n} ਅੱਖਰ ਅਤੇ ਲਗਾਂ ਜੋ ਤੁਹਾਨੂੰ ਔਖੇ ਲੱਗੇ। | {n} अक्षर और मात्राएँ जो आपको कठिन लगे। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Each one is shown next to the ones it is easy to mix up with. | ਹਰ ਇੱਕ ਉਨ੍ਹਾਂ ਦੇ ਨਾਲ ਦਿਖਾਇਆ ਗਿਆ ਹੈ ਜਿਨ੍ਹਾਂ ਨਾਲ ਉਹ ਰਲ ਜਾਂਦਾ ਹੈ। | हर एक उनके साथ दिखाया गया है जिनसे वह मिल जाता है। |
| src/learn/coach.ts (the coach after a miss, and Practice what I missed; its tips for look-alike letters stay English until a teacher has checked them) (NEW DRAFT) | Get one right and it moves off the list. | ਇੱਕ ਸਹੀ ਕਰੋ ਤਾਂ ਉਹ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟ ਜਾਂਦਾ ਹੈ। | एक सही करें तो वह सूची से हट जाता है। |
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
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | What is Gurmukhi? | ਗੁਰਮੁਖੀ ਕੀ ਹੈ? | गुरमुखी क्या है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | The letters Punjabi is written in, and how to read them. | ਉਹ ਅੱਖਰ ਜਿਨ੍ਹਾਂ ਵਿੱਚ ਪੰਜਾਬੀ ਲਿਖੀ ਜਾਂਦੀ ਹੈ, ਅਤੇ ਉਨ੍ਹਾਂ ਨੂੰ ਕਿਵੇਂ ਪੜ੍ਹਨਾ ਹੈ। | वे अक्षर जिनमें पंजाबी लिखी जाती है, और उन्हें कैसे पढ़ना है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Ura, Aira, Eri | ਊੜਾ, ਐੜਾ, ਈੜੀ | ऊड़ा, ऐड़ा, ईड़ी |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | The three letters that carry vowel sounds. | ਉਹ ਤਿੰਨ ਅੱਖਰ ਜਿਨ੍ਹਾਂ ਨਾਲ ਸਵਰ ਬਣਦੇ ਹਨ। | वे तीन अक्षर जिनसे स्वर बनते हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Letters, row {n} | ਅੱਖਰ, ਕਤਾਰ {n} | अक्षर, पंक्ति {n} |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Row 1: the three vowel carriers you know, then ਸ (s) and ਹ (h). | ਕਤਾਰ 1: ਤਿੰਨ ਸਵਰ ਅੱਖਰ ਜੋ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ, ਫਿਰ ਸ (s) ਅਤੇ ਹ (h)। | पंक्ति 1: तीन स्वर अक्षर जो आप जानते हैं, फिर ਸ (s) और ਹ (h)। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Row 2: sounds made at the back of the mouth, like k and g. | ਕਤਾਰ 2: ਮੂੰਹ ਦੇ ਪਿਛਲੇ ਹਿੱਸੇ ਤੋਂ ਬੋਲੀਆਂ ਧੁਨੀਆਂ, ਜਿਵੇਂ k ਅਤੇ g। | पंक्ति 2: मुँह के पिछले हिस्से से बोली ध्वनियाँ, जैसे k और g। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Row 3: sounds made with the middle of the tongue, like ch and j. | ਕਤਾਰ 3: ਜੀਭ ਦੇ ਵਿਚਕਾਰਲੇ ਹਿੱਸੇ ਨਾਲ ਬੋਲੀਆਂ ਧੁਨੀਆਂ, ਜਿਵੇਂ ch ਅਤੇ j। | पंक्ति 3: जीभ के बीच के हिस्से से बोली ध्वनियाँ, जैसे ch और j। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Row 4: sounds made with the tongue curled back to touch the roof of the mouth. | ਕਤਾਰ 4: ਜੀਭ ਪਿੱਛੇ ਮੋੜ ਕੇ ਤਾਲੂ ਨਾਲ ਲਾ ਕੇ ਬੋਲੀਆਂ ਧੁਨੀਆਂ। | पंक्ति 4: जीभ पीछे मोड़कर तालू से लगाकर बोली ध्वनियाँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Row 5: sounds made with the tongue against the top teeth. | ਕਤਾਰ 5: ਜੀਭ ਉੱਪਰਲੇ ਦੰਦਾਂ ਨਾਲ ਲਾ ਕੇ ਬੋਲੀਆਂ ਧੁਨੀਆਂ। | पंक्ति 5: जीभ ऊपर के दाँतों से लगाकर बोली ध्वनियाँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Row 6: sounds made with the lips, like p, b and m. | ਕਤਾਰ 6: ਬੁੱਲ੍ਹਾਂ ਨਾਲ ਬੋਲੀਆਂ ਧੁਨੀਆਂ, ਜਿਵੇਂ p, b ਅਤੇ m। | पंक्ति 6: होंठों से बोली ध्वनियाँ, जैसे p, b और m। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Row 7: the last five letters. After this you know all 35. | ਕਤਾਰ 7: ਆਖ਼ਰੀ ਪੰਜ ਅੱਖਰ। ਇਸ ਤੋਂ ਬਾਅਦ ਤੁਸੀਂ ਸਾਰੇ 35 ਜਾਣਦੇ ਹੋ। | पंक्ति 7: आख़िरी पाँच अक्षर। इसके बाद आप सारे 35 जानते हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | No sign (mukta) | ਕੋਈ ਲਗ ਨਹੀਂ (ਮੁਕਤਾ) | कोई मात्रा नहीं (मुक्ता) |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Every letter has a short "a" of its own. | ਹਰ ਅੱਖਰ ਵਿੱਚ ਆਪਣਾ ਛੋਟਾ "a" ਹੁੰਦਾ ਹੈ। | हर अक्षर में अपना छोटा "a" होता है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Kanna ਾ | ਕੰਨਾ ਾ | कन्ना ਾ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A standing line after the letter: aa. | ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਖੜ੍ਹੀ ਲਕੀਰ: aa। | अक्षर के बाद खड़ी रेखा: aa। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Sihari ਿ | ਸਿਹਾਰੀ ਿ | सिहारी ਿ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Written before the letter, said after it: i. | ਅੱਖਰ ਤੋਂ ਪਹਿਲਾਂ ਲਿਖੀ, ਬਾਅਦ ਵਿੱਚ ਬੋਲੀ ਜਾਂਦੀ ਹੈ: i। | अक्षर से पहले लिखी, बाद में बोली जाती है: i। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Bihari ੀ | ਬਿਹਾਰੀ ੀ | बिहारी ੀ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A hooked line after the letter: ee. | ਅੱਖਰ ਤੋਂ ਬਾਅਦ ਮੁੜੀ ਹੋਈ ਲਕੀਰ: ee। | अक्षर के बाद मुड़ी हुई रेखा: ee। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Aunkar ੁ | ਔਂਕੜ ੁ | औंकड़ ੁ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | One small hook under the letter: u. | ਅੱਖਰ ਹੇਠਾਂ ਇੱਕ ਛੋਟੀ ਕੁੰਡੀ: u। | अक्षर के नीचे एक छोटी कुंडी: u। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Dulainkar ੂ | ਦੁਲੈਂਕੜ ੂ | दुलैंकड़ ੂ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Two small hooks under the letter: oo. | ਅੱਖਰ ਹੇਠਾਂ ਦੋ ਛੋਟੀਆਂ ਕੁੰਡੀਆਂ: oo। | अक्षर के नीचे दो छोटी कुंडियाँ: oo। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Lavan ੇ | ਲਾਂਵ ੇ | लांव ੇ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | One stroke on top: e. | ਉੱਪਰ ਇੱਕ ਲਕੀਰ: e। | ऊपर एक रेखा: e। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Dulavan ੈ | ਦੁਲਾਂਵ ੈ | दुलांव ੈ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Two strokes on top: ai. | ਉੱਪਰ ਦੋ ਲਕੀਰਾਂ: ai। | ऊपर दो रेखाएँ: ai। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Hora ੋ | ਹੋੜਾ ੋ | होड़ा ੋ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A curl on top: o. | ਉੱਪਰ ਇੱਕ ਘੁੰਡੀ: o। | ऊपर एक घुंडी: o। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Kanaura ੌ | ਕਨੌੜਾ ੌ | कनौड़ा ੌ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A double curl on top: au. | ਉੱਪਰ ਦੂਹਰੀ ਘੁੰਡੀ: au। | ऊपर दोहरी घुंडी: au। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Bindi ਂ | ਬਿੰਦੀ ਂ | बिंदी ਂ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A dot on top: the sound goes through the nose. | ਉੱਪਰ ਇੱਕ ਬਿੰਦੀ: ਆਵਾਜ਼ ਨੱਕ ਰਾਹੀਂ ਨਿਕਲਦੀ ਹੈ। | ऊपर एक बिंदी: आवाज़ नाक से निकलती है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Tippi ੰ | ਟਿੱਪੀ ੰ | टिप्पी ੰ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A small curve on top: adds n or m. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਘੇਰਾ: n ਜਾਂ m ਜੋੜਦਾ ਹੈ। | ऊपर एक छोटा घेरा: n या m जोड़ता है। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Addak ੱ | ਅੱਧਕ ੱ | अद्धक ੱ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A small mark on top: say the next letter twice. | ਉੱਪਰ ਇੱਕ ਛੋਟਾ ਨਿਸ਼ਾਨ: ਅਗਲਾ ਅੱਖਰ ਦੂਹਰਾ ਬੋਲੋ। | ऊपर एक छोटा निशान: अगला अक्षर दोहरा बोलें। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Pairin letters | ਪੈਰੀਂ ਅੱਖਰ | पैरीं अक्षर |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Small letters joined at the foot. | ਪੈਰ ਵਿੱਚ ਜੁੜੇ ਛੋਟੇ ਅੱਖਰ। | पैर में जुड़े छोटे अक्षर। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Joining letters into words | ਅੱਖਰ ਜੋੜ ਕੇ ਸ਼ਬਦ ਬਣਾਉਣਾ | अक्षर जोड़कर शब्द बनाना |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Read a word one letter-and-sign at a time. | ਸ਼ਬਦ ਨੂੰ ਇੱਕ-ਇੱਕ ਅੱਖਰ ਅਤੇ ਲਗ ਕਰਕੇ ਪੜ੍ਹੋ। | शब्द को एक-एक अक्षर और मात्रा करके पढ़ें। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Short everyday words | ਛੋਟੇ ਆਮ ਸ਼ਬਦ | छोटे आम शब्द |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Read common words and say what they mean. | ਆਮ ਸ਼ਬਦ ਪੜ੍ਹੋ ਅਤੇ ਉਨ੍ਹਾਂ ਦਾ ਅਰਥ ਦੱਸੋ। | आम शब्द पढ़ें और उनका अर्थ बताएँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Gurbani words | ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦ | गुरबाणी के शब्द |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Waheguru and other words from Gurbani. | ਵਾਹਿਗੁਰੂ ਅਤੇ ਗੁਰਬਾਣੀ ਦੇ ਹੋਰ ਸ਼ਬਦ। | वाहेगुरु और गुरबाणी के और शब्द। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Mool Mantar, word by word | ਮੂਲ ਮੰਤਰ, ਸ਼ਬਦ-ਦਰ-ਸ਼ਬਦ | मूल मंत्र, शब्द-दर-शब्द |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | The first lines of the Guru Granth Sahib. | ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਦੀਆਂ ਪਹਿਲੀਆਂ ਪੰਕਤੀਆਂ। | गुरु ग्रंथ साहिब की पहली पंक्तियाँ। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Which way is Gurmukhi read? | ਗੁਰਮੁਖੀ ਕਿਸ ਪਾਸੇ ਤੋਂ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ? | गुरमुखी किस ओर से पढ़ी जाती है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Left to right | ਖੱਬੇ ਤੋਂ ਸੱਜੇ | बाएँ से दाएँ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Right to left | ਸੱਜੇ ਤੋਂ ਖੱਬੇ | दाएँ से बाएँ |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Top to bottom | ਉੱਪਰ ਤੋਂ ਹੇਠਾਂ | ऊपर से नीचे |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Gurmukhi is read from left to right, like English. | ਗੁਰਮੁਖੀ ਖੱਬੇ ਤੋਂ ਸੱਜੇ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ, ਜਿਵੇਂ ਅੰਗਰੇਜ਼ੀ। | गुरमुखी बाएँ से दाएँ पढ़ी जाती है, जैसे अंग्रेज़ी। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | How many main letters are there? | ਮੁੱਖ ਅੱਖਰ ਕਿੰਨੇ ਹਨ? | मुख्य अक्षर कितने हैं? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | There are 35 main letters. | 35 ਮੁੱਖ ਅੱਖਰ ਹਨ। | 35 मुख्य अक्षर हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | What joins the letters of a word? | ਸ਼ਬਦ ਦੇ ਅੱਖਰਾਂ ਨੂੰ ਕੀ ਜੋੜਦਾ ਹੈ? | शब्द के अक्षरों को क्या जोड़ता है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | The line along the top | ਉੱਪਰਲੀ ਲਕੀਰ | ऊपर की रेखा |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A dot between them | ਵਿਚਕਾਰ ਇੱਕ ਬਿੰਦੀ | बीच में एक बिंदी |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Nothing at all | ਕੁਝ ਵੀ ਨਹੀਂ | कुछ भी नहीं |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | The top lines of the letters join into one line. | ਅੱਖਰਾਂ ਦੀਆਂ ਉੱਪਰਲੀਆਂ ਲਕੀਰਾਂ ਮਿਲ ਕੇ ਇੱਕ ਲਕੀਰ ਬਣ ਜਾਂਦੀਆਂ ਹਨ। | अक्षरों की ऊपर की रेखाएँ मिलकर एक रेखा बन जाती हैं। |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | What does a vowel sign do? | ਲਗ ਕੀ ਕਰਦੀ ਹੈ? | मात्रा क्या करती है? |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Changes the vowel sound | ਸਵਰ ਦੀ ਧੁਨੀ ਬਦਲਦੀ ਹੈ | स्वर की ध्वनि बदलती है |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Makes a capital letter | ਵੱਡਾ ਅੱਖਰ ਬਣਾਉਂਦੀ ਹੈ | बड़ा अक्षर बनाती है |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | Ends a sentence | ਵਾਕ ਖ਼ਤਮ ਕਰਦੀ ਹੈ | वाक्य ख़त्म करती है |
| src/data/course.ts (the names of the steps and their one-line summaries; the lesson pages inside stay English) (NEW DRAFT) | A vowel sign changes the sound, like ਕ "ka" to ਕਾ "kaa". | ਲਗ ਧੁਨੀ ਬਦਲ ਦਿੰਦੀ ਹੈ, ਜਿਵੇਂ ਕ "ka" ਤੋਂ ਕਾ "kaa"। | मात्रा ध्वनि बदल देती है, जैसे ਕ "ka" से ਕਾ "kaa"। |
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
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Alerts | ਸੂਚਨਾਵਾਂ | सूचनाएँ |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Important alerts | ਜ਼ਰੂਰੀ ਸੂਚਨਾਵਾਂ | ज़रूरी सूचनाएँ |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Rare: official announcements, Gurpurab or Sangrand date changes and emergencies, at most {n} a day, never at night. | ਕਦੇ-ਕਦੇ: ਅਧਿਕਾਰਤ ਐਲਾਨ, ਗੁਰਪੁਰਬ ਜਾਂ ਸੰਗਰਾਂਦ ਦੀ ਤਾਰੀਖ਼ ਬਦਲਣ ਅਤੇ ਸੰਕਟ ਵੇਲੇ, ਦਿਨ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n}, ਰਾਤ ਨੂੰ ਕਦੇ ਨਹੀਂ। | कभी-कभी: आधिकारिक घोषणाएँ, गुरपुरब या संगरांद की तारीख़ बदलने और संकट के समय, दिन में अधिकतम {n}, रात को कभी नहीं। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Each is the paper’s own headline. | ਹਰ ਇੱਕ ਅਖ਼ਬਾਰ ਦੀ ਆਪਣੀ ਸੁਰਖ਼ੀ ਹੁੰਦੀ ਹੈ। | हर एक अख़बार की अपनी सुर्खी होती है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Your choices stay on this phone. With alerts on, only an anonymous push token is sent to the server; turning alerts off deletes it. | ਤੁਹਾਡੀਆਂ ਚੋਣਾਂ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦੀਆਂ ਹਨ। ਸੂਚਨਾਵਾਂ ਚਾਲੂ ਹੋਣ ਤੇ ਸਰਵਰ ਨੂੰ ਸਿਰਫ਼ ਇੱਕ ਗੁਮਨਾਮ ਨਿਸ਼ਾਨ ਭੇਜਿਆ ਜਾਂਦਾ ਹੈ; ਸੂਚਨਾਵਾਂ ਬੰਦ ਕਰਨ ਨਾਲ ਉਹ ਮਿਟ ਜਾਂਦਾ ਹੈ। | आपके चुनाव इसी फ़ोन में रहते हैं। सूचनाएँ चालू होने पर सर्वर को केवल एक गुमनाम निशान भेजा जाता है; सूचनाएँ बंद करने पर वह मिट जाता है। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Alerts are not available just now. | ਇਸ ਵੇਲੇ ਸੂਚਨਾਵਾਂ ਉਪਲਬਧ ਨਹੀਂ ਹਨ। | अभी सूचनाएँ उपलब्ध नहीं हैं। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Notifications are off for Sangat Saathi. Turn them on in the phone’s settings to get alerts. | Sangat Saathi ਲਈ ਸੂਚਨਾਵਾਂ ਬੰਦ ਹਨ। ਇਨ੍ਹਾਂ ਨੂੰ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਚਾਲੂ ਕਰੋ। | Sangat Saathi के लिए सूचनाएँ बंद हैं। इन्हें फ़ोन की सेटिंग में चालू करें। |
| app/news.tsx, app/news-item.tsx, app/news-gallery.tsx, src/links (News and the page viewer; headlines and papers' names stay as they are) (NEW DRAFT) | Alerts could not be changed just now. Please try again. | ਇਸ ਵੇਲੇ ਸੂਚਨਾਵਾਂ ਬਦਲੀਆਂ ਨਹੀਂ ਜਾ ਸਕੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | अभी सूचनाएँ बदली नहीं जा सकीं। कृपया फिर कोशिश करें। |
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
| src/harmonium/tutor.tsx (Learn Harmonium, Start here: the drawn harmonium, the bellows pad and the taal pad) (NEW DRAFT) | All the words, in plain English | ਸਾਰੇ ਸ਼ਬਦ, ਸੌਖੀ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ | सभी शब्द, सरल अंग्रेज़ी में |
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

## Drafts for the daily screens (0): written 24 Dec 2026, NOT read by a native speaker

Home, Hukamnama, Sangrand, Calendar and reminders, Gurdwaras, Simran. They are in the table of src/chrome/strings.ts (shown when `feat_chrome_i18n` is on and the app language is Punjabi or Hindi) and (below) for the reader to correct; a CSV copy, docs/NATIVE-CHECK-DAILY.csv, is only on the machine that made it, because *.csv is git-ignored; the Hukamnama button labels are in `TEXT` of src/dailyhukamnama/logic.ts. Event titles, Gurdwara names, people's names and all Gurbani stay as they are. The Latin names Guru Arjan Dev Ji and Barah Maha Majh are kept on purpose.

| Screen | English | Punjabi draft | Hindi draft |
|---|---|---|---|

## A. Tables with a Punjabi or Hindi line missing or still English (34)

Each row is one `{ en, pa, hi }` entry. "Missing" means the app falls back to another language for it.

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
| src/voice/scripts.ts:482 | Punjabi missing | Take your time. If something goes wrong, the coach will help. | (none) | आराम से खेलिए। कुछ छूट जाए तो कोच मदद करेगा। |
| src/voice/scripts.ts:503 | Punjabi missing | This phone has no Hindi voice yet. Add one in the phone's settings, then open the app again. | (none) | इस फ़ोन में हिंदी आवाज़ नहीं मिली। फ़ोन की सेटिंग में हिंदी आवाज़ डाउनलोड कीजिए, फिर ऐप दोबारा खोलिए। |
| src/voice/scripts.ts:511 | Punjabi missing | Hello! I am your Voice Tutor. I will read each step to you, slowly. | (none) | नमस्ते! यह आपका वॉइस ट्यूटर है। हर स्टेप आपको धीरे-धीरे पढ़कर सुनाया जाएगा। |

## B. English written straight into a screen, with no Punjabi or Hindi (158)

Each needs a Punjabi and a Hindi line, then the screen must read it through a table (for the main screens, `ct()` and src/chrome/strings.ts). `${...}` is a value filled in at run time. Kind is where it shows: `text` on screen, `title`/`label`/`body` a button or heading, `accessibilityLabel` read aloud by a screen reader, `alert` a pop-up.

### Family tree (4)

| Where | Kind | English |
|---|---|---|
| app/familytree/person.tsx:107 | accessibilityLabel | ${S.unlink} ${nameOf(x)} |
| app/familytree/person.tsx:186 | accessibilityLabel | ${S.deleteNote}: ${n.text} |
| app/familytree/tree.tsx:98 | text | Promise |
| src/familytree/SavedCopies.tsx:26 | text | Promise |

### Gurbani reading (27)

| Where | Kind | English |
|---|---|---|
| app/bani/[id].tsx:26 | text | Promise |
| app/granths/banis.tsx:64 | detail | ${f.banis.length}${(DEBUG && !hideDev) && f.needsReview ? |
| app/hukamnama.tsx:26 | title | Hukamnama |
| app/pothi/gutka.tsx:47 | label | ${S.moveUp}: ${l.name} |
| app/pothi/gutka.tsx:48 | label | ${S.moveDown}: ${l.name} |
| app/pothi/index.tsx:79 | detail | ${PA.myGutka} · ${S.myGutkaDetail} |
| app/pothi/index.tsx:85 | label | ${S.inRaag(chosenRaag.english)} × |
| app/pothi/index.tsx:85 | accessibilityLabel | ${S.inRaag(chosenRaag.english)}. Tap to search all raags. |
| app/pothi/index.tsx:184 | label | All raags |
| app/pothi/index.tsx:193 | title | ${S.byAng} ${chosenRaag.from} |
| app/pothi/index.tsx:235 | label | ${S.allSources} (${state.list.shabads.length}) |
| app/pothi/index.tsx:240 | label | ${S.allSources} (${state.list.shabads.length}) |
| app/pothi/shabad.tsx:227 | label | Speed: ${SPEED_NAMES[p.speed]} |
| app/sggs.tsx:44 | title | Guru Granth Sahib |
| src/pothi/components.tsx:38 | accessibilityLabel | ${line \|\| r.first \|\| plainRoman(r.roman)}. ${where} |
| src/pothi/PlayAlong.tsx:96 | label | Recording |
| src/pothi/PlayAlong.tsx:98 | label | ${artistName(x.artist)} · ${x.title}${x.attached ? '' : |
| src/pothi/PlayAlong.tsx:109 | label | ${artistName(x.artist)} · ${x.title} |
| src/Reader.tsx:93 | text | Promise |
| src/Reader.tsx:662 | label | ${along.paceLabel}: ${along.paceName(p)} |
| src/reader/PolishSectionsPane.tsx:51 | accessibilityLabel | ${k + 1}. ${s.label}${here ? ', ' + reading : ''} |
| src/reader/SectionsPane.tsx:82 | accessibilityLabel | ${nameOf(si)}. ${lineIn(verses[item], script)} |
| src/sggs/ShabadSearch.tsx:76 | accessibilityLabel | ${tr(S.modeLabel, lang)}: ${tr(S[m], lang)} |
| src/sources/components.tsx:75 | text | Promise |
| src/sources/components.tsx:204 | accessibilityLabel | Clear |
| src/vyakhya/Panel.tsx:162 | accessibilityLabel | ${ct(now && listen.phase === 'playing' ? 'Pause {title}' : 'Play {title}', { title: it.title })}, ${creditLine(it)}${left ? |
| src/vyakhya/Panel.tsx:212 | label | ${ct(TEXT.readWritten)} · ${creditLine(it)} |

### Learn Gurmukhi / Punjabi (2)

| Where | Kind | English |
|---|---|---|
| src/learn/pages/progress.tsx:113 | accessibilityLabel | ${ct(played ? 'Play' : 'Start')}: ${title} |
| src/learn/pages/record.tsx:130 | accessibilityLabel | ${i.name \|\| i.text}. ${say(statusLabel(i))} |

### Learn Harmonium (another worker's part: listed only) (10)

| Where | Kind | English |
|---|---|---|
| src/harmonium/pages/play.tsx:171 | label | Listen |
| src/harmonium/pages/play.tsx:171 | label | Waiting |
| src/harmonium/pages/play.tsx:171 | label | Slow |
| src/harmonium/pages/practice.tsx:16 | title | Tunes |
| src/harmonium/pages/practice.tsx:17 | title | Alankars |
| src/harmonium/pages/practice.tsx:18 | title | Fingers and scales |
| src/harmonium/pages/practice.tsx:19 | title | Reading and rhythm |
| src/harmonium/pages/practice.tsx:20 | title | Komal and tivra |
| src/harmonium/pages/practice.tsx:21 | title | Singing and chords |
| src/harmonium/pages/practice.tsx:37 | title | Practice melodies |

### Listen, Library and Sing (28)

| Where | Kind | English |
|---|---|---|
| app/(tabs)/listen.tsx:38 | label | Radio |
| app/(tabs)/listen.tsx:39 | label | Kirtan |
| app/(tabs)/listen.tsx:44 | title | Listen |
| app/(tabs)/listen.tsx:132 | accessibilityLabel | ${label}: ${v === ALL ? ct(ALL) : v} |
| app/library/artist.tsx:48 | accessibilityLabel | ${albumName(a.name)}, ${trCount(ct, a.count, 'track')} |
| app/my-library.tsx:113 | accessibilityLabel | ${playing ? 'Pause' : TEXT.play}: ${it.title} |
| app/paath/bani.tsx:50 | title | ${r.name} · ${versionsText(r.versions.length, lang)} |
| app/sikhnet-play.tsx:70 | accessibilityLabel | ${readableTitle(r[0])}. ${detail}. ${here ? here.words : L.open} |
| app/sikhnet-play.tsx:121 | detail | ${L.tracks}: ${n.toLocaleString()} |
| app/sing/[id].tsx:60 | label | Soft |
| app/sing/[id].tsx:60 | label | Middle |
| app/sing/[id].tsx:60 | label | Full |
| src/kirtanlibrary/KirtanLibraryView.tsx:149 | label | ${L.karaokeOnly} (${page.karaoke.toLocaleString()}) |
| src/kirtanlibrary/KirtanLibraryView.tsx:150 | accessibilityLabel | ${L.karaokeOnly}. ${L.karaokeNote} |
| src/kirtanlibrary/KirtanLibraryView.tsx:164 | accessibilityLabel | ${title}. ${detail}. ${recordingCount(count, lang)} |
| src/kirtanlibrary/KirtanLibraryView.tsx:237 | title | ${L.allRecordings} (${page.total.toLocaleString()}) |
| src/kirtanlibrary/KirtanLibraryView.tsx:250 | detail | ${g.detail ? g.detail + ' · ' : ''}${g.count.toLocaleString()} |
| src/kirtanlibrary/KirtanLibraryView.tsx:290 | accessibilityLabel | ${L.order}: ${orderLabel(o, lang)} |
| src/library/components.tsx:109 | accessibilityLabel | ${ct(active ? 'Pause {title}' : 'Play {title}', { title: shownTitle })}${spoken ? |
| src/library/ReaderAudio.tsx:221 | label | ${artistName(x.artist)} · ${x.title} |
| src/listen/MiniPlayer.tsx:85 | accessibilityLabel | ${ct(PLAY_TEXT.openOnSite)}: ${item.title} |
| src/listen/NowPlaying.tsx:116 | accessibilityLabel | ${ct(phase === 'error' ? 'Retry' : on ? 'Pause' : 'Play')}: ${shown} |
| src/listen/NowPlaying.tsx:256 | accessibilityLabel | ${ct(PLAY_TEXT.openOnSite)}: ${shown} |
| src/listen/NowPlaying.tsx:313 | accessibilityLabel | ${ct(cur ? 'Playing now: {name}' : 'Play {name}', { name: q.title })}${q.artist ? |
| src/listen/VolumeControl.tsx:27 | label | ${ct(VOLUME_TEXT.button)}, ${shown}. ${ct(open ? 'Hide volume controls' : 'Show volume controls')} |
| src/listen/VolumeControl.tsx:128 | accessibilityLabel | ${ct(VOLUME_TEXT.evenOn)}. ${ct(VOLUME_TEXT.evenNote)} |
| src/listen/VolumeControl.tsx:141 | accessibilityLabel | ${ct(VOLUME_TEXT.boostName)}. ${ct(VOLUME_TEXT.boostNote)} |
| src/paath/components.tsx:48 | accessibilityLabel | ${has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}: ${item.title}, ${creditLine(item)} |

### Other screens (84)

| Where | Kind | English |
|---|---|---|
| app/(tabs)/nitnem.tsx:32 | title | Nitnem |
| app/(tabs)/nitnem.tsx:97 | accessibilityLabel | ${name}, ${ct(when)}${status ? ', ' + status : ''} |
| app/(tabs)/simran.tsx:24 | title | Simran |
| app/account.tsx:105 | accessibilityLabel | ${S.codeTitle}: ${code.split('').join(' ')} |
| app/account.tsx:134 | text | Promise |
| app/affirmations/index.tsx:71 | accessibilityLabel | ${on('affirm_edit') ? S.openEdit : S.open}: ${THEME_TEXT[th].label} |
| app/affirmations/list.tsx:217 | label | ${L(EDIT.lineOn)}: ${l.text} |
| app/affirmations/list.tsx:219 | label | ${L(EDIT.restoreLine)}: ${l.text} |
| app/affirmations/list.tsx:220 | label | ${S.moveUp}: ${l.text} |
| app/affirmations/list.tsx:221 | label | ${S.moveDown}: ${l.text} |
| app/affirmations/lists.tsx:56 | label | ${S.moveUp}: ${l.name} |
| app/affirmations/lists.tsx:57 | label | ${S.moveDown}: ${l.name} |
| app/affirmations/play.tsx:143 | accessibilityLabel | ${S.textSize} ${size} |
| app/affirmations/play.tsx:231 | label | ${VOICE_TEXT[voiceIn(mode, prefs.voice)].label} · ${percent(p.volumes.voice)} |
| app/affirmations/settings.tsx:147 | accessibilityLabel | ${S.reminderTime} ${formatTime(prefs.reminder.hour, prefs.reminder.minute)} |
| app/amritvela.tsx:91 | accessibilityLabel | ${TEXT.watch}. ${TEXT.watchHint} |
| app/amritvela.tsx:120 | accessibilityLabel | ${SOUND_TEXT.listen}. ${SOUND_TEXT.listenHint} |
| app/ask.tsx:118 | accessibilityLabel | [${s.n}] ${s.label}. ${s.title \|\| s.gurmukhi \|\| ''}. ${s.ref}. ${target ? A.opens : A.notLinked} |
| app/calendar.tsx:92 | title | Calendar |
| app/favorites.tsx:45 | label | Nitnem |
| app/favorites.tsx:46 | label | Hukamnama |
| app/favorites.tsx:47 | label | Guru Granth Sahib |
| app/favorites.tsx:48 | label | Shabads |
| app/favorites.tsx:49 | label | Stories |
| app/favorites.tsx:50 | label | Baby names |
| app/favorites.tsx:51 | label | Granths and Banis |
| app/favorites.tsx:52 | label | Radio stations |
| app/favorites.tsx:53 | label | Other |
| app/gurdwaras.tsx:24 | title | Gurdwaras |
| app/gurdwaras.tsx:101 | label | your location |
| app/guru/[id].tsx:72 | title | The Gurus |
| app/guru/[id].tsx:167 | label | ${s.title}, ${readingTime(s.body, ct)} |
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
| app/sakhi/[id].tsx:61 | title | Sakhi |
| app/sakhis.tsx:28 | title | Sakhis |
| app/sakhis.tsx:92 | label | ${x.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(x.body, ct)} |
| app/search.tsx:139 | accessibilityLabel | ${tr(S.language, l)}: ${LANG_NAME[l]} |
| app/search.tsx:186 | accessibilityLabel | ${tr(S.continue, lang)}: ${openedTitle(cont, lang)} |
| app/search.tsx:240 | title | ${tr(GROUP[g.kind], lang)} (${g.hits.length > MAX_SHOWN ? MAX_SHOWN + '+' : g.hits.length}) |
| app/search.tsx:262 | accessibilityLabel | ${tr(S.removeFrom, lang)} ${label} |
| app/settings.tsx:330 | text | Promise |
| app/seva/board.tsx:73 | label | ${e.rank}. ${e.nickname}${e.nickname === mine ? |
| app/terms.tsx:35 | label | ${x.term}: ${termMeaning(x, lang)} |
| src/accounts/SocialButtons.tsx:11 | text | Promise |
| src/affirmations/components.tsx:92 | accessibilityLabel | ${label} ${percent(value)}${disabled && reason ? |
| src/affirmations/components.tsx:93 | label | ${S.volumeDown}: ${label} |
| src/affirmations/components.tsx:95 | label | ${S.volumeUp}: ${label} |
| src/art/Symbols.tsx:19 | label | Khanda |
| src/art/Symbols.tsx:35 | accessibilityLabel | Ik Onkar |
| src/calendar/RemindersPanel.tsx:50 | accessibilityLabel | ${w.edit}: ${r.title}. ${rule}. ${nextText} |
| src/content.tsx:169 | text | Promise |
| src/dailyquote/MeaningSettings.tsx:40 | accessibilityLabel | ${w('quote')}: ${m === 'same' ? w('same') : LANG_NAMES[m]} |
| src/dropdown/Dropdown.tsx:37 | text | Choice |
| src/favourites/FavFolders.tsx:97 | accessibilityLabel | ${i.title}${i.note ? ', ' + i.note : ''} |
| src/favourites/FavFolders.tsx:153 | accessibilityLabel | ${S.sortBy}: ${S.sorts[s]} |
| src/favourites/NitnemFolder.tsx:73 | accessibilityLabel | ${N.playAll}. ${N.resumeAt} |
| src/gurdwaras/PlaceCard.tsx:177 | text | OpenStreetMap contributors |
| src/inapp/ExternalPlayer.tsx:58 | label | SoundCloud: ${shown} |
| src/kirat/Picker.tsx:55 | accessibilityLabel | ${label}: ${value \|\| empty} |
| src/kirat/Picker.tsx:109 | accessibilityLabel | ${TEXT.otherLabel}. ${other.title} |
| src/links/Viewer.web.tsx:85 | title | ${LINK_TEXT.searchApp[lang as 'en' \| 'pa' \| 'hi'] \|\| LINK_TEXT.searchApp.en} “${q}” |
| src/names/NameRow.tsx:38 | accessibilityLabel | ${n.name}, ${gender}${n.meaning ? ', ' + n.meaning : ''} |
| src/nitnem/PolishRows.tsx:32 | accessibilityLabel | ${title ?? gurmukhi}${when ? ', ' + when : ''}${status ? ', ' + status : ''} |
| src/officiallinks/KathaFound.tsx:49 | accessibilityLabel | ${ct(playing ? 'Pause {title}' : 'Play {title}', { title: it.title })}, ${creditLine(it)} |
| src/offline/SaveNitnem.tsx:33 | text | Promise |
| src/onboarding/store.tsx:26 | text | Promise |
| src/page/LazyPage.tsx:15 | text | Promise |
| src/pageaudio/Recordings.tsx:95 | title | ${words('playAll', lang)} (${items.length}) |
| src/pageaudio/Recordings.tsx:102 | title | ${words('recordings', lang)} · ${audio.length} |
| src/pageaudio/Recordings.tsx:127 | title | ${words('videos', lang)} · ${videos.length} |
| src/pageaudio/Recordings.tsx:159 | title | ${words('more', lang)} · ${a.folders.length} |
| src/pageaudio/Recordings.tsx:163 | accessibilityLabel | ${f.title}. ${words('opens', lang)} |
| src/search/SectionResults.tsx:74 | text | Promise |
| src/store.tsx:33 | text | Partial |
| src/ui.tsx:197 | accessibilityLabel | Loading |

### Voice Tutor (3)

| Where | Kind | English |
|---|---|---|
| app/affirmations/voice.tsx:45 | label | ${minusLabel}: ${label} |
| app/affirmations/voice.tsx:47 | label | ${plusLabel}: ${label} |
| app/affirmations/voice.tsx:206 | accessibilityLabel | ${L(V.preview)}: ${L(V.sampleLine)} |

