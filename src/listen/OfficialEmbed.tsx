// A station's official embed player (the frame its own page shows) on phones, in a WebView. Used only for a Radio or
// Kirtan row with no direct stream whose broadcaster allows framing (the dashboard's embed field, https only), and only
// after the person taps the row. Nothing plays by itself: the person presses the station's own play button. Nothing is
// fetched, stored or proxied by us. A link the person taps inside it opens in the browser. Web: OfficialEmbed.web.tsx.
import React from 'react';
import { Linking, View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';

export const EMBED_HEIGHT = 170;
const hostOf = (u: string) => { try { return new URL(u).host; } catch { return ''; } };

export default function OfficialEmbed({ url, title, onFailed }: { url: string; title: string; onFailed: () => void }) {
  const host = hostOf(url);
  // The player's own pages stay in the frame; anything else opens in the browser.
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean }) => {
    if (req.isTopFrame === false || hostOf(req.url) === host || req.url === 'about:blank') return true;
    Linking.openURL(req.url).catch(() => {});
    return false;
  };
  return (
    <View style={{ width: '100%', height: EMBED_HEIGHT, borderRadius: 16, overflow: 'hidden', backgroundColor: '#fff' }}>
      <WebView
        source={{ uri: url }}
        originWhitelist={['https://*']}
        onShouldStartLoadWithRequest={allow}
        onError={onFailed}
        onHttpError={(e) => { if (e.nativeEvent.statusCode >= 400) onFailed(); }}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction
        setSupportMultipleWindows={false}
        javaScriptEnabled
        domStorageEnabled
        cacheEnabled={false}
        incognito
        accessibilityLabel={`${title}: the station's own player`}
        style={{ flex: 1 }}
      />
    </View>
  );
}
