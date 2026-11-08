// The Amritvela player on phones: our small player page (playerHtml) in a WebView. That page holds
// YouTube's official embedded player and tells us whether it shows the live stream or recent videos.
// Nothing is fetched, stored or proxied here. The web version is src/amritvela/Player.web.tsx.
import React, { useMemo } from 'react';
import { Linking, View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import Constants from 'expo-constants';
import { isPlayerAddress, playerBaseUrl, playerHtml, readMessage, TEXT, type PlayerReport } from './logic';

const APP_ID = Constants.expoConfig?.android?.package ?? Constants.expoConfig?.ios?.bundleIdentifier;

export default function AmritvelaPlayer({ onReport }: { onReport: (r: PlayerReport) => void }) {
  const source = useMemo(() => ({ html: playerHtml(), baseUrl: playerBaseUrl(APP_ID) }), []);
  const base = source.baseUrl;

  // The player page and YouTube's embeds stay in the WebView. Anything else the person taps inside
  // the player (for example YouTube's own "Watch on YouTube") opens in the YouTube app or browser.
  // iOS also asks about loads inside YouTube's own frame (isTopFrame false): those are left alone.
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean }) => {
    if (req.isTopFrame === false || isPlayerAddress(req.url, base)) return true;
    Linking.openURL(req.url).catch(() => {});
    return false;
  };

  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, backgroundColor: '#000', borderRadius: 16, overflow: 'hidden' }}>
      <WebView
        source={source}
        originWhitelist={['https://*', 'about:*']}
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
        accessibilityLabel={`${TEXT.title}: YouTube video player`}
        style={{ flex: 1, backgroundColor: '#000' }}
      />
    </View>
  );
}
