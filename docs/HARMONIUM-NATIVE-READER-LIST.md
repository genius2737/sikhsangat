# Learn Harmonium: strings for a native reader

Every Punjabi (Gurmukhi) and Hindi line below is a **new draft written by the app's developers and not yet read by a
native speaker**. Please read each one and correct it. They show only while `feat_harm_home` is `on`, `feat_chrome_i18n`
is `on`, and the app language is Punjabi or Hindi. With either switch off, or in English, the screen is in English.

- Source: `src/harmhome/strings.ts`. The English sentence is the key; change only the `pa` and `hi` text.
- Keep every `{name}` placeholder exactly as written (for example `{n}`, `{title}`, `{time}`). The app fills it with a
  number or a name. `npm run test:harm-home` fails if a placeholder is lost or renamed.
- These are teaching and screen words only. **There is no Gurbani in this list.** Gurbani in Learn Harmonium comes
  from BaniDB with its Ang reference, through the Shabads part (`feat_harmonium_shabads`), never from this file.
- The tables below are made from the code, so they match it exactly (134 strings on 27 Dec 2026).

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
| komal, tivra | ਕੋਮਲ, ਤੀਵਰ | कोमल, तीव्र | Spelling: ਤੀਵਰ everywhere (or ਤੀਵ੍ਰ?). |
| beating (two notes slightly out of tune) | ਥਰਥਰਾਹਟ | थरथराहट | Is this how a teacher would say it? |

## The lessons and the other screens

The course steps, the glossary, the lessons, exercises and practice melodies are in the section **Lessons** at the end of
this file. The words of the play, step, instrument, practice and missed-notes screens, the notation key and the coach are in
docs/NATIVE-READER-LIST.md (from `src/harmonium/screenStrings.ts`). The lessons teach technique, so they need a harmonium
teacher as well as a native reader.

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

### Home screen (68)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Who is learning? | ਕੌਣ ਸਿੱਖ ਰਿਹਾ ਹੈ? | कौन सीख रहा है? |
| 2 | Your first step | ਤੁਹਾਡਾ ਪਹਿਲਾ ਕਦਮ | आपका पहला कदम |
| 3 | Your next step | ਤੁਹਾਡਾ ਅਗਲਾ ਕਦਮ | आपका अगला कदम |
| 4 | All steps done | ਸਾਰੇ ਕਦਮ ਪੂਰੇ ਹੋਏ | सभी कदम पूरे हुए |
| 5 | {n} of {total} steps done | {total} ਵਿੱਚੋਂ {n} ਕਦਮ ਪੂਰੇ | {total} में से {n} कदम पूरे |
| 6 | Continue | ਜਾਰੀ ਰੱਖੋ | जारी रखें |
| 7 | Well done. Now play a shabad, line by line, or open any step again. | ਬਹੁਤ ਵਧੀਆ। ਹੁਣ ਇੱਕ ਸ਼ਬਦ ਵਜਾਓ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ, ਜਾਂ ਕੋਈ ਵੀ ਕਦਮ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ। | बहुत बढ़िया। अब एक शबद बजाएँ, पंक्ति-पंक्ति करके, या कोई भी कदम फिर से खोलें। |
| 8 | Well done. Play whatever you like, or open any step again. | ਬਹੁਤ ਵਧੀਆ। ਜੋ ਮਨ ਕਰੇ ਵਜਾਓ, ਜਾਂ ਕੋਈ ਵੀ ਕਦਮ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ। | बहुत बढ़िया। जो मन करे बजाएँ, या कोई भी कदम फिर से खोलें। |
| 9 | This sets the size of the keys and the pace. You can change it any time. | ਇਸ ਨਾਲ ਕੁੰਜੀਆਂ ਦਾ ਆਕਾਰ ਅਤੇ ਰਫ਼ਤਾਰ ਤੈਅ ਹੁੰਦੀ ਹੈ। ਤੁਸੀਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ। | इससे कुंजियों का आकार और गति तय होती है। आप इसे कभी भी बदल सकते हैं। |
| 10 | It is kept on this phone unless you save online, and shared with Learn Gurmukhi / Punjabi. | ਇਹ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ, ਅਤੇ ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਨਾਲ ਸਾਂਝਾ ਹੈ। | यह इसी फ़ोन में रहता है, जब तक आप ऑनलाइन न सहेजें, और गुरमुखी / पंजाबी सीखें के साथ साझा है। |
| 11 | No music knowledge needed. Hear it, see it, then play it. Each step opens when the one before it is done. | ਸੰਗੀਤ ਦੀ ਕੋਈ ਜਾਣਕਾਰੀ ਜ਼ਰੂਰੀ ਨਹੀਂ। ਸੁਣੋ, ਵੇਖੋ, ਫਿਰ ਵਜਾਓ। ਹਰ ਕਦਮ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਉਸ ਤੋਂ ਪਹਿਲਾ ਕਦਮ ਪੂਰਾ ਹੋ ਜਾਵੇ। | संगीत की कोई जानकारी ज़रूरी नहीं। सुनें, देखें, फिर बजाएँ। हर कदम तब खुलता है जब उससे पहले वाला कदम पूरा हो जाए। |
| 12 | This chapter opens when the one before it is done. | ਇਹ ਅਧਿਆਇ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਇਸ ਤੋਂ ਪਹਿਲਾ ਅਧਿਆਇ ਪੂਰਾ ਹੋ ਜਾਵੇ। | यह अध्याय तब खुलता है जब इससे पहले वाला अध्याय पूरा हो जाए। |
| 13 | {n} shabad to play. Hear the ragi sing a line, then play it. The app worked the notes out from the singing, so it is marked until a teacher has checked it. | ਵਜਾਉਣ ਲਈ {n} ਸ਼ਬਦ। ਰਾਗੀ ਨੂੰ ਇੱਕ ਪੰਕਤੀ ਗਾਉਂਦੇ ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਐਪ ਨੇ ਗਾਇਨ ਤੋਂ ਸੁਰ ਕੱਢੇ ਹਨ, ਇਸ ਲਈ ਜਦੋਂ ਤੱਕ ਕੋਈ ਉਸਤਾਦ ਜਾਂਚ ਨਹੀਂ ਲੈਂਦਾ, ਇਹ ਨਿਸ਼ਾਨਬੱਧ ਹੈ। | बजाने के लिए {n} शबद। रागी को एक पंक्ति गाते सुनें, फिर बजाएँ। ऐप ने गायन से सुर निकाले हैं, इसलिए जब तक कोई उस्ताद जाँच नहीं लेता, यह चिह्नित है। |
| 14 | {n} shabads to play. Hear the ragi sing a line, then play it. The app worked the notes out from the singing, so each is marked until a teacher has checked it. | ਵਜਾਉਣ ਲਈ {n} ਸ਼ਬਦ। ਰਾਗੀ ਨੂੰ ਇੱਕ ਪੰਕਤੀ ਗਾਉਂਦੇ ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਐਪ ਨੇ ਗਾਇਨ ਤੋਂ ਸੁਰ ਕੱਢੇ ਹਨ, ਇਸ ਲਈ ਜਦੋਂ ਤੱਕ ਕੋਈ ਉਸਤਾਦ ਜਾਂਚ ਨਹੀਂ ਲੈਂਦਾ, ਹਰ ਇੱਕ ਨਿਸ਼ਾਨਬੱਧ ਹੈ। | बजाने के लिए {n} शबद। रागी को एक पंक्ति गाते सुनें, फिर बजाएँ। ऐप ने गायन से सुर निकाले हैं, इसलिए जब तक कोई उस्ताद जाँच नहीं लेता, हर एक चिह्नित है। |
| 15 | After the steps come real shabads, line by line. They cannot be reached right now. Connect to the internet, then tap Try again. | ਕਦਮਾਂ ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ। ਇਸ ਵੇਲੇ ਇਹ ਨਹੀਂ ਮਿਲ ਸਕਦੇ। ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ। | कदमों के बाद असली शबद आते हैं, पंक्ति-पंक्ति करके। इस समय ये नहीं मिल सकते। इंटरनेट से जुड़ें, फिर दोबारा कोशिश करें। |
| 16 | After the steps come real shabads, line by line. They appear here once their notes have been worked out from recordings in the Library. | ਕਦਮਾਂ ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ। ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ ਸੁਰ ਕੱਢੇ ਜਾਣ ਤੇ ਇਹ ਇੱਥੇ ਆ ਜਾਣਗੇ। | कदमों के बाद असली शबद आते हैं, पंक्ति-पंक्ति करके। लाइब्रेरी की रिकॉर्डिंग से सुर निकाले जाने पर ये यहाँ आ जाएँगे। |
| 17 | After the steps come real shabads, one at a time. Until they are added, play the daily plan of the last chapter and listen closely to kirtan. | ਕਦਮਾਂ ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਇੱਕ-ਇੱਕ ਕਰਕੇ। ਜਦੋਂ ਤੱਕ ਇਹ ਜੋੜੇ ਨਹੀਂ ਜਾਂਦੇ, ਆਖ਼ਰੀ ਅਧਿਆਇ ਦਾ ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਕਰੋ ਅਤੇ ਕੀਰਤਨ ਧਿਆਨ ਨਾਲ ਸੁਣੋ। | कदमों के बाद असली शबद आते हैं, एक-एक करके। जब तक ये जोड़े नहीं जाते, आख़िरी अध्याय का रोज़ का अभ्यास करें और कीर्तन ध्यान से सुनें। |
| 18 | More practice | ਹੋਰ ਅਭਿਆਸ | और अभ्यास |
| 19 | Exercises, games, music words and settings | ਅਭਿਆਸ, ਖੇਡਾਂ, ਸੰਗੀਤ ਦੇ ਸ਼ਬਦ ਅਤੇ ਸੈਟਿੰਗਾਂ | अभ्यास, खेल, संगीत के शब्द और सेटिंग्स |
| 20 | For quick fingers: 15 levels, and the next key always glows | ਤੇਜ਼ ਉਂਗਲਾਂ ਲਈ: 15 ਪੱਧਰ, ਅਤੇ ਅਗਲੀ ਕੁੰਜੀ ਹਮੇਸ਼ਾ ਚਮਕਦੀ ਹੈ | तेज़ उँगलियों के लिए: 15 स्तर, और अगली कुंजी हमेशा चमकती है |
| 21 | A few minutes every day, chosen for you | ਹਰ ਰੋਜ਼ ਕੁਝ ਮਿੰਟ, ਤੁਹਾਡੇ ਲਈ ਚੁਣੇ ਹੋਏ | हर दिन कुछ मिनट, आपके लिए चुने हुए |
| 22 | Short pieces for the fingers and the ear: {n} to choose from | ਉਂਗਲਾਂ ਅਤੇ ਕੰਨ ਲਈ ਛੋਟੀਆਂ ਰਚਨਾਵਾਂ: ਚੁਣਨ ਲਈ {n} | उँगलियों और कान के लिए छोटी रचनाएँ: चुनने के लिए {n} |
| 23 | A game, once you know the keys: press each key as its note lands | ਇੱਕ ਖੇਡ, ਜਦੋਂ ਕੁੰਜੀਆਂ ਪਛਾਣ ਲਵੋ: ਸੁਰ ਦੇ ਪਹੁੰਚਦੇ ਹੀ ਉਸ ਦੀ ਕੁੰਜੀ ਦਬਾਓ | एक खेल, जब कुंजियाँ पहचान लें: सुर के पहुँचते ही उसकी कुंजी दबाएँ |
| 24 | For singing: a steady Sa under your voice, and a check of your note | ਗਾਉਣ ਲਈ: ਤੁਹਾਡੀ ਆਵਾਜ਼ ਦੇ ਹੇਠਾਂ ਟਿਕਿਆ ਹੋਇਆ ਸਾ, ਅਤੇ ਤੁਹਾਡੇ ਸੁਰ ਦੀ ਜਾਂਚ | गाने के लिए: आपकी आवाज़ के नीचे टिका हुआ सा, और आपके सुर की जाँच |
| 25 | When a music word is new to you | ਜਦੋਂ ਸੰਗੀਤ ਦਾ ਕੋਈ ਸ਼ਬਦ ਤੁਹਾਡੇ ਲਈ ਨਵਾਂ ਹੋਵੇ | जब संगीत का कोई शब्द आपके लिए नया हो |
| 26 | When you want to read the written notes | ਜਦੋਂ ਤੁਸੀਂ ਲਿਖੇ ਹੋਏ ਸੁਰ ਪੜ੍ਹਨੇ ਚਾਹੋ | जब आप लिखे हुए सुर पढ़ना चाहें |
| 27 | From your first note toward kirtan | ਆਪਣੇ ਪਹਿਲੇ ਸੁਰ ਤੋਂ ਕੀਰਤਨ ਵੱਲ | अपने पहले सुर से कीर्तन की ओर |
| 28 | From your first note to simple tunes | ਆਪਣੇ ਪਹਿਲੇ ਸੁਰ ਤੋਂ ਸੌਖੀਆਂ ਧੁਨਾਂ ਤੱਕ | अपने पहले सुर से सरल धुनों तक |
| 29 | {n} of {total} steps done. Practise for a few minutes at a time; little and often works best. | {total} ਵਿੱਚੋਂ {n} ਕਦਮ ਪੂਰੇ ਹੋਏ। ਇੱਕ ਵਾਰ ਵਿੱਚ ਕੁਝ ਮਿੰਟ ਅਭਿਆਸ ਕਰੋ; ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | {total} में से {n} कदम पूरे हुए। एक बार में कुछ मिनट अभ्यास करें; थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। |
| 30 | Never played before? Start with step 1. Practise for a few minutes at a time; little and often works best. | ਪਹਿਲਾਂ ਕਦੇ ਨਹੀਂ ਵਜਾਇਆ? ਕਦਮ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਇੱਕ ਵਾਰ ਵਿੱਚ ਕੁਝ ਮਿੰਟ ਅਭਿਆਸ ਕਰੋ; ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | पहले कभी नहीं बजाया? कदम 1 से शुरू करें। एक बार में कुछ मिनट अभ्यास करें; थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। |
| 31 | {n} day of practice in a row | ਲਗਾਤਾਰ {n} ਦਿਨ ਅਭਿਆਸ | लगातार {n} दिन अभ्यास |
| 32 | {n} days of practice in a row | ਲਗਾਤਾਰ {n} ਦਿਨ ਅਭਿਆਸ | लगातार {n} दिन अभ्यास |
| 33 | . One missed day was forgiven. Two in a row end the streak. | । ਇੱਕ ਖੁੰਝਿਆ ਦਿਨ ਮਾਫ਼ ਕੀਤਾ ਗਿਆ। ਲਗਾਤਾਰ ਦੋ ਦਿਨ ਖੁੰਝਣ ਨਾਲ ਲੜੀ ਟੁੱਟਦੀ ਹੈ। | । एक छूटा दिन माफ़ किया गया। लगातार दो दिन छूटने पर कड़ी टूटती है। |
| 34 | Play the harmonium | ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ | हारमोनियम बजाएँ |
| 35 | Chapter done | ਅਧਿਆਇ ਪੂਰਾ | अध्याय पूरा |
| 36 | Step {n}, {title}. {state} | ਕਦਮ {n}, {title}। {state} | कदम {n}, {title}। {state} |
| 37 | Done. | ਪੂਰਾ ਹੋਇਆ। | पूरा हुआ। |
| 38 | Open. | ਖੁੱਲ੍ਹਾ ਹੈ। | खुला है। |
| 39 | Locked: opens after the step before it. | ਬੰਦ: ਪਹਿਲੇ ਕਦਮ ਤੋਂ ਬਾਅਦ ਖੁੱਲ੍ਹੇਗਾ। | बंद: पिछले कदम के बाद खुलेगा। |
| 40 | Extra practice for {code}: {n} pieces | {code} ਲਈ ਵਾਧੂ ਅਭਿਆਸ: {n} ਰਚਨਾਵਾਂ | {code} के लिए अतिरिक्त अभ्यास: {n} रचनाएँ |
| 41 | Extra practice ({n}) | ਵਾਧੂ ਅਭਿਆਸ ({n}) | अतिरिक्त अभ्यास ({n}) |
| 42 | Shabads | ਸ਼ਬਦ | शबद |
| 43 | Open the shabads | ਸ਼ਬਦ ਖੋਲ੍ਹੋ | शबद खोलें |
| 44 | What comes next: shabads | ਅੱਗੇ ਕੀ ਹੈ: ਸ਼ਬਦ | आगे क्या है: शबद |
| 45 | Play freely | ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਵਜਾਓ | अपनी मर्ज़ी से बजाएँ |
| 46 | Keys, drone, metronome and recording | ਕੁੰਜੀਆਂ, ਡਰੋਨ, ਮੈਟਰੋਨੋਮ ਅਤੇ ਰਿਕਾਰਡਿੰਗ | कुंजियाँ, ड्रोन, मेट्रोनोम और रिकॉर्डिंग |
| 47 | Exercises and practice melodies | ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਦੀਆਂ ਧੁਨਾਂ | अभ्यास और अभ्यास की धुनें |
| 48 | Exercises and tunes | ਅਭਿਆਸ ਅਤੇ ਧੁਨਾਂ | अभ्यास और धुनें |
| 49 | Notation key | ਸੰਕੇਤਾਂ ਦੀ ਕੁੰਜੀ | संकेतों की कुंजी |
| 50 | Words | ਸ਼ਬਦਾਵਲੀ | शब्दावली |
| 51 | Practice what I missed | ਜੋ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ | जो छूटा उसका अभ्यास |
| 52 | {n} note to practise | {n} ਸੁਰ ਦਾ ਅਭਿਆਸ ਕਰਨਾ ਹੈ | {n} सुर का अभ्यास करना है |
| 53 | {n} notes to practise | {n} ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ ਕਰਨਾ ਹੈ | {n} सुरों का अभ्यास करना है |
| 54 | Notes that needed a hint | ਉਹ ਸੁਰ ਜਿਨ੍ਹਾਂ ਲਈ ਸੰਕੇਤ ਚਾਹੀਦਾ ਸੀ | वे सुर जिनके लिए संकेत चाहिए था |
| 55 | Settings | ਸੈਟਿੰਗਾਂ | सेटिंग्स |
| 56 | Learner: {age}. {action} | ਸਿੱਖਣ ਵਾਲਾ: {age}। {action} | सीखने वाला: {age}। {action} |
| 57 | Learner | ਸਿੱਖਣ ਵਾਲਾ | सीखने वाला |
| 58 | {age} (shared with Learn Gurmukhi / Punjabi) | {age} (ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਨਾਲ ਸਾਂਝਾ) | {age} (गुरमुखी / पंजाबी सीखें के साथ साझा) |
| 59 | Close | ਬੰਦ ਕਰੋ | बंद करें |
| 60 | Clear all Learn Harmonium progress on this phone? The steps, the 30 days, the tutor levels, the missed notes and the best scores all go back to the start. Your recordings and settings are kept. | ਇਸ ਫ਼ੋਨ ਤੋਂ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖਣ ਦੀ ਸਾਰੀ ਤਰੱਕੀ ਮਿਟਾਉਣੀ ਹੈ? ਕਦਮ, 30 ਦਿਨ, ਟਿਊਟਰ ਦੇ ਪੱਧਰ, ਖੁੰਝੇ ਸੁਰ ਅਤੇ ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ, ਸਭ ਮੁੜ ਸ਼ੁਰੂ ਤੋਂ ਹੋਣਗੇ। ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਅਤੇ ਸੈਟਿੰਗਾਂ ਰਹਿਣਗੀਆਂ। | इस फ़ोन से हारमोनियम सीखने की सारी प्रगति मिटानी है? कदम, 30 दिन, ट्यूटर के स्तर, छूटे सुर और सबसे अच्छे अंक, सब फिर शुरू से होंगे। आपकी रिकॉर्डिंग और सेटिंग्स बनी रहेंगी। |
| 61 | Clear progress | ਤਰੱਕੀ ਮਿਟਾਓ | प्रगति मिटाएँ |
| 62 | Keep it | ਰਹਿਣ ਦਿਓ | रहने दें |
| 63 | Clear my progress | ਮੇਰੀ ਤਰੱਕੀ ਮਿਟਾਓ | मेरी प्रगति मिटाएँ |
| 64 | The sounds are made by the app (synthesised), not recorded from a real harmonium. | ਆਵਾਜ਼ਾਂ ਐਪ ਨੇ ਆਪ ਬਣਾਈਆਂ ਹਨ (ਕਿਰਤਮ), ਕਿਸੇ ਅਸਲ ਹਾਰਮੋਨੀਅਮ ਤੋਂ ਰਿਕਾਰਡ ਨਹੀਂ ਕੀਤੀਆਂ। | आवाज़ें ऐप ने खुद बनाई हैं (कृत्रिम), किसी असली हारमोनियम से रिकॉर्ड नहीं की गईं। |
| 65 | All lessons, exercises and practice melodies were written for Sangat Saathi; none of them is a shabad. | ਸਾਰੇ ਸਬਕ, ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੇ ਗਏ ਹਨ; ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਵੀ ਸ਼ਬਦ ਨਹੀਂ ਹੈ। | सभी पाठ, अभ्यास और अभ्यास धुनें संगत साथी के लिए लिखे गए हैं; इनमें से कोई भी शबद नहीं है। |
| 66 | All lessons and tunes were written for Sangat Saathi. | ਸਾਰੇ ਸਬਕ ਅਤੇ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ। | सभी पाठ और धुनें संगत साथी के लिए लिखी गई हैं। |
| 67 | The shabads are taught from real recordings in the Library. | ਸ਼ਬਦ ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਅਸਲ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ ਸਿਖਾਏ ਜਾਂਦੇ ਹਨ। | शबद लाइब्रेरी की असली रिकॉर्डिंगों से सिखाए जाते हैं। |
| 68 | Listen to me is optional: it uses the microphone only while it is on, works on this phone, and never records or sends anything. | "ਮੈਨੂੰ ਸੁਣੋ" ਤੁਹਾਡੀ ਮਰਜ਼ੀ ਹੈ: ਇਹ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਚਾਲੂ ਹੋਣ ਵੇਲੇ ਵਰਤਦਾ ਹੈ, ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਹੀ ਚੱਲਦਾ ਹੈ, ਅਤੇ ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਜਾਂ ਭੇਜਦਾ ਨਹੀਂ। | "मुझे सुनें" आपकी मर्ज़ी है: यह माइक्रोफ़ोन केवल चालू होने पर इस्तेमाल करता है, इसी फ़ोन पर चलता है, और कुछ भी रिकॉर्ड या भेजता नहीं। |

### Home: More ways to practise (8)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | 30-day course | 30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ | 30 दिन का कोर्स |
| 2 | One short lesson a day, one after the other | ਰੋਜ਼ ਇੱਕ ਛੋਟਾ ਸਬਕ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ | रोज़ एक छोटा पाठ, एक के बाद एक |
| 3 | Guided play | ਸੇਧ ਨਾਲ ਵਜਾਉਣਾ | मार्गदर्शन के साथ बजाना |
| 4 | The keys light up and you follow, at a speed you choose | ਕੁੰਜੀਆਂ ਜਗਦੀਆਂ ਹਨ ਅਤੇ ਤੁਸੀਂ ਆਪਣੀ ਚੁਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਪਿੱਛੇ-ਪਿੱਛੇ ਵਜਾਉਂਦੇ ਹੋ | कुंजियाँ जगमगाती हैं और आप अपनी चुनी गति से पीछे-पीछे बजाते हैं |
| 5 | Drone and practice | ਡਰੋਨ ਅਤੇ ਅਭਿਆਸ | ड्रोन और अभ्यास |
| 6 | Practise patterns over a steady Sa drone | ਸਾ ਦੇ ਇੱਕ ਸਥਿਰ ਡਰੋਨ ਉੱਤੇ ਪੈਟਰਨ ਦਾ ਅਭਿਆਸ ਕਰੋ | सा के एक स्थिर ड्रोन पर पैटर्न का अभ्यास करें |
| 7 | Falling notes | ਡਿੱਗਦੇ ਸੁਰ | गिरते सुर |
| 8 | Press each note on the beat and beat your best score | ਹਰ ਸੁਰ ਤਾਲ ਉੱਤੇ ਦਬਾਓ ਅਤੇ ਆਪਣਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ ਪਾਰ ਕਰੋ | हर सुर ताल पर दबाएँ और अपना सबसे अच्छा स्कोर पार करें |

### Tutor tip (home, step and play screens) (25)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Look at each part first, then touch it. There is no hurry. | ਪਹਿਲਾਂ ਹਰ ਹਿੱਸੇ ਨੂੰ ਵੇਖੋ, ਫਿਰ ਛੂਹੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | पहले हर हिस्से को देखें, फिर छुएँ। कोई जल्दी नहीं। |
| 2 | Keep each stroke of the bellows long and even. Short jerky strokes make the sound uneven. | ਧੌਂਕਣੀ ਦਾ ਹਰ ਝੋਂਕਾ ਲੰਮਾ ਅਤੇ ਇੱਕੋ ਜਿਹਾ ਰੱਖੋ। ਛੋਟੇ ਝਟਕਿਆਂ ਨਾਲ ਆਵਾਜ਼ ਅਸਾਵੀਂ ਹੋ ਜਾਂਦੀ ਹੈ। | धौंकनी का हर झोंका लंबा और एक-सा रखें। छोटे झटकों से आवाज़ असमान हो जाती है। |
| 3 | Sa is the white key just left of the group of two black keys. Press it again and again until your finger finds it without looking. | ਸਾ ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੇ ਜੋੜੇ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਇਸ ਨੂੰ ਵਾਰ-ਵਾਰ ਦਬਾਓ, ਜਦੋਂ ਤੱਕ ਤੁਹਾਡੀ ਉਂਗਲ ਬਿਨਾਂ ਵੇਖੇ ਇਸ ਨੂੰ ਲੱਭ ਨਾ ਲਵੇ। | सा दो काली कुंजियों के जोड़े के ठीक बाईं ओर वाली सफ़ेद कुंजी है। इसे बार-बार दबाएँ, जब तक आपकी उँगली बिना देखे इसे ढूँढ़ न ले। |
| 4 | Say each note out loud as you press it: Sa, Re, Ga. Saying and pressing together helps you remember. | ਹਰ ਸੁਰ ਨੂੰ ਦਬਾਉਂਦੇ ਸਮੇਂ ਉੱਚੀ ਬੋਲੋ: ਸਾ, ਰੇ, ਗਾ। ਬੋਲਣ ਅਤੇ ਦਬਾਉਣ ਨਾਲ ਇਕੱਠੇ ਯਾਦ ਰੱਖਣਾ ਸੌਖਾ ਹੁੰਦਾ ਹੈ। | हर सुर को दबाते समय ज़ोर से बोलें: सा, रे, ग। बोलने और दबाने से एक साथ याद रखना आसान होता है। |
| 5 | A komal note is the black key just before its white key. Tivra Ma is the black key just after Ma. | ਕੋਮਲ ਸੁਰ ਆਪਣੀ ਚਿੱਟੀ ਕੁੰਜੀ ਤੋਂ ਠੀਕ ਪਹਿਲਾਂ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ। ਤੀਵਰ ਮਾ, ਮਾ ਤੋਂ ਠੀਕ ਬਾਅਦ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ। | कोमल सुर अपनी सफ़ेद कुंजी से ठीक पहले की काली कुंजी है। तीव्र म, म के ठीक बाद की काली कुंजी है। |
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
| 21 | Many slips are fine. Choose Learn: the light waits for you and there is no clock. | ਕਈ ਗ਼ਲਤੀਆਂ ਹੋਣਾ ਠੀਕ ਹੈ। "ਸਿੱਖੋ" ਚੁਣੋ: ਰੌਸ਼ਨੀ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ ਅਤੇ ਕੋਈ ਘੜੀ ਨਹੀਂ ਚੱਲਦੀ। | कई गलतियाँ होना ठीक है। "सीखें" चुनें: रोशनी आपकी प्रतीक्षा करती है और कोई घड़ी नहीं चलती। |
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

