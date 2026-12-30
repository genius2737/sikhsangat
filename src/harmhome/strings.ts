// Learn Harmonium home (feat_harm_home): its words in Punjabi (Gurmukhi) and Hindi. The English sentence is the key and
// stays in the code, so the screen reads as before in English, and while feat_chrome_i18n or feat_harm_home is off.
// EVERY Punjabi and Hindi entry below is a NEW DRAFT that has NOT been read by a native speaker. All of them, with where
// each one shows and the words most in doubt, are in docs/HARMONIUM-NATIVE-READER-LIST.md for that check. Labels and
// plain teaching only: no Gurbani is written here. The words of the course steps, lessons and glossary are in
// src/harmonium/lessonStrings.ts, those of the playing screens in src/harmonium/screenStrings.ts.
import type { Lang } from '@/onboarding/logic';
import { fillHoles, sayWord } from '../words/own.ts';

export const NEEDS_REVIEW = true;

const PACE = 'Practise for a few minutes at a time; little and often works best.';
const PACE_PA = 'ਇੱਕ ਵਾਰ ਵਿੱਚ ਕੁਝ ਮਿੰਟ ਅਭਿਆਸ ਕਰੋ; ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ।';
const PACE_HI = 'एक बार में कुछ मिनट अभ्यास करें; थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है।';

