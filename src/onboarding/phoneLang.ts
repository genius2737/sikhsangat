// The languages this phone is set to, first choice first, for the tour's starting language (M49; phoneLang in logic.ts).
// Read from what the phone already says: nothing is asked for, saved or sent. The website's version is phoneLang.web.ts.
import { I18nManager, Platform, Settings } from 'react-native';

export function phoneLanguages(): string[] {
  const out: string[] = [];
  const add = (read: () => unknown) => { try { const v = read(); for (const x of Array.isArray(v) ? v : [v]) if (typeof x === 'string' && x) out.push(x); } catch { /* this phone does not say */ } };
  // iPhone: the list in the phone's own settings. The next two name only a language the app itself is listed in.
  if (Platform.OS === 'ios') add(() => Settings.get('AppleLanguages'));
  add(() => (I18nManager.getConstants() as { localeIdentifier?: string | null }).localeIdentifier);
  add(() => Intl.DateTimeFormat().resolvedOptions().locale);
  return out;
}
