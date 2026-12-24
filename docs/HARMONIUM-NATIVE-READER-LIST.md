# Learn Harmonium: strings for a native reader

Every Punjabi (Gurmukhi) and Hindi line below is a **new draft written by the app's developers and not yet read by a
native speaker**. Please read each one and correct it. They show only while `feat_harm_home` is `on`, `feat_chrome_i18n`
is `on`, and the app language is Punjabi or Hindi. With either switch off, or in English, the screen is in English.

- Source: `src/harmhome/strings.ts`. The English sentence is the key; change only the `pa` and `hi` text.
- Keep every `{name}` placeholder exactly as written (for example `{n}`, `{title}`, `{time}`). The app fills it with a
  number or a name. `npm run test:harm-home` fails if a placeholder is lost or renamed.
- These are teaching and screen words only. **There is no Gurbani in this list.** Gurbani in Learn Harmonium comes
  from BaniDB with its Ang reference, through the Shabads part (`feat_harmonium_shabads`), never from this file.
- The tables below are made from the code, so they match it exactly (122 strings on 22 Dec 2026).

## Words most in doubt (please decide these first)

The same word is used throughout, so one decision fixes many lines.

| English | Punjabi draft | Hindi draft | The question |
|---|---|---|---|
| key (of the harmonium) | ਕੁੰਜੀ | कुंजी | Is this what learners say, or is ਪਰਦਾ / पर्दा (or "ਕੀ") more natural? |
| step (of the course) | ਕਦਮ | कदम | Natural for a lesson step, or is ਪੜਾਅ / चरण better? |
| chapter | ਅਧਿਆਇ | अध्याय | Too formal? |
| streak (days in a row) | ਲਗਾਤਾਰ ਅਭਿਆਸ, ਲੜੀ | लगातार अभ्यास, कड़ी | Is "the streak ends" clear? |
| bellows | ਧੌਂਕਣੀ | धौंकनी | The word harmonium teachers use? |
| drone | ਡਰੋਨ | ड्रोन | English loan word. A teacher may prefer ਸੁਰ-ਪੇਟੀ / ਤਾਨਪੁਰਾ-style wording; "drone" can also mean the flying machine. |
| pattern | ਪੈਟਰਨ | पैटर्न | English loan word. Or ਅਲੰਕਾਰ / अलंकार where it means an alankar? |
| Ma (the note) | ਮਾ | म | In Gurmukhi sargam is it written ਮ or ਮਾ? The same applies to Sa ਸਾ, Re ਰੇ, Ga ਗਾ, Pa ਪਾ, Dha ਧਾ, Ni ਨੀ. |
| komal, tivra | ਕੋਮਲ, ਤੀਵ੍ਰ | कोमल, तीव्र | Spelling of ਤੀਵ੍ਰ in Gurmukhi (ਤੀਵਰ?). |
| beating (two notes slightly out of tune) | ਥਰਥਰਾਹਟ | थरथराहट | Is this how a teacher would say it? |

## Still English only (not part of this list)

The rest of Learn Harmonium is not translated yet: the course steps and their explanations (`src/harmonium/course.ts`),
the lessons, exercises and practice melodies (`src/data/seed/harmonium_*.json`, edited in the dashboard), the glossary,
the notation key, the play, step, instrument, practice and missed-notes screens, and the coach's spoken hints
(`src/harmonium/coach.ts`). The only thing on the step and play screens that changes language is the new tutor tip box.
Translating the course is a larger job. It needs a harmonium teacher as well as a native reader, because each
explanation teaches technique.

## All strings

### Home: tip box, progress card and reminder (28)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Learn Harmonium | ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ | हारमोनियम सीखें |
| 2 | Start here | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ | यहाँ से शुरू करें |
| 3 | Practice | ਅਭਿਆਸ | अभ्यास |
| 4 | Change | ਬਦਲੋ | बदलें |
| 5 | Your practice | ਤੁਹਾਡਾ ਅਭਿਆਸ | आपका अभ्यास |
| 6 | Days of practice | ਅਭਿਆਸ ਦੇ ਦਿਨ | अभ्यास के दिन |
| 7 | Time practised | ਅਭਿਆਸ ਦਾ ਸਮਾਂ | अभ्यास का समय |
| 8 | This week: {time} | ਇਸ ਹਫ਼ਤੇ: {time} | इस सप्ताह: {time} |
| 9 | Practice streak | ਲਗਾਤਾਰ ਅਭਿਆਸ | लगातार अभ्यास |
| 10 | One missed day was forgiven. Two in a row end the streak. | ਇੱਕ ਖੁੰਝਿਆ ਦਿਨ ਮਾਫ਼ ਕੀਤਾ ਗਿਆ। ਲਗਾਤਾਰ ਦੋ ਦਿਨ ਖੁੰਝਣ ਨਾਲ ਲੜੀ ਟੁੱਟਦੀ ਹੈ। | एक छूटा दिन माफ़ किया गया। लगातार दो दिन छूटने पर कड़ी टूटती है। |
| 11 | Best game score | ਖੇਡ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ | खेल का सबसे अच्छा स्कोर |
| 12 | No game played yet | ਹਾਲੇ ਕੋਈ ਖੇਡ ਨਹੀਂ ਖੇਡੀ | अभी तक कोई खेल नहीं खेला |
| 13 | {n} day | {n} ਦਿਨ | {n} दिन |
| 14 | {n} days | {n} ਦਿਨ | {n} दिन |
| 15 | None yet | ਹਾਲੇ ਕੋਈ ਨਹੀਂ | अभी कोई नहीं |
| 16 | Less than a minute | ਇੱਕ ਮਿੰਟ ਤੋਂ ਘੱਟ | एक मिनट से कम |
| 17 | {m} min | {m} ਮਿੰਟ | {m} मिनट |
| 18 | {h} h {m} min | {h} ਘੰਟੇ {m} ਮਿੰਟ | {h} घंटे {m} मिनट |
| 19 | Your time and best score are kept on this phone only. Your days of practice are too, unless you save online. The time counts while a harmonium screen is open. | ਤੁਹਾਡਾ ਸਮਾਂ ਅਤੇ ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ। ਅਭਿਆਸ ਦੇ ਦਿਨ ਵੀ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ। ਸਮਾਂ ਉਦੋਂ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ ਜਦੋਂ ਹਾਰਮੋਨੀਅਮ ਦਾ ਕੋਈ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਵੇ। | आपका समय और सबसे अच्छे अंक केवल इसी फ़ोन में रहते हैं। अभ्यास के दिन भी, जब तक आप ऑनलाइन न सहेजें। समय तब गिना जाता है जब हारमोनियम का कोई पन्ना खुला हो। |
| 20 | A tip for now | ਹੁਣ ਲਈ ਇੱਕ ਸੁਝਾਅ | अभी के लिए एक सुझाव |
| 21 | More ways to practise | ਅਭਿਆਸ ਦੇ ਹੋਰ ਤਰੀਕੇ | अभ्यास के और तरीके |
| 22 | Daily practice reminder | ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਦੀ ਯਾਦ | रोज़ाना अभ्यास की याद |
| 23 | Remind me to practise every day | ਮੈਨੂੰ ਹਰ ਰੋਜ਼ ਅਭਿਆਸ ਕਰਨ ਦੀ ਯਾਦ ਕਰਵਾਓ | मुझे हर दिन अभ्यास करने की याद दिलाएँ |
| 24 | Reminder time | ਯਾਦ ਦਾ ਸਮਾਂ | याद का समय |
| 25 | Reminders reach you only in the Sangat Saathi app on your phone. A web page cannot send one while it is closed. | ਯਾਦ-ਦਹਾਨੀਆਂ ਤੁਹਾਨੂੰ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਸੰਗਤ ਸਾਥੀ ਐਪ ਵਿੱਚ ਮਿਲਦੀਆਂ ਹਨ। ਵੈੱਬ ਪੰਨਾ ਬੰਦ ਹੋਵੇ ਤਾਂ ਯਾਦ ਨਹੀਂ ਭੇਜ ਸਕਦਾ। | याद-दिहानियाँ आपको केवल आपके फ़ोन के संगत साथी ऐप में मिलती हैं। वेब पेज बंद हो तो याद नहीं भेज सकता। |
| 26 | Notifications are off for this app, so the reminder could not be set. Turn them on in your phone's settings, then try again. | ਇਸ ਐਪ ਲਈ ਸੂਚਨਾਵਾਂ ਬੰਦ ਹਨ, ਇਸ ਲਈ ਯਾਦ ਨਹੀਂ ਲਗਾਈ ਜਾ ਸਕੀ। ਆਪਣੇ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਨ੍ਹਾਂ ਨੂੰ ਚਾਲੂ ਕਰੋ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | इस ऐप के लिए सूचनाएँ बंद हैं, इसलिए याद नहीं लगाई जा सकी। अपने फ़ोन की सेटिंग्स में इन्हें चालू करें, फिर दोबारा कोशिश करें। |
| 27 | Time to practise the harmonium | ਹਾਰਮੋਨੀਅਮ ਦੇ ਅਭਿਆਸ ਦਾ ਸਮਾਂ | हारमोनियम के अभ्यास का समय |
| 28 | A few quiet minutes is enough. Little and often works best. | ਕੁਝ ਸ਼ਾਂਤ ਮਿੰਟ ਹੀ ਕਾਫ਼ੀ ਹਨ। ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | कुछ शांत मिनट ही काफ़ी हैं। थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। |