### Tutor screens and levels (117)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Harmonium tutor | ਹਾਰਮੋਨੀਅਮ ਟਿਊਟਰ | हारमोनियम शिक्षक |
| 2 | The harmonium tutor is not switched on. | ਹਾਰਮੋਨੀਅਮ ਟਿਊਟਰ ਚਾਲੂ ਨਹੀਂ ਹੈ। | हारमोनियम शिक्षक चालू नहीं है। |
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
| 21 | Clear the tutor's levels, best marks and weak notes on this phone? Level 1 is the only one open after that. | ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਟਿਊਟਰ ਦੇ ਪੱਧਰ, ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ ਅਤੇ ਕਮਜ਼ੋਰ ਸੁਰ ਮਿਟਾਉਣੇ ਹਨ? ਉਸ ਤੋਂ ਬਾਅਦ ਸਿਰਫ਼ ਪੱਧਰ 1 ਖੁੱਲ੍ਹਾ ਰਹੇਗਾ। | क्या इस फ़ोन से शिक्षक के स्तर, सबसे अच्छे अंक और कमज़ोर सुर मिटाने हैं? उसके बाद केवल स्तर 1 खुला रहेगा। |
| 22 | Clear tutor progress | ਟਿਊਟਰ ਦੀ ਤਰੱਕੀ ਮਿਟਾਓ | शिक्षक की प्रगति मिटाएँ |
| 23 | Keep it | ਰੱਖੋ | रखें |
| 24 | Clear my tutor progress | ਮੇਰੀ ਟਿਊਟਰ ਤਰੱਕੀ ਮਿਟਾਓ | मेरी शिक्षक प्रगति मिटाएँ |
| 25 | Your levels and marks are kept on this phone only. The finger numbers are a plan for the right hand and have not been checked by a teacher yet. The two practice melodies were written for Sangat Saathi; they are exercises, not shabads. | ਤੁਹਾਡੇ ਪੱਧਰ ਅਤੇ ਅੰਕ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੇ ਜਾਂਦੇ ਹਨ। ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ ਸੱਜੇ ਹੱਥ ਲਈ ਇੱਕ ਯੋਜਨਾ ਹਨ ਅਤੇ ਅਜੇ ਕਿਸੇ ਉਸਤਾਦ ਨੇ ਨਹੀਂ ਜਾਂਚੇ। ਅਭਿਆਸ ਦੀਆਂ ਦੋ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ; ਇਹ ਅਭਿਆਸ ਹਨ, ਸ਼ਬਦ ਨਹੀਂ। | आपके स्तर और अंक केवल इसी फ़ोन में रखे जाते हैं। उँगलियों के नंबर दाएँ हाथ के लिए एक योजना हैं और अभी किसी उस्ताद ने नहीं जाँचे। अभ्यास की दो धुनें संगत साथी के लिए लिखी गई हैं; ये अभ्यास हैं, शबद नहीं। |
| 26 | This level is not available. | ਇਹ ਪੱਧਰ ਮੌਜੂਦ ਨਹੀਂ ਹੈ। | यह स्तर उपलब्ध नहीं है। |
| 27 | Back to the levels | ਪੱਧਰਾਂ ਵੱਲ ਵਾਪਸ | स्तरों पर वापस |
| 28 | Level {n} is locked. Pass level {m} first. | ਪੱਧਰ {n} ਬੰਦ ਹੈ। ਪਹਿਲਾਂ ਪੱਧਰ {m} ਪਾਸ ਕਰੋ। | स्तर {n} बंद है। पहले स्तर {m} पास करें। |
| 29 | Why, and how to practise | ਕਿਉਂ, ਅਤੇ ਅਭਿਆਸ ਕਿਵੇਂ ਕਰਨਾ ਹੈ | क्यों, और अभ्यास कैसे करें |
| 30 | none yet | ਅਜੇ ਕੋਈ ਨਹੀਂ | अभी कोई नहीं |
| 31 | Practise weak notes | ਕਮਜ਼ੋਰ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ | कमज़ोर सुरों का अभ्यास |
| 32 | Level {n} | ਪੱਧਰ {n} | स्तर {n} |
| 33 | Level {n}: {title} | ਪੱਧਰ {n}: {title} | स्तर {n}: {title} |
| 34 | The notes you missed, each between steady neighbours. Press the key that glows. | ਜਿਹੜੇ ਸੁਰ ਤੁਹਾਥੋਂ ਖੁੰਝੇ, ਹਰ ਇੱਕ ਪੱਕੇ ਗੁਆਂਢੀ ਸੁਰਾਂ ਦੇ ਵਿਚਕਾਰ। ਜਿਹੜੀ ਕੁੰਜੀ ਚਮਕੇ, ਉਹ ਦਬਾਓ। | जो सुर आपसे छूटे, हर एक जाने-पहचाने पड़ोसी सुरों के बीच। जो कुंजी चमके, उसे दबाएँ। |
| 35 | Four clicks first, then begin: one note on each click, at {bpm} beats a minute. | ਪਹਿਲਾਂ ਚਾਰ ਕਲਿੱਕ, ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ: ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ {bpm} ਤਾਲਾਂ ਦੀ ਚਾਲ ਨਾਲ। | पहले चार क्लिक, फिर शुरू करें: हर क्लिक पर एक सुर, एक मिनट में {bpm} ताल की चाल से। |
| 36 | The tutor waits for every key. There is no hurry. | ਟਿਊਟਰ ਹਰ ਕੁੰਜੀ ਦੀ ਉਡੀਕ ਕਰਦਾ ਹੈ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। | शिक्षक हर कुंजी का इंतज़ार करता है। कोई जल्दी नहीं। |
| 37 | To pass: {accuracy}% of presses right. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ। | पास होने के लिए: {accuracy}% दबाव सही। |
| 38 | To pass: {accuracy}% of presses right, about {speed} notes a minute. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਲਗਭਗ {speed} ਸੁਰ। | पास होने के लिए: {accuracy}% दबाव सही, एक मिनट में लगभग {speed} सुर। |
| 39 | To pass: {accuracy}% of presses right, most notes on the beat. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਜ਼ਿਆਦਾਤਰ ਸੁਰ ਤਾਲ ਉੱਤੇ। | पास होने के लिए: {accuracy}% दबाव सही, ज़्यादातर सुर ताल पर। |
| 40 | To pass: {accuracy}% of presses right, about {speed} notes a minute, most notes on the beat. | ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਲਗਭਗ {speed} ਸੁਰ, ਜ਼ਿਆਦਾਤਰ ਸੁਰ ਤਾਲ ਉੱਤੇ। | पास होने के लिए: {accuracy}% दबाव सही, एक मिनट में लगभग {speed} सुर, ज़्यादातर सुर ताल पर। |
| 41 | No weak notes to practise now: every note you missed has since been played right. | ਹੁਣ ਅਭਿਆਸ ਲਈ ਕੋਈ ਕਮਜ਼ੋਰ ਸੁਰ ਨਹੀਂ: ਜਿਹੜਾ ਵੀ ਸੁਰ ਖੁੰਝਿਆ ਸੀ, ਉਹ ਬਾਅਦ ਵਿੱਚ ਸਹੀ ਵਜਾ ਲਿਆ ਗਿਆ ਹੈ। | अभी अभ्यास के लिए कोई कमज़ोर सुर नहीं: जो भी सुर छूटा था, वह बाद में सही बजा लिया गया है। |
| 42 | Start practice | ਅਭਿਆਸ ਸ਼ੁਰੂ ਕਰੋ | अभ्यास शुरू करें |
| 43 | Start | ਸ਼ੁਰੂ ਕਰੋ | शुरू करें |
| 44 | Listen to the clicks: {n} of {total} | ਕਲਿੱਕ ਸੁਣੋ: {total} ਵਿੱਚੋਂ {n} | क्लिक सुनें: {total} में से {n} |
| 45 | Note {n} of {total} | {total} ਵਿੱਚੋਂ ਸੁਰ {n} | {total} में से सुर {n} |
| 46 | Note {n} of {total}, on the click | {total} ਵਿੱਚੋਂ ਸੁਰ {n}, ਕਲਿੱਕ ਉੱਤੇ | {total} में से सुर {n}, क्लिक पर |
| 47 | Not that one. | ਇਹ ਨਹੀਂ। | यह नहीं। |
| 48 | Accuracy | ਸ਼ੁੱਧਤਾ | सटीकता |
| 49 | Notes a minute | ਸੁਰ ਪ੍ਰਤੀ ਮਿੰਟ | सुर प्रति मिनट |
| 50 | Slips | ਭੁੱਲਾਂ | चूकें |
| 51 | On the beat | ਤਾਲ ਉੱਤੇ | ताल पर |
| 52 | Stop and start again | ਰੋਕੋ ਅਤੇ ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ | रोकें और फिर शुरू करें |
| 53 | Practice round finished | ਅਭਿਆਸ ਦਾ ਗੇੜ ਪੂਰਾ | अभ्यास का दौर पूरा |
| 54 | Level {n} passed | ਪੱਧਰ {n} ਪਾਸ | स्तर {n} पास |
| 55 | Not passed yet: try once more | ਅਜੇ ਪਾਸ ਨਹੀਂ: ਇੱਕ ਵਾਰ ਹੋਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ | अभी पास नहीं: एक बार और प्रयास करें |
| 56 | Notes played right here come off your weak list. Notes missed stay on it. | ਇੱਥੇ ਸਹੀ ਵਜਾਏ ਸੁਰ ਤੁਹਾਡੀ ਕਮਜ਼ੋਰ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟ ਜਾਂਦੇ ਹਨ। ਖੁੰਝੇ ਸੁਰ ਉਸ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ। | यहाँ सही बजाए सुर आपकी कमज़ोर सूची से हट जाते हैं। छूटे सुर उसमें रहते हैं। |
| 57 | Level {n} is open: {title}. | ਪੱਧਰ {n} ਖੁੱਲ੍ਹ ਗਿਆ ਹੈ: {title}। | स्तर {n} खुल गया है: {title}। |
| 58 | Notes right | ਸਹੀ ਸੁਰ | सही सुर |
| 59 | Time per note | ਹਰ ਸੁਰ ਦਾ ਸਮਾਂ | हर सुर का समय |
| 60 | {s} s | {s} ਸਕਿੰਟ | {s} सेकंड |
| 61 | Notes to work on | ਜਿਨ੍ਹਾਂ ਸੁਰਾਂ ਉੱਤੇ ਮਿਹਨਤ ਕਰਨੀ ਹੈ | जिन सुरों पर मेहनत करनी है |
| 62 | missed | ਖੁੰਝਿਆ | छूटा |
| 63 | slow | ਹੌਲੀ | धीमा |
| 64 | missed and slow | ਖੁੰਝਿਆ ਅਤੇ ਹੌਲੀ | छूटा और धीमा |
| 65 | ({n} slip) | ({n} ਭੁੱਲ) | ({n} चूक) |
| 66 | ({n} slips) | ({n} ਭੁੱਲਾਂ) | ({n} चूकें) |
| 67 | {s} s a note | ਹਰ ਸੁਰ {s} ਸਕਿੰਟ | हर सुर {s} सेकंड |
| 68 | Next: level {n}, {title} | ਅਗਲਾ: ਪੱਧਰ {n}, {title} | अगला: स्तर {n}, {title} |
| 69 | Your weak list is clear for the levels up to this one. | ਇਸ ਪੱਧਰ ਤੱਕ ਤੁਹਾਡੀ ਕਮਜ਼ੋਰ ਸੂਚੀ ਖ਼ਾਲੀ ਹੈ। | इस स्तर तक आपकी कमज़ोर सूची ख़ाली है। |
| 70 | Practise again | ਫਿਰ ਅਭਿਆਸ ਕਰੋ | फिर अभ्यास करें |
| 71 | Play this level again | ਇਹ ਪੱਧਰ ਫਿਰ ਵਜਾਓ | यह स्तर फिर बजाएँ |
| 72 | Try again | ਫਿਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ | फिर प्रयास करें |
| 73 | Your first note: Sa | ਤੁਹਾਡਾ ਪਹਿਲਾ ਸੁਰ: ਸਾ | आपका पहला सुर: सा |
| 74 | Find middle Sa and press it eight times, calmly. | ਵਿਚਕਾਰਲਾ ਸਾ ਲੱਭੋ ਅਤੇ ਇਸ ਨੂੰ ਅੱਠ ਵਾਰ ਸ਼ਾਂਤੀ ਨਾਲ ਦਬਾਓ। | मध्य सा ढूँढ़ें और उसे आठ बार शांति से दबाएँ। |
| 75 | Rest your right thumb on Sa. Keep the bellows moving gently with your left hand. | ਆਪਣਾ ਸੱਜਾ ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ ਟਿਕਾਓ। ਖੱਬੇ ਹੱਥ ਨਾਲ ਧੌਂਕਣੀ ਹੌਲੀ-ਹੌਲੀ ਚਲਦੀ ਰੱਖੋ। | अपना दायाँ अँगूठा सा पर टिकाएँ। बाएँ हाथ से धौंकनी धीरे-धीरे चलती रखें। |
| 76 | Sa and Re | ਸਾ ਅਤੇ ਰੇ | सा और रे |
| 77 | Re is the next white key to the right of Sa. Move between the two. | ਰੇ ਸਾ ਦੇ ਸੱਜੇ ਪਾਸੇ ਅਗਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਦੋਵਾਂ ਵਿਚਕਾਰ ਆਓ-ਜਾਓ। | रे सा के दाईं ओर की अगली सफ़ेद कुंजी है। दोनों के बीच आते-जाते रहें। |
| 78 | Thumb on Sa, index finger on Re. Let the fingers stay curved. | ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ, ਪਹਿਲੀ ਉਂਗਲ ਰੇ ਉੱਤੇ। ਉਂਗਲਾਂ ਮੁੜੀਆਂ ਰਹਿਣ ਦਿਓ। | अँगूठा सा पर, तर्जनी रे पर। उँगलियाँ मुड़ी रहने दें। |
| 79 | Ga joins | ਗਾ ਜੁੜਦਾ ਹੈ | ग जुड़ता है |
| 80 | Ga is one white key to the right of Re. | ਗਾ ਰੇ ਦੇ ਸੱਜੇ ਪਾਸੇ ਇੱਕ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | ग रे के दाईं ओर एक सफ़ेद कुंजी है। |
| 81 | Middle finger on Ga. Your hand does not move: only the fingers do. | ਵਿਚਕਾਰਲੀ ਉਂਗਲ ਗਾ ਉੱਤੇ। ਤੁਹਾਡਾ ਹੱਥ ਨਹੀਂ ਹਿੱਲਦਾ: ਸਿਰਫ਼ ਉਂਗਲਾਂ ਹਿੱਲਦੀਆਂ ਹਨ। | बीच की उँगली ग पर। आपका हाथ नहीं हिलता: केवल उँगलियाँ हिलती हैं। |
| 82 | Ma joins | ਮਾ ਜੁੜਦਾ ਹੈ | म जुड़ता है |
| 83 | Ma is the white key just right of Ga, with no black key between them. | ਮਾ ਗਾ ਦੇ ਬਿਲਕੁਲ ਸੱਜੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ, ਦੋਵਾਂ ਵਿਚਕਾਰ ਕੋਈ ਕਾਲੀ ਕੁੰਜੀ ਨਹੀਂ। | म ग के ठीक दाईं ओर वाली सफ़ेद कुंजी है, दोनों के बीच कोई काली कुंजी नहीं। |
| 84 | Ring finger on Ma. Press with the tip of the finger, not the flat. | ਤੀਜੀ ਉਂਗਲ ਮਾ ਉੱਤੇ। ਉਂਗਲ ਦੀ ਨੋਕ ਨਾਲ ਦਬਾਓ, ਸਪਾਟ ਹਿੱਸੇ ਨਾਲ ਨਹੀਂ। | अनामिका म पर। उँगली की नोक से दबाएँ, सपाट हिस्से से नहीं। |
| 85 | Pa joins: five notes under one hand | ਪਾ ਜੁੜਦਾ ਹੈ: ਇੱਕ ਹੱਥ ਹੇਠ ਪੰਜ ਸੁਰ | प जुड़ता है: एक हाथ के नीचे पाँच सुर |
| 86 | Pa completes the five notes your hand covers without moving. | ਪਾ ਨਾਲ ਉਹ ਪੰਜ ਸੁਰ ਪੂਰੇ ਹੁੰਦੇ ਹਨ ਜਿਹੜੇ ਤੁਹਾਡਾ ਹੱਥ ਬਿਨਾਂ ਹਿੱਲੇ ਢੱਕਦਾ ਹੈ। | प से वे पाँच सुर पूरे होते हैं जिन्हें आपका हाथ बिना हिले ढकता है। |
| 87 | Little finger on Pa. Thumb to little finger: Sa Re Ga Ma Pa. | ਛੋਟੀ ਉਂਗਲ ਪਾ ਉੱਤੇ। ਅੰਗੂਠੇ ਤੋਂ ਛੋਟੀ ਉਂਗਲ ਤੱਕ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ। | सबसे छोटी उँगली प पर। अँगूठे से सबसे छोटी उँगली तक: सा रे ग म प। |
| 88 | Up and down | ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ | ऊपर और नीचे |
| 89 | Climb from Sa to Pa and come back down, one finger after another. | ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਚੜ੍ਹੋ ਅਤੇ ਵਾਪਸ ਹੇਠਾਂ ਆਓ, ਇੱਕ ਉਂਗਲ ਤੋਂ ਬਾਅਦ ਦੂਜੀ। | सा से प तक चढ़ें और वापस नीचे आएँ, एक उँगली के बाद दूसरी। |
| 90 | Lift each finger as the next one presses, so the notes do not blur. | ਜਦੋਂ ਅਗਲੀ ਉਂਗਲ ਦਬਾਏ, ਪਿਛਲੀ ਚੁੱਕ ਲਵੋ, ਤਾਂ ਜੋ ਸੁਰ ਆਪਸ ਵਿੱਚ ਨਾ ਰਲਣ। | जब अगली उँगली दबाए, पिछली उठा लें, ताकि सुर आपस में न मिलें। |
| 91 | Little skips | ਛੋਟੀਆਂ ਛਾਲਾਂ | छोटी छलाँगें |
| 92 | Skip over a note and step back: the fingers learn their places. | ਇੱਕ ਸੁਰ ਛੱਡ ਕੇ ਅੱਗੇ ਜਾਓ ਅਤੇ ਇੱਕ ਕਦਮ ਪਿੱਛੇ ਆਓ: ਉਂਗਲਾਂ ਆਪਣੀਆਂ ਥਾਵਾਂ ਸਿੱਖਦੀਆਂ ਹਨ। | एक सुर छोड़कर आगे जाएँ और एक कदम पीछे आएँ: उँगलियाँ अपनी जगहें सीखती हैं। |
| 93 | Look at the next note before you press. Slow and right beats fast and wrong. | ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਅਗਲਾ ਸੁਰ ਵੇਖੋ। ਹੌਲੀ ਅਤੇ ਸਹੀ, ਤੇਜ਼ ਅਤੇ ਗ਼ਲਤ ਨਾਲੋਂ ਚੰਗਾ ਹੈ। | दबाने से पहले अगला सुर देखें। धीमा और सही, तेज़ और ग़लत से बेहतर है। |
| 94 | Dha, Ni and high Sa: the hand moves up | ਧਾ, ਨੀ ਅਤੇ ਉੱਚਾ ਸਾ: ਹੱਥ ਉੱਪਰ ਜਾਂਦਾ ਹੈ | ध, नि और ऊँचा सा: हाथ ऊपर जाता है |
| 95 | Move your hand so your thumb sits on Ma; then Dha, Ni and high Sa are under your fingers. | ਹੱਥ ਨੂੰ ਇੰਨਾ ਸਰਕਾਓ ਕਿ ਅੰਗੂਠਾ ਮਾ ਉੱਤੇ ਆ ਜਾਵੇ; ਫਿਰ ਧਾ, ਨੀ ਅਤੇ ਉੱਚਾ ਸਾ ਤੁਹਾਡੀਆਂ ਉਂਗਲਾਂ ਹੇਠ ਹੁੰਦੇ ਹਨ। | हाथ को इतना खिसकाएँ कि अँगूठा म पर आ जाए; फिर ध, नि और ऊँचा सा आपकी उँगलियों के नीचे होते हैं। |
| 96 | Thumb on Ma, then index on Pa, middle on Dha, ring on Ni, little finger on high Sa. | ਅੰਗੂਠਾ ਮਾ ਉੱਤੇ, ਫਿਰ ਪਹਿਲੀ ਉਂਗਲ ਪਾ ਉੱਤੇ, ਵਿਚਕਾਰਲੀ ਧਾ ਉੱਤੇ, ਤੀਜੀ ਨੀ ਉੱਤੇ, ਛੋਟੀ ਉਂਗਲ ਉੱਚੇ ਸਾ ਉੱਤੇ। | अँगूठा म पर, फिर तर्जनी प पर, बीच की उँगली ध पर, अनामिका नि पर, सबसे छोटी उँगली ऊँचे सा पर। |
| 97 | The whole scale | ਪੂਰਾ ਸਪਤਕ | पूरा सप्तक |
| 98 | Sa to high Sa and back: all eight notes of the scale. | ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਅਤੇ ਵਾਪਸ: ਸਪਤਕ ਦੇ ਸਾਰੇ ਅੱਠ ਸੁਰ। | सा से ऊँचे सा तक और वापस: सप्तक के सभी आठ सुर। |
| 99 | Your hand moves once going up and once coming down. Take your time at each move. | ਤੁਹਾਡਾ ਹੱਥ ਇੱਕ ਵਾਰ ਚੜ੍ਹਦਿਆਂ ਅਤੇ ਇੱਕ ਵਾਰ ਉਤਰਦਿਆਂ ਸਰਕਦਾ ਹੈ। ਹਰ ਵਾਰ ਸਰਕਣ ਵੇਲੇ ਆਰਾਮ ਨਾਲ ਕਰੋ। | आपका हाथ एक बार चढ़ते और एक बार उतरते समय खिसकता है। हर बार खिसकते समय आराम से करें। |
| 100 | Alankar in threes | ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ | तीन-तीन का अलंकार |
| 101 | Three notes, then start again one note higher: the first alankar. | ਤਿੰਨ ਸੁਰ, ਫਿਰ ਇੱਕ ਸੁਰ ਉੱਚਾ ਤੋਂ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ: ਪਹਿਲਾ ਅਲੰਕਾਰ। | तीन सुर, फिर एक सुर ऊपर से दोबारा शुरू करें: पहला अलंकार। |
| 102 | Say the names in your head as you play: Sa Re Ga, Re Ga Ma. | ਵਜਾਉਂਦੇ ਸਮੇਂ ਮਨ ਵਿੱਚ ਨਾਮ ਬੋਲੋ: ਸਾ ਰੇ ਗਾ, ਰੇ ਗਾ ਮਾ। | बजाते समय मन में नाम बोलें: सा रे ग, रे ग म। |
| 103 | Alankar in threes, coming down | ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ, ਉਤਰਦਿਆਂ | तीन-तीन का अलंकार, उतरते हुए |
| 104 | The same pattern from high Sa down to Sa. | ਉਹੀ ਅਲੰਕਾਰ ਉੱਚੇ ਸਾ ਤੋਂ ਹੇਠਾਂ ਸਾ ਤੱਕ। | वही अलंकार ऊँचे सा से नीचे सा तक। |
| 105 | Coming down, lead with the little finger and let the others follow. | ਉਤਰਦਿਆਂ ਛੋਟੀ ਉਂਗਲ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ ਅਤੇ ਬਾਕੀ ਉਂਗਲਾਂ ਨੂੰ ਪਿੱਛੇ ਆਉਣ ਦਿਓ। | उतरते समय सबसे छोटी उँगली से शुरू करें और बाकी उँगलियों को पीछे आने दें। |
| 106 | With the beat: five notes | ਤਾਲ ਦੇ ਨਾਲ: ਪੰਜ ਸੁਰ | ताल के साथ: पाँच सुर |
| 107 | Play each note on a click. Four clicks first, then begin. | ਹਰ ਸੁਰ ਇੱਕ ਕਲਿੱਕ ਉੱਤੇ ਵਜਾਓ। ਪਹਿਲਾਂ ਚਾਰ ਕਲਿੱਕ, ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ। | हर सुर एक क्लिक पर बजाएँ। पहले चार क्लिक, फिर शुरू करें। |
| 108 | Listen to the clicks and press as each one sounds. Waiting is part of the music. | ਕਲਿੱਕ ਸੁਣੋ ਅਤੇ ਹਰ ਕਲਿੱਕ ਵੱਜਦੇ ਹੀ ਦਬਾਓ। ਉਡੀਕ ਕਰਨਾ ਵੀ ਸੰਗੀਤ ਦਾ ਹਿੱਸਾ ਹੈ। | क्लिक सुनें और हर क्लिक बजते ही दबाएँ। इंतज़ार करना भी संगीत का हिस्सा है। |
| 109 | With the beat: the whole scale | ਤਾਲ ਦੇ ਨਾਲ: ਪੂਰਾ ਸਪਤਕ | ताल के साथ: पूरा सप्तक |
| 110 | The scale up and down, one note on each click. | ਸਪਤਕ ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ, ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ। | सप्तक ऊपर और नीचे, हर क्लिक पर एक सुर। |
| 111 | Keep pumping the bellows evenly, so every note is as strong as the last. | ਧੌਂਕਣੀ ਇੱਕਸਾਰ ਚਲਾਉਂਦੇ ਰਹੋ, ਤਾਂ ਜੋ ਹਰ ਸੁਰ ਪਿਛਲੇ ਜਿੰਨਾ ਹੀ ਤਕੜਾ ਹੋਵੇ। | धौंकनी एक-सी चलाते रहें, ताकि हर सुर पिछले जितना ही मज़बूत हो। |
| 112 | Practice melody 1 (written for this app) | ਅਭਿਆਸ ਧੁਨ 1 (ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਗਈ) | अभ्यास धुन 1 (इस ऐप के लिए लिखी गई) |
| 113 | A short tune on the five notes, with one held note at the end. | ਪੰਜ ਸੁਰਾਂ ਉੱਤੇ ਇੱਕ ਛੋਟੀ ਧੁਨ, ਅੰਤ ਵਿੱਚ ਇੱਕ ਲੰਮਾ ਰੱਖਿਆ ਸੁਰ। | पाँच सुरों पर एक छोटी धुन, अंत में एक लंबा रखा सुर। |
| 114 | Hold Sa for its two beats: keep the key down and keep the bellows moving. | ਸਾ ਨੂੰ ਉਸ ਦੀਆਂ ਦੋ ਤਾਲਾਂ ਤੱਕ ਰੱਖੋ: ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ ਅਤੇ ਧੌਂਕਣੀ ਚਲਦੀ ਰੱਖੋ। | सा को उसकी दो ताल तक रखें: कुंजी दबी रखें और धौंकनी चलती रखें। |
| 115 | Practice melody 2 (written for this app) | ਅਭਿਆਸ ਧੁਨ 2 (ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਗਈ) | अभ्यास धुन 2 (इस ऐप के लिए लिखी गई) |
| 116 | A tune that climbs to high Sa and comes home, with held notes. | ਇੱਕ ਧੁਨ ਜਿਹੜੀ ਉੱਚੇ ਸਾ ਤੱਕ ਚੜ੍ਹਦੀ ਹੈ ਅਤੇ ਘਰ ਮੁੜਦੀ ਹੈ, ਲੰਮੇ ਰੱਖੇ ਸੁਰਾਂ ਨਾਲ। | एक धुन जो ऊँचे सा तक चढ़ती है और घर लौटती है, लंबे रखे सुरों के साथ। |
| 117 | Two hand moves in this tune. Watch the lit key and keep with the clicks. | ਇਸ ਧੁਨ ਵਿੱਚ ਹੱਥ ਦੋ ਵਾਰ ਸਰਕਦਾ ਹੈ। ਚਮਕਦੀ ਕੁੰਜੀ ਵੇਖੋ ਅਤੇ ਕਲਿੱਕਾਂ ਦੇ ਨਾਲ ਰਹੋ। | इस धुन में हाथ दो बार खिसकता है। चमकती कुंजी देखें और क्लिक के साथ रहें। |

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

<!-- lesson-native-list:start -->
## Lessons: Punjabi and Hindi drafts

Every Punjabi (Gurmukhi) and Hindi line below is a **new draft (24 Dec 2026), not yet read by a native speaker or by a
harmonium teacher**. They show while `feat_chrome_i18n` is `on` and the app language is Punjabi or Hindi.

- Source: `src/harmonium/lessonStrings.ts`. The English sentence is the key; change only the `pa` and `hi` text, then run
  `node scripts/tutor-native-list.mjs`. The owner can also type Punjabi and Hindi for a lesson, an exercise or a melody in
  the dashboard (Harmonium: lessons, exercises, melodies); that always shows before the draft here.
- Teaching words only. **There is no Gurbani in this list.** The letters S R G M P D N, r g d n, M# and S' are the app's
  written sargam and stay as they are.
- **Read these first (the writer was least sure):**
  - *finger names*: 2 is ਅੰਗੂਠੇ ਨਾਲ ਦੀ ਉਂਗਲ, 4 is ਉਸ ਤੋਂ ਅਗਲੀ ਉਂਗਲ here, because the tutor's ਪਹਿਲੀ and ਤੀਜੀ ਉਂਗਲ clash with the numbers 2 and 4.
  - *scale*: ਸੁਰਾਂ ਦੀ ਪੌੜੀ (ਸਕੇਲ) / सुरों की सीढ़ी (स्केल); would a teacher say ਥਾਟ, ਸਪਤਕ or just ਸਕੇਲ?
  - *stop (the knob)*: ਸਟਾਪ, ਖਿੱਚਣ ਵਾਲੀ ਕਿੱਲੀ / स्टॉप, खींचने वाली घुंडी.  *stroke of the bellows*: ਧੱਕਾ / धक्का.
  - *wave (khali)*: ਖਾਲੀ is used both for the beat and for the hand movement.  *finger tap*: ਥਪਕੀ / थपकी.
  - *Teentaal*: ਤੀਨ ਤਾਲ / तीनताल; *Keherva*: ਕਹਿਰਵਾ / कहरवा (or ਕਹਰਵਾ?).  *sixteen*: ਸੋਲ਼ਾਂ (or ਸੋਲਾਂ?).
  - *tivra*: ਤੀਵਰ everywhere since 30 Dec 2026 (the tutor and the keys had ਤੀਵ੍ਰ).
  - *stepping stones* and *echo* (step titles), and the names of the twelve practice melodies, are free renderings.

### src/harmonium/course.ts, the chapters of Start here (27)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Chapter {n} | ਅਧਿਆਇ {n} | अध्याय {n} |
| 2 | Meet the harmonium | ਹਾਰਮੋਨੀਅਮ ਨਾਲ ਜਾਣ-ਪਛਾਣ | हारमोनियम से परिचय |
| 3 | What it is and its four parts. | ਇਹ ਕੀ ਹੈ ਅਤੇ ਇਸ ਦੇ ਚਾਰ ਹਿੱਸੇ। | यह क्या है और इसके चार हिस्से। |
| 4 | Sitting and pumping | ਬੈਠਣਾ ਅਤੇ ਧੌਂਕਣੀ ਚਲਾਉਣੀ | बैठना और धौंकनी चलाना |
| 5 | How to sit, and how to move the bellows. | ਕਿਵੇਂ ਬੈਠਣਾ ਹੈ ਅਤੇ ਧੌਂਕਣੀ ਕਿਵੇਂ ਚਲਾਉਣੀ ਹੈ। | कैसे बैठना है और धौंकनी कैसे चलानी है। |
| 6 | Finding middle Sa | ਵਿਚਕਾਰਲਾ ਸਾ ਲੱਭਣਾ | बीच का सा ढूँढना |
| 7 | Find home on the keyboard. | ਕੁੰਜੀਆਂ ਵਿੱਚ ਆਪਣਾ ਘਰ, ਸਾ, ਲੱਭੋ। | कुंजियों में अपना घर, सा, ढूँढें। |
| 8 | The seven notes | ਸੱਤ ਸੁਰ | सात सुर |
| 9 | Sa Re Ga Ma Pa Dha Ni, in English letters and Gurmukhi. | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ, ਅੰਗਰੇਜ਼ੀ ਅੱਖਰਾਂ ਅਤੇ ਗੁਰਮੁਖੀ ਵਿੱਚ। | सा रे ग म प ध नि, अंग्रेज़ी अक्षरों और गुरमुखी में। |
| 10 | White and black keys | ਚਿੱਟੀਆਂ ਅਤੇ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ | सफ़ेद और काली कुंजियाँ |
| 11 | Shuddh, komal and tivra notes. | ਸ਼ੁੱਧ, ਕੋਮਲ ਅਤੇ ਤੀਵਰ ਸੁਰ। | शुद्ध, कोमल और तीव्र सुर। |
| 12 | Up and down the scale | ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਚੜ੍ਹਨਾ ਅਤੇ ਉਤਰਨਾ | सुरों की सीढ़ी चढ़ना और उतरना |
| 13 | Aroh and avroh: going up and coming down. | ਆਰੋਹ ਅਤੇ ਅਵਰੋਹ: ਉੱਪਰ ਜਾਣਾ ਅਤੇ ਹੇਠਾਂ ਆਉਣਾ। | आरोह और अवरोह: ऊपर जाना और नीचे आना। |
| 14 | Little patterns | ਛੋਟੇ ਅਲੰਕਾਰ | छोटे अलंकार |
| 15 | Finger numbers, then 3-note and 5-note patterns. | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ, ਫਿਰ 3 ਅਤੇ 5 ਸੁਰਾਂ ਦੇ ਅਲੰਕਾਰ। | उँगलियों के नंबर, फिर 3 और 5 सुरों के अलंकार। |
| 16 | The drone | ਡਰੋਨ | ड्रोन |
| 17 | Play over a note that keeps sounding. | ਇੱਕ ਲਗਾਤਾਰ ਵੱਜਦੇ ਸੁਰ ਦੇ ਨਾਲ ਵਜਾਓ। | एक लगातार बजते सुर के साथ बजाएँ। |
| 18 | Counting and keeping time | ਗਿਣਤੀ ਅਤੇ ਲੈਅ | गिनती और लय |
| 19 | Count 4 beats and stay steady. | 4 ਮਾਤਰਾਂ ਗਿਣੋ ਅਤੇ ਇੱਕੋ ਚਾਲ ਰੱਖੋ। | 4 मात्राएँ गिनें और एक-सी चाल रखें। |
| 20 | Play along | ਨਾਲ-ਨਾਲ ਵਜਾਓ | साथ-साथ बजाएँ |
| 21 | Tiny exercises, then a line written in sargam. | ਨਿੱਕੇ ਅਭਿਆਸ, ਫਿਰ ਸਰਗਮ ਵਿੱਚ ਲਿਖੀ ਇੱਕ ਲਾਈਨ। | नन्हे अभ्यास, फिर सरगम में लिखी एक पंक्ति। |
| 22 | Taal: Keherva and Dadra | ਤਾਲ: ਕਹਿਰਵਾ ਅਤੇ ਦਾਦਰਾ | ताल: कहरवा और दादरा |
| 23 | Clap and wave a taal, then play sargam in it. | ਹੱਥਾਂ ਉੱਤੇ ਤਾਲੀ ਤੇ ਖਾਲੀ ਨਾਲ ਤਾਲ ਦਿਓ, ਫਿਰ ਉਸੇ ਤਾਲ ਵਿੱਚ ਸਰਗਮ ਵਜਾਓ। | हाथों पर ताली और खाली से ताल दें, फिर उसी ताल में सरगम बजाएँ। |
| 24 | Your own Sa, and singing | ਤੁਹਾਡਾ ਆਪਣਾ ਸਾ, ਅਤੇ ਗਾਉਣਾ | आपका अपना सा, और गाना |
| 25 | Choose a Sa for your voice and sing with the harmonium. | ਆਪਣੀ ਆਵਾਜ਼ ਲਈ ਸਾ ਚੁਣੋ ਅਤੇ ਹਾਰਮੋਨੀਅਮ ਨਾਲ ਗਾਓ। | अपनी आवाज़ के लिए सा चुनें और हारमोनियम के साथ गाएँ। |
| 26 | Daily riyaz | ਰੋਜ਼ਾਨਾ ਰਿਆਜ਼ | रोज़ का रियाज़ |
| 27 | Alankars with the clicks, and a ten-minute daily plan. | ਕਲਿੱਕਾਂ ਨਾਲ ਅਲੰਕਾਰ, ਅਤੇ ਰੋਜ਼ ਦਸ ਮਿੰਟ ਦੀ ਯੋਜਨਾ। | क्लिक के साथ अलंकार, और रोज़ दस मिनट की योजना। |

