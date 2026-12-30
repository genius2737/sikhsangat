// feat_web_offline: the words and the small rules, with no app imports so node can test them.
// The Punjabi and Hindi lines are marked needs-review until a native speaker has read them.
export type Lang = 'en' | 'pa' | 'hi';

export const OFFLINE_TEXT: Record<Lang, { banner: string; back: string }> = {
  en: { banner: 'You are offline. Saved pages still open; new ones need the internet.', back: 'You are back online.' },
  pa: { banner: 'ਤੁਸੀਂ ਆਫ਼ਲਾਈਨ ਹੋ। ਰੱਖੇ ਹੋਏ ਪੰਨੇ ਖੁੱਲ੍ਹਣਗੇ; ਨਵੇਂ ਲਈ ਇੰਟਰਨੈੱਟ ਚਾਹੀਦਾ ਹੈ।', back: 'ਤੁਸੀਂ ਮੁੜ ਆਨਲਾਈਨ ਹੋ।' }, // needs-review (Punjabi)
  hi: { banner: 'आप ऑफ़लाइन हैं। रखे हुए पन्ने खुलेंगे; नए के लिए इंटरनेट चाहिए।', back: 'आप फिर ऑनलाइन हैं।' }, // needs-review (Hindi)
};

// The server's own answer that the text is not there (BaniDB says 404 for a bani id it does not have). Trying again
// cannot help, so the reader offers Go back instead of Retry.
export const isNotFound = (e: unknown): boolean => (e as { status?: number } | null)?.status === 404;

// The reader's message for a failed load when its screen gives none: tells not found, slow and offline apart
// (English here; the reader shows it in the app language, drafts in src/chrome/pageStrings.ts).
export function loadMessage(e: unknown, offline: boolean): string {
  if (isNotFound(e)) return 'This text was not found. Go back and choose it from the list.';
  if ((e as { code?: string } | null)?.code === 'slow') return 'This is taking too long. Check your connection, then tap Try again.';
  if (offline) return 'You are offline. Connect to the internet, then tap Try again.';
  return 'Could not load. Check your connection and try again.';
}

// The service worker's version. Raise it to make every browser drop the old copy at its next visit (public/app-sw.js has the same number).
export const SHELL_VERSION = 'v1';