### Home screen (57)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Who is learning? | ਕੌਣ ਸਿੱਖ ਰਿਹਾ ਹੈ? | कौन सीख रहा है? |
| 2 | The lessons are the same for everyone; this changes the size of the keys and text, the pace and the hints. It is kept on this phone unless you save online, shared with Learn Gurmukhi / Punjabi, and you can change it any time. | ਸਬਕ ਸਾਰਿਆਂ ਲਈ ਇੱਕੋ ਜਿਹੇ ਹਨ; ਇਹ ਕੁੰਜੀਆਂ ਅਤੇ ਲਿਖਤ ਦਾ ਆਕਾਰ, ਰਫ਼ਤਾਰ ਅਤੇ ਸੰਕੇਤ ਬਦਲਦਾ ਹੈ। ਇਹ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ, ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਨਾਲ ਸਾਂਝਾ ਹੈ, ਅਤੇ ਤੁਸੀਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ। | पाठ सबके लिए एक-जैसे हैं; यह कुंजियों और लिखावट का आकार, गति और संकेत बदलता है। यह इसी फ़ोन में रहता है, जब तक आप ऑनलाइन न सहेजें, गुरमुखी / पंजाबी सीखें के साथ साझा है, और आप इसे कभी भी बदल सकते हैं। |
| 3 | From your first note toward kirtan | ਆਪਣੇ ਪਹਿਲੇ ਸੁਰ ਤੋਂ ਕੀਰਤਨ ਵੱਲ | अपने पहले सुर से कीर्तन की ओर |
| 4 | From your first note to simple tunes | ਆਪਣੇ ਪਹਿਲੇ ਸੁਰ ਤੋਂ ਸੌਖੀਆਂ ਧੁਨਾਂ ਤੱਕ | अपने पहले सुर से सरल धुनों तक |
| 5 | {n} of {total} steps done. Practise for a few minutes at a time; little and often works best. | {total} ਵਿੱਚੋਂ {n} ਕਦਮ ਪੂਰੇ ਹੋਏ। ਇੱਕ ਵਾਰ ਵਿੱਚ ਕੁਝ ਮਿੰਟ ਅਭਿਆਸ ਕਰੋ; ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | {total} में से {n} कदम पूरे हुए। एक बार में कुछ मिनट अभ्यास करें; थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। |
| 6 | Never played before? Start with step 1. Practise for a few minutes at a time; little and often works best. | ਪਹਿਲਾਂ ਕਦੇ ਨਹੀਂ ਵਜਾਇਆ? ਕਦਮ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਇੱਕ ਵਾਰ ਵਿੱਚ ਕੁਝ ਮਿੰਟ ਅਭਿਆਸ ਕਰੋ; ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | पहले कभी नहीं बजाया? कदम 1 से शुरू करें। एक बार में कुछ मिनट अभ्यास करें; थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। |
| 7 | {n} day of practice in a row | ਲਗਾਤਾਰ {n} ਦਿਨ ਅਭਿਆਸ | लगातार {n} दिन अभ्यास |
| 8 | {n} days of practice in a row | ਲਗਾਤਾਰ {n} ਦਿਨ ਅਭਿਆਸ | लगातार {n} दिन अभ्यास |
| 9 | . One missed day was forgiven. Two in a row end the streak. | । ਇੱਕ ਖੁੰਝਿਆ ਦਿਨ ਮਾਫ਼ ਕੀਤਾ ਗਿਆ। ਲਗਾਤਾਰ ਦੋ ਦਿਨ ਖੁੰਝਣ ਨਾਲ ਲੜੀ ਟੁੱਟਦੀ ਹੈ। | । एक छूटा दिन माफ़ किया गया। लगातार दो दिन छूटने पर कड़ी टूटती है। |
| 10 | Start here: all steps done | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ: ਸਾਰੇ ਕਦਮ ਪੂਰੇ | यहाँ से शुरू करें: सभी कदम पूरे |
| 11 | Continue: step {n}, {title} | ਜਾਰੀ ਰੱਖੋ: ਕਦਮ {n}, {title} | जारी रखें: कदम {n}, {title} |
| 12 | Start here: step 1 | ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ: ਕਦਮ 1 | यहाँ से शुरू करें: कदम 1 |
| 13 | Play the harmonium | ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ | हारमोनियम बजाएँ |
| 14 | No music knowledge needed. Short numbered steps, one at a time: read, listen, then try. Each step opens when the one before it is done. | ਸੰਗੀਤ ਦੀ ਕੋਈ ਜਾਣਕਾਰੀ ਜ਼ਰੂਰੀ ਨਹੀਂ। ਛੋਟੇ ਗਿਣਤੀ ਵਾਲੇ ਕਦਮ, ਇੱਕ-ਇੱਕ ਕਰਕੇ: ਪੜ੍ਹੋ, ਸੁਣੋ, ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ। ਹਰ ਕਦਮ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਉਸ ਤੋਂ ਪਹਿਲਾ ਕਦਮ ਪੂਰਾ ਹੋ ਜਾਵੇ। | संगीत की कोई जानकारी ज़रूरी नहीं। छोटे क्रमांक वाले कदम, एक-एक करके: पढ़ें, सुनें, फिर कोशिश करें। हर कदम तब खुलता है जब उससे पहले वाला कदम पूरा हो जाए। |
| 15 | Chapter done | ਅਧਿਆਇ ਪੂਰਾ | अध्याय पूरा |
| 16 | Step {n}, {title}. {state} | ਕਦਮ {n}, {title}। {state} | कदम {n}, {title}। {state} |
| 17 | Done. | ਪੂਰਾ ਹੋਇਆ। | पूरा हुआ। |
| 18 | Open. | ਖੁੱਲ੍ਹਾ ਹੈ। | खुला है। |
| 19 | Locked: opens after the step before it. | ਬੰਦ: ਪਹਿਲੇ ਕਦਮ ਤੋਂ ਬਾਅਦ ਖੁੱਲ੍ਹੇਗਾ। | बंद: पिछले कदम के बाद खुलेगा। |
| 20 | Extra practice for {code}: {n} pieces | {code} ਲਈ ਵਾਧੂ ਅਭਿਆਸ: {n} ਰਚਨਾਵਾਂ | {code} के लिए अतिरिक्त अभ्यास: {n} रचनाएँ |
| 21 | Extra practice ({n}) | ਵਾਧੂ ਅਭਿਆਸ ({n}) | अतिरिक्त अभ्यास ({n}) |
| 22 | Shabads | ਸ਼ਬਦ | शबद |
| 23 | {n} shabad with harmonium notes, from a real recording: hear the ragi sing a line, then play it. The app worked the notes out from the singing; it is marked until a teacher has checked it. | ਅਸਲ ਰਿਕਾਰਡਿੰਗ ਤੋਂ {n} ਸ਼ਬਦ, ਹਾਰਮੋਨੀਅਮ ਦੇ ਸੁਰਾਂ ਸਮੇਤ: ਰਾਗੀ ਨੂੰ ਇੱਕ ਪੰਕਤੀ ਗਾਉਂਦੇ ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਐਪ ਨੇ ਗਾਇਨ ਤੋਂ ਸੁਰ ਕੱਢੇ ਹਨ; ਜਦੋਂ ਤੱਕ ਕੋਈ ਉਸਤਾਦ ਜਾਂਚ ਨਹੀਂ ਲੈਂਦਾ, ਇਹ ਨਿਸ਼ਾਨਬੱਧ ਹੈ। | असली रिकॉर्डिंग से {n} शबद, हारमोनियम के सुरों सहित: रागी को एक पंक्ति गाते सुनें, फिर बजाएँ। ऐप ने गायन से सुर निकाले हैं; जब तक कोई उस्ताद जाँच नहीं लेता, यह चिह्नित है। |
| 24 | {n} shabads with harmonium notes, each from a real recording: hear the ragi sing a line, then play it. The app worked the notes out from the singing; each is marked until a teacher has checked it. | ਅਸਲ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ {n} ਸ਼ਬਦ, ਹਾਰਮੋਨੀਅਮ ਦੇ ਸੁਰਾਂ ਸਮੇਤ: ਰਾਗੀ ਨੂੰ ਇੱਕ ਪੰਕਤੀ ਗਾਉਂਦੇ ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਐਪ ਨੇ ਗਾਇਨ ਤੋਂ ਸੁਰ ਕੱਢੇ ਹਨ; ਜਦੋਂ ਤੱਕ ਕੋਈ ਉਸਤਾਦ ਜਾਂਚ ਨਹੀਂ ਲੈਂਦਾ, ਹਰ ਇੱਕ ਨਿਸ਼ਾਨਬੱਧ ਹੈ। | असली रिकॉर्डिंग से {n} शबद, हारमोनियम के सुरों सहित: रागी को एक पंक्ति गाते सुनें, फिर बजाएँ। ऐप ने गायन से सुर निकाले हैं; जब तक कोई उस्ताद जाँच नहीं लेता, हर एक चिह्नित है। |
| 25 | Open the shabads | ਸ਼ਬਦ ਖੋਲ੍ਹੋ | शबद खोलें |
| 26 | What comes next: shabads | ਅੱਗੇ ਕੀ ਹੈ: ਸ਼ਬਦ | आगे क्या है: शबद |
| 27 | After H13 come real shabads, line by line. They cannot be reached right now. Connect to the internet, then tap Try again. | H13 ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ। ਇਸ ਵੇਲੇ ਇਹ ਨਹੀਂ ਮਿਲ ਸਕਦੇ; ਇੰਟਰਨੈੱਟ ਹੋਣ ਤੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | H13 के बाद असली शबद आते हैं, पंक्ति-पंक्ति करके। इस समय ये नहीं मिल सकते; इंटरनेट होने पर फिर कोशिश करें। |
| 28 | After H13 come real shabads, line by line, with notes worked out from recordings in the Library. They appear here once the first recordings have been worked out. Until then, keep up the daily riyaz in H13 and listen closely to kirtan. | H13 ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ, ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ ਕੱਢੇ ਸੁਰਾਂ ਨਾਲ। ਪਹਿਲੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਤਿਆਰ ਹੁੰਦਿਆਂ ਹੀ ਇਹ ਇੱਥੇ ਦਿਸਣਗੇ। ਉਦੋਂ ਤੱਕ H13 ਦਾ ਰੋਜ਼ਾਨਾ ਰਿਆਜ਼ ਜਾਰੀ ਰੱਖੋ ਅਤੇ ਕੀਰਤਨ ਧਿਆਨ ਨਾਲ ਸੁਣੋ। | H13 के बाद असली शबद आते हैं, पंक्ति-पंक्ति करके, लाइब्रेरी की रिकॉर्डिंगों से निकाले सुरों के साथ। पहली रिकॉर्डिंगें तैयार होते ही ये यहाँ दिखेंगे। तब तक H13 का रोज़ाना रियाज़ जारी रखें और कीर्तन ध्यान से सुनें। |
| 29 | After H13 come real shabads, one at a time: the raag's notes, the rahao line, then the other lines, in their taal. Until they are added, keep up the daily riyaz in H13 and listen closely to kirtan. | H13 ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਇੱਕ-ਇੱਕ ਕਰਕੇ: ਰਾਗ ਦੇ ਸੁਰ, ਰਹਾਉ ਦੀ ਪੰਕਤੀ, ਫਿਰ ਬਾਕੀ ਪੰਕਤੀਆਂ, ਉਨ੍ਹਾਂ ਦੀ ਤਾਲ ਵਿੱਚ। ਜਦੋਂ ਤੱਕ ਇਹ ਜੋੜੇ ਨਹੀਂ ਜਾਂਦੇ, H13 ਦਾ ਰੋਜ਼ਾਨਾ ਰਿਆਜ਼ ਜਾਰੀ ਰੱਖੋ ਅਤੇ ਕੀਰਤਨ ਧਿਆਨ ਨਾਲ ਸੁਣੋ। | H13 के बाद असली शबद आते हैं, एक-एक करके: राग के सुर, रहाउ की पंक्ति, फिर बाकी पंक्तियाँ, उनकी ताल में। जब तक ये जोड़े नहीं जाते, H13 का रोज़ाना रियाज़ जारी रखें और कीर्तन ध्यान से सुनें। |
| 30 | Play freely | ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਵਜਾਓ | अपनी मर्ज़ी से बजाएँ |
| 31 | Keys, drone, metronome and recording | ਕੁੰਜੀਆਂ, ਡਰੋਨ, ਮੈਟਰੋਨੋਮ ਅਤੇ ਰਿਕਾਰਡਿੰਗ | कुंजियाँ, ड्रोन, मेट्रोनोम और रिकॉर्डिंग |
| 32 | Exercises and practice melodies | ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਦੀਆਂ ਧੁਨਾਂ | अभ्यास और अभ्यास की धुनें |
| 33 | Exercises and tunes | ਅਭਿਆਸ ਅਤੇ ਧੁਨਾਂ | अभ्यास और धुनें |
| 34 | {a} exercises, {b} practice melodies written for this app | {a} ਅਭਿਆਸ, {b} ਅਭਿਆਸ ਧੁਨਾਂ, ਇਸ ਐਪ ਲਈ ਲਿਖੀਆਂ | {a} अभ्यास, {b} अभ्यास धुनें, इस ऐप के लिए लिखी गईं |
| 35 | {a} exercises, {b} tunes | {a} ਅਭਿਆਸ, {b} ਧੁਨਾਂ | {a} अभ्यास, {b} धुनें |
| 36 | Notation key | ਸੰਕੇਤਾਂ ਦੀ ਕੁੰਜੀ | संकेतों की कुंजी |
| 37 | How sargam is written here | ਇੱਥੇ ਸਰਗਮ ਕਿਵੇਂ ਲਿਖੀ ਜਾਂਦੀ ਹੈ | यहाँ सरगम कैसे लिखी जाती है |
| 38 | Words | ਸ਼ਬਦਾਵਲੀ | शब्दावली |
| 39 | Every music word in plain English | ਹਰ ਸੰਗੀਤ ਸ਼ਬਦ, ਸਾਦੀ ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ | हर संगीत शब्द, सादी अंग्रेज़ी में |
| 40 | Practice what I missed | ਜੋ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ | जो छूटा उसका अभ्यास |
| 41 | {n} note to practise | {n} ਸੁਰ ਦਾ ਅਭਿਆਸ ਕਰਨਾ ਹੈ | {n} सुर का अभ्यास करना है |
| 42 | {n} notes to practise | {n} ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ ਕਰਨਾ ਹੈ | {n} सुरों का अभ्यास करना है |
| 43 | Notes that needed a hint | ਉਹ ਸੁਰ ਜਿਨ੍ਹਾਂ ਲਈ ਸੰਕੇਤ ਚਾਹੀਦਾ ਸੀ | वे सुर जिनके लिए संकेत चाहिए था |
| 44 | Settings | ਸੈਟਿੰਗਾਂ | सेटिंग्स |
| 45 | Learner: {age}. {action} | ਸਿੱਖਣ ਵਾਲਾ: {age}। {action} | सीखने वाला: {age}। {action} |
| 46 | Learner | ਸਿੱਖਣ ਵਾਲਾ | सीखने वाला |
| 47 | {age} (shared with Learn Gurmukhi / Punjabi) | {age} (ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਨਾਲ ਸਾਂਝਾ) | {age} (गुरमुखी / पंजाबी सीखें के साथ साझा) |
| 48 | Close | ਬੰਦ ਕਰੋ | बंद करें |
| 49 | Clear all Learn Harmonium progress on this phone? Start here goes back to step 1. Your recordings and settings are kept. | ਇਸ ਫ਼ੋਨ ਤੋਂ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖਣ ਦੀ ਸਾਰੀ ਤਰੱਕੀ ਮਿਟਾਉਣੀ ਹੈ? "ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ" ਮੁੜ ਕਦਮ 1 ਤੋਂ ਸ਼ੁਰੂ ਹੋਵੇਗਾ। ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਅਤੇ ਸੈਟਿੰਗਾਂ ਰਹਿਣਗੀਆਂ। | इस फ़ोन से हारमोनियम सीखने की सारी प्रगति मिटानी है? "यहाँ से शुरू करें" फिर कदम 1 से शुरू होगा। आपकी रिकॉर्डिंग और सेटिंग्स बनी रहेंगी। |
| 50 | Clear progress | ਤਰੱਕੀ ਮਿਟਾਓ | प्रगति मिटाएँ |
| 51 | Keep it | ਰਹਿਣ ਦਿਓ | रहने दें |
| 52 | Clear my progress | ਮੇਰੀ ਤਰੱਕੀ ਮਿਟਾਓ | मेरी प्रगति मिटाएँ |
| 53 | The sounds are made by the app (synthesised), not recorded from a real harmonium. | ਆਵਾਜ਼ਾਂ ਐਪ ਨੇ ਆਪ ਬਣਾਈਆਂ ਹਨ (ਕਿਰਤਮ), ਕਿਸੇ ਅਸਲ ਹਾਰਮੋਨੀਅਮ ਤੋਂ ਰਿਕਾਰਡ ਨਹੀਂ ਕੀਤੀਆਂ। | आवाज़ें ऐप ने खुद बनाई हैं (कृत्रिम), किसी असली हारमोनियम से रिकॉर्ड नहीं की गईं। |
| 54 | All lessons, exercises and practice melodies were written for Sangat Saathi; none of them is a shabad. | ਸਾਰੇ ਸਬਕ, ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੇ ਗਏ ਹਨ; ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਵੀ ਸ਼ਬਦ ਨਹੀਂ ਹੈ। | सभी पाठ, अभ्यास और अभ्यास धुनें संगत साथी के लिए लिखे गए हैं; इनमें से कोई भी शबद नहीं है। |
| 55 | All lessons and tunes were written for Sangat Saathi. | ਸਾਰੇ ਸਬਕ ਅਤੇ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ। | सभी पाठ और धुनें संगत साथी के लिए लिखी गई हैं। |
| 56 | The shabads are taught from real recordings in the Library. | ਸ਼ਬਦ ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਅਸਲ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ ਸਿਖਾਏ ਜਾਂਦੇ ਹਨ। | शबद लाइब्रेरी की असली रिकॉर्डिंगों से सिखाए जाते हैं। |
| 57 | Listen to me is optional: it uses the microphone only while it is on, works on this phone, and never records or sends anything. | "ਮੈਨੂੰ ਸੁਣੋ" ਵਿਕਲਪਿਕ ਹੈ: ਇਹ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਚਾਲੂ ਹੋਣ ਵੇਲੇ ਵਰਤਦਾ ਹੈ, ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਹੀ ਚੱਲਦਾ ਹੈ, ਅਤੇ ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਜਾਂ ਭੇਜਦਾ ਨਹੀਂ। | "मुझे सुनें" वैकल्पिक है: यह माइक्रोफ़ोन केवल चालू होने पर इस्तेमाल करता है, इसी फ़ोन पर चलता है, और कुछ भी रिकॉर्ड या भेजता नहीं। |