const D: Record<string, { pa: string; hi: string }> = {
  // ---------- the home screen (app/harmonium/index.tsx) ----------
  'Learn Harmonium': { pa: 'ਹਾਰਮੋਨੀਅਮ ਸਿੱਖੋ', hi: 'हारमोनियम सीखें' },
  'Who is learning?': { pa: 'ਕੌਣ ਸਿੱਖ ਰਿਹਾ ਹੈ?', hi: 'कौन सीख रहा है?' },
  // The easy way in (27 Dec 2026): the next step, the chapters as rows, More practice (src/harmonium/pages/index.tsx)
  'Your first step': { pa: 'ਤੁਹਾਡਾ ਪਹਿਲਾ ਕਦਮ', hi: 'आपका पहला कदम' },
  'Your next step': { pa: 'ਤੁਹਾਡਾ ਅਗਲਾ ਕਦਮ', hi: 'आपका अगला कदम' },
  'All steps done': { pa: 'ਸਾਰੇ ਕਦਮ ਪੂਰੇ ਹੋਏ', hi: 'सभी कदम पूरे हुए' },
  '{n} of {total} steps done': { pa: '{total} ਵਿੱਚੋਂ {n} ਕਦਮ ਪੂਰੇ', hi: '{total} में से {n} कदम पूरे' },
  'Start': { pa: 'ਸ਼ੁਰੂ ਕਰੋ', hi: 'शुरू करें' },
  'Continue': { pa: 'ਜਾਰੀ ਰੱਖੋ', hi: 'जारी रखें' },
  'Well done. Now play a shabad, line by line, or open any step again.': { pa: 'ਬਹੁਤ ਵਧੀਆ। ਹੁਣ ਇੱਕ ਸ਼ਬਦ ਵਜਾਓ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ, ਜਾਂ ਕੋਈ ਵੀ ਕਦਮ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ।', hi: 'बहुत बढ़िया। अब एक शबद बजाएँ, पंक्ति-पंक्ति करके, या कोई भी कदम फिर से खोलें।' },
  'Well done. Play whatever you like, or open any step again.': { pa: 'ਬਹੁਤ ਵਧੀਆ। ਜੋ ਮਨ ਕਰੇ ਵਜਾਓ, ਜਾਂ ਕੋਈ ਵੀ ਕਦਮ ਦੁਬਾਰਾ ਖੋਲ੍ਹੋ।', hi: 'बहुत बढ़िया। जो मन करे बजाएँ, या कोई भी कदम फिर से खोलें।' },
  'This sets the size of the keys and the pace. You can change it any time.': { pa: 'ਇਸ ਨਾਲ ਕੁੰਜੀਆਂ ਦਾ ਆਕਾਰ ਅਤੇ ਰਫ਼ਤਾਰ ਤੈਅ ਹੁੰਦੀ ਹੈ। ਤੁਸੀਂ ਇਸ ਨੂੰ ਕਦੇ ਵੀ ਬਦਲ ਸਕਦੇ ਹੋ।', hi: 'इससे कुंजियों का आकार और गति तय होती है। आप इसे कभी भी बदल सकते हैं।' },
  'It is kept on this phone unless you save online, and shared with Learn Gurmukhi / Punjabi.': { pa: 'ਇਹ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਹੀ ਰਹਿੰਦਾ ਹੈ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ, ਅਤੇ ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਨਾਲ ਸਾਂਝਾ ਹੈ।', hi: 'यह इसी फ़ोन में रहता है, जब तक आप ऑनलाइन न सहेजें, और गुरमुखी / पंजाबी सीखें के साथ साझा है।' },
  'No music knowledge needed. Hear it, see it, then play it. Each step opens when the one before it is done.': {
    pa: 'ਸੰਗੀਤ ਦੀ ਕੋਈ ਜਾਣਕਾਰੀ ਜ਼ਰੂਰੀ ਨਹੀਂ। ਸੁਣੋ, ਵੇਖੋ, ਫਿਰ ਵਜਾਓ। ਹਰ ਕਦਮ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਉਸ ਤੋਂ ਪਹਿਲਾ ਕਦਮ ਪੂਰਾ ਹੋ ਜਾਵੇ।',
    hi: 'संगीत की कोई जानकारी ज़रूरी नहीं। सुनें, देखें, फिर बजाएँ। हर कदम तब खुलता है जब उससे पहले वाला कदम पूरा हो जाए।',
  },
  'This chapter opens when the one before it is done.': { pa: 'ਇਹ ਅਧਿਆਇ ਉਦੋਂ ਖੁੱਲ੍ਹਦਾ ਹੈ ਜਦੋਂ ਇਸ ਤੋਂ ਪਹਿਲਾ ਅਧਿਆਇ ਪੂਰਾ ਹੋ ਜਾਵੇ।', hi: 'यह अध्याय तब खुलता है जब इससे पहले वाला अध्याय पूरा हो जाए।' },
  '{n} shabad to play. Hear the ragi sing a line, then play it. The app worked the notes out from the singing, so it is marked until a teacher has checked it.': {
    pa: 'ਵਜਾਉਣ ਲਈ {n} ਸ਼ਬਦ। ਰਾਗੀ ਨੂੰ ਇੱਕ ਪੰਕਤੀ ਗਾਉਂਦੇ ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਐਪ ਨੇ ਗਾਇਨ ਤੋਂ ਸੁਰ ਕੱਢੇ ਹਨ, ਇਸ ਲਈ ਜਦੋਂ ਤੱਕ ਕੋਈ ਉਸਤਾਦ ਜਾਂਚ ਨਹੀਂ ਲੈਂਦਾ, ਇਹ ਨਿਸ਼ਾਨਬੱਧ ਹੈ।',
    hi: 'बजाने के लिए {n} शबद। रागी को एक पंक्ति गाते सुनें, फिर बजाएँ। ऐप ने गायन से सुर निकाले हैं, इसलिए जब तक कोई उस्ताद जाँच नहीं लेता, यह चिह्नित है।',
  },
  '{n} shabads to play. Hear the ragi sing a line, then play it. The app worked the notes out from the singing, so each is marked until a teacher has checked it.': {
    pa: 'ਵਜਾਉਣ ਲਈ {n} ਸ਼ਬਦ। ਰਾਗੀ ਨੂੰ ਇੱਕ ਪੰਕਤੀ ਗਾਉਂਦੇ ਸੁਣੋ, ਫਿਰ ਵਜਾਓ। ਐਪ ਨੇ ਗਾਇਨ ਤੋਂ ਸੁਰ ਕੱਢੇ ਹਨ, ਇਸ ਲਈ ਜਦੋਂ ਤੱਕ ਕੋਈ ਉਸਤਾਦ ਜਾਂਚ ਨਹੀਂ ਲੈਂਦਾ, ਹਰ ਇੱਕ ਨਿਸ਼ਾਨਬੱਧ ਹੈ।',
    hi: 'बजाने के लिए {n} शबद। रागी को एक पंक्ति गाते सुनें, फिर बजाएँ। ऐप ने गायन से सुर निकाले हैं, इसलिए जब तक कोई उस्ताद जाँच नहीं लेता, हर एक चिह्नित है।',
  },
  'After the steps come real shabads, line by line. They cannot be reached right now. Connect to the internet, then tap Try again.': {
    pa: 'ਕਦਮਾਂ ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ। ਇਸ ਵੇਲੇ ਇਹ ਨਹੀਂ ਮਿਲ ਸਕਦੇ। ਇੰਟਰਨੈੱਟ ਨਾਲ ਜੁੜੋ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    hi: 'कदमों के बाद असली शबद आते हैं, पंक्ति-पंक्ति करके। इस समय ये नहीं मिल सकते। इंटरनेट से जुड़ें, फिर दोबारा कोशिश करें।',
  },
  'After the steps come real shabads, line by line. They appear here once their notes have been worked out from recordings in the Library.': {
    pa: 'ਕਦਮਾਂ ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਪੰਕਤੀ-ਪੰਕਤੀ ਕਰਕੇ। ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ ਸੁਰ ਕੱਢੇ ਜਾਣ ਤੇ ਇਹ ਇੱਥੇ ਆ ਜਾਣਗੇ।',
    hi: 'कदमों के बाद असली शबद आते हैं, पंक्ति-पंक्ति करके। लाइब्रेरी की रिकॉर्डिंग से सुर निकाले जाने पर ये यहाँ आ जाएँगे।',
  },
  'After the steps come real shabads, one at a time. Until they are added, play the daily plan of the last chapter and listen closely to kirtan.': {
    pa: 'ਕਦਮਾਂ ਤੋਂ ਬਾਅਦ ਅਸਲ ਸ਼ਬਦ ਆਉਂਦੇ ਹਨ, ਇੱਕ-ਇੱਕ ਕਰਕੇ। ਜਦੋਂ ਤੱਕ ਇਹ ਜੋੜੇ ਨਹੀਂ ਜਾਂਦੇ, ਆਖ਼ਰੀ ਅਧਿਆਇ ਦਾ ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਕਰੋ ਅਤੇ ਕੀਰਤਨ ਧਿਆਨ ਨਾਲ ਸੁਣੋ।',
    hi: 'कदमों के बाद असली शबद आते हैं, एक-एक करके। जब तक ये जोड़े नहीं जाते, आख़िरी अध्याय का रोज़ का अभ्यास करें और कीर्तन ध्यान से सुनें।',
  },
  'More practice': { pa: 'ਹੋਰ ਅਭਿਆਸ', hi: 'और अभ्यास' },
  'Exercises, games, music words and settings': { pa: 'ਅਭਿਆਸ, ਖੇਡਾਂ, ਸੰਗੀਤ ਦੇ ਸ਼ਬਦ ਅਤੇ ਸੈਟਿੰਗਾਂ', hi: 'अभ्यास, खेल, संगीत के शब्द और सेटिंग्स' },
  'For quick fingers: 15 levels, and the next key always glows': { pa: 'ਤੇਜ਼ ਉਂਗਲਾਂ ਲਈ: 15 ਪੱਧਰ, ਅਤੇ ਅਗਲੀ ਕੁੰਜੀ ਹਮੇਸ਼ਾ ਚਮਕਦੀ ਹੈ', hi: 'तेज़ उँगलियों के लिए: 15 स्तर, और अगली कुंजी हमेशा चमकती है' },
  'A few minutes every day, chosen for you': { pa: 'ਹਰ ਰੋਜ਼ ਕੁਝ ਮਿੰਟ, ਤੁਹਾਡੇ ਲਈ ਚੁਣੇ ਹੋਏ', hi: 'हर दिन कुछ मिनट, आपके लिए चुने हुए' },
  'Short pieces for the fingers and the ear: {n} to choose from': { pa: 'ਉਂਗਲਾਂ ਅਤੇ ਕੰਨ ਲਈ ਛੋਟੀਆਂ ਰਚਨਾਵਾਂ: ਚੁਣਨ ਲਈ {n}', hi: 'उँगलियों और कान के लिए छोटी रचनाएँ: चुनने के लिए {n}' },
  'A game, once you know the keys: press each key as its note lands': { pa: 'ਇੱਕ ਖੇਡ, ਜਦੋਂ ਕੁੰਜੀਆਂ ਪਛਾਣ ਲਵੋ: ਸੁਰ ਦੇ ਪਹੁੰਚਦੇ ਹੀ ਉਸ ਦੀ ਕੁੰਜੀ ਦਬਾਓ', hi: 'एक खेल, जब कुंजियाँ पहचान लें: सुर के पहुँचते ही उसकी कुंजी दबाएँ' },
  'For singing: a steady Sa under your voice, and a check of your note': { pa: 'ਗਾਉਣ ਲਈ: ਤੁਹਾਡੀ ਆਵਾਜ਼ ਦੇ ਹੇਠਾਂ ਟਿਕਿਆ ਹੋਇਆ ਸਾ, ਅਤੇ ਤੁਹਾਡੇ ਸੁਰ ਦੀ ਜਾਂਚ', hi: 'गाने के लिए: आपकी आवाज़ के नीचे टिका हुआ सा, और आपके सुर की जाँच' },
  'When a music word is new to you': { pa: 'ਜਦੋਂ ਸੰਗੀਤ ਦਾ ਕੋਈ ਸ਼ਬਦ ਤੁਹਾਡੇ ਲਈ ਨਵਾਂ ਹੋਵੇ', hi: 'जब संगीत का कोई शब्द आपके लिए नया हो' },
  'When you want to read the written notes': { pa: 'ਜਦੋਂ ਤੁਸੀਂ ਲਿਖੇ ਹੋਏ ਸੁਰ ਪੜ੍ਹਨੇ ਚਾਹੋ', hi: 'जब आप लिखे हुए सुर पढ़ना चाहें' },
  'From your first note toward kirtan': { pa: 'ਆਪਣੇ ਪਹਿਲੇ ਸੁਰ ਤੋਂ ਕੀਰਤਨ ਵੱਲ', hi: 'अपने पहले सुर से कीर्तन की ओर' },
  'From your first note to simple tunes': { pa: 'ਆਪਣੇ ਪਹਿਲੇ ਸੁਰ ਤੋਂ ਸੌਖੀਆਂ ਧੁਨਾਂ ਤੱਕ', hi: 'अपने पहले सुर से सरल धुनों तक' },
  [`{n} of {total} steps done. ${PACE}`]: { pa: `{total} ਵਿੱਚੋਂ {n} ਕਦਮ ਪੂਰੇ ਹੋਏ। ${PACE_PA}`, hi: `{total} में से {n} कदम पूरे हुए। ${PACE_HI}` },
  [`Never played before? Start with step 1. ${PACE}`]: { pa: `ਪਹਿਲਾਂ ਕਦੇ ਨਹੀਂ ਵਜਾਇਆ? ਕਦਮ 1 ਤੋਂ ਸ਼ੁਰੂ ਕਰੋ। ${PACE_PA}`, hi: `पहले कभी नहीं बजाया? कदम 1 से शुरू करें। ${PACE_HI}` },
  '{n} day of practice in a row': { pa: 'ਲਗਾਤਾਰ {n} ਦਿਨ ਅਭਿਆਸ', hi: 'लगातार {n} दिन अभ्यास' },
  '{n} days of practice in a row': { pa: 'ਲਗਾਤਾਰ {n} ਦਿਨ ਅਭਿਆਸ', hi: 'लगातार {n} दिन अभ्यास' },
  '. One missed day was forgiven. Two in a row end the streak.': { pa: '। ਇੱਕ ਖੁੰਝਿਆ ਦਿਨ ਮਾਫ਼ ਕੀਤਾ ਗਿਆ। ਲਗਾਤਾਰ ਦੋ ਦਿਨ ਖੁੰਝਣ ਨਾਲ ਲੜੀ ਟੁੱਟਦੀ ਹੈ।', hi: '। एक छूटा दिन माफ़ किया गया। लगातार दो दिन छूटने पर कड़ी टूटती है।' },
  'Play the harmonium': { pa: 'ਹਾਰਮੋਨੀਅਮ ਵਜਾਓ', hi: 'हारमोनियम बजाएँ' },
  'Start here': { pa: 'ਇੱਥੋਂ ਸ਼ੁਰੂ ਕਰੋ', hi: 'यहाँ से शुरू करें' },
  'Chapter done': { pa: 'ਅਧਿਆਇ ਪੂਰਾ', hi: 'अध्याय पूरा' },
  'Step {n}, {title}. {state}': { pa: 'ਕਦਮ {n}, {title}। {state}', hi: 'कदम {n}, {title}। {state}' },
  'Done.': { pa: 'ਪੂਰਾ ਹੋਇਆ।', hi: 'पूरा हुआ।' },
  'Open.': { pa: 'ਖੁੱਲ੍ਹਾ ਹੈ।', hi: 'खुला है।' },
  'Locked: opens after the step before it.': { pa: 'ਬੰਦ: ਪਹਿਲੇ ਕਦਮ ਤੋਂ ਬਾਅਦ ਖੁੱਲ੍ਹੇਗਾ।', hi: 'बंद: पिछले कदम के बाद खुलेगा।' },
  'Extra practice for {code}: {n} pieces': { pa: '{code} ਲਈ ਵਾਧੂ ਅਭਿਆਸ: {n} ਰਚਨਾਵਾਂ', hi: '{code} के लिए अतिरिक्त अभ्यास: {n} रचनाएँ' },
  'Extra practice ({n})': { pa: 'ਵਾਧੂ ਅਭਿਆਸ ({n})', hi: 'अतिरिक्त अभ्यास ({n})' },
  'Shabads': { pa: 'ਸ਼ਬਦ', hi: 'शबद' },
  'Open the shabads': { pa: 'ਸ਼ਬਦ ਖੋਲ੍ਹੋ', hi: 'शबद खोलें' },
  'What comes next: shabads': { pa: 'ਅੱਗੇ ਕੀ ਹੈ: ਸ਼ਬਦ', hi: 'आगे क्या है: शबद' },
  'Practice': { pa: 'ਅਭਿਆਸ', hi: 'अभ्यास' },
  'Play freely': { pa: 'ਆਪਣੀ ਮਰਜ਼ੀ ਨਾਲ ਵਜਾਓ', hi: 'अपनी मर्ज़ी से बजाएँ' },
  'Keys, drone, metronome and recording': { pa: 'ਕੁੰਜੀਆਂ, ਡਰੋਨ, ਮੈਟਰੋਨੋਮ ਅਤੇ ਰਿਕਾਰਡਿੰਗ', hi: 'कुंजियाँ, ड्रोन, मेट्रोनोम और रिकॉर्डिंग' },
  'Exercises and practice melodies': { pa: 'ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਦੀਆਂ ਧੁਨਾਂ', hi: 'अभ्यास और अभ्यास की धुनें' },
  'Exercises and tunes': { pa: 'ਅਭਿਆਸ ਅਤੇ ਧੁਨਾਂ', hi: 'अभ्यास और धुनें' },
  'Notation key': { pa: 'ਸੰਕੇਤਾਂ ਦੀ ਕੁੰਜੀ', hi: 'संकेतों की कुंजी' },
  'Words': { pa: 'ਸ਼ਬਦਾਵਲੀ', hi: 'शब्दावली' },
  'Practice what I missed': { pa: 'ਜੋ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ', hi: 'जो छूटा उसका अभ्यास' },
  '{n} note to practise': { pa: '{n} ਸੁਰ ਦਾ ਅਭਿਆਸ ਕਰਨਾ ਹੈ', hi: '{n} सुर का अभ्यास करना है' },
  '{n} notes to practise': { pa: '{n} ਸੁਰਾਂ ਦਾ ਅਭਿਆਸ ਕਰਨਾ ਹੈ', hi: '{n} सुरों का अभ्यास करना है' },
  'Notes that needed a hint': { pa: 'ਉਹ ਸੁਰ ਜਿਨ੍ਹਾਂ ਲਈ ਸੰਕੇਤ ਚਾਹੀਦਾ ਸੀ', hi: 'वे सुर जिनके लिए संकेत चाहिए था' },
  'Settings': { pa: 'ਸੈਟਿੰਗਾਂ', hi: 'सेटिंग्स' },
  'Learner: {age}. {action}': { pa: 'ਸਿੱਖਣ ਵਾਲਾ: {age}। {action}', hi: 'सीखने वाला: {age}। {action}' },
  'Learner': { pa: 'ਸਿੱਖਣ ਵਾਲਾ', hi: 'सीखने वाला' },
  '{age} (shared with Learn Gurmukhi / Punjabi)': { pa: '{age} (ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ ਨਾਲ ਸਾਂਝਾ)', hi: '{age} (गुरमुखी / पंजाबी सीखें के साथ साझा)' },
  'Close': { pa: 'ਬੰਦ ਕਰੋ', hi: 'बंद करें' },
  'Change': { pa: 'ਬਦਲੋ', hi: 'बदलें' },
  'Clear all Learn Harmonium progress on this phone? The steps, the 30 days, the tutor levels, the missed notes and the best scores all go back to the start. Your recordings and settings are kept.': {
    pa: 'ਇਸ ਫ਼ੋਨ ਤੋਂ ਹਾਰਮੋਨੀਅਮ ਸਿੱਖਣ ਦੀ ਸਾਰੀ ਤਰੱਕੀ ਮਿਟਾਉਣੀ ਹੈ? ਕਦਮ, 30 ਦਿਨ, ਟਿਊਟਰ ਦੇ ਪੱਧਰ, ਖੁੰਝੇ ਸੁਰ ਅਤੇ ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ, ਸਭ ਮੁੜ ਸ਼ੁਰੂ ਤੋਂ ਹੋਣਗੇ। ਤੁਹਾਡੀਆਂ ਰਿਕਾਰਡਿੰਗਾਂ ਅਤੇ ਸੈਟਿੰਗਾਂ ਰਹਿਣਗੀਆਂ।',
    hi: 'इस फ़ोन से हारमोनियम सीखने की सारी प्रगति मिटानी है? कदम, 30 दिन, ट्यूटर के स्तर, छूटे सुर और सबसे अच्छे अंक, सब फिर शुरू से होंगे। आपकी रिकॉर्डिंग और सेटिंग्स बनी रहेंगी।',
  },
  'Clear progress': { pa: 'ਤਰੱਕੀ ਮਿਟਾਓ', hi: 'प्रगति मिटाएँ' },
  'Keep it': { pa: 'ਰਹਿਣ ਦਿਓ', hi: 'रहने दें' },
  'Clear my progress': { pa: 'ਮੇਰੀ ਤਰੱਕੀ ਮਿਟਾਓ', hi: 'मेरी प्रगति मिटाएँ' },
  'The sounds are made by the app (synthesised), not recorded from a real harmonium.': { pa: 'ਆਵਾਜ਼ਾਂ ਐਪ ਨੇ ਆਪ ਬਣਾਈਆਂ ਹਨ (ਕਿਰਤਮ), ਕਿਸੇ ਅਸਲ ਹਾਰਮੋਨੀਅਮ ਤੋਂ ਰਿਕਾਰਡ ਨਹੀਂ ਕੀਤੀਆਂ।', hi: 'आवाज़ें ऐप ने खुद बनाई हैं (कृत्रिम), किसी असली हारमोनियम से रिकॉर्ड नहीं की गईं।' },
  'All lessons, exercises and practice melodies were written for Sangat Saathi; none of them is a shabad.': { pa: 'ਸਾਰੇ ਸਬਕ, ਅਭਿਆਸ ਅਤੇ ਅਭਿਆਸ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੇ ਗਏ ਹਨ; ਇਨ੍ਹਾਂ ਵਿੱਚੋਂ ਕੋਈ ਵੀ ਸ਼ਬਦ ਨਹੀਂ ਹੈ।', hi: 'सभी पाठ, अभ्यास और अभ्यास धुनें संगत साथी के लिए लिखे गए हैं; इनमें से कोई भी शबद नहीं है।' },
  'All lessons and tunes were written for Sangat Saathi.': { pa: 'ਸਾਰੇ ਸਬਕ ਅਤੇ ਧੁਨਾਂ ਸੰਗਤ ਸਾਥੀ ਲਈ ਲਿਖੀਆਂ ਗਈਆਂ ਹਨ।', hi: 'सभी पाठ और धुनें संगत साथी के लिए लिखी गई हैं।' },
  'The shabads are taught from real recordings in the Library.': { pa: 'ਸ਼ਬਦ ਲਾਇਬ੍ਰੇਰੀ ਦੀਆਂ ਅਸਲ ਰਿਕਾਰਡਿੰਗਾਂ ਤੋਂ ਸਿਖਾਏ ਜਾਂਦੇ ਹਨ।', hi: 'शबद लाइब्रेरी की असली रिकॉर्डिंगों से सिखाए जाते हैं।' },
  'Listen to me is optional: it uses the microphone only while it is on, works on this phone, and never records or sends anything.': {
    pa: '"ਮੈਨੂੰ ਸੁਣੋ" ਤੁਹਾਡੀ ਮਰਜ਼ੀ ਹੈ: ਇਹ ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਸਿਰਫ਼ ਚਾਲੂ ਹੋਣ ਵੇਲੇ ਵਰਤਦਾ ਹੈ, ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਹੀ ਚੱਲਦਾ ਹੈ, ਅਤੇ ਕੁਝ ਵੀ ਰਿਕਾਰਡ ਜਾਂ ਭੇਜਦਾ ਨਹੀਂ।',
    hi: '"मुझे सुनें" आपकी मर्ज़ी है: यह माइक्रोफ़ोन केवल चालू होने पर इस्तेमाल करता है, इसी फ़ोन पर चलता है, और कुछ भी रिकॉर्ड या भेजता नहीं।',
  },

  // ---------- the progress card, entries and reminder (src/harmhome/HomePanel.tsx) ----------
  'Your practice': { pa: 'ਤੁਹਾਡਾ ਅਭਿਆਸ', hi: 'आपका अभ्यास' },
  'Days of practice': { pa: 'ਅਭਿਆਸ ਦੇ ਦਿਨ', hi: 'अभ्यास के दिन' },
  'Time practised': { pa: 'ਅਭਿਆਸ ਦਾ ਸਮਾਂ', hi: 'अभ्यास का समय' },
  'This week: {time}': { pa: 'ਇਸ ਹਫ਼ਤੇ: {time}', hi: 'इस सप्ताह: {time}' },
  'Practice streak': { pa: 'ਲਗਾਤਾਰ ਅਭਿਆਸ', hi: 'लगातार अभ्यास' },
  'One missed day was forgiven. Two in a row end the streak.': { pa: 'ਇੱਕ ਖੁੰਝਿਆ ਦਿਨ ਮਾਫ਼ ਕੀਤਾ ਗਿਆ। ਲਗਾਤਾਰ ਦੋ ਦਿਨ ਖੁੰਝਣ ਨਾਲ ਲੜੀ ਟੁੱਟਦੀ ਹੈ।', hi: 'एक छूटा दिन माफ़ किया गया। लगातार दो दिन छूटने पर कड़ी टूटती है।' },
  'Best game score': { pa: 'ਖੇਡ ਦਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ', hi: 'खेल का सबसे अच्छा स्कोर' },
  'No game played yet': { pa: 'ਹਾਲੇ ਕੋਈ ਖੇਡ ਨਹੀਂ ਖੇਡੀ', hi: 'अभी तक कोई खेल नहीं खेला' },
  '{n} day': { pa: '{n} ਦਿਨ', hi: '{n} दिन' },
  '{n} days': { pa: '{n} ਦਿਨ', hi: '{n} दिन' },
  'None yet': { pa: 'ਹਾਲੇ ਕੋਈ ਨਹੀਂ', hi: 'अभी कोई नहीं' },
  'Less than a minute': { pa: 'ਇੱਕ ਮਿੰਟ ਤੋਂ ਘੱਟ', hi: 'एक मिनट से कम' },
  '{m} min': { pa: '{m} ਮਿੰਟ', hi: '{m} मिनट' },
  '{h} h {m} min': { pa: '{h} ਘੰਟੇ {m} ਮਿੰਟ', hi: '{h} घंटे {m} मिनट' },
  'Your time and best score are kept on this phone only. Your days of practice are too, unless you save online. The time counts while a harmonium screen is open.': { pa: 'ਤੁਹਾਡਾ ਸਮਾਂ ਅਤੇ ਸਭ ਤੋਂ ਵਧੀਆ ਅੰਕ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਰਹਿੰਦੇ ਹਨ। ਅਭਿਆਸ ਦੇ ਦਿਨ ਵੀ, ਜਦੋਂ ਤੱਕ ਤੁਸੀਂ ਆਨਲਾਈਨ ਨਾ ਸੰਭਾਲੋ। ਸਮਾਂ ਉਦੋਂ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ ਜਦੋਂ ਹਾਰਮੋਨੀਅਮ ਦਾ ਕੋਈ ਪੰਨਾ ਖੁੱਲ੍ਹਾ ਹੋਵੇ।', hi: 'आपका समय और सबसे अच्छे अंक केवल इसी फ़ोन में रहते हैं। अभ्यास के दिन भी, जब तक आप ऑनलाइन न सहेजें। समय तब गिना जाता है जब हारमोनियम का कोई पन्ना खुला हो।' },
  'A tip for now': { pa: 'ਹੁਣ ਲਈ ਇੱਕ ਸੁਝਾਅ', hi: 'अभी के लिए एक सुझाव' },
  'More ways to practise': { pa: 'ਅਭਿਆਸ ਦੇ ਹੋਰ ਤਰੀਕੇ', hi: 'अभ्यास के और तरीके' },
  '30-day course': { pa: '30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ', hi: '30 दिन का कोर्स' },
  'One short lesson a day, one after the other': { pa: 'ਰੋਜ਼ ਇੱਕ ਛੋਟਾ ਸਬਕ, ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ', hi: 'रोज़ एक छोटा पाठ, एक के बाद एक' },
  'Guided play': { pa: 'ਸੇਧ ਨਾਲ ਵਜਾਉਣਾ', hi: 'मार्गदर्शन के साथ बजाना' },
  'The keys light up and you follow, at a speed you choose': { pa: 'ਕੁੰਜੀਆਂ ਜਗਦੀਆਂ ਹਨ ਅਤੇ ਤੁਸੀਂ ਆਪਣੀ ਚੁਣੀ ਰਫ਼ਤਾਰ ਨਾਲ ਪਿੱਛੇ-ਪਿੱਛੇ ਵਜਾਉਂਦੇ ਹੋ', hi: 'कुंजियाँ जगमगाती हैं और आप अपनी चुनी गति से पीछे-पीछे बजाते हैं' },
  'Drone and practice': { pa: 'ਡਰੋਨ ਅਤੇ ਅਭਿਆਸ', hi: 'ड्रोन और अभ्यास' },
  'Practise patterns over a steady Sa drone': { pa: 'ਸਾ ਦੇ ਇੱਕ ਸਥਿਰ ਡਰੋਨ ਉੱਤੇ ਪੈਟਰਨ ਦਾ ਅਭਿਆਸ ਕਰੋ', hi: 'सा के एक स्थिर ड्रोन पर पैटर्न का अभ्यास करें' },
  'Falling notes': { pa: 'ਡਿੱਗਦੇ ਸੁਰ', hi: 'गिरते सुर' },
  'Press each note on the beat and beat your best score': { pa: 'ਹਰ ਸੁਰ ਤਾਲ ਉੱਤੇ ਦਬਾਓ ਅਤੇ ਆਪਣਾ ਸਭ ਤੋਂ ਵਧੀਆ ਸਕੋਰ ਪਾਰ ਕਰੋ', hi: 'हर सुर ताल पर दबाएँ और अपना सबसे अच्छा स्कोर पार करें' },
  'Daily practice reminder': { pa: 'ਰੋਜ਼ਾਨਾ ਅਭਿਆਸ ਦੀ ਯਾਦ', hi: 'रोज़ाना अभ्यास की याद' },
  'Remind me to practise every day': { pa: 'ਮੈਨੂੰ ਹਰ ਰੋਜ਼ ਅਭਿਆਸ ਕਰਨ ਦੀ ਯਾਦ ਕਰਵਾਓ', hi: 'मुझे हर दिन अभ्यास करने की याद दिलाएँ' },
  'Reminder time': { pa: 'ਯਾਦ ਦਾ ਸਮਾਂ', hi: 'याद का समय' },
  'Reminders reach you only in the Sangat Saathi app on your phone. A web page cannot send one while it is closed.': { pa: 'ਯਾਦ-ਦਹਾਨੀਆਂ ਤੁਹਾਨੂੰ ਸਿਰਫ਼ ਤੁਹਾਡੇ ਫ਼ੋਨ ਦੀ ਸੰਗਤ ਸਾਥੀ ਐਪ ਵਿੱਚ ਮਿਲਦੀਆਂ ਹਨ। ਵੈੱਬ ਪੰਨਾ ਬੰਦ ਹੋਵੇ ਤਾਂ ਯਾਦ ਨਹੀਂ ਭੇਜ ਸਕਦਾ।', hi: 'याद-दिहानियाँ आपको केवल आपके फ़ोन के संगत साथी ऐप में मिलती हैं। वेब पेज बंद हो तो याद नहीं भेज सकता।' },
  "Notifications are off for this app, so the reminder could not be set. Turn them on in your phone's settings, then try again.": { pa: 'ਇਸ ਐਪ ਲਈ ਸੂਚਨਾਵਾਂ ਬੰਦ ਹਨ, ਇਸ ਲਈ ਯਾਦ ਨਹੀਂ ਲਗਾਈ ਜਾ ਸਕੀ। ਆਪਣੇ ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਇਨ੍ਹਾਂ ਨੂੰ ਚਾਲੂ ਕਰੋ, ਫਿਰ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।', hi: 'इस ऐप के लिए सूचनाएँ बंद हैं, इसलिए याद नहीं लगाई जा सकी। अपने फ़ोन की सेटिंग्स में इन्हें चालू करें, फिर दोबारा कोशिश करें।' },
  'Time to practise the harmonium': { pa: 'ਹਾਰਮੋਨੀਅਮ ਦੇ ਅਭਿਆਸ ਦਾ ਸਮਾਂ', hi: 'हारमोनियम के अभ्यास का समय' },
  'A few quiet minutes is enough. Little and often works best.': { pa: 'ਕੁਝ ਸ਼ਾਂਤ ਮਿੰਟ ਹੀ ਕਾਫ਼ੀ ਹਨ। ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ।', hi: 'कुछ शांत मिनट ही काफ़ी हैं। थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है।' },

  // ---------- tutor tips (src/harmhome/logic.ts) ----------
  'Look at each part first, then touch it. There is no hurry.': { pa: 'ਪਹਿਲਾਂ ਹਰ ਹਿੱਸੇ ਨੂੰ ਵੇਖੋ, ਫਿਰ ਛੂਹੋ। ਕੋਈ ਕਾਹਲੀ ਨਹੀਂ।', hi: 'पहले हर हिस्से को देखें, फिर छुएँ। कोई जल्दी नहीं।' },
  'Keep each stroke of the bellows long and even. Short jerky strokes make the sound uneven.': { pa: 'ਧੌਂਕਣੀ ਦਾ ਹਰ ਝੋਂਕਾ ਲੰਮਾ ਅਤੇ ਇੱਕੋ ਜਿਹਾ ਰੱਖੋ। ਛੋਟੇ ਝਟਕਿਆਂ ਨਾਲ ਆਵਾਜ਼ ਅਸਾਵੀਂ ਹੋ ਜਾਂਦੀ ਹੈ।', hi: 'धौंकनी का हर झोंका लंबा और एक-सा रखें। छोटे झटकों से आवाज़ असमान हो जाती है।' },
  'Sa is the white key just left of the group of two black keys. Press it again and again until your finger finds it without looking.': { pa: 'ਸਾ ਦੋ ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੇ ਜੋੜੇ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਵਾਲੀ ਚਿੱਟੀ ਕੁੰਜੀ ਹੈ। ਇਸ ਨੂੰ ਵਾਰ-ਵਾਰ ਦਬਾਓ, ਜਦੋਂ ਤੱਕ ਤੁਹਾਡੀ ਉਂਗਲ ਬਿਨਾਂ ਵੇਖੇ ਇਸ ਨੂੰ ਲੱਭ ਨਾ ਲਵੇ।', hi: 'सा दो काली कुंजियों के जोड़े के ठीक बाईं ओर वाली सफ़ेद कुंजी है। इसे बार-बार दबाएँ, जब तक आपकी उँगली बिना देखे इसे ढूँढ़ न ले।' },
  'Say each note out loud as you press it: Sa, Re, Ga. Saying and pressing together helps you remember.': { pa: 'ਹਰ ਸੁਰ ਨੂੰ ਦਬਾਉਂਦੇ ਸਮੇਂ ਉੱਚੀ ਬੋਲੋ: ਸਾ, ਰੇ, ਗਾ। ਬੋਲਣ ਅਤੇ ਦਬਾਉਣ ਨਾਲ ਇਕੱਠੇ ਯਾਦ ਰੱਖਣਾ ਸੌਖਾ ਹੁੰਦਾ ਹੈ।', hi: 'हर सुर को दबाते समय ज़ोर से बोलें: सा, रे, ग। बोलने और दबाने से एक साथ याद रखना आसान होता है।' },
  'A komal note is the black key just before its white key. Tivra Ma is the black key just after Ma.': { pa: 'ਕੋਮਲ ਸੁਰ ਆਪਣੀ ਚਿੱਟੀ ਕੁੰਜੀ ਤੋਂ ਠੀਕ ਪਹਿਲਾਂ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ। ਤੀਵਰ ਮਾ, ਮਾ ਤੋਂ ਠੀਕ ਬਾਅਦ ਵਾਲੀ ਕਾਲੀ ਕੁੰਜੀ ਹੈ।', hi: 'कोमल सुर अपनी सफ़ेद कुंजी से ठीक पहले की काली कुंजी है। तीव्र म, म के ठीक बाद की काली कुंजी है।' },
  'Going up (aroh) and coming down (avroh) should sound equally even. Count a steady beat in your head.': { pa: 'ਚੜ੍ਹਦੇ (ਆਰੋਹ) ਅਤੇ ਉਤਰਦੇ (ਅਵਰੋਹ) ਸਮੇਂ ਆਵਾਜ਼ ਇੱਕੋ ਜਿੰਨੀ ਸਾਵੀਂ ਹੋਣੀ ਚਾਹੀਦੀ ਹੈ। ਮਨ ਵਿੱਚ ਇੱਕ ਸਥਿਰ ਤਾਲ ਗਿਣੋ।', hi: 'ऊपर जाते (आरोह) और नीचे आते (अवरोह) समय आवाज़ एक-जैसी सधी होनी चाहिए। मन में एक स्थिर ताल गिनें।' },
  'One finger for each key: thumb is 1, little finger is 5. Move your whole hand only at the end of a pattern.': { pa: 'ਹਰ ਕੁੰਜੀ ਲਈ ਇੱਕ ਉਂਗਲ: ਅੰਗੂਠਾ 1 ਹੈ, ਛੋਟੀ ਉਂਗਲ 5 ਹੈ। ਪੂਰਾ ਹੱਥ ਸਿਰਫ਼ ਪੈਟਰਨ ਦੇ ਅੰਤ ਵਿੱਚ ਹਿਲਾਓ।', hi: 'हर कुंजी के लिए एक उँगली: अँगूठा 1 है, सबसे छोटी उँगली 5 है। पूरा हाथ केवल पैटर्न के अंत में हिलाएँ।' },
  'Listen to the drone first. When your note matches Sa it sounds calm and still.': { pa: 'ਪਹਿਲਾਂ ਡਰੋਨ ਨੂੰ ਸੁਣੋ। ਜਦੋਂ ਤੁਹਾਡਾ ਸੁਰ ਸਾ ਨਾਲ ਮਿਲਦਾ ਹੈ ਤਾਂ ਆਵਾਜ਼ ਸ਼ਾਂਤ ਅਤੇ ਠਹਿਰੀ ਹੋਈ ਲੱਗਦੀ ਹੈ।', hi: 'पहले ड्रोन को सुनें। जब आपका सुर सा से मिलता है तो आवाज़ शांत और ठहरी हुई लगती है।' },
  'Count out loud: 1 2 3 4. A slow, steady beat is better than a fast, uneven one.': { pa: 'ਉੱਚੀ ਗਿਣੋ: 1 2 3 4। ਹੌਲੀ ਅਤੇ ਸਥਿਰ ਤਾਲ, ਤੇਜ਼ ਪਰ ਅਸਾਵੀਂ ਤਾਲ ਨਾਲੋਂ ਚੰਗੀ ਹੈ।', hi: 'ज़ोर से गिनें: 1 2 3 4। धीमी और स्थिर ताल, तेज़ पर असमान ताल से बेहतर है।' },
  'Read one note at a time, and look ahead to the next while you press the one you are on.': { pa: 'ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਸੁਰ ਪੜ੍ਹੋ, ਅਤੇ ਮੌਜੂਦਾ ਸੁਰ ਦਬਾਉਂਦੇ ਸਮੇਂ ਅਗਲੇ ਸੁਰ ਵੱਲ ਵੇਖ ਲਵੋ।', hi: 'एक बार में एक सुर पढ़ें, और जिस सुर पर हैं उसे दबाते समय अगले सुर पर नज़र रखें।' },
  'Keep your hands going on every beat of the taal, even where the keys are quiet.': { pa: 'ਤਾਲ ਦੀ ਹਰ ਮਾਤਰਾ ਉੱਤੇ ਆਪਣੇ ਹੱਥ ਚਲਦੇ ਰੱਖੋ, ਭਾਵੇਂ ਕੁੰਜੀਆਂ ਚੁੱਪ ਹੋਣ।', hi: 'ताल की हर मात्रा पर अपने हाथ चलते रखें, चाहे कुंजियाँ चुप हों।' },
  'Find a Sa that is comfortable for your own voice: sing it low and easy, then set the Sa selector to match.': { pa: 'ਆਪਣੀ ਆਵਾਜ਼ ਲਈ ਸੌਖਾ ਸਾ ਲੱਭੋ: ਇਸ ਨੂੰ ਹੌਲੀ ਅਤੇ ਸੌਖੇ ਢੰਗ ਨਾਲ ਗਾਓ, ਫਿਰ ਸਾ ਚੁਣਨ ਵਾਲੇ ਨੂੰ ਉਸੇ ਅਨੁਸਾਰ ਕਰੋ।', hi: 'अपनी आवाज़ के लिए आरामदायक सा ढूँढें: इसे धीमे और आराम से गाएँ, फिर सा चुनने वाले को उसी के अनुसार रखें।' },
  'A few minutes of the same riyaz every day, played slowly, is worth more than one long hour.': { pa: 'ਹਰ ਰੋਜ਼ ਕੁਝ ਮਿੰਟ ਉਹੀ ਰਿਆਜ਼, ਹੌਲੀ ਵਜਾ ਕੇ, ਇੱਕ ਲੰਮੇ ਘੰਟੇ ਨਾਲੋਂ ਵੱਧ ਕੀਮਤੀ ਹੈ।', hi: 'हर दिन कुछ मिनट वही रियाज़, धीरे बजाकर, एक लंबे घंटे से अधिक मूल्यवान है।' },
  'Press with one finger at a time, and lift it fully before the next press.': { pa: 'ਇੱਕ ਵਾਰ ਵਿੱਚ ਇੱਕ ਉਂਗਲ ਨਾਲ ਦਬਾਓ, ਅਤੇ ਅਗਲੀ ਵਾਰ ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਇਸ ਨੂੰ ਪੂਰੀ ਤਰ੍ਹਾਂ ਚੁੱਕੋ।', hi: 'एक बार में एक उँगली से दबाएँ, और अगली बार दबाने से पहले उसे पूरी तरह उठाएँ।' },
  'The same note higher or lower: the black keys repeat in twos and threes, so Sa is always just left of a group of two.': { pa: 'ਉਹੀ ਸੁਰ ਉੱਚਾ ਜਾਂ ਨੀਵਾਂ: ਕਾਲੀਆਂ ਕੁੰਜੀਆਂ ਦੋ-ਦੋ ਅਤੇ ਤਿੰਨ-ਤਿੰਨ ਦੇ ਜੋੜਿਆਂ ਵਿੱਚ ਦੁਹਰਾਈਆਂ ਜਾਂਦੀਆਂ ਹਨ, ਇਸ ਲਈ ਸਾ ਹਮੇਸ਼ਾ ਦੋ ਦੇ ਜੋੜੇ ਦੇ ਬਿਲਕੁਲ ਖੱਬੇ ਪਾਸੇ ਹੁੰਦਾ ਹੈ।', hi: 'वही सुर ऊँचा या नीचा: काली कुंजियाँ दो और तीन के समूहों में दोहराई जाती हैं, इसलिए सा हमेशा दो के समूह के ठीक बाईं ओर होता है।' },
  'Give every note the same length, and make sure the last note rings as long as the first.': { pa: 'ਹਰ ਸੁਰ ਨੂੰ ਇੱਕੋ ਜਿੰਨੀ ਲੰਬਾਈ ਦਿਓ, ਅਤੇ ਧਿਆਨ ਰੱਖੋ ਕਿ ਆਖ਼ਰੀ ਸੁਰ ਵੀ ਪਹਿਲੇ ਜਿੰਨਾ ਹੀ ਵੱਜੇ।', hi: 'हर सुर को बराबर लंबाई दें, और ध्यान रखें कि आख़िरी सुर भी पहले जितना ही बजे।' },
  'An alankar is one small pattern moved up the scale. Play the first pattern slowly until it is even, then let the same shape climb.': { pa: 'ਅਲੰਕਾਰ ਇੱਕ ਛੋਟਾ ਪੈਟਰਨ ਹੈ ਜੋ ਸੁਰਾਂ ਦੀ ਪੌੜੀ ਉੱਤੇ ਚੜ੍ਹਦਾ ਜਾਂਦਾ ਹੈ। ਪਹਿਲਾ ਪੈਟਰਨ ਹੌਲੀ ਵਜਾਓ ਜਦੋਂ ਤੱਕ ਉਹ ਸਾਵਾਂ ਨਾ ਹੋ ਜਾਵੇ, ਫਿਰ ਉਸੇ ਰੂਪ ਨੂੰ ਉੱਪਰ ਚੜ੍ਹਨ ਦਿਓ।', hi: 'अलंकार एक छोटा पैटर्न है जो सुरों की सीढ़ी पर ऊपर चढ़ता जाता है। पहला पैटर्न तब तक धीमे बजाएँ जब तक वह सधा हुआ न हो जाए, फिर उसी आकार को ऊपर चढ़ने दें।' },
  'Read the whole line before you press. Each letter is a note, and a dash holds the note before it.': { pa: 'ਦਬਾਉਣ ਤੋਂ ਪਹਿਲਾਂ ਪੂਰੀ ਸਤਰ ਪੜ੍ਹੋ। ਹਰ ਅੱਖਰ ਇੱਕ ਸੁਰ ਹੈ, ਅਤੇ ਡੈਸ਼ ਪਿਛਲੇ ਸੁਰ ਨੂੰ ਰੋਕੀ ਰੱਖਦਾ ਹੈ।', hi: 'दबाने से पहले पूरी पंक्ति पढ़ें। हर अक्षर एक सुर है, और डैश पिछले सुर को रोके रखता है।' },
  'Tap the beat with your foot or hand before you start, and keep it the same all the way through.': { pa: 'ਸ਼ੁਰੂ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਪੈਰ ਜਾਂ ਹੱਥ ਨਾਲ ਤਾਲ ਦਿਓ, ਅਤੇ ਇਸ ਨੂੰ ਅੰਤ ਤੱਕ ਇੱਕੋ ਜਿਹਾ ਰੱਖੋ।', hi: 'शुरू करने से पहले पैर या हाथ से ताल दें, और उसे अंत तक एक-सा रखें।' },
  'Sing the note quietly first, then press the key and listen to check that they match.': { pa: 'ਪਹਿਲਾਂ ਸੁਰ ਨੂੰ ਹੌਲੀ ਗਾਓ, ਫਿਰ ਕੁੰਜੀ ਦਬਾਓ ਅਤੇ ਸੁਣ ਕੇ ਵੇਖੋ ਕਿ ਦੋਵੇਂ ਮਿਲਦੇ ਹਨ ਜਾਂ ਨਹੀਂ।', hi: 'पहले सुर को धीमे गाएँ, फिर कुंजी दबाएँ और सुनकर देखें कि दोनों मिलते हैं या नहीं।' },
  'Many slips are fine. Choose Learn: the light waits for you and there is no clock.': { pa: 'ਕਈ ਗ਼ਲਤੀਆਂ ਹੋਣਾ ਠੀਕ ਹੈ। "ਸਿੱਖੋ" ਚੁਣੋ: ਰੌਸ਼ਨੀ ਤੁਹਾਡੀ ਉਡੀਕ ਕਰਦੀ ਹੈ ਅਤੇ ਕੋਈ ਘੜੀ ਨਹੀਂ ਚੱਲਦੀ।', hi: 'कई गलतियाँ होना ठीक है। "सीखें" चुनें: रोशनी आपकी प्रतीक्षा करती है और कोई घड़ी नहीं चलती।' },
  'Hold one note against the drone and listen for the beating to slow down and disappear. That is when you are in tune with Sa.': { pa: 'ਡਰੋਨ ਦੇ ਨਾਲ ਇੱਕ ਸੁਰ ਟਿਕਾ ਕੇ ਰੱਖੋ ਅਤੇ ਸੁਣੋ ਕਿ ਥਰਥਰਾਹਟ ਹੌਲੀ ਹੋ ਕੇ ਮੁੱਕ ਜਾਵੇ। ਉਦੋਂ ਤੁਸੀਂ ਸਾ ਨਾਲ ਸੁਰ ਵਿੱਚ ਹੁੰਦੇ ਹੋ।', hi: 'ड्रोन के साथ एक सुर टिकाकर रखें और सुनें कि थरथराहट धीमी होकर ख़त्म हो जाए। तब आप सा के साथ सुर में होते हैं।' },
  'Aim to be steady, not fast. Press each note on the beat, and let the next beat come to you.': { pa: 'ਤੇਜ਼ ਨਹੀਂ, ਸਥਿਰ ਰਹਿਣ ਦਾ ਯਤਨ ਕਰੋ। ਹਰ ਸੁਰ ਤਾਲ ਉੱਤੇ ਦਬਾਓ, ਅਤੇ ਅਗਲੀ ਤਾਲ ਨੂੰ ਆਪਣੇ ਆਪ ਆਉਣ ਦਿਓ।', hi: 'तेज़ नहीं, स्थिर रहने का प्रयास करें। हर सुर ताल पर दबाएँ, और अगली ताल को अपने आप आने दें।' },
  '{name} ({octave}) is the note you have missed most, {count} times. Open Practice what I missed for a short round on it.': { pa: '{name} ({octave}) ਉਹ ਸੁਰ ਹੈ ਜੋ ਤੁਹਾਡੇ ਤੋਂ ਸਭ ਤੋਂ ਵੱਧ, {count} ਵਾਰ, ਖੁੰਝਿਆ ਹੈ। ਇਸ ਉੱਤੇ ਛੋਟੇ ਦੌਰ ਲਈ "ਜੋ ਖੁੰਝਿਆ ਉਸ ਦਾ ਅਭਿਆਸ" ਖੋਲ੍ਹੋ।', hi: '{name} ({octave}) वह सुर है जो आपसे सबसे ज़्यादा, {count} बार, छूटा है। उस पर छोटे दौर के लिए "जो छूटा उसका अभ्यास" खोलें।' },
  'A few quiet minutes today is enough. Little and often works best.': { pa: 'ਅੱਜ ਕੁਝ ਸ਼ਾਂਤ ਮਿੰਟ ਹੀ ਕਾਫ਼ੀ ਹਨ। ਥੋੜ੍ਹਾ-ਥੋੜ੍ਹਾ ਅਤੇ ਅਕਸਰ ਕਰਨਾ ਸਭ ਤੋਂ ਵਧੀਆ ਹੈ।', hi: 'आज कुछ शांत मिनट ही काफ़ी हैं। थोड़ा-थोड़ा और अक्सर करना सबसे अच्छा है।' },
  'low octave': { pa: 'ਨੀਵਾਂ ਸਪਤਕ', hi: 'निचला सप्तक' },
  'middle octave': { pa: 'ਵਿਚਕਾਰਲਾ ਸਪਤਕ', hi: 'मध्य सप्तक' },
  'high octave': { pa: 'ਉੱਚਾ ਸਪਤਕ', hi: 'ऊँचा सप्तक' },
  'top octave': { pa: 'ਸਭ ਤੋਂ ਉੱਚਾ ਸਪਤਕ', hi: 'सबसे ऊँचा सप्तक' },
};

export const HARM_KEYS = Object.keys(D);
export const HARM_TEXT = D;

/** The home's words for `en` in `lang`: English when the language is English, the switches are off, or no draft is written. */
export function harmText(lang: Lang, en: string, values?: Record<string, string | number>, enabled = true): string {
  return fillHoles(sayWord(enabled ? lang : 'en', en, (l, s) => D[s]?.[l as 'pa' | 'hi'] ?? s), values);
}
