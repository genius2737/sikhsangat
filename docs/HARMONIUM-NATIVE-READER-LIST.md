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
| 19 | Kept on this phone only. The time counts while a harmonium screen is open. | ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ। ਸਮਾਂ ਉਦੋਂ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ ਜਦੋਂ ਹਾਰਮੋਨੀਅਮ ਦੀ ਕੋਈ ਸਕਰੀਨ ਖੁੱਲ੍ਹੀ ਹੋਵੇ। | केवल इसी फ़ोन में रखा जाता है। समय तब गिना जाता है जब हारमोनियम की कोई स्क्रीन खुली हो। |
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
| 2 | The lessons are the same for everyone; this changes the size of the keys and text, the pace and the hints. It is saved on this phone only, shared with Learn Gurmukhi / Punjabi, and you can change it any time. | ਸਬਕ ਸਾਰਿਆਂ ਲਈ ਇੱਕੋ ਜਿਹੇ ਹਨ; ਇਹ ਕੁੰਜੀਆਂ ਅਤੇ ਲਿਖਤ ਦਾ ਆਕਾਰ, ਰਫ਼ਤਾਰ ਅਤੇ ਸੰਕੇਤ ਬਦਲਦਾ ਹੈ। ਇਹ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ, ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਨਾਲ ਸਾਂਝਾ ਹੈ, ਅਤੇ ਤੁਸੀਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ। | पाठ सबके लिए एक-जैसे हैं; यह कुंजियों और लिखावट का आकार, गति और संकेत बदलता है। यह केवल इसी फ़ोन में रखा जाता है, गुरमुखी / पंजाबी सीखें के साथ साझा है, और आप इसे कभी भी बदल सकते हैं। |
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
