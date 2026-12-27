// The phone's own voice typing (Android). In a file of its own, with an empty twin for the browser (androidSpeech.web.ts), so that
// the web build never needs expo-intent-launcher.
/** Opens the system's speech screen; the words it hands back, '' when nothing was heard or the person went back. */
export async function androidSpeech(locale: string, prompt: string): Promise<string> {
  const { startActivityAsync, ResultCode } = await import('expo-intent-launcher');
  const r = await startActivityAsync('android.speech.action.RECOGNIZE_SPEECH', {
    extra: { 'android.speech.extra.LANGUAGE_MODEL': 'free_form', 'android.speech.extra.LANGUAGE': locale, 'android.speech.extra.LANGUAGE_PREFERENCE': locale, 'android.speech.extra.PROMPT': prompt, 'android.speech.extra.MAX_RESULTS': 1 },
  });
  const said = (r.extra as Record<string, unknown> | undefined)?.['android.speech.extra.RESULTS'];
  return r.resultCode === ResultCode.Success && Array.isArray(said) && typeof said[0] === 'string' ? said[0].trim() : '';
}