### Home: More ways to practise (8)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | 30-day course | 30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ | 30 दिन का कोर्स |
| 2 | One short lesson a day, one after the other | ਰੋਜ਼ ਇੱਕ ਛੋਟਾ ਸਬਕ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ | रोज़ एक छोटा पाठ, एक के बाद एक |
| 3 | Guided play | ਸੇਧ ਨਾਲ ਵਜਾਉਣਾ | मार्गदर्शन के साथ बजाना |
| 4 | The keys light up and you follow, at a speed you choose | ਕੁੰਜੀਆਂ ਜਗਦੀਆਂ ਹਨ ਅਤੇ ਤੁਸੀਂ ਆਪਣੀ ਚੁਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਪਿੱਛੇ-ਪਿੱਛੇ ਵਜਾਉਂਦੇ ਹੋ | कुंजियाँ जगमगाती हैं और आप अपनी चुनी गति से पीछे-पीछे बजाते हैं |
| 5 | Drone and patterns | ਡਰੋਨ ਅਤੇ ਪੈਟਰਨ | ड्रोन और पैटर्न |
| 6 | Practise patterns over a steady Sa drone | ਸਾ ਦੇ ਇੱਕ ਸਥਿਰ ਡਰੋਨ ਉੱਤੇ ਪੈਟਰਨ ਦਾ ਅਭਿਆਸ ਕਰੋ | सा के एक स्थिर ड्रोन पर पैटर्न का अभ्यास करें |
| 7 | Timing game | ਤਾਲ ਦੀ ਖੇਡ | ताल का खेल |
| 8 | Press each note on the beat and beat your best score | ਹਰ ਸੁਰ ਤਾਲ ਉੱਤੇ ਦਬਾਓ ਅਤੇ ਆਪਣਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ ਪਾਰ ਕਰੋ | हर सुर ताल पर दबाएँ और अपना सबसे अच्छा स्कोर पार करें |

