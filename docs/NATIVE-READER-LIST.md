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
| app/harmonium/glossary.tsx (Words) (NEW DRAFT) | Words in plain English | ਸੌਖੀ ਬੋਲੀ ਵਿੱਚ ਸ਼ਬਦ-ਅਰਥ | सरल भाषा में शब्द-अर्थ |
| app/harmonium/glossary.tsx (Words) (NEW DRAFT) | Every music word used in Start here, in the order you meet it. | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਵਿੱਚ ਵਰਤਿਆ ਹਰ ਸੰਗੀਤ ਦਾ ਸ਼ਬਦ, ਉਸੇ ਤਰਤੀਬ ਵਿੱਚ ਜਿਸ ਵਿੱਚ ਤੁਸੀਂ ਉਸ ਨੂੰ ਮਿਲਦੇ ਹੋ। | यहाँ से शुरू करें में आया हर संगीत का शब्द, उसी क्रम में जिसमें आप उससे मिलते हैं। |
| app/harmonium/glossary.tsx (Words) (NEW DRAFT) | The seven notes | ਸੱਤ ਸੁਰ | सात सुर |
| app/harmonium/key.tsx (Notation key) (NEW DRAFT) | Notation key | ਸੁਰਲਿਪੀ ਦੀ ਕੁੰਜੀ | स्वरलिपि की कुंजी |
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
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Records the keys you press and their timing, not the microphone. Recordings stay on this phone and are never uploaded. Delete them any time. | ਇਹ ਤੁਹਾਡੀਆਂ ਦਬਾਈਆਂ ਕੁੰਜੀਆਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦਾ ਸਮਾਂ ਰਿਕਾਰਡ ਕਰਦਾ ਹੈ, ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਨਹੀਂ। ਰਿਕਾਰਡਿੰਗਾਂ ਇਸੇ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੀਆਂ ਹਨ ਅਤੇ ਕਦੇ ਅੱਪਲੋਡ ਨਹੀਂ ਹੁੰਦੀਆਂ। ਇਨ੍ਹਾਂ ਨੂੰ ਕਦੇ ਵੀ ਮਿਟਾ ਸਕਦੇ ਹੋ। | यह आपकी दबाई कुंजियाँ और उनका समय रिकॉर्ड करता है, माइक्रोफ़ोन नहीं। रिकॉर्डिंग इसी फ़ोन में रहती हैं और कभी अपलोड नहीं होतीं। इन्हें कभी भी मिटा सकते हैं। |
| app/harmonium/instrument.tsx (Play freely and record) (NEW DRAFT) | Recording {time} (up to {n} minutes) | ਰਿਕਾਰਡਿੰਗ {time} ({n} ਮਿੰਟ ਤੱਕ) | रिकॉर्डिंग {time} ({n} मिनट तक) |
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
| app/harmonium/missed.tsx (Practice what I missed) (NEW DRAFT) | Notes that needed a hint in Start here are saved here, on this phone only. Play each one right and it comes off the list. | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ ਵਿੱਚ ਜਿਨ੍ਹਾਂ ਸੁਰਾਂ ਨੂੰ ਸੰਕੇਤ ਦੀ ਲੋੜ ਪਈ, ਉਹ ਇੱਥੇ ਸਾਂਭੇ ਜਾਂਦੇ ਹਨ, ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ। ਹਰ ਇੱਕ ਨੂੰ ਸਹੀ ਵਜਾਓ ਤਾਂ ਉਹ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟ ਜਾਂਦਾ ਹੈ। | यहाँ से शुरू करें में जिन सुरों को संकेत की ज़रूरत पड़ी, वे यहाँ सहेजे जाते हैं, केवल इसी फ़ोन में। हर एक को सही बजाएँ तो वह सूची से हट जाता है। |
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
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Kirat | ਕਿਰਤ | किरत |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Jobs | ਨੌਕਰੀਆਂ | नौकरियाँ |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Businesses and Services | ਕਾਰੋਬਾਰ ਅਤੇ ਸਰਵਿਸਾਂ | कारोबार और सर्विस |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Requests | ਬੇਨਤੀਆਂ | अनुरोध |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Seva | ਸੇਵਾ | सेवा |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Satsang | ਸਤਿਸੰਗ | सत्संग |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Ardas | ਅਰਦਾਸ | अरदास |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Hiring | ਕਾਮੇ ਦੀ ਲੋੜ | कामगार की ज़रूरत |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Looking for work | ਕੰਮ ਦੀ ਭਾਲ | काम की तलाश |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Business | ਕਾਰੋਬਾਰ | कारोबार |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Service | ਸਰਵਿਸ | सर्विस |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Request | ਬੇਨਤੀ | अनुरोध |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Seva offered | ਸੇਵਾ ਹਾਜ਼ਰ | सेवा हाज़िर |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Seva needed | ਸੇਵਾ ਦੀ ਲੋੜ | सेवा की ज़रूरत |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Ardas request | ਅਰਦਾਸ ਦੀ ਬੇਨਤੀ | अरदास का अनुरोध |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Food and catering | ਖਾਣਾ ਅਤੇ ਕੇਟਰਿੰਗ | खाना और केटरिंग |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Shops and retail | ਦੁਕਾਨਾਂ ਅਤੇ ਪਰਚੂਨ | दुकानें और खुदरा |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Driving and transport | ਡਰਾਈਵਿੰਗ ਅਤੇ ਆਵਾਜਾਈ | ड्राइविंग और परिवहन |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Construction and trades | ਉਸਾਰੀ ਅਤੇ ਕਾਰੀਗਰੀ | निर्माण और कारीगरी |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Home and repairs | ਘਰ ਅਤੇ ਮੁਰੰਮਤ | घर और मरम्मत |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Farming | ਖੇਤੀਬਾੜੀ | खेती-बाड़ी |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Office and finance | ਦਫ਼ਤਰ ਅਤੇ ਹਿਸਾਬ-ਕਿਤਾਬ | दफ़्तर और हिसाब-किताब |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Health and care | ਸਿਹਤ ਅਤੇ ਦੇਖਭਾਲ | सेहत और देखभाल |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Teaching and tutoring | ਪੜ੍ਹਾਈ ਅਤੇ ਟਿਊਸ਼ਨ | पढ़ाई और ट्यूशन |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Technology | ਤਕਨਾਲੋਜੀ | तकनीक |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Beauty and tailoring | ਸੁੰਦਰਤਾ ਅਤੇ ਸਿਲਾਈ | सौंदर्य और सिलाई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Events and printing | ਸਮਾਗਮ ਅਤੇ ਛਪਾਈ | आयोजन और छपाई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Other | ਹੋਰ | अन्य |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Langar and kitchen | ਲੰਗਰ ਅਤੇ ਰਸੋਈ | लंगर और रसोई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Cleaning and upkeep | ਸਫ਼ਾਈ ਅਤੇ ਸਾਂਭ-ਸੰਭਾਲ | सफ़ाई और रख-रखाव |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Driving and lifts | ਡਰਾਈਵਿੰਗ ਅਤੇ ਲੈ ਜਾਣਾ | ड्राइविंग और ले जाना |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Visiting and company | ਮਿਲਣ ਜਾਣਾ ਅਤੇ ਸਾਥ ਦੇਣਾ | मिलने जाना और साथ देना |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Shopping and errands | ਸੌਦਾ ਅਤੇ ਛੋਟੇ ਕੰਮ | ख़रीदारी और छोटे काम |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Teaching and reading | ਪੜ੍ਹਾਉਣਾ ਅਤੇ ਪੜ੍ਹ ਕੇ ਸੁਣਾਉਣਾ | पढ़ाना और पढ़कर सुनाना |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Repairs and building | ਮੁਰੰਮਤ ਅਤੇ ਉਸਾਰੀ | मरम्मत और निर्माण |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Care and health support | ਦੇਖਭਾਲ ਅਤੇ ਸਿਹਤ ਵਿੱਚ ਮਦਦ | देखभाल और सेहत में मदद |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Find work, hire, list a business or a service, or ask for one. Offer or ask for seva, announce a satsang, or ask the sangat to join in an ardas. Every post is read before it is shown. There is no money in Kirat: no donations, payments or bookings. | ਕੰਮ ਲੱਭੋ, ਕਾਮਾ ਰੱਖੋ, ਆਪਣਾ ਕਾਰੋਬਾਰ ਜਾਂ ਸਰਵਿਸ ਦੱਸੋ, ਜਾਂ ਕੋਈ ਸਰਵਿਸ ਮੰਗੋ। ਸੇਵਾ ਹਾਜ਼ਰ ਕਰੋ ਜਾਂ ਮੰਗੋ, ਸਤਿਸੰਗ ਦੀ ਸੂਚਨਾ ਦਿਓ, ਜਾਂ ਸੰਗਤ ਨੂੰ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਣ ਲਈ ਕਹੋ। ਹਰ ਪੋਸਟ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। ਕਿਰਤ ਵਿੱਚ ਪੈਸੇ ਦਾ ਕੋਈ ਲੈਣ-ਦੇਣ ਨਹੀਂ: ਨਾ ਦਾਨ, ਨਾ ਭੁਗਤਾਨ, ਨਾ ਬੁਕਿੰਗ। | काम ढूँढें, कामगार रखें, अपना कारोबार या सर्विस बताएँ, या कोई सर्विस माँगें। सेवा हाज़िर करें या माँगें, सत्संग की सूचना दें, या संगत से अरदास में शामिल होने को कहें। हर पोस्ट दिखाने से पहले पढ़ी जाती है। किरत में पैसों का कोई लेन-देन नहीं: न दान, न भुगतान, न बुकिंग। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Kirat is not available yet. | ਕਿਰਤ ਹਾਲੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ। | किरत अभी उपलब्ध नहीं है। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Kirat needs the app to be connected to its server, which this build is not. | ਕਿਰਤ ਲਈ ਐਪ ਦਾ ਆਪਣੇ ਸਰਵਰ ਨਾਲ ਜੁੜਿਆ ਹੋਣਾ ਜ਼ਰੂਰੀ ਹੈ, ਪਰ ਇਹ ਐਪ ਜੁੜੀ ਨਹੀਂ ਹੈ। | किरत के लिए ऐप का अपने सर्वर से जुड़ा होना ज़रूरी है, पर यह ऐप जुड़ी नहीं है। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Search posts | ਪੋਸਟਾਂ ਖੋਜੋ | पोस्ट खोजें |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | All cities | ਸਾਰੇ ਸ਼ਹਿਰ | सभी शहर |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | All categories | ਸਾਰੀਆਂ ਸ਼੍ਰੇਣੀਆਂ | सभी श्रेणियाँ |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | City | ਸ਼ਹਿਰ | शहर |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Category | ਸ਼੍ਰੇਣੀ | श्रेणी |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Post to Kirat | ਕਿਰਤ ਵਿੱਚ ਪੋਸਟ ਪਾਓ | किरत में पोस्ट डालें |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Loading posts… | ਪੋਸਟਾਂ ਖੁੱਲ੍ਹ ਰਹੀਆਂ ਹਨ… | पोस्ट खुल रही हैं… |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | The posts could not be loaded. Please check your connection and try again. | ਪੋਸਟਾਂ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पोस्ट नहीं खुल सकीं। कृपया अपना कनेक्शन देखें और फिर से कोशिश करें। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Show more | ਹੋਰ ਦਿਖਾਓ | और दिखाएँ |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Nothing here yet | ਇੱਥੇ ਹਾਲੇ ਕੁਝ ਨਹੀਂ | यहाँ अभी कुछ नहीं |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | No jobs are listed yet. Be the first to post one: you can say you are hiring, or that you are looking for work. | ਹਾਲੇ ਕੋਈ ਨੌਕਰੀ ਨਹੀਂ ਪਾਈ ਗਈ। ਪਹਿਲੀ ਪੋਸਟ ਤੁਸੀਂ ਪਾਓ: ਦੱਸੋ ਕਿ ਤੁਹਾਨੂੰ ਕਾਮਾ ਚਾਹੀਦਾ ਹੈ, ਜਾਂ ਤੁਹਾਨੂੰ ਕੰਮ ਦੀ ਭਾਲ ਹੈ। | अभी कोई नौकरी नहीं डाली गई। पहली पोस्ट आप डालें: बताएँ कि आपको कामगार चाहिए, या आपको काम की तलाश है। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | No businesses or services are listed yet. Be the first to list yours. | ਹਾਲੇ ਕੋਈ ਕਾਰੋਬਾਰ ਜਾਂ ਸਰਵਿਸ ਨਹੀਂ ਪਾਈ ਗਈ। ਸਭ ਤੋਂ ਪਹਿਲਾਂ ਆਪਣਾ ਪਾਓ। | अभी कोई कारोबार या सर्विस नहीं डाली गई। सबसे पहले अपना डालें। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | No seva is listed yet. You can offer your time, or ask for a helping hand. Seva here is always free. | ਹਾਲੇ ਕੋਈ ਸੇਵਾ ਨਹੀਂ ਪਾਈ ਗਈ। ਤੁਸੀਂ ਆਪਣਾ ਸਮਾਂ ਹਾਜ਼ਰ ਕਰ ਸਕਦੇ ਹੋ, ਜਾਂ ਮਦਦ ਮੰਗ ਸਕਦੇ ਹੋ। ਇੱਥੇ ਸੇਵਾ ਹਮੇਸ਼ਾ ਮੁਫ਼ਤ ਹੈ। | अभी कोई सेवा नहीं डाली गई। आप अपना समय हाज़िर कर सकते हैं, या मदद माँग सकते हैं। यहाँ सेवा हमेशा मुफ़्त है। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | No satsang is announced yet. If your sangat is gathering, tell people the day, the time and the place. | ਹਾਲੇ ਕਿਸੇ ਸਤਿਸੰਗ ਦੀ ਸੂਚਨਾ ਨਹੀਂ। ਜੇ ਤੁਹਾਡੀ ਸੰਗਤ ਜੁੜ ਰਹੀ ਹੈ, ਤਾਂ ਲੋਕਾਂ ਨੂੰ ਦਿਨ, ਸਮਾਂ ਅਤੇ ਥਾਂ ਦੱਸੋ। | अभी किसी सत्संग की सूचना नहीं। अगर आपकी संगत जुड़ रही है, तो लोगों को दिन, समय और जगह बताएँ। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | No ardas requests yet. If you would like the sangat to join in an ardas for you or your family, you can ask here. | ਹਾਲੇ ਅਰਦਾਸ ਦੀ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ। ਜੇ ਤੁਸੀਂ ਚਾਹੁੰਦੇ ਹੋ ਕਿ ਸੰਗਤ ਤੁਹਾਡੇ ਜਾਂ ਤੁਹਾਡੇ ਪਰਿਵਾਰ ਲਈ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਵੇ, ਤਾਂ ਇੱਥੇ ਬੇਨਤੀ ਕਰ ਸਕਦੇ ਹੋ। | अभी अरदास का कोई अनुरोध नहीं। अगर आप चाहते हैं कि संगत आपके या आपके परिवार के लिए अरदास में शामिल हो, तो यहाँ अनुरोध कर सकते हैं। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | No requests yet. If you need a service, ask for it here. | ਹਾਲੇ ਕੋਈ ਬੇਨਤੀ ਨਹੀਂ। ਜੇ ਤੁਹਾਨੂੰ ਕੋਈ ਸਰਵਿਸ ਚਾਹੀਦੀ ਹੈ, ਤਾਂ ਇੱਥੇ ਮੰਗੋ। | अभी कोई अनुरोध नहीं। अगर आपको कोई सर्विस चाहिए, तो यहाँ माँगें। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Seva is given freely. Kirat is not a place to ask for or send money. | ਸੇਵਾ ਮੁਫ਼ਤ ਕੀਤੀ ਜਾਂਦੀ ਹੈ। ਕਿਰਤ ਪੈਸੇ ਮੰਗਣ ਜਾਂ ਭੇਜਣ ਦੀ ਥਾਂ ਨਹੀਂ ਹੈ। | सेवा मुफ़्त की जाती है। किरत पैसे माँगने या भेजने की जगह नहीं है। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Sangat Saathi does not book places or take payments. Contact the host to ask about the gathering. | ਸੰਗਤ ਸਾਥੀ ਥਾਂ ਬੁੱਕ ਨਹੀਂ ਕਰਦਾ ਅਤੇ ਨਾ ਹੀ ਭੁਗਤਾਨ ਲੈਂਦਾ ਹੈ। ਸਮਾਗਮ ਬਾਰੇ ਪੁੱਛਣ ਲਈ ਪ੍ਰਬੰਧਕ ਨਾਲ ਸੰਪਰਕ ਕਰੋ। | संगत साथी जगह बुक नहीं करता और न ही भुगतान लेता है। आयोजन के बारे में पूछने के लिए आयोजक से संपर्क करें। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Only a first name, or no name at all, is shown. Do not put phone numbers or email addresses in your request. | ਸਿਰਫ਼ ਪਹਿਲਾ ਨਾਂ ਦਿਖਾਇਆ ਜਾਂਦਾ ਹੈ, ਜਾਂ ਕੋਈ ਨਾਂ ਨਹੀਂ। ਆਪਣੀ ਬੇਨਤੀ ਵਿੱਚ ਫ਼ੋਨ ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਪਤਾ ਨਾ ਪਾਓ। | सिर्फ़ पहला नाम दिखाया जाता है, या कोई नाम नहीं। अपने अनुरोध में फ़ोन नंबर या ईमेल पता न डालें। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Asked by | ਬੇਨਤੀ ਕਰਨ ਵਾਲੇ | अनुरोध करने वाले |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Anonymous | ਬਿਨਾਂ ਨਾਂ | बिना नाम |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | More posts could not be loaded. Please check your connection and try again. | ਹੋਰ ਪੋਸਟਾਂ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | और पोस्ट नहीं खुल सकीं। कृपया अपना कनेक्शन देखें और फिर से कोशिश करें। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | No post matches. Try other words, or clear the city and category. | ਕੋਈ ਪੋਸਟ ਨਹੀਂ ਮਿਲੀ। ਹੋਰ ਸ਼ਬਦ ਵਰਤੋ, ਜਾਂ ਸ਼ਹਿਰ ਅਤੇ ਸ਼੍ਰੇਣੀ ਹਟਾਓ। | कोई पोस्ट नहीं मिली। दूसरे शब्द आज़माएँ, या शहर और श्रेणी हटाएँ। |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Clear filters | ਛਾਂਟੀ ਹਟਾਓ | छँटाई हटाएँ |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | 1 post | 1 ਪੋਸਟ | 1 पोस्ट |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | {n} posts | {n} ਪੋਸਟਾਂ | {n} पोस्ट |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Showing {shown} of {n} posts | {n} ਵਿੱਚੋਂ {shown} ਪੋਸਟਾਂ ਦਿਖ ਰਹੀਆਂ ਹਨ | {n} में से {shown} पोस्ट दिख रही हैं |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Posted today | ਅੱਜ ਪਾਈ ਗਈ | आज डाली गई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Posted yesterday | ਕੱਲ੍ਹ ਪਾਈ ਗਈ | कल डाली गई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Posted {n} days ago | {n} ਦਿਨ ਪਹਿਲਾਂ ਪਾਈ ਗਈ | {n} दिन पहले डाली गई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Ends today | ਅੱਜ ਖ਼ਤਮ | आज ख़त्म |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Ends tomorrow | ਭਲਕੇ ਖ਼ਤਮ | कल ख़त्म |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | Ends in {n} days | {n} ਦਿਨਾਂ ਵਿੱਚ ਖ਼ਤਮ | {n} दिनों में ख़त्म |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | January | ਜਨਵਰੀ | जनवरी |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | February | ਫ਼ਰਵਰੀ | फ़रवरी |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | March | ਮਾਰਚ | मार्च |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | April | ਅਪ੍ਰੈਲ | अप्रैल |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | May | ਮਈ | मई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | June | ਜੂਨ | जून |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | July | ਜੁਲਾਈ | जुलाई |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | August | ਅਗਸਤ | अगस्त |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | September | ਸਤੰਬਰ | सितंबर |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | October | ਅਕਤੂਬਰ | अक्टूबर |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | November | ਨਵੰਬਰ | नवंबर |
| app/kirat/index.tsx (Kirat: the list of posts; names, tabs and kinds from src/kirat/logic.ts) (NEW DRAFT) | December | ਦਸੰਬਰ | दिसंबर |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Back to Kirat | ਕਿਰਤ ਤੇ ਵਾਪਸ | किरत पर वापस |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | You have opened a lot of posts in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਸਾਰੀਆਂ ਪੋਸਟਾਂ ਖੋਲ੍ਹੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में बहुत सारी पोस्ट खोली हैं। कृपया थोड़ी देर बाद फिर से कोशिश करें। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | This post is not there any more. It may have ended or been taken down. | ਇਹ ਪੋਸਟ ਹੁਣ ਇੱਥੇ ਨਹੀਂ ਹੈ। ਸ਼ਾਇਦ ਇਹ ਖ਼ਤਮ ਹੋ ਗਈ ਹੈ ਜਾਂ ਹਟਾ ਦਿੱਤੀ ਗਈ ਹੈ। | यह पोस्ट अब यहाँ नहीं है। शायद यह ख़त्म हो गई है या हटा दी गई है। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Email | ਈਮੇਲ | ईमेल |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | WhatsApp | ਵਟਸਐਪ | व्हाट्सऐप |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Copy number to call | ਕਾਲ ਕਰਨ ਲਈ ਨੰਬਰ ਕਾਪੀ ਕਰੋ | कॉल करने के लिए नंबर कॉपी करें |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | The phone number is copied. Paste it in your phone app to call. | ਫ਼ੋਨ ਨੰਬਰ ਕਾਪੀ ਹੋ ਗਿਆ। ਕਾਲ ਕਰਨ ਲਈ ਇਸ ਨੂੰ ਆਪਣੀ ਫ਼ੋਨ ਐਪ ਵਿੱਚ ਪੇਸਟ ਕਰੋ। | फ़ोन नंबर कॉपी हो गया। कॉल करने के लिए इसे अपने फ़ोन ऐप में पेस्ट करें। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Copy WhatsApp number | ਵਟਸਐਪ ਨੰਬਰ ਕਾਪੀ ਕਰੋ | व्हाट्सऐप नंबर कॉपी करें |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | The WhatsApp number is copied. Paste it in WhatsApp to message. | ਵਟਸਐਪ ਨੰਬਰ ਕਾਪੀ ਹੋ ਗਿਆ। ਸੁਨੇਹਾ ਭੇਜਣ ਲਈ ਇਸ ਨੂੰ ਵਟਸਐਪ ਵਿੱਚ ਪੇਸਟ ਕਰੋ। | व्हाट्सऐप नंबर कॉपी हो गया। संदेश भेजने के लिए इसे व्हाट्सऐप में पेस्ट करें। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Copy email address | ਈਮੇਲ ਪਤਾ ਕਾਪੀ ਕਰੋ | ईमेल पता कॉपी करें |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | The email address is copied. Paste it in your email app. | ਈਮੇਲ ਪਤਾ ਕਾਪੀ ਹੋ ਗਿਆ। ਇਸ ਨੂੰ ਆਪਣੀ ਈਮੇਲ ਐਪ ਵਿੱਚ ਪੇਸਟ ਕਰੋ। | ईमेल पता कॉपी हो गया। इसे अपने ईमेल ऐप में पेस्ट करें। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | It could not be copied. You can select the text above and copy it yourself. | ਇਹ ਕਾਪੀ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਤੁਸੀਂ ਉੱਪਰ ਵਾਲੀ ਲਿਖਤ ਚੁਣ ਕੇ ਆਪ ਕਾਪੀ ਕਰ ਸਕਦੇ ਹੋ। | यह कॉपी नहीं हो सका। आप ऊपर का लिखा चुनकर खुद कॉपी कर सकते हैं। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Sangat Saathi does not open your phone, WhatsApp or email app. Copy the detail and use it there. | ਸੰਗਤ ਸਾਥੀ ਤੁਹਾਡੀ ਫ਼ੋਨ, ਵਟਸਐਪ ਜਾਂ ਈਮੇਲ ਐਪ ਨਹੀਂ ਖੋਲ੍ਹਦਾ। ਜਾਣਕਾਰੀ ਕਾਪੀ ਕਰੋ ਅਤੇ ਉੱਥੇ ਵਰਤੋ। | संगत साथी आपका फ़ोन, व्हाट्सऐप या ईमेल ऐप नहीं खोलता। जानकारी कॉपी करें और वहाँ इस्तेमाल करें। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Shared from Kirat in Sangat Saathi | ਸੰਗਤ ਸਾਥੀ ਦੀ ਕਿਰਤ ਤੋਂ ਸਾਂਝਾ ਕੀਤਾ | संगत साथी के किरत से साझा किया |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Report this post | ਇਸ ਪੋਸਟ ਦੀ ਸ਼ਿਕਾਇਤ ਕਰੋ | इस पोस्ट की शिकायत करें |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Why are you reporting this post? | ਤੁਸੀਂ ਇਸ ਪੋਸਟ ਦੀ ਸ਼ਿਕਾਇਤ ਕਿਉਂ ਕਰ ਰਹੇ ਹੋ? | आप इस पोस्ट की शिकायत क्यों कर रहे हैं? |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Spam or a scam | ਫ਼ਾਲਤੂ ਜਾਂ ਧੋਖਾ | फ़ालतू या धोखा |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Wrong or out of date | ਗ਼ਲਤ ਜਾਂ ਪੁਰਾਣੀ | ग़लत या पुरानी |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Offensive or unsafe | ਭੱਦੀ ਜਾਂ ਖ਼ਤਰਨਾਕ | आपत्तिजनक या असुरक्षित |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Something else | ਕੁਝ ਹੋਰ | कुछ और |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Add a note (optional) | ਨੋਟ ਲਿਖੋ (ਜੇ ਚਾਹੋ) | नोट लिखें (चाहें तो) |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Send report | ਸ਼ਿਕਾਇਤ ਭੇਜੋ | शिकायत भेजें |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Thank you. Your report has been sent and will be looked at. | ਧੰਨਵਾਦ। ਤੁਹਾਡੀ ਸ਼ਿਕਾਇਤ ਭੇਜੀ ਗਈ ਹੈ ਅਤੇ ਇਸ ਨੂੰ ਦੇਖਿਆ ਜਾਵੇਗਾ। | धन्यवाद। आपकी शिकायत भेज दी गई है और इसे देखा जाएगा। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | The report could not be sent. Please check your connection and try again. | ਸ਼ਿਕਾਇਤ ਨਹੀਂ ਭੇਜੀ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | शिकायत नहीं भेजी जा सकी। कृपया अपना कनेक्शन देखें और फिर से कोशिश करें। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Choose why you are reporting this post. | ਚੁਣੋ ਕਿ ਤੁਸੀਂ ਇਸ ਪੋਸਟ ਦੀ ਸ਼ਿਕਾਇਤ ਕਿਉਂ ਕਰ ਰਹੇ ਹੋ। | चुनें कि आप इस पोस्ट की शिकायत क्यों कर रहे हैं। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | You have sent a lot of reports in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਸਾਰੀਆਂ ਸ਼ਿਕਾਇਤਾਂ ਭੇਜੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में बहुत सारी शिकायतें भेजी हैं। कृपया थोड़ी देर बाद फिर से कोशिश करें। |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Sending… | ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ… | भेजा जा रहा है… |
| app/kirat/[id].tsx (one Kirat post: contact, share and report) (NEW DRAFT) | Sangat Saathi does not check the people or businesses here. Meet in a public place, and never send money before you are sure. | ਸੰਗਤ ਸਾਥੀ ਇੱਥੇ ਦਿੱਤੇ ਲੋਕਾਂ ਜਾਂ ਕਾਰੋਬਾਰਾਂ ਦੀ ਜਾਂਚ ਨਹੀਂ ਕਰਦਾ। ਕਿਸੇ ਜਨਤਕ ਥਾਂ ਤੇ ਮਿਲੋ, ਅਤੇ ਪੱਕਾ ਹੋਣ ਤੋਂ ਪਹਿਲਾਂ ਕਦੇ ਪੈਸੇ ਨਾ ਭੇਜੋ। | संगत साथी यहाँ दिए लोगों या कारोबारों की जाँच नहीं करता। किसी सार्वजनिक जगह पर मिलें, और पक्का होने से पहले कभी पैसे न भेजें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your post is read by a person before it is shown, usually within a few days. Do not send money to anyone you do not know. | ਤੁਹਾਡੀ ਪੋਸਟ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਕੋਈ ਵਿਅਕਤੀ ਪੜ੍ਹਦਾ ਹੈ, ਆਮ ਤੌਰ ਤੇ ਕੁਝ ਦਿਨਾਂ ਵਿੱਚ। ਕਿਸੇ ਅਣਜਾਣ ਨੂੰ ਪੈਸੇ ਨਾ ਭੇਜੋ। | आपकी पोस्ट दिखाने से पहले कोई व्यक्ति पढ़ता है, आम तौर पर कुछ दिनों में। किसी अनजान को पैसे न भेजें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | What do you want to post? | ਤੁਸੀਂ ਕੀ ਪੋਸਟ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ? | आप क्या पोस्ट करना चाहते हैं? |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I am hiring | ਮੈਨੂੰ ਕਾਮਾ ਚਾਹੀਦਾ ਹੈ | मुझे कामगार चाहिए |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I am looking for work | ਮੈਨੂੰ ਕੰਮ ਚਾਹੀਦਾ ਹੈ | मुझे काम चाहिए |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I run a business | ਮੇਰਾ ਆਪਣਾ ਕਾਰੋਬਾਰ ਹੈ | मेरा अपना कारोबार है |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I offer a service | ਮੇਰੇ ਕੋਲ ਦੇਣ ਲਈ ਇੱਕ ਸਰਵਿਸ ਹੈ | मेरे पास देने के लिए एक सर्विस है |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I am asking for a service | ਮੈਨੂੰ ਕੋਈ ਸਰਵਿਸ ਚਾਹੀਦੀ ਹੈ | मुझे कोई सर्विस चाहिए |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I can offer seva | ਮੇਰੇ ਵੱਲੋਂ ਸੇਵਾ ਹਾਜ਼ਰ ਹੈ | मेरी ओर से सेवा हाज़िर है |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I need help with seva | ਮੈਨੂੰ ਸੇਵਾ ਵਿੱਚ ਮਦਦ ਚਾਹੀਦੀ ਹੈ | मुझे सेवा में मदद चाहिए |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I am announcing a satsang | ਸਤਿਸੰਗ ਦੀ ਸੂਚਨਾ ਦੇਣੀ ਹੈ | सत्संग की सूचना देनी है |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I would like an ardas said | ਮੈਨੂੰ ਅਰਦਾਸ ਕਰਵਾਉਣੀ ਹੈ | मुझे अरदास करवानी है |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Title | ਸਿਰਲੇਖ | शीर्षक |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Description | ਵੇਰਵਾ | विवरण |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | For example: Cook needed, Truck driver looking for work, Tailoring and alterations. | ਜਿਵੇਂ: ਰਸੋਈਏ ਦੀ ਲੋੜ, ਟਰੱਕ ਡਰਾਈਵਰ ਨੂੰ ਕੰਮ ਦੀ ਭਾਲ, ਸਿਲਾਈ ਅਤੇ ਕੱਪੜਿਆਂ ਦੀ ਮੁਰੰਮਤ। | जैसे: रसोइए की ज़रूरत, ट्रक ड्राइवर को काम की तलाश, सिलाई और कपड़ों की मरम्मत। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | For example: Lifts to the gurdwara on Sundays, Help needed with langar. | ਜਿਵੇਂ: ਐਤਵਾਰ ਨੂੰ ਗੁਰਦੁਆਰੇ ਲੈ ਜਾਣਾ, ਲੰਗਰ ਵਿੱਚ ਮਦਦ ਦੀ ਲੋੜ। | जैसे: रविवार को गुरुद्वारे ले जाना, लंगर में मदद की ज़रूरत। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | For example: Weekly satsang, Akhand path, Kirtan darbar. | ਜਿਵੇਂ: ਹਫ਼ਤਾਵਾਰੀ ਸਤਿਸੰਗ, ਅਖੰਡ ਪਾਠ, ਕੀਰਤਨ ਦਰਬਾਰ। | जैसे: साप्ताहिक सत्संग, अखंड पाठ, कीर्तन दरबार। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | For example: Ardas for my mother’s health. | ਜਿਵੇਂ: ਮੇਰੀ ਮਾਂ ਦੀ ਸਿਹਤ ਲਈ ਅਰਦਾਸ। | जैसे: मेरी माँ की सेहत के लिए अरदास। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | What the work or service is, hours, pay if you like, and anything people should know. | ਕੰਮ ਜਾਂ ਸਰਵਿਸ ਕੀ ਹੈ, ਸਮਾਂ, ਜੇ ਚਾਹੋ ਤਾਂ ਤਨਖ਼ਾਹ, ਅਤੇ ਹੋਰ ਜੋ ਲੋਕਾਂ ਨੂੰ ਪਤਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। | काम या सर्विस क्या है, समय, चाहें तो वेतन, और बाक़ी जो लोगों को पता होना चाहिए। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | What help is offered or needed, when, and where. Seva is free: no payment. | ਕਿਹੜੀ ਮਦਦ ਹਾਜ਼ਰ ਹੈ ਜਾਂ ਚਾਹੀਦੀ ਹੈ, ਕਦੋਂ ਅਤੇ ਕਿੱਥੇ। ਸੇਵਾ ਮੁਫ਼ਤ ਹੈ: ਕੋਈ ਭੁਗਤਾਨ ਨਹੀਂ। | कौन सी मदद हाज़िर है या चाहिए, कब और कहाँ। सेवा मुफ़्त है: कोई भुगतान नहीं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | What is happening, who is welcome, and anything people should know. | ਕੀ ਹੋ ਰਿਹਾ ਹੈ, ਕੌਣ ਆ ਸਕਦਾ ਹੈ, ਅਤੇ ਹੋਰ ਜੋ ਲੋਕਾਂ ਨੂੰ ਪਤਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। | क्या हो रहा है, कौन आ सकता है, और बाक़ी जो लोगों को पता होना चाहिए। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | What you would like the sangat to join in an ardas for. Keep it short and kind. | ਤੁਸੀਂ ਕਿਸ ਲਈ ਚਾਹੁੰਦੇ ਹੋ ਕਿ ਸੰਗਤ ਅਰਦਾਸ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋਵੇ। ਛੋਟਾ ਅਤੇ ਨਿਮਰ ਲਿਖੋ। | आप किसके लिए चाहते हैं कि संगत अरदास में शामिल हो। छोटा और विनम्र लिखें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your first name | ਤੁਹਾਡਾ ਪਹਿਲਾ ਨਾਂ | आपका पहला नाम |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | First name only, no surname. | ਸਿਰਫ਼ ਪਹਿਲਾ ਨਾਂ, ਗੋਤ ਨਹੀਂ। | सिर्फ़ पहला नाम, उपनाम नहीं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Post without my name (anonymous) | ਮੇਰੇ ਨਾਂ ਤੋਂ ਬਿਨਾਂ ਪੋਸਟ ਕਰੋ (ਗੁਮਨਾਮ) | मेरे नाम के बिना पोस्ट करें (गुमनाम) |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I agree that this request, and my first name if I gave it, can be seen by anyone using Kirat. | ਮੈਂ ਸਹਿਮਤ ਹਾਂ ਕਿ ਇਹ ਬੇਨਤੀ, ਅਤੇ ਜੇ ਦਿੱਤਾ ਹੈ ਤਾਂ ਮੇਰਾ ਪਹਿਲਾ ਨਾਂ, ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਕੋਈ ਵੀ ਦੇਖ ਸਕਦਾ ਹੈ। | मैं सहमत हूँ कि यह अनुरोध, और अगर दिया है तो मेरा पहला नाम, किरत इस्तेमाल करने वाला कोई भी देख सकता है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Venue | ਥਾਂ | स्थान |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The gurdwara, hall or address where the satsang is held. | ਉਹ ਗੁਰਦੁਆਰਾ, ਹਾਲ ਜਾਂ ਪਤਾ ਜਿੱਥੇ ਸਤਿਸੰਗ ਹੁੰਦਾ ਹੈ। | वह गुरुद्वारा, हॉल या पता जहाँ सत्संग होता है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Date | ਤਾਰੀਖ਼ | तारीख़ |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Year-month-day, for example 2027-01-15. | ਸਾਲ-ਮਹੀਨਾ-ਦਿਨ, ਜਿਵੇਂ 2027-01-15। | साल-महीना-दिन, जैसे 2027-01-15। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Time (optional) | ਸਮਾਂ (ਜੇ ਚਾਹੋ) | समय (चाहें तो) |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | On a 24-hour clock, for example 18:30. | 24 ਘੰਟਿਆਂ ਵਾਲੀ ਘੜੀ ਨਾਲ, ਜਿਵੇਂ 18:30। | 24 घंटे वाली घड़ी से, जैसे 18:30। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | This post is shown until the day of the satsang has passed. | ਇਹ ਪੋਸਟ ਸਤਿਸੰਗ ਦਾ ਦਿਨ ਲੰਘਣ ਤੱਕ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ। | यह पोस्ट सत्संग का दिन बीतने तक दिखाई जाती है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | This post is shown for 45 days from its approval. | ਇਹ ਪੋਸਟ ਮਨਜ਼ੂਰੀ ਤੋਂ 45 ਦਿਨਾਂ ਤੱਕ ਦਿਖਾਈ ਜਾਂਦੀ ਹੈ। | यह पोस्ट मंज़ूरी से 45 दिनों तक दिखाई जाती है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | This post stays until you delete it in My posts, or until it is taken down. | ਇਹ ਪੋਸਟ ਤਦ ਤੱਕ ਰਹਿੰਦੀ ਹੈ ਜਦ ਤੱਕ ਤੁਸੀਂ ਇਸ ਨੂੰ ਮੇਰੀਆਂ ਪੋਸਟਾਂ ਵਿੱਚ ਮਿਟਾ ਨਾ ਦਿਓ, ਜਾਂ ਇਹ ਹਟਾ ਨਾ ਦਿੱਤੀ ਜਾਵੇ। | यह पोस्ट तब तक रहती है जब तक आप इसे मेरी पोस्ट में मिटा न दें, या यह हटा न दी जाए। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Country | ਦੇਸ਼ | देश |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | How can people reach you? | ਲੋਕ ਤੁਹਾਡੇ ਨਾਲ ਕਿਵੇਂ ਸੰਪਰਕ ਕਰਨ? | लोग आपसे कैसे संपर्क करें? |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Give at least one. Anyone who opens your post can see these details. | ਘੱਟੋ-ਘੱਟ ਇੱਕ ਦਿਓ। ਜੋ ਵੀ ਤੁਹਾਡੀ ਪੋਸਟ ਖੋਲ੍ਹੇਗਾ ਉਹ ਇਹ ਜਾਣਕਾਰੀ ਦੇਖ ਸਕਦਾ ਹੈ। | कम से कम एक दें। जो भी आपकी पोस्ट खोलेगा वह यह जानकारी देख सकता है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your name (optional) | ਤੁਹਾਡਾ ਨਾਂ (ਜੇ ਚਾਹੋ) | आपका नाम (चाहें तो) |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Phone number | ਫ਼ੋਨ ਨੰਬਰ | फ़ोन नंबर |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | WhatsApp number | ਵਟਸਐਪ ਨੰਬਰ | व्हाट्सऐप नंबर |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Email address | ਈਮੇਲ ਪਤਾ | ईमेल पता |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | I agree that anyone using Kirat can see the contact details above. | ਮੈਂ ਸਹਿਮਤ ਹਾਂ ਕਿ ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਕੋਈ ਵੀ ਉੱਪਰ ਦਿੱਤੀ ਸੰਪਰਕ ਜਾਣਕਾਰੀ ਦੇਖ ਸਕਦਾ ਹੈ। | मैं सहमत हूँ कि किरत इस्तेमाल करने वाला कोई भी ऊपर दी गई संपर्क जानकारी देख सकता है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Send for approval | ਮਨਜ਼ੂਰੀ ਲਈ ਭੇਜੋ | मंज़ूरी के लिए भेजें |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Thank you | ਧੰਨਵਾਦ | धन्यवाद |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your post has been received. It will show in Kirat once it has been read and approved. | ਤੁਹਾਡੀ ਪੋਸਟ ਮਿਲ ਗਈ ਹੈ। ਪੜ੍ਹਨ ਅਤੇ ਮਨਜ਼ੂਰ ਹੋਣ ਤੋਂ ਬਾਅਦ ਇਹ ਕਿਰਤ ਵਿੱਚ ਦਿਖੇਗੀ। | आपकी पोस्ट मिल गई है। पढ़ने और मंज़ूर होने के बाद यह किरत में दिखेगी। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Post another | ਇੱਕ ਹੋਰ ਪੋਸਟ ਪਾਓ | एक और पोस्ट डालें |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Done | ਹੋ ਗਿਆ | हो गया |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The post could not be sent. Please check your connection and try again. | ਪੋਸਟ ਨਹੀਂ ਭੇਜੀ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पोस्ट नहीं भेजी जा सकी। कृपया अपना कनेक्शन देखें और फिर से कोशिश करें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | You have sent a lot of posts in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਬਹੁਤ ਸਾਰੀਆਂ ਪੋਸਟਾਂ ਭੇਜੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में बहुत सारी पोस्ट भेजी हैं। कृपया थोड़ी देर बाद फिर से कोशिश करें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Kirat is very busy just now. Please try again in a day or two. | ਕਿਰਤ ਇਸ ਵੇਲੇ ਬਹੁਤ ਰੁੱਝੀ ਹੋਈ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਇੱਕ-ਦੋ ਦਿਨਾਂ ਵਿੱਚ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | किरत इस समय बहुत व्यस्त है। कृपया एक-दो दिन में फिर से कोशिश करें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Change your post | ਆਪਣੀ ਪੋਸਟ ਬਦਲੋ | अपनी पोस्ट बदलें |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your changes are read by a person before the post is shown again. Until then it is hidden. | ਪੋਸਟ ਦੁਬਾਰਾ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਕੋਈ ਵਿਅਕਤੀ ਤੁਹਾਡੇ ਬਦਲਾਅ ਪੜ੍ਹਦਾ ਹੈ। ਤਦ ਤੱਕ ਇਹ ਲੁਕੀ ਰਹਿੰਦੀ ਹੈ। | पोस्ट दोबारा दिखाने से पहले कोई व्यक्ति आपके बदलाव पढ़ता है। तब तक यह छिपी रहती है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Loading your post… | ਤੁਹਾਡੀ ਪੋਸਟ ਖੁੱਲ੍ਹ ਰਹੀ ਹੈ… | आपकी पोस्ट खुल रही है… |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your post could not be loaded. Please check your connection and try again. | ਤੁਹਾਡੀ ਪੋਸਟ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपकी पोस्ट नहीं खुल सकी। कृपया अपना कनेक्शन देखें और फिर से कोशिश करें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | This post is not there any more, so it cannot be changed. | ਇਹ ਪੋਸਟ ਹੁਣ ਇੱਥੇ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਇਸ ਨੂੰ ਬਦਲਿਆ ਨਹੀਂ ਜਾ ਸਕਦਾ। | यह पोस्ट अब यहाँ नहीं है, इसलिए इसे बदला नहीं जा सकता। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Send changes for approval | ਬਦਲਾਅ ਮਨਜ਼ੂਰੀ ਲਈ ਭੇਜੋ | बदलाव मंज़ूरी के लिए भेजें |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Changes sent | ਬਦਲਾਅ ਭੇਜੇ ਗਏ | बदलाव भेजे गए |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your changes have been received. The post is hidden until it has been read and approved again. | ਤੁਹਾਡੇ ਬਦਲਾਅ ਮਿਲ ਗਏ ਹਨ। ਪੋਸਟ ਤਦ ਤੱਕ ਲੁਕੀ ਰਹੇਗੀ ਜਦ ਤੱਕ ਇਸ ਨੂੰ ਦੁਬਾਰਾ ਪੜ੍ਹ ਕੇ ਮਨਜ਼ੂਰ ਨਹੀਂ ਕੀਤਾ ਜਾਂਦਾ। | आपके बदलाव मिल गए हैं। पोस्ट तब तक छिपी रहेगी जब तक इसे दोबारा पढ़कर मंज़ूर नहीं किया जाता। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Choose what you want to post. | ਚੁਣੋ ਕਿ ਤੁਸੀਂ ਕੀ ਪੋਸਟ ਕਰਨਾ ਚਾਹੁੰਦੇ ਹੋ। | चुनें कि आप क्या पोस्ट करना चाहते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The title needs at least {n} characters. | ਸਿਰਲੇਖ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ {n} ਅੱਖਰ ਚਾਹੀਦੇ ਹਨ। | शीर्षक में कम से कम {n} अक्षर चाहिए। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write a title. | ਸਿਰਲੇਖ ਲਿਖੋ। | शीर्षक लिखें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The title can be at most {n} characters. | ਸਿਰਲੇਖ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | शीर्षक में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Say a little more: at least {n} characters. | ਥੋੜ੍ਹਾ ਹੋਰ ਲਿਖੋ: ਘੱਟੋ-ਘੱਟ {n} ਅੱਖਰ। | थोड़ा और लिखें: कम से कम {n} अक्षर। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write a description. | ਵੇਰਵਾ ਲਿਖੋ। | विवरण लिखें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The description can be at most {n} characters. | ਵੇਰਵੇ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | विवरण में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write your first name, or choose to post without a name. | ਆਪਣਾ ਪਹਿਲਾ ਨਾਂ ਲਿਖੋ, ਜਾਂ ਨਾਂ ਤੋਂ ਬਿਨਾਂ ਪੋਸਟ ਕਰਨਾ ਚੁਣੋ। | अपना पहला नाम लिखें, या नाम के बिना पोस्ट करना चुनें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your first name needs at least 2 characters. | ਤੁਹਾਡੇ ਪਹਿਲੇ ਨਾਂ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ 2 ਅੱਖਰ ਚਾਹੀਦੇ ਹਨ। | आपके पहले नाम में कम से कम 2 अक्षर चाहिए। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Your first name can be at most {n} characters. | ਤੁਹਾਡੇ ਪਹਿਲੇ ਨਾਂ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | आपके पहले नाम में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write your first name only: letters, with no spaces, digits or symbols. Or choose to post without a name. | ਸਿਰਫ਼ ਆਪਣਾ ਪਹਿਲਾ ਨਾਂ ਲਿਖੋ: ਅੱਖਰ, ਬਿਨਾਂ ਖਾਲੀ ਥਾਂ, ਅੰਕਾਂ ਜਾਂ ਚਿੰਨ੍ਹਾਂ ਦੇ। ਜਾਂ ਨਾਂ ਤੋਂ ਬਿਨਾਂ ਪੋਸਟ ਕਰਨਾ ਚੁਣੋ। | सिर्फ़ अपना पहला नाम लिखें: अक्षर, बिना खाली जगह, अंकों या चिह्नों के। या नाम के बिना पोस्ट करना चुनें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Please leave phone numbers and email addresses out of an ardas request. Anyone using Kirat can read it. | ਕਿਰਪਾ ਕਰਕੇ ਅਰਦਾਸ ਦੀ ਬੇਨਤੀ ਵਿੱਚ ਫ਼ੋਨ ਨੰਬਰ ਅਤੇ ਈਮੇਲ ਪਤੇ ਨਾ ਪਾਓ। ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਕੋਈ ਵੀ ਇਸ ਨੂੰ ਪੜ੍ਹ ਸਕਦਾ ਹੈ। | कृपया अरदास के अनुरोध में फ़ोन नंबर और ईमेल पते न डालें। किरत इस्तेमाल करने वाला कोई भी इसे पढ़ सकता है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Please tick the box to agree that this request, and your first name if you gave it, can be seen by anyone using Kirat. | ਕਿਰਪਾ ਕਰਕੇ ਡੱਬੀ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾ ਕੇ ਸਹਿਮਤੀ ਦਿਓ ਕਿ ਇਹ ਬੇਨਤੀ, ਅਤੇ ਜੇ ਦਿੱਤਾ ਹੈ ਤਾਂ ਤੁਹਾਡਾ ਪਹਿਲਾ ਨਾਂ, ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਕੋਈ ਵੀ ਦੇਖ ਸਕਦਾ ਹੈ। | कृपया बॉक्स पर निशान लगाकर सहमति दें कि यह अनुरोध, और अगर दिया है तो आपका पहला नाम, किरत इस्तेमाल करने वाला कोई भी देख सकता है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Choose a category. | ਸ਼੍ਰੇਣੀ ਚੁਣੋ। | श्रेणी चुनें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The venue needs at least 3 characters. | ਥਾਂ ਦੇ ਨਾਂ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ 3 ਅੱਖਰ ਚਾਹੀਦੇ ਹਨ। | स्थान के नाम में कम से कम 3 अक्षर चाहिए। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write the venue. | ਥਾਂ ਲਿਖੋ। | स्थान लिखें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The venue can be at most {n} characters. | ਥਾਂ ਦੇ ਨਾਂ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | स्थान के नाम में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write the date as year-month-day, for example 2027-01-15. | ਤਾਰੀਖ਼ ਸਾਲ-ਮਹੀਨਾ-ਦਿਨ ਵਾਂਗ ਲਿਖੋ, ਜਿਵੇਂ 2027-01-15। | तारीख़ साल-महीना-दिन की तरह लिखें, जैसे 2027-01-15। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | That date has already passed. | ਉਹ ਤਾਰੀਖ਼ ਲੰਘ ਚੁੱਕੀ ਹੈ। | वह तारीख़ बीत चुकी है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The date can be at most {n} days ahead. | ਤਾਰੀਖ਼ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਦਿਨ ਅੱਗੇ ਦੀ ਹੋ ਸਕਦੀ ਹੈ। | तारीख़ ज़्यादा से ज़्यादा {n} दिन आगे की हो सकती है। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write the time as hours:minutes on a 24-hour clock, for example 18:30, or leave it empty. | ਸਮਾਂ 24 ਘੰਟਿਆਂ ਵਾਲੀ ਘੜੀ ਨਾਲ ਘੰਟੇ:ਮਿੰਟ ਵਾਂਗ ਲਿਖੋ, ਜਿਵੇਂ 18:30, ਜਾਂ ਖਾਲੀ ਛੱਡੋ। | समय 24 घंटे वाली घड़ी से घंटे:मिनट की तरह लिखें, जैसे 18:30, या खाली छोड़ें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write the city. | ਸ਼ਹਿਰ ਲਿਖੋ। | शहर लिखें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The city can be at most {n} characters. | ਸ਼ਹਿਰ ਦੇ ਨਾਂ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | शहर के नाम में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Write the country. | ਦੇਸ਼ ਲਿਖੋ। | देश लिखें। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The country can be at most {n} characters. | ਦੇਸ਼ ਦੇ ਨਾਂ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | देश के नाम में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The name can be at most {n} characters. | ਨਾਂ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | नाम में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The phone number | ਫ਼ੋਨ ਨੰਬਰ | फ़ोन नंबर |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The WhatsApp number | ਵਟਸਐਪ ਨੰਬਰ | व्हाट्सऐप नंबर |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | {label} can be at most {n} characters. | {label} ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | {label} में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | {label} should be a phone number with 7 to 15 digits, for example +1 604 555 0123. | {label} 7 ਤੋਂ 15 ਅੰਕਾਂ ਵਾਲਾ ਫ਼ੋਨ ਨੰਬਰ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ, ਜਿਵੇਂ +1 604 555 0123। | {label} 7 से 15 अंकों वाला फ़ोन नंबर होना चाहिए, जैसे +1 604 555 0123। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | The email address can be at most {n} characters. | ਈਮੇਲ ਪਤੇ ਵਿੱਚ ਵੱਧ ਤੋਂ ਵੱਧ {n} ਅੱਖਰ ਹੋ ਸਕਦੇ ਹਨ। | ईमेल पते में ज़्यादा से ज़्यादा {n} अक्षर हो सकते हैं। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | That email address does not look right. It should be like name@example.com. | ਇਹ ਈਮੇਲ ਪਤਾ ਠੀਕ ਨਹੀਂ ਲੱਗਦਾ। ਇਹ name@example.com ਵਰਗਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ। | यह ईमेल पता ठीक नहीं लगता। यह name@example.com जैसा होना चाहिए। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Give at least one way to reach you: a phone number, a WhatsApp number or an email address. | ਤੁਹਾਡੇ ਨਾਲ ਸੰਪਰਕ ਦਾ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਤਰੀਕਾ ਦਿਓ: ਫ਼ੋਨ ਨੰਬਰ, ਵਟਸਐਪ ਨੰਬਰ ਜਾਂ ਈਮੇਲ ਪਤਾ। | आपसे संपर्क का कम से कम एक तरीका दें: फ़ोन नंबर, व्हाट्सऐप नंबर या ईमेल पता। |
| app/kirat/post.tsx (the Kirat post form; its checks from src/kirat/logic.ts draftError) (NEW DRAFT) | Please tick the box to agree that anyone using Kirat can see your contact details. | ਕਿਰਪਾ ਕਰਕੇ ਡੱਬੀ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾ ਕੇ ਸਹਿਮਤੀ ਦਿਓ ਕਿ ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਕੋਈ ਵੀ ਤੁਹਾਡੀ ਸੰਪਰਕ ਜਾਣਕਾਰੀ ਦੇਖ ਸਕਦਾ ਹੈ। | कृपया बॉक्स पर निशान लगाकर सहमति दें कि किरत इस्तेमाल करने वाला कोई भी आपकी संपर्क जानकारी देख सकता है। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | My posts | ਮੇਰੀਆਂ ਪੋਸਟਾਂ | मेरी पोस्ट |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Posts sent from this phone. You can change or delete them here. A changed post is read again before it is shown. | ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜੀਆਂ ਪੋਸਟਾਂ। ਤੁਸੀਂ ਇਹਨਾਂ ਨੂੰ ਇੱਥੇ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕਦੇ ਹੋ। ਬਦਲੀ ਹੋਈ ਪੋਸਟ ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਦੁਬਾਰਾ ਪੜ੍ਹੀ ਜਾਂਦੀ ਹੈ। | इस फ़ोन से भेजी गई पोस्ट। आप इन्हें यहाँ बदल या मिटा सकते हैं। बदली हुई पोस्ट दिखाने से पहले दोबारा पढ़ी जाती है। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Posts you send from this phone show here, so you can change or delete them later. | ਇਸ ਫ਼ੋਨ ਤੋਂ ਭੇਜੀਆਂ ਪੋਸਟਾਂ ਇੱਥੇ ਦਿਖਦੀਆਂ ਹਨ, ਤਾਂ ਜੋ ਤੁਸੀਂ ਬਾਅਦ ਵਿੱਚ ਇਹਨਾਂ ਨੂੰ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕੋ। | इस फ़ोन से भेजी गई पोस्ट यहाँ दिखती हैं, ताकि आप बाद में इन्हें बदल या मिटा सकें। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Loading your posts… | ਤੁਹਾਡੀਆਂ ਪੋਸਟਾਂ ਖੁੱਲ੍ਹ ਰਹੀਆਂ ਹਨ… | आपकी पोस्ट खुल रही हैं… |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Your posts could not be loaded. Please check your connection and try again. | ਤੁਹਾਡੀਆਂ ਪੋਸਟਾਂ ਨਹੀਂ ਖੁੱਲ੍ਹ ਸਕੀਆਂ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपकी पोस्ट नहीं खुल सकीं। कृपया अपना कनेक्शन देखें और फिर से कोशिश करें। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | You have opened or changed your posts many times in a short time. Please try again a little later. | ਤੁਸੀਂ ਥੋੜ੍ਹੇ ਸਮੇਂ ਵਿੱਚ ਆਪਣੀਆਂ ਪੋਸਟਾਂ ਕਈ ਵਾਰ ਖੋਲ੍ਹੀਆਂ ਜਾਂ ਬਦਲੀਆਂ ਹਨ। ਕਿਰਪਾ ਕਰਕੇ ਥੋੜ੍ਹੀ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | आपने थोड़े समय में अपनी पोस्ट कई बार खोली या बदली हैं। कृपया थोड़ी देर बाद फिर से कोशिश करें। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | This phone keeps a private key for each post you send. If you remove the app or clear its data, you can no longer change or delete those posts here; use Report on the post to ask for it to be taken down. | ਇਹ ਫ਼ੋਨ ਤੁਹਾਡੀ ਭੇਜੀ ਹਰ ਪੋਸਟ ਲਈ ਇੱਕ ਨਿੱਜੀ ਚਾਬੀ ਰੱਖਦਾ ਹੈ। ਜੇ ਤੁਸੀਂ ਐਪ ਹਟਾ ਦਿਓ ਜਾਂ ਉਸ ਦਾ ਡਾਟਾ ਸਾਫ਼ ਕਰ ਦਿਓ, ਤਾਂ ਤੁਸੀਂ ਉਹ ਪੋਸਟਾਂ ਇੱਥੇ ਨਹੀਂ ਬਦਲ ਜਾਂ ਮਿਟਾ ਸਕੋਗੇ; ਪੋਸਟ ਹਟਵਾਉਣ ਲਈ ਪੋਸਟ ਉੱਤੇ ਸ਼ਿਕਾਇਤ ਵਰਤੋ। | यह फ़ोन आपकी भेजी हर पोस्ट के लिए एक निजी चाबी रखता है। अगर आप ऐप हटा दें या उसका डेटा साफ़ कर दें, तो आप वे पोस्ट यहाँ नहीं बदल या मिटा सकेंगे; पोस्ट हटवाने के लिए पोस्ट पर शिकायत का इस्तेमाल करें। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Waiting for approval | ਮਨਜ਼ੂਰੀ ਦੀ ਉਡੀਕ ਵਿੱਚ | मंज़ूरी के इंतज़ार में |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Public | ਸਭ ਲਈ ਖੁੱਲ੍ਹੀ | सबके लिए खुली |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Ended | ਖ਼ਤਮ | ख़त्म |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Not approved | ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋਈ | मंज़ूर नहीं हुई |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | No longer on Kirat | ਹੁਣ ਕਿਰਤ ਵਿੱਚ ਨਹੀਂ | अब किरत में नहीं |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | It is read by a person before it is shown. | ਦਿਖਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇਸ ਨੂੰ ਕੋਈ ਵਿਅਕਤੀ ਪੜ੍ਹਦਾ ਹੈ। | दिखाने से पहले इसे कोई व्यक्ति पढ़ता है। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Anyone using Kirat can see it. | ਕਿਰਤ ਵਰਤਣ ਵਾਲਾ ਕੋਈ ਵੀ ਇਸ ਨੂੰ ਦੇਖ ਸਕਦਾ ਹੈ। | किरत इस्तेमाल करने वाला कोई भी इसे देख सकता है। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | It is no longer shown. Change it to send it again for approval. | ਇਹ ਹੁਣ ਨਹੀਂ ਦਿਖਾਈ ਜਾਂਦੀ। ਦੁਬਾਰਾ ਮਨਜ਼ੂਰੀ ਲਈ ਭੇਜਣ ਲਈ ਇਸ ਨੂੰ ਬਦਲੋ। | यह अब नहीं दिखाई जाती। फिर से मंज़ूरी के लिए भेजने के लिए इसे बदलें। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | It was not approved, so it is not shown. You can change it and send it again. | ਇਹ ਮਨਜ਼ੂਰ ਨਹੀਂ ਹੋਈ, ਇਸ ਲਈ ਨਹੀਂ ਦਿਖਾਈ ਜਾਂਦੀ। ਤੁਸੀਂ ਇਸ ਨੂੰ ਬਦਲ ਕੇ ਦੁਬਾਰਾ ਭੇਜ ਸਕਦੇ ਹੋ। | यह मंज़ूर नहीं हुई, इसलिए नहीं दिखाई जाती। आप इसे बदलकर फिर से भेज सकते हैं। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | It has been deleted or has ended long ago. | ਇਹ ਮਿਟਾ ਦਿੱਤੀ ਗਈ ਹੈ ਜਾਂ ਬਹੁਤ ਪਹਿਲਾਂ ਖ਼ਤਮ ਹੋ ਗਈ ਸੀ। | यह मिटा दी गई है या बहुत पहले ख़त्म हो गई थी। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Open | ਖੋਲ੍ਹੋ | खोलें |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Change | ਬਦਲੋ | बदलें |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Remove from this list | ਇਸ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟਾਓ | इस सूची से हटाएँ |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Delete | ਮਿਟਾਓ | मिटाएँ |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Delete this post for good? This cannot be undone. | ਕੀ ਇਹ ਪੋਸਟ ਹਮੇਸ਼ਾ ਲਈ ਮਿਟਾਉਣੀ ਹੈ? ਇਹ ਵਾਪਸ ਨਹੀਂ ਹੋ ਸਕਦਾ। | क्या यह पोस्ट हमेशा के लिए मिटानी है? यह वापस नहीं हो सकता। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Yes, delete it | ਹਾਂ, ਮਿਟਾ ਦਿਓ | हाँ, मिटा दें |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Deleting… | ਮਿਟਾਈ ਜਾ ਰਹੀ ਹੈ… | मिटाई जा रही है… |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | Your post has been deleted. | ਤੁਹਾਡੀ ਪੋਸਟ ਮਿਟਾ ਦਿੱਤੀ ਗਈ ਹੈ। | आपकी पोस्ट मिटा दी गई है। |
| app/kirat/mine.tsx (My posts: the posts sent from this phone) (NEW DRAFT) | The post could not be deleted. Please check your connection and try again. | ਪੋਸਟ ਨਹੀਂ ਮਿਟਾਈ ਜਾ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਆਪਣਾ ਕਨੈਕਸ਼ਨ ਦੇਖੋ ਅਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | पोस्ट नहीं मिटाई जा सकी। कृपया अपना कनेक्शन देखें और फिर से कोशिश करें। |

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

