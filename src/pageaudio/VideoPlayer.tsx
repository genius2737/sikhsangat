// A video file from a SikhLive.com page, played on the Recordings screen (phones): our small page with one <video> in a
// WebView. Nothing else may load in it, and it never opens another app or page. The web version is VideoPlayer.web.tsx.
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { radius, useTheme } from '@/ui';
import { videoPage } from './video';
import { useNoWayOut } from '@/links/noWayOut';

export default function VideoPlayer({ url, label, onFailed }: { url: string; label: string; onFailed: () => void }) {
  const noWayOut = useNoWayOut();
  // The frame behind the picture takes the ink colour (the darkest in the palette), never a colour of its own.
  const t = useTheme();
  const source = useMemo(() => ({ html: videoPage(url, t.ink) }), [url, t.ink]);
  // Only our own page (about:blank) and the video file itself; every other address is refused.
  const allow = (req: WebViewNavigation) => req.url === 'about:blank' || req.url.startsWith('about:srcdoc') || req.url === url;
  return (
    <View style={{ width: '100%', aspectRatio: 16 / 9, borderRadius: radius.card, overflow: 'hidden', backgroundColor: t.ink }}>
      <WebView {...noWayOut}
        source={source} originWhitelist={['*']} onShouldStartLoadWithRequest={allow}
        onMessage={(e) => { if (e.nativeEvent.data === 'video-error') onFailed(); }}
        onError={onFailed} allowsInlineMediaPlayback allowsFullscreenVideo mediaPlaybackRequiresUserAction={false}
        setSupportMultipleWindows={false} javaScriptEnabled accessibilityLabel={label} style={{ flex: 1, backgroundColor: t.ink }}
      />
    </View>
  );
}