### Tutor tip (home, step and play screens) (25)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Look at each part first, then touch it. There is no hurry. | ਪਹਿਲਾਂ ਹਰ ਹਿੱਸੇ ਨੂੰ ਵੇਖੋ, ਫਿਰ ਛੂਹੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | पहले हर हिस्से को देखें, फिर छुएँ। कोई जल्दी नहीं। |
| 2 | Keep each stroke of the bellows long and even. Short jerky strokes make the sound uneven. | ਧੌਂਕਣੀ ਦਾ ਹਰ ਝੋਂਕਾ ਲੰਮਾ ਅਤੇ ਇੱਕੋ ਜਿਹਾ ਰੱਖੋ। ਛੋਟੇ ਝਟਕਿਆਂ ਨਾਲ ਆਵਾਜ਼ ਅਸਾਵੀਂ ਹੋ ਜਾਂਦੀ ਹੈ। | धौंकनी का हर झोंका लंबा और एक-सा रखें। छोटे झटकों से आवाज़ असमान हो जाती है। |
| 3 | Sa is the white key just left of the group of two black keys. Press it again and again until your finger finds it without looking. | ਸਾ ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੇ ਜੋੜੇ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਇਸ ਨੂੰ ਵਾਰ-ਵਾਰ ਦਬਾਓ, ਜਦੋਂ ਤੱਕ ਤੁਹਾਡੀ ਉਂਗਲ ਬਿਨਾਂ ਵੇਖੇ ਇਸ ਨੂੰ ਲੱਭ ਨਾ ਲਵੇ। | सा दो काली कुंजियों के जोड़े के ठीक बाईं ओर वाली सफ़ेद कुंजी है। इसे बार-बार दबाएँ, जब तक आपकी उँगली बिना देखे इसे ढूँढ़ न ले। |
| 4 | Say each note out loud as you press it: Sa, Re, Ga. Saying and pressing together helps you remember. | ਹਰ ਸੁਰ ਨੂੰ ਦਬਾਉਂਦੇ ਸਮੇਂ ਉੱਚੀ ਬੋਲੋ: ਸਾ, ਰੇ, ਗਾ। ਬੋਲਣ ਅਤੇ ਦਬਾਉਣ ਨਾਲ ਇਕੱਠੇ ਯਾਦ ਰੱਖਣਾ ਸੌਖਾ ਹੁੰਦਾ ਹੈ। | हर सुर को दबाते समय ज़ोर से बोलें: सा, रे, ग। बोलने और दबाने से एक साथ याद रखना आसान होता है। |
| 5 | A komal note is the black key just before its white key. Tivra Ma is the black key just after Ma. | ਕੋਮਲ ਸੁਰ ਆਪਣੀ ਚਿੱਟੀ ਕੁੰਜੀ ਤੋਂ ਠੀਕ ਪਹਿਲਾਂ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ। ਤੀਵ੍ਰ ਮਾ, ਮਾ ਤੋਂ ਠੀਕ ਬਾਅਦ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ। | कोमल सुर अपनी सफ़ेद कुंजी से ठीक पहले की काली कुंजी है। तीव्र म, म के ठीक बाद की काली कुंजी है। |
| 6 | Going up (aroh) and coming down (avroh) should sound equally even. Count a steady beat in your head. | ਚੜ੍ਹਦੇ (ਆਰੋਹ) ਅਤੇ ਉਤਰਦੇ (ਅਵਰੋਹ) ਸਮੇਂ ਆਵਾਜ਼ ਇੱਕੋ ਜਿੰਨੀ ਸਾਵੀਂ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ। ਮਨ ਵਿੱਚ ਇੱਕ ਸਥਿਰ ਤਾਲ ਗਿਣੋ। | ऊपर जाते (आरोह) और नीचे आते (अवरोह) समय आवाज़ एक-जैसी सधी होनी चाहिए। मन में एक स्थिर ताल गिनें। |
| 7 | One finger for each key: thumb is 1, little finger is 5. Move your whole hand only at the end of a pattern. | ਹਰ ਕੁੰਜੀ ਲਈ ਇੱਕ ਉਂਗਲ: ਅੰਗੂਠਾ 1 ਹੈ, ਛੋਟੀ ਉਂਗਲ 5 ਹੈ। ਪੂਰਾ ਹੱਥ ਸਿਰਫ਼ ਪੈਟਰਨ ਦੇ ਅੰਤ ਵਿੱਚ ਹਿਲਾਓ। | हर कुंजी के लिए एक उँगली: अँगूठा 1 है, सबसे छोटी उँगली 5 है। पूरा हाथ केवल पैटर्न के अंत में हिलाएँ। |
| 8 | Listen to the drone first. When your note matches Sa it sounds calm and still. | ਪਹਿਲਾਂ ਡਰੋਨ ਨੂੰ ਸੁਣੋ। ਜਦੋਂ ਤੁਹਾਡਾ ਸੁਰ ਸਾ ਨਾਲ ਮਿਲਦਾ ਹੈ ਤਾਂ ਆਵਾਜ਼ ਸ਼ਾਂਤ ਅਤੇ ਠਹਿਰੀ ਹੋਈ ਲੱਗਦੀ ਹੈ। | पहले ड्रोन को सुनें। जब आपका सुर सा से मिलता है तो आवाज़ शांत और ठहरी हुई लगती है। |
| 9 | Count out loud: 1 2 3 4. A slow, steady beat is better than a fast, uneven one. | ਉੱਚੀ ਗਿਣੋ: 1 2 3 4। ਹੌਲੀ ਅਤੇ ਸਥਿਰ ਤਾਲ, ਤੇਜ਼ ਪਰ ਅਸਾਵੀਂ ਤਾਲ ਨਾਲੋਂ ਚੰਗੀ ਹੈ। | ज़ोर से गिनें: 1 2 3 4। धीमी और स्थिर ताल, तेज़ पर असमान ताल से बेहतर है। |
| 10 | Read one note at a time, and look ahead to the next while you press the one you are on. | ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਸੁਰ ਪੜ੍ਹੋ, ਅਤੇ ਮੌਜੂਦਾ ਸੁਰ ਦਬਾਉਂਦੇ ਸਮੇਂ ਅਗਲੇ ਸੁਰ ਵੱਲ ਵੇਖ ਲਵੋ। | एक बार में एक सुर पढ़ें, और जिस सुर पर हैं उसे दबाते समय अगले सुर पर नज़र रखें। |
| 11 | Keep your hands going on every beat of the taal, even where the keys are quiet. | ਤਾਲ ਦੀ ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਆਪਣੇ ਹੱਥ ਚਲਦੇ ਰੱਖੋ, ਭਾਵੇਂ ਕੁੰਜੀਆਂ ਚੁੱਪ ਹੋਣ। | ताल की हर मात्रा पर अपने हाथ चलते रखें, चाहे कुंजियाँ चुप हों। |
| 12 | Find a Sa that is comfortable for your own voice: sing it low and easy, then set the Sa selector to match. | ਆਪਣੀ ਆਵਾਜ਼ ਲਈ ਸੌਖਾ ਸਾ ਲੱਭੋ: ਇਸ ਨੂੰ ਹੌਲੀ ਅਤੇ ਸੌਖੇ ਢੰਗ ਨਾਲ ਗਾਓ, ਫਿਰ ਸਾ ਚੁਣਨ ਵਾਲੇ ਨੂੰ ਉਸੇ ਅਨੁਸਾਰ ਕਰੋ। | अपनी आवाज़ के लिए आरामदायक सा ढूँढें: इसे धीमे और आराम से गाएँ, फिर सा चुनने वाले को उसी के अनुसार रखें। |
| 13 | A few minutes of the same riyaz every day, played slowly, is worth more than one long hour. | ਹਰ ਰੋਜ਼ ਕੁਝ ਮਿੰਟ ਉਹੀ ਰਿਆਜ਼, ਹੌਲੀ ਵਜਾ ਕੇ, ਇੱਕ ਲੰਮੇ ਘੰਟੇ ਨਾਲੋਂ ਵੱਧ ਕੀਮਤੀ ਹੈ। | हर दिन कुछ मिनट वही रियाज़, धीरे बजाकर, एक लंबे घंटे से अधिक मूल्यवान है। |
| 14 | Press with one finger at a time, and lift it fully before the next press. | ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਉਂਗਲ ਨਾਲ ਦਬਾਓ, ਅਤੇ ਅਗਲੀ ਵਾਰ ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇਸ ਨੂੰ ਪੂਰੀ ਤਰ੍ਹਾਂ ਚੁੱਕੋ। | एक बार में एक उँगली से दबाएँ, और अगली बार दबाने से पहले उसे पूरी तरह उठाएँ। |
| 15 | The same note higher or lower: the black keys repeat in twos and threes, so Sa is always just left of a group of two. | ਉਹੀ ਸੁਰ ਉੱਚਾ ਜਾਂ ਨੀਵਾਂ: ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੋ-ਦੋ ਅਤੇ ਤਿੰਨ-ਤਿੰਨ ਦੇ ਜੋੜਿਆਂ ਵਿੱਚ ਦੁਹਰਾਈਆਂ ਜਾਂਦੀਆਂ ਹਨ, ਇਸ ਲਈ ਸਾ ਹਮੇਸ਼ਾ ਦੋ ਦੇ ਜੋੜੇ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਹੁੰਦਾ ਹੈ। | वही सुर ऊँचा या नीचा: काली कुंजियाँ दो और तीन के समूहों में दोहराई जाती हैं, इसलिए सा हमेशा दो के समूह के ठीक बाईं ओर होता है। |
| 16 | Give every note the same length, and make sure the last note rings as long as the first. | ਹਰ ਸੁਰ ਨੂੰ ਇੱਕੋ ਜਿੰਨੀ ਲੰਬਾਈ ਦਿਓ, ਅਤੇ ਧਿਆਨ ਰੱਖੋ ਕਿ ਆਖ਼ਰੀ ਸੁਰ ਵੀ ਪਹਿਲੇ ਜਿੰਨਾ ਹੀ ਵੱਜੇ। | हर सुर को बराबर लंबाई दें, और ध्यान रखें कि आख़िरी सुर भी पहले जितना ही बजे। |
| 17 | An alankar is one small pattern moved up the scale. Play the first pattern slowly until it is even, then let the same shape climb. | ਅਲੰਕਾਰ ਇੱਕ ਛੋਟਾ ਪੈਟਰਨ ਹੈ ਜੋ ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਉੱਤੇ ਚੜ੍ਹਦਾ ਜਾਂਦਾ ਹੈ। ਪਹਿਲਾ ਪੈਟਰਨ ਹੌਲੀ ਵਜਾਓ ਜਦੋਂ ਤੱਕ ਉਹ ਸਾਵਾਂ ਨਾ ਹੋ ਜਾਵੇ, ਫਿਰ ਉਸੇ ਰੂਪ ਨੂੰ ਉੱਪਰ ਚੜ੍ਹਨ ਦਿਓ। | अलंकार एक छोटा पैटर्न है जो सुरों की सीढ़ी पर ऊपर चढ़ता जाता है। पहला पैटर्न तब तक धीमे बजाएँ जब तक वह सधा हुआ न हो जाए, फिर उसी आकार को ऊपर चढ़ने दें। |
| 18 | Read the whole line before you press. Each letter is a note, and a dash holds the note before it. | ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਪੂਰੀ ਸਤਰ ਪੜ੍ਹੋ। ਹਰ ਅੱਖਰ ਇੱਕ ਸੁਰ ਹੈ, ਅਤੇ ਡੈਸ਼ ਪਿਛਲੇ ਸੁਰ ਨੂੰ ਰੋਕੀ ਰੱਖਦਾ ਹੈ। | दबाने से पहले पूरी पंक्ति पढ़ें। हर अक्षर एक सुर है, और डैश पिछले सुर को रोके रखता है। |
| 19 | Tap the beat with your foot or hand before you start, and keep it the same all the way through. | ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਪੈਰ ਜਾਂ ਹੱਥ ਨਾਲ ਤਾਲ ਦਿਓ, ਅਤੇ ਇਸ ਨੂੰ ਅੰਤ ਤੱਕ ਇੱਕੋ ਜਿਹਾ ਰੱਖੋ। | शुरू करने से पहले पैर या हाथ से ताल दें, और उसे अंत तक एक-सा रखें। |
| 20 | Sing the note quietly first, then press the key and listen to check that they match. | ਪਹਿਲਾਂ ਸੁਰ ਨੂੰ ਹੌਲੀ ਗਾਓ, ਫਿਰ ਕੁੰਜੀ ਦਬਾਓ ਅਤੇ ਸੁਣ ਕੇ ਵੇਖੋ ਕਿ ਦੋਵੇਂ ਮਿਲਦੇ ਹਨ ਜਾਂ ਨਹੀਂ। | पहले सुर को धीमे गाएँ, फिर कुंजी दबाएँ और सुनकर देखें कि दोनों मिलते हैं या नहीं। |
| 21 | Many slips are fine. Choose Waiting mode: the light waits for you and there is no clock. | ਕਈ ਗ਼ਲਤੀਆਂ ਹੋਣਾ ਠੀਕ ਹੈ। ਉਡੀਕ ਮੋਡ ਚੁਣੋ: ਰੌਸ਼ਨੀ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ ਅਤੇ ਕੋਈ ਘੜੀ ਨਹੀਂ ਚੱਲਦੀ। | कई गलतियाँ होना ठीक है। प्रतीक्षा मोड चुनें: रोशनी आपकी प्रतीक्षा करती है और कोई घड़ी नहीं चलती। |
| 22 | Hold one note against the drone and listen for the beating to slow down and disappear. That is when you are in tune with Sa. | ਡਰੋਨ ਦੇ ਨਾਲ ਇੱਕ ਸੁਰ ਟਿਕਾ ਕੇ ਰੱਖੋ ਅਤੇ ਸੁਣੋ ਕਿ ਥਰਥਰਾਹਟ ਹੌਲੀ ਹੋ ਕੇ ਮੁੱਕ ਜਾਵੇ। ਉਦੋਂ ਤੁਸੀਂ ਸਾ ਨਾਲ ਸੁਰ ਵਿੱਚ ਹੁੰਦੇ ਹੋ। | ड्रोन के साथ एक सुर टिकाकर रखें और सुनें कि थरथराहट धीमी होकर ख़त्म हो जाए। तब आप सा के साथ सुर में होते हैं। |
| 23 | Aim to be steady, not fast. Press each note on the beat, and let the next beat come to you. | ਤੇਜ਼ ਨਹੀਂ, ਸਥਿਰ ਰਹਿਣ ਦਾ ਯਤਨ ਕਰੋ। ਹਰ ਸੁਰ ਤਾਲ ਉੱਤੇ ਦਬਾਓ, ਅਤੇ ਅਗਲੀ ਤਾਲ ਨੂੰ ਆਪਣੇ ਆਪ ਆਉਣ ਦਿਓ। | तेज़ नहीं, स्थिर रहने का प्रयास करें। हर सुर ताल पर दबाएँ, और अगली ताल को अपने आप आने दें। |
| 24 | {name} ({octave}) is the note you have missed most, {count} times. Open Practice what I missed for a short round on it. | {name} ({octave}) ਉਹ ਸੁਰ ਹੈ ਜੋ ਤੁਹਾਡੇ ਤੋਂ ਸਭ ਤੋਂ ਵੱਧ, {count} ਵਾਰ, ਖੁੰਝਿਆ ਹੈ। ਇਸ ਉੱਤੇ ਛੋਟੇ ਦੌਰ ਲਈ "ਜੋ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ" ਖੋਲ੍ਹੋ। | {name} ({octave}) वह सुर है जो आपसे सबसे ज़्यादा, {count} बार, छूटा है। उस पर छोटे दौर के लिए "जो छूटा उसका अभ्यास" खोलें। |
| 25 | A few quiet minutes today is enough. Little and often works best. | ਅੱਜ ਕੁਝ ਸ਼ਾਂਤ ਮਿੰਟ ਹੀ ਕਾਫ਼ੀ ਹਨ। ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | आज कुछ शांत मिनट ही काफ़ी हैं। थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। |

