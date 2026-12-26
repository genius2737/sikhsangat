// The Amritvela player on phones: our small player page (playerHtml) in a WebView. That page holds
// YouTube's official embedded player and tells us whether it shows the live stream or recent videos.
// Nothing is fetched, stored or proxied here. The web version is src/amritvela/Player.web.tsx.
import React, { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import Constants from 'expo-constants';
import { isPlayerAddress, playerBaseUrl, playerHtml, readMessage, TEXT, type LiveReport } from './logic';

import { radius } from '@/theme';
import { useNoWayOut } from '@/links/noWayOut';
import { useChrome } from '@/chrome/useChrome';
const APP_ID = Constants.expoConfig?.android?.package ?? Constants.expoConfig?.ios?.bundleIdentifier;

export default function AmritvelaPlayer({ onReport, volume = 100, live, label }: { volume?: number; onReport: (r: LiveReport) => void; live?: string; label?: string }) {
  const ct = useChrome();
  const noWayOut = useNoWayOut();
  const source = useMemo(() => ({ html: playerHtml(live), baseUrl: playerBaseUrl(APP_ID) }), [live]);
  const base = source.baseUrl;
  // The app's Volume (0-100), through the player's own volume API in our page (window.ssSetVolume).
  const web = useRef<WebView<object> | null>(null);
  const set = (v: number) => web.current?.injectJavaScript(`window.ssSetVolume && window.ssSetVolume(${Math.round(v)}); true;`);
  useEffect(() => { set(volume); }, [volume]);

  // The player page and YouTube's allowed embeds stay in the WebView. Anything else (YouTube's own "Watch on YouTube",
  // a logo tap, the YouTube app) is refused and dropped: nothing opens, not even our viewer (owner v5, part 1.3).
  // iOS also asks about loads inside YouTube's own frame (isTopFrame false): https only.
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean }) => {
    if (req.isTopFrame === false) return /^https:/i.test(req.url) || req.url === 'about:blank';
    return isPlayerAddress(req.url, base);
  };

  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: radius.card, overflow: 'hidden' }}>
      <WebView {...noWayOut}
        ref={web}
        source={source}
        onLoadEnd={() => set(volume)}
        // originWhitelist ['*'] hands EVERY address to allow, which says no to anything but the player itself. A narrower
        // list would be worse: react-native-webview gives addresses outside its list to the phone (another app or the
        // browser) without asking allow. The tight list is the check in allow (owner v5, part 1.3).
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={allow}
        onMessage={(e) => { const r = readMessage(e.nativeEvent.data); if (r) onReport(r); }}
        onError={() => onReport('failed')}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction
        allowsFullscreenVideo
        setSupportMultipleWindows={false}
        javaScriptEnabled
        domStorageEnabled
        cacheEnabled={false}
        incognito
        accessibilityLabel={label || ct('{title}: YouTube video player', { title: ct(TEXT.title) })}
        style={{ flex: 1, backgroundColor: '#000' }}
      />
    </View>
  );
}
