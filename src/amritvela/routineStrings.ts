// Amritvela routine (feat_amritvela_routine): its words in Punjabi (Gurmukhi) and Hindi. The English sentence is the key
// and stays in the code, so the screens read in English while feat_chrome_i18n is off or English is the app language.
// EVERY Punjabi and Hindi entry below is a NEW DRAFT that has NOT been read by a native speaker. The same drafts, with
// where each one shows, are in docs/NATIVE-CHECK-AMRITVELA-ROUTINE.csv for that check. Labels only: no Gurbani is
// written here; bani names come from src/data/nitnem.ts (BaniDB's own Gurmukhi names).
import type { Lang } from '@/onboarding/logic';

export const NEEDS_REVIEW = true;

const D: Record<string, { pa: string; hi: string }> = {
  'Amritvela routine': { pa: 'ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ', hi: 'अमृत वेले का नियम' },
  'My Amritvela Nitnem': { pa: 'ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨਿਤਨੇਮ', hi: 'मेरा अमृत वेले का नितनेम' },
  'Choose the banis of your morning Nitnem and their order, and a few minutes of simran if you wish. Start opens them one after another.': {
    pa: 'ਆਪਣੇ ਸਵੇਰ ਦੇ ਨਿਤਨੇਮ ਦੀਆਂ ਬਾਣੀਆਂ ਅਤੇ ਉਨ੍ਹਾਂ ਦੀ ਤਰਤੀਬ ਚੁਣੋ, ਚਾਹੋ ਤਾਂ ਕੁਝ ਮਿੰਟ ਸਿਮਰਨ ਵੀ। ਸ਼ੁਰੂ ਕਰੋ ਦਬਾਉਣ ਨਾਲ ਇਹ ਇੱਕ ਤੋਂ ਬਾਅਦ ਇੱਕ ਖੁੱਲ੍ਹਦੀਆਂ ਹਨ।',
    hi: 'अपने सुबह के नितनेम की बाणियाँ और उनका क्रम चुनें, चाहें तो कुछ मिनट सिमरन भी। शुरू करें दबाने पर ये एक के बाद एक खुलती हैं।' },
  '{done} of {total} done today': { pa: 'ਅੱਜ {total} ਵਿੱਚੋਂ {done} ਪੂਰੇ', hi: 'आज {total} में से {done} पूरे' },
  "Today's Amritvela is complete": { pa: 'ਅੱਜ ਦਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਪੂਰਾ ਹੋਇਆ', hi: 'आज का अमृत वेले का नियम पूरा हुआ' },
  'Start': { pa: 'ਸ਼ੁਰੂ ਕਰੋ', hi: 'शुरू करें' },
  'Resume': { pa: 'ਜਾਰੀ ਰੱਖੋ', hi: 'जारी रखें' },
  'Where you stopped': { pa: 'ਜਿੱਥੇ ਤੁਸੀਂ ਰੁਕੇ ਸੀ', hi: 'जहाँ आप रुके थे' },
  'Next to read': { pa: 'ਅੱਗੇ ਪੜ੍ਹਨੀ ਹੈ', hi: 'आगे पढ़नी है' },
  'Read again from the start': { pa: 'ਸ਼ੁਰੂ ਤੋਂ ਦੁਬਾਰਾ ਪੜ੍ਹੋ', hi: 'शुरू से फिर पढ़ें' },
  'Read today': { pa: 'ਅੱਜ ਪੜ੍ਹੀ', hi: 'आज पढ़ी' },
  'Done today': { pa: 'ਅੱਜ ਪੂਰਾ', hi: 'आज पूरा' },
  'Open {name}': { pa: '{name} ਖੋਲ੍ਹੋ', hi: '{name} खोलें' },
  'Change the routine': { pa: 'ਨੇਮ ਬਦਲੋ', hi: 'नियम बदलें' },
  'Done': { pa: 'ਹੋ ਗਿਆ', hi: 'हो गया' },
  'Banis, in order': { pa: 'ਬਾਣੀਆਂ, ਤਰਤੀਬ ਨਾਲ', hi: 'बाणियाँ, क्रम से' },
  'In the routine': { pa: 'ਨੇਮ ਵਿੱਚ', hi: 'नियम में' },
  'Move {name} up': { pa: '{name} ਉੱਪਰ ਕਰੋ', hi: '{name} ऊपर करें' },
  'Move {name} down': { pa: '{name} ਹੇਠਾਂ ਕਰੋ', hi: '{name} नीचे करें' },
  'Not in the routine': { pa: 'ਨੇਮ ਵਿੱਚ ਨਹੀਂ', hi: 'नियम में नहीं' },
  'At least one bani stays in the routine.': { pa: 'ਨੇਮ ਵਿੱਚ ਘੱਟੋ-ਘੱਟ ਇੱਕ ਬਾਣੀ ਰਹਿੰਦੀ ਹੈ।', hi: 'नियम में कम से कम एक बाणी रहती है।' },
  'Simran': { pa: 'ਸਿਮਰਨ', hi: 'सिमरन' },
  'Simran minutes': { pa: 'ਸਿਮਰਨ ਦੇ ਮਿੰਟ', hi: 'सिमरन के मिनट' },
  'None': { pa: 'ਕੋਈ ਨਹੀਂ', hi: 'कोई नहीं' },
  '{n} min': { pa: '{n} ਮਿੰਟ', hi: '{n} मिनट' },
  'Simran {n} min': { pa: 'ਸਿਮਰਨ {n} ਮਿੰਟ', hi: 'सिमरन {n} मिनट' },
  'Before the banis': { pa: 'ਬਾਣੀਆਂ ਤੋਂ ਪਹਿਲਾਂ', hi: 'बाणियों से पहले' },
  'After the banis': { pa: 'ਬਾਣੀਆਂ ਤੋਂ ਬਾਅਦ', hi: 'बाणियों के बाद' },
  'Back to the usual five': { pa: 'ਮੁੜ ਆਮ ਪੰਜ ਬਾਣੀਆਂ', hi: 'फिर से सामान्य पाँच बाणियाँ' },
  'Step {n} of {total}': { pa: '{total} ਵਿੱਚੋਂ {n}ਵਾਂ ਕਦਮ', hi: '{total} में से {n}वाँ चरण' },
  'Stop': { pa: 'ਰੋਕੋ', hi: 'रोकें' },
  'Skip': { pa: 'ਛੱਡੋ', hi: 'छोड़ें' },
  'Next': { pa: 'ਅਗਲਾ', hi: 'अगला' },
  'Up next': { pa: 'ਅਗਲਾ ਕਦਮ', hi: 'अगला चरण' },
  'Next: {name}': { pa: 'ਅਗਲਾ: {name}', hi: 'अगला: {name}' },
  'Resume: {name}': { pa: 'ਜਾਰੀ ਰੱਖੋ: {name}', hi: 'जारी रखें: {name}' },
  'Finish': { pa: 'ਪੂਰਾ ਕਰੋ', hi: 'पूरा करें' },
  'Stop for now': { pa: 'ਹੁਣ ਲਈ ਰੋਕੋ', hi: 'अभी के लिए रोकें' },
  'Resume opens the step where you stopped, today.': { pa: 'ਜਾਰੀ ਰੱਖੋ ਅੱਜ ਉਹੀ ਕਦਮ ਖੋਲ੍ਹਦਾ ਹੈ ਜਿੱਥੇ ਤੁਸੀਂ ਰੁਕੇ ਸੀ।', hi: 'जारी रखें आज वही चरण खोलता है जहाँ आप रुके थे।' },
  '{n} minutes of simran': { pa: '{n} ਮਿੰਟ ਸਿਮਰਨ', hi: '{n} मिनट सिमरन' },
  'Start simran': { pa: 'ਸਿਮਰਨ ਸ਼ੁਰੂ ਕਰੋ', hi: 'सिमरन शुरू करें' },
  'Pause': { pa: 'ਰੋਕੋ', hi: 'रोकें' },
  'Continue': { pa: 'ਜਾਰੀ ਰੱਖੋ', hi: 'जारी रखें' },
  '{time} left': { pa: '{time} ਬਾਕੀ', hi: '{time} बाकी' },
  'Simran time is complete': { pa: 'ਸਿਮਰਨ ਦਾ ਸਮਾਂ ਪੂਰਾ ਹੋਇਆ', hi: 'सिमरन का समय पूरा हुआ' },
  'The timer counts only while this screen is open.': { pa: 'ਸਮਾਂ ਸਿਰਫ਼ ਉਦੋਂ ਗਿਣਿਆ ਜਾਂਦਾ ਹੈ ਜਦੋਂ ਇਹ ਸਕ੍ਰੀਨ ਖੁੱਲ੍ਹੀ ਹੋਵੇ।', hi: 'समय तभी गिना जाता है जब यह स्क्रीन खुली हो।' },
  'This step is no longer in your routine.': { pa: 'ਇਹ ਕਦਮ ਹੁਣ ਤੁਹਾਡੇ ਨੇਮ ਵਿੱਚ ਨਹੀਂ ਹੈ।', hi: 'यह चरण अब आपके नियम में नहीं है।' },
  'Back to the routine': { pa: 'ਨੇਮ ਵੱਲ ਵਾਪਸ', hi: 'नियम पर वापस' },
  'Loading…': { pa: 'ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ…', hi: 'लोड हो रहा है…' },
  'A bani counts as read when you reach its end, the same as on the Nitnem tab. Your routine is kept on this phone only.': {
    pa: 'ਬਾਣੀ ਉਦੋਂ ਪੜ੍ਹੀ ਗਿਣੀ ਜਾਂਦੀ ਹੈ ਜਦੋਂ ਤੁਸੀਂ ਉਸ ਦੇ ਅੰਤ ਤੱਕ ਪਹੁੰਚਦੇ ਹੋ, ਨਿਤਨੇਮ ਟੈਬ ਵਾਂਗ। ਤੁਹਾਡਾ ਨੇਮ ਸਿਰਫ਼ ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਰੱਖਿਆ ਜਾਂਦਾ ਹੈ।',
    hi: 'बाणी तब पढ़ी गिनी जाती है जब आप उसके अंत तक पहुँचते हैं, नितनेम टैब की तरह। आपका नियम केवल इसी फ़ोन पर रखा जाता है।' },
  'Wake up to it': { pa: 'ਇਸ ਨਾਲ ਜਾਗੋ', hi: 'इसके साथ जागें' },
  'In Settings, under Gurbani alarm, switch on "Open my Amritvela routine". Tapping the alarm then brings you here.': {
    pa: 'ਸੈਟਿੰਗਾਂ ਵਿੱਚ, ਗੁਰਬਾਣੀ ਅਲਾਰਮ ਹੇਠਾਂ, "ਮੇਰਾ ਅੰਮ੍ਰਿਤ ਵੇਲੇ ਦਾ ਨੇਮ ਖੋਲ੍ਹੋ" ਚਾਲੂ ਕਰੋ। ਫਿਰ ਅਲਾਰਮ ਛੂਹਣ ਨਾਲ ਤੁਸੀਂ ਇੱਥੇ ਆਉਂਦੇ ਹੋ।',
    hi: 'सेटिंग्स में, गुरबाणी अलार्म के नीचे, "मेरा अमृत वेले का नियम खोलें" चालू करें। फिर अलार्म छूने पर आप यहाँ आते हैं।' },
  'The Gurbani alarm opens this routine at {time}.': { pa: 'ਗੁਰਬਾਣੀ ਅਲਾਰਮ {time} ਵਜੇ ਇਹ ਨੇਮ ਖੋਲ੍ਹਦਾ ਹੈ।', hi: 'गुरबाणी अलार्म {time} बजे यह नियम खोलता है।' },
  'Open Settings': { pa: 'ਸੈਟਿੰਗਾਂ ਖੋਲ੍ਹੋ', hi: 'सेटिंग्स खोलें' },
  'This feature is not switched on.': { pa: 'ਇਹ ਸਹੂਲਤ ਚਾਲੂ ਨਹੀਂ ਹੈ।', hi: 'यह सुविधा चालू नहीं है।' },
  'Open the routine': { pa: 'ਨੇਮ ਖੋਲ੍ਹੋ', hi: 'नियम खोलें' },
};

export const ROUTINE_KEYS = Object.keys(D);
export const ROUTINE_TEXT = D;

/** The routine's words for `en` in `lang`: English when the language is English, the switch is off, or no draft is written. */
export function routineText(lang: Lang, en: string, values?: Record<string, string | number>, enabled = true): string {
  const s = enabled && lang !== 'en' ? D[en]?.[lang] ?? en : en;
  return values ? s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : s;
}
