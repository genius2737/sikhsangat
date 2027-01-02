// Settings, About the app: what the row "Check for a new version" says and does. Pure (updates.test.mjs, state.test.mjs). It never says that all
// is new when it could not ask, and always says what happens next.
import type { Asked } from './asking.ts';
export type UpdateState = { label: string; detail?: string; values?: Record<string, string>; press: 'check' | 'use' | null };
const TELLS: Record<Exclude<Asked, 'no'>, string> = {
  newest: 'You have the newest version.',
  offline: 'Your phone has no internet just now. When it is back, the app looks again by itself.',
  server: 'Our server does not answer just now. The app asks again by itself. Everything in the app works as before.',
  broke: 'A new version is there, but it broke off on the way. The app fetches it again by itself.',
  unfit: 'A newer version is there, but it did not start on this phone. You keep the one you have, and the next one comes by itself.',
};
// `file`: a newer app file (APK) is there, its version; `stuck`: "Use the new version now" was pressed and the app did not start again.
export function versionRow(s: { ready: boolean; checking: boolean; getting: boolean; asked: Asked; file?: string; stuck?: boolean }): UpdateState {
  if (s.ready) return { label: 'Use the new version now', detail: s.stuck ? 'It could not start just now. Close the app and open it again: then the new version is used.' : 'It is on your phone. The app starts again, and what you saved stays.', press: 'use' };
  const label = 'Check for a new version';
  if (s.getting) return { label, detail: 'A new version is coming. You can go on using the app.', press: null };
  if (s.checking) return { label, detail: 'Looking for a new version…', press: null };
  if (s.file && (s.asked === 'newest' || s.asked === 'no')) return { label, detail: 'There is a new app file, version {v}. Press the button above to get it.', values: { v: s.file }, press: 'check' };
  return { label, detail: TELLS[s.asked as Exclude<Asked, 'no'>], press: 'check' };
}
