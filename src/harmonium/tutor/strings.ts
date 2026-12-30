// Words of the harmonium tutor screens (feat_harm_tutor, src/harmonium/tutor/screens.tsx) and of its fifteen levels
// (lessons.ts: title, goal, tip) in Punjabi (Gurmukhi) and Hindi. The English sentence is the key, as in
// src/chrome/strings.ts, where this table is joined to the main one, so it shows only while Punjabi or Hindi is the app
// language and feat_chrome_i18n is on. With either off the tutor reads exactly as before, in English.
// Labels and plain teaching only: no Gurbani, and no meaning of any Gurbani, is written here. The two practice melodies
// are exercises written for this app, not shabads.
// EVERY Punjabi and Hindi entry below is a NEW DRAFT and has NOT been read by a native speaker. They are listed in
// docs/HARMONIUM-NATIVE-READER-LIST.md (section "Harmonium tutor") for that check. The coach's sentences while playing
// (the next key, wrong-key help, pass or try again) are put together in ./say.ts, also drafts.
// Words kept the same as Learn Harmonium home (src/harmhome/strings.ts), so one native decision fixes both: key
// ਕੁੰਜੀ / कुंजी, note ਸੁਰ / सुर, bellows ਧੌਂਕਣੀ / धौंकनी, beat ਤਾਲ / ताल, the notes ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ ਧਾ ਨੀ / सा रे ग म प ध नि.
// New words that need a decision: level ਪੱਧਰ / स्तर, slip ਭੁੱਲ / चूक, weak notes ਕਮਜ਼ੋਰ ਸੁਰ / कमज़ोर सुर, click ਕਲਿੱਕ / क्लिक.

export const TUTOR_NEEDS_REVIEW = true;

