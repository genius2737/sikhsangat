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

### Drafts for a native reader: Learn Gurmukhi and its games, Baby names, Gurus, Sakhis, History (524)

Written in src/chrome/learnArea.ts and shown while `feat_chrome_i18n` is on. Every line is a DRAFT for a native reader: none has been checked by a Punjabi or Hindi speaker. No Gurbani, BaniDB text or person's name is in it. "Screen" is the file the words are grouped under; the words may also show in the pieces that screen uses.

| Screen | English | Punjabi draft | Hindi draft |
|---|---|---|---|
| app/learn/index.tsx | Who is learning? | ਕੌਣ ਸਿੱਖ ਰਿਹਾ ਹੈ? | कौन सीख रहा है? |
| app/learn/index.tsx | The levels are the same for everyone; this changes text size, pace and hints. It is saved on this phone only, with no account, and you can change it any time. | ਪੱਧਰ ਸਾਰਿਆਂ ਲਈ ਇੱਕੋ ਜਿਹੇ ਹਨ; ਇਸ ਨਾਲ ਅੱਖਰਾਂ ਦਾ ਆਕਾਰ, ਰਫ਼ਤਾਰ ਅਤੇ ਸੰਕੇਤ ਬਦਲਦੇ ਹਨ। ਇਹ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ, ਬਿਨਾਂ ਖਾਤੇ ਦੇ, ਅਤੇ ਤੁਸੀਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ। | स्तर सबके लिए एक जैसे हैं; इससे अक्षरों का आकार, गति और संकेत बदलते हैं। यह केवल इसी फ़ोन में रखा जाता है, बिना खाते के, और आप इसे कभी भी बदल सकते हैं। |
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
| app/learn/index.tsx | Close | ਬੰਦ ਕਰੋ | बंद करें |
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
| app/learn/index.tsx | Pictures, short rounds, a few big bubbles | ਤਸਵੀਰਾਂ, ਛੋਟੇ ਗੇੜ, ਕੁਝ ਵੱਡੇ ਬੁਲਬੁਲੇ | तस्वीरें, छोटे दौर, कुछ बड़े बुलबुले |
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
| app/learn/course.tsx | Short steps, one after another. Each ends with a quick check and a game. Your progress is saved on this phone. | ਛੋਟੇ ਕਦਮ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ। ਹਰ ਕਦਮ ਇੱਕ ਛੋਟੀ ਜਾਂਚ ਅਤੇ ਇੱਕ ਖੇਡ ਨਾਲ ਮੁੱਕਦਾ ਹੈ। ਤੁਹਾਡੀ ਤਰੱਕੀ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਸੰਭਾਲੀ ਜਾਂਦੀ ਹੈ। | छोटे कदम, एक के बाद एक। हर कदम एक छोटी जाँच और एक खेल के साथ ख़त्म होता है। आपकी प्रगति इस फ़ोन में सहेजी जाती है। |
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
| app/learn/course.tsx | Locked. Pass step {n} to open it. | ਬੰਦ। ਇਸ ਨੂੰ ਖੋਲ੍ਹਣ ਲਈ ਕਦਮ {n} ਪਾਸ ਕਰੋ। | बंद। इसे खोलने के लिए कदम {n} पास करें। |
| app/learn/course.tsx | Opens when you pass step {n}. | ਕਦਮ {n} ਪਾਸ ਕਰਨ ਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ। | कदम {n} पास करने पर खुलता है। |
| app/learn/course.tsx | Start over | ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ | फिर से शुरू करें |
| app/learn/course.tsx | Clear the step-by-step progress on this phone? Only step 1 will be open again. Level and game progress stays. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਕਦਮ-ਦਰ-ਕਦਮ ਦੀ ਤਰੱਕੀ ਮਿਟਾਉਣੀ ਹੈ? ਸਿਰਫ਼ ਕਦਮ 1 ਫਿਰ ਖੁੱਲ੍ਹਾ ਰਹੇਗਾ। ਪੱਧਰਾਂ ਅਤੇ ਖੇਡਾਂ ਦੀ ਤਰੱਕੀ ਰਹੇਗੀ। | क्या इस फ़ोन से कदम-दर-कदम की प्रगति मिटानी है? केवल कदम 1 फिर खुला रहेगा। स्तरों और खेलों की प्रगति बनी रहेगी। |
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
| app/learn/missed.tsx | The list is kept on this phone only. Nothing is sent anywhere. | ਇਹ ਸੂਚੀ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੀ ਜਾਂਦੀ ਹੈ। ਕੁਝ ਵੀ ਕਿਤੇ ਨਹੀਂ ਭੇਜਿਆ ਜਾਂਦਾ। | यह सूची केवल इसी फ़ोन में रखी जाती है। कुछ भी कहीं नहीं भेजा जाता। |
| app/learn/missed.tsx | Clear my list | ਮੇਰੀ ਸੂਚੀ ਮਿਟਾਓ | मेरी सूची मिटाएँ |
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
| app/learn/level.tsx | Listen to the word (or look at the picture), then tap the letter bubbles in order to build it. | ਸ਼ਬਦ ਸੁਣੋ (ਜਾਂ ਤਸਵੀਰ ਵੇਖੋ), ਫਿਰ ਅੱਖਰਾਂ ਦੇ ਬੁਲਬੁਲਿਆਂ ਨੂੰ ਕ੍ਰਮ ਵਿੱਚ ਦਬਾ ਕੇ ਇਸ ਨੂੰ ਬਣਾਓ। | शब्द सुनें (या चित्र देखें), फिर अक्षरों के बुलबुलों को क्रम से दबाकर उसे बनाएँ। |
| app/learn/level.tsx | Look at the picture and meaning, then tap the letter bubbles in order to build the word. Your phone has no Punjabi voice, so listening is not available. | ਤਸਵੀਰ ਅਤੇ ਅਰਥ ਵੇਖੋ, ਫਿਰ ਅੱਖਰਾਂ ਦੇ ਬੁਲਬੁਲਿਆਂ ਨੂੰ ਕ੍ਰਮ ਵਿੱਚ ਦਬਾ ਕੇ ਸ਼ਬਦ ਬਣਾਓ। ਤੁਹਾਡੇ ਫ਼ੋਨ ਵਿੱਚ ਪੰਜਾਬੀ ਆਵਾਜ਼ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਸੁਣਨਾ ਉਪਲਬਧ ਨਹੀਂ। | चित्र और अर्थ देखें, फिर अक्षरों के बुलबुलों को क्रम से दबाकर शब्द बनाएँ। आपके फ़ोन में पंजाबी आवाज़ नहीं है, इसलिए सुनना उपलब्ध नहीं है। |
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
| app/learn/play.tsx | This step is not open yet. Pass the quick check in step {n} first. | ਇਹ ਕਦਮ ਅਜੇ ਖੁੱਲ੍ਹਾ ਨਹੀਂ। ਪਹਿਲਾਂ ਕਦਮ {n} ਦੀ ਛੋਟੀ ਜਾਂਚ ਪਾਸ ਕਰੋ। | यह कदम अभी खुला नहीं है। पहले कदम {n} की छोटी जाँच पास करें। |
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
| app/learn/step.tsx | Step {n} passed. Step {next} is open. | ਕਦਮ {n} ਪਾਸ। ਕਦਮ {next} ਖੁੱਲ੍ਹਾ ਹੈ। | कदम {n} पास। कदम {next} खुला है। |
| app/learn/step.tsx | Not yet. Read the step again, then try the check once more. There is no limit. | ਅਜੇ ਨਹੀਂ। ਕਦਮ ਨੂੰ ਫਿਰ ਪੜ੍ਹੋ, ਫਿਰ ਜਾਂਚ ਇੱਕ ਵਾਰ ਹੋਰ ਕਰੋ। ਕੋਈ ਹੱਦ ਨਹੀਂ ਹੈ। | अभी नहीं। कदम को फिर पढ़ें, फिर जाँच एक बार और करें। कोई सीमा नहीं है। |
| app/learn/step.tsx | To pass, get {need} of {total} right at the first try. | ਪਾਸ ਹੋਣ ਲਈ, ਪਹਿਲੀ ਕੋਸ਼ਿਸ਼ ਵਿੱਚ {total} ਵਿੱਚੋਂ {need} ਸਹੀ ਕਰੋ। | पास होने के लिए, पहली कोशिश में {total} में से {need} सही करें। |
| app/learn/step.tsx | Play a game | ਇੱਕ ਖੇਡ ਖੇਡੋ | एक खेल खेलें |
| app/learn/step.tsx | Next: step {n} | ਅਗਲਾ: ਕਦਮ {n} | अगला: कदम {n} |
| app/learn/step.tsx | Try the check again | ਜਾਂਚ ਫਿਰ ਕਰੋ | जाँच फिर करें |
| app/learn/step.tsx | Repeat the lesson | ਪਾਠ ਦੁਹਰਾਓ | पाठ दोहराएँ |
| app/learn/step.tsx | All steps | ਸਾਰੇ ਕਦਮ | सारे कदम |
| app/learn/step.tsx | This step opens when you pass the quick check in step {n}. | ਇਹ ਕਦਮ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਕਦਮ {n} ਦੀ ਛੋਟੀ ਜਾਂਚ ਪਾਸ ਕਰੋ। | यह कदम तब खुलता है जब आप कदम {n} की छोटी जाँच पास करें। |
| app/learn/step.tsx | Go to step 1 of the course | ਕੋਰਸ ਦੇ ਕਦਮ 1 ਤੇ ਜਾਓ | कोर्स के कदम 1 पर जाएँ |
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
| app/learn/record.tsx | Say it once, clearly, as you would teach it. Recording stops by itself after 5 seconds. | ਇਸ ਨੂੰ ਇੱਕ ਵਾਰ, ਸਾਫ਼, ਉਵੇਂ ਬੋਲੋ ਜਿਵੇਂ ਤੁਸੀਂ ਸਿਖਾਓਗੇ। ਰਿਕਾਰਡਿੰਗ 5 ਸਕਿੰਟ ਬਾਅਦ ਆਪਣੇ-ਆਪ ਰੁਕ ਜਾਂਦੀ ਹੈ। | इसे एक बार, साफ़, वैसे बोलें जैसे आप सिखाएँगे। रिकॉर्डिंग 5 सेकंड बाद अपने-आप रुक जाती है। |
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
| app/guru/[id].tsx | , date to be verified | , ਤਾਰੀਖ਼ ਦੀ ਪੁਸ਼ਟੀ ਬਾਕੀ | , तारीख़ की पुष्टि बाकी |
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
| app/personalities.tsx | Nothing matches. Try another word. | ਕੁਝ ਨਹੀਂ ਮਿਲਿਆ। ਕੋਈ ਹੋਰ ਸ਼ਬਦ ਅਜ਼ਮਾਓ। | कुछ नहीं मिला। कोई और शब्द आज़माएँ। |
| app/personalities.tsx | Nothing has been published here yet. Please check back soon. | ਇੱਥੇ ਅਜੇ ਕੁਝ ਪ੍ਰਕਾਸ਼ਿਤ ਨਹੀਂ ਹੋਇਆ। ਕਿਰਪਾ ਕਰਕੇ ਜਲਦੀ ਫਿਰ ਵੇਖੋ। | यहाँ अभी कुछ प्रकाशित नहीं हुआ है। कृपया जल्दी फिर देखें। |
| app/historic-gurdwaras.tsx | Gurdwaras of India and Pakistan linked with the Gurus and Sikh history, told in our own words. | ਗੁਰੂ ਸਾਹਿਬਾਨ ਅਤੇ ਸਿੱਖ ਇਤਿਹਾਸ ਨਾਲ ਜੁੜੇ ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ ਦੇ ਗੁਰਦੁਆਰੇ, ਸਾਡੇ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ। | गुरु साहिबान और सिख इतिहास से जुड़े भारत और पाकिस्तान के गुरुद्वारे, हमारे अपने शब्दों में। |
| app/historic-gurdwaras.tsx | Search by name, place or Guru | ਨਾਮ, ਥਾਂ ਜਾਂ ਗੁਰੂ ਨਾਲ ਖੋਜੋ | नाम, जगह या गुरु से खोजें |
| app/historic-gurdwaras.tsx | Search historical gurdwaras | ਇਤਿਹਾਸਕ ਗੁਰਦੁਆਰੇ ਖੋਜੋ | ऐतिहासिक गुरुद्वारे खोजें |
| app/historic-gurdwaras.tsx | India | ਭਾਰਤ | भारत |
| app/historic-gurdwaras.tsx | Pakistan | ਪਾਕਿਸਤਾਨ | पाकिस्तान |
| app/historic-gurdwaras.tsx | All countries | ਸਾਰੇ ਦੇਸ਼ | सभी देश |
| app/historic-gurdwaras.tsx | The Panj Takht | ਪੰਜ ਤਖ਼ਤ | पाँच तख़्त |
| app/historic-gurdwaras.tsx | Gurdwaras in {country} | {country} ਦੇ ਗੁਰਦੁਆਰੇ | {country} के गुरुद्वारे |
| app/historic-gurdwaras.tsx | 1 gurdwara | 1 ਗੁਰਦੁਆਰਾ | 1 गुरुद्वारा |
| app/historic-gurdwaras.tsx | {n} gurdwaras | {n} ਗੁਰਦੁਆਰੇ | {n} गुरुद्वारे |
| app/historic-gurdwaras.tsx | Maps: © OpenStreetMap contributors. | ਨਕਸ਼ੇ: © OpenStreetMap ਯੋਗਦਾਨੀ। | नक्शे: © OpenStreetMap योगदानकर्ता। |
| app/historic-gurdwaras.tsx | Show its history | ਇਸ ਦਾ ਇਤਿਹਾਸ ਵੇਖੋ | इसका इतिहास देखें |
| app/historic-gurdwaras.tsx | Hide its history | ਇਸ ਦਾ ਇਤਿਹਾਸ ਲੁਕਾਓ | इसका इतिहास छिपाएँ |
| app/historic-gurdwaras.tsx | Map of {name}, shown in the app | {name} ਦਾ ਨਕਸ਼ਾ, ਐਪ ਵਿੱਚ ਦਿਖਾਇਆ ਗਿਆ | {name} का नक्शा, ऐप में दिखाया गया |
| app/history.tsx | About Sikhism | ਸਿੱਖ ਧਰਮ ਬਾਰੇ | सिख धर्म के बारे में |
| app/history.tsx | A short introduction in English, ਪੰਜਾਬੀ and हिंदी | ਅੰਗਰੇਜ਼ੀ, ਪੰਜਾਬੀ ਅਤੇ ਹਿੰਦੀ ਵਿੱਚ ਇੱਕ ਛੋਟੀ ਜਾਣ-ਪਛਾਣ | अंग्रेज़ी, पंजाबी और हिंदी में एक छोटा परिचय |
| app/history.tsx | Sikh personalities and martyrs | ਸਿੱਖ ਸ਼ਖ਼ਸੀਅਤਾਂ ਅਤੇ ਸ਼ਹੀਦ | सिख व्यक्तित्व और शहीद |
| app/history.tsx | Short pages in our own words, with sources | ਸਾਡੇ ਆਪਣੇ ਸ਼ਬਦਾਂ ਵਿੱਚ ਛੋਟੇ ਪੰਨੇ, ਹਵਾਲਿਆਂ ਸਮੇਤ | हमारे अपने शब्दों में छोटे पेज, स्रोतों सहित |
| app/history.tsx | India and Pakistan: history, search and map | ਭਾਰਤ ਅਤੇ ਪਾਕਿਸਤਾਨ: ਇਤਿਹਾਸ, ਖੋਜ ਅਤੇ ਨਕਸ਼ਾ | भारत और पाकिस्तान: इतिहास, खोज और नक्शा |
| app/history.tsx | Sikh terms and meanings | ਸਿੱਖ ਸ਼ਬਦਾਵਲੀ ਅਤੇ ਅਰਥ | सिख शब्दावली और अर्थ |
| app/history.tsx | Searchable, in three languages | ਖੋਜਣਯੋਗ, ਤਿੰਨ ਭਾਸ਼ਾਵਾਂ ਵਿੱਚ | खोजने योग्य, तीन भाषाओं में |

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