### Tutor tip: octave names (4)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | low octave | ਨੀਵਾਂ ਸਪਤਕ | निचला सप्तक |
| 2 | middle octave | ਵਿਚਕਾਰਲਾ ਸਪਤਕ | मध्य सप्तक |
| 3 | high octave | ਉੱਚਾ ਸਪਤਕ | ऊँचा सप्तक |
| 4 | top octave | ਸਭ ਤੋਂ ਉੱਚਾ ਸਪਤਕ | सबसे ऊँचा सप्तक |

<!-- tutor-native-list:start -->
## Harmonium tutor (`feat_harm_tutor`): Punjabi and Hindi drafts

Every Punjabi (Gurmukhi) and Hindi line below is a **new draft written by the app's developers and not yet read by a
native speaker**. They show only while `feat_harm_tutor` and `feat_chrome_i18n` are `on` and the app language is
Punjabi or Hindi. With either switch off, or in English, the tutor reads exactly as before.

- Source: `src/harmonium/tutor/strings.ts` (screens and the fifteen levels) and `src/harmonium/tutor/say.ts` (the coach).
  The English sentence is the key; change only the `pa` and `hi` text, and keep every `{name}` placeholder as written.
- Teaching and screen words only. **There is no Gurbani in this list.** The two practice melodies are exercises written
  for this app, not shabads.
- Words that need a harmonium teacher as well as a native reader: the note names, the octave names (low, middle, high,
  top: ਸਪਤਕ / सप्तक), the finger names, "bellows", and the way the coach says where a key is.
- New words to decide: level ਪੱਧਰ / स्तर, slip ਭੁੱਲ / चूक, weak notes ਕਮਜ਼ੋਰ ਸੁਰ / कमज़ोर सुर, click ਕਲਿੱਕ / क्लिक,
  tutor ਸਿਖਾਂਦਰੂ / शिक्षक. Key, note, bellows and beat are the same words as Learn Harmonium home above.
- The coach says numbers and note names inside sentences (for example "Press Ga (middle octave)."). Those sentences are
  built from the pieces in `say.ts` (the note names, octaves, fingers, left and right, counts), so reading the whole
  sentences in the second table also checks the pieces.

