// The 30-day course's screen words (feat_harm_course) in Punjabi (Gurmukhi) and Hindi. English is the key and stays in the
// code, so the course reads as written in English, and while feat_chrome_i18n is off. The lesson text itself is in days.ts.
// EVERY Punjabi and Hindi entry is a NEW DRAFT that no native reader has checked (WORKER-REPORT.md, TEACHER TO CHECK).
// Labels only: no Gurbani is written here.
import type { Lang } from '../onboarding/logic.ts';
import { fillHoles, sayWord } from '../words/own.ts';

const D: Record<string, { pa: string; hi: string }> = {
  '30-day harmonium course': { pa: '30 ਦਿਨਾਂ ਦਾ ਹਾਰਮੋਨੀਅਮ ਕੋਰਸ', hi: '30 दिन का हारमोनियम कोर्स' },
  '30-day course': { pa: '30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ', hi: '30 दिन का कोर्स' },
  'A few minutes a day, one short lesson at a time. Each day opens when the day before is finished. Your progress is saved on this phone and works without the internet.':
    { pa: 'ਰੋਜ਼ ਕੁਝ ਮਿੰਟ, ਇੱਕ ਵੇਲੇ ਇੱਕ ਛੋਟਾ ਪਾਠ। ਹਰ ਦਿਨ ਪਿਛਲੇ ਦਿਨ ਦੇ ਪੂਰਾ ਹੋਣ ਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ। ਤੁਹਾਡੀ ਪ੍ਰਗਤੀ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਸੰਭਾਲੀ ਜਾਂਦੀ ਹੈ ਅਤੇ ਇੰਟਰਨੈੱਟ ਬਿਨਾਂ ਚੱਲਦੀ ਹੈ।',
      hi: 'रोज़ कुछ मिनट, एक बार में एक छोटा पाठ। हर दिन पिछले दिन के पूरा होने पर खुलता है। आपकी प्रगति इस फ़ोन पर सहेजी जाती है और इंटरनेट के बिना चलती है।' },
  '{n} of 30 days done': { pa: '30 ਵਿੱਚੋਂ {n} ਦਿਨ ਪੂਰੇ', hi: '30 में से {n} दिन पूरे' },
  'Day {n}': { pa: 'ਦਿਨ {n}', hi: 'दिन {n}' },
  'Today': { pa: 'ਅੱਜ', hi: 'आज' },
  'Done': { pa: 'ਪੂਰਾ', hi: 'पूरा' },
  'Locked': { pa: 'ਬੰਦ', hi: 'बंद' },
  'Checkpoint': { pa: 'ਪੜਾਅ', hi: 'पड़ाव' },
  'Done on {date}': { pa: '{date} ਨੂੰ ਪੂਰਾ ਹੋਇਆ', hi: '{date} को पूरा हुआ' },
  'Opens when day {n} is finished': { pa: 'ਦਿਨ {n} ਪੂਰਾ ਹੋਣ ਤੇ ਖੁੱਲ੍ਹੇਗਾ', hi: 'दिन {n} पूरा होने पर खुलेगा' },
  'Start day {n}': { pa: 'ਦਿਨ {n} ਸ਼ੁਰੂ ਕਰੋ', hi: 'दिन {n} शुरू करें' },
  'Open day {n}': { pa: 'ਦਿਨ {n} ਖੋਲ੍ਹੋ', hi: 'दिन {n} खोलें' },
  'All 30 days are done. Well done. You can open any day again to practise.': { pa: 'ਸਾਰੇ 30 ਦਿਨ ਪੂਰੇ ਹੋ ਗਏ। ਸ਼ਾਬਾਸ਼। ਅਭਿਆਸ ਲਈ ਕੋਈ ਵੀ ਦਿਨ ਦੁਬਾਰਾ ਖੋਲ੍ਹ ਸਕਦੇ ਹੋ।', hi: 'सारे 30 दिन पूरे हो गए। शाबाश। अभ्यास के लिए कोई भी दिन दोबारा खोल सकते हैं।' },
  'What to do today': { pa: 'ਅੱਜ ਕੀ ਕਰਨਾ ਹੈ', hi: 'आज क्या करना है' },
  'A tip': { pa: 'ਇੱਕ ਸੁਝਾਅ', hi: 'एक सुझाव' },
  'Practice for this day': { pa: 'ਇਸ ਦਿਨ ਦਾ ਅਭਿਆਸ', hi: 'इस दिन का अभ्यास' },
  'Played through': { pa: 'ਪੂਰਾ ਵਜਾਇਆ', hi: 'पूरा बजाया' },
  'Not played through yet': { pa: 'ਅਜੇ ਪੂਰਾ ਨਹੀਂ ਵਜਾਇਆ', hi: 'अभी पूरा नहीं बजाया' },
  'Open the shabad page': { pa: 'ਸ਼ਬਦ ਦਾ ਪੰਨਾ ਖੋਲ੍ਹੋ', hi: 'शबद का पन्ना खोलें' },
  'Hear the ragi and read the words of the shabad': { pa: 'ਰਾਗੀ ਨੂੰ ਸੁਣੋ ਅਤੇ ਸ਼ਬਦ ਪੜ੍ਹੋ', hi: 'रागी को सुनें और शबद पढ़ें' },
  'No shabad tune guide is on this phone yet, so today\'s practice is an alankar. The shabad lines appear here by themselves once the tune guide has been fetched (this needs the internet once).':
    { pa: 'ਇਸ ਫ਼ੋਨ ਵਿੱਚ ਅਜੇ ਸ਼ਬਦ ਦੀ ਧੁਨ-ਸੇਧ ਨਹੀਂ ਹੈ, ਇਸ ਲਈ ਅੱਜ ਦਾ ਅਭਿਆਸ ਇੱਕ ਅਲੰਕਾਰ ਹੈ। ਧੁਨ-ਸੇਧ ਆ ਜਾਣ ਤੇ ਸ਼ਬਦ ਦੀਆਂ ਪੰਗਤੀਆਂ ਇੱਥੇ ਆਪਣੇ ਆਪ ਆ ਜਾਣਗੀਆਂ (ਇੱਕ ਵਾਰ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ)।',
      hi: 'इस फ़ोन में अभी शबद का धुन-निर्देश नहीं है, इसलिए आज का अभ्यास एक अलंकार है। धुन-निर्देश आ जाने पर शबद की पंक्तियाँ यहाँ अपने आप आ जाएँगी (एक बार इंटरनेट चाहिए)।' },
  'The notes were worked out by the app from a ragi\'s singing and are waiting for a teacher to check them.': { pa: 'ਇਹ ਸੁਰ ਐਪ ਨੇ ਰਾਗੀ ਦੇ ਗਾਇਨ ਤੋਂ ਕੱਢੇ ਹਨ ਅਤੇ ਅਧਿਆਪਕ ਦੀ ਜਾਂਚ ਦੀ ਉਡੀਕ ਵਿੱਚ ਹਨ।', hi: 'ये सुर ऐप ने रागी के गायन से निकाले हैं और शिक्षक की जाँच की प्रतीक्षा में हैं।' },
  'Read more in Start here': { pa: 'ਇੱਥੋਂ ਸ਼ੁਰੂ ਵਿੱਚ ਹੋਰ ਪੜ੍ਹੋ', hi: 'यहाँ से शुरू में और पढ़ें' },
  'Free play: keys, bellows, drone and metronome': { pa: 'ਖੁੱਲ੍ਹਾ ਵਜਾਉਣਾ: ਕੁੰਜੀਆਂ, ਧੌਂਕਣੀ, ਡਰੋਨ ਅਤੇ ਮੈਟਰੋਨੋਮ', hi: 'खुला वादन: कुंजियाँ, धौंकनी, ड्रोन और मेट्रोनोम' },
  'Open the practice screen': { pa: 'ਅਭਿਆਸ ਵਾਲੀ ਸਕ੍ਰੀਨ ਖੋਲ੍ਹੋ', hi: 'अभ्यास वाली स्क्रीन खोलें' },
  'I practised this': { pa: 'ਮੈਂ ਇਹ ਅਭਿਆਸ ਕੀਤਾ', hi: 'मैंने यह अभ्यास किया' },
  'Finish day {n}': { pa: 'ਦਿਨ {n} ਪੂਰਾ ਕਰੋ', hi: 'दिन {n} पूरा करें' },
  'Play every piece above through to finish this day.': { pa: 'ਇਹ ਦਿਨ ਪੂਰਾ ਕਰਨ ਲਈ ਉੱਪਰ ਦੇ ਸਾਰੇ ਟੁਕੜੇ ਪੂਰੇ ਵਜਾਓ।', hi: 'यह दिन पूरा करने के लिए ऊपर के सभी अभ्यास पूरे बजाएँ।' },
  'This day is finished.': { pa: 'ਇਹ ਦਿਨ ਪੂਰਾ ਹੋ ਗਿਆ।', hi: 'यह दिन पूरा हो गया।' },
  'Back to all days': { pa: 'ਸਾਰੇ ਦਿਨਾਂ ਤੇ ਵਾਪਸ', hi: 'सभी दिनों पर वापस' },
  'This day is not open yet. It opens when the day before is finished.': { pa: 'ਇਹ ਦਿਨ ਅਜੇ ਖੁੱਲ੍ਹਿਆ ਨਹੀਂ। ਇਹ ਪਿਛਲੇ ਦਿਨ ਦੇ ਪੂਰਾ ਹੋਣ ਤੇ ਖੁੱਲ੍ਹਦਾ ਹੈ।', hi: 'यह दिन अभी खुला नहीं है। यह पिछले दिन के पूरा होने पर खुलता है।' },
  'This day is not available.': { pa: 'ਇਹ ਦਿਨ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।', hi: 'यह दिन उपलब्ध नहीं है।' },
  'The 30-day course is not switched on.': { pa: '30 ਦਿਨਾਂ ਦਾ ਕੋਰਸ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: '30 दिन का कोर्स चालू नहीं है।' },
  'Start the course again': { pa: 'ਕੋਰਸ ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ', hi: 'कोर्स दोबारा शुरू करें' },
  'This clears the days you have finished, on this phone only. Your other harmonium progress stays.': { pa: 'ਇਹ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਤੁਹਾਡੇ ਪੂਰੇ ਕੀਤੇ ਦਿਨ ਮਿਟਾ ਦਿੰਦਾ ਹੈ। ਹਾਰਮੋਨੀਅਮ ਦੀ ਬਾਕੀ ਪ੍ਰਗਤੀ ਬਣੀ ਰਹਿੰਦੀ ਹੈ।', hi: 'यह सिर्फ़ इस फ़ोन पर आपके पूरे किए दिन मिटा देता है। हारमोनियम की बाकी प्रगति बनी रहती है।' },
  'Yes, start again': { pa: 'ਹਾਂ, ਦੁਬਾਰਾ ਸ਼ੁਰੂ ਕਰੋ', hi: 'हाँ, दोबारा शुरू करें' },
  'Keep my days': { pa: 'ਮੇਰੇ ਦਿਨ ਰੱਖੋ', hi: 'मेरे दिन रखें' },
  'Loading': { pa: 'ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ', hi: 'खुल रहा है' },
  '{a} of {b} days done': { pa: '{b} ਵਿੱਚੋਂ {a} ਦਿਨ ਪੂਰੇ', hi: '{b} में से {a} दिन पूरे' },
  'Day {n} today': { pa: 'ਅੱਜ ਦਿਨ {n}', hi: 'आज दिन {n}' },
  'Course finished': { pa: 'ਕੋਰਸ ਪੂਰਾ', hi: 'कोर्स पूरा' },
};

export const COURSE_KEYS = Object.keys(D);
export const COURSE_TEXT = D;

/** The course's words for `en` in `lang`: English when the language is English, the switch is off, or no draft is written. */
export function courseText(lang: Lang, en: string, values?: Record<string, string | number>, enabled = true): string {
  return fillHoles(sayWord(enabled ? lang : 'en', en, (l, s) => D[s]?.[l as 'pa' | 'hi'] ?? s), values);
}
