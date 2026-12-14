// SikhNet Play's own page inside the phone app's WebView (their player page allows framing; checked in job 79).
// Only SikhNet's play site may load; nothing is downloaded or copied. The website has no frame for it (logic.ts, playerPlan).
import React from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { radius } from '@/theme';
import { sikhnetMayLoad } from './logic';

export default function SikhnetFrame({ url, label, onFailed }: { url: string; label: string; onFailed: () => void }) {
  return (
    <View style={{ width: '100%', height: 480, borderRadius: radius.card, overflow: 'hidden' }}>
      <WebView
        source={{ uri: url }} originWhitelist={['*']}
        onShouldStartLoadWithRequest={(r) => sikhnetMayLoad(r.url) || r.url === 'about:blank'}
        onError={onFailed} onHttpError={onFailed}
        mediaPlaybackRequiresUserAction allowsInlineMediaPlayback setSupportMultipleWindows={false}
        javaScriptEnabled domStorageEnabled accessibilityLabel={label} style={{ flex: 1 }}
      />
    </View>
  );
}