### Tutor screens and levels (116)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Harmonium tutor | ਹਾਰਮੋਨੀਅਮ ਸਿਖਾਂਦਰੂ | हारमोनियम शिक्षक |
| 2 | The harmonium tutor is not switched on. | ਹਾਰਮੋਨੀਅਮ ਸਿਖਾਂਦਰੂ ਚਾਲੂ ਨਹੀਂ ਹੈ। | हारमोनियम शिक्षक चालू नहीं है। |
| 3 | Learn the keys the way a typing tutor teaches letters: the next key glows, with the finger to use. Right notes and a steady pace matter more than speed. It works without the internet. | ਕੁੰਜੀਆਂ ਉਵੇਂ ਸਿੱਖੋ ਜਿਵੇਂ ਟਾਈਪਿੰਗ ਸਿਖਾਉਣ ਵਾਲਾ ਅੱਖਰ ਸਿਖਾਉਂਦਾ ਹੈ: ਅਗਲੀ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ, ਨਾਲ ਹੀ ਵਰਤਣ ਵਾਲੀ ਉਂਗਲ ਵੀ। ਸਹੀ ਸੁਰ ਅਤੇ ਸਥਿਰ ਚਾਲ ਰਫ਼ਤਾਰ ਨਾਲੋਂ ਵੱਧ ਮਾਇਨੇ ਰੱਖਦੇ ਹਨ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਚੱਲਦਾ ਹੈ। | कुंजियाँ वैसे सीखें जैसे टाइपिंग सिखाने वाला अक्षर सिखाता है: अगली कुंजी चमकती है, साथ में इस्तेमाल करने वाली उँगली भी। सही सुर और स्थिर चाल गति से ज़्यादा मायने रखते हैं। यह इंटरनेट के बिना चलता है। |
| 4 | Your progress | ਤੁਹਾਡੀ ਤਰੱਕੀ | आपकी प्रगति |
| 5 | {passed} of {total} levels passed | {total} ਵਿੱਚੋਂ {passed} ਪੱਧਰ ਪਾਸ | {total} में से {passed} स्तर पास |
| 6 | All levels passed: play level {n} again | ਸਾਰੇ ਪੱਧਰ ਪਾਸ: ਪੱਧਰ {n} ਫਿਰ ਵਜਾਓ | सभी स्तर पास: स्तर {n} फिर बजाएँ |
| 7 | Continue: level {n}, {title} | ਜਾਰੀ ਰੱਖੋ: ਪੱਧਰ {n}, {title} | जारी रखें: स्तर {n}, {title} |
| 8 | Start: level {n}, {title} | ਸ਼ੁਰੂ ਕਰੋ: ਪੱਧਰ {n}, {title} | शुरू करें: स्तर {n}, {title} |
| 9 | Practise my weak notes | ਮੇਰੇ ਕਮਜ਼ੋਰ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ | मेरे कमज़ोर सुरों का अभ्यास |
| 10 | Notes you missed come back here, each between steady neighbours, until you play them right. | ਜਿਹੜੇ ਸੁਰ ਤੁਹਾਥੋਂ ਖੁੰਝੇ, ਉਹ ਇੱਥੇ ਮੁੜ ਆਉਂਦੇ ਹਨ, ਹਰ ਇੱਕ ਪੱਕੇ ਗੁਆਂਢੀ ਸੁਰਾਂ ਦੇ ਵਿਚਕਾਰ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਸਹੀ ਨਾ ਵਜਾ ਲਵੋ। | जो सुर आपसे छूटे, वे यहाँ लौट आते हैं, हर एक जाने-पहचाने पड़ोसी सुरों के बीच, जब तक आप उन्हें सही न बजा लें। |
| 11 | Levels | ਪੱਧਰ | स्तर |
| 12 | Each level opens when the one before it is passed. Passed levels can be played again any time. | ਹਰ ਪੱਧਰ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਉਸ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲਾ ਪਾਸ ਹੋ ਜਾਵੇ। ਪਾਸ ਕੀਤੇ ਪੱਧਰ ਕਦੇ ਵੀ ਫਿਰ ਵਜਾਏ ਜਾ ਸਕਦੇ ਹਨ। | हर स्तर तब खुलता है जब उससे पहले वाला पास हो जाए। पास किए स्तर कभी भी फिर बजाए जा सकते हैं। |
| 13 | 1 try | 1 ਕੋਸ਼ਿਸ਼ | 1 प्रयास |
| 14 | {n} tries | {n} ਕੋਸ਼ਿਸ਼ਾਂ | {n} प्रयास |
| 15 | Passed. Best {accuracy}% right, {speed} notes a minute, {tries}. | ਪਾਸ। ਸਭ ਤੋਂ ਵਧੀਆ: {accuracy}% ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ {speed} ਸੁਰ, {tries}। | पास। सबसे अच्छा: {accuracy}% सही, एक मिनट में {speed} सुर, {tries}। |
| 16 | Passed. Best {accuracy}% right, {tries}. | ਪਾਸ। ਸਭ ਤੋਂ ਵਧੀਆ: {accuracy}% ਸਹੀ, {tries}। | पास। सबसे अच्छा: {accuracy}% सही, {tries}। |
| 17 | Locked: pass level {n} first. | ਬੰਦ: ਪਹਿਲਾਂ ਪੱਧਰ {n} ਪਾਸ ਕਰੋ। | बंद: पहले स्तर {n} पास करें। |
| 18 | Not passed yet. Best {accuracy}% right, {tries}. | ਅਜੇ ਪਾਸ ਨਹੀਂ। ਸਭ ਤੋਂ ਵਧੀਆ: {accuracy}% ਸਹੀ, {tries}। | अभी पास नहीं। सबसे अच्छा: {accuracy}% सही, {tries}। |
| 19 | Open. | ਖੁੱਲ੍ਹਾ। | खुला। |
| 20 | Level {n}, {title}. {state} | ਪੱਧਰ {n}, {title}। {state} | स्तर {n}, {title}। {state} |
| 21 | Clear the tutor's levels, best marks and weak notes on this phone? Level 1 is the only one open after that. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਸਿਖਾਂਦਰੂ ਦੇ ਪੱਧਰ, ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ ਅਤੇ ਕਮਜ਼ੋਰ ਸੁਰ ਮਿਟਾਉਣੇ ਹਨ? ਉਸ ਤੋਂ ਬਾਅਦ ਸਿਰਫ਼ ਪੱਧਰ 1 ਖੁੱਲ੍ਹਾ ਰਹੇਗਾ। | क्या इस फ़ोन से शिक्षक के स्तर, सबसे अच्छे अंक और कमज़ोर सुर मिटाने हैं? उसके बाद केवल स्तर 1 खुला रहेगा। |
| 22 | Clear tutor progress | ਸਿਖਾਂਦਰੂ ਦੀ ਤਰੱਕੀ ਮਿਟਾਓ | शिक्षक की प्रगति मिटाएँ |
| 23 | Keep it | ਰੱਖੋ | रखें |
| 24 | Clear my tutor progress | ਮੇਰੀ ਸਿਖਾਂਦਰੂ ਤਰੱਕੀ ਮਿਟਾਓ | मेरी शिक्षक प्रगति मिटाएँ |
| 25 | Your levels and marks are kept on this phone only. The finger numbers are a plan for the right hand and have not been checked by a teacher yet. The two practice melodies were written for Sangat Saathi; they are exercises, not shabads. | ਤੁਹਾਡੇ ਪੱਧਰ ਅਤੇ ਅੰਕ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੇ ਜਾਂਦੇ ਹਨ। ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ ਸੱਜੇ ਹੱਥ ਲਈ ਇੱਕ ਯੋਜਨਾ ਹਨ ਅਤੇ ਅਜੇ ਕਿਸੇ ਉਸਤਾਦ ਨੇ ਨਹੀਂ ਜਾਂਚੇ। ਅਭਿਆਸ ਦੀਆਂ ਦੋ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ; ਇਹ ਅਭਿਆਸ ਹਨ, ਸ਼ਬਦ ਨਹੀਂ। | आपके स्तर और अंक केवल इसी फ़ोन में रखे जाते हैं। उँगलियों के नंबर दाएँ हाथ के लिए एक योजना हैं और अभी किसी उस्ताद ने नहीं जाँचे। अभ्यास की दो धुनें संगत साथी के लिए लिखी गई हैं; ये अभ्यास हैं, शब्द नहीं। |
| 26 | This level is not available. | ਇਹ ਪੱਧਰ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। | यह स्तर उपलब्ध नहीं है। |
| 27 | Back to the levels | ਪੱਧਰਾਂ ਵੱਲ ਵਾਪਸ | स्तरों पर वापस |
| 28 | Level {n} is locked. Pass level {m} first. | ਪੱਧਰ {n} ਬੰਦ ਹੈ। ਪਹਿਲਾਂ ਪੱਧਰ {m} ਪਾਸ ਕਰੋ। | स्तर {n} बंद है। पहले स्तर {m} पास करें। |
| 29 | none yet | ਅਜੇ ਕੋਈ ਨਹੀਂ | अभी कोई नहीं |
| 30 | Practise weak notes | ਕਮਜ਼ੋਰ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ | कमज़ोर सुरों का अभ्यास |
| 31 | Level {n} | ਪੱਧਰ {n} | स्तर {n} |
| 32 | Level {n}: {title} | ਪੱਧਰ {n}: {title} | स्तर {n}: {title} |
| 33 | The notes you missed, each between steady neighbours. Press the key that glows. | ਜਿਹੜੇ ਸੁਰ ਤੁਹਾਥੋਂ ਖੁੰਝੇ, ਹਰ ਇੱਕ ਪੱਕੇ ਗੁਆਂਢੀ ਸੁਰਾਂ ਦੇ ਵਿਚਕਾਰ। ਜਿਹੜੀ ਕੁੰਜੀ ਚਮਕੇ, ਉਹ ਦਬਾਓ। | जो सुर आपसे छूटे, हर एक जाने-पहचाने पड़ोसी सुरों के बीच। जो कुंजी चमके, उसे दबाएँ। |
| 34 | Four clicks first, then begin: one note on each click, at {bpm} beats a minute. | ਪਹਿਲਾਂ ਚਾਰ ਕਲਿੱਕ, ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ: ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ {bpm} ਤਾਲਾਂ ਦੀ ਚਾਲ ਨਾਲ। | पहले चार क्लिक, फिर शुरू करें: हर क्लिक पर एक सुर, एक मिनट में {bpm} ताल की चाल से। |
| 35 | The tutor waits for every key. There is no hurry. | ਸਿਖਾਂਦਰੂ ਹਰ ਕੁੰਜੀ ਦੀ ਉਡੀਕ ਕਰਦਾ ਹੈ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | शिक्षक हर कुंजी का इंतज़ार करता है। कोई जल्दी नहीं। |
| 36 | To pass: {accuracy}% of presses right. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ। | पास होने के लिए: {accuracy}% दबाव सही। |
| 37 | To pass: {accuracy}% of presses right, about {speed} notes a minute. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਲਗਭਗ {speed} ਸੁਰ। | पास होने के लिए: {accuracy}% दबाव सही, एक मिनट में लगभग {speed} सुर। |
| 38 | To pass: {accuracy}% of presses right, most notes on the beat. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਜ਼ਿਆਦਾਤਰ ਸੁਰ ਤਾਲ ਉੱਤੇ। | पास होने के लिए: {accuracy}% दबाव सही, ज़्यादातर सुर ताल पर। |
| 39 | To pass: {accuracy}% of presses right, about {speed} notes a minute, most notes on the beat. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਲਗਭਗ {speed} ਸੁਰ, ਜ਼ਿਆਦਾਤਰ ਸੁਰ ਤਾਲ ਉੱਤੇ। | पास होने के लिए: {accuracy}% दबाव सही, एक मिनट में लगभग {speed} सुर, ज़्यादातर सुर ताल पर। |
| 40 | No weak notes to practise now: every note you missed has since been played right. | ਹੁਣ ਅਭਿਆਸ ਲਈ ਕੋਈ ਕਮਜ਼ੋਰ ਸੁਰ ਨਹੀਂ: ਜਿਹੜਾ ਵੀ ਸੁਰ ਖੁੰਝਿਆ ਸੀ, ਉਹ ਬਾਅਦ ਵਿੱਚ ਸਹੀ ਵਜਾ ਲਿਆ ਗਿਆ ਹੈ। | अभी अभ्यास के लिए कोई कमज़ोर सुर नहीं: जो भी सुर छूटा था, वह बाद में सही बजा लिया गया है। |
| 41 | Start practice | ਅਭਿਆਸ ਸ਼ੁਰੂ ਕਰੋ | अभ्यास शुरू करें |
| 42 | Start | ਸ਼ੁਰੂ ਕਰੋ | शुरू करें |
| 43 | Listen to the clicks: {n} of {total} | ਕਲਿੱਕ ਸੁਣੋ: {total} ਵਿੱਚੋਂ {n} | क्लिक सुनें: {total} में से {n} |
| 44 | Note {n} of {total} | {total} ਵਿੱਚੋਂ ਸੁਰ {n} | {total} में से सुर {n} |
| 45 | Note {n} of {total}, on the click | {total} ਵਿੱਚੋਂ ਸੁਰ {n}, ਕਲਿੱਕ ਉੱਤੇ | {total} में से सुर {n}, क्लिक पर |
| 46 | Not that one. | ਇਹ ਨਹੀਂ। | यह नहीं। |
| 47 | Accuracy | ਸ਼ੁੱਧਤਾ | सटीकता |
| 48 | Notes a minute | ਸੁਰ ਪ੍ਰਤੀ ਮਿੰਟ | सुर प्रति मिनट |
| 49 | Slips | ਭੁੱਲਾਂ | चूकें |
| 50 | On the beat | ਤਾਲ ਉੱਤੇ | ताल पर |
| 51 | Stop and start again | ਰੋਕੋ ਅਤੇ ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ | रोकें और फिर शुरू करें |
| 52 | Practice round finished | ਅਭਿਆਸ ਦਾ ਗੇੜ ਪੂਰਾ | अभ्यास का दौर पूरा |
| 53 | Level {n} passed | ਪੱਧਰ {n} ਪਾਸ | स्तर {n} पास |
| 54 | Not passed yet: try once more | ਅਜੇ ਪਾਸ ਨਹੀਂ: ਇੱਕ ਵਾਰ ਹੋਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ | अभी पास नहीं: एक बार और प्रयास करें |
| 55 | Notes played right here come off your weak list. Notes missed stay on it. | ਇੱਥੇ ਸਹੀ ਵਜਾਏ ਸੁਰ ਤੁਹਾਡੀ ਕਮਜ਼ੋਰ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟ ਜਾਂਦੇ ਹਨ। ਖੁੰਝੇ ਸੁਰ ਉਸ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ। | यहाँ सही बजाए सुर आपकी कमज़ोर सूची से हट जाते हैं। छूटे सुर उसमें रहते हैं। |
| 56 | Level {n} is open: {title}. | ਪੱਧਰ {n} ਖੁੱਲ੍ਹ ਗਿਆ ਹੈ: {title}। | स्तर {n} खुल गया है: {title}। |
| 57 | Notes right | ਸਹੀ ਸੁਰ | सही सुर |
| 58 | Time per note | ਹਰ ਸੁਰ ਦਾ ਸਮਾਂ | हर सुर का समय |
| 59 | {s} s | {s} ਸਕਿੰਟ | {s} सेकंड |
| 60 | Notes to work on | ਜਿਨ੍ਹਾਂ ਸੁਰਾਂ ਉੱਤੇ ਮਿਹਨਤ ਕਰਨੀ ਹੈ | जिन सुरों पर मेहनत करनी है |
| 61 | missed | ਖੁੰਝਿਆ | छूटा |
| 62 | slow | ਹੌਲੀ | धीमा |
| 63 | missed and slow | ਖੁੰਝਿਆ ਅਤੇ ਹੌਲੀ | छूटा और धीमा |
| 64 | ({n} slip) | ({n} ਭੁੱਲ) | ({n} चूक) |
| 65 | ({n} slips) | ({n} ਭੁੱਲਾਂ) | ({n} चूकें) |
| 66 | {s} s a note | ਹਰ ਸੁਰ {s} ਸਕਿੰਟ | हर सुर {s} सेकंड |
| 67 | Next: level {n}, {title} | ਅਗਲਾ: ਪੱਧਰ {n}, {title} | अगला: स्तर {n}, {title} |
| 68 | Your weak list is clear for the levels up to this one. | ਇਸ ਪੱਧਰ ਤੱਕ ਤੁਹਾਡੀ ਕਮਜ਼ੋਰ ਸੂਚੀ ਖ਼ਾਲੀ ਹੈ। | इस स्तर तक आपकी कमज़ोर सूची ख़ाली है। |
| 69 | Practise again | ਫਿਰ ਅਭਿਆਸ ਕਰੋ | फिर अभ्यास करें |
| 70 | Play this level again | ਇਹ ਪੱਧਰ ਫਿਰ ਵਜਾਓ | यह स्तर फिर बजाएँ |
| 71 | Try again | ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ | फिर प्रयास करें |
| 72 | Your first note: Sa | ਤੁਹਾਡਾ ਪਹਿਲਾ ਸੁਰ: ਸਾ | आपका पहला सुर: सा |
| 73 | Find middle Sa and press it eight times, calmly. | ਵਿਚਕਾਰਲਾ ਸਾ ਲੱਭੋ ਅਤੇ ਇਸ ਨੂੰ ਅੱਠ ਵਾਰ ਸ਼ਾਂਤੀ ਨਾਲ ਦਬਾਓ। | मध्य सा ढूँढ़ें और उसे आठ बार शांति से दबाएँ। |
| 74 | Rest your right thumb on Sa. Keep the bellows moving gently with your left hand. | ਆਪਣਾ ਸੱਜਾ ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ ਟਿਕਾਓ। ਖੱਬੇ ਹੱਥ ਨਾਲ ਧੌਂਕਣੀ ਹੌਲੀ-ਹੌਲੀ ਚਲਦੀ ਰੱਖੋ। | अपना दायाँ अँगूठा सा पर टिकाएँ। बाएँ हाथ से धौंकनी धीरे-धीरे चलती रखें। |
| 75 | Sa and Re | ਸਾ ਅਤੇ ਰੇ | सा और रे |
| 76 | Re is the next white key to the right of Sa. Move between the two. | ਰੇ ਸਾ ਦੇ ਸੱਜੇ ਪਾਸੇ ਅਗਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਦੋਵਾਂ ਵਿਚਕਾਰ ਆਓ-ਜਾਓ। | रे सा के दाईं ओर की अगली सफ़ेद कुंजी है। दोनों के बीच आते-जाते रहें। |
| 77 | Thumb on Sa, index finger on Re. Let the fingers stay curved. | ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ, ਪਹਿਲੀ ਉਂਗਲ ਰੇ ਉੱਤੇ। ਉਂਗਲਾਂ ਮੁੜੀਆਂ ਰਹਿਣ ਦਿਓ। | अँगूठा सा पर, तर्जनी रे पर। उँगलियाँ मुड़ी रहने दें। |
| 78 | Ga joins | ਗਾ ਜੁੜਦਾ ਹੈ | ग जुड़ता है |
| 79 | Ga is one white key to the right of Re. | ਗਾ ਰੇ ਦੇ ਸੱਜੇ ਪਾਸੇ ਇੱਕ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | ग रे के दाईं ओर एक सफ़ेद कुंजी है। |
| 80 | Middle finger on Ga. Your hand does not move: only the fingers do. | ਵਿਚਕਾਰਲੀ ਉਂਗਲ ਗਾ ਉੱਤੇ। ਤੁਹਾਡਾ ਹੱਥ ਨਹੀਂ ਹਿੱਲਦਾ: ਸਿਰਫ਼ ਉਂਗਲਾਂ ਹਿੱਲਦੀਆਂ ਹਨ। | बीच की उँगली ग पर। आपका हाथ नहीं हिलता: केवल उँगलियाँ हिलती हैं। |
| 81 | Ma joins | ਮਾ ਜੁੜਦਾ ਹੈ | म जुड़ता है |
| 82 | Ma is the white key just right of Ga, with no black key between them. | ਮਾ ਗਾ ਦੇ ਬਿਲਕੁਲ ਸੱਜੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ, ਦੋਵਾਂ ਵਿਚਕਾਰ ਕੋਈ ਕਾਲੀ ਕੁੰਜੀ ਨਹੀਂ। | म ग के ठीक दाईं ओर वाली सफ़ेद कुंजी है, दोनों के बीच कोई काली कुंजी नहीं। |
| 83 | Ring finger on Ma. Press with the tip of the finger, not the flat. | ਤੀਜੀ ਉਂਗਲ ਮਾ ਉੱਤੇ। ਉਂਗਲ ਦੀ ਨੋਕ ਨਾਲ ਦਬਾਓ, ਸਪਾਟ ਹਿੱਸੇ ਨਾਲ ਨਹੀਂ। | अनामिका म पर। उँगली की नोक से दबाएँ, सपाट हिस्से से नहीं। |
| 84 | Pa joins: five notes under one hand | ਪਾ ਜੁੜਦਾ ਹੈ: ਇੱਕ ਹੱਥ ਹੇਠ ਪੰਜ ਸੁਰ | प जुड़ता है: एक हाथ के नीचे पाँच सुर |
| 85 | Pa completes the five notes your hand covers without moving. | ਪਾ ਨਾਲ ਉਹ ਪੰਜ ਸੁਰ ਪੂਰੇ ਹੁੰਦੇ ਹਨ ਜਿਹੜੇ ਤੁਹਾਡਾ ਹੱਥ ਬਿਨਾਂ ਹਿੱਲੇ ਢੱਕਦਾ ਹੈ। | प से वे पाँच सुर पूरे होते हैं जिन्हें आपका हाथ बिना हिले ढकता है। |
| 86 | Little finger on Pa. Thumb to little finger: Sa Re Ga Ma Pa. | ਛੋਟੀ ਉਂਗਲ ਪਾ ਉੱਤੇ। ਅੰਗੂਠੇ ਤੋਂ ਛੋਟੀ ਉਂਗਲ ਤੱਕ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ। | सबसे छोटी उँगली प पर। अँगूठे से सबसे छोटी उँगली तक: सा रे ग म प। |
| 87 | Up and down | ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ | ऊपर और नीचे |
| 88 | Climb from Sa to Pa and come back down, one finger after another. | ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਚੜ੍ਹੋ ਅਤੇ ਵਾਪਸ ਹੇਠਾਂ ਆਓ, ਇੱਕ ਉਂਗਲ ਤੋਂ ਬਾਅਦ ਦੂਜੀ। | सा से प तक चढ़ें और वापस नीचे आएँ, एक उँगली के बाद दूसरी। |
| 89 | Lift each finger as the next one presses, so the notes do not blur. | ਜਦੋਂ ਅਗਲੀ ਉਂਗਲ ਦਬਾਏ, ਪਿਛਲੀ ਚੁੱਕ ਲਵੋ, ਤਾਂ ਜੋ ਸੁਰ ਆਪਸ ਵਿੱਚ ਨਾ ਰਲਣ। | जब अगली उँगली दबाए, पिछली उठा लें, ताकि सुर आपस में न मिलें। |
| 90 | Little skips | ਛੋਟੀਆਂ ਛਾਲਾਂ | छोटी छलाँगें |
| 91 | Skip over a note and step back: the fingers learn their places. | ਇੱਕ ਸੁਰ ਛੱਡ ਕੇ ਅੱਗੇ ਜਾਓ ਅਤੇ ਇੱਕ ਕਦਮ ਪਿੱਛੇ ਆਓ: ਉਂਗਲਾਂ ਆਪਣੀਆਂ ਥਾਵਾਂ ਸਿੱਖਦੀਆਂ ਹਨ। | एक सुर छोड़कर आगे जाएँ और एक कदम पीछे आएँ: उँगलियाँ अपनी जगहें सीखती हैं। |
| 92 | Look at the next note before you press. Slow and right beats fast and wrong. | ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਅਗਲਾ ਸੁਰ ਵੇਖੋ। ਹੌਲੀ ਅਤੇ ਸਹੀ, ਤੇਜ਼ ਅਤੇ ਗ਼ਲਤ ਨਾਲੋਂ ਚੰਗਾ ਹੈ। | दबाने से पहले अगला सुर देखें। धीमा और सही, तेज़ और ग़लत से बेहतर है। |
| 93 | Dha, Ni and high Sa: the hand moves up | ਧਾ, ਨੀ ਅਤੇ ਉੱਚਾ ਸਾ: ਹੱਥ ਉੱਪਰ ਜਾਂਦਾ ਹੈ | ध, नि और ऊँचा सा: हाथ ऊपर जाता है |
| 94 | Move your hand so your thumb sits on Ma; then Dha, Ni and high Sa are under your fingers. | ਹੱਥ ਨੂੰ ਇੰਨਾ ਸਰਕਾਓ ਕਿ ਅੰਗੂਠਾ ਮਾ ਉੱਤੇ ਆ ਜਾਵੇ; ਫਿਰ ਧਾ, ਨੀ ਅਤੇ ਉੱਚਾ ਸਾ ਤੁਹਾਡੀਆਂ ਉਂਗਲਾਂ ਹੇਠ ਹੁੰਦੇ ਹਨ। | हाथ को इतना खिसकाएँ कि अँगूठा म पर आ जाए; फिर ध, नि और ऊँचा सा आपकी उँगलियों के नीचे होते हैं। |
| 95 | Thumb on Ma, then index on Pa, middle on Dha, ring on Ni, little finger on high Sa. | ਅੰਗੂਠਾ ਮਾ ਉੱਤੇ, ਫਿਰ ਪਹਿਲੀ ਉਂਗਲ ਪਾ ਉੱਤੇ, ਵਿਚਕਾਰਲੀ ਧਾ ਉੱਤੇ, ਤੀਜੀ ਨੀ ਉੱਤੇ, ਛੋਟੀ ਉਂਗਲ ਉੱਚੇ ਸਾ ਉੱਤੇ। | अँगूठा म पर, फिर तर्जनी प पर, बीच की उँगली ध पर, अनामिका नि पर, सबसे छोटी उँगली ऊँचे सा पर। |
| 96 | The whole scale | ਪੂਰਾ ਸਪਤਕ | पूरा सप्तक |
| 97 | Sa to high Sa and back: all eight notes of the scale. | ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਅਤੇ ਵਾਪਸ: ਸਪਤਕ ਦੇ ਸਾਰੇ ਅੱਠ ਸੁਰ। | सा से ऊँचे सा तक और वापस: सप्तक के सभी आठ सुर। |
| 98 | Your hand moves once going up and once coming down. Take your time at each move. | ਤੁਹਾਡਾ ਹੱਥ ਇੱਕ ਵਾਰ ਚੜ੍ਹਦਿਆਂ ਅਤੇ ਇੱਕ ਵਾਰ ਉਤਰਦਿਆਂ ਸਰਕਦਾ ਹੈ। ਹਰ ਵਾਰ ਸਰਕਣ ਵੇਲੇ ਆਰਾਮ ਨਾਲ ਕਰੋ। | आपका हाथ एक बार चढ़ते और एक बार उतरते समय खिसकता है। हर बार खिसकते समय आराम से करें। |
| 99 | Alankar in threes | ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ | तीन-तीन का अलंकार |
| 100 | Three notes, then start again one note higher: the first alankar. | ਤਿੰਨ ਸੁਰ, ਫਿਰ ਇੱਕ ਸੁਰ ਉੱਚਾ ਤੋਂ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ: ਪਹਿਲਾ ਅਲੰਕਾਰ। | तीन सुर, फिर एक सुर ऊपर से दोबारा शुरू करें: पहला अलंकार। |
| 101 | Say the names in your head as you play: Sa Re Ga, Re Ga Ma. | ਵਜਾਉਂਦੇ ਸਮੇਂ ਮਨ ਵਿੱਚ ਨਾਮ ਬੋਲੋ: ਸਾ ਰੇ ਗਾ, ਰੇ ਗਾ ਮਾ। | बजाते समय मन में नाम बोलें: सा रे ग, रे ग म। |
| 102 | Alankar in threes, coming down | ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ, ਉਤਰਦਿਆਂ | तीन-तीन का अलंकार, उतरते हुए |
| 103 | The same pattern from high Sa down to Sa. | ਉਹੀ ਅਲੰਕਾਰ ਉੱਚੇ ਸਾ ਤੋਂ ਹੇਠਾਂ ਸਾ ਤੱਕ। | वही अलंकार ऊँचे सा से नीचे सा तक। |
| 104 | Coming down, lead with the little finger and let the others follow. | ਉਤਰਦਿਆਂ ਛੋਟੀ ਉਂਗਲ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ ਅਤੇ ਬਾਕੀ ਉਂਗਲਾਂ ਨੂੰ ਪਿੱਛੇ ਆਉਣ ਦਿਓ। | उतरते समय सबसे छोटी उँगली से शुरू करें और बाकी उँगलियों को पीछे आने दें। |
| 105 | With the beat: five notes | ਤਾਲ ਦੇ ਨਾਲ: ਪੰਜ ਸੁਰ | ताल के साथ: पाँच सुर |
| 106 | Play each note on a click. Four clicks first, then begin. | ਹਰ ਸੁਰ ਇੱਕ ਕਲਿੱਕ ਉੱਤੇ ਵਜਾਓ। ਪਹਿਲਾਂ ਚਾਰ ਕਲਿੱਕ, ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ। | हर सुर एक क्लिक पर बजाएँ। पहले चार क्लिक, फिर शुरू करें। |
| 107 | Listen to the clicks and press as each one sounds. Waiting is part of the music. | ਕਲਿੱਕ ਸੁਣੋ ਅਤੇ ਹਰ ਕਲਿੱਕ ਵੱਜਦੇ ਹੀ ਦਬਾਓ। ਉਡੀਕ ਕਰਨਾ ਵੀ ਸੰਗੀਤ ਦਾ ਹਿੱਸਾ ਹੈ। | क्लिक सुनें और हर क्लिक बजते ही दबाएँ। इंतज़ार करना भी संगीत का हिस्सा है। |
| 108 | With the beat: the whole scale | ਤਾਲ ਦੇ ਨਾਲ: ਪੂਰਾ ਸਪਤਕ | ताल के साथ: पूरा सप्तक |
| 109 | The scale up and down, one note on each click. | ਸਪਤਕ ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ, ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ। | सप्तक ऊपर और नीचे, हर क्लिक पर एक सुर। |
| 110 | Keep pumping the bellows evenly, so every note is as strong as the last. | ਧੌਂਕਣੀ ਇੱਕਸਾਰ ਚਲਾਉਂਦੇ ਰਹੋ, ਤਾਂ ਜੋ ਹਰ ਸੁਰ ਪਿਛਲੇ ਜਿੰਨਾ ਹੀ ਤਕੜਾ ਹੋਵੇ। | धौंकनी एक-सी चलाते रहें, ताकि हर सुर पिछले जितना ही मज़बूत हो। |
| 111 | Practice melody 1 (written for this app) | ਅਭਿਆਸ ਧੁਨ 1 (ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਗਈ) | अभ्यास धुन 1 (इस ऐप के लिए लिखी गई) |
| 112 | A short tune on the five notes, with one held note at the end. | ਪੰਜ ਸੁਰਾਂ ਉੱਤੇ ਇੱਕ ਛੋਟੀ ਧੁਨ, ਅੰਤ ਵਿੱਚ ਇੱਕ ਲੰਮਾ ਰੱਖਿਆ ਸੁਰ। | पाँच सुरों पर एक छोटी धुन, अंत में एक लंबा रखा सुर। |
| 113 | Hold Sa for its two beats: keep the key down and keep the bellows moving. | ਸਾ ਨੂੰ ਉਸ ਦੀਆਂ ਦੋ ਤਾਲਾਂ ਤੱਕ ਰੱਖੋ: ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ ਅਤੇ ਧੌਂਕਣੀ ਚਲਦੀ ਰੱਖੋ। | सा को उसकी दो ताल तक रखें: कुंजी दबी रखें और धौंकनी चलती रखें। |
| 114 | Practice melody 2 (written for this app) | ਅਭਿਆਸ ਧੁਨ 2 (ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਗਈ) | अभ्यास धुन 2 (इस ऐप के लिए लिखी गई) |
| 115 | A tune that climbs to high Sa and comes home, with held notes. | ਇੱਕ ਧੁਨ ਜਿਹੜੀ ਉੱਚੇ ਸਾ ਤੱਕ ਚੜ੍ਹਦੀ ਹੈ ਅਤੇ ਘਰ ਮੁੜਦੀ ਹੈ, ਲੰਮੇ ਰੱਖੇ ਸੁਰਾਂ ਨਾਲ। | एक धुन जो ऊँचे सा तक चढ़ती है और घर लौटती है, लंबे रखे सुरों के साथ। |
| 116 | Two hand moves in this tune. Watch the lit key and keep with the clicks. | ਇਸ ਧੁਨ ਵਿੱਚ ਹੱਥ ਦੋ ਵਾਰ ਸਰਕਦਾ ਹੈ। ਚਮਕਦੀ ਕੁੰਜੀ ਵੇਖੋ ਅਤੇ ਕਲਿੱਕਾਂ ਦੇ ਨਾਲ ਰਹੋ। | इस धुन में हाथ दो बार खिसकता है। चमकती कुंजी देखें और क्लिक के साथ रहें। |

