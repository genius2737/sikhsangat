// SoundCloud's official widget on phones: our small page (playerPage) in a WebView. It reports the widget's events and
// takes play, pause, next and prev through the Widget API. Only SoundCloud's own frames may load; nothing else.
import React, { forwardRef, useImperativeHandle, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import Constants from 'expo-constants';
import { radius } from '@/theme';
import { pageMayLoad, playerPage, readPage, type Command, type Heard } from './logic';
import type { PlayerHandle } from './SoundCloudPlayer.web';
import { useNoWayOut } from '@/links/noWayOut';

const APP_ID = Constants.expoConfig?.android?.package ?? Constants.expoConfig?.ios?.bundleIdentifier ?? 'app';
const BASE = `https://${String(APP_ID).split('.').reverse().join('.') || 'app.local'}`;
type Props = { widgetUrl: string; label: string; onHeard: (h: Heard | 'timeout') => void };

const SoundCloudPlayer = forwardRef<PlayerHandle, Props>(function SoundCloudPlayer({ widgetUrl, label, onHeard }, handle) {
  const noWayOut = useNoWayOut();
  const web = useRef<WebView<object> | null>(null);
  const source = useMemo(() => ({ html: playerPage(widgetUrl), baseUrl: BASE }), [widgetUrl]);
  useImperativeHandle(handle, () => ({
    send: (c: Command) => web.current?.injectJavaScript(`window.ssCmd && window.ssCmd(${JSON.stringify(c)}); true;`),
  }));
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean }) => {
    if (req.url === BASE || req.url === `${BASE}/`) return true;
    return pageMayLoad(req.url, req.isTopFrame);
  };
  return (
    <View style={{ width: '100%', height: 400, borderRadius: radius.card, overflow: 'hidden' }}>
      <WebView {...noWayOut}
        ref={web} source={source}
        originWhitelist={['*']} onShouldStartLoadWithRequest={allow}
        onMessage={(e) => { const h = readPage(e.nativeEvent.data); if (h) onHeard(h); }}
        onError={() => onHeard({ event: 'error' })}
        mediaPlaybackRequiresUserAction allowsInlineMediaPlayback setSupportMultipleWindows={false}
        javaScriptEnabled domStorageEnabled cacheEnabled={false} incognito
        accessibilityLabel={label} style={{ flex: 1 }}
      />
    </View>
  );
});
export default SoundCloudPlayer;