### src/harmonium/course.ts, H1 Meet the harmonium (20)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | What a harmonium is | ਹਾਰਮੋਨੀਅਮ ਕੀ ਹੈ | हारमोनियम क्या है |
| 2 | A harmonium is a small wooden box that makes music when air goes through it. Inside are thin metal strips called reeds. When air passes over a reed, it sings one note. | ਹਾਰਮੋਨੀਅਮ ਲੱਕੜ ਦਾ ਇੱਕ ਛੋਟਾ ਡੱਬਾ ਹੈ ਜੋ ਹਵਾ ਲੰਘਣ ਨਾਲ ਵੱਜਦਾ ਹੈ। ਇਸ ਦੇ ਅੰਦਰ ਧਾਤ ਦੀਆਂ ਪਤਲੀਆਂ ਪੱਤੀਆਂ ਹੁੰਦੀਆਂ ਹਨ, ਜਿਨ੍ਹਾਂ ਨੂੰ ਰੀਡ ਕਹਿੰਦੇ ਹਨ। ਜਦੋਂ ਹਵਾ ਕਿਸੇ ਰੀਡ ਉੱਤੋਂ ਲੰਘਦੀ ਹੈ, ਉਸ ਵਿੱਚੋਂ ਇੱਕ ਸੁਰ ਨਿਕਲਦਾ ਹੈ। | हारमोनियम लकड़ी का एक छोटा डिब्बा है जो हवा गुज़रने से बजता है। इसके अंदर धातु की पतली पत्तियाँ होती हैं, जिन्हें रीड कहते हैं। जब हवा किसी रीड के ऊपर से गुज़रती है, तो उससे एक सुर निकलता है। |
| 3 | You push air in with the bellows, the folding part at the back. You choose which reeds sing by pressing the keys at the front. | ਹਵਾ ਤੁਸੀਂ ਧੌਂਕਣੀ ਨਾਲ ਭਰਦੇ ਹੋ, ਜੋ ਪਿਛਲੇ ਪਾਸੇ ਤਹਿਆਂ ਵਾਲਾ ਹਿੱਸਾ ਹੈ। ਕਿਹੜੀ ਰੀਡ ਵੱਜੇ, ਇਹ ਤੁਸੀਂ ਸਾਹਮਣੇ ਵਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦਬਾ ਕੇ ਚੁਣਦੇ ਹੋ। | हवा आप धौंकनी से भरते हैं, जो पीछे की ओर तहों वाला हिस्सा है। कौन-सी रीड बजे, यह आप सामने की कुंजियाँ दबाकर चुनते हैं। |
| 4 | In the Gurdwara the harmonium is played for kirtan, the singing of shabads. In this app the sound comes from the phone, and you play the keys with your finger. | ਗੁਰਦੁਆਰੇ ਵਿੱਚ ਹਾਰਮੋਨੀਅਮ ਕੀਰਤਨ ਲਈ, ਯਾਨੀ ਸ਼ਬਦ ਗਾਉਣ ਲਈ, ਵਜਾਇਆ ਜਾਂਦਾ ਹੈ। ਇਸ ਐਪ ਵਿੱਚ ਆਵਾਜ਼ ਫ਼ੋਨ ਵਿੱਚੋਂ ਆਉਂਦੀ ਹੈ ਅਤੇ ਕੁੰਜੀਆਂ ਤੁਸੀਂ ਉਂਗਲ ਨਾਲ ਵਜਾਉਂਦੇ ਹੋ। | गुरुद्वारे में हारमोनियम कीर्तन के लिए, यानी शबद गाने के लिए, बजाया जाता है। इस ऐप में आवाज़ फ़ोन से आती है और कुंजियाँ आप उँगली से बजाते हैं। |
| 5 | Press the glowing key and keep your finger on it. Lift your finger and the sound ends. | ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ ਅਤੇ ਉਂਗਲ ਉੱਤੇ ਹੀ ਰੱਖੋ। ਉਂਗਲ ਚੁੱਕੋਗੇ ਤਾਂ ਆਵਾਜ਼ ਬੰਦ ਹੋ ਜਾਵੇਗੀ। | चमकती कुंजी दबाएँ और उँगली उसी पर रखे रहें। उँगली उठाएँगे तो आवाज़ बंद हो जाएगी। |
| 6 | The glowing key is the yellow one. Press it with one finger. | ਚਮਕਦੀ ਕੁੰਜੀ ਪੀਲੀ ਵਾਲੀ ਹੈ। ਇਸ ਨੂੰ ਇੱਕ ਉਂਗਲ ਨਾਲ ਦਬਾਓ। | चमकती कुंजी पीली वाली है। उसे एक उँगली से दबाएँ। |
| 7 | The sound lasts as long as you hold the key down. | ਜਿੰਨੀ ਦੇਰ ਕੁੰਜੀ ਦੱਬੀ ਰਹੇਗੀ, ਆਵਾਜ਼ ਓਨੀ ਦੇਰ ਰਹੇਗੀ। | जितनी देर कुंजी दबी रहेगी, आवाज़ उतनी देर रहेगी। |
| 8 | Press a key and the harmonium sings one note. | ਇੱਕ ਕੁੰਜੀ ਦਬਾਓ ਤਾਂ ਹਾਰਮੋਨੀਅਮ ਇੱਕ ਸੁਰ ਕੱਢਦਾ ਹੈ। | एक कुंजी दबाएँ तो हारमोनियम एक सुर निकालता है। |
| 9 | A harmonium is a box of reeds: air from the bellows makes them sing when you press a key. | ਹਾਰਮੋਨੀਅਮ ਰੀਡਾਂ ਦਾ ਡੱਬਾ ਹੈ: ਕੁੰਜੀ ਦਬਾਉਣ ਤੇ ਧੌਂਕਣੀ ਦੀ ਹਵਾ ਨਾਲ ਰੀਡ ਵੱਜਦੀ ਹੈ। | हारमोनियम रीडों का डिब्बा है: कुंजी दबाने पर धौंकनी की हवा से रीड बजती है। |
| 10 | Bellows give air. Keys choose the note. Hold a key to keep the sound. | ਧੌਂਕਣੀ ਹਵਾ ਦਿੰਦੀ ਹੈ। ਕੁੰਜੀ ਸੁਰ ਚੁਣਦੀ ਹੈ। ਆਵਾਜ਼ ਰੱਖਣ ਲਈ ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ। | धौंकनी हवा देती है। कुंजी सुर चुनती है। आवाज़ बनाए रखने के लिए कुंजी दबाए रखें। |
| 11 | The four parts | ਚਾਰ ਹਿੱਸੇ | चार हिस्से |
| 12 | Bellows: the folding part at the back. Your left hand opens and closes it to push air in. | ਧੌਂਕਣੀ: ਪਿਛਲੇ ਪਾਸੇ ਤਹਿਆਂ ਵਾਲਾ ਹਿੱਸਾ। ਹਵਾ ਭਰਨ ਲਈ ਤੁਹਾਡਾ ਖੱਬਾ ਹੱਥ ਇਸ ਨੂੰ ਖੋਲ੍ਹਦਾ ਅਤੇ ਬੰਦ ਕਰਦਾ ਹੈ। | धौंकनी: पीछे की ओर तहों वाला हिस्सा। हवा भरने के लिए आपका बायाँ हाथ इसे खोलता और बंद करता है। |
| 13 | Keys: the black and white keys at the front. Your right hand plays them. | ਕੁੰਜੀਆਂ: ਸਾਹਮਣੇ ਵਾਲੀਆਂ ਕਾਲੀਆਂ ਅਤੇ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। ਇਹ ਤੁਹਾਡਾ ਸੱਜਾ ਹੱਥ ਵਜਾਉਂਦਾ ਹੈ। | कुंजियाँ: सामने की काली और सफ़ेद कुंजियाँ। इन्हें आपका दायाँ हाथ बजाता है। |
| 14 | Stops: the knobs along the front. Pull a stop out to let air reach a set of reeds. With every stop pushed in, no sound comes out. | ਸਟਾਪ: ਸਾਹਮਣੇ ਲੱਗੀਆਂ ਖਿੱਚਣ ਵਾਲੀਆਂ ਕਿੱਲੀਆਂ। ਸਟਾਪ ਬਾਹਰ ਖਿੱਚੋ ਤਾਂ ਹਵਾ ਰੀਡਾਂ ਦੇ ਇੱਕ ਸੈੱਟ ਤੱਕ ਪਹੁੰਚਦੀ ਹੈ। ਜੇ ਸਾਰੇ ਸਟਾਪ ਅੰਦਰ ਹੋਣ ਤਾਂ ਕੋਈ ਆਵਾਜ਼ ਨਹੀਂ ਆਉਂਦੀ। | स्टॉप: सामने लगी खींचने वाली घुंडियाँ। स्टॉप बाहर खींचें तो हवा रीडों के एक सेट तक पहुँचती है। अगर सारे स्टॉप अंदर हों तो कोई आवाज़ नहीं आती। |
| 15 | Drone stops: some harmoniums have extra knobs that keep one note sounding by itself, with no key pressed. That steady note is called a drone. | ਡਰੋਨ ਸਟਾਪ: ਕੁਝ ਹਾਰਮੋਨੀਅਮਾਂ ਵਿੱਚ ਵਾਧੂ ਸਟਾਪ ਹੁੰਦੇ ਹਨ, ਜੋ ਬਿਨਾਂ ਕੋਈ ਕੁੰਜੀ ਦਬਾਏ ਇੱਕ ਸੁਰ ਆਪਣੇ ਆਪ ਵਜਾਉਂਦੇ ਰਹਿੰਦੇ ਹਨ। ਇਸ ਟਿਕਵੇਂ ਸੁਰ ਨੂੰ ਡਰੋਨ ਕਹਿੰਦੇ ਹਨ। | ड्रोन स्टॉप: कुछ हारमोनियमों में अतिरिक्त स्टॉप होते हैं, जो बिना कोई कुंजी दबाए एक सुर अपने आप बजाते रहते हैं। इस टिके हुए सुर को ड्रोन कहते हैं। |
| 16 | Tap each part of the drawing when it glows. | ਤਸਵੀਰ ਦਾ ਜਿਹੜਾ ਹਿੱਸਾ ਚਮਕੇ, ਉਸ ਨੂੰ ਦਬਾਓ। | चित्र का जो हिस्सा चमके, उसे दबाएँ। |
| 17 | Tap the part with the glowing yellow edge. | ਜਿਸ ਹਿੱਸੇ ਦਾ ਕਿਨਾਰਾ ਪੀਲਾ ਚਮਕ ਰਿਹਾ ਹੈ, ਉਸ ਨੂੰ ਦਬਾਓ। | जिस हिस्से का किनारा पीला चमक रहा है, उसे दबाएँ। |
| 18 | The parts glow in this order: bellows, keys, stops, drone stops. | ਹਿੱਸੇ ਇਸ ਤਰਤੀਬ ਵਿੱਚ ਚਮਕਦੇ ਹਨ: ਧੌਂਕਣੀ, ਕੁੰਜੀਆਂ, ਸਟਾਪ, ਡਰੋਨ ਸਟਾਪ। | हिस्से इस क्रम में चमकते हैं: धौंकनी, कुंजियाँ, स्टॉप, ड्रोन स्टॉप। |
| 19 | Bellows for air, keys for notes, stops to open the reeds, drone stops for a note that keeps going. | ਹਵਾ ਲਈ ਧੌਂਕਣੀ, ਸੁਰਾਂ ਲਈ ਕੁੰਜੀਆਂ, ਰੀਡਾਂ ਖੋਲ੍ਹਣ ਲਈ ਸਟਾਪ, ਅਤੇ ਲਗਾਤਾਰ ਵੱਜਦੇ ਸੁਰ ਲਈ ਡਰੋਨ ਸਟਾਪ। | हवा के लिए धौंकनी, सुरों के लिए कुंजियाँ, रीड खोलने के लिए स्टॉप, और लगातार बजते सुर के लिए ड्रोन स्टॉप। |
| 20 | Left hand: bellows. Right hand: keys. Pull a stop out before you play. | ਖੱਬਾ ਹੱਥ: ਧੌਂਕਣੀ। ਸੱਜਾ ਹੱਥ: ਕੁੰਜੀਆਂ। ਵਜਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇੱਕ ਸਟਾਪ ਬਾਹਰ ਖਿੱਚੋ। | बायाँ हाथ: धौंकनी। दायाँ हाथ: कुंजियाँ। बजाने से पहले एक स्टॉप बाहर खींचें। |

### src/harmonium/course.ts, H2 Sitting and pumping (22)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | How to sit | ਕਿਵੇਂ ਬੈਠਣਾ ਹੈ | कैसे बैठें |
| 2 | Sit on the floor with your legs crossed, or on a chair at a table. Put the harmonium flat in front of you, close enough that your elbows bend easily. | ਫ਼ਰਸ਼ ਉੱਤੇ ਚੌਕੜੀ ਮਾਰ ਕੇ ਬੈਠੋ, ਜਾਂ ਮੇਜ਼ ਕੋਲ ਕੁਰਸੀ ਉੱਤੇ। ਹਾਰਮੋਨੀਅਮ ਆਪਣੇ ਸਾਹਮਣੇ ਪੱਧਰਾ ਰੱਖੋ, ਇੰਨਾ ਨੇੜੇ ਕਿ ਕੂਹਣੀਆਂ ਸੌਖੀਆਂ ਮੁੜ ਸਕਣ। | फ़र्श पर पालथी मारकर बैठें, या मेज़ के पास कुर्सी पर। हारमोनियम अपने सामने समतल रखें, इतना पास कि कोहनियाँ आराम से मुड़ सकें। |
| 3 | Keep your back straight and your shoulders soft. The keys should be about level with your tummy, or a little higher. | ਪਿੱਠ ਸਿੱਧੀ ਰੱਖੋ ਅਤੇ ਮੋਢੇ ਢਿੱਲੇ। ਕੁੰਜੀਆਂ ਲਗਭਗ ਤੁਹਾਡੇ ਪੇਟ ਦੇ ਬਰਾਬਰ ਜਾਂ ਥੋੜ੍ਹੀਆਂ ਉੱਚੀਆਂ ਹੋਣ। | पीठ सीधी रखें और कंधे ढीले। कुंजियाँ लगभग आपके पेट के बराबर या थोड़ी ऊँची हों। |
| 4 | Your left hand rests on the bellows. Your right hand rests on the keys, fingers gently curved, as if holding a small ball. No harmonium yet? Sit the same way with the phone flat on a table. | ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ ਟਿਕਿਆ ਹੋਵੇ। ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ, ਉਂਗਲਾਂ ਥੋੜ੍ਹੀਆਂ ਮੁੜੀਆਂ, ਜਿਵੇਂ ਛੋਟੀ ਗੇਂਦ ਫੜੀ ਹੋਵੇ। ਹਾਲੇ ਹਾਰਮੋਨੀਅਮ ਨਹੀਂ ਹੈ? ਫ਼ੋਨ ਮੇਜ਼ ਉੱਤੇ ਪੱਧਰਾ ਰੱਖੋ ਅਤੇ ਇਸੇ ਤਰ੍ਹਾਂ ਬੈਠੋ। | बायाँ हाथ धौंकनी पर टिका हो। दायाँ हाथ कुंजियों पर, उँगलियाँ थोड़ी मुड़ी हुई, जैसे छोटी गेंद पकड़ी हो। अभी हारमोनियम नहीं है? फ़ोन मेज़ पर समतल रखें और इसी तरह बैठें। |
| 5 | Get comfortable, then tick each line when it is true for you. | ਆਰਾਮ ਨਾਲ ਬੈਠ ਜਾਓ, ਫਿਰ ਜਿਹੜੀ ਲਾਈਨ ਤੁਹਾਡੇ ਲਈ ਠੀਕ ਹੋਵੇ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਉਂਦੇ ਜਾਓ। | आराम से बैठ जाएँ, फिर जो पंक्ति आपके लिए सही हो उस पर निशान लगाते जाएँ। |
| 6 | I am sitting comfortably, with a straight back | ਮੇਰੀ ਪਿੱਠ ਸਿੱਧੀ ਹੈ ਅਤੇ ਮੈਂ ਆਰਾਮ ਵਿੱਚ ਹਾਂ | मेरी पीठ सीधी है और मैं आराम से हूँ |
| 7 | The harmonium (or phone) is flat in front of me | ਹਾਰਮੋਨੀਅਮ (ਜਾਂ ਫ਼ੋਨ) ਮੇਰੇ ਸਾਹਮਣੇ ਪੱਧਰਾ ਪਿਆ ਹੈ | हारमोनियम (या फ़ोन) मेरे सामने समतल रखा है |
| 8 | My left hand is on the bellows (or resting) | ਮੇਰਾ ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ ਹੈ (ਜਾਂ ਆਰਾਮ ਨਾਲ ਟਿਕਿਆ ਹੈ) | मेरा बायाँ हाथ धौंकनी पर है (या आराम से टिका है) |
| 9 | My right hand is resting on the keys | ਮੇਰਾ ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ ਟਿਕਿਆ ਹੈ | मेरा दायाँ हाथ कुंजियों पर टिका है |
| 10 | Tick the line that glows. | ਜਿਹੜੀ ਲਾਈਨ ਚਮਕ ਰਹੀ ਹੈ, ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। | जो पंक्ति चमक रही है, उस पर निशान लगाएँ। |
| 11 | No rush. Shake out your hands if they feel stiff. | ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ। ਜੇ ਹੱਥ ਆਕੜੇ ਲੱਗਣ ਤਾਂ ਉਨ੍ਹਾਂ ਨੂੰ ਝਟਕ ਕੇ ਢਿੱਲੇ ਕਰ ਲਓ। | कोई जल्दी नहीं। हाथ अकड़े लगें तो उन्हें झटककर ढीला कर लें। |
| 12 | Sit tall and relaxed: left hand on the bellows, right hand on the keys. | ਸਿੱਧੇ ਅਤੇ ਢਿੱਲੇ ਹੋ ਕੇ ਬੈਠੋ: ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ, ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ। | सीधे और ढीले होकर बैठें: बायाँ हाथ धौंकनी पर, दायाँ हाथ कुंजियों पर। |
| 13 | Straight back, soft shoulders, curved fingers. | ਸਿੱਧੀ ਪਿੱਠ, ਢਿੱਲੇ ਮੋਢੇ, ਮੁੜੀਆਂ ਉਂਗਲਾਂ। | सीधी पीठ, ढीले कंधे, मुड़ी हुई उँगलियाँ। |
| 14 | Pumping the bellows | ਧੌਂਕਣੀ ਚਲਾਉਣੀ | धौंकनी चलाना |
| 15 | Open the bellows a little, then push gently and steadily. Small, smooth strokes are better than big, fast ones. | ਧੌਂਕਣੀ ਥੋੜ੍ਹੀ ਖੋਲ੍ਹੋ, ਫਿਰ ਹੌਲੀ-ਹੌਲੀ, ਇੱਕਸਾਰ ਦਬਾਓ। ਵੱਡੇ ਤੇ ਤੇਜ਼ ਧੱਕਿਆਂ ਨਾਲੋਂ ਛੋਟੇ ਤੇ ਨਰਮ ਧੱਕੇ ਚੰਗੇ ਹਨ। | धौंकनी थोड़ी खोलें, फिर धीरे-धीरे, एक-सा दबाएँ। बड़े और तेज़ धक्कों से छोटे और नरम धक्के अच्छे हैं। |
| 16 | Keep the air going the whole time you play. If the air runs out the sound fades; if you push too hard it gets loud and harsh. | ਜਿੰਨੀ ਦੇਰ ਵਜਾਓ, ਹਵਾ ਚਲਦੀ ਰੱਖੋ। ਹਵਾ ਮੁੱਕ ਜਾਵੇ ਤਾਂ ਆਵਾਜ਼ ਮੱਧਮ ਪੈ ਜਾਂਦੀ ਹੈ; ਬਹੁਤ ਜ਼ੋਰ ਲਾਓ ਤਾਂ ਉੱਚੀ ਅਤੇ ਚੁੱਭਵੀਂ ਹੋ ਜਾਂਦੀ ਹੈ। | जितनी देर बजाएँ, हवा चलती रखें। हवा खत्म हो जाए तो आवाज़ मंद पड़ जाती है; बहुत ज़ोर लगाएँ तो तेज़ और चुभने वाली हो जाती है। |
| 17 | In this app the bellows bar on the playing screens sets how loud the keys are. Here you can practise the movement on the pad. | ਇਸ ਐਪ ਵਿੱਚ ਵਜਾਉਣ ਵਾਲੀਆਂ ਸਕ੍ਰੀਨਾਂ ਉੱਤੇ ਧੌਂਕਣੀ ਦੀ ਪੱਟੀ ਨਾਲ ਕੁੰਜੀਆਂ ਦੀ ਆਵਾਜ਼ ਵਧਦੀ-ਘਟਦੀ ਹੈ। ਇੱਥੇ ਤੁਸੀਂ ਪੈਡ ਉੱਤੇ ਹੱਥ ਚਲਾਉਣ ਦਾ ਅਭਿਆਸ ਕਰ ਸਕਦੇ ਹੋ। | इस ऐप में बजाने वाली स्क्रीनों पर धौंकनी की पट्टी से कुंजियों की आवाज़ घटती-बढ़ती है। यहाँ आप पैड पर हाथ चलाने का अभ्यास कर सकते हैं। |
| 18 | Slide your finger across the pad, slowly, four times. Each slide is one stroke. | ਪੈਡ ਉੱਤੇ ਉਂਗਲ ਹੌਲੀ-ਹੌਲੀ ਇੱਕ ਪਾਸੇ ਤੋਂ ਦੂਜੇ ਪਾਸੇ ਫੇਰੋ, ਚਾਰ ਵਾਰ। ਹਰ ਵਾਰ ਇੱਕ ਧੱਕਾ ਹੈ। | पैड पर उँगली धीरे-धीरे एक ओर से दूसरी ओर फेरें, चार बार। हर बार एक धक्का है। |
| 19 | Put your finger on the pad, slide it across, then lift. | ਉਂਗਲ ਪੈਡ ਉੱਤੇ ਰੱਖੋ, ਦੂਜੇ ਪਾਸੇ ਤੱਕ ਫੇਰੋ, ਫਿਰ ਚੁੱਕ ਲਓ। | उँगली पैड पर रखें, दूसरी ओर तक फेरें, फिर उठा लें। |
| 20 | Slow and even is perfect. | ਹੌਲੀ ਅਤੇ ਇੱਕਸਾਰ: ਇਹੀ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। | धीरे और एक-सा: यही सबसे अच्छा है। |
| 21 | Gentle, steady strokes keep the air, and the sound, flowing. | ਨਰਮ, ਇੱਕਸਾਰ ਧੱਕਿਆਂ ਨਾਲ ਹਵਾ ਵੀ ਚਲਦੀ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਆਵਾਜ਼ ਵੀ। | नरम, एक-से धक्कों से हवा भी चलती रहती है और आवाज़ भी। |
| 22 | Small, smooth strokes. Never press keys with no air. | ਛੋਟੇ, ਨਰਮ ਧੱਕੇ। ਹਵਾ ਤੋਂ ਬਿਨਾਂ ਕੁੰਜੀਆਂ ਕਦੇ ਨਾ ਦਬਾਓ। | छोटे, नरम धक्के। बिना हवा के कुंजियाँ कभी न दबाएँ। |

### src/harmonium/course.ts, H3 Finding middle Sa (19)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Black keys in twos and threes | ਦੋ-ਦੋ ਅਤੇ ਤਿੰਨ-ਤਿੰਨ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ | दो-दो और तीन-तीन काली कुंजियाँ |
| 2 | Look at the black keys. They come in groups: two together, then three together, again and again. | ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਵੇਖੋ। ਇਹ ਟੋਲੀਆਂ ਵਿੱਚ ਹਨ: ਪਹਿਲਾਂ ਦੋ ਇਕੱਠੀਆਂ, ਫਿਰ ਤਿੰਨ ਇਕੱਠੀਆਂ, ਵਾਰ-ਵਾਰ ਇਸੇ ਤਰ੍ਹਾਂ। | काली कुंजियाँ देखें। ये समूहों में हैं: पहले दो एक साथ, फिर तीन एक साथ, बार-बार इसी तरह। |
| 3 | Sa is the white key just to the left of each group of two black keys. Sa is home: most music starts and ends there. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੀ ਹਰ ਟੋਲੀ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। ਸਾ ਘਰ ਹੈ: ਬਹੁਤਾ ਸੰਗੀਤ ਇੱਥੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ ਅਤੇ ਇੱਥੇ ਹੀ ਮੁੱਕਦਾ ਹੈ। | दो काली कुंजियों के हर समूह के ठीक बाईं ओर की सफ़ेद कुंजी सा है। सा घर है: ज़्यादातर संगीत यहीं से शुरू होता है और यहीं खत्म होता है। |
| 4 | There are several Sa keys. The one near the middle is middle Sa. In this app it has an orange stripe at the top. | ਸਾ ਦੀਆਂ ਕਈ ਕੁੰਜੀਆਂ ਹਨ। ਜਿਹੜੀ ਵਿਚਕਾਰ ਜਿਹੇ ਹੈ, ਉਹ ਵਿਚਕਾਰਲਾ ਸਾ ਹੈ। ਇਸ ਐਪ ਵਿੱਚ ਉਸ ਦੇ ਉੱਪਰਲੇ ਸਿਰੇ ਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | सा की कई कुंजियाँ हैं। जो लगभग बीच में है, वह बीच का सा है। इस ऐप में उसके ऊपरी सिरे पर नारंगी पट्टी है। |
| 5 | Press middle Sa: the glowing key with the orange stripe. | ਵਿਚਕਾਰਲਾ ਸਾ ਦਬਾਓ: ਸੰਤਰੀ ਪੱਟੀ ਵਾਲੀ ਚਮਕਦੀ ਕੁੰਜੀ। | बीच का सा दबाएँ: नारंगी पट्टी वाली चमकती कुंजी। |
| 6 | Find two black keys side by side. Sa is the white key just left of them. | ਨਾਲ-ਨਾਲ ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਲੱਭੋ। ਉਨ੍ਹਾਂ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। | साथ-साथ दो काली कुंजियाँ ढूँढें। उनके ठीक बाईं ओर की सफ़ेद कुंजी सा है। |
| 7 | Look for the orange stripe at the top of the key. | ਕੁੰਜੀ ਦੇ ਉੱਪਰਲੇ ਸਿਰੇ ਤੇ ਸੰਤਰੀ ਪੱਟੀ ਲੱਭੋ। | कुंजी के ऊपरी सिरे पर नारंगी पट्टी ढूँढें। |
| 8 | Sa is the white key just left of the two black keys. Middle Sa has the orange stripe. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। ਵਿਚਕਾਰਲੇ ਸਾ ਉੱਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | दो काली कुंजियों के ठीक बाईं ओर की सफ़ेद कुंजी सा है। बीच के सा पर नारंगी पट्टी है। |
| 9 | Two black keys together: Sa is on their left. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਇਕੱਠੀਆਂ: ਸਾ ਉਨ੍ਹਾਂ ਦੇ ਖੱਬੇ ਪਾਸੇ ਹੈ। | दो काली कुंजियाँ एक साथ: सा उनके बाईं ओर है। |
| 10 | Sa, low and high | ਸਾ, ਨੀਵਾਂ ਅਤੇ ਉੱਚਾ | सा, नीचा और ऊँचा |
| 11 | Count twelve keys to the right of Sa (seven white and five black) and you reach Sa again, sounding higher. Twelve keys to the left is a lower Sa. | ਸਾ ਤੋਂ ਸੱਜੇ ਪਾਸੇ ਬਾਰਾਂ ਕੁੰਜੀਆਂ (ਸੱਤ ਚਿੱਟੀਆਂ ਅਤੇ ਪੰਜ ਕਾਲੀਆਂ) ਗਿਣੋ ਤਾਂ ਫਿਰ ਸਾ ਆ ਜਾਂਦਾ ਹੈ, ਪਰ ਉੱਚਾ। ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਖੱਬੇ ਪਾਸੇ ਨੀਵਾਂ ਸਾ ਹੈ। | सा से दाईं ओर बारह कुंजियाँ (सात सफ़ेद और पाँच काली) गिनें तो फिर सा आ जाता है, पर ऊँचा। बारह कुंजियाँ बाईं ओर नीचा सा है। |
| 12 | The keys from one Sa up to the next are called an octave. This keyboard has three: low, middle and high. | ਇੱਕ ਸਾ ਤੋਂ ਅਗਲੇ ਸਾ ਤੱਕ ਦੀਆਂ ਕੁੰਜੀਆਂ ਨੂੰ ਸਪਤਕ ਕਹਿੰਦੇ ਹਨ। ਇਸ ਕੀ-ਬੋਰਡ ਵਿੱਚ ਤਿੰਨ ਹਨ: ਨੀਵਾਂ, ਵਿਚਕਾਰਲਾ ਅਤੇ ਉੱਚਾ। | एक सा से अगले सा तक की कुंजियों को सप्तक कहते हैं। इस कीबोर्ड में तीन हैं: नीचा, बीच का और ऊँचा। |
| 13 | A dot above a note name means the high octave. A dot below means the low one. | ਸੁਰ ਦੇ ਨਾਮ ਉੱਤੇ ਬਿੰਦੀ ਦਾ ਮਤਲਬ ਉੱਚਾ ਸਪਤਕ ਹੈ। ਹੇਠਾਂ ਬਿੰਦੀ ਦਾ ਮਤਲਬ ਨੀਵਾਂ। | सुर के नाम के ऊपर बिंदी का मतलब ऊँचा सप्तक है। नीचे बिंदी का मतलब नीचा। |
| 14 | Play low Sa, then middle Sa, then high Sa. Follow the glow. | ਨੀਵਾਂ ਸਾ ਵਜਾਓ, ਫਿਰ ਵਿਚਕਾਰਲਾ ਸਾ, ਫਿਰ ਉੱਚਾ ਸਾ। ਚਮਕ ਦੇ ਪਿੱਛੇ ਚੱਲੋ। | नीचा सा बजाएँ, फिर बीच का सा, फिर ऊँचा सा। चमक के पीछे चलें। |
| 15 | Use the Low, Middle and High buttons under the keys to move along the keyboard. | ਕੀ-ਬੋਰਡ ਉੱਤੇ ਅੱਗੇ-ਪਿੱਛੇ ਜਾਣ ਲਈ ਕੁੰਜੀਆਂ ਹੇਠਲੇ "ਨੀਵਾਂ", "ਵਿਚਕਾਰਲਾ" ਅਤੇ "ਉੱਚਾ" ਬਟਨ ਵਰਤੋ। | कीबोर्ड पर आगे-पीछे जाने के लिए कुंजियों के नीचे के "नीचा", "बीच का" और "ऊँचा" बटन इस्तेमाल करें। |
| 16 | The glow moves for you. Press it, then look for the next one. | ਚਮਕ ਆਪਣੇ ਆਪ ਅੱਗੇ ਜਾਂਦੀ ਹੈ। ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ, ਫਿਰ ਅਗਲੀ ਵੇਖੋ। | चमक अपने आप आगे बढ़ती है। चमकती कुंजी दबाएँ, फिर अगली देखें। |
| 17 | Sa comes again and again along the keys: low, middle and high. | ਕੁੰਜੀਆਂ ਉੱਤੇ ਸਾ ਵਾਰ-ਵਾਰ ਆਉਂਦਾ ਹੈ: ਨੀਵਾਂ, ਵਿਚਕਾਰਲਾ ਅਤੇ ਉੱਚਾ। | कुंजियों पर सा बार-बार आता है: नीचा, बीच का और ऊँचा। |
| 18 | Every Sa sounds like home; the octave tells you how high or low. | ਹਰ ਸਾ ਘਰ ਵਰਗਾ ਲੱਗਦਾ ਹੈ; ਸਪਤਕ ਦੱਸਦਾ ਹੈ ਕਿ ਉਹ ਕਿੰਨਾ ਉੱਚਾ ਜਾਂ ਨੀਵਾਂ ਹੈ। | हर सा घर जैसा लगता है; सप्तक बताता है कि वह कितना ऊँचा या नीचा है। |
| 19 | Twelve keys up from Sa is Sa again: one octave higher. | ਸਾ ਤੋਂ ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਉੱਪਰ ਫਿਰ ਸਾ ਹੈ: ਇੱਕ ਸਪਤਕ ਉੱਚਾ। | सा से बारह कुंजियाँ ऊपर फिर सा है: एक सप्तक ऊँचा। |

