// Is the app file (APK) the server gives out newer than this app? Pure (asking.test.mjs).
export type AppFile = { version: string };
const parts = (v: unknown) => { const m = typeof v === 'string' ? v.match(/^(\d{1,4})\.(\d{1,4})\.(\d{1,4})$/) : null; return m ? m.slice(1).map(Number) : null; };
export function newerFile(own: unknown, given: unknown): string {
  const a = parts(own), b = parts(given);
  if (!a || !b) return ''; // the server cannot say, or this app does not know itself: nothing is shown
  const i = [0, 1, 2].find((k) => a[k] !== b[k]);
  return i !== undefined && b[i] > a[i] ? b.join('.') : '';
}
