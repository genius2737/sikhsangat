// Job 102 (feat_inapp_links, always on since 19 Dec 2026): what the app does with an outside link. Pure rules, no React, so the
// tests run them directly (src/links/plan.test.mjs). The one entry points are openLink and playMedia (src/links/open.ts).
//   play      a direct audio or video file or a stream we may play: our own player (queue, mini player, background)
//   embed     a provider's official player (YouTube, SoundCloud, Spotify, Apple Music) or a map: our own player screen
//   page      a web page: the in-app viewer with a Back button (phones show the page itself)
//   external  a web page the website cannot show inside the app (it never frames another site's page): our card, whose
//             next step stays inside the app (owner, 19 Dec 2026: no button leaves). Never used on phones, where the
//             viewer shows every page. SikhNet Play and SikhLive.com pages never get here: app/view.tsx shows them as
//             the Recordings screen (src/pageaudio).
//   none      not a web address (phone, email, another app): not opened
// Nothing is downloaded or copied, and a site's framing block is never worked around.
import { embedFor, resolveMedia } from './embed.ts';
import { hostOf, linkKind, siteName } from './logic.ts';
import { opensAsRecordings, recordingsPage } from '../pageaudio/logic.ts';
import type { ListenItem } from '../listen/logic.ts';
import type { L } from '../search/logic.ts';

export type LinkAction = 'play' | 'embed' | 'page' | 'external' | 'none';

export function planLink(url: string, platform: string): LinkAction {
  if (linkKind(url) !== 'web') return 'none';
  const r = resolveMedia(url);
  if (r.kind === 'native-audio' || r.kind === 'native-video') return 'play';
  if (r.kind === 'official-embed' || embedFor(url)) return 'embed';
  return platform === 'web' ? 'external' : 'page';
}

// Inside the phone viewer (a page from another site), a tap on a link the app handles itself (an audio or video file,
// an official player's address such as YouTube or SoundCloud, a SikhNet Play or SikhLive.com page) is sent to openLink
// and never loaded in the page: it plays in our player, and on an iPhone such a tap could otherwise open that site's
// own app (a universal link). `start` is the page the viewer was opened on, which is never taken away from it.
// keepSite: the viewer shows a page the person chose to see as a page; links to other pages of its site stay with it.
// A site's own front page that the app has a screen for (owner, 19 Dec 2026: links open in the app): SikhNet Play's home
// is our SikhNet Play screen (its artist directory that screen's artists), its radio page our Radio screen. null otherwise.
export function appScreen(url: string): '/sikhnet-play' | '/sikhnet-play?by=artist' | '/radio' | null {
  let u: URL;
  try { u = new URL(url); } catch { return null; }
  if ((u.protocol !== 'https:' && u.protocol !== 'http:') || u.hostname.toLowerCase() !== 'play.sikhnet.com' || u.username || u.password) return null;
  const path = u.pathname.replace(/\/+$/, '');
  if (path === '') return '/sikhnet-play';
  if (path === '/radio') return '/radio';
  if (path === '/browse/artist-directory') return '/sikhnet-play?by=artist'; // its artists, A to Z
  return null;
}

// Owner, 20 Dec 2026: on the website, nothing may end on the "cannot be shown here" card. A web page the website can
// neither play nor show inside the app (another site's own page: the website never frames another site) is dead there,
// and the link, row or button for it is left out of the website; the phone app keeps it and opens it in its own viewer.
// Not dead: audio and video files, official players and maps (an embed), SikhNet Play and SikhLive.com pages (our
// Recordings screen) and SikhNet Play's home and radio pages (our own screens).
export function deadOnWeb(platform: string, url: string): boolean {
  if (platform !== 'web' || linkKind(url) !== 'web') return false;
  if (appScreen(url) || opensAsRecordings(url)) return false;
  const a = planLink(url, 'web');
  return a !== 'play' && a !== 'embed';
}

export function takenByApp(url: string, start: string, o: { keepSite?: boolean } = {}): boolean {
  if (linkKind(url) !== 'web' || url === start) return false;
  const rec = recordingsPage(url);
  if (rec && rec === recordingsPage(start)) return false;
  const a = planLink(url, 'ios');
  if (a === 'play' || a === 'embed') return true;
  if (o.keepSite && hostOf(url) === hostOf(start)) return false;
  return opensAsRecordings(url) || !!appScreen(url);
}
// A tap that moves the viewer to another host: on an iPhone it is loaded by the app instead (iOS hands a tapped link to
// the site's own app when one is installed; a load the app starts is never handed over). Hosts are compared exactly, as
// iOS does: www.example.com is another host than example.com.
const exactHost = (u: string) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ''; } };
export const crossSite = (url: string, current: string) => !!exactHost(url) && exactHost(url) !== exactHost(current);

// An official player's frame address (a page's embedded YouTube, Vimeo, SoundCloud, Spotify, Apple Music or map player).
// Android never says whether a request is for a frame, so the phone viewer lets these load: a page's own player keeps
// working, and a tap on a bare embed address shows that player in the viewer, still inside the app.
const PLAYER_FRAME = /^https:\/\/((www\.|m\.)?youtube(-nocookie)?\.com\/embed\/|player\.vimeo\.com\/video\/|w\.soundcloud\.com\/player\/?|open\.spotify\.com\/embed\/|embed\.music\.apple\.com\/|www\.openstreetmap\.org\/export\/embed\.html)/i;
export const isPlayerFrame = (url: string) => PLAYER_FRAME.test(url);

// The player's item for a direct media address. The key is the address, so the same link is the same item.
export function mediaItem(url: string, title = '', source = ''): ListenItem {
  const name = String(title || '').trim().slice(0, 200) || siteName(url, source);
  return {
    key: `link:${url}`, id: url, kind: 'kirtan', title: name, artist: '', theme: '', note: '', url, license: '',
    page: url, credit: source ? `Source: ${String(source).slice(0, 80)}` : '',
  };
}

// Words for the Play note. Punjabi and Hindi are NOT checked by a native reader yet (notes/102-links-open-in-app.md).
export const EXTERNAL_TEXT: Record<'play', L> = {
  play: { en: 'Play', pa: 'ਚਲਾਓ', hi: 'चलाएँ' },
};
