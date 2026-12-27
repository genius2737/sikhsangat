// Asking by voice (src/ask/Pages.tsx). On Android the phone's own voice typing is opened (the system's speech screen: it asks, listens and hands
// back the words); in a browser that has it, the browser's. This app records nothing and gets only the written words. Where there is neither, the
// button is not shown, and the microphone on the person's own keyboard still works in the box.
import { Platform } from 'react-native';
import type { Lang } from './find';

const LOCALE: Record<Lang, string> = { en: 'en-IN', pa: 'pa-IN', hi: 'hi-IN' };
type WebRecognizer = { lang: string; interimResults: boolean; maxAlternatives: number; start: () => void; abort: () => void; onresult: ((e: any) => void) | null; onerror: ((e: any) => void) | null; onend: (() => void) | null };
const webRecognizer = (): (new () => WebRecognizer) | null => {
  const w = globalThis as unknown as { SpeechRecognition?: new () => WebRecognizer; webkitSpeechRecognition?: new () => WebRecognizer };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};
export const canListen = () => Platform.OS === 'android' || (Platform.OS === 'web' && !!webRecognizer());

/** What the person said, '' when nothing was heard or they went back. Throws when this device cannot listen. */
export async function listen(lang: Lang, prompt: string): Promise<string> {
  if (Platform.OS === 'android') {
    const { startActivityAsync, ResultCode } = await import('expo-intent-launcher');
    const r = await startActivityAsync('android.speech.action.RECOGNIZE_SPEECH', {
      extra: { 'android.speech.extra.LANGUAGE_MODEL': 'free_form', 'android.speech.extra.LANGUAGE': LOCALE[lang], 'android.speech.extra.LANGUAGE_PREFERENCE': LOCALE[lang], 'android.speech.extra.PROMPT': prompt, 'android.speech.extra.MAX_RESULTS': 1 },
    });
    const said = (r.extra as Record<string, unknown> | undefined)?.['android.speech.extra.RESULTS'];
    return r.resultCode === ResultCode.Success && Array.isArray(said) && typeof said[0] === 'string' ? said[0].trim() : '';
  }
  const Recognizer = webRecognizer();
  if (!Recognizer) throw new Error('no voice typing');
  return new Promise((done, fail) => {
    const r = new Recognizer();
    let words = '';
    r.lang = LOCALE[lang]; r.interimResults = false; r.maxAlternatives = 1;
    r.onresult = (e) => { words = String(e?.results?.[0]?.[0]?.transcript ?? '').trim(); };
    r.onerror = (e) => (e?.error === 'no-speech' || e?.error === 'aborted' ? done('') : fail(new Error(String(e?.error ?? 'failed'))));
    r.onend = () => done(words);
    r.start();
  });
}