## B. English written straight into a screen, with no Punjabi or Hindi (749)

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

### Learn Gurmukhi / Punjabi (39)

| Where | Kind | English |
|---|---|---|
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
| app/learn/record.tsx:128 | accessibilityLabel | ${i.name \|\| i.text}. ${statusLabel(i)} |
| app/learn/record.tsx:194 | title | Hear it now (${src.kind === 'recording' ? 'the course's recording' : src.kind === 'hindi' ? 'Hindi computer voice' : 'computer voice'}) |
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

### Listen, Library and Sing (196)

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

### Other screens (207)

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
| app/guru/[id].tsx:64 | title | The Gurus |
| app/guru/[id].tsx:142 | label | ${s.title}, ${readingTime(s.body)} |
| app/gurus.tsx:22 | title | The Gurus |
| app/history.tsx:19 | label | About Sikhism |
| app/history.tsx:20 | label | Sikh personalities and martyrs |
| app/history.tsx:20 | detail | Short pages in our own words, with sources |
| app/history.tsx:21 | label | Historical Gurdwaras |
| app/history.tsx:21 | detail | India and Pakistan: history, search and map |
| app/history.tsx:22 | label | Sikh terms and meanings |
| app/history.tsx:22 | detail | Searchable, in three languages |
| app/kirat/[id].tsx:45 | title | Kirat |
| app/kirat/[id].tsx:51 | action | Back to Kirat |
| app/kirat/[id].tsx:118 | title | Cancel |
| app/kirat/index.tsx:74 | title | Kirat |
| app/names.tsx:28 | title | Baby names |
| app/names.tsx:58 | title | Baby name shortlist |
| app/news-gallery.tsx:34 | body | Loading… |
| app/news-item.tsx:38 | body | Loading… |
| app/news-item.tsx:44 | title | Open the link (shown here) |
| app/news.tsx:172 | placeholder | Search headlines |
| app/news.tsx:173 | placeholder | Search headlines |
| app/news.tsx:182 | accessibilityLabel | ${i.title}. ${i.sourceName}. ${when} |
| app/sakhi/[id].tsx:59 | title | Sakhi |
| app/sakhis.tsx:25 | title | Sakhis |
| app/sakhis.tsx:84 | label | ${x.title}${s.guru ? ', ' + s.guru : ''}, ${readingTime(x.body)} |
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
| src/names/NameRow.tsx:36 | accessibilityLabel | ${n.name}, ${gender}${n.meaning ? ', ' + n.meaning : ''} |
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