## B. English written straight into a screen, with no Punjabi or Hindi (799)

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

### Learn Harmonium (another worker's part: listed only) (57)

| Where | Kind | English |
|---|---|---|
| app/harmonium/play.tsx:168 | label | Listen |
| app/harmonium/play.tsx:168 | label | Waiting |
| app/harmonium/play.tsx:168 | label | Slow |
| app/harmonium/practice.tsx:15 | title | Tunes |
| app/harmonium/practice.tsx:16 | title | Alankars |
| app/harmonium/practice.tsx:17 | title | Fingers and scales |
| app/harmonium/practice.tsx:18 | title | Reading and rhythm |
| app/harmonium/practice.tsx:19 | title | Komal and tivra |
| app/harmonium/practice.tsx:20 | title | Singing and chords |
| app/harmonium/practice.tsx:36 | title | Practice melodies |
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

### Listen, Library and Sing (148)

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
| app/library/karaoke.tsx:28 | title | Karaoke |
| app/library/karaoke.tsx:38 | title | Nothing playing |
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
| app/sing/[id].tsx:59 | label | Soft |
| app/sing/[id].tsx:59 | label | Middle |
| app/sing/[id].tsx:59 | label | Full |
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
| src/listen/EmbedCard.tsx:37 | text | Official player |
| src/listen/EmbedCard.tsx:38 | accessibilityLabel | Close the station's player |
| src/listen/EmbedCard.tsx:49 | title | Try again |
| src/listen/EmbedCard.tsx:57 | note | Sets YouTube's own player volume for this station. Not your phone's volume. |
| src/listen/EmbedCard.tsx:63 | text | Volume: use the station player's own control or your phone's buttons. The app's Volume button does not reach this player. |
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

### Other screens (287)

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