### Coach sentences that are always the same (15)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Keep the bellows moving gently with your left hand. | ਖੱਬੇ ਹੱਥ ਨਾਲ ਧੌਂਕਣੀ ਹੌਲੀ-ਹੌਲੀ ਚਲਦੀ ਰੱਖੋ। | बाएँ हाथ से धौंकनी धीरे-धीरे चलती रखें। |
| 2 | Right hand, any comfortable finger. | ਸੱਜਾ ਹੱਥ, ਕੋਈ ਵੀ ਆਰਾਮਦਾਇਕ ਉਂਗਲ। | दायाँ हाथ, कोई भी आरामदायक उँगली। |
| 3 | Good. Now the next key of the chord. | ਵਧੀਆ। ਹੁਣ ਕੌਰਡ ਦੀ ਅਗਲੀ ਕੁੰਜੀ। | अच्छा। अब कॉर्ड की अगली कुंजी। |
| 4 | Tap Show me: I will play it slowly, then you try again. | "ਮੈਨੂੰ ਵਿਖਾਓ" ਦਬਾਓ: ਮੈਂ ਇਸ ਨੂੰ ਹੌਲੀ ਵਜਾਵਾਂਗਾ, ਫਿਰ ਤੁਸੀਂ ਮੁੜ ਕੋਸ਼ਿਸ਼ ਕਰਨਾ। | "मुझे दिखाओ" दबाएँ: मैं इसे धीरे बजाऊँगा, फिर आप दोबारा प्रयास करें। |
| 5 | Listen: here it is again, slowly. Press the bright key. | ਸੁਣੋ: ਇਹ ਫਿਰ ਹੈ, ਹੌਲੀ। ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ। | सुनें: यह फिर से है, धीरे। चमकती कुंजी दबाएँ। |
| 6 | There it is! | ਇਹ ਰਿਹਾ! | यह रहा! |
| 7 | Yes, you found it. | ਹਾਂ, ਤੁਸੀਂ ਲੱਭ ਲਿਆ। | हाँ, आपने ढूँढ़ लिया। |
| 8 | That is the one. Well done. | ਇਹੀ ਹੈ। ਸ਼ਾਬਾਸ਼। | यही है। शाबाश। |
| 9 | Good, you kept going. | ਵਧੀਆ, ਤੁਸੀਂ ਰੁਕੇ ਨਹੀਂ। | अच्छा, आप रुके नहीं। |
| 10 | Lovely. | ਬਹੁਤ ਸੋਹਣਾ। | बहुत सुंदर। |
| 11 | Nice and steady. | ਵਧੀਆ ਅਤੇ ਟਿਕਵਾਂ। | बढ़िया और सधा हुआ। |
| 12 | Good. | ਵਧੀਆ। | अच्छा। |
| 13 | Keep going. | ਜਾਰੀ ਰੱਖੋ। | जारी रखें। |
| 14 | Round finished. Every note right. | ਗੇੜ ਪੂਰਾ। ਹਰ ਸੁਰ ਸਹੀ। | दौर पूरा। हर सुर सही। |
| 15 | Finish the round first. | ਪਹਿਲਾਂ ਗੇੜ ਪੂਰਾ ਕਰੋ। | पहले दौर पूरा करें। |
<!-- tutor-native-list:end -->
