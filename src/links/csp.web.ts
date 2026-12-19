// The website's Content-Security-Policy for frames and media (owner request v5, part 1.3), set once at start-up as a
// <meta http-equiv> tag (the static host that serves the web build sends no headers of its own). The browser then
// refuses any frame that is not one of the four allowed official players (or OpenStreetMap's map), and any media that
// is not https, our own blob: or data:. The same lists are in backend/mediaresolve.js, the dashboard and /tv.
import { apiBase } from '../apiBase';
import { webCsp } from './embed';

// The server address is built into the website (src/content.tsx reads the same variable).
// SikhNet Play pages are no longer framed (19 Dec 2026): their recordings play in the app's own player (src/pageaudio).
export const WEB_CSP = webCsp(apiBase(process.env.EXPO_PUBLIC_API_URL, typeof window !== 'undefined' ? window.location?.origin : undefined));

export function installCsp(): void {
  if (typeof document === 'undefined' || document.querySelector('meta[data-ss-csp]')) return;
  const m = document.createElement('meta');
  m.httpEquiv = 'Content-Security-Policy';
  m.content = WEB_CSP;
  m.setAttribute('data-ss-csp', '1');
  document.head.prepend(m);
}