### src/harmonium/course.ts, H4 The seven notes (26)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Sa, Re, Ga | ਸਾ, ਰੇ, ਗਾ | सा, रे, ग |
| 2 | Kirtan uses seven main notes, called swaras (or sur): Sa, Re, Ga, Ma, Pa, Dha and Ni. Said in order, they are called sargam. | ਕੀਰਤਨ ਵਿੱਚ ਸੱਤ ਮੁੱਖ ਸੁਰ ਵਰਤੇ ਜਾਂਦੇ ਹਨ, ਜਿਨ੍ਹਾਂ ਨੂੰ ਸਵਰ ਵੀ ਕਹਿੰਦੇ ਹਨ: ਸਾ, ਰੇ, ਗਾ, ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ। ਤਰਤੀਬ ਨਾਲ ਬੋਲੋ ਤਾਂ ਇਹ ਸਰਗਮ ਹੈ। | कीर्तन में सात मुख्य सुर इस्तेमाल होते हैं, जिन्हें स्वर भी कहते हैं: सा, रे, ग, म, प, ध और नि। क्रम से बोलें तो यह सरगम है। |
| 3 | Start with the first three. From middle Sa, walk right along the white keys: Sa, Re, Ga. | ਪਹਿਲੇ ਤਿੰਨ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ਵਿਚਕਾਰਲੇ ਸਾ ਤੋਂ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਸੱਜੇ ਪਾਸੇ ਚੱਲੋ: ਸਾ, ਰੇ, ਗਾ। | पहले तीन से शुरू करें। बीच के सा से सफ़ेद कुंजियों पर दाईं ओर चलें: सा, रे, ग। |
| 4 | In writing, each note is often shortened to its first letter: S, R, G. | ਲਿਖਣ ਵੇਲੇ ਅਕਸਰ ਹਰ ਸੁਰ ਦੇ ਅੰਗਰੇਜ਼ੀ ਨਾਮ ਦਾ ਪਹਿਲਾ ਅੱਖਰ ਹੀ ਲਿਖਿਆ ਜਾਂਦਾ ਹੈ: S, R, G। | लिखते समय अक्सर हर सुर के अंग्रेज़ी नाम का पहला अक्षर ही लिखा जाता है: S, R, G। |
| 5 | Play Sa, Re, Ga: one white key at a time, moving right. | ਸਾ, ਰੇ, ਗਾ ਵਜਾਓ: ਇੱਕ-ਇੱਕ ਚਿੱਟੀ ਕੁੰਜੀ, ਸੱਜੇ ਪਾਸੇ ਜਾਂਦੇ ਹੋਏ। | सा, रे, ग बजाएँ: एक-एक सफ़ेद कुंजी, दाईं ओर जाते हुए। |
| 6 | Each note is the next white key to the right. | ਹਰ ਅਗਲਾ ਸੁਰ ਸੱਜੇ ਪਾਸੇ ਦੀ ਅਗਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | हर अगला सुर दाईं ओर की अगली सफ़ेद कुंजी है। |
| 7 | Say the names aloud as you press: Sa, Re, Ga. | ਦਬਾਉਂਦੇ ਸਮੇਂ ਨਾਮ ਉੱਚੀ ਬੋਲੋ: ਸਾ, ਰੇ, ਗਾ। | दबाते समय नाम ज़ोर से बोलें: सा, रे, ग। |
| 8 | Sa, Re, Ga are three white keys in a row, starting from Sa. | ਸਾ, ਰੇ, ਗਾ ਸਾ ਤੋਂ ਸ਼ੁਰੂ ਹੋ ਕੇ ਨਾਲ-ਨਾਲ ਤਿੰਨ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਹਨ। | सा, रे, ग सा से शुरू होकर साथ-साथ की तीन सफ़ेद कुंजियाँ हैं। |
| 9 | S R G = Sa Re Ga: three white keys in a row. | S R G = ਸਾ ਰੇ ਗਾ: ਨਾਲ-ਨਾਲ ਤਿੰਨ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। | S R G = सा रे ग: साथ-साथ की तीन सफ़ेद कुंजियाँ। |
| 10 | Ma, Pa, Dha, Ni | ਮਾ, ਪਾ, ਧਾ, ਨੀ | म, प, ध, नि |
| 11 | Keep walking right on the white keys. After Ga come Ma, Pa, Dha and Ni. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਸੱਜੇ ਪਾਸੇ ਚੱਲਦੇ ਜਾਓ। ਗਾ ਤੋਂ ਬਾਅਦ ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ ਆਉਂਦੇ ਹਨ। | सफ़ेद कुंजियों पर दाईं ओर चलते जाएँ। ग के बाद म, प, ध और नि आते हैं। |
| 12 | Pa sounds strong and steady with Sa, like a second home. Listen for it. | ਪਾ ਸਾ ਦੇ ਨਾਲ ਤਕੜਾ ਅਤੇ ਟਿਕਵਾਂ ਲੱਗਦਾ ਹੈ, ਜਿਵੇਂ ਦੂਜਾ ਘਰ। ਇਸ ਨੂੰ ਧਿਆਨ ਨਾਲ ਸੁਣੋ। | प सा के साथ मज़बूत और टिका हुआ लगता है, जैसे दूसरा घर। इसे ध्यान से सुनें। |
| 13 | Their letters are M, P, D and N. | ਇਨ੍ਹਾਂ ਦੇ ਅੱਖਰ M, P, D ਅਤੇ N ਹਨ। | इनके अक्षर M, P, D और N हैं। |
| 14 | Play Ma, Pa, Dha, Ni, moving right on the white keys. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਸੱਜੇ ਪਾਸੇ ਜਾਂਦੇ ਹੋਏ ਮਾ, ਪਾ, ਧਾ, ਨੀ ਵਜਾਓ। | सफ़ेद कुंजियों पर दाईं ओर जाते हुए म, प, ध, नि बजाएँ। |
| 15 | Ma is the white key just after Ga. | ਮਾ ਗਾ ਤੋਂ ਬਿਲਕੁਲ ਅਗਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | म ग के ठीक बाद की सफ़ेद कुंजी है। |
| 16 | Ni is the last white key before the next Sa. | ਨੀ ਅਗਲੇ ਸਾ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲੀ ਆਖ਼ਰੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। | नि अगले सा से पहले की आख़िरी सफ़ेद कुंजी है। |
| 17 | Ma, Pa, Dha, Ni follow Ga on the white keys. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਗਾ ਤੋਂ ਬਾਅਦ ਮਾ, ਪਾ, ਧਾ, ਨੀ ਆਉਂਦੇ ਹਨ। | सफ़ेद कुंजियों पर ग के बाद म, प, ध, नि आते हैं। |
| 18 | M P D N = Ma Pa Dha Ni. | M P D N = ਮਾ ਪਾ ਧਾ ਨੀ। | M P D N = म प ध नि। |
| 19 | All seven, and Sa again | ਸਾਰੇ ਸੱਤ, ਅਤੇ ਫਿਰ ਸਾ | सातों, और फिर सा |
| 20 | Now all of them: Sa Re Ga Ma Pa Dha Ni. After Ni comes Sa again, one octave higher. | ਹੁਣ ਸਾਰੇ ਇਕੱਠੇ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ। ਨੀ ਤੋਂ ਬਾਅਦ ਫਿਰ ਸਾ ਆਉਂਦਾ ਹੈ, ਇੱਕ ਸਪਤਕ ਉੱਚਾ। | अब सब एक साथ: सा रे ग म प ध नि। नि के बाद फिर सा आता है, एक सप्तक ऊँचा। |
| 21 | That high Sa makes eight keys in all, from Sa to Sa. | ਉਸ ਉੱਚੇ ਸਾ ਸਮੇਤ, ਸਾ ਤੋਂ ਸਾ ਤੱਕ ਕੁੱਲ ਅੱਠ ਕੁੰਜੀਆਂ ਬਣਦੀਆਂ ਹਨ। | उस ऊँचे सा सहित, सा से सा तक कुल आठ कुंजियाँ बनती हैं। |
| 22 | Play all seven notes and the high Sa, one after another. | ਸਾਰੇ ਸੱਤ ਸੁਰ ਅਤੇ ਉੱਚਾ ਸਾ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਵਜਾਓ। | सातों सुर और ऊँचा सा, एक के बाद एक बजाएँ। |
| 23 | Every note here is a white key. Just keep moving right. | ਇੱਥੇ ਹਰ ਸੁਰ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਬੱਸ ਸੱਜੇ ਪਾਸੇ ਚੱਲਦੇ ਜਾਓ। | यहाँ हर सुर सफ़ेद कुंजी है। बस दाईं ओर चलते जाएँ। |
| 24 | If you lose your place, look for the glow. | ਜੇ ਭੁੱਲ ਜਾਓ ਕਿ ਕਿੱਥੇ ਸੀ, ਤਾਂ ਚਮਕ ਲੱਭੋ। | अगर भूल जाएँ कि कहाँ थे, तो चमक ढूँढें। |
| 25 | Sa Re Ga Ma Pa Dha Ni, then Sa again: eight white keys. | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ, ਫਿਰ ਮੁੜ ਸਾ: ਅੱਠ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। | सा रे ग म प ध नि, फिर दोबारा सा: आठ सफ़ेद कुंजियाँ। |
| 26 | S R G M P D N S'. The dot or mark after S means the high Sa. | S R G M P D N S'। S ਤੋਂ ਬਾਅਦ ਬਿੰਦੀ ਜਾਂ ਨਿਸ਼ਾਨ ਦਾ ਮਤਲਬ ਉੱਚਾ ਸਾ ਹੈ। | S R G M P D N S'। S के बाद बिंदी या निशान का मतलब ऊँचा सा है। |

### src/harmonium/course.ts, H5 White and black keys (29)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Soft notes on black keys | ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ ਕੋਮਲ ਸੁਰ | काली कुंजियों पर कोमल सुर |
| 2 | The seven notes you know are all white keys. These plain forms are called shuddh, which means natural. | ਜਿਹੜੇ ਸੱਤ ਸੁਰ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ, ਉਹ ਸਾਰੇ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਹਨ। ਇਨ੍ਹਾਂ ਸਾਦੇ ਰੂਪਾਂ ਨੂੰ ਸ਼ੁੱਧ ਕਹਿੰਦੇ ਹਨ, ਯਾਨੀ ਕੁਦਰਤੀ। | जो सात सुर आप जानते हैं, वे सब सफ़ेद कुंजियाँ हैं। इन सादे रूपों को शुद्ध कहते हैं, यानी प्राकृतिक। |
| 3 | Re, Ga, Dha and Ni also have a softer form one key to the left, on a black key. The soft form is called komal. In this app komal notes are underlined. | ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਦਾ ਇੱਕ ਨਰਮ ਰੂਪ ਵੀ ਹੈ, ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ, ਕਾਲੀ ਕੁੰਜੀ ਉੱਤੇ। ਨਰਮ ਰੂਪ ਨੂੰ ਕੋਮਲ ਕਹਿੰਦੇ ਹਨ। ਇਸ ਐਪ ਵਿੱਚ ਕੋਮਲ ਸੁਰਾਂ ਦੇ ਹੇਠਾਂ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | रे, ग, ध और नि का एक नरम रूप भी है, एक कुंजी बाईं ओर, काली कुंजी पर। नरम रूप को कोमल कहते हैं। इस ऐप में कोमल सुरों के नीचे रेखा होती है। |
| 4 | Listen to Re, then komal Re: the komal one is a little lower and gentler. | ਰੇ ਸੁਣੋ, ਫਿਰ ਕੋਮਲ ਰੇ: ਕੋਮਲ ਵਾਲਾ ਥੋੜ੍ਹਾ ਨੀਵਾਂ ਅਤੇ ਨਰਮ ਹੈ। | रे सुनें, फिर कोमल रे: कोमल वाला थोड़ा नीचा और नरम है। |
| 5 | Play Re, then komal Re, then Ga, then komal Ga. | ਰੇ ਵਜਾਓ, ਫਿਰ ਕੋਮਲ ਰੇ, ਫਿਰ ਗਾ, ਫਿਰ ਕੋਮਲ ਗਾ। | रे बजाएँ, फिर कोमल रे, फिर ग, फिर कोमल ग। |
| 6 | Komal is one key to the left: the black key just before the white one. | ਕੋਮਲ ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ ਹੈ: ਚਿੱਟੀ ਕੁੰਜੀ ਤੋਂ ਬਿਲਕੁਲ ਪਹਿਲਾਂ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ। | कोमल एक कुंजी बाईं ओर है: सफ़ेद कुंजी से ठीक पहले की काली कुंजी। |
| 7 | The underlined name is the komal note. | ਜਿਸ ਨਾਮ ਹੇਠਾਂ ਲਕੀਰ ਹੈ, ਉਹ ਕੋਮਲ ਸੁਰ ਹੈ। | जिस नाम के नीचे रेखा है, वह कोमल सुर है। |
| 8 | Shuddh notes are the white keys; komal Re, Ga, Dha and Ni are one key to the left. | ਸ਼ੁੱਧ ਸੁਰ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਹਨ; ਕੋਮਲ ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ ਹਨ। | शुद्ध सुर सफ़ेद कुंजियाँ हैं; कोमल रे, ग, ध और नि एक कुंजी बाईं ओर हैं। |
| 9 | Komal means soft: the key just to the left, a little lower. | ਕੋਮਲ ਦਾ ਮਤਲਬ ਹੈ ਨਰਮ: ਬਿਲਕੁਲ ਖੱਬੇ ਵਾਲੀ ਕੁੰਜੀ, ਆਵਾਜ਼ ਥੋੜ੍ਹੀ ਨੀਵੀਂ। | कोमल का मतलब है नरम: ठीक बाईं ओर की कुंजी, आवाज़ थोड़ी नीची। |
| 10 | Komal = soft = one key left. Only Re, Ga, Dha and Ni can be komal. | ਕੋਮਲ = ਨਰਮ = ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ। ਸਿਰਫ਼ ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਕੋਮਲ ਹੋ ਸਕਦੇ ਹਨ। | कोमल = नरम = एक कुंजी बाईं ओर। सिर्फ़ रे, ग, ध और नि कोमल हो सकते हैं। |
| 11 | Tivra Ma | ਤੀਵਰ ਮਾ | तीव्र म |
| 12 | Ma is different. Its other form is one key to the right, on a black key, and sounds a little higher. It is called tivra Ma, which means sharp Ma. | ਮਾ ਵੱਖਰਾ ਹੈ। ਇਸ ਦਾ ਦੂਜਾ ਰੂਪ ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ, ਕਾਲੀ ਕੁੰਜੀ ਉੱਤੇ ਹੈ ਅਤੇ ਥੋੜ੍ਹਾ ਉੱਚਾ ਵੱਜਦਾ ਹੈ। ਇਸ ਨੂੰ ਤੀਵਰ ਮਾ ਕਹਿੰਦੇ ਹਨ, ਯਾਨੀ ਤਿੱਖਾ ਮਾ। | म अलग है। इसका दूसरा रूप एक कुंजी दाईं ओर, काली कुंजी पर है और थोड़ा ऊँचा बजता है। इसे तीव्र म कहते हैं, यानी तीखा म। |
| 13 | In this app tivra Ma has a small line above its name. | ਇਸ ਐਪ ਵਿੱਚ ਤੀਵਰ ਮਾ ਦੇ ਨਾਮ ਉੱਤੇ ਛੋਟੀ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | इस ऐप में तीव्र म के नाम के ऊपर छोटी रेखा होती है। |
| 14 | Sa and Pa never change. They have only one form each. | ਸਾ ਅਤੇ ਪਾ ਕਦੇ ਨਹੀਂ ਬਦਲਦੇ। ਇਨ੍ਹਾਂ ਦਾ ਇੱਕ-ਇੱਕ ਹੀ ਰੂਪ ਹੈ। | सा और प कभी नहीं बदलते। इनका एक-एक ही रूप है। |
| 15 | Play Ma, then tivra Ma, then Ma again. | ਮਾ ਵਜਾਓ, ਫਿਰ ਤੀਵਰ ਮਾ, ਫਿਰ ਮੁੜ ਮਾ। | म बजाएँ, फिर तीव्र म, फिर दोबारा म। |
| 16 | Tivra Ma is the black key just to the right of Ma. | ਤੀਵਰ ਮਾ, ਮਾ ਦੇ ਬਿਲਕੁਲ ਸੱਜੇ ਪਾਸੇ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ। | तीव्र म, म के ठीक दाईं ओर की काली कुंजी है। |
| 17 | Back to Ma: the white key just to the left. | ਮਾ ਉੱਤੇ ਵਾਪਸ: ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ। | म पर वापस: ठीक बाईं ओर की सफ़ेद कुंजी। |
| 18 | Tivra means sharp: tivra Ma is the key just to the right of Ma, a little higher. | ਤੀਵਰ ਦਾ ਮਤਲਬ ਹੈ ਤਿੱਖਾ: ਤੀਵਰ ਮਾ, ਮਾ ਦੇ ਬਿਲਕੁਲ ਸੱਜੇ ਵਾਲੀ ਕੁੰਜੀ ਹੈ, ਆਵਾਜ਼ ਥੋੜ੍ਹੀ ਉੱਚੀ। | तीव्र का मतलब है तीखा: तीव्र म, म के ठीक दाईं ओर की कुंजी है, आवाज़ थोड़ी ऊँची। |
| 19 | Tivra Ma is one key to the right of Ma; Sa and Pa never change. | ਤੀਵਰ ਮਾ, ਮਾ ਤੋਂ ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ ਹੈ; ਸਾ ਅਤੇ ਪਾ ਕਦੇ ਨਹੀਂ ਬਦਲਦੇ। | तीव्र म, म से एक कुंजी दाईं ओर है; सा और प कभी नहीं बदलते। |
| 20 | Tivra = sharp = one key right. Only Ma can be tivra. | ਤੀਵਰ = ਤਿੱਖਾ = ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ। ਸਿਰਫ਼ ਮਾ ਤੀਵਰ ਹੋ ਸਕਦਾ ਹੈ। | तीव्र = तीखा = एक कुंजी दाईं ओर। सिर्फ़ म तीव्र हो सकता है। |
| 21 | All twelve keys | ਸਾਰੀਆਂ ਬਾਰਾਂ ਕੁੰਜੀਆਂ | सारी बारह कुंजियाँ |
| 22 | From Sa up to the next Sa there are twelve keys: seven white and five black. Now every one of them has a name. | ਸਾ ਤੋਂ ਅਗਲੇ ਸਾ ਤੱਕ ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਹਨ: ਸੱਤ ਚਿੱਟੀਆਂ ਅਤੇ ਪੰਜ ਕਾਲੀਆਂ। ਹੁਣ ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਹਰ ਇੱਕ ਦਾ ਨਾਮ ਤੁਸੀਂ ਜਾਣਦੇ ਹੋ। | सा से अगले सा तक बारह कुंजियाँ हैं: सात सफ़ेद और पाँच काली। अब इनमें से हर एक का नाम आप जानते हैं। |
| 23 | Play them all, one after another, white and black. Go slowly and listen to each one. | ਸਾਰੀਆਂ ਨੂੰ ਵਜਾਓ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ, ਚਿੱਟੀਆਂ ਵੀ ਤੇ ਕਾਲੀਆਂ ਵੀ। ਹੌਲੀ ਚੱਲੋ ਅਤੇ ਹਰ ਇੱਕ ਨੂੰ ਸੁਣੋ। | सबको बजाएँ, एक के बाद एक, सफ़ेद भी और काली भी। धीरे चलें और हर एक को सुनें। |
| 24 | Play every key from middle Sa to high Sa, white and black, moving right. | ਵਿਚਕਾਰਲੇ ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਹਰ ਕੁੰਜੀ ਵਜਾਓ, ਚਿੱਟੀ ਅਤੇ ਕਾਲੀ, ਸੱਜੇ ਪਾਸੇ ਜਾਂਦੇ ਹੋਏ। | बीच के सा से ऊँचे सा तक हर कुंजी बजाएँ, सफ़ेद और काली, दाईं ओर जाते हुए। |
| 25 | Every next key is the very next one to the right, black or white. | ਹਰ ਵਾਰ ਬਿਲਕੁਲ ਨਾਲ ਵਾਲੀ ਸੱਜੀ ਕੁੰਜੀ ਆਉਂਦੀ ਹੈ, ਭਾਵੇਂ ਕਾਲੀ ਹੋਵੇ ਜਾਂ ਚਿੱਟੀ। | हर बार ठीक साथ वाली दाईं कुंजी आती है, चाहे काली हो या सफ़ेद। |
| 26 | Missed one? Just press the glowing key; nothing is lost. | ਕੋਈ ਖੁੰਝ ਗਈ? ਬੱਸ ਚਮਕਦੀ ਕੁੰਜੀ ਦਬਾਓ; ਕੁਝ ਨਹੀਂ ਵਿਗੜਿਆ। | कोई छूट गई? बस चमकती कुंजी दबाएँ; कुछ नहीं बिगड़ा। |
| 27 | From Sa up to the next Sa there are twelve keys, white and black. | ਸਾ ਤੋਂ ਅਗਲੇ ਸਾ ਤੱਕ ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਹਨ, ਚਿੱਟੀਆਂ ਅਤੇ ਕਾਲੀਆਂ। | सा से अगले सा तक बारह कुंजियाँ हैं, सफ़ेद और काली। |
| 28 | Twelve keys make an octave: seven shuddh, four komal and one tivra. | ਬਾਰਾਂ ਕੁੰਜੀਆਂ ਨਾਲ ਇੱਕ ਸਪਤਕ ਬਣਦਾ ਹੈ: ਸੱਤ ਸ਼ੁੱਧ, ਚਾਰ ਕੋਮਲ ਅਤੇ ਇੱਕ ਤੀਵਰ। | बारह कुंजियों से एक सप्तक बनता है: सात शुद्ध, चार कोमल और एक तीव्र। |
| 29 | White and black, every key in turn: S r R g G M M# P d D n N S'. | ਚਿੱਟੀ ਅਤੇ ਕਾਲੀ, ਹਰ ਕੁੰਜੀ ਵਾਰੀ ਸਿਰ: S r R g G M M# P d D n N S'। | सफ़ेद और काली, हर कुंजी बारी-बारी से: S r R g G M M# P d D n N S'। |

### src/harmonium/course.ts, H6 Up and down the scale (25)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Going up: aroh | ਉੱਪਰ ਜਾਣਾ: ਆਰੋਹ | ऊपर जाना: आरोह |
| 2 | Playing the notes one after another in order is playing a scale. | ਸੁਰਾਂ ਨੂੰ ਤਰਤੀਬ ਨਾਲ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਵਜਾਉਣਾ ਸੁਰਾਂ ਦੀ ਪੌੜੀ, ਯਾਨੀ ਸਕੇਲ, ਵਜਾਉਣਾ ਹੈ। | सुरों को क्रम से एक के बाद एक बजाना सुरों की सीढ़ी, यानी स्केल, बजाना है। |
| 3 | Going up from Sa to high Sa is called aroh. | ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਉੱਪਰ ਜਾਣ ਨੂੰ ਆਰੋਹ ਕਹਿੰਦੇ ਹਨ। | सा से ऊँचे सा तक ऊपर जाने को आरोह कहते हैं। |
| 4 | Keep each key down until you press the next one, so the notes join smoothly. | ਅਗਲੀ ਕੁੰਜੀ ਦਬਾਉਣ ਤੱਕ ਪਹਿਲੀ ਦੱਬੀ ਰੱਖੋ, ਤਾਂ ਜੋ ਸੁਰ ਇੱਕ-ਦੂਜੇ ਨਾਲ ਸੋਹਣੇ ਜੁੜ ਜਾਣ। | अगली कुंजी दबाने तक पहली दबाए रखें, ताकि सुर एक-दूसरे से अच्छी तरह जुड़ जाएँ। |
| 5 | Play up from middle Sa to high Sa, smoothly. | ਵਿਚਕਾਰਲੇ ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਜੋੜ ਕੇ ਵਜਾਓ। | बीच के सा से ऊँचे सा तक जोड़कर बजाएँ। |
| 6 | Up means moving right. | ਉੱਪਰ ਦਾ ਮਤਲਬ ਹੈ ਸੱਜੇ ਪਾਸੇ ਜਾਣਾ। | ऊपर का मतलब है दाईं ओर जाना। |
| 7 | Press the next key just as you lift the last one. | ਜਿਵੇਂ ਹੀ ਪਿਛਲੀ ਕੁੰਜੀ ਛੱਡੋ, ਉਸੇ ਵੇਲੇ ਅਗਲੀ ਦਬਾਓ। | जैसे ही पिछली कुंजी छोड़ें, उसी समय अगली दबाएँ। |
| 8 | Aroh is the scale going up, from Sa to high Sa. | ਆਰੋਹ ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਚੜ੍ਹਨਾ ਹੈ, ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ। | आरोह सुरों की सीढ़ी चढ़ना है, सा से ऊँचे सा तक। |
| 9 | Aroh: up, to the right. | ਆਰੋਹ: ਉੱਪਰ, ਸੱਜੇ ਪਾਸੇ। | आरोह: ऊपर, दाईं ओर। |
| 10 | Coming down: avroh | ਹੇਠਾਂ ਆਉਣਾ: ਅਵਰੋਹ | नीचे आना: अवरोह |
| 11 | Coming down from high Sa back to Sa is called avroh. | ਉੱਚੇ ਸਾ ਤੋਂ ਵਾਪਸ ਸਾ ਤੱਕ ਹੇਠਾਂ ਆਉਣ ਨੂੰ ਅਵਰੋਹ ਕਹਿੰਦੇ ਹਨ। | ऊँचे सा से वापस सा तक नीचे आने को अवरोह कहते हैं। |
| 12 | It is the same keys in the other direction, moving left. | ਕੁੰਜੀਆਂ ਉਹੀ ਹਨ, ਬੱਸ ਉਲਟੇ ਪਾਸੇ, ਖੱਬੇ ਵੱਲ ਜਾਂਦੇ ਹੋਏ। | कुंजियाँ वही हैं, बस उलटी दिशा में, बाईं ओर जाते हुए। |
| 13 | Play down from high Sa to middle Sa. | ਉੱਚੇ ਸਾ ਤੋਂ ਵਿਚਕਾਰਲੇ ਸਾ ਤੱਕ ਹੇਠਾਂ ਵੱਲ ਵਜਾਓ। | ऊँचे सा से बीच के सा तक नीचे की ओर बजाएँ। |
| 14 | Down means moving left. | ਹੇਠਾਂ ਦਾ ਮਤਲਬ ਹੈ ਖੱਬੇ ਪਾਸੇ ਜਾਣਾ। | नीचे का मतलब है बाईं ओर जाना। |
| 15 | Start on high Sa: the glowing key on the right. | ਉੱਚੇ ਸਾ ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ: ਸੱਜੇ ਪਾਸੇ ਵਾਲੀ ਚਮਕਦੀ ਕੁੰਜੀ। | ऊँचे सा से शुरू करें: दाईं ओर की चमकती कुंजी। |
| 16 | Avroh is the scale coming down, from high Sa to Sa. | ਅਵਰੋਹ ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਉਤਰਨਾ ਹੈ, ਉੱਚੇ ਸਾ ਤੋਂ ਸਾ ਤੱਕ। | अवरोह सुरों की सीढ़ी उतरना है, ऊँचे सा से सा तक। |
| 17 | Avroh: down, to the left. | ਅਵਰੋਹ: ਹੇਠਾਂ, ਖੱਬੇ ਪਾਸੇ। | अवरोह: नीचे, बाईं ओर। |
| 18 | Up and down together | ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ, ਇਕੱਠੇ | ऊपर और नीचे, एक साथ |
| 19 | Now join them: aroh then avroh, up to high Sa and straight back down. | ਹੁਣ ਦੋਵਾਂ ਨੂੰ ਜੋੜੋ: ਪਹਿਲਾਂ ਆਰੋਹ, ਫਿਰ ਅਵਰੋਹ; ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਓ ਅਤੇ ਸਿੱਧੇ ਵਾਪਸ ਆਓ। | अब दोनों को जोड़ें: पहले आरोह, फिर अवरोह; ऊँचे सा तक जाएँ और सीधे वापस आएँ। |
| 20 | Play high Sa once only, at the top, then turn around. | ਸਿਖਰ ਤੇ ਉੱਚਾ ਸਾ ਸਿਰਫ਼ ਇੱਕ ਵਾਰ ਵਜਾਓ, ਫਿਰ ਮੁੜੋ। | सबसे ऊपर ऊँचा सा सिर्फ़ एक बार बजाएँ, फिर मुड़ें। |
| 21 | Play up to high Sa and back down to Sa. | ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਓ ਅਤੇ ਵਾਪਸ ਸਾ ਤੱਕ ਆਓ। | ऊँचे सा तक जाएँ और वापस सा तक आएँ। |
| 22 | At high Sa, turn around and go left. | ਉੱਚੇ ਸਾ ਤੋਂ ਮੁੜੋ ਅਤੇ ਖੱਬੇ ਪਾਸੇ ਚੱਲੋ। | ऊँचे सा से मुड़ें और बाईं ओर चलें। |
| 23 | Steady is better than fast. | ਤੇਜ਼ ਨਾਲੋਂ ਟਿਕਵਾਂ ਚੰਗਾ ਹੈ। | तेज़ से सधा हुआ अच्छा है। |
| 24 | Up and down the scale in one go: aroh and avroh. | ਇੱਕੋ ਵਾਰ ਵਿੱਚ ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ: ਆਰੋਹ ਅਤੇ ਅਵਰੋਹ। | एक ही बार में ऊपर और नीचे: आरोह और अवरोह। |
| 25 | Up to high Sa, then straight back down. | ਉੱਚੇ ਸਾ ਤੱਕ, ਫਿਰ ਸਿੱਧੇ ਵਾਪਸ ਹੇਠਾਂ। | ऊँचे सा तक, फिर सीधे वापस नीचे। |

