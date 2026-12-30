// Words of Voice Paath (feat_voice_paath) in the app's three languages.
// NEEDS A NATIVE READER: every Punjabi (pa) and Hindi (hi) line below is new and not yet checked by one.
import type { Lang } from '@/paath/logic';

export type VoiceText = {
  button: string; start: string; pause: string; resume: string; restart: string; restartLine: string;
  listening: string; pausedAt: (n: number) => string; lost: string; finished: string;
  denied: string; unavailable: string; failed: string;
};
export const VOICE_TEXT: Record<Lang, VoiceText> = {
  en: {
    button: 'Read aloud', start: 'Start reading', pause: 'Pause', resume: 'Resume', restart: 'Start again', restartLine: 'This line again',
    listening: 'Listening. Read the line aloud.', pausedAt: (n) => `Paused at line ${n}`, lost: 'Not following. Read the lit line again, or start this line again.',
    finished: 'The reading is complete.', denied: 'The microphone is not allowed. Allow it in the phone settings.', unavailable: 'Listening is not available on this phone.', failed: 'Could not listen. Try again.',
  },
  pa: {
    button: 'ਬੋਲ ਕੇ ਪਾਠ', start: 'ਪਾਠ ਸ਼ੁਰੂ ਕਰੋ', pause: 'ਰੋਕੋ', resume: 'ਜਾਰੀ ਰੱਖੋ', restart: 'ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ', restartLine: 'ਇਹ ਤੁਕ ਮੁੜ',
    listening: 'ਸੁਣ ਰਿਹਾ ਹਾਂ। ਤੁਕ ਉੱਚੀ ਪੜ੍ਹੋ।', pausedAt: (n) => `ਤੁਕ ${n} ਉੱਤੇ ਰੁਕਿਆ`, lost: 'ਥਾਂ ਗੁਆਚ ਗਈ। ਚਮਕਦੀ ਤੁਕ ਮੁੜ ਪੜ੍ਹੋ, ਜਾਂ ਇਹ ਤੁਕ ਮੁੜ ਸ਼ੁਰੂ ਕਰੋ।',
    finished: 'ਪਾਠ ਪੂਰਾ ਹੋਇਆ।', denied: 'ਮਾਈਕ੍ਰੋਫ਼ੋਨ ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਹੈ। ਫ਼ੋਨ ਦੀਆਂ ਸੈਟਿੰਗਾਂ ਵਿੱਚ ਦਿਓ।', unavailable: 'ਇਸ ਫ਼ੋਨ ਉੱਤੇ ਸੁਣਨਾ ਨਹੀਂ ਹੋ ਸਕਦਾ।', failed: 'ਸੁਣਨਾ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
  },
  hi: {
    button: 'बोलकर पाठ', start: 'पाठ शुरू करें', pause: 'रोकें', resume: 'जारी रखें', restart: 'फिर से शुरू करें', restartLine: 'यह पंक्ति फिर से',
    listening: 'सुन रहा हूँ। पंक्ति ज़ोर से पढ़ें।', pausedAt: (n) => `पंक्ति ${n} पर रुका`, lost: 'जगह खो गई। चमकती पंक्ति फिर पढ़ें, या यह पंक्ति फिर से शुरू करें।',
    finished: 'पाठ पूरा हुआ।', denied: 'माइक्रोफ़ोन की अनुमति नहीं है। फ़ोन की सेटिंग में दें।', unavailable: 'इस फ़ोन पर सुनना उपलब्ध नहीं है।', failed: 'सुन नहीं सका। फिर से कोशिश करें।',
  },
};
