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
import { linkKind, siteName } from './logic.ts';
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