### src/harmonium/course.ts, H7 Little patterns (25)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Finger numbers | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ | उँगलियों के नंबर |
| 2 | Give the fingers of your right hand numbers: thumb 1, pointing finger 2, middle finger 3, ring finger 4, little finger 5. These are finger numbers. | ਸੱਜੇ ਹੱਥ ਦੀਆਂ ਉਂਗਲਾਂ ਨੂੰ ਨੰਬਰ ਦਿਓ: ਅੰਗੂਠਾ 1, ਅੰਗੂਠੇ ਨਾਲ ਦੀ ਉਂਗਲ 2, ਵਿਚਕਾਰਲੀ ਉਂਗਲ 3, ਉਸ ਤੋਂ ਅਗਲੀ ਉਂਗਲ 4, ਛੋਟੀ ਉਂਗਲ 5। ਇਹ ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ ਹਨ। | दाएँ हाथ की उँगलियों को नंबर दें: अँगूठा 1, तर्जनी 2, बीच की उँगली 3, अनामिका 4, सबसे छोटी उँगली 5। ये उँगलियों के नंबर हैं। |
| 3 | Put 1 on Sa, 2 on Re, 3 on Ga, 4 on Ma and 5 on Pa. Now each finger has its own key and your hand hardly moves. | 1 ਸਾ ਉੱਤੇ, 2 ਰੇ ਉੱਤੇ, 3 ਗਾ ਉੱਤੇ, 4 ਮਾ ਉੱਤੇ ਅਤੇ 5 ਪਾ ਉੱਤੇ ਰੱਖੋ। ਹੁਣ ਹਰ ਉਂਗਲ ਦੀ ਆਪਣੀ ਕੁੰਜੀ ਹੈ ਅਤੇ ਹੱਥ ਲਗਭਗ ਹਿੱਲਦਾ ਹੀ ਨਹੀਂ। | 1 सा पर, 2 रे पर, 3 ग पर, 4 म पर और 5 प पर रखें। अब हर उँगली की अपनी कुंजी है और हाथ लगभग हिलता ही नहीं। |
| 4 | On a phone one finger is fine. On a real harmonium, use the numbers. | ਫ਼ੋਨ ਉੱਤੇ ਇੱਕ ਉਂਗਲ ਵੀ ਠੀਕ ਹੈ। ਅਸਲੀ ਹਾਰਮੋਨੀਅਮ ਉੱਤੇ ਨੰਬਰਾਂ ਅਨੁਸਾਰ ਵਜਾਓ। | फ़ोन पर एक उँगली भी ठीक है। असली हारमोनियम पर नंबरों के अनुसार बजाएँ। |
| 5 | Play Sa to Pa, one finger for each key: 1 2 3 4 5. | ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਵਜਾਓ, ਹਰ ਕੁੰਜੀ ਲਈ ਇੱਕ ਉਂਗਲ: 1 2 3 4 5। | सा से प तक बजाएँ, हर कुंजी के लिए एक उँगली: 1 2 3 4 5। |
| 6 | Thumb on Sa, little finger on Pa. | ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ, ਛੋਟੀ ਉਂਗਲ ਪਾ ਉੱਤੇ। | अँगूठा सा पर, सबसे छोटी उँगली प पर। |
| 7 | Keep your fingers curved and close to the keys. | ਉਂਗਲਾਂ ਮੁੜੀਆਂ ਹੋਈਆਂ ਅਤੇ ਕੁੰਜੀਆਂ ਦੇ ਨੇੜੇ ਰੱਖੋ। | उँगलियाँ मुड़ी हुई और कुंजियों के पास रखें। |
| 8 | Fingers 1 to 5 sit on Sa to Pa. | ਉਂਗਲਾਂ 1 ਤੋਂ 5, ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਟਿਕਦੀਆਂ ਹਨ। | उँगलियाँ 1 से 5, सा से प तक टिकती हैं। |
| 9 | Thumb 1 on Sa, 2 Re, 3 Ga, 4 Ma, 5 Pa. | ਅੰਗੂਠਾ 1 ਸਾ ਉੱਤੇ, 2 ਰੇ, 3 ਗਾ, 4 ਮਾ, 5 ਪਾ। | अँगूठा 1 सा पर, 2 रे, 3 ग, 4 म, 5 प। |
| 10 | A 3-note pattern | 3 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ | 3 सुरों का अलंकार |
| 11 | A pattern is a little group of notes that you repeat, starting one step higher each time. Patterns like these are called alankars. They make your fingers even and train your ear. | ਸੁਰਾਂ ਦੀ ਛੋਟੀ ਟੋਲੀ ਨੂੰ ਹਰ ਵਾਰ ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਕਰਕੇ ਦੁਹਰਾਓ ਤਾਂ ਇੱਕ ਪੈਟਰਨ ਬਣਦਾ ਹੈ। ਅਜਿਹੇ ਪੈਟਰਨਾਂ ਨੂੰ ਅਲੰਕਾਰ ਕਹਿੰਦੇ ਹਨ। ਇਨ੍ਹਾਂ ਨਾਲ ਉਂਗਲਾਂ ਇੱਕਸਾਰ ਚੱਲਦੀਆਂ ਹਨ ਅਤੇ ਕੰਨ ਸੁਰ ਪਛਾਣਨਾ ਸਿੱਖਦੇ ਹਨ। | सुरों के छोटे समूह को हर बार एक सुर ऊपर से शुरू करके दोहराएँ तो एक पैटर्न बनता है। ऐसे पैटर्न को अलंकार कहते हैं। इनसे उँगलियाँ एक-सी चलती हैं और कान सुर पहचानना सीखते हैं। |
| 12 | This one uses three notes at a time: Sa Re Ga, then Re Ga Ma, then Ga Ma Pa. | ਇਸ ਵਿੱਚ ਇੱਕ ਵੇਲੇ ਤਿੰਨ ਸੁਰ ਹਨ: ਸਾ ਰੇ ਗਾ, ਫਿਰ ਰੇ ਗਾ ਮਾ, ਫਿਰ ਗਾ ਮਾ ਪਾ। | इसमें एक बार में तीन सुर हैं: सा रे ग, फिर रे ग म, फिर ग म प। |
| 13 | Play three notes, start one higher, play three again, three times in all. | ਤਿੰਨ ਸੁਰ ਵਜਾਓ, ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਕਰਕੇ ਫਿਰ ਤਿੰਨ ਵਜਾਓ; ਕੁੱਲ ਤਿੰਨ ਵਾਰ। | तीन सुर बजाएँ, एक सुर ऊपर से शुरू करके फिर तीन बजाएँ; कुल तीन बार। |
| 14 | After Ga, go back to Re and climb again. | ਗਾ ਤੋਂ ਬਾਅਦ ਰੇ ਉੱਤੇ ਮੁੜੋ ਅਤੇ ਫਿਰ ਚੜ੍ਹੋ। | ग के बाद रे पर लौटें और फिर चढ़ें। |
| 15 | Each group starts one key higher than the last. | ਹਰ ਟੋਲੀ ਪਿਛਲੀ ਨਾਲੋਂ ਇੱਕ ਕੁੰਜੀ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | हर समूह पिछले से एक कुंजी ऊपर से शुरू होता है। |
| 16 | A 3-note pattern: three up, step back, three up again. | 3 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ: ਤਿੰਨ ਉੱਪਰ, ਪਿੱਛੇ ਮੁੜੋ, ਫਿਰ ਤਿੰਨ ਉੱਪਰ। | 3 सुरों का अलंकार: तीन ऊपर, पीछे लौटें, फिर तीन ऊपर। |
| 17 | S R G, R G M, G M P. | S R G, R G M, G M P। | S R G, R G M, G M P। |
| 18 | A 5-note pattern | 5 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ | 5 सुरों का अलंकार |
| 19 | Now five notes up and five back: Sa Re Ga Ma Pa, then Pa Ma Ga Re Sa. | ਹੁਣ ਪੰਜ ਸੁਰ ਉੱਪਰ ਅਤੇ ਪੰਜ ਵਾਪਸ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ, ਫਿਰ ਪਾ ਮਾ ਗਾ ਰੇ ਸਾ। | अब पाँच सुर ऊपर और पाँच वापस: सा रे ग म प, फिर प म ग रे सा। |
| 20 | Fingers 1 2 3 4 5 going up, then 5 4 3 2 1 coming down. Play Pa once only, at the top. | ਉੱਪਰ ਜਾਂਦੇ ਉਂਗਲਾਂ 1 2 3 4 5, ਫਿਰ ਹੇਠਾਂ ਆਉਂਦੇ 5 4 3 2 1। ਸਿਖਰ ਤੇ ਪਾ ਸਿਰਫ਼ ਇੱਕ ਵਾਰ ਵਜਾਓ। | ऊपर जाते हुए उँगलियाँ 1 2 3 4 5, फिर नीचे आते हुए 5 4 3 2 1। सबसे ऊपर प सिर्फ़ एक बार बजाएँ। |
| 21 | Play up from Sa to Pa and back down to Sa. | ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਉੱਪਰ ਜਾਓ ਅਤੇ ਵਾਪਸ ਸਾ ਤੱਕ ਆਓ। | सा से प तक ऊपर जाएँ और वापस सा तक आएँ। |
| 22 | At Pa, turn around. | ਪਾ ਤੋਂ ਵਾਪਸ ਮੁੜੋ। | प से वापस मुड़ें। |
| 23 | Fingers 5 4 3 2 1 on the way down. | ਹੇਠਾਂ ਆਉਂਦੇ ਸਮੇਂ ਉਂਗਲਾਂ 5 4 3 2 1। | नीचे आते समय उँगलियाँ 5 4 3 2 1। |
| 24 | A 5-note pattern: Sa to Pa and back, one finger per key. | 5 ਸੁਰਾਂ ਦਾ ਅਲੰਕਾਰ: ਸਾ ਤੋਂ ਪਾ ਅਤੇ ਵਾਪਸ, ਹਰ ਕੁੰਜੀ ਲਈ ਇੱਕ ਉਂਗਲ। | 5 सुरों का अलंकार: सा से प और वापस, हर कुंजी के लिए एक उँगली। |
| 25 | S R G M P M G R S. | S R G M P M G R S। | S R G M P M G R S। |

### src/harmonium/course.ts, H8 The drone (17)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | A note that keeps going | ਲਗਾਤਾਰ ਵੱਜਦਾ ਸੁਰ | लगातार बजता सुर |
| 2 | The drone is one note that keeps sounding while you play. Most often it is Sa. | ਡਰੋਨ ਉਹ ਇੱਕ ਸੁਰ ਹੈ ਜੋ ਤੁਹਾਡੇ ਵਜਾਉਂਦੇ ਸਮੇਂ ਲਗਾਤਾਰ ਵੱਜਦਾ ਰਹਿੰਦਾ ਹੈ। ਅਕਸਰ ਇਹ ਸਾ ਹੁੰਦਾ ਹੈ। | ड्रोन वह एक सुर है जो आपके बजाते समय लगातार बजता रहता है। अक्सर यह सा होता है। |
| 3 | Switch on the Sa drone below. Then play a few notes over it and listen to how each one sits with Sa: some sound calm, some sound as if they want to move. | ਹੇਠਾਂ ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਕਰੋ। ਫਿਰ ਉਸ ਦੇ ਨਾਲ ਕੁਝ ਸੁਰ ਵਜਾਓ ਅਤੇ ਸੁਣੋ ਕਿ ਹਰ ਸੁਰ ਸਾ ਨਾਲ ਕਿਵੇਂ ਲੱਗਦਾ ਹੈ: ਕੁਝ ਸੁਰ ਸ਼ਾਂਤ ਲੱਗਦੇ ਹਨ, ਕੁਝ ਜਿਵੇਂ ਅੱਗੇ ਤੁਰਨਾ ਚਾਹੁੰਦੇ ਹੋਣ। | नीचे सा का ड्रोन चालू करें। फिर उसके साथ कुछ सुर बजाएँ और सुनें कि हर सुर सा के साथ कैसा लगता है: कुछ सुर शांत लगते हैं, कुछ मानो आगे बढ़ना चाहते हों। |
| 4 | The drone stops by itself when you leave the harmonium. | ਜਦੋਂ ਤੁਸੀਂ ਹਾਰਮੋਨੀਅਮ ਵਿੱਚੋਂ ਬਾਹਰ ਜਾਂਦੇ ਹੋ, ਡਰੋਨ ਆਪਣੇ ਆਪ ਬੰਦ ਹੋ ਜਾਂਦਾ ਹੈ। | जब आप हारमोनियम से बाहर जाते हैं, ड्रोन अपने आप बंद हो जाता है। |
| 5 | With the Sa drone on, play Sa, Ga, Pa and Sa. | ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਰੱਖ ਕੇ ਸਾ, ਗਾ, ਪਾ ਅਤੇ ਸਾ ਵਜਾਓ। | सा का ड्रोन चालू रखकर सा, ग, प और सा बजाएँ। |
| 6 | Switch on the drone with the Sa button below. | ਹੇਠਲੇ ਸਾ ਬਟਨ ਨਾਲ ਡਰੋਨ ਚਾਲੂ ਕਰੋ। | नीचे के सा बटन से ड्रोन चालू करें। |
| 7 | Hold each note and listen to it with the drone. | ਹਰ ਸੁਰ ਨੂੰ ਟਿਕਾਓ ਅਤੇ ਡਰੋਨ ਦੇ ਨਾਲ ਸੁਣੋ। | हर सुर को रोककर रखें और ड्रोन के साथ सुनें। |
| 8 | A drone holds Sa under everything you play. | ਤੁਸੀਂ ਜੋ ਵੀ ਵਜਾਓ, ਡਰੋਨ ਉਸ ਦੇ ਹੇਠਾਂ ਸਾ ਟਿਕਾਈ ਰੱਖਦਾ ਹੈ। | आप जो भी बजाएँ, ड्रोन उसके नीचे सा को टिकाए रखता है। |
| 9 | Drone on, then play. It stops when you leave. | ਪਹਿਲਾਂ ਡਰੋਨ ਚਾਲੂ, ਫਿਰ ਵਜਾਓ। ਬਾਹਰ ਜਾਣ ਤੇ ਇਹ ਬੰਦ ਹੋ ਜਾਂਦਾ ਹੈ। | पहले ड्रोन चालू, फिर बजाएँ। बाहर जाने पर यह बंद हो जाता है। |
| 10 | Sa and Pa drone | ਸਾ ਅਤੇ ਪਾ ਦਾ ਡਰੋਨ | सा और प का ड्रोन |
| 11 | Many players hold Pa together with Sa. It makes a steady, open sound to sing on. | ਬਹੁਤ ਸਾਰੇ ਵਜਾਉਣ ਵਾਲੇ ਸਾ ਦੇ ਨਾਲ ਪਾ ਵੀ ਟਿਕਾ ਕੇ ਰੱਖਦੇ ਹਨ। ਇਸ ਨਾਲ ਗਾਉਣ ਲਈ ਇੱਕ ਟਿਕਵੀਂ, ਖੁੱਲ੍ਹੀ ਆਵਾਜ਼ ਬਣਦੀ ਹੈ। | बहुत-से बजाने वाले सा के साथ प भी टिकाए रखते हैं। इससे गाने के लिए एक टिकी हुई, खुली आवाज़ बनती है। |
| 12 | Switch on the Pa drone as well, then play a gentle little line over both. | ਪਾ ਦਾ ਡਰੋਨ ਵੀ ਚਾਲੂ ਕਰੋ, ਫਿਰ ਦੋਵਾਂ ਦੇ ਨਾਲ ਇੱਕ ਛੋਟੀ ਜਿਹੀ ਨਰਮ ਧੁਨ ਵਜਾਓ। | प का ड्रोन भी चालू करें, फिर दोनों के साथ एक छोटी-सी कोमल धुन बजाएँ। |
| 13 | With the Sa and Pa drone on, play Sa Re Ga Re Sa. | ਸਾ ਅਤੇ ਪਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਰੱਖ ਕੇ ਸਾ ਰੇ ਗਾ ਰੇ ਸਾ ਵਜਾਓ। | सा और प का ड्रोन चालू रखकर सा रे ग रे सा बजाएँ। |
| 14 | Both drone buttons, Sa and Pa, can be on together. | ਡਰੋਨ ਦੇ ਦੋਵੇਂ ਬਟਨ, ਸਾ ਅਤੇ ਪਾ, ਇਕੱਠੇ ਚਾਲੂ ਰਹਿ ਸਕਦੇ ਹਨ। | ड्रोन के दोनों बटन, सा और प, एक साथ चालू रह सकते हैं। |
| 15 | Go slowly and enjoy the sound. | ਹੌਲੀ ਚੱਲੋ ਅਤੇ ਆਵਾਜ਼ ਦਾ ਆਨੰਦ ਲਓ। | धीरे चलें और आवाज़ का आनंद लें। |
| 16 | Sa and Pa together make an open drone to sing and play on. | ਸਾ ਅਤੇ ਪਾ ਮਿਲ ਕੇ ਗਾਉਣ ਤੇ ਵਜਾਉਣ ਲਈ ਖੁੱਲ੍ਹਾ ਡਰੋਨ ਬਣਾਉਂਦੇ ਹਨ। | सा और प मिलकर गाने और बजाने के लिए खुला ड्रोन बनाते हैं। |
| 17 | Sa and Pa drone: a calm floor under the tune. | ਸਾ ਅਤੇ ਪਾ ਦਾ ਡਰੋਨ: ਧੁਨ ਹੇਠਾਂ ਇੱਕ ਸ਼ਾਂਤ ਨੀਂਹ। | सा और प का ड्रोन: धुन के नीचे एक शांत नींव। |

### src/harmonium/course.ts, H9 Counting and keeping time (24)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Counting to 4 | 4 ਤੱਕ ਗਿਣਨਾ | 4 तक गिनना |
| 2 | Music has a steady pulse, like a clock ticking or feet walking. Each tick is called a beat. | ਸੰਗੀਤ ਦੀ ਇੱਕ ਟਿਕਵੀਂ ਚਾਲ ਹੁੰਦੀ ਹੈ, ਜਿਵੇਂ ਘੜੀ ਦੀ ਟਿਕ-ਟਿਕ ਜਾਂ ਤੁਰਦੇ ਕਦਮ। ਹਰ ਟਿਕ ਨੂੰ ਮਾਤਰਾ ਕਹਿੰਦੇ ਹਨ। | संगीत की एक सधी हुई चाल होती है, जैसे घड़ी की टिक-टिक या चलते कदम। हर टिक को मात्रा कहते हैं। |
| 3 | Count the beats aloud in fours: 1, 2, 3, 4, then start again. Press Sa once on every count. | ਮਾਤਰਾਂ ਚਾਰ-ਚਾਰ ਕਰਕੇ ਉੱਚੀ ਗਿਣੋ: 1, 2, 3, 4, ਫਿਰ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ। ਹਰ ਗਿਣਤੀ ਉੱਤੇ ਇੱਕ ਵਾਰ ਸਾ ਦਬਾਓ। | मात्राएँ चार-चार करके ज़ोर से गिनें: 1, 2, 3, 4, फिर दोबारा शुरू करें। हर गिनती पर एक बार सा दबाएँ। |
| 4 | Count 1, 2, 3, 4 aloud and press Sa on each count. | 1, 2, 3, 4 ਉੱਚੀ ਗਿਣੋ ਅਤੇ ਹਰ ਗਿਣਤੀ ਉੱਤੇ ਸਾ ਦਬਾਓ। | 1, 2, 3, 4 ज़ोर से गिनें और हर गिनती पर सा दबाएँ। |
| 5 | Say the number, press Sa, lift. Then the next number. | ਗਿਣਤੀ ਬੋਲੋ, ਸਾ ਦਬਾਓ, ਉਂਗਲ ਚੁੱਕੋ। ਫਿਰ ਅਗਲੀ ਗਿਣਤੀ। | गिनती बोलें, सा दबाएँ, उँगली उठाएँ। फिर अगली गिनती। |
| 6 | Even and steady, like walking. | ਇੱਕਸਾਰ ਅਤੇ ਟਿਕਵਾਂ, ਜਿਵੇਂ ਤੁਰਨਾ। | एक-सा और सधा हुआ, जैसे चलना। |
| 7 | A beat is one steady tick; we count them in fours. | ਮਾਤਰਾ ਇੱਕ ਟਿਕਵੀਂ ਟਿਕ ਹੈ; ਅਸੀਂ ਇਨ੍ਹਾਂ ਨੂੰ ਚਾਰ-ਚਾਰ ਕਰਕੇ ਗਿਣਦੇ ਹਾਂ। | मात्रा एक सधी हुई टिक है; हम इन्हें चार-चार करके गिनते हैं। |
| 8 | 1, 2, 3, 4: one press on each count. | 1, 2, 3, 4: ਹਰ ਗਿਣਤੀ ਉੱਤੇ ਇੱਕ ਵਾਰ ਦਬਾਓ। | 1, 2, 3, 4: हर गिनती पर एक बार दबाएँ। |
| 9 | Long notes | ਲੰਮੇ ਸੁਰ | लंबे सुर |
| 10 | A note can last longer than one beat. Press the key and keep holding it while you count. | ਸੁਰ ਇੱਕ ਮਾਤਰਾ ਤੋਂ ਲੰਮਾ ਵੀ ਹੋ ਸਕਦਾ ਹੈ। ਕੁੰਜੀ ਦਬਾਓ ਅਤੇ ਗਿਣਦੇ ਹੋਏ ਦੱਬੀ ਰੱਖੋ। | सुर एक मात्रा से लंबा भी हो सकता है। कुंजी दबाएँ और गिनते हुए दबाए रखें। |
| 11 | In written sargam a dash (-) means keep holding for one more beat. So S - is Sa held for 2 beats. | ਲਿਖੀ ਸਰਗਮ ਵਿੱਚ ਡੈਸ਼ (-) ਦਾ ਮਤਲਬ ਹੈ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਓ। ਸੋ S - ਦਾ ਮਤਲਬ ਸਾ 2 ਮਾਤਰਾਂ ਲਈ। | लिखी सरगम में डैश (-) का मतलब है एक मात्रा और रोकें। तो S - का मतलब सा 2 मात्राओं के लिए। |
| 12 | Play Sa for 2 counts, Re for 2 counts, then Ga for 4 counts. Count aloud while you hold. | ਸਾ 2 ਗਿਣਤੀਆਂ ਲਈ, ਰੇ 2 ਗਿਣਤੀਆਂ ਲਈ, ਫਿਰ ਗਾ 4 ਗਿਣਤੀਆਂ ਲਈ ਵਜਾਓ। ਕੁੰਜੀ ਦੱਬੀ ਰੱਖਦੇ ਹੋਏ ਉੱਚੀ ਗਿਣੋ। | सा 2 गिनती तक, रे 2 गिनती तक, फिर ग 4 गिनती तक बजाएँ। कुंजी दबाए रखते हुए ज़ोर से गिनें। |
| 13 | Keep your finger down and count before you move. | ਉਂਗਲ ਦੱਬੀ ਰੱਖੋ ਅਤੇ ਅੱਗੇ ਜਾਣ ਤੋਂ ਪਹਿਲਾਂ ਗਿਣਤੀ ਪੂਰੀ ਕਰੋ। | उँगली दबाए रखें और आगे बढ़ने से पहले गिनती पूरी करें। |
| 14 | Ga is held the longest: 1, 2, 3, 4. | ਗਾ ਸਭ ਤੋਂ ਲੰਮਾ ਟਿਕਦਾ ਹੈ: 1, 2, 3, 4। | ग सबसे लंबा रुकता है: 1, 2, 3, 4। |
| 15 | A dash means hold on for one more beat. | ਡੈਸ਼ ਦਾ ਮਤਲਬ ਹੈ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਓ। | डैश का मतलब है एक मात्रा और रोकें। |
| 16 | S - = Sa for 2 beats. Count while you hold. | S - = ਸਾ 2 ਮਾਤਰਾਂ ਲਈ। ਕੁੰਜੀ ਦੱਬੀ ਰੱਖ ਕੇ ਗਿਣੋ। | S - = सा 2 मात्राओं के लिए। कुंजी दबाए रखकर गिनें। |
| 17 | Keeping time with clicks | ਕਲਿੱਕਾਂ ਨਾਲ ਲੈਅ ਰੱਖਣੀ | क्लिक के साथ लय रखना |
| 18 | A metronome clicks on every beat. Switch it on below. Slow is best: use the minus button to bring it down to 60, which is one click a second. | ਮੈਟਰੋਨੋਮ ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਕਲਿੱਕ ਕਰਦਾ ਹੈ। ਇਸ ਨੂੰ ਹੇਠਾਂ ਚਾਲੂ ਕਰੋ। ਹੌਲੀ ਸਭ ਤੋਂ ਚੰਗਾ ਹੈ: ਘਟਾਓ ਵਾਲੇ (-) ਬਟਨ ਨਾਲ ਇਸ ਨੂੰ 60 ਤੱਕ ਲਿਆਓ, ਯਾਨੀ ਇੱਕ ਸਕਿੰਟ ਵਿੱਚ ਇੱਕ ਕਲਿੱਕ। | मेट्रोनोम हर मात्रा पर क्लिक करता है। इसे नीचे चालू करें। धीमा सबसे अच्छा है: घटाने वाले (-) बटन से इसे 60 तक लाएँ, यानी एक सेकंड में एक क्लिक। |
| 19 | Play one note on each click. If you miss a click, just join in on the next one. Steady matters more than fast. | ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ। ਜੇ ਕੋਈ ਕਲਿੱਕ ਖੁੰਝ ਜਾਵੇ ਤਾਂ ਅਗਲੇ ਨਾਲ ਰਲ ਜਾਓ। ਤੇਜ਼ ਹੋਣ ਨਾਲੋਂ ਟਿਕਵਾਂ ਹੋਣਾ ਵੱਧ ਜ਼ਰੂਰੀ ਹੈ। | हर क्लिक पर एक सुर बजाएँ। अगर कोई क्लिक छूट जाए तो अगले के साथ मिल जाएँ। तेज़ होने से सधा हुआ होना ज़्यादा ज़रूरी है। |
| 20 | With the clicks on, play one note on each click. | ਕਲਿੱਕ ਚਾਲੂ ਰੱਖ ਕੇ ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ। | क्लिक चालू रखकर हर क्लिक पर एक सुर बजाएँ। |
| 21 | Wait for the click, then press. | ਕਲਿੱਕ ਦੀ ਉਡੀਕ ਕਰੋ, ਫਿਰ ਦਬਾਓ। | क्लिक का इंतज़ार करें, फिर दबाएँ। |
| 22 | Lost? Stop, listen to two clicks, and join in again. | ਖੁੰਝ ਗਏ? ਰੁਕੋ, ਦੋ ਕਲਿੱਕ ਸੁਣੋ, ਅਤੇ ਫਿਰ ਨਾਲ ਰਲ ਜਾਓ। | चूक गए? रुकें, दो क्लिक सुनें, और फिर साथ मिल जाएँ। |
| 23 | With a metronome, one note per click keeps you steady. | ਮੈਟਰੋਨੋਮ ਦੇ ਹਰ ਕਲਿੱਕ ਨਾਲ ਇੱਕ ਸੁਰ ਵਜਾਓ ਤਾਂ ਤੁਹਾਡੀ ਚਾਲ ਟਿਕੀ ਰਹਿੰਦੀ ਹੈ। | मेट्रोनोम के हर क्लिक पर एक सुर बजाएँ तो आपकी चाल सधी रहती है। |
| 24 | Click, press. Click, press. Slow is good. | ਕਲਿੱਕ, ਦਬਾਓ। ਕਲਿੱਕ, ਦਬਾਓ। ਹੌਲੀ ਚੰਗਾ ਹੈ। | क्लिक, दबाएँ। क्लिक, दबाएँ। धीमा अच्छा है। |

### src/harmonium/course.ts, H10 Play along (32)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Tiny exercise: stepping stones | ਨਿੱਕਾ ਅਭਿਆਸ: ਪੱਥਰ-ਪੱਥਰ ਪੈਰ ਧਰ ਕੇ | नन्हा अभ्यास: पत्थर-पत्थर कदम रखकर |
| 2 | A small warm-up written for this app: jump up two, step back one, again and again, like crossing a stream on stones. | ਇਸ ਐਪ ਲਈ ਲਿਖਿਆ ਇੱਕ ਛੋਟਾ ਅਭਿਆਸ, ਹੱਥ ਖੋਲ੍ਹਣ ਲਈ: ਦੋ ਉੱਪਰ ਛਾਲ, ਇੱਕ ਪਿੱਛੇ, ਵਾਰ-ਵਾਰ, ਜਿਵੇਂ ਪੱਥਰਾਂ ਉੱਤੇ ਪੈਰ ਧਰ ਕੇ ਨਾਲਾ ਪਾਰ ਕਰੀਦਾ ਹੈ। | इस ऐप के लिए लिखा एक छोटा अभ्यास, हाथ खोलने के लिए: दो ऊपर छलाँग, एक पीछे, बार-बार, जैसे पत्थरों पर पैर रखकर नाला पार करते हैं। |
| 3 | Sa Ga, Re Ma, Ga Pa, and rest on Ma. | ਸਾ ਗਾ, ਰੇ ਮਾ, ਗਾ ਪਾ, ਅਤੇ ਮਾ ਉੱਤੇ ਟਿਕ ਜਾਓ। | सा ग, रे म, ग प, और म पर ठहरें। |
| 4 | Play the stepping stones: up two, back one. | ਪੱਥਰ-ਪੱਥਰ ਵਜਾਓ: ਦੋ ਉੱਪਰ, ਇੱਕ ਪਿੱਛੇ। | पत्थर-पत्थर बजाएँ: दो ऊपर, एक पीछे। |
| 5 | Skip a key going up, then step back one. | ਉੱਪਰ ਜਾਂਦੇ ਇੱਕ ਕੁੰਜੀ ਛੱਡੋ, ਫਿਰ ਇੱਕ ਪਿੱਛੇ ਆਓ। | ऊपर जाते हुए एक कुंजी छोड़ें, फिर एक पीछे आएँ। |
| 6 | The glow always shows the next stone. | ਚਮਕ ਹਮੇਸ਼ਾ ਅਗਲਾ ਪੱਥਰ ਵਿਖਾਉਂਦੀ ਹੈ। | चमक हमेशा अगला पत्थर दिखाती है। |
| 7 | Up two, back one: your fingers are learning to jump. | ਦੋ ਉੱਪਰ, ਇੱਕ ਪਿੱਛੇ: ਤੁਹਾਡੀਆਂ ਉਂਗਲਾਂ ਛਾਲ ਮਾਰਨੀ ਸਿੱਖ ਰਹੀਆਂ ਹਨ। | दो ऊपर, एक पीछे: आपकी उँगलियाँ छलाँग लगाना सीख रही हैं। |
| 8 | S G, R M, G P, M. | S G, R M, G P, M। | S G, R M, G P, M। |
| 9 | Tiny exercise: echo | ਨਿੱਕਾ ਅਭਿਆਸ: ਗੂੰਜ | नन्हा अभ्यास: गूँज |
| 10 | Three notes coming down, then the same shape again one step lower, like an echo. | ਤਿੰਨ ਸੁਰ ਹੇਠਾਂ ਆਉਂਦੇ ਹਨ, ਫਿਰ ਉਹੀ ਚਾਲ ਇੱਕ ਸੁਰ ਹੋਰ ਨੀਵੀਂ, ਜਿਵੇਂ ਗੂੰਜ। | तीन सुर नीचे आते हैं, फिर वही चाल एक सुर और नीचे, जैसे गूँज। |
| 11 | Pa Ma Ga, then Ma Ga Re, then Ga Re Sa. | ਪਾ ਮਾ ਗਾ, ਫਿਰ ਮਾ ਗਾ ਰੇ, ਫਿਰ ਗਾ ਰੇ ਸਾ। | प म ग, फिर म ग रे, फिर ग रे सा। |
| 12 | Play the three echoes, each one a step lower. | ਤਿੰਨੇ ਗੂੰਜਾਂ ਵਜਾਓ, ਹਰ ਇੱਕ ਪਿਛਲੀ ਤੋਂ ਇੱਕ ਸੁਰ ਨੀਵੀਂ। | तीनों गूँजें बजाएँ, हर एक पिछली से एक सुर नीचे। |
| 13 | Each group starts one key lower than the last. | ਹਰ ਟੋਲੀ ਪਿਛਲੀ ਨਾਲੋਂ ਇੱਕ ਕੁੰਜੀ ਹੇਠੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | हर समूह पिछले से एक कुंजी नीचे से शुरू होता है। |
| 14 | Listen first if the shape is new. | ਜੇ ਚਾਲ ਨਵੀਂ ਲੱਗੇ ਤਾਂ ਪਹਿਲਾਂ ਸੁਣ ਲਓ। | अगर चाल नई लगे तो पहले सुन लें। |
| 15 | The same 3-note shape, moved down step by step. | 3 ਸੁਰਾਂ ਦੀ ਉਹੀ ਚਾਲ, ਇੱਕ-ਇੱਕ ਸੁਰ ਕਰਕੇ ਹੇਠਾਂ। | 3 सुरों की वही चाल, एक-एक सुर करके नीचे। |
| 16 | P M G, M G R, G R S. | P M G, M G R, G R S। | P M G, M G R, G R S। |
| 17 | Reading a line of sargam | ਸਰਗਮ ਦੀ ਲਾਈਨ ਪੜ੍ਹਨੀ | सरगम की पंक्ति पढ़ना |
| 18 | Tunes are written as a line of sargam: the note letters in order. S is Sa, R is Re, G is Ga, and so on. | ਧੁਨਾਂ ਸਰਗਮ ਦੀ ਲਾਈਨ ਵਿੱਚ ਲਿਖੀਆਂ ਜਾਂਦੀਆਂ ਹਨ: ਸੁਰਾਂ ਦੇ ਅੱਖਰ ਤਰਤੀਬ ਨਾਲ। S ਸਾ ਹੈ, R ਰੇ, G ਗਾ, ਅਤੇ ਇਸੇ ਤਰ੍ਹਾਂ ਅੱਗੇ। | धुनें सरगम की पंक्ति में लिखी जाती हैं: सुरों के अक्षर क्रम से। S सा है, R रे, G ग, और इसी तरह आगे। |
| 19 | A dash (-) holds the note before it for one more beat. A bar line ( \| ) only helps your eyes; it takes no time. | ਡੈਸ਼ (-) ਆਪਣੇ ਤੋਂ ਪਹਿਲੇ ਸੁਰ ਨੂੰ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਉਂਦਾ ਹੈ। ਬਾਰ ਲਕੀਰ ( \| ) ਸਿਰਫ਼ ਅੱਖਾਂ ਦੀ ਮਦਦ ਲਈ ਹੈ; ਇਹ ਕੋਈ ਸਮਾਂ ਨਹੀਂ ਲੈਂਦੀ। | डैश (-) अपने से पहले वाले सुर को एक मात्रा और रोकता है। बार रेखा ( \| ) सिर्फ़ आँखों की मदद के लिए है; यह कोई समय नहीं लेती। |
| 20 | Read the line below before you play it. Say the note names aloud. | ਵਜਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਹੇਠਲੀ ਲਾਈਨ ਪੜ੍ਹੋ। ਸੁਰਾਂ ਦੇ ਨਾਮ ਉੱਚੀ ਬੋਲੋ। | बजाने से पहले नीचे की पंक्ति पढ़ें। सुरों के नाम ज़ोर से बोलें। |
| 21 | Read the line and play it, note by note. | ਲਾਈਨ ਪੜ੍ਹੋ ਅਤੇ ਇੱਕ-ਇੱਕ ਸੁਰ ਕਰਕੇ ਵਜਾਓ। | पंक्ति पढ़ें और एक-एक सुर करके बजाएँ। |
| 22 | The lit box in the line is the note to play now. | ਲਾਈਨ ਵਿੱਚ ਜਿਹੜਾ ਖ਼ਾਨਾ ਚਮਕ ਰਿਹਾ ਹੈ, ਹੁਣ ਉਹੀ ਸੁਰ ਵਜਾਉਣਾ ਹੈ। | पंक्ति में जो खाना चमक रहा है, अब वही सुर बजाना है। |
| 23 | A dash is not a key: just keep holding. | ਡੈਸ਼ ਕੋਈ ਕੁੰਜੀ ਨਹੀਂ: ਬੱਸ ਦੱਬੀ ਰੱਖੋ। | डैश कोई कुंजी नहीं: बस दबाए रखें। |
| 24 | Letters are notes, a dash holds, a bar line is only for the eye. | ਅੱਖਰ ਸੁਰ ਹਨ, ਡੈਸ਼ ਸੁਰ ਟਿਕਾਉਂਦਾ ਹੈ, ਬਾਰ ਲਕੀਰ ਸਿਰਫ਼ ਅੱਖ ਲਈ ਹੈ। | अक्षर सुर हैं, डैश सुर को रोकता है, बार रेखा सिर्फ़ आँख के लिए है। |
| 25 | S R G - \| G R S -: read left to right. | S R G - \| G R S -: ਖੱਬੇ ਤੋਂ ਸੱਜੇ ਪੜ੍ਹੋ। | S R G - \| G R S -: बाएँ से दाएँ पढ़ें। |
| 26 | Here is a short line written for this app. Press Listen first and follow the light on the drawing. | ਇਹ ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਇੱਕ ਛੋਟੀ ਲਾਈਨ ਹੈ। ਪਹਿਲਾਂ "ਸੁਣੋ" ਦਬਾਓ ਅਤੇ ਤਸਵੀਰ ਉੱਤੇ ਚਮਕ ਵੇਖਦੇ ਜਾਓ। | यह इस ऐप के लिए लिखी एक छोटी पंक्ति है। पहले "सुनें" दबाएँ और चित्र पर चमक देखते जाएँ। |
| 27 | Then play it yourself, note by note. The glow waits for you, so take your time. | ਫਿਰ ਆਪ ਇੱਕ-ਇੱਕ ਸੁਰ ਕਰਕੇ ਵਜਾਓ। ਚਮਕ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ, ਸੋ ਆਰਾਮ ਨਾਲ। | फिर खुद एक-एक सुर करके बजाएँ। चमक आपका इंतज़ार करती है, इसलिए आराम से। |
| 28 | Play the whole line, following the lit note. | ਚਮਕਦੇ ਸੁਰ ਦੇ ਨਾਲ-ਨਾਲ ਪੂਰੀ ਲਾਈਨ ਵਜਾਓ। | चमकते सुर के साथ-साथ पूरी पंक्ति बजाएँ। |
| 29 | Watch the line: the lit box is the next note. | ਲਾਈਨ ਵੇਖੋ: ਚਮਕਦਾ ਖ਼ਾਨਾ ਅਗਲਾ ਸੁਰ ਹੈ। | पंक्ति देखें: चमकता खाना अगला सुर है। |
| 30 | Listen again whenever you like. | ਜਦੋਂ ਮਰਜ਼ੀ ਦੁਬਾਰਾ ਸੁਣੋ। | जब चाहें दोबारा सुनें। |
| 31 | You read and played a whole line of sargam. Well done! | ਤੁਸੀਂ ਸਰਗਮ ਦੀ ਪੂਰੀ ਲਾਈਨ ਪੜ੍ਹ ਕੇ ਵਜਾ ਲਈ। ਸ਼ਾਬਾਸ਼! | आपने सरगम की पूरी पंक्ति पढ़कर बजा ली। शाबाश! |
| 32 | Listen, then play. The glow waits for you. | ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਚਮਕ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | सुनें, फिर बजाएँ। चमक आपका इंतज़ार करती है। |

