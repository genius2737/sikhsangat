// An official embed player on phones (and the Android TV app), in a WebView. Only addresses on the allowlist
// (youtube-nocookie.com/embed, w.soundcloud.com/player, open.spotify.com/embed, embed.music.apple.com) and OpenStreetMap's
// map are shown (backend/mediaresolve.js; owner request v5, part 1.2 and 1.3); anything else is not loaded at all.
// A player starts by itself only with playNow (a video the person has just pressed; YouTube only); any other waits for the
// provider's own play button. Nothing is drawn over the player or cut from it, and its own button makes it fill the screen
// (allowsFullscreenVideo). Nothing is fetched, stored or proxied.
// Inside the player only the player's own address may load in the top frame: "Watch on YouTube", a logo tap or the
// YouTube app are refused and dropped (no viewer, no browser, no other app). Web: OfficialEmbed.web.tsx.
import React from 'react';
import { View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { embedSource } from '@/links/embedSource';
import { embedMayLoad, isAllowedEmbed, isMapEmbed, isYoutubeEmbed, playNow as playing } from '@/links/embed';

import { radius } from '@/theme';
import { useTheme } from '@/ui';
import { useNoWayOut } from '@/links/noWayOut';
import { useChrome } from '@/chrome/useChrome';
export const EMBED_HEIGHT = 170;

export default function OfficialEmbed({ url, title, onFailed, height, label, onPressed, playNow }: { url: string; title: string; onFailed: () => void; height?: number; label?: string; youtubeVolume?: number /* web only (OfficialEmbed.web.tsx) */; onPressed?: () => void; playNow?: boolean }) {
  const ct = useChrome();
  const noWayOut = useNoWayOut();
  const th = useTheme(); // the frame behind the player while it loads: the card colour, so dark mode has no white flash
  const allowed = isAllowedEmbed(url) || isMapEmbed(url);
  const video = isYoutubeEmbed(url), now = !!playNow && video;
  const source = React.useMemo(() => embedSource(now ? playing(url) : url), [url, now]);
  // A player address off the allowlist is never loaded: the caller shows its "cannot play here" note.
  React.useEffect(() => { if (!allowed) onFailed(); }, [allowed, url]); // eslint-disable-line react-hooks/exhaustive-deps
  const down = React.useRef<[number, number] | null>(null);
  if (!allowed) return null;
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean }) => embedMayLoad(url, req.url, req.isTopFrame);
  return (
    // A tap in the player (not a scroll over it): the player itself tells us nothing.
    <View onTouchStart={(e) => { down.current = [e.nativeEvent.pageX, e.nativeEvent.pageY]; }}
      onTouchEnd={(e) => { const d = down.current; if (d && Math.abs(e.nativeEvent.pageX - d[0]) + Math.abs(e.nativeEvent.pageY - d[1]) < 12) onPressed?.(); }}
      style={video ? { width: '100%', minHeight: 200, ...(height ? { height } : { aspectRatio: 16 / 9 }), backgroundColor: '#000' } : { width: '100%', height: height ?? EMBED_HEIGHT, borderRadius: radius.card, overflow: 'hidden', backgroundColor: th.card }}>
      <WebView {...noWayOut}
        source={source}
        // originWhitelist ['*'] hands EVERY address to allow, which says no to anything but the player itself. A narrower
        // list would be worse: react-native-webview gives addresses outside its list to the phone (another app or the
        // browser) without asking allow. The tight list is the check in allow (embedMayLoad; owner v5, part 1.3).
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={allow}
        onError={onFailed}
        onHttpError={(e) => { if (e.nativeEvent.statusCode >= 400) onFailed(); }}
        allowsInlineMediaPlayback
        allowsFullscreenVideo
        mediaPlaybackRequiresUserAction={!now}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        javaScriptEnabled
        domStorageEnabled
        cacheEnabled={false}
        incognito
        accessibilityLabel={label || ct('{title}: official player', { title })}
        style={{ flex: 1 }}
      />
    </View>
  );
}
