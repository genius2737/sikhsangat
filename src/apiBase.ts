// The server address built into the app, from EXPO_PUBLIC_API_URL. "page-origin" is for the web PREVIEW builds: the API
// is then on the same address as the page (the preview's web server forwards /api to it), so a build keeps working
// when the public address changes. Plain TypeScript (no React Native imports) so tests can load it in Node.
export const PAGE_ORIGIN = 'page-origin';

export function apiBase(built: string | undefined, pageOrigin: string | undefined): string {
  const url = built === PAGE_ORIGIN ? (/^https?:\/\//.test(pageOrigin || '') ? pageOrigin : '') : built;
  return (url || '').replace(/\/$/, '');
}