### src/harmonium/course.ts, H11 Taal (32)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | What a taal is | ਤਾਲ ਕੀ ਹੈ | ताल क्या है |
| 2 | In kirtan the tabla plays a taal: a cycle of beats that repeats again and again. Every shabad is sung in a taal. | ਕੀਰਤਨ ਵਿੱਚ ਤਬਲਾ ਤਾਲ ਵਜਾਉਂਦਾ ਹੈ: ਮਾਤਰਾਂ ਦਾ ਇੱਕ ਚੱਕਰ ਜੋ ਵਾਰ-ਵਾਰ ਘੁੰਮਦਾ ਹੈ। ਹਰ ਸ਼ਬਦ ਕਿਸੇ ਤਾਲ ਵਿੱਚ ਗਾਇਆ ਜਾਂਦਾ ਹੈ। | कीर्तन में तबला ताल बजाता है: मात्राओं का एक चक्र जो बार-बार घूमता है। हर शबद किसी ताल में गाया जाता है। |
| 3 | Beat 1 is the sam, the strongest beat, where each cycle starts again. Players show a taal with the hands: a clap (tali) on the strong beats, a wave (khali) on the empty beat, and a finger tap on the others. | ਪਹਿਲੀ ਮਾਤਰਾ ਸਮ ਹੈ, ਸਭ ਤੋਂ ਜ਼ੋਰ ਵਾਲੀ ਮਾਤਰਾ, ਜਿੱਥੋਂ ਹਰ ਚੱਕਰ ਮੁੜ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। ਤਾਲ ਹੱਥਾਂ ਨਾਲ ਵਿਖਾਈ ਜਾਂਦੀ ਹੈ: ਜ਼ੋਰ ਵਾਲੀ ਮਾਤਰਾ ਉੱਤੇ ਤਾਲੀ, ਖਾਲੀ ਮਾਤਰਾ ਉੱਤੇ ਹੱਥ ਹਿਲਾਉਣਾ (ਖਾਲੀ), ਅਤੇ ਬਾਕੀਆਂ ਉੱਤੇ ਉਂਗਲ ਦੀ ਥਪਕੀ। | पहली मात्रा सम है, सबसे ज़ोर वाली मात्रा, जहाँ से हर चक्र दोबारा शुरू होता है। ताल हाथों से दिखाई जाती है: ज़ोर वाली मात्रा पर ताली, खाली मात्रा पर हाथ हिलाना (खाली), और बाकी पर उँगली की थपकी। |
| 4 | Keherva has 8 beats in two groups of 4: clap on 1, finger taps on 2, 3 and 4, wave on 5, finger taps on 6, 7 and 8. In Listen, high Sa is the clap, low Sa is the wave and middle Sa is a finger tap. | ਕਹਿਰਵਾ ਦੀਆਂ 8 ਮਾਤਰਾਂ ਹਨ, 4-4 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: 1 ਉੱਤੇ ਤਾਲੀ, 2, 3 ਅਤੇ 4 ਉੱਤੇ ਉਂਗਲ ਦੀ ਥਪਕੀ, 5 ਉੱਤੇ ਖਾਲੀ, 6, 7 ਅਤੇ 8 ਉੱਤੇ ਥਪਕੀ। "ਸੁਣੋ" ਵਿੱਚ ਉੱਚਾ ਸਾ ਤਾਲੀ ਹੈ, ਨੀਵਾਂ ਸਾ ਖਾਲੀ ਅਤੇ ਵਿਚਕਾਰਲਾ ਸਾ ਥਪਕੀ। | कहरवा की 8 मात्राएँ हैं, 4-4 के दो हिस्सों में: 1 पर ताली, 2, 3 और 4 पर उँगली की थपकी, 5 पर खाली, 6, 7 और 8 पर थपकी। "सुनें" में ऊँचा सा ताली है, नीचा सा खाली और बीच का सा थपकी। |
| 5 | Do one cycle of Keherva with the buttons: clap, tap, tap, tap, wave, tap, tap, tap. Keep the beats even. | ਬਟਨਾਂ ਨਾਲ ਕਹਿਰਵਾ ਦਾ ਇੱਕ ਚੱਕਰ ਪੂਰਾ ਕਰੋ: ਤਾਲੀ, ਥਪਕੀ, ਥਪਕੀ, ਥਪਕੀ, ਖਾਲੀ, ਥਪਕੀ, ਥਪਕੀ, ਥਪਕੀ। ਮਾਤਰਾਂ ਇੱਕਸਾਰ ਰੱਖੋ। | बटनों से कहरवा का एक चक्र पूरा करें: ताली, थपकी, थपकी, थपकी, खाली, थपकी, थपकी, थपकी। मात्राएँ एक-सी रखें। |
| 6 | Beat 1 is a clap, beat 5 is a wave. Every other beat is a finger tap. | ਮਾਤਰਾ 1 ਤਾਲੀ ਹੈ, ਮਾਤਰਾ 5 ਖਾਲੀ। ਬਾਕੀ ਸਾਰੀਆਂ ਮਾਤਰਾਂ ਉਂਗਲ ਦੀ ਥਪਕੀ ਹਨ। | मात्रा 1 ताली है, मात्रा 5 खाली। बाकी सभी मात्राएँ उँगली की थपकी हैं। |
| 7 | Say the numbers aloud: 1, 2, 3, 4, 5, 6, 7, 8. | ਗਿਣਤੀ ਉੱਚੀ ਬੋਲੋ: 1, 2, 3, 4, 5, 6, 7, 8। | गिनती ज़ोर से बोलें: 1, 2, 3, 4, 5, 6, 7, 8। |
| 8 | A taal is a cycle of beats: clap on the sam, wave on the khali. | ਤਾਲ ਮਾਤਰਾਂ ਦਾ ਚੱਕਰ ਹੈ: ਸਮ ਉੱਤੇ ਤਾਲੀ ਮਾਰੋ, ਖਾਲੀ ਉੱਤੇ ਹੱਥ ਹਿਲਾਓ। | ताल मात्राओं का चक्र है: सम पर ताली बजाएँ, खाली पर हाथ हिलाएँ। |
| 9 | Keherva: clap 2 3 4, wave 6 7 8. | ਕਹਿਰਵਾ: ਤਾਲੀ 2 3 4, ਖਾਲੀ 6 7 8। | कहरवा: ताली 2 3 4, खाली 6 7 8। |
| 10 | Keherva, twice round | ਕਹਿਰਵਾ, ਦੋ ਚੱਕਰ | कहरवा, दो चक्र |
| 11 | Now two cycles in a row, with no stop between them. After beat 8 comes the sam again. | ਹੁਣ ਲਗਾਤਾਰ ਦੋ ਚੱਕਰ, ਵਿਚਕਾਰ ਰੁਕੇ ਬਿਨਾਂ। ਮਾਤਰਾ 8 ਤੋਂ ਬਾਅਦ ਫਿਰ ਸਮ ਆਉਂਦਾ ਹੈ। | अब लगातार दो चक्र, बीच में रुके बिना। मात्रा 8 के बाद फिर सम आता है। |
| 12 | Steady beats matter more than speed. If the beats are uneven, the step starts again from beat 1. | ਰਫ਼ਤਾਰ ਨਾਲੋਂ ਟਿਕਵੀਆਂ ਮਾਤਰਾਂ ਵੱਧ ਜ਼ਰੂਰੀ ਹਨ। ਜੇ ਮਾਤਰਾਂ ਇੱਕਸਾਰ ਨਾ ਹੋਣ ਤਾਂ ਕਦਮ ਮਾਤਰਾ 1 ਤੋਂ ਮੁੜ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। | गति से सधी हुई मात्राएँ ज़्यादा ज़रूरी हैं। अगर मात्राएँ एक-सी न हों तो कदम मात्रा 1 से दोबारा शुरू होता है। |
| 13 | Do Keherva two times round, evenly: 16 beats. | ਕਹਿਰਵਾ ਦੇ ਦੋ ਚੱਕਰ ਇੱਕਸਾਰ ਪੂਰੇ ਕਰੋ: 16 ਮਾਤਰਾਂ। | कहरवा के दो चक्र एक-सी चाल से पूरे करें: 16 मात्राएँ। |
| 14 | After beat 8, clap again: that is the sam. | ਮਾਤਰਾ 8 ਤੋਂ ਬਾਅਦ ਫਿਰ ਤਾਲੀ ਮਾਰੋ: ਉਹੀ ਸਮ ਹੈ। | मात्रा 8 के बाद फिर ताली बजाएँ: वही सम है। |
| 15 | Walk the beats, do not run them. | ਮਾਤਰਾਂ ਨਾਲ ਤੁਰੋ, ਦੌੜੋ ਨਾ। | मात्राओं के साथ चलें, दौड़ें नहीं। |
| 16 | Two even cycles of Keherva: the sam comes round again after beat 8. | ਕਹਿਰਵਾ ਦੇ ਦੋ ਇੱਕਸਾਰ ਚੱਕਰ: ਮਾਤਰਾ 8 ਤੋਂ ਬਾਅਦ ਸਮ ਫਿਰ ਆ ਜਾਂਦਾ ਹੈ। | कहरवा के दो एक-से चक्र: मात्रा 8 के बाद सम फिर आ जाता है। |
| 17 | Clap 2 3 4, wave 6 7 8, and clap again. | ਤਾਲੀ 2 3 4, ਖਾਲੀ 6 7 8, ਅਤੇ ਫਿਰ ਤਾਲੀ। | ताली 2 3 4, खाली 6 7 8, और फिर ताली। |
| 18 | Dadra: six beats | ਦਾਦਰਾ: ਛੇ ਮਾਤਰਾਂ | दादरा: छह मात्राएँ |
| 19 | Dadra has 6 beats in two groups of 3: clap on 1, finger taps on 2 and 3, wave on 4, finger taps on 5 and 6. | ਦਾਦਰਾ ਦੀਆਂ 6 ਮਾਤਰਾਂ ਹਨ, 3-3 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: 1 ਉੱਤੇ ਤਾਲੀ, 2 ਅਤੇ 3 ਉੱਤੇ ਉਂਗਲ ਦੀ ਥਪਕੀ, 4 ਉੱਤੇ ਖਾਲੀ, 5 ਅਤੇ 6 ਉੱਤੇ ਥਪਕੀ। | दादरा की 6 मात्राएँ हैं, 3-3 के दो हिस्सों में: 1 पर ताली, 2 और 3 पर उँगली की थपकी, 4 पर खाली, 5 और 6 पर थपकी। |
| 20 | It has a gentle swing. Many shabads are sung in Dadra or Keherva. | ਇਸ ਦੀ ਚਾਲ ਹੌਲੀ ਝੂਲੇ ਵਰਗੀ ਹੈ। ਬਹੁਤ ਸਾਰੇ ਸ਼ਬਦ ਦਾਦਰਾ ਜਾਂ ਕਹਿਰਵਾ ਵਿੱਚ ਗਾਏ ਜਾਂਦੇ ਹਨ। | इसकी चाल हल्के झूले जैसी है। बहुत-से शबद दादरा या कहरवा में गाए जाते हैं। |
| 21 | Do Dadra two times round, evenly: clap, tap, tap, wave, tap, tap. | ਦਾਦਰਾ ਦੇ ਦੋ ਚੱਕਰ ਇੱਕਸਾਰ ਪੂਰੇ ਕਰੋ: ਤਾਲੀ, ਥਪਕੀ, ਥਪਕੀ, ਖਾਲੀ, ਥਪਕੀ, ਥਪਕੀ। | दादरा के दो चक्र एक-सी चाल से पूरे करें: ताली, थपकी, थपकी, खाली, थपकी, थपकी। |
| 22 | Beat 4 is the wave. | ਮਾਤਰਾ 4 ਖਾਲੀ ਹੈ। | मात्रा 4 खाली है। |
| 23 | Count 1, 2, 3, 4, 5, 6 aloud. | 1, 2, 3, 4, 5, 6 ਉੱਚੀ ਗਿਣੋ। | 1, 2, 3, 4, 5, 6 ज़ोर से गिनें। |
| 24 | Dadra is 6 beats: clap 2 3, wave 5 6. | ਦਾਦਰਾ 6 ਮਾਤਰਾਂ ਦਾ ਹੈ: ਤਾਲੀ 2 3, ਖਾਲੀ 5 6। | दादरा 6 मात्राओं का है: ताली 2 3, खाली 5 6। |
| 25 | Dadra: clap 2 3, wave 5 6. | ਦਾਦਰਾ: ਤਾਲੀ 2 3, ਖਾਲੀ 5 6। | दादरा: ताली 2 3, खाली 5 6। |
| 26 | Sargam in Keherva | ਕਹਿਰਵਾ ਵਿੱਚ ਸਰਗਮ | कहरवा में सरगम |
| 27 | Now play notes in the taal: one note on each beat, two rounds of Keherva. | ਹੁਣ ਤਾਲ ਵਿੱਚ ਸੁਰ ਵਜਾਓ: ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਇੱਕ ਸੁਰ, ਕਹਿਰਵਾ ਦੇ ਦੋ ਚੱਕਰ। | अब ताल में सुर बजाएँ: हर मात्रा पर एक सुर, कहरवा के दो चक्र। |
| 28 | Switch on the clicks below and set them slow. The first note of each line of four falls on a clap or a wave. | ਹੇਠਾਂ ਕਲਿੱਕ ਚਾਲੂ ਕਰੋ ਅਤੇ ਹੌਲੀ ਰੱਖੋ। ਚਾਰ-ਚਾਰ ਸੁਰਾਂ ਦੀ ਹਰ ਟੋਲੀ ਦਾ ਪਹਿਲਾ ਸੁਰ ਤਾਲੀ ਜਾਂ ਖਾਲੀ ਉੱਤੇ ਆਉਂਦਾ ਹੈ। | नीचे क्लिक चालू करें और धीमे रखें। चार-चार सुरों के हर समूह का पहला सुर ताली या खाली पर आता है। |
| 29 | Play one note on each click: 16 notes, two rounds of Keherva. | ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ: 16 ਸੁਰ, ਕਹਿਰਵਾ ਦੇ ਦੋ ਚੱਕਰ। | हर क्लिक पर एक सुर बजाएँ: 16 सुर, कहरवा के दो चक्र। |
| 30 | Each note comes twice: Sa Sa, Re Re, and so on. | ਹਰ ਸੁਰ ਦੋ ਵਾਰ ਆਉਂਦਾ ਹੈ: ਸਾ ਸਾ, ਰੇ ਰੇ, ਅਤੇ ਇਸੇ ਤਰ੍ਹਾਂ ਅੱਗੇ। | हर सुर दो बार आता है: सा सा, रे रे, और इसी तरह आगे। |
| 31 | You played sargam in Keherva: notes on the beat, two rounds. | ਤੁਸੀਂ ਕਹਿਰਵਾ ਵਿੱਚ ਸਰਗਮ ਵਜਾਈ: ਮਾਤਰਾ ਉੱਤੇ ਸੁਰ, ਦੋ ਚੱਕਰ। | आपने कहरवा में सरगम बजाई: मात्रा पर सुर, दो चक्र। |
| 32 | One note per click. Two rounds of 8. | ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ। 8 ਮਾਤਰਾਂ ਦੇ ਦੋ ਚੱਕਰ। | हर क्लिक पर एक सुर। 8 मात्राओं के दो चक्र। |

### src/harmonium/course.ts, H12 Your own Sa, and singing (20)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | A Sa that suits your voice | ਤੁਹਾਡੀ ਆਵਾਜ਼ ਨੂੰ ਜਚਦਾ ਸਾ | आपकी आवाज़ के अनुकूल सा |
| 2 | Kirtan is sung, and every voice is different. So singers choose where Sa sounds. Many harmoniums have a scale changer that moves every key together. | ਕੀਰਤਨ ਗਾਇਆ ਜਾਂਦਾ ਹੈ, ਅਤੇ ਹਰ ਆਵਾਜ਼ ਵੱਖਰੀ ਹੁੰਦੀ ਹੈ। ਇਸ ਲਈ ਗਾਉਣ ਵਾਲੇ ਆਪ ਚੁਣਦੇ ਹਨ ਕਿ ਸਾ ਕਿੱਥੇ ਰੱਖਣਾ ਹੈ। ਬਹੁਤ ਸਾਰੇ ਹਾਰਮੋਨੀਅਮਾਂ ਵਿੱਚ ਸਕੇਲ ਚੇਂਜਰ ਹੁੰਦਾ ਹੈ, ਜੋ ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਨੂੰ ਇਕੱਠਾ ਸਰਕਾ ਦਿੰਦਾ ਹੈ। | कीर्तन गाया जाता है, और हर आवाज़ अलग होती है। इसलिए गाने वाले खुद चुनते हैं कि सा कहाँ रखना है। बहुत-से हारमोनियमों में स्केल चेंजर होता है, जो सारी कुंजियों को एक साथ सरका देता है। |
| 3 | In this app the Sa buttons below do the same: the keys and their names stay put, only the sound moves. Many kirtan players name the Sa by its key: Safed 1 (white 1) is C and Kaali 1 (black 1) is C sharp. | ਇਸ ਐਪ ਵਿੱਚ ਹੇਠਲੇ ਸਾ ਬਟਨ ਇਹੀ ਕੰਮ ਕਰਦੇ ਹਨ: ਕੁੰਜੀਆਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦੇ ਨਾਮ ਆਪਣੀ ਥਾਂ ਰਹਿੰਦੇ ਹਨ, ਸਿਰਫ਼ ਆਵਾਜ਼ ਬਦਲਦੀ ਹੈ। ਕੀਰਤਨ ਕਰਨ ਵਾਲੇ ਅਕਸਰ ਸਾ ਨੂੰ ਉਸ ਦੀ ਕੁੰਜੀ ਦੇ ਨਾਮ ਨਾਲ ਦੱਸਦੇ ਹਨ: ਸਫ਼ੈਦ 1 (ਚਿੱਟੀ 1) C ਹੈ ਅਤੇ ਕਾਲੀ 1, C ਸ਼ਾਰਪ। | इस ऐप में नीचे के सा बटन यही काम करते हैं: कुंजियाँ और उनके नाम अपनी जगह रहते हैं, सिर्फ़ आवाज़ बदलती है। कीर्तन करने वाले अक्सर सा को उसकी कुंजी के नाम से बताते हैं: सफ़ेद 1, C है और काली 1, C शार्प। |
| 4 | Switch on the Sa drone and hum along. Then press Listen, which ends on high Sa, and hum that too. If high Sa strains your voice, choose a lower Sa; if Sa is too low to hum, choose a higher one. | ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਕਰੋ ਅਤੇ ਨਾਲ-ਨਾਲ ਗੁਣਗੁਣਾਓ। ਫਿਰ "ਸੁਣੋ" ਦਬਾਓ, ਜੋ ਉੱਚੇ ਸਾ ਉੱਤੇ ਮੁੱਕਦਾ ਹੈ, ਅਤੇ ਉਹ ਵੀ ਗੁਣਗੁਣਾਓ। ਜੇ ਉੱਚੇ ਸਾ ਤੇ ਗਲੇ ਉੱਤੇ ਜ਼ੋਰ ਪਵੇ ਤਾਂ ਨੀਵਾਂ ਸਾ ਚੁਣੋ; ਜੇ ਸਾ ਗੁਣਗੁਣਾਉਣ ਲਈ ਬਹੁਤ ਨੀਵਾਂ ਹੋਵੇ ਤਾਂ ਉੱਚਾ ਚੁਣੋ। | सा का ड्रोन चालू करें और साथ-साथ गुनगुनाएँ। फिर "सुनें" दबाएँ, जो ऊँचे सा पर खत्म होता है, और वह भी गुनगुनाएँ। अगर ऊँचे सा पर गले पर ज़ोर पड़े तो नीचा सा चुनें; अगर सा गुनगुनाने के लिए बहुत नीचा हो तो ऊँचा चुनें। |
| 5 | Choose your Sa, then tick each line when it is true. The app does not listen here: you are the judge. | ਆਪਣਾ ਸਾ ਚੁਣੋ, ਫਿਰ ਜਿਹੜੀ ਲਾਈਨ ਸੱਚ ਹੋ ਜਾਵੇ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। ਇੱਥੇ ਐਪ ਸੁਣਦੀ ਨਹੀਂ: ਫ਼ੈਸਲਾ ਤੁਹਾਡਾ ਹੈ। | अपना सा चुनें, फिर जो पंक्ति सच हो जाए उस पर निशान लगाएँ। यहाँ ऐप सुनता नहीं: फ़ैसला आपका है। |
| 6 | I chose a Sa with the Sa buttons below | ਮੈਂ ਹੇਠਲੇ ਸਾ ਬਟਨਾਂ ਨਾਲ ਆਪਣਾ ਸਾ ਚੁਣ ਲਿਆ | मैंने नीचे के सा बटनों से अपना सा चुन लिया |
| 7 | I can hum Sa with the drone without straining | ਡਰੋਨ ਦੇ ਨਾਲ ਸਾ ਮੈਂ ਬਿਨਾਂ ਜ਼ੋਰ ਲਾਏ ਗੁਣਗੁਣਾ ਲਿਆ | ड्रोन के साथ सा मैंने बिना ज़ोर लगाए गुनगुना लिया |
| 8 | I can hum high Sa too, or I chose a lower Sa until I could | ਉੱਚਾ ਸਾ ਵੀ ਮੈਂ ਗੁਣਗੁਣਾ ਲਿਆ, ਜਾਂ ਸਾ ਉਦੋਂ ਤੱਕ ਨੀਵਾਂ ਕੀਤਾ ਜਦੋਂ ਤੱਕ ਗੁਣਗੁਣਾ ਨਹੀਂ ਹੋ ਗਿਆ | ऊँचा सा भी मैंने गुनगुना लिया, या सा तब तक नीचा किया जब तक गुनगुनाना आसान नहीं हो गया |
| 9 | No right or wrong Sa: only the one that is easy for your voice. | ਕੋਈ ਸਾ ਸਹੀ ਜਾਂ ਗ਼ਲਤ ਨਹੀਂ: ਬੱਸ ਉਹ, ਜੋ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਲਈ ਸੌਖਾ ਹੋਵੇ। | कोई सा सही या गलत नहीं: बस वह, जो आपकी आवाज़ के लिए आसान हो। |
| 10 | Your Sa is the one you can hum low and high without strain. | ਤੁਹਾਡਾ ਸਾ ਉਹ ਹੈ ਜਿਸ ਨੂੰ ਤੁਸੀਂ ਨੀਵਾਂ ਅਤੇ ਉੱਚਾ, ਦੋਵੇਂ, ਬਿਨਾਂ ਜ਼ੋਰ ਲਾਏ ਗੁਣਗੁਣਾ ਸਕੋ। | आपका सा वह है जिसे आप नीचा और ऊँचा, दोनों, बिना ज़ोर लगाए गुनगुना सकें। |
| 11 | Choose Sa for your voice; the keys stay the same. | ਸਾ ਆਪਣੀ ਆਵਾਜ਼ ਲਈ ਚੁਣੋ; ਕੁੰਜੀਆਂ ਉਹੀ ਰਹਿੰਦੀਆਂ ਹਨ। | सा अपनी आवाज़ के लिए चुनें; कुंजियाँ वही रहती हैं। |
| 12 | Sing with the keys | ਕੁੰਜੀਆਂ ਦੇ ਨਾਲ ਗਾਓ | कुंजियों के साथ गाएँ |
| 13 | Now sing as you play. Press a key, hold it, and sing the note name on the same sound: Saa, Re, Gaa. | ਹੁਣ ਵਜਾਉਂਦੇ ਹੋਏ ਗਾਓ। ਕੁੰਜੀ ਦਬਾਓ, ਦੱਬੀ ਰੱਖੋ, ਅਤੇ ਉਸੇ ਆਵਾਜ਼ ਉੱਤੇ ਸੁਰ ਦਾ ਨਾਮ ਗਾਓ: ਸਾ, ਰੇ, ਗਾ। | अब बजाते हुए गाएँ। कुंजी दबाएँ, दबाए रखें, और उसी आवाज़ पर सुर का नाम गाएँ: सा, रे, ग। |
| 14 | Hold each note for 4 counts. Listen for your voice and the key becoming one sound, with no wobble between them. | ਹਰ ਸੁਰ 4 ਗਿਣਤੀਆਂ ਤੱਕ ਟਿਕਾਓ। ਸੁਣੋ ਕਿ ਤੁਹਾਡੀ ਆਵਾਜ਼ ਅਤੇ ਕੁੰਜੀ ਇੱਕ ਹੋ ਜਾਣ, ਵਿਚਕਾਰ ਕੋਈ ਥਰਥਰਾਹਟ ਨਾ ਰਹੇ। | हर सुर 4 गिनती तक रोकें। सुनें कि आपकी आवाज़ और कुंजी एक हो जाएँ, बीच में कोई थरथराहट न रहे। |
| 15 | The app checks that each key stays down for all 4 counts. To match your voice to it, listen to yourself closely. | ਐਪ ਇਹ ਵੇਖਦੀ ਹੈ ਕਿ ਹਰ ਕੁੰਜੀ ਪੂਰੀਆਂ 4 ਗਿਣਤੀਆਂ ਤੱਕ ਦੱਬੀ ਰਹੇ। ਆਵਾਜ਼ ਨੂੰ ਸੁਰ ਨਾਲ ਮਿਲਾਉਣ ਲਈ ਆਪਣੇ ਆਪ ਨੂੰ ਧਿਆਨ ਨਾਲ ਸੁਣੋ। | ऐप यह देखता है कि हर कुंजी पूरी 4 गिनती तक दबी रहे। आवाज़ को सुर से मिलाने के लिए खुद को ध्यान से सुनें। |
| 16 | Press, hold and sing each note for 4 counts: Sa, Re, Ga, Re, Sa. | ਹਰ ਸੁਰ ਦਬਾਓ, ਟਿਕਾਓ ਅਤੇ 4 ਗਿਣਤੀਆਂ ਤੱਕ ਗਾਓ: ਸਾ, ਰੇ, ਗਾ, ਰੇ, ਸਾ। | हर सुर दबाएँ, रोकें और 4 गिनती तक गाएँ: सा, रे, ग, रे, सा। |
| 17 | Keep the key down while you sing all 4 counts. | ਪੂਰੀਆਂ 4 ਗਿਣਤੀਆਂ ਗਾਉਂਦੇ ਹੋਏ ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ। | पूरी 4 गिनती गाते हुए कुंजी दबाए रखें। |
| 18 | Sing softly. A soft voice finds the note more easily. | ਹੌਲੀ ਆਵਾਜ਼ ਵਿੱਚ ਗਾਓ। ਹੌਲੀ ਆਵਾਜ਼ ਸੁਰ ਸੌਖਾ ਲੱਭ ਲੈਂਦੀ ਹੈ। | धीमी आवाज़ में गाएँ। धीमी आवाज़ सुर आसानी से ढूँढ लेती है। |
| 19 | Voice and harmonium on the same note: the heart of kirtan. | ਆਵਾਜ਼ ਅਤੇ ਹਾਰਮੋਨੀਅਮ ਇੱਕੋ ਸੁਰ ਉੱਤੇ: ਇਹੀ ਕੀਰਤਨ ਦੀ ਜਾਨ ਹੈ। | आवाज़ और हारमोनियम एक ही सुर पर: यही कीर्तन की जान है। |
| 20 | Press, hold, sing: 4 counts each. | ਦਬਾਓ, ਟਿਕਾਓ, ਗਾਓ: ਹਰ ਇੱਕ 4 ਗਿਣਤੀਆਂ। | दबाएँ, रोकें, गाएँ: हर एक 4 गिनती। |