export const TUTOR_TEXT: Record<string, { pa: string; hi: string }> = {
  // ---------- the list of levels ----------
  'Harmonium tutor': { pa: 'ਹਾਰਮੋਨੀਅਮ ਟਿਊਟਰ', hi: 'हारमोनियम ट्यूटर' },
  'The harmonium tutor is not switched on.': { pa: 'ਹਾਰਮੋਨੀਅਮ ਟਿਊਟਰ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'हारमोनियम ट्यूटर चालू नहीं है।' },
  'Learn the keys the way a typing tutor teaches letters: the next key glows, with the finger to use. Right notes and a steady pace matter more than speed. It works without the internet.': {
    pa: 'ਕੁੰਜੀਆਂ ਉਵੇਂ ਸਿੱਖੋ ਜਿਵੇਂ ਟਾਈਪਿੰਗ ਸਿਖਾਉਣ ਵਾਲਾ ਅੱਖਰ ਸਿਖਾਉਂਦਾ ਹੈ: ਅਗਲੀ ਕੁੰਜੀ ਚਮਕਦੀ ਹੈ, ਨਾਲ ਹੀ ਵਰਤਣ ਵਾਲੀ ਉਂਗਲ ਵੀ। ਸਹੀ ਸੁਰ ਅਤੇ ਸਥਿਰ ਚਾਲ ਰਫ਼ਤਾਰ ਨਾਲੋਂ ਵੱਧ ਮਾਇਨੇ ਰੱਖਦੇ ਹਨ। ਇਹ ਇੰਟਰਨੈੱਟ ਤੋਂ ਬਿਨਾਂ ਚੱਲਦਾ ਹੈ।',
    hi: 'कुंजियाँ वैसे सीखें जैसे टाइपिंग सिखाने वाला अक्षर सिखाता है: अगली कुंजी चमकती है, साथ में इस्तेमाल करने वाली उँगली भी। सही सुर और स्थिर चाल गति से ज़्यादा मायने रखते हैं। यह इंटरनेट के बिना चलता है।',
  },
  'Your progress': { pa: 'ਤੁਹਾਡੀ ਤਰੱਕੀ', hi: 'आपकी प्रगति' },
  '{passed} of {total} levels passed': { pa: '{total} ਵਿੱਚੋਂ {passed} ਪੱਧਰ ਪਾਸ', hi: '{total} में से {passed} स्तर पास' },
  'All levels passed: play level {n} again': { pa: 'ਸਾਰੇ ਪੱਧਰ ਪਾਸ: ਪੱਧਰ {n} ਫਿਰ ਵਜਾਓ', hi: 'सभी स्तर पास: स्तर {n} फिर बजाएँ' },
  'Continue: level {n}, {title}': { pa: 'ਜਾਰੀ ਰੱਖੋ: ਪੱਧਰ {n}, {title}', hi: 'जारी रखें: स्तर {n}, {title}' },
  'Start: level {n}, {title}': { pa: 'ਸ਼ੁਰੂ ਕਰੋ: ਪੱਧਰ {n}, {title}', hi: 'शुरू करें: स्तर {n}, {title}' },
  'Practise my weak notes': { pa: 'ਮੇਰੇ ਕਮਜ਼ੋਰ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ', hi: 'मेरे कमज़ोर सुरों का अभ्यास' },
  'Notes you missed come back here, each between steady neighbours, until you play them right.': {
    pa: 'ਜਿਹੜੇ ਸੁਰ ਤੁਹਾਥੋਂ ਖੁੰਝੇ, ਉਹ ਇੱਥੇ ਮੁੜ ਆਉਂਦੇ ਹਨ, ਹਰ ਇੱਕ ਪੱਕੇ ਗੁਆਂਢੀ ਸੁਰਾਂ ਦੇ ਵਿਚਕਾਰ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਉਨ੍ਹਾਂ ਨੂੰ ਸਹੀ ਨਾ ਵਜਾ ਲਵੋ।',
    hi: 'जो सुर आपसे छूटे, वे यहाँ लौट आते हैं, हर एक जाने-पहचाने पड़ोसी सुरों के बीच, जब तक आप उन्हें सही न बजा लें।',
  },
  'Levels': { pa: 'ਪੱਧਰ', hi: 'स्तर' },
  'Each level opens when the one before it is passed. Passed levels can be played again any time.': {
    pa: 'ਹਰ ਪੱਧਰ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਉਸ ਤੋਂ ਪਹਿਲਾਂ ਵਾਲਾ ਪਾਸ ਹੋ ਜਾਵੇ। ਪਾਸ ਕੀਤੇ ਪੱਧਰ ਕਦੇ ਵੀ ਫਿਰ ਵਜਾਏ ਜਾ ਸਕਦੇ ਹਨ।',
    hi: 'हर स्तर तब खुलता है जब उससे पहले वाला पास हो जाए। पास किए स्तर कभी भी फिर बजाए जा सकते हैं।',
  },
  '1 try': { pa: '1 ਕੋਸ਼ਿਸ਼', hi: '1 प्रयास' },
  '{n} tries': { pa: '{n} ਕੋਸ਼ਿਸ਼ਾਂ', hi: '{n} प्रयास' },
  'Passed. Best {accuracy}% right, {speed} notes a minute, {tries}.': {
    pa: 'ਪਾਸ। ਸਭ ਤੋਂ ਵਧੀਆ: {accuracy}% ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ {speed} ਸੁਰ, {tries}।',
    hi: 'पास। सबसे अच्छा: {accuracy}% सही, एक मिनट में {speed} सुर, {tries}।',
  },
  'Passed. Best {accuracy}% right, {tries}.': { pa: 'ਪਾਸ। ਸਭ ਤੋਂ ਵਧੀਆ: {accuracy}% ਸਹੀ, {tries}।', hi: 'पास। सबसे अच्छा: {accuracy}% सही, {tries}।' },
  'Locked: pass level {n} first.': { pa: 'ਬੰਦ: ਪਹਿਲਾਂ ਪੱਧਰ {n} ਪਾਸ ਕਰੋ।', hi: 'बंद: पहले स्तर {n} पास करें।' },
  'Not passed yet. Best {accuracy}% right, {tries}.': { pa: 'ਅਜੇ ਪਾਸ ਨਹੀਂ। ਸਭ ਤੋਂ ਵਧੀਆ: {accuracy}% ਸਹੀ, {tries}।', hi: 'अभी पास नहीं। सबसे अच्छा: {accuracy}% सही, {tries}।' },
  'Open.': { pa: 'ਖੁੱਲ੍ਹਾ।', hi: 'खुला।' },
  'Level {n}, {title}. {state}': { pa: 'ਪੱਧਰ {n}, {title}। {state}', hi: 'स्तर {n}, {title}। {state}' },
  "Clear the tutor's levels, best marks and weak notes on this phone? Level 1 is the only one open after that.": {
    pa: 'ਕੀ ਇਸ ਫ਼ੋਨ ਤੋਂ ਟਿਊਟਰ ਦੇ ਪੱਧਰ, ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ ਅਤੇ ਕਮਜ਼ੋਰ ਸੁਰ ਮਿਟਾਉਣੇ ਹਨ? ਉਸ ਤੋਂ ਬਾਅਦ ਸਿਰਫ਼ ਪੱਧਰ 1 ਖੁੱਲ੍ਹਾ ਰਹੇਗਾ।',
    hi: 'क्या इस फ़ोन से ट्यूटर के स्तर, सबसे अच्छे अंक और कमज़ोर सुर मिटाने हैं? उसके बाद केवल स्तर 1 खुला रहेगा।',
  },
  'Clear tutor progress': { pa: 'ਟਿਊਟਰ ਦੀ ਤਰੱਕੀ ਮਿਟਾਓ', hi: 'ट्यूटर की प्रगति मिटाएँ' },
  'Keep it': { pa: 'ਰੱਖੋ', hi: 'रखें' },
  'Clear my tutor progress': { pa: 'ਮੇਰੀ ਟਿਊਟਰ ਤਰੱਕੀ ਮਿਟਾਓ', hi: 'मेरी ट्यूटर प्रगति मिटाएँ' },
  'Your levels and marks are kept on this phone only. The finger numbers are a plan for the right hand and have not been checked by a teacher yet. The two practice melodies were written for Sangat Saathi; they are exercises, not shabads.': {
    pa: 'ਤੁਹਾਡੇ ਪੱਧਰ ਅਤੇ ਅੰਕ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰੱਖੇ ਜਾਂਦੇ ਹਨ। ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ ਸੱਜੇ ਹੱਥ ਲਈ ਇੱਕ ਯੋਜਨਾ ਹਨ ਅਤੇ ਅਜੇ ਕਿਸੇ ਉਸਤਾਦ ਨੇ ਨਹੀਂ ਜਾਂਚੇ। ਅਭਿਆਸ ਦੀਆਂ ਦੋ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ; ਇਹ ਅਭਿਆਸ ਹਨ, ਸ਼ਬਦ ਨਹੀਂ।',
    hi: 'आपके स्तर और अंक केवल इसी फ़ोन में रखे जाते हैं। उँगलियों के नंबर दाएँ हाथ के लिए एक योजना हैं और अभी किसी उस्ताद ने नहीं जाँचे। अभ्यास की दो धुनें संगत साथी के लिए लिखी गई हैं; ये अभ्यास हैं, शबद नहीं।',
  },

  // ---------- one level ----------
  'This level is not available.': { pa: 'ਇਹ ਪੱਧਰ ਮੌਜੂਦ ਨਹੀਂ ਹੈ।', hi: 'यह स्तर उपलब्ध नहीं है।' },
  'Back to the levels': { pa: 'ਪੱਧਰਾਂ ਵੱਲ ਵਾਪਸ', hi: 'स्तरों पर वापस' },
  'Level {n} is locked. Pass level {m} first.': { pa: 'ਪੱਧਰ {n} ਬੰਦ ਹੈ। ਪਹਿਲਾਂ ਪੱਧਰ {m} ਪਾਸ ਕਰੋ।', hi: 'स्तर {n} बंद है। पहले स्तर {m} पास करें।' },
  'Why, and how to practise': { pa: 'ਕਿਉਂ, ਅਤੇ ਅਭਿਆਸ ਕਿਵੇਂ ਕਰਨਾ ਹੈ', hi: 'क्यों, और अभ्यास कैसे करें' },
  'none yet': { pa: 'ਅਜੇ ਕੋਈ ਨਹੀਂ', hi: 'अभी कोई नहीं' },
  'Practise weak notes': { pa: 'ਕਮਜ਼ੋਰ ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ', hi: 'कमज़ोर सुरों का अभ्यास' },
  'Level {n}': { pa: 'ਪੱਧਰ {n}', hi: 'स्तर {n}' },
  'Level {n}: {title}': { pa: 'ਪੱਧਰ {n}: {title}', hi: 'स्तर {n}: {title}' },
  'The notes you missed, each between steady neighbours. Press the key that glows.': {
    pa: 'ਜਿਹੜੇ ਸੁਰ ਤੁਹਾਥੋਂ ਖੁੰਝੇ, ਹਰ ਇੱਕ ਪੱਕੇ ਗੁਆਂਢੀ ਸੁਰਾਂ ਦੇ ਵਿਚਕਾਰ। ਜਿਹੜੀ ਕੁੰਜੀ ਚਮਕੇ, ਉਹ ਦਬਾਓ।',
    hi: 'जो सुर आपसे छूटे, हर एक जाने-पहचाने पड़ोसी सुरों के बीच। जो कुंजी चमके, उसे दबाएँ।',
  },
  'Four clicks first, then begin: one note on each click, at {bpm} beats a minute.': {
    pa: 'ਪਹਿਲਾਂ ਚਾਰ ਕਲਿੱਕ, ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ: ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ {bpm} ਤਾਲਾਂ ਦੀ ਚਾਲ ਨਾਲ।',
    hi: 'पहले चार क्लिक, फिर शुरू करें: हर क्लिक पर एक सुर, एक मिनट में {bpm} ताल की चाल से।',
  },
  'The tutor waits for every key. There is no hurry.': { pa: 'ਟਿਊਟਰ ਹਰ ਕੁੰਜੀ ਦੀ ਉਡੀਕ ਕਰਦਾ ਹੈ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ।', hi: 'ट्यूटर हर कुंजी का इंतज़ार करता है। कोई जल्दी नहीं।' },
  'To pass: {accuracy}% of presses right.': { pa: 'ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ।', hi: 'पास होने के लिए: {accuracy}% दबाव सही।' },
  'To pass: {accuracy}% of presses right, about {speed} notes a minute.': {
    pa: 'ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਲਗਭਗ {speed} ਸੁਰ।',
    hi: 'पास होने के लिए: {accuracy}% दबाव सही, एक मिनट में लगभग {speed} सुर।',
  },
  'To pass: {accuracy}% of presses right, most notes on the beat.': {
    pa: 'ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਜ਼ਿਆਦਾਤਰ ਸੁਰ ਤਾਲ ਉੱਤੇ।',
    hi: 'पास होने के लिए: {accuracy}% दबाव सही, ज़्यादातर सुर ताल पर।',
  },
  'To pass: {accuracy}% of presses right, about {speed} notes a minute, most notes on the beat.': {
    pa: 'ਪਾਸ ਹੋਣ ਲਈ: {accuracy}% ਦਬਾਅ ਸਹੀ, ਇੱਕ ਮਿੰਟ ਵਿੱਚ ਲਗਭਗ {speed} ਸੁਰ, ਜ਼ਿਆਦਾਤਰ ਸੁਰ ਤਾਲ ਉੱਤੇ।',
    hi: 'पास होने के लिए: {accuracy}% दबाव सही, एक मिनट में लगभग {speed} सुर, ज़्यादातर सुर ताल पर।',
  },
  'No weak notes to practise now: every note you missed has since been played right.': {
    pa: 'ਹੁਣ ਅਭਿਆਸ ਲਈ ਕੋਈ ਕਮਜ਼ੋਰ ਸੁਰ ਨਹੀਂ: ਜਿਹੜਾ ਵੀ ਸੁਰ ਖੁੰਝਿਆ ਸੀ, ਉਹ ਬਾਅਦ ਵਿੱਚ ਸਹੀ ਵਜਾ ਲਿਆ ਗਿਆ ਹੈ।',
    hi: 'अभी अभ्यास के लिए कोई कमज़ोर सुर नहीं: जो भी सुर छूटा था, वह बाद में सही बजा लिया गया है।',
  },
  'Start practice': { pa: 'ਅਭਿਆਸ ਸ਼ੁਰੂ ਕਰੋ', hi: 'अभ्यास शुरू करें' },
  'Start': { pa: 'ਸ਼ੁਰੂ ਕਰੋ', hi: 'शुरू करें' },
  'Listen to the clicks: {n} of {total}': { pa: 'ਕਲਿੱਕ ਸੁਣੋ: {total} ਵਿੱਚੋਂ {n}', hi: 'क्लिक सुनें: {total} में से {n}' },
  'Note {n} of {total}': { pa: '{total} ਵਿੱਚੋਂ ਸੁਰ {n}', hi: '{total} में से सुर {n}' },
  'Note {n} of {total}, on the click': { pa: '{total} ਵਿੱਚੋਂ ਸੁਰ {n}, ਕਲਿੱਕ ਉੱਤੇ', hi: '{total} में से सुर {n}, क्लिक पर' },
  'Not that one.': { pa: 'ਇਹ ਨਹੀਂ।', hi: 'यह नहीं।' },
  'Accuracy': { pa: 'ਸ਼ੁੱਧਤਾ', hi: 'सटीकता' },
  'Notes a minute': { pa: 'ਸੁਰ ਪ੍ਰਤੀ ਮਿੰਟ', hi: 'सुर प्रति मिनट' },
  'Slips': { pa: 'ਭੁੱਲਾਂ', hi: 'चूकें' },
  'On the beat': { pa: 'ਤਾਲ ਉੱਤੇ', hi: 'ताल पर' },
  'Stop and start again': { pa: 'ਰੋਕੋ ਅਤੇ ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ', hi: 'रोकें और फिर शुरू करें' },
  'Practice round finished': { pa: 'ਅਭਿਆਸ ਦਾ ਗੇੜ ਪੂਰਾ', hi: 'अभ्यास का दौर पूरा' },
  'Level {n} passed': { pa: 'ਪੱਧਰ {n} ਪਾਸ', hi: 'स्तर {n} पास' },
  'Not passed yet: try once more': { pa: 'ਅਜੇ ਪਾਸ ਨਹੀਂ: ਇੱਕ ਵਾਰ ਹੋਰ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'अभी पास नहीं: एक बार और प्रयास करें' },
  'Notes played right here come off your weak list. Notes missed stay on it.': {
    pa: 'ਇੱਥੇ ਸਹੀ ਵਜਾਏ ਸੁਰ ਤੁਹਾਡੀ ਕਮਜ਼ੋਰ ਸੂਚੀ ਵਿੱਚੋਂ ਹਟ ਜਾਂਦੇ ਹਨ। ਖੁੰਝੇ ਸੁਰ ਉਸ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ।',
    hi: 'यहाँ सही बजाए सुर आपकी कमज़ोर सूची से हट जाते हैं। छूटे सुर उसमें रहते हैं।',
  },
  'Level {n} is open: {title}.': { pa: 'ਪੱਧਰ {n} ਖੁੱਲ੍ਹ ਗਿਆ ਹੈ: {title}।', hi: 'स्तर {n} खुल गया है: {title}।' },
  'Notes right': { pa: 'ਸਹੀ ਸੁਰ', hi: 'सही सुर' },
  'Time per note': { pa: 'ਹਰ ਸੁਰ ਦਾ ਸਮਾਂ', hi: 'हर सुर का समय' },
  '{s} s': { pa: '{s} ਸਕਿੰਟ', hi: '{s} सेकंड' },
  'Notes to work on': { pa: 'ਜਿਨ੍ਹਾਂ ਸੁਰਾਂ ਉੱਤੇ ਮਿਹਨਤ ਕਰਨੀ ਹੈ', hi: 'जिन सुरों पर मेहनत करनी है' },
  'missed': { pa: 'ਖੁੰਝਿਆ', hi: 'छूटा' },
  'slow': { pa: 'ਹੌਲੀ', hi: 'धीमा' },
  'missed and slow': { pa: 'ਖੁੰਝਿਆ ਅਤੇ ਹੌਲੀ', hi: 'छूटा और धीमा' },
  '({n} slip)': { pa: '({n} ਭੁੱਲ)', hi: '({n} चूक)' },
  '({n} slips)': { pa: '({n} ਭੁੱਲਾਂ)', hi: '({n} चूकें)' },
  '{s} s a note': { pa: 'ਹਰ ਸੁਰ {s} ਸਕਿੰਟ', hi: 'हर सुर {s} सेकंड' },
  'Next: level {n}, {title}': { pa: 'ਅਗਲਾ: ਪੱਧਰ {n}, {title}', hi: 'अगला: स्तर {n}, {title}' },
  'Your weak list is clear for the levels up to this one.': { pa: 'ਇਸ ਪੱਧਰ ਤੱਕ ਤੁਹਾਡੀ ਕਮਜ਼ੋਰ ਸੂਚੀ ਖ਼ਾਲੀ ਹੈ।', hi: 'इस स्तर तक आपकी कमज़ोर सूची ख़ाली है।' },
  'Practise again': { pa: 'ਫਿਰ ਅਭਿਆਸ ਕਰੋ', hi: 'फिर अभ्यास करें' },
  'Play this level again': { pa: 'ਇਹ ਪੱਧਰ ਫਿਰ ਵਜਾਓ', hi: 'यह स्तर फिर बजाएँ' },
  'Try again': { pa: 'ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ', hi: 'फिर से कोशिश करें' },

  // ---------- the fifteen levels (lessons.ts): title, goal, tip ----------
  'Your first note: Sa': { pa: 'ਤੁਹਾਡਾ ਪਹਿਲਾ ਸੁਰ: ਸਾ', hi: 'आपका पहला सुर: सा' },
  'Find middle Sa and press it eight times, calmly.': { pa: 'ਵਿਚਕਾਰਲਾ ਸਾ ਲੱਭੋ ਅਤੇ ਇਸ ਨੂੰ ਅੱਠ ਵਾਰ ਸ਼ਾਂਤੀ ਨਾਲ ਦਬਾਓ।', hi: 'बीच का सा ढूँढ़ें और उसे आठ बार शांति से दबाएँ।' },
  'Rest your right thumb on Sa. Keep the bellows moving gently with your left hand.': {
    pa: 'ਆਪਣਾ ਸੱਜਾ ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ ਟਿਕਾਓ। ਖੱਬੇ ਹੱਥ ਨਾਲ ਧੌਂਕਣੀ ਹੌਲੀ-ਹੌਲੀ ਚਲਦੀ ਰੱਖੋ।',
    hi: 'अपना दायाँ अँगूठा सा पर टिकाएँ। बाएँ हाथ से धौंकनी धीरे-धीरे चलती रखें।',
  },
  'Sa and Re': { pa: 'ਸਾ ਅਤੇ ਰੇ', hi: 'सा और रे' },
  'Re is the next white key to the right of Sa. Move between the two.': {
    pa: 'ਰੇ ਸਾ ਦੇ ਸੱਜੇ ਪਾਸੇ ਅਗਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਦੋਵਾਂ ਵਿਚਕਾਰ ਆਓ-ਜਾਓ।',
    hi: 'रे सा के दाईं ओर की अगली सफ़ेद कुंजी है। दोनों के बीच आते-जाते रहें।',
  },
  'Thumb on Sa, index finger on Re. Let the fingers stay curved.': {
    pa: 'ਅੰਗੂਠਾ ਸਾ ਉੱਤੇ, ਪਹਿਲੀ ਉਂਗਲ ਰੇ ਉੱਤੇ। ਉਂਗਲਾਂ ਮੁੜੀਆਂ ਰਹਿਣ ਦਿਓ।',
    hi: 'अँगूठा सा पर, तर्जनी रे पर। उँगलियाँ मुड़ी रहने दें।',
  },
  'Ga joins': { pa: 'ਗਾ ਜੁੜਦਾ ਹੈ', hi: 'ग जुड़ता है' },
  'Ga is one white key to the right of Re.': { pa: 'ਗਾ ਰੇ ਦੇ ਸੱਜੇ ਪਾਸੇ ਇੱਕ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ।', hi: 'ग रे के दाईं ओर एक सफ़ेद कुंजी है।' },
  'Middle finger on Ga. Your hand does not move: only the fingers do.': {
    pa: 'ਵਿਚਕਾਰਲੀ ਉਂਗਲ ਗਾ ਉੱਤੇ। ਤੁਹਾਡਾ ਹੱਥ ਨਹੀਂ ਹਿੱਲਦਾ: ਸਿਰਫ਼ ਉਂਗਲਾਂ ਹਿੱਲਦੀਆਂ ਹਨ।',
    hi: 'बीच की उँगली ग पर। आपका हाथ नहीं हिलता: केवल उँगलियाँ हिलती हैं।',
  },
  'Ma joins': { pa: 'ਮਾ ਜੁੜਦਾ ਹੈ', hi: 'म जुड़ता है' },
  'Ma is the white key just right of Ga, with no black key between them.': {
    pa: 'ਮਾ ਗਾ ਦੇ ਬਿਲਕੁਲ ਸੱਜੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ, ਦੋਵਾਂ ਵਿਚਕਾਰ ਕੋਈ ਕਾਲੀ ਕੁੰਜੀ ਨਹੀਂ।',
    hi: 'म ग के ठीक दाईं ओर वाली सफ़ेद कुंजी है, दोनों के बीच कोई काली कुंजी नहीं।',
  },
  'Ring finger on Ma. Press with the tip of the finger, not the flat.': {
    pa: 'ਤੀਜੀ ਉਂਗਲ ਮਾ ਉੱਤੇ। ਉਂਗਲ ਦੀ ਨੋਕ ਨਾਲ ਦਬਾਓ, ਸਪਾਟ ਹਿੱਸੇ ਨਾਲ ਨਹੀਂ।',
    hi: 'अनामिका म पर। उँगली की नोक से दबाएँ, सपाट हिस्से से नहीं।',
  },
  'Pa joins: five notes under one hand': { pa: 'ਪਾ ਜੁੜਦਾ ਹੈ: ਇੱਕ ਹੱਥ ਹੇਠ ਪੰਜ ਸੁਰ', hi: 'प जुड़ता है: एक हाथ के नीचे पाँच सुर' },
  'Pa completes the five notes your hand covers without moving.': {
    pa: 'ਪਾ ਨਾਲ ਉਹ ਪੰਜ ਸੁਰ ਪੂਰੇ ਹੁੰਦੇ ਹਨ ਜਿਹੜੇ ਤੁਹਾਡਾ ਹੱਥ ਬਿਨਾਂ ਹਿੱਲੇ ਢੱਕਦਾ ਹੈ।',
    hi: 'प से वे पाँच सुर पूरे होते हैं जिन्हें आपका हाथ बिना हिले ढकता है।',
  },
  'Little finger on Pa. Thumb to little finger: Sa Re Ga Ma Pa.': {
    pa: 'ਛੋਟੀ ਉਂਗਲ ਪਾ ਉੱਤੇ। ਅੰਗੂਠੇ ਤੋਂ ਛੋਟੀ ਉਂਗਲ ਤੱਕ: ਸਾ ਰੇ ਗਾ ਮਾ ਪਾ।',
    hi: 'सबसे छोटी उँगली प पर। अँगूठे से सबसे छोटी उँगली तक: सा रे ग म प।',
  },
  'Up and down': { pa: 'ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ', hi: 'ऊपर और नीचे' },
  'Climb from Sa to Pa and come back down, one finger after another.': {
    pa: 'ਸਾ ਤੋਂ ਪਾ ਤੱਕ ਚੜ੍ਹੋ ਅਤੇ ਵਾਪਸ ਹੇਠਾਂ ਆਓ, ਇੱਕ ਉਂਗਲ ਤੋਂ ਬਾਅਦ ਦੂਜੀ।',
    hi: 'सा से प तक चढ़ें और वापस नीचे आएँ, एक उँगली के बाद दूसरी।',
  },
  'Lift each finger as the next one presses, so the notes do not blur.': {
    pa: 'ਜਦੋਂ ਅਗਲੀ ਉਂਗਲ ਦਬਾਏ, ਪਿਛਲੀ ਚੁੱਕ ਲਵੋ, ਤਾਂ ਜੋ ਸੁਰ ਆਪਸ ਵਿੱਚ ਨਾ ਰਲਣ।',
    hi: 'जब अगली उँगली दबाए, पिछली उठा लें, ताकि सुर आपस में न मिलें।',
  },
  'Little skips': { pa: 'ਛੋਟੀਆਂ ਛਾਲਾਂ', hi: 'छोटी छलाँगें' },
  'Skip over a note and step back: the fingers learn their places.': {
    pa: 'ਇੱਕ ਸੁਰ ਛੱਡ ਕੇ ਅੱਗੇ ਜਾਓ ਅਤੇ ਇੱਕ ਕਦਮ ਪਿੱਛੇ ਆਓ: ਉਂਗਲਾਂ ਆਪਣੀਆਂ ਥਾਵਾਂ ਸਿੱਖਦੀਆਂ ਹਨ।',
    hi: 'एक सुर छोड़कर आगे जाएँ और एक कदम पीछे आएँ: उँगलियाँ अपनी जगहें सीखती हैं।',
  },
  'Look at the next note before you press. Slow and right beats fast and wrong.': {
    pa: 'ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਅਗਲਾ ਸੁਰ ਵੇਖੋ। ਹੌਲੀ ਅਤੇ ਸਹੀ, ਤੇਜ਼ ਅਤੇ ਗ਼ਲਤ ਨਾਲੋਂ ਚੰਗਾ ਹੈ।',
    hi: 'दबाने से पहले अगला सुर देखें। धीमा और सही, तेज़ और ग़लत से बेहतर है।',
  },
  'Dha, Ni and high Sa: the hand moves up': { pa: 'ਧਾ, ਨੀ ਅਤੇ ਉੱਚਾ ਸਾ: ਹੱਥ ਉੱਪਰ ਜਾਂਦਾ ਹੈ', hi: 'ध, नि और ऊँचा सा: हाथ ऊपर जाता है' },
  'Move your hand so your thumb sits on Ma; then Dha, Ni and high Sa are under your fingers.': {
    pa: 'ਹੱਥ ਨੂੰ ਇੰਨਾ ਸਰਕਾਓ ਕਿ ਅੰਗੂਠਾ ਮਾ ਉੱਤੇ ਆ ਜਾਵੇ; ਫਿਰ ਧਾ, ਨੀ ਅਤੇ ਉੱਚਾ ਸਾ ਤੁਹਾਡੀਆਂ ਉਂਗਲਾਂ ਹੇਠ ਹੁੰਦੇ ਹਨ।',
    hi: 'हाथ को इतना खिसकाएँ कि अँगूठा म पर आ जाए; फिर ध, नि और ऊँचा सा आपकी उँगलियों के नीचे होते हैं।',
  },
  'Thumb on Ma, then index on Pa, middle on Dha, ring on Ni, little finger on high Sa.': {
    pa: 'ਅੰਗੂਠਾ ਮਾ ਉੱਤੇ, ਫਿਰ ਪਹਿਲੀ ਉਂਗਲ ਪਾ ਉੱਤੇ, ਵਿਚਕਾਰਲੀ ਧਾ ਉੱਤੇ, ਤੀਜੀ ਨੀ ਉੱਤੇ, ਛੋਟੀ ਉਂਗਲ ਉੱਚੇ ਸਾ ਉੱਤੇ।',
    hi: 'अँगूठा म पर, फिर तर्जनी प पर, बीच की उँगली ध पर, अनामिका नि पर, सबसे छोटी उँगली ऊँचे सा पर।',
  },
  'The whole scale': { pa: 'ਪੂਰਾ ਸਪਤਕ', hi: 'पूरा सप्तक' },
  'Sa to high Sa and back: all eight notes of the scale.': { pa: 'ਸਾ ਤੋਂ ਉੱਚੇ ਸਾ ਤੱਕ ਅਤੇ ਵਾਪਸ: ਸਪਤਕ ਦੇ ਸਾਰੇ ਅੱਠ ਸੁਰ।', hi: 'सा से ऊँचे सा तक और वापस: सप्तक के सभी आठ सुर।' },
  'Your hand moves once going up and once coming down. Take your time at each move.': {
    pa: 'ਤੁਹਾਡਾ ਹੱਥ ਇੱਕ ਵਾਰ ਚੜ੍ਹਦਿਆਂ ਅਤੇ ਇੱਕ ਵਾਰ ਉਤਰਦਿਆਂ ਸਰਕਦਾ ਹੈ। ਹਰ ਵਾਰ ਸਰਕਣ ਵੇਲੇ ਆਰਾਮ ਨਾਲ ਕਰੋ।',
    hi: 'आपका हाथ एक बार चढ़ते और एक बार उतरते समय खिसकता है। हर बार खिसकते समय आराम से करें।',
  },
  'Alankar in threes': { pa: 'ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ', hi: 'तीन-तीन का अलंकार' },
  'Three notes, then start again one note higher: the first alankar.': {
    pa: 'ਤਿੰਨ ਸੁਰ, ਫਿਰ ਇੱਕ ਸੁਰ ਉੱਚਾ ਤੋਂ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ: ਪਹਿਲਾ ਅਲੰਕਾਰ।',
    hi: 'तीन सुर, फिर एक सुर ऊपर से दोबारा शुरू करें: पहला अलंकार।',
  },
  'Say the names in your head as you play: Sa Re Ga, Re Ga Ma.': {
    pa: 'ਵਜਾਉਂਦੇ ਸਮੇਂ ਮਨ ਵਿੱਚ ਨਾਮ ਬੋਲੋ: ਸਾ ਰੇ ਗਾ, ਰੇ ਗਾ ਮਾ।',
    hi: 'बजाते समय मन में नाम बोलें: सा रे ग, रे ग म।',
  },
  'Alankar in threes, coming down': { pa: 'ਤਿੰਨ-ਤਿੰਨ ਦਾ ਅਲੰਕਾਰ, ਉਤਰਦਿਆਂ', hi: 'तीन-तीन का अलंकार, उतरते हुए' },
  'The same pattern from high Sa down to Sa.': { pa: 'ਉਹੀ ਅਲੰਕਾਰ ਉੱਚੇ ਸਾ ਤੋਂ ਹੇਠਾਂ ਸਾ ਤੱਕ।', hi: 'वही अलंकार ऊँचे सा से नीचे सा तक।' },
  'Coming down, lead with the little finger and let the others follow.': {
    pa: 'ਉਤਰਦਿਆਂ ਛੋਟੀ ਉਂਗਲ ਨਾਲ ਸ਼ੁਰੂ ਕਰੋ ਅਤੇ ਬਾਕੀ ਉਂਗਲਾਂ ਨੂੰ ਪਿੱਛੇ ਆਉਣ ਦਿਓ।',
    hi: 'उतरते समय सबसे छोटी उँगली से शुरू करें और बाकी उँगलियों को पीछे आने दें।',
  },
  'With the beat: five notes': { pa: 'ਤਾਲ ਦੇ ਨਾਲ: ਪੰਜ ਸੁਰ', hi: 'ताल के साथ: पाँच सुर' },
  'Play each note on a click. Four clicks first, then begin.': {
    pa: 'ਹਰ ਸੁਰ ਇੱਕ ਕਲਿੱਕ ਉੱਤੇ ਵਜਾਓ। ਪਹਿਲਾਂ ਚਾਰ ਕਲਿੱਕ, ਫਿਰ ਸ਼ੁਰੂ ਕਰੋ।',
    hi: 'हर सुर एक क्लिक पर बजाएँ। पहले चार क्लिक, फिर शुरू करें।',
  },
  'Listen to the clicks and press as each one sounds. Waiting is part of the music.': {
    pa: 'ਕਲਿੱਕ ਸੁਣੋ ਅਤੇ ਹਰ ਕਲਿੱਕ ਵੱਜਦੇ ਹੀ ਦਬਾਓ। ਉਡੀਕ ਕਰਨਾ ਵੀ ਸੰਗੀਤ ਦਾ ਹਿੱਸਾ ਹੈ।',
    hi: 'क्लिक सुनें और हर क्लिक बजते ही दबाएँ। इंतज़ार करना भी संगीत का हिस्सा है।',
  },
  'With the beat: the whole scale': { pa: 'ਤਾਲ ਦੇ ਨਾਲ: ਪੂਰਾ ਸਪਤਕ', hi: 'ताल के साथ: पूरा सप्तक' },
  'The scale up and down, one note on each click.': { pa: 'ਸਪਤਕ ਉੱਪਰ ਅਤੇ ਹੇਠਾਂ, ਹਰ ਕਲਿੱਕ ਉੱਤੇ ਇੱਕ ਸੁਰ।', hi: 'सप्तक ऊपर और नीचे, हर क्लिक पर एक सुर।' },
  'Keep pumping the bellows evenly, so every note is as strong as the last.': {
    pa: 'ਧੌਂਕਣੀ ਇੱਕਸਾਰ ਚਲਾਉਂਦੇ ਰਹੋ, ਤਾਂ ਜੋ ਹਰ ਸੁਰ ਪਿਛਲੇ ਜਿੰਨਾ ਹੀ ਤਕੜਾ ਹੋਵੇ।',
    hi: 'धौंकनी एक-सी चलाते रहें, ताकि हर सुर पिछले जितना ही मज़बूत हो।',
  },
  'Practice melody 1 (written for this app)': { pa: 'ਅਭਿਆਸ ਧੁਨ 1 (ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਗਈ)', hi: 'अभ्यास धुन 1 (इस ऐप के लिए लिखी गई)' },
  'A short tune on the five notes, with one held note at the end.': {
    pa: 'ਪੰਜ ਸੁਰਾਂ ਉੱਤੇ ਇੱਕ ਛੋਟੀ ਧੁਨ, ਅੰਤ ਵਿੱਚ ਇੱਕ ਲੰਮਾ ਰੱਖਿਆ ਸੁਰ।',
    hi: 'पाँच सुरों पर एक छोटी धुन, अंत में एक लंबा रखा सुर।',
  },
  'Hold Sa for its two beats: keep the key down and keep the bellows moving.': {
    pa: 'ਸਾ ਨੂੰ ਉਸ ਦੀਆਂ ਦੋ ਤਾਲਾਂ ਤੱਕ ਰੱਖੋ: ਕੁੰਜੀ ਦੱਬੀ ਰੱਖੋ ਅਤੇ ਧੌਂਕਣੀ ਚਲਦੀ ਰੱਖੋ।',
    hi: 'सा को उसकी दो ताल तक रखें: कुंजी दबी रखें और धौंकनी चलती रखें।',
  },
  'Practice melody 2 (written for this app)': { pa: 'ਅਭਿਆਸ ਧੁਨ 2 (ਇਸ ਐਪ ਲਈ ਲਿਖੀ ਗਈ)', hi: 'अभ्यास धुन 2 (इस ऐप के लिए लिखी गई)' },
  'A tune that climbs to high Sa and comes home, with held notes.': {
    pa: 'ਇੱਕ ਧੁਨ ਜਿਹੜੀ ਉੱਚੇ ਸਾ ਤੱਕ ਚੜ੍ਹਦੀ ਹੈ ਅਤੇ ਘਰ ਮੁੜਦੀ ਹੈ, ਲੰਮੇ ਰੱਖੇ ਸੁਰਾਂ ਨਾਲ।',
    hi: 'एक धुन जो ऊँचे सा तक चढ़ती है और घर लौटती है, लंबे रखे सुरों के साथ।',
  },
  'Two hand moves in this tune. Watch the lit key and keep with the clicks.': {
    pa: 'ਇਸ ਧੁਨ ਵਿੱਚ ਹੱਥ ਦੋ ਵਾਰ ਸਰਕਦਾ ਹੈ। ਚਮਕਦੀ ਕੁੰਜੀ ਵੇਖੋ ਅਤੇ ਕਲਿੱਕਾਂ ਦੇ ਨਾਲ ਰਹੋ।',
    hi: 'इस धुन में हाथ दो बार खिसकता है। चमकती कुंजी देखें और क्लिक के साथ रहें।',
  },
};

export const TUTOR_KEYS = Object.keys(TUTOR_TEXT);
