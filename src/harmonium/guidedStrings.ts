// Guided keyboard and play-along (feat_harm_guided): its words in Punjabi (Gurmukhi) and Hindi. The English sentence is
// the key and stays in the code, so the screens read as written in English, and while feat_chrome_i18n is off.
// EVERY Punjabi and Hindi entry below is a NEW DRAFT that has NOT been read by a native speaker. The same drafts, with
// where each one shows, are in docs/NATIVE-CHECK-GUIDED.csv for that check. Labels only: no Gurbani is written here
// (the names Sa Re Ga Ma Pa Dha Ni and the Gurbani lines are shown as they are, never translated).
import type { Lang } from '@/onboarding/logic';

export const NEEDS_REVIEW = true;

const D: Record<string, { pa: string; hi: string }> = {
  // the three ways to practise (app/harmonium/play.tsx)
  'Demo': { pa: 'ਸੁਣੋ ਅਤੇ ਵੇਖੋ', hi: 'सुनें और देखें' },
  'Learn': { pa: 'ਸਿੱਖੋ', hi: 'सीखें' },
  'Play along': { pa: 'ਨਾਲ ਵਜਾਓ', hi: 'साथ बजाएँ' },
  'Demo mode': { pa: 'ਸੁਣੋ ਅਤੇ ਵੇਖੋ ਢੰਗ', hi: 'सुनें और देखें मोड' },
  'Learn mode': { pa: 'ਸਿੱਖਣ ਦਾ ਢੰਗ', hi: 'सीखने का मोड' },
  'Play along mode': { pa: 'ਨਾਲ ਵਜਾਉਣ ਦਾ ਢੰਗ', hi: 'साथ बजाने का मोड' },
  'Watch and listen first. Then it is your turn.': { pa: 'ਪਹਿਲਾਂ ਵੇਖੋ ਤੇ ਸੁਣੋ। ਫਿਰ ਤੁਹਾਡੀ ਵਾਰੀ ਹੈ।', hi: 'पहले देखें और सुनें। फिर आपकी बारी है।' },
  'Your turn. The glowing key is the next note.': { pa: 'ਤੁਹਾਡੀ ਵਾਰੀ। ਚਮਕਦੀ ਕੁੰਜੀ ਅਗਲਾ ਸੁਰ ਹੈ।', hi: 'आपकी बारी। चमकती कुंजी अगला सुर है।' },
  'The glowing key is the next note. The light waits for you.': { pa: 'ਚਮਕਦੀ ਕੁੰਜੀ ਅਗਲਾ ਸੁਰ ਹੈ। ਰੌਸ਼ਨੀ ਤੁਹਾਡਾ ਇੰਤਜ਼ਾਰ ਕਰਦੀ ਹੈ।', hi: 'चमकती कुंजी अगला सुर है। रोशनी आपका इंतज़ार करती है।' },
  'Get ready: {n}': { pa: 'ਤਿਆਰ ਹੋ ਜਾਓ: {n}', hi: 'तैयार हो जाएँ: {n}' },
  'Play along with the beat at {bpm} beats a minute. Half a beat early or late is fine.': { pa: 'ਤਾਲ ਦੇ ਨਾਲ ਵਜਾਓ, {bpm} ਮਾਤਰਾਵਾਂ ਪ੍ਰਤੀ ਮਿੰਟ। ਅੱਧੀ ਮਾਤਰਾ ਅੱਗੇ ਜਾਂ ਪਿੱਛੇ ਚੱਲੇਗੀ।', hi: 'ताल के साथ बजाएँ, {bpm} मात्राएँ प्रति मिनट। आधी मात्रा आगे या पीछे चलेगी।' },
  // speed
  'Speed': { pa: 'ਰਫ਼ਤਾਰ', hi: 'गति' },
  'Slow down a hard part. 0.25x is four times slower than the tune.': { pa: 'ਔਖੇ ਹਿੱਸੇ ਨੂੰ ਹੌਲੀ ਕਰੋ। 0.25x ਧੁਨ ਨਾਲੋਂ ਚਾਰ ਗੁਣਾ ਹੌਲੀ ਹੈ।', hi: 'कठिन भाग को धीमा करें। 0.25x धुन से चार गुना धीमा है।' },
  'Speed {v}': { pa: 'ਰਫ਼ਤਾਰ {v}', hi: 'गति {v}' },
  '{bpm} beats a minute at this speed': { pa: 'ਇਸ ਰਫ਼ਤਾਰ ਤੇ {bpm} ਮਾਤਰਾਵਾਂ ਪ੍ਰਤੀ ਮਿੰਟ', hi: 'इस गति पर {bpm} मात्राएँ प्रति मिनट' },
  // key names, fit or scroll
  'Key names on the keyboard': { pa: 'ਕੁੰਜੀਆਂ ਉੱਤੇ ਨਾਮ', hi: 'कुंजियों पर नाम' },
  'One name': { pa: 'ਇੱਕ ਨਾਮ', hi: 'एक नाम' },
  'Sargam and Western': { pa: 'ਸਰਗਮ ਅਤੇ ਪੱਛਮੀ', hi: 'सरगम और पश्चिमी' },
  'Show the Western note under each sargam name. It follows the Sa you chose.': { pa: 'ਹਰ ਸਰਗਮ ਨਾਮ ਦੇ ਹੇਠਾਂ ਪੱਛਮੀ ਸੁਰ ਵੀ ਵਿਖਾਓ। ਇਹ ਤੁਹਾਡੇ ਚੁਣੇ ਸਾ ਦੇ ਨਾਲ ਚੱਲਦਾ ਹੈ।', hi: 'हर सरगम नाम के नीचे पश्चिमी सुर भी दिखाएँ। यह आपके चुने सा के साथ चलता है।' },
  'The keys': { pa: 'ਕੁੰਜੀਆਂ', hi: 'कुंजियाँ' },
  'Scroll along': { pa: 'ਸਰਕਾ ਕੇ ਵੇਖੋ', hi: 'सरकाकर देखें' },
  'Fit all keys': { pa: 'ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਇੱਕ ਵਾਰ ਵਿੱਚ', hi: 'सभी कुंजियाँ एक साथ' },
  'Big keys, and you move along the keyboard with the strip.': { pa: 'ਵੱਡੀਆਂ ਕੁੰਜੀਆਂ; ਪੱਟੀ ਨਾਲ ਕੀਬੋਰਡ ਉੱਤੇ ਅੱਗੇ-ਪਿੱਛੇ ਜਾਓ।', hi: 'बड़ी कुंजियाँ; पट्टी से कीबोर्ड पर आगे-पीछे जाएँ।' },
  'Every key on the screen at once, a little smaller.': { pa: 'ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਇੱਕੋ ਵਾਰ ਸਕ੍ਰੀਨ ਉੱਤੇ, ਥੋੜ੍ਹੀਆਂ ਛੋਟੀਆਂ।', hi: 'सभी कुंजियाँ एक साथ स्क्रीन पर, थोड़ी छोटी।' },
  'All the keys only fit on a wider screen. Turn the phone sideways, or use a tablet.': { pa: 'ਸਾਰੀਆਂ ਕੁੰਜੀਆਂ ਸਿਰਫ਼ ਚੌੜੀ ਸਕ੍ਰੀਨ ਉੱਤੇ ਆਉਂਦੀਆਂ ਹਨ। ਫ਼ੋਨ ਨੂੰ ਪਾਸੇ ਵੱਲ ਘੁਮਾਓ, ਜਾਂ ਟੈਬਲੇਟ ਵਰਤੋ।', hi: 'सभी कुंजियाँ केवल चौड़ी स्क्रीन पर आती हैं। फ़ोन को आड़ा करें, या टैबलेट इस्तेमाल करें।' },
  // finger numbers (alankar drills)
  'Finger numbers on the drills': { pa: 'ਅਭਿਆਸਾਂ ਵਿੱਚ ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ', hi: 'अभ्यासों में उँगलियों के नंबर' },
  'Show finger numbers (right hand, thumb is 1)': { pa: 'ਉਂਗਲਾਂ ਦੇ ਨੰਬਰ ਵਿਖਾਓ (ਸੱਜਾ ਹੱਥ, ਅੰਗੂਠਾ 1)', hi: 'उँगलियों के नंबर दिखाएँ (दायाँ हाथ, अँगूठा 1)' },
  'Next: {name}, finger {n}': { pa: 'ਅਗਲਾ: {name}, ਉਂਗਲ {n}', hi: 'अगला: {name}, उँगली {n}' },
  'Right hand, thumb 1 to little finger 5. A suggestion only: a harmonium teacher may fit your hand differently.': { pa: 'ਸੱਜਾ ਹੱਥ, ਅੰਗੂਠਾ 1 ਤੋਂ ਛੋਟੀ ਉਂਗਲ 5। ਇਹ ਸਿਰਫ਼ ਸੁਝਾਅ ਹੈ: ਹਾਰਮੋਨੀਅਮ ਦਾ ਉਸਤਾਦ ਤੁਹਾਡੇ ਹੱਥ ਮੁਤਾਬਕ ਵੱਖਰਾ ਦੱਸ ਸਕਦਾ ਹੈ।', hi: 'दायाँ हाथ, अँगूठा 1 से छोटी उँगली 5। यह केवल सुझाव है: हारमोनियम के उस्ताद आपके हाथ के अनुसार अलग बता सकते हैं।' },
  // the Ang of a shabad
  'Ang {n}': { pa: 'ਅੰਗ {n}', hi: 'अंग {n}' },
  'Angs {a} to {b}': { pa: 'ਅੰਗ {a} ਤੋਂ {b}', hi: 'अंग {a} से {b}' },
};

export const GUIDED_KEYS = Object.keys(D);
export const GUIDED_TEXT = D;

/** The guided keyboard's words for `en` in `lang`: English when the language is English, the switch is off, or no draft is written. */
export function guidedText(lang: Lang, en: string, values?: Record<string, string | number>, enabled = true): string {
  const s = enabled && lang !== 'en' ? D[en]?.[lang] ?? en : en;
  return values ? s.replace(/\{(\w+)\}/g, (m, k) => (k in values ? String(values[k]) : m)) : s;
}