### src/harmonium/course.ts, H13 Daily riyaz (20)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Alankar of three, up and down | ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ, ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ | तीन-तीन का अलंकार, ऊपर और नीचे |
| 2 | Riyaz means daily practice. Players warm up with alankars every day. | ਰਿਆਜ਼ ਦਾ ਮਤਲਬ ਹੈ ਰੋਜ਼ ਦਾ ਅਭਿਆਸ। ਵਜਾਉਣ ਵਾਲੇ ਹਰ ਰੋਜ਼ ਅਲੰਕਾਰਾਂ ਨਾਲ ਹੱਥ ਖੋਲ੍ਹਦੇ ਹਨ। | रियाज़ का मतलब है रोज़ का अभ्यास। बजाने वाले हर दिन अलंकारों से हाथ खोलते हैं। |
| 3 | This one uses steps of three all the way up to high Sa, then the same shape back down. Switch on the clicks and keep one note per click. | ਇਹ ਤਿੰਨ-ਤਿੰਨ ਸੁਰਾਂ ਨਾਲ ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਂਦਾ ਹੈ, ਫਿਰ ਉਸੇ ਚਾਲ ਨਾਲ ਵਾਪਸ ਹੇਠਾਂ। ਕਲਿੱਕ ਚਾਲੂ ਕਰੋ ਅਤੇ ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ ਵਜਾਓ। | यह तीन-तीन सुरों से ऊँचे सा तक जाता है, फिर उसी चाल से वापस नीचे। क्लिक चालू करें और हर क्लिक पर एक सुर बजाएँ। |
| 4 | Play the alankar up to high Sa and back down, one note per click. | ਅਲੰਕਾਰ ਉੱਚੇ ਸਾ ਤੱਕ ਅਤੇ ਵਾਪਸ ਹੇਠਾਂ ਵਜਾਓ, ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ। | अलंकार ऊँचे सा तक और वापस नीचे बजाएँ, हर क्लिक पर एक सुर। |
| 5 | Each group of three starts one key higher than the last. | ਤਿੰਨ ਸੁਰਾਂ ਦੀ ਹਰ ਟੋਲੀ ਪਿਛਲੀ ਨਾਲੋਂ ਇੱਕ ਕੁੰਜੀ ਉੱਪਰੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀ ਹੈ। | तीन सुरों का हर समूह पिछले से एक कुंजी ऊपर से शुरू होता है। |
| 6 | At the top, turn round and do the same shape going down. | ਸਿਖਰ ਤੋਂ ਮੁੜੋ ਅਤੇ ਉਹੀ ਚਾਲ ਹੇਠਾਂ ਵੱਲ ਵਜਾਓ। | सबसे ऊपर से मुड़ें और वही चाल नीचे की ओर बजाएँ। |
| 7 | A full alankar, up and down: the classic daily warm-up. | ਪੂਰਾ ਅਲੰਕਾਰ, ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ: ਰੋਜ਼ ਹੱਥ ਖੋਲ੍ਹਣ ਦਾ ਪੁਰਾਣਾ ਤਰੀਕਾ। | पूरा अलंकार, ऊपर और नीचे: रोज़ हाथ खोलने का पुराना तरीका। |
| 8 | S R G, R G M ... D N S'. Then S' N D ... G R S. | S R G, R G M ... D N S'। ਫਿਰ S' N D ... G R S। | S R G, R G M ... D N S'। फिर S' N D ... G R S। |
| 9 | A ten-minute daily plan | ਰੋਜ਼ ਦਸ ਮਿੰਟ ਦੀ ਯੋਜਨਾ | रोज़ दस मिनट की योजना |
| 10 | Little and often works best. Ten minutes a day does more than an hour once a week. | ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ। ਰੋਜ਼ ਦੇ ਦਸ ਮਿੰਟ ਹਫ਼ਤੇ ਵਿੱਚ ਇੱਕ ਵਾਰ ਦੇ ਘੰਟੇ ਨਾਲੋਂ ਵੱਧ ਕੰਮ ਕਰਦੇ ਹਨ। | थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है। रोज़ के दस मिनट हफ़्ते में एक बार के घंटे से ज़्यादा काम करते हैं। |
| 11 | Here is a plan using only what you have learned. Do it once now, ticking each part as you finish it. | ਇਸ ਯੋਜਨਾ ਵਿੱਚ ਸਿਰਫ਼ ਉਹੀ ਹੈ ਜੋ ਤੁਸੀਂ ਸਿੱਖ ਚੁੱਕੇ ਹੋ। ਹੁਣ ਇੱਕ ਵਾਰ ਕਰੋ, ਅਤੇ ਹਰ ਹਿੱਸਾ ਪੂਰਾ ਹੋਣ ਤੇ ਨਿਸ਼ਾਨ ਲਾਉਂਦੇ ਜਾਓ। | इस योजना में सिर्फ़ वही है जो आप सीख चुके हैं। अब एक बार करें, और हर हिस्सा पूरा होने पर निशान लगाते जाएँ। |
| 12 | Do each part of the plan, then tick it. The app does not time you: go at your own pace. | ਯੋਜਨਾ ਦਾ ਹਰ ਹਿੱਸਾ ਕਰੋ, ਫਿਰ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। ਐਪ ਤੁਹਾਡਾ ਸਮਾਂ ਨਹੀਂ ਗਿਣਦੀ: ਆਪਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਕਰੋ। | योजना का हर हिस्सा करें, फिर उस पर निशान लगाएँ। ऐप आपका समय नहीं गिनता: अपनी गति से करें। |
| 13 | 2 minutes: sing Sa with the drone | 2 ਮਿੰਟ: ਡਰੋਨ ਦੇ ਨਾਲ ਸਾ ਗਾਓ | 2 मिनट: ड्रोन के साथ सा गाएँ |
| 14 | 3 minutes: aroh and avroh, slowly | 3 ਮਿੰਟ: ਆਰੋਹ ਅਤੇ ਅਵਰੋਹ, ਹੌਲੀ-ਹੌਲੀ | 3 मिनट: आरोह और अवरोह, धीरे-धीरे |
| 15 | 3 minutes: one alankar with the clicks | 3 ਮਿੰਟ: ਕਲਿੱਕਾਂ ਨਾਲ ਇੱਕ ਅਲੰਕਾਰ | 3 मिनट: क्लिक के साथ एक अलंकार |
| 16 | 2 minutes: Keherva and Dadra on your hands | 2 ਮਿੰਟ: ਹੱਥਾਂ ਉੱਤੇ ਕਹਿਰਵਾ ਅਤੇ ਦਾਦਰਾ | 2 मिनट: हाथों पर कहरवा और दादरा |
| 17 | Tick the line that glows when you have done it. | ਜਿਹੜੀ ਲਾਈਨ ਚਮਕ ਰਹੀ ਹੈ, ਉਹ ਕਰ ਲੈਣ ਤੋਂ ਬਾਅਦ ਉਸ ਉੱਤੇ ਨਿਸ਼ਾਨ ਲਾਓ। | जो पंक्ति चमक रही है, उसे कर लेने के बाद उस पर निशान लगाएँ। |
| 18 | Shorter is fine on a busy day. Every day is what counts. | ਰੁਝੇਵੇਂ ਵਾਲੇ ਦਿਨ ਥੋੜ੍ਹਾ ਵੀ ਠੀਕ ਹੈ। ਅਸਲ ਗੱਲ ਹਰ ਰੋਜ਼ ਕਰਨਾ ਹੈ। | व्यस्त दिन में थोड़ा भी ठीक है। असली बात हर दिन करना है। |
| 19 | Sa, scale, alankar, taal: ten minutes of riyaz a day. | ਸਾ, ਆਰੋਹ-ਅਵਰੋਹ, ਅਲੰਕਾਰ, ਤਾਲ: ਰੋਜ਼ ਦਸ ਮਿੰਟ ਰਿਆਜ਼। | सा, आरोह-अवरोह, अलंकार, ताल: रोज़ दस मिनट रियाज़। |
| 20 | Sing Sa, aroh-avroh, alankar, taal. Every day. | ਸਾ ਗਾਓ, ਆਰੋਹ-ਅਵਰੋਹ, ਅਲੰਕਾਰ, ਤਾਲ। ਹਰ ਰੋਜ਼। | सा गाएँ, आरोह-अवरोह, अलंकार, ताल। हर दिन। |

### src/harmonium/course.ts, the glossary: the words (33)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Harmonium | ਹਾਰਮੋਨੀਅਮ (ਵਾਜਾ) | हारमोनियम (बाजा) |
| 2 | Reed | ਰੀਡ | रीड |
| 3 | Bellows | ਧੌਂਕਣੀ | धौंकनी |
| 4 | Key | ਕੁੰਜੀ | कुंजी |
| 5 | Note | ਸੁਰ | सुर |
| 6 | Kirtan | ਕੀਰਤਨ | कीर्तन |
| 7 | Stop | ਸਟਾਪ | स्टॉप |
| 8 | Drone | ਡਰੋਨ | ड्रोन |
| 9 | Sa | ਸਾ | सा |
| 10 | Middle Sa | ਵਿਚਕਾਰਲਾ ਸਾ | बीच का सा |
| 11 | Octave | ਸਪਤਕ | सप्तक |
| 12 | Swara (sur) | ਸਵਰ (ਸੁਰ) | स्वर (सुर) |
| 13 | Sargam | ਸਰਗਮ | सरगम |
| 14 | Shuddh | ਸ਼ੁੱਧ | शुद्ध |
| 15 | Komal | ਕੋਮਲ | कोमल |
| 16 | Tivra | ਤੀਵਰ | तीव्र |
| 17 | Scale | ਸੁਰਾਂ ਦੀ ਪੌੜੀ (ਸਕੇਲ) | सुरों की सीढ़ी (स्केल) |
| 18 | Aroh | ਆਰੋਹ | आरोह |
| 19 | Avroh | ਅਵਰੋਹ | अवरोह |
| 20 | Finger numbers | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ | उँगलियों के नंबर |
| 21 | Pattern (alankar) | ਪੈਟਰਨ (ਅਲੰਕਾਰ) | पैटर्न (अलंकार) |
| 22 | Beat | ਮਾਤਰਾ | मात्रा |
| 23 | Hold (dash) | ਟਿਕਾਉਣਾ (ਡੈਸ਼) | रोकना (डैश) |
| 24 | Metronome | ਮੈਟਰੋਨੋਮ | मेट्रोनोम |
| 25 | Bar line | ਬਾਰ ਲਕੀਰ | बार रेखा |
| 26 | Taal | ਤਾਲ | ताल |
| 27 | Sam | ਸਮ | सम |
| 28 | Tali (clap) | ਤਾਲੀ | ताली |
| 29 | Khali (wave) | ਖਾਲੀ (ਹੱਥ ਹਿਲਾਉਣਾ) | खाली (हाथ हिलाना) |
| 30 | Keherva | ਕਹਿਰਵਾ | कहरवा |
| 31 | Dadra | ਦਾਦਰਾ | दादरा |
| 32 | Scale changer | ਸਕੇਲ ਚੇਂਜਰ | स्केल चेंजर |
| 33 | Riyaz | ਰਿਆਜ਼ | रियाज़ |

### src/harmonium/course.ts, the glossary: what each word means (33)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | A wooden box of reeds. Air from the bellows makes a reed sing when you press its key. | ਰੀਡਾਂ ਵਾਲਾ ਲੱਕੜ ਦਾ ਡੱਬਾ। ਕੁੰਜੀ ਦਬਾਉਣ ਤੇ ਧੌਂਕਣੀ ਦੀ ਹਵਾ ਨਾਲ ਉਸ ਦੀ ਰੀਡ ਵੱਜਦੀ ਹੈ। | रीडों वाला लकड़ी का डिब्बा। कुंजी दबाने पर धौंकनी की हवा से उसकी रीड बजती है। |
| 2 | A thin metal strip inside the harmonium. Air makes it shake, and that makes the sound. | ਹਾਰਮੋਨੀਅਮ ਦੇ ਅੰਦਰ ਧਾਤ ਦੀ ਪਤਲੀ ਪੱਤੀ। ਹਵਾ ਨਾਲ ਇਹ ਕੰਬਦੀ ਹੈ, ਅਤੇ ਉਸੇ ਨਾਲ ਆਵਾਜ਼ ਬਣਦੀ ਹੈ। | हारमोनियम के अंदर धातु की पतली पत्ती। हवा से यह काँपती है, और उसी से आवाज़ बनती है। |
| 3 | The folding part at the back. Opening and closing it pushes air in. | ਪਿਛਲੇ ਪਾਸੇ ਤਹਿਆਂ ਵਾਲਾ ਹਿੱਸਾ। ਇਸ ਨੂੰ ਖੋਲ੍ਹਣ ਅਤੇ ਬੰਦ ਕਰਨ ਨਾਲ ਅੰਦਰ ਹਵਾ ਜਾਂਦੀ ਹੈ। | पीछे की ओर तहों वाला हिस्सा। इसे खोलने और बंद करने से अंदर हवा जाती है। |
| 4 | One of the black or white bars you press. Each key plays one note. | ਦਬਾਉਣ ਵਾਲੀਆਂ ਕਾਲੀਆਂ ਜਾਂ ਚਿੱਟੀਆਂ ਪੱਟੀਆਂ ਵਿੱਚੋਂ ਇੱਕ। ਹਰ ਕੁੰਜੀ ਇੱਕ ਸੁਰ ਵਜਾਉਂਦੀ ਹੈ। | दबाने वाली काली या सफ़ेद पट्टियों में से एक। हर कुंजी एक सुर बजाती है। |
| 5 | One musical sound that stays at one height (not higher, not lower). | ਸੰਗੀਤ ਦੀ ਇੱਕ ਆਵਾਜ਼ ਜੋ ਇੱਕੋ ਉਚਾਈ ਤੇ ਟਿਕੀ ਰਹਿੰਦੀ ਹੈ (ਨਾ ਉੱਚੀ, ਨਾ ਨੀਵੀਂ)। | संगीत की एक आवाज़ जो एक ही ऊँचाई पर टिकी रहती है (न ऊँची, न नीची)। |
| 6 | Singing the shabads of Gurbani with music, as in the Gurdwara. | ਗੁਰਬਾਣੀ ਦੇ ਸ਼ਬਦਾਂ ਨੂੰ ਸੰਗੀਤ ਨਾਲ ਗਾਉਣਾ, ਜਿਵੇਂ ਗੁਰਦੁਆਰੇ ਵਿੱਚ। | गुरबाणी के शबदों को संगीत के साथ गाना, जैसे गुरुद्वारे में। |
| 7 | A knob on the harmonium. Pull it out to let air reach a set of reeds. | ਹਾਰਮੋਨੀਅਮ ਉੱਤੇ ਖਿੱਚਣ ਵਾਲੀ ਕਿੱਲੀ। ਇਸ ਨੂੰ ਬਾਹਰ ਖਿੱਚੋ ਤਾਂ ਹਵਾ ਰੀਡਾਂ ਦੇ ਇੱਕ ਸੈੱਟ ਤੱਕ ਪਹੁੰਚਦੀ ਹੈ। | हारमोनियम पर खींचने वाली घुंडी। इसे बाहर खींचें तो हवा रीडों के एक सेट तक पहुँचती है। |
| 8 | One note that keeps sounding by itself, under everything you play. | ਇੱਕ ਸੁਰ ਜੋ ਆਪਣੇ ਆਪ ਲਗਾਤਾਰ ਵੱਜਦਾ ਰਹਿੰਦਾ ਹੈ, ਤੁਹਾਡੇ ਵਜਾਏ ਹਰ ਸੁਰ ਦੇ ਹੇਠਾਂ। | एक सुर जो अपने आप लगातार बजता रहता है, आपके बजाए हर सुर के नीचे। |
| 9 | The home note. Most music starts and ends on Sa. | ਘਰ ਦਾ ਸੁਰ। ਬਹੁਤਾ ਸੰਗੀਤ ਸਾ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ ਅਤੇ ਸਾ ਉੱਤੇ ਮੁੱਕਦਾ ਹੈ। | घर का सुर। ज़्यादातर संगीत सा से शुरू होता है और सा पर खत्म होता है। |
| 10 | The Sa near the middle of the keyboard. In this app it has an orange stripe. | ਕੀ-ਬੋਰਡ ਦੇ ਵਿਚਕਾਰ ਵਾਲਾ ਸਾ। ਇਸ ਐਪ ਵਿੱਚ ਇਸ ਉੱਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | कीबोर्ड के लगभग बीच वाला सा। इस ऐप में इस पर नारंगी पट्टी है। |
| 11 | The keys from one Sa up to the next Sa: twelve keys. Saptak in Punjabi and Hindi. | ਇੱਕ ਸਾ ਤੋਂ ਅਗਲੇ ਸਾ ਤੱਕ ਦੀਆਂ ਕੁੰਜੀਆਂ: ਬਾਰਾਂ ਕੁੰਜੀਆਂ। ਅੰਗਰੇਜ਼ੀ ਵਿੱਚ ਇਸ ਨੂੰ ਔਕਟੇਵ ਕਹਿੰਦੇ ਹਨ। | एक सा से अगले सा तक की कुंजियाँ: बारह कुंजियाँ। अंग्रेज़ी में इसे ऑक्टेव कहते हैं। |
| 12 | Another word for a note. The seven swaras are Sa, Re, Ga, Ma, Pa, Dha and Ni. | ਸੁਰ ਦਾ ਹੀ ਦੂਜਾ ਨਾਮ। ਸੱਤ ਸੁਰ ਹਨ: ਸਾ, ਰੇ, ਗਾ, ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ। | सुर का ही दूसरा नाम। सात सुर हैं: सा, रे, ग, म, प, ध और नि। |
| 13 | The note names said or written in order: Sa Re Ga Ma Pa Dha Ni. | ਸੁਰਾਂ ਦੇ ਨਾਮ ਤਰਤੀਬ ਨਾਲ ਬੋਲੇ ਜਾਂ ਲਿਖੇ ਹੋਏ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ। | सुरों के नाम क्रम से बोले या लिखे हुए: सा रे ग म प ध नि। |
| 14 | The plain, natural form of a note. Here, the white keys. | ਸੁਰ ਦਾ ਸਾਦਾ, ਕੁਦਰਤੀ ਰੂਪ। ਇੱਥੇ, ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ। | सुर का सादा, प्राकृतिक रूप। यहाँ, सफ़ेद कुंजियाँ। |
| 15 | The soft form of Re, Ga, Dha or Ni: one key to the left, a little lower. Underlined in this app. | ਰੇ, ਗਾ, ਧਾ ਜਾਂ ਨੀ ਦਾ ਨਰਮ ਰੂਪ: ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ, ਥੋੜ੍ਹਾ ਨੀਵਾਂ। ਇਸ ਐਪ ਵਿੱਚ ਇਸ ਦੇ ਹੇਠਾਂ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | रे, ग, ध या नि का नरम रूप: एक कुंजी बाईं ओर, थोड़ा नीचा। इस ऐप में इसके नीचे रेखा होती है। |
| 16 | The sharp form of Ma: one key to the right, a little higher. A small line above it in this app. | ਮਾ ਦਾ ਤਿੱਖਾ ਰੂਪ: ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ, ਥੋੜ੍ਹਾ ਉੱਚਾ। ਇਸ ਐਪ ਵਿੱਚ ਇਸ ਦੇ ਉੱਤੇ ਛੋਟੀ ਲਕੀਰ ਹੁੰਦੀ ਹੈ। | म का तीखा रूप: एक कुंजी दाईं ओर, थोड़ा ऊँचा। इस ऐप में इसके ऊपर छोटी रेखा होती है। |
| 17 | Notes played one after another in order, going up or coming down. | ਤਰਤੀਬ ਨਾਲ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਵਜਾਏ ਸੁਰ, ਉੱਪਰ ਜਾਂਦੇ ਜਾਂ ਹੇਠਾਂ ਆਉਂਦੇ। | क्रम से एक के बाद एक बजाए सुर, ऊपर जाते या नीचे आते हुए। |
| 18 | Going up the notes, from Sa towards high Sa. | ਸੁਰਾਂ ਉੱਤੇ ਚੜ੍ਹਨਾ, ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਵੱਲ। | सुरों पर चढ़ना, सा से ऊँचे सा की ओर। |
| 19 | Coming down the notes, from high Sa back to Sa. | ਸੁਰਾਂ ਤੋਂ ਉਤਰਨਾ, ਉੱਚੇ ਸਾ ਤੋਂ ਵਾਪਸ ਸਾ ਤੱਕ। | सुरों से उतरना, ऊँचे सा से वापस सा तक। |
| 20 | Thumb 1, pointing finger 2, middle 3, ring 4, little finger 5. | ਅੰਗੂਠਾ 1, ਅੰਗੂਠੇ ਨਾਲ ਦੀ ਉਂਗਲ 2, ਵਿਚਕਾਰਲੀ 3, ਉਸ ਤੋਂ ਅਗਲੀ 4, ਛੋਟੀ ਉਂਗਲ 5। | अँगूठा 1, तर्जनी 2, बीच की 3, अनामिका 4, सबसे छोटी उँगली 5। |
| 21 | A small group of notes repeated one step higher each time. Trains the fingers and the ear. | ਸੁਰਾਂ ਦੀ ਛੋਟੀ ਟੋਲੀ, ਜੋ ਹਰ ਵਾਰ ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਦੁਹਰਾਈ ਜਾਂਦੀ ਹੈ। ਇਸ ਨਾਲ ਉਂਗਲਾਂ ਅਤੇ ਕੰਨ ਦੋਵੇਂ ਸਿੱਖਦੇ ਹਨ। | सुरों का छोटा समूह, जो हर बार एक सुर ऊपर से दोहराया जाता है। इससे उँगलियाँ और कान दोनों सीखते हैं। |
| 22 | One tick of the steady pulse in music, like one footstep when you walk. | ਸੰਗੀਤ ਦੀ ਟਿਕਵੀਂ ਚਾਲ ਦੀ ਇੱਕ ਟਿਕ, ਜਿਵੇਂ ਤੁਰਦੇ ਸਮੇਂ ਇੱਕ ਕਦਮ। | संगीत की सधी हुई चाल की एक टिक, जैसे चलते समय एक कदम। |
| 23 | Keep the key down for one more beat. Written as a dash: - | ਕੁੰਜੀ ਨੂੰ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਦੱਬੀ ਰੱਖਣਾ। ਇਹ ਡੈਸ਼ ਨਾਲ ਲਿਖਿਆ ਜਾਂਦਾ ਹੈ: - | कुंजी को एक मात्रा और दबाए रखना। इसे डैश से लिखते हैं: - |
| 24 | A clock that clicks on every beat, to help you keep steady time. | ਇੱਕ ਘੜੀ ਜੋ ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਕਲਿੱਕ ਕਰਦੀ ਹੈ, ਤਾਂ ਜੋ ਤੁਹਾਡੀ ਲੈਅ ਟਿਕੀ ਰਹੇ। | एक घड़ी जो हर मात्रा पर क्लिक करती है, ताकि आपकी लय सधी रहे। |
| 25 | A line ( \| ) in written music that only helps the eye. It takes no time. | ਲਿਖੇ ਸੰਗੀਤ ਵਿੱਚ ਇੱਕ ਲਕੀਰ ( \| ) ਜੋ ਸਿਰਫ਼ ਅੱਖ ਦੀ ਮਦਦ ਲਈ ਹੈ। ਇਹ ਕੋਈ ਸਮਾਂ ਨਹੀਂ ਲੈਂਦੀ। | लिखे संगीत में एक रेखा ( \| ) जो सिर्फ़ आँख की मदद के लिए है। यह कोई समय नहीं लेती। |
| 26 | A cycle of beats that repeats again and again, played on the tabla in kirtan. | ਮਾਤਰਾਂ ਦਾ ਚੱਕਰ ਜੋ ਵਾਰ-ਵਾਰ ਘੁੰਮਦਾ ਹੈ; ਕੀਰਤਨ ਵਿੱਚ ਇਹ ਤਬਲੇ ਉੱਤੇ ਵੱਜਦਾ ਹੈ। | मात्राओं का चक्र जो बार-बार घूमता है; कीर्तन में यह तबले पर बजता है। |
| 27 | Beat 1 of a taal: the strongest beat, where each cycle starts again. | ਤਾਲ ਦੀ ਪਹਿਲੀ ਮਾਤਰਾ: ਸਭ ਤੋਂ ਜ਼ੋਰ ਵਾਲੀ, ਜਿੱਥੋਂ ਹਰ ਚੱਕਰ ਮੁੜ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ। | ताल की पहली मात्रा: सबसे ज़ोर वाली, जहाँ से हर चक्र दोबारा शुरू होता है। |
| 28 | A clap on a strong beat of the taal. | ਤਾਲ ਦੀ ਜ਼ੋਰ ਵਾਲੀ ਮਾਤਰਾ ਉੱਤੇ ਵਜਾਈ ਤਾਲੀ। | ताल की ज़ोर वाली मात्रा पर बजाई ताली। |
| 29 | The empty beat of the taal, shown with a wave of the hand instead of a clap. | ਤਾਲ ਦੀ ਖਾਲੀ ਮਾਤਰਾ, ਜਿੱਥੇ ਤਾਲੀ ਦੀ ਥਾਂ ਹੱਥ ਹਿਲਾਇਆ ਜਾਂਦਾ ਹੈ। | ताल की खाली मात्रा, जहाँ ताली की जगह हाथ हिलाया जाता है। |
| 30 | A taal of 8 beats in two groups of 4: clap on beat 1, wave on beat 5. | 8 ਮਾਤਰਾਂ ਦੀ ਤਾਲ, 4-4 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 5 ਉੱਤੇ ਖਾਲੀ। | 8 मात्राओं की ताल, 4-4 के दो हिस्सों में: मात्रा 1 पर ताली, मात्रा 5 पर खाली। |
| 31 | A taal of 6 beats in two groups of 3: clap on beat 1, wave on beat 4. | 6 ਮਾਤਰਾਂ ਦੀ ਤਾਲ, 3-3 ਦੇ ਦੋ ਹਿੱਸਿਆਂ ਵਿੱਚ: ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 4 ਉੱਤੇ ਖਾਲੀ। | 6 मात्राओं की ताल, 3-3 के दो हिस्सों में: मात्रा 1 पर ताली, मात्रा 4 पर खाली। |
| 32 | A part of many harmoniums that moves every key up or down together, so the same fingering fits any voice. | ਬਹੁਤ ਸਾਰੇ ਹਾਰਮੋਨੀਅਮਾਂ ਦਾ ਉਹ ਹਿੱਸਾ ਜੋ ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਨੂੰ ਇਕੱਠਾ ਉੱਪਰ ਜਾਂ ਹੇਠਾਂ ਸਰਕਾਉਂਦਾ ਹੈ, ਤਾਂ ਜੋ ਉਂਗਲਾਂ ਉੱਥੇ ਹੀ ਰਹਿਣ ਅਤੇ ਸੁਰ ਹਰ ਆਵਾਜ਼ ਨੂੰ ਜਚ ਜਾਵੇ। | बहुत-से हारमोनियमों का वह हिस्सा जो सारी कुंजियों को एक साथ ऊपर या नीचे सरकाता है, ताकि उँगलियाँ वहीं रहें और सुर हर आवाज़ के अनुकूल हो जाए। |
| 33 | Daily practice: a few minutes every day, the same warm-ups, slowly. | ਰੋਜ਼ ਦਾ ਅਭਿਆਸ: ਹਰ ਰੋਜ਼ ਕੁਝ ਮਿੰਟ, ਉਹੀ ਅਭਿਆਸ, ਹੌਲੀ-ਹੌਲੀ। | रोज़ का अभ्यास: हर दिन कुछ मिनट, वही अभ्यास, धीरे-धीरे। |

