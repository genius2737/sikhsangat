// Settings, About the app: what the row "Check for a new version" says and does. Pure (updates.test.mjs).
export type Asked = 'no' | 'newest' | 'failed';
export type UpdateState = { label: string; detail?: string; press: 'check' | 'use' | null };
export function versionRow(s: { ready: boolean; checking: boolean; getting: boolean; asked: Asked }): UpdateState {
  if (s.ready) return { label: 'Use the new version now', detail: 'It is on your phone. The app starts again, and what you saved stays.', press: 'use' };
  const label = 'Check for a new version';
  if (s.getting) return { label, detail: 'A new version is coming. You can go on using the app.', press: null };
  if (s.checking) return { label, detail: 'Looking for a new version…', press: null };
  if (s.asked === 'newest') return { label, detail: 'You have the newest version.', press: 'check' };
  if (s.asked === 'failed') return { label, detail: 'It could not be fetched. Check your internet and press again.', press: 'check' };
  return { label, press: 'check' };
}
