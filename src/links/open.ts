// The one way the app opens an outside link (owner request D, 29 Nov 2026; tightened 30 Nov 2026: NOTHING may send the
// person out of the app). Every screen calls openLink; nothing in the app calls Linking.openURL, Linking.openSettings or
// window.open (scripts/links/no-direct-open.test.mjs fails if one does).
//  - A web page opens in the in-app viewer (app/view.tsx): the provider's official player where it has one
//    (src/links/embed.ts), otherwise a WebView on phones, a frame or our card on the web.
//  - Anything else (a phone number, an email address, another app's link) is not opened: returns false, and the
//    caller shows the number or address as text the person can copy.
import { Platform } from 'react-native';
import { router } from 'expo-router';
import { linkKind, viewerParams, type ViewerOpts } from './logic';
import { inAppLinksOn, linkPlayer } from './linkState';
import { appScreen, mediaItem, planLink } from './plan';
import { openInPage } from '../inpage/store';
import { savedHas } from '../savedpages/store';

// Job 102 (feat_inapp_links): audio or video we may play goes to our own player (queue, mini player, background).
// Returns false when the address is not playable media or the player is not ready, so the caller falls back to the page.
export function playMedia(url: string, opts: ViewerOpts = {}): boolean {
  const play = linkPlayer();
  if (!play || planLink(url, Platform.OS) !== 'play') return false;
  play(mediaItem(url, opts.title, opts.source));
  return true;
}

export function openLink(url: string, opts: ViewerOpts = {}): boolean {
  if (linkKind(url) !== 'web') return false;
  if (inAppLinksOn() && playMedia(url, opts)) return true;
  // Job 209 (feat_inpage_play): an official player opens on this page instead of leaving for /view.
  if (openInPage(url, opts)) return true;
  // SikhNet Play's home or radio page: the app's own screen for it.
  const screen = appScreen(url);
  if (screen) { try { router.push(screen); } catch { setTimeout(() => { try { router.push(screen); } catch {} }, 500); } return true; }
  // A page saved from SikhNet, Gurmat Veechar, Darpan or sikh-history.com (src/savedpages): the app's own reader, on the
  // website and the phone alike.
  if (savedHas(url)) {
    const read = () => router.push({ pathname: '/saved-page', params: { url, title: String(opts.title || '').slice(0, 200) } } as never);
    try { read(); } catch { setTimeout(() => { try { read(); } catch {} }, 500); }
    return true;
  }
  // A tap on an alert can arrive before navigation is ready (a cold start): then it is tried again a moment later.
  const go = () => router.push({ pathname: '/view', params: viewerParams(url, opts) });
  try { go(); } catch { setTimeout(() => { try { go(); } catch {} }, 500); }
  return true;
}

// The address a push notification can carry for the viewer (web service worker and phone taps alike).
export const viewerPath = (url: string, opts: { title?: string; source?: string } = {}) => {
  const p = viewerParams(url, opts);
  return `/view?url=${encodeURIComponent(p.url)}&title=${encodeURIComponent(p.title)}&source=${encodeURIComponent(p.source)}`;
};