### src/data/seed/harmonium_lessons.json (Harmonium: lessons) (27)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | What a harmonium is, and its four parts. | ਹਾਰਮੋਨੀਅਮ ਕੀ ਹੈ, ਅਤੇ ਇਸ ਦੇ ਚਾਰ ਹਿੱਸੇ। | हारमोनियम क्या है, और इसके चार हिस्से। |
| 2 | A harmonium is a wooden box of reeds. Air from the bellows makes a reed sing when you press its key. The steps for this chapter are in Start here. | ਹਾਰਮੋਨੀਅਮ ਰੀਡਾਂ ਵਾਲਾ ਲੱਕੜ ਦਾ ਡੱਬਾ ਹੈ। ਕੁੰਜੀ ਦਬਾਉਣ ਤੇ ਧੌਂਕਣੀ ਦੀ ਹਵਾ ਨਾਲ ਉਸ ਦੀ ਰੀਡ ਵੱਜਦੀ ਹੈ। ਇਸ ਅਧਿਆਇ ਦੇ ਕਦਮ "ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ" ਵਿੱਚ ਹਨ। | हारमोनियम रीडों वाला लकड़ी का डिब्बा है। कुंजी दबाने पर धौंकनी की हवा से उसकी रीड बजती है। इस अध्याय के कदम "यहाँ से शुरू करें" में हैं। |
| 3 | There are no practice pieces for this chapter: the steps are all you need. Move on when you are ready. | ਇਸ ਅਧਿਆਇ ਲਈ ਕੋਈ ਅਭਿਆਸ ਦੀ ਰਚਨਾ ਨਹੀਂ ਹੈ: ਕਦਮ ਹੀ ਕਾਫ਼ੀ ਹਨ। ਜਦੋਂ ਤਿਆਰ ਹੋਵੋ, ਅੱਗੇ ਵਧੋ। | इस अध्याय के लिए कोई अभ्यास रचना नहीं है: कदम ही काफ़ी हैं। जब तैयार हों, आगे बढ़ें। |
| 4 | Sit tall and relaxed, with the harmonium flat in front of you: left hand on the bellows, right hand on the keys. | ਸਿੱਧੇ ਅਤੇ ਢਿੱਲੇ ਹੋ ਕੇ ਬੈਠੋ, ਹਾਰਮੋਨੀਅਮ ਸਾਹਮਣੇ ਪੱਧਰਾ ਹੋਵੇ: ਖੱਬਾ ਹੱਥ ਧੌਂਕਣੀ ਉੱਤੇ, ਸੱਜਾ ਹੱਥ ਕੁੰਜੀਆਂ ਉੱਤੇ। | सीधे और ढीले होकर बैठें, हारमोनियम सामने समतल हो: बायाँ हाथ धौंकनी पर, दायाँ हाथ कुंजियों पर। |
| 5 | Small, smooth, steady strokes keep the air, and the sound, flowing. The steps for this chapter are in Start here. | ਛੋਟੇ, ਨਰਮ, ਇੱਕਸਾਰ ਧੱਕਿਆਂ ਨਾਲ ਹਵਾ ਵੀ ਚਲਦੀ ਰਹਿੰਦੀ ਹੈ ਅਤੇ ਆਵਾਜ਼ ਵੀ। ਇਸ ਅਧਿਆਇ ਦੇ ਕਦਮ "ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ" ਵਿੱਚ ਹਨ। | छोटे, नरम, एक-से धक्कों से हवा भी चलती रहती है और आवाज़ भी। इस अध्याय के कदम "यहाँ से शुरू करें" में हैं। |
| 6 | Find home on the keyboard, in three octaves. | ਤਿੰਨਾਂ ਸਪਤਕਾਂ ਵਿੱਚ ਆਪਣਾ ਘਰ, ਸਾ, ਲੱਭੋ। | तीनों सप्तकों में अपना घर, सा, ढूँढें। |
| 7 | Sa is the white key just left of each group of two black keys. Middle Sa has an orange stripe. | ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੀ ਹਰ ਟੋਲੀ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਸਾ ਹੈ। ਵਿਚਕਾਰਲੇ ਸਾ ਉੱਤੇ ਸੰਤਰੀ ਪੱਟੀ ਹੈ। | दो काली कुंजियों के हर समूह के ठीक बाईं ओर की सफ़ेद कुंजी सा है। बीच के सा पर नारंगी पट्टी है। |
| 8 | Play the pieces below to get used to finding Sa, low and high. The light shows the next key and waits for you. | ਨੀਵਾਂ ਅਤੇ ਉੱਚਾ ਸਾ ਲੱਭਣ ਦੀ ਆਦਤ ਪਾਉਣ ਲਈ ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਜਾਓ। ਚਮਕ ਅਗਲੀ ਕੁੰਜੀ ਵਿਖਾਉਂਦੀ ਹੈ ਅਤੇ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | नीचा और ऊँचा सा ढूँढने की आदत डालने के लिए नीचे की रचनाएँ बजाएँ। चमक अगली कुंजी दिखाती है और आपका इंतज़ार करती है। |
| 9 | Sa Re Ga Ma Pa Dha Ni, all on white keys. | ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ, ਸਾਰੇ ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਉੱਤੇ। | सा रे ग म प ध नि, सब सफ़ेद कुंजियों पर। |
| 10 | The seven notes, or swaras, are Sa, Re, Ga, Ma, Pa, Dha and Ni. After Ni comes Sa again, one octave higher. | ਸੱਤ ਸੁਰ ਹਨ: ਸਾ, ਰੇ, ਗਾ, ਮਾ, ਪਾ, ਧਾ ਅਤੇ ਨੀ। ਨੀ ਤੋਂ ਬਾਅਦ ਫਿਰ ਸਾ ਆਉਂਦਾ ਹੈ, ਇੱਕ ਸਪਤਕ ਉੱਚਾ। | सात सुर हैं: सा, रे, ग, म, प, ध और नि। नि के बाद फिर सा आता है, एक सप्तक ऊँचा। |
| 11 | The pieces below walk up the notes in the middle, low and high octaves. Say the names aloud as you play. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਿਚਕਾਰਲੇ, ਨੀਵੇਂ ਅਤੇ ਉੱਚੇ ਸਪਤਕ ਦੇ ਸੁਰਾਂ ਉੱਤੇ ਚੜ੍ਹਦੀਆਂ ਹਨ। ਵਜਾਉਂਦੇ ਸਮੇਂ ਨਾਮ ਉੱਚੀ ਬੋਲੋ। | नीचे की रचनाएँ बीच के, नीचे और ऊँचे सप्तक के सुरों पर चढ़ती हैं। बजाते समय नाम ज़ोर से बोलें। |
| 12 | White keys are the shuddh (natural) notes. Komal Re, Ga, Dha and Ni are one key to the left; tivra Ma is one key to the right. | ਚਿੱਟੀਆਂ ਕੁੰਜੀਆਂ ਸ਼ੁੱਧ (ਕੁਦਰਤੀ) ਸੁਰ ਹਨ। ਕੋਮਲ ਰੇ, ਗਾ, ਧਾ ਅਤੇ ਨੀ ਇੱਕ ਕੁੰਜੀ ਖੱਬੇ ਹਨ; ਤੀਵਰ ਮਾ ਇੱਕ ਕੁੰਜੀ ਸੱਜੇ ਹੈ। | सफ़ेद कुंजियाँ शुद्ध (प्राकृतिक) सुर हैं। कोमल रे, ग, ध और नि एक कुंजी बाईं ओर हैं; तीव्र म एक कुंजी दाईं ओर है। |
| 13 | Play the pieces below and listen to how the colour changes when one note becomes komal or tivra. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਜਾਓ ਅਤੇ ਸੁਣੋ ਕਿ ਇੱਕ ਸੁਰ ਕੋਮਲ ਜਾਂ ਤੀਵਰ ਹੋਣ ਨਾਲ ਰੰਗ ਕਿਵੇਂ ਬਦਲ ਜਾਂਦਾ ਹੈ। | नीचे की रचनाएँ बजाएँ और सुनें कि एक सुर कोमल या तीव्र होने से रंग कैसे बदल जाता है। |
| 14 | Aroh is going up from Sa to high Sa; avroh is coming back down. Keep each key down until the next one is pressed, so the notes join smoothly. | ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਉੱਪਰ ਜਾਣਾ ਆਰੋਹ ਹੈ; ਵਾਪਸ ਹੇਠਾਂ ਆਉਣਾ ਅਵਰੋਹ ਹੈ। ਅਗਲੀ ਕੁੰਜੀ ਦਬਾਉਣ ਤੱਕ ਪਹਿਲੀ ਦੱਬੀ ਰੱਖੋ, ਤਾਂ ਜੋ ਸੁਰ ਇੱਕ-ਦੂਜੇ ਨਾਲ ਸੋਹਣੇ ਜੁੜ ਜਾਣ। | सा से ऊँचे सा तक ऊपर जाना आरोह है; वापस नीचे आना अवरोह है। अगली कुंजी दबाने तक पहली दबाए रखें, ताकि सुर एक-दूसरे से अच्छी तरह जुड़ जाएँ। |
| 15 | Play the pieces below slowly. Even is better than fast. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਹੌਲੀ ਵਜਾਓ। ਤੇਜ਼ ਨਾਲੋਂ ਇੱਕਸਾਰ ਚੰਗਾ ਹੈ। | नीचे की रचनाएँ धीरे बजाएँ। तेज़ से एक-सा अच्छा है। |
| 16 | Finger numbers, then 3-note and 5-note patterns (alankars). | ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ, ਫਿਰ 3 ਅਤੇ 5 ਸੁਰਾਂ ਦੇ ਪੈਟਰਨ (ਅਲੰਕਾਰ)। | उँगलियों के नंबर, फिर 3 और 5 सुरों के पैटर्न (अलंकार)। |
| 17 | Thumb 1 on Sa, then fingers 2, 3, 4 and 5 on Re, Ga, Ma and Pa. A pattern, or alankar, repeats a little group of notes one step higher each time. | ਅੰਗੂਠਾ 1 ਸਾ ਉੱਤੇ, ਫਿਰ ਉਂਗਲਾਂ 2, 3, 4 ਅਤੇ 5 ਰੇ, ਗਾ, ਮਾ ਅਤੇ ਪਾ ਉੱਤੇ। ਅਲੰਕਾਰ ਵਿੱਚ ਸੁਰਾਂ ਦੀ ਛੋਟੀ ਟੋਲੀ ਹਰ ਵਾਰ ਇੱਕ ਸੁਰ ਉੱਪਰੋਂ ਦੁਹਰਾਈ ਜਾਂਦੀ ਹੈ। | अँगूठा 1 सा पर, फिर उँगलियाँ 2, 3, 4 और 5 रे, ग, म और प पर। अलंकार में सुरों का छोटा समूह हर बार एक सुर ऊपर से दोहराया जाता है। |
| 18 | The pieces below start simple. Many more alankars are here as extra practice whenever you want them. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਸੌਖੀਆਂ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦੀਆਂ ਹਨ। ਹੋਰ ਬਹੁਤ ਸਾਰੇ ਅਲੰਕਾਰ ਵਾਧੂ ਅਭਿਆਸ ਲਈ ਇੱਥੇ ਹਨ, ਜਦੋਂ ਮਰਜ਼ੀ ਵਜਾਓ। | नीचे की रचनाएँ आसान से शुरू होती हैं। और भी बहुत-से अलंकार अतिरिक्त अभ्यास के लिए यहाँ हैं, जब चाहें बजाएँ। |
| 19 | Play and sing over a note that keeps sounding. | ਇੱਕ ਲਗਾਤਾਰ ਵੱਜਦੇ ਸੁਰ ਦੇ ਨਾਲ ਵਜਾਓ ਅਤੇ ਗਾਓ। | एक लगातार बजते सुर के साथ बजाएँ और गाएँ। |
| 20 | A drone is a note that keeps sounding, most often Sa, sometimes Sa and Pa together. Switch it on below and play over it. | ਡਰੋਨ ਉਹ ਸੁਰ ਹੈ ਜੋ ਲਗਾਤਾਰ ਵੱਜਦਾ ਰਹਿੰਦਾ ਹੈ, ਅਕਸਰ ਸਾ, ਕਦੇ ਸਾ ਅਤੇ ਪਾ ਇਕੱਠੇ। ਇਸ ਨੂੰ ਹੇਠਾਂ ਚਾਲੂ ਕਰੋ ਅਤੇ ਇਸ ਦੇ ਨਾਲ ਵਜਾਓ। | ड्रोन वह सुर है जो लगातार बजता रहता है, अक्सर सा, कभी सा और प एक साथ। इसे नीचे चालू करें और इसके साथ बजाएँ। |
| 21 | The app listens only if you switch on Listen to me, and even then nothing is recorded. Your own ear, and a teacher, are the best guides. The last pieces hold two and three keys together. | ਐਪ ਸਿਰਫ਼ ਉਦੋਂ ਸੁਣਦੀ ਹੈ ਜਦੋਂ ਤੁਸੀਂ "ਮੈਨੂੰ ਸੁਣੋ" ਚਾਲੂ ਕਰੋ, ਅਤੇ ਉਦੋਂ ਵੀ ਕੁਝ ਰਿਕਾਰਡ ਨਹੀਂ ਹੁੰਦਾ। ਤੁਹਾਡਾ ਆਪਣਾ ਕੰਨ ਅਤੇ ਇੱਕ ਉਸਤਾਦ ਸਭ ਤੋਂ ਚੰਗੇ ਰਾਹ-ਦਿਖਾਵੇ ਹਨ। ਆਖ਼ਰੀ ਰਚਨਾਵਾਂ ਵਿੱਚ ਦੋ ਅਤੇ ਤਿੰਨ ਕੁੰਜੀਆਂ ਇਕੱਠੀਆਂ ਦੱਬੀਆਂ ਜਾਂਦੀਆਂ ਹਨ। | ऐप सिर्फ़ तब सुनता है जब आप "मुझे सुनें" चालू करें, और तब भी कुछ रिकॉर्ड नहीं होता। आपका अपना कान और एक उस्ताद सबसे अच्छे मार्गदर्शक हैं। आख़िरी रचनाओं में दो और तीन कुंजियाँ एक साथ दबाई जाती हैं। |
| 22 | Count 4 beats, hold long notes, and keep steady time. | 4 ਮਾਤਰਾਂ ਗਿਣੋ, ਲੰਮੇ ਸੁਰ ਟਿਕਾਓ, ਅਤੇ ਲੈਅ ਇੱਕੋ ਜਿਹੀ ਰੱਖੋ। | 4 मात्राएँ गिनें, लंबे सुर रोकें, और लय एक-सी रखें। |
| 23 | A beat is one steady tick. Count in fours, hold long notes while you count, and play with the metronome when you are ready. | ਮਾਤਰਾ ਇੱਕ ਟਿਕਵੀਂ ਟਿਕ ਹੈ। ਚਾਰ-ਚਾਰ ਕਰਕੇ ਗਿਣੋ, ਗਿਣਦੇ ਹੋਏ ਲੰਮੇ ਸੁਰ ਟਿਕਾਓ, ਅਤੇ ਜਦੋਂ ਤਿਆਰ ਹੋਵੋ ਤਾਂ ਮੈਟਰੋਨੋਮ ਨਾਲ ਵਜਾਓ। | मात्रा एक सधी हुई टिक है। चार-चार करके गिनें, गिनते हुए लंबे सुर रोकें, और जब तैयार हों तो मेट्रोनोम के साथ बजाएँ। |
| 24 | The pieces below practise long notes, holds and rests, then whole cycles of a taal with the clap guide. | ਹੇਠਲੀਆਂ ਰਚਨਾਵਾਂ ਵਿੱਚ ਲੰਮੇ ਸੁਰ, ਸੁਰ ਟਿਕਾਉਣ ਅਤੇ ਠਹਿਰਾਅ ਦਾ ਅਭਿਆਸ ਹੈ, ਫਿਰ ਤਾਲੀ ਦੀ ਸੇਧ ਨਾਲ ਤਾਲ ਦੇ ਪੂਰੇ ਚੱਕਰ। | नीचे की रचनाओं में लंबे सुर, सुर रोकने और विराम का अभ्यास है, फिर ताली के निर्देश के साथ ताल के पूरे चक्र। |
| 25 | Play whole tunes written in sargam. | ਸਰਗਮ ਵਿੱਚ ਲਿਖੀਆਂ ਪੂਰੀਆਂ ਧੁਨਾਂ ਵਜਾਓ। | सरगम में लिखी पूरी धुनें बजाएँ। |
| 26 | Read a line of sargam, press Listen and follow the light, then play it yourself. The light waits for you. | ਸਰਗਮ ਦੀ ਲਾਈਨ ਪੜ੍ਹੋ, "ਸੁਣੋ" ਦਬਾਓ ਅਤੇ ਚਮਕ ਵੇਖਦੇ ਜਾਓ, ਫਿਰ ਆਪ ਵਜਾਓ। ਚਮਕ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ। | सरगम की पंक्ति पढ़ें, "सुनें" दबाएँ और चमक देखते जाएँ, फिर खुद बजाएँ। चमक आपका इंतज़ार करती है। |
| 27 | All the tunes here were written for this app. You can also play freely and record yourself on this phone. | ਇੱਥੋਂ ਦੀਆਂ ਸਾਰੀਆਂ ਧੁਨਾਂ ਇਸ ਐਪ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ। ਤੁਸੀਂ ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਵੀ ਵਜਾ ਸਕਦੇ ਹੋ ਅਤੇ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਆਪਣਾ ਵਜਾਇਆ ਰਿਕਾਰਡ ਕਰ ਸਕਦੇ ਹੋ। | यहाँ की सारी धुनें इस ऐप के लिए लिखी गई हैं। आप अपनी मर्ज़ी से भी बजा सकते हैं और इस फ़ोन पर अपना बजाया रिकॉर्ड कर सकते हैं। |

### src/data/seed/harmonium_exercises.json (Harmonium: exercises) (79)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Find middle Sa | ਵਿਚਕਾਰਲਾ ਸਾ ਲੱਭੋ | बीच का सा ढूँढें |
| 2 | Press middle Sa, let go, press it again. | ਵਿਚਕਾਰਲਾ ਸਾ ਦਬਾਓ, ਛੱਡੋ, ਫਿਰ ਦਬਾਓ। | बीच का सा दबाएँ, छोड़ें, फिर दबाएँ। |
| 3 | Sa in three octaves | ਤਿੰਨ ਸਪਤਕਾਂ ਵਿੱਚ ਸਾ | तीन सप्तकों में सा |
| 4 | Low Sa, middle Sa, high Sa, and home. | ਨੀਵਾਂ ਸਾ, ਵਿਚਕਾਰਲਾ ਸਾ, ਉੱਚਾ ਸਾ, ਅਤੇ ਵਾਪਸ ਘਰ। | नीचा सा, बीच का सा, ऊँचा सा, और वापस घर। |
| 5 | Sa and Pa | ਸਾ ਅਤੇ ਪਾ | सा और प |
| 6 | Pa is the fifth note, a calm partner for Sa. | ਪਾ ਪੰਜਵਾਂ ਸੁਰ ਹੈ, ਸਾ ਦਾ ਸ਼ਾਂਤ ਸਾਥੀ। | प पाँचवाँ सुर है, सा का शांत साथी। |
| 7 | Up from Sa | ਸਾ ਤੋਂ ਉੱਪਰ | सा से ऊपर |
| 8 | Aroh: the seven notes and high Sa. | ਆਰੋਹ: ਸੱਤ ਸੁਰ ਅਤੇ ਉੱਚਾ ਸਾ। | आरोह: सात सुर और ऊँचा सा। |
| 9 | Down to Sa | ਹੇਠਾਂ ਸਾ ਤੱਕ | नीचे सा तक |
| 10 | Avroh: from high Sa back home. | ਅਵਰੋਹ: ਉੱਚੇ ਸਾ ਤੋਂ ਵਾਪਸ ਘਰ। | अवरोह: ऊँचे सा से वापस घर। |
| 11 | Up and down | ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ | ऊपर और नीचे |
| 12 | The whole journey in one go. | ਪੂਰਾ ਸਫ਼ਰ ਇੱਕੋ ਵਾਰ ਵਿੱਚ। | पूरा सफ़र एक ही बार में। |
| 13 | The low octave | ਨੀਵਾਂ ਸਪਤਕ | नीचा सप्तक |
| 14 | The same notes, one octave lower. | ਉਹੀ ਸੁਰ, ਇੱਕ ਸਪਤਕ ਨੀਵੇਂ। | वही सुर, एक सप्तक नीचे। |
| 15 | The high octave | ਉੱਚਾ ਸਪਤਕ | ऊँचा सप्तक |
| 16 | The same notes, one octave higher. | ਉਹੀ ਸੁਰ, ਇੱਕ ਸਪਤਕ ਉੱਚੇ। | वही सुर, एक सप्तक ऊँचे। |
| 17 | Three-finger walk | ਤਿੰਨ ਉਂਗਲਾਂ ਦੀ ਸੈਰ | तीन उँगलियों की सैर |
| 18 | Thumb, index, middle. Keep them curved and relaxed. | ਅੰਗੂਠਾ, ਪਹਿਲੀ ਉਂਗਲ, ਵਿਚਕਾਰਲੀ ਉਂਗਲ। ਇਨ੍ਹਾਂ ਨੂੰ ਮੁੜੀਆਂ ਅਤੇ ਢਿੱਲੀਆਂ ਰੱਖੋ। | अँगूठा, तर्जनी, बीच की उँगली। इन्हें मुड़ा हुआ और ढीला रखें। |
| 19 | Five-finger walk | ਪੰਜ ਉਂਗਲਾਂ ਦੀ ਸੈਰ | पाँच उँगलियों की सैर |
| 20 | One finger for each of the first five notes. | ਪਹਿਲੇ ਪੰਜ ਸੁਰਾਂ ਵਿੱਚੋਂ ਹਰ ਇੱਕ ਲਈ ਇੱਕ ਉਂਗਲ। | पहले पाँच सुरों में से हर एक के लिए एक उँगली। |
| 21 | Alankar 1: steps of three | ਅਲੰਕਾਰ 1: ਤਿੰਨ-ਤਿੰਨ ਦੇ ਕਦਮ | अलंकार 1: तीन-तीन के कदम |
| 22 | Alankar 2: pairs | ਅਲੰਕਾਰ 2: ਜੋੜੇ | अलंकार 2: जोड़े |
| 23 | Alankar 3: steps of four | ਅਲੰਕਾਰ 3: ਚਾਰ-ਚਾਰ ਦੇ ਕਦਮ | अलंकार 3: चार-चार के कदम |
| 24 | Alankar 4: skip a note | ਅਲੰਕਾਰ 4: ਇੱਕ ਸੁਰ ਛੱਡ ਕੇ | अलंकार 4: एक सुर छोड़कर |
| 25 | Alankar 5: turns | ਅਲੰਕਾਰ 5: ਮੋੜ | अलंकार 5: मोड़ |
| 26 | Alankar 6: each note twice | ਅਲੰਕਾਰ 6: ਹਰ ਸੁਰ ਦੋ ਵਾਰ | अलंकार 6: हर सुर दो बार |
| 27 | Alankar 7: three up, back to the start | ਅਲੰਕਾਰ 7: ਤਿੰਨ ਉੱਪਰ, ਵਾਪਸ ਸ਼ੁਰੂ ਤੇ | अलंकार 7: तीन ऊपर, वापस शुरू पर |
| 28 | Alankar 8: rocking | ਅਲੰਕਾਰ 8: ਝੂਲਾ | अलंकार 8: झूला |
| 29 | Alankar 9: hill shapes | ਅਲੰਕਾਰ 9: ਪਹਾੜੀਆਂ | अलंकार 9: पहाड़ियाँ |
| 30 | Alankar 10: skip down | ਅਲੰਕਾਰ 10: ਛੱਡ ਕੇ ਹੇਠਾਂ | अलंकार 10: छोड़कर नीचे |
| 31 | Alankar 11: back to Sa | ਅਲੰਕਾਰ 11: ਵਾਪਸ ਸਾ ਤੇ | अलंकार 11: वापस सा पर |
| 32 | Alankar 12: back to high Sa | ਅਲੰਕਾਰ 12: ਵਾਪਸ ਉੱਚੇ ਸਾ ਤੇ | अलंकार 12: वापस ऊँचे सा पर |
| 33 | Alankar 13: little steps down | ਅਲੰਕਾਰ 13: ਛੋਟੇ ਕਦਮ ਹੇਠਾਂ | अलंकार 13: छोटे कदम नीचे |
| 34 | Alankar 14: ladder of five | ਅਲੰਕਾਰ 14: ਪੰਜ ਦੀ ਪੌੜੀ | अलंकार 14: पाँच की सीढ़ी |
| 35 | Alankar 15: wide steps | ਅਲੰਕਾਰ 15: ਲੰਮੇ ਕਦਮ | अलंकार 15: लंबे कदम |
| 36 | Play slowly and evenly, then a little faster. | ਪਹਿਲਾਂ ਹੌਲੀ ਅਤੇ ਇੱਕਸਾਰ ਵਜਾਓ, ਫਿਰ ਥੋੜ੍ਹਾ ਤੇਜ਼। | पहले धीरे और एक-सा बजाएँ, फिर थोड़ा तेज़। |
| 37 | Long notes | ਲੰਮੇ ਸੁਰ | लंबे सुर |
| 38 | A number after : is the length in beats. | : ਤੋਂ ਬਾਅਦ ਦਾ ਅੰਕ ਦੱਸਦਾ ਹੈ ਕਿ ਸੁਰ ਕਿੰਨੀਆਂ ਮਾਤਰਾਂ ਦਾ ਹੈ। | : के बाद का अंक बताता है कि सुर कितनी मात्राओं का है। |
| 39 | Holding on | ਸੁਰ ਟਿਕਾਉਣਾ | सुर रोकना |
| 40 | Each dash keeps the note one more beat. | ਹਰ ਡੈਸ਼ ਸੁਰ ਨੂੰ ਇੱਕ ਮਾਤਰਾ ਹੋਰ ਟਿਕਾਉਂਦਾ ਹੈ। | हर डैश सुर को एक मात्रा और रोकता है। |
| 41 | Rests | ਠਹਿਰਾਅ | विराम |
| 42 | An underscore is a beat of silence: lift your finger. | ਹੇਠਲੀ ਲਕੀਰ (_) ਇੱਕ ਮਾਤਰਾ ਦੀ ਚੁੱਪ ਹੈ: ਉਂਗਲ ਚੁੱਕ ਲਓ। | नीचे की रेखा (_) एक मात्रा की चुप्पी है: उँगली उठा लें। |
| 43 | Quick notes | ਤੇਜ਼ ਸੁਰ | तेज़ सुर |
| 44 | Two half-beat notes fit in one beat. | ਅੱਧੀ-ਅੱਧੀ ਮਾਤਰਾ ਦੇ ਦੋ ਸੁਰ ਇੱਕ ਮਾਤਰਾ ਵਿੱਚ ਆ ਜਾਂਦੇ ਹਨ। | आधी-आधी मात्रा के दो सुर एक मात्रा में आ जाते हैं। |
| 45 | Reading practice | ਪੜ੍ਹਨ ਦਾ ਅਭਿਆਸ | पढ़ने का अभ्यास |
| 46 | Low notes, holds and long notes together. | ਨੀਵੇਂ ਸੁਰ, ਟਿਕਾਏ ਸੁਰ ਅਤੇ ਲੰਮੇ ਸੁਰ, ਸਭ ਇਕੱਠੇ। | निचले सुर, रोके हुए सुर और लंबे सुर, सब एक साथ। |
| 47 | Komal Re | ਕੋਮਲ ਰੇ | कोमल रे |
| 48 | Hear the difference between soft Re and natural Re. | ਕੋਮਲ ਰੇ ਅਤੇ ਸ਼ੁੱਧ ਰੇ ਦਾ ਫ਼ਰਕ ਸੁਣੋ। | कोमल रे और शुद्ध रे का फ़र्क सुनें। |
| 49 | Komal Ga | ਕੋਮਲ ਗਾ | कोमल ग |
| 50 | Soft Ga, then natural Ga. | ਪਹਿਲਾਂ ਕੋਮਲ ਗਾ, ਫਿਰ ਸ਼ੁੱਧ ਗਾ। | पहले कोमल ग, फिर शुद्ध ग। |
| 51 | Sharp Ma sits between Ma and Pa. | ਤੀਵਰ ਮਾ, ਮਾ ਅਤੇ ਪਾ ਦੇ ਵਿਚਕਾਰ ਹੈ। | तीव्र म, म और प के बीच है। |
| 52 | A scale with komal Ga and Ni | ਕੋਮਲ ਗਾ ਅਤੇ ਨੀ ਵਾਲੀ ਸੁਰ-ਪੌੜੀ | कोमल ग और नि वाली सुर-सीढ़ी |
| 53 | A warm, gentle colour. | ਇੱਕ ਨਿੱਘਾ, ਨਰਮ ਰੰਗ। | एक नरम, अपनेपन भरा रंग। |
| 54 | A scale with komal Re and Dha | ਕੋਮਲ ਰੇ ਅਤੇ ਧਾ ਵਾਲੀ ਸੁਰ-ਪੌੜੀ | कोमल रे और ध वाली सुर-सीढ़ी |
| 55 | A serious, early-morning colour. | ਇੱਕ ਗੰਭੀਰ, ਸਵੇਰੇ-ਸਵੇਰੇ ਦਾ ਰੰਗ। | एक गंभीर, सुबह-सवेरे का रंग। |
| 56 | A scale with tivra Ma | ਤੀਵਰ ਮਾ ਵਾਲੀ ਸੁਰ-ਪੌੜੀ | तीव्र म वाली सुर-सीढ़ी |
| 57 | A bright, evening colour. | ਇੱਕ ਖਿੜਿਆ, ਸ਼ਾਮ ਦਾ ਰੰਗ। | एक खिला हुआ, शाम का रंग। |
| 58 | All four komal | ਚਾਰੇ ਕੋਮਲ | चारों कोमल |
| 59 | Every note that can be soft, is soft. | ਜਿਹੜਾ ਵੀ ਸੁਰ ਕੋਮਲ ਹੋ ਸਕਦਾ ਹੈ, ਉਹ ਇੱਥੇ ਕੋਮਲ ਹੈ। | जो भी सुर कोमल हो सकता है, वह यहाँ कोमल है। |
| 60 | Keherva: eight beats | ਕਹਿਰਵਾ: ਅੱਠ ਮਾਤਰਾਂ | कहरवा: आठ मात्राएँ |
| 61 | Clap on beat 1, wave on beat 5. | ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 5 ਉੱਤੇ ਖਾਲੀ। | मात्रा 1 पर ताली, मात्रा 5 पर खाली। |
| 62 | Dadra: six beats | ਦਾਦਰਾ: ਛੇ ਮਾਤਰਾਂ | दादरा: छह मात्राएँ |
| 63 | Clap on beat 1, wave on beat 4. | ਮਾਤਰਾ 1 ਉੱਤੇ ਤਾਲੀ, ਮਾਤਰਾ 4 ਉੱਤੇ ਖਾਲੀ। | मात्रा 1 पर ताली, मात्रा 4 पर खाली। |
| 64 | Rupak: seven beats | ਰੂਪਕ: ਸੱਤ ਮਾਤਰਾਂ | रूपक: सात मात्राएँ |
| 65 | Rupak starts with a wave, then two claps. | ਰੂਪਕ ਖਾਲੀ ਤੋਂ ਸ਼ੁਰੂ ਹੁੰਦਾ ਹੈ, ਫਿਰ ਦੋ ਤਾਲੀਆਂ। | रूपक खाली से शुरू होता है, फिर दो तालियाँ। |
| 66 | Teentaal: sixteen beats | ਤੀਨ ਤਾਲ: ਸੋਲ਼ਾਂ ਮਾਤਰਾਂ | तीनताल: सोलह मात्राएँ |
| 67 | Claps on 1, 5 and 13; a wave on 9. | 1, 5 ਅਤੇ 13 ਉੱਤੇ ਤਾਲੀ; 9 ਉੱਤੇ ਖਾਲੀ। | 1, 5 और 13 पर ताली; 9 पर खाली। |
| 68 | Sing Sa with the drone | ਡਰੋਨ ਦੇ ਨਾਲ ਸਾ ਗਾਓ | ड्रोन के साथ सा गाएँ |
| 69 | Switch on the Sa drone. Play Sa, then sing it with the drone. | ਸਾ ਦਾ ਡਰੋਨ ਚਾਲੂ ਕਰੋ। ਸਾ ਵਜਾਓ, ਫਿਰ ਡਰੋਨ ਦੇ ਨਾਲ ਗਾਓ। | सा का ड्रोन चालू करें। सा बजाएँ, फिर ड्रोन के साथ गाएँ। |
| 70 | Sa, Pa, high Sa | ਸਾ, ਪਾ, ਉੱਚਾ ਸਾ | सा, प, ऊँचा सा |
| 71 | Play each note, then sing it. | ਹਰ ਸੁਰ ਵਜਾਓ, ਫਿਰ ਗਾਓ। | हर सुर बजाएँ, फिर गाएँ। |
| 72 | Three notes to sing | ਗਾਉਣ ਲਈ ਤਿੰਨ ਸੁਰ | गाने के लिए तीन सुर |
| 73 | Small steps are the easiest to sing in tune. | ਨੇੜੇ-ਨੇੜੇ ਦੇ ਸੁਰ ਠੀਕ ਗਾਉਣੇ ਸਭ ਤੋਂ ਸੌਖੇ ਹਨ। | पास-पास के सुर ठीक से गाना सबसे आसान है। |
| 74 | Sa and Pa together | ਸਾ ਅਤੇ ਪਾ ਇਕੱਠੇ | सा और प एक साथ |
| 75 | Two fingers at once: the open sound of a drone. | ਇੱਕੋ ਵੇਲੇ ਦੋ ਉਂਗਲਾਂ: ਡਰੋਨ ਵਰਗੀ ਖੁੱਲ੍ਹੀ ਆਵਾਜ਼। | एक साथ दो उँगलियाँ: ड्रोन जैसी खुली आवाज़। |
| 76 | Octaves | ਸਪਤਕ | सप्तक |
| 77 | The same note in two octaves. | ਇੱਕੋ ਸੁਰ, ਦੋ ਸਪਤਕਾਂ ਵਿੱਚ। | एक ही सुर, दो सप्तकों में। |
| 78 | Three-note chords | ਤਿੰਨ ਸੁਰਾਂ ਦੇ ਕੌਰਡ | तीन सुरों के कॉर्ड |
| 79 | Three fingers together. Take your time to place them. | ਤਿੰਨ ਉਂਗਲਾਂ ਇਕੱਠੀਆਂ। ਇਨ੍ਹਾਂ ਨੂੰ ਆਰਾਮ ਨਾਲ ਟਿਕਾਓ। | तीन उँगलियाँ एक साथ। इन्हें आराम से रखें। |

### src/data/seed/harmonium_melodies.json (Harmonium: melodies) (24)

| # | English (the key in the code) | Punjabi draft | Hindi draft |
|---|---|---|---|
| 1 | Little Bell | ਨਿੱਕੀ ਘੰਟੀ | नन्ही घंटी |
| 2 | Three notes only: Sa, Re and Ga. | ਸਿਰਫ਼ ਤਿੰਨ ਸੁਰ: ਸਾ, ਰੇ ਅਤੇ ਗਾ। | सिर्फ़ तीन सुर: सा, रे और ग। |
| 3 | Morning Light | ਸਵੇਰ ਦੀ ਲੋਅ | सुबह की रोशनी |
| 4 | A calm tune that climbs to Dha and settles home. | ਇੱਕ ਸ਼ਾਂਤ ਧੁਨ ਜੋ ਧਾ ਤੱਕ ਚੜ੍ਹਦੀ ਹੈ ਅਤੇ ਘਰ ਆ ਕੇ ਟਿਕ ਜਾਂਦੀ ਹੈ। | एक शांत धुन जो ध तक चढ़ती है और घर आकर ठहर जाती है। |
| 5 | Langar Steps | ਲੰਗਰ ਦੇ ਕਦਮ | लंगर के कदम |
| 6 | A gentle swing in six beats. | ਛੇ ਮਾਤਰਾਂ ਵਿੱਚ ਹੌਲੀ ਝੂਲੇ ਵਰਗੀ ਚਾਲ। | छह मात्राओं में हल्के झूले जैसी चाल। |
| 7 | Village Path | ਪਿੰਡ ਦਾ ਰਾਹ | गाँव की राह |
| 8 | Starts on Pa and walks up to high Sa. | ਪਾ ਤੋਂ ਸ਼ੁਰੂ ਹੋ ਕੇ ਉੱਚੇ ਸਾ ਤੱਕ ਜਾਂਦੀ ਹੈ। | प से शुरू होकर ऊँचे सा तक जाती है। |
| 9 | Kite in the Sky | ਅਸਮਾਨ ਵਿੱਚ ਪਤੰਗ | आसमान में पतंग |
| 10 | Seven beats to a cycle, rising like a kite. | ਸੱਤ ਮਾਤਰਾਂ ਦਾ ਚੱਕਰ, ਪਤੰਗ ਵਾਂਗ ਚੜ੍ਹਦੀ ਧੁਨ। | सात मात्राओं का चक्र, पतंग की तरह चढ़ती धुन। |
| 11 | Sangat Together | ਸੰਗਤ ਇਕੱਠੀ | संगत एक साथ |
| 12 | Sixteen beats, with notes in pairs. | ਸੋਲ਼ਾਂ ਮਾਤਰਾਂ, ਸੁਰ ਜੋੜਿਆਂ ਵਿੱਚ। | सोलह मात्राएँ, सुर जोड़ों में। |
| 13 | River Song | ਦਰਿਆ ਦਾ ਗੀਤ | नदी का गीत |
| 14 | Soft Ga and Ni: easy to sing with the drone. | ਕੋਮਲ ਗਾ ਅਤੇ ਨੀ: ਡਰੋਨ ਦੇ ਨਾਲ ਗਾਉਣਾ ਸੌਖਾ। | कोमल ग और नि: ड्रोन के साथ गाना आसान। |
| 15 | Gentle Rain | ਕਿਣਮਿਣ | रिमझिम |
| 16 | Small steps, good for singing. | ਨੇੜੇ-ਨੇੜੇ ਦੇ ਸੁਰ, ਗਾਉਣ ਲਈ ਚੰਗੇ। | पास-पास के सुर, गाने के लिए अच्छे। |
| 17 | Quiet Night | ਸ਼ਾਂਤ ਰਾਤ | शांत रात |
| 18 | A tune with tivra Ma. | ਤੀਵਰ ਮਾ ਵਾਲੀ ਧੁਨ। | तीव्र म वाली धुन। |
| 19 | Dawn Colours | ਪ੍ਰਭਾਤ ਦੇ ਰੰਗ | भोर के रंग |
| 20 | Komal Re and Dha give an early-morning feel. | ਕੋਮਲ ਰੇ ਅਤੇ ਧਾ ਨਾਲ ਸਵੇਰੇ-ਸਵੇਰੇ ਵਾਲਾ ਅਹਿਸਾਸ ਆਉਂਦਾ ਹੈ। | कोमल रे और ध से सुबह-सवेरे वाला एहसास आता है। |
| 21 | Grandmother's Lullaby | ਦਾਦੀ ਦੀ ਲੋਰੀ | दादी की लोरी |
| 22 | Slow and soft, in six beats. | ਹੌਲੀ ਅਤੇ ਨਰਮ, ਛੇ ਮਾਤਰਾਂ ਵਿੱਚ। | धीमी और कोमल, छह मात्राओं में। |
| 23 | Harmony Walk | ਸੁਰ-ਮੇਲ ਦੀ ਸੈਰ | सुर-मेल की सैर |
| 24 | Chords of three keys, two beats each. | ਤਿੰਨ ਕੁੰਜੀਆਂ ਦੇ ਕੌਰਡ, ਹਰ ਇੱਕ ਦੋ ਮਾਤਰਾਂ ਦਾ। | तीन कुंजियों के कॉर्ड, हर एक दो मात्राओं का। |

<!-- lesson-native-list:end -->
