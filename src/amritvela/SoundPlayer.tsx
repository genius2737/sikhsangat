// The Amritvela SoundCloud player on phones: our small page (soundcloudHtml) in a WebView. That page holds
// SoundCloud's official widget and tells us when it is ready or failed. Nothing is fetched, stored or proxied here.
// The web version is src/amritvela/SoundPlayer.web.tsx.
import React, { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import Constants from 'expo-constants';
import { isSoundCloudFrame, isSoundPlayerAddress, playerBaseUrl, readSoundMessage, soundcloudHtml, TEXT, type SoundReport } from './logic';

import { radius } from '@/theme';
import { useNoWayOut } from '@/links/noWayOut';
import { useChrome } from '@/chrome/useChrome';
const APP_ID = Constants.expoConfig?.android?.package ?? Constants.expoConfig?.ios?.bundleIdentifier;

export default function SoundPlayer({ onReport, volume = 100 }: { volume?: number; onReport: (r: SoundReport) => void }) {
  const ct = useChrome();
  const noWayOut = useNoWayOut();
  const source = useMemo(() => ({ html: soundcloudHtml(), baseUrl: playerBaseUrl(APP_ID) }), []);
  const base = source.baseUrl;
  // The app's Volume (0-100), through the player's own volume API in our page (window.ssSetVolume).
  const web = useRef<WebView<object> | null>(null);
  const set = (v: number) => web.current?.injectJavaScript(`window.ssSetVolume && window.ssSetVolume(${Math.round(v)}); true;`);
  useEffect(() => { set(volume); }, [volume]);
  // The player page and SoundCloud's widget stay inside; anything else is refused and dropped (owner v5, part 1.3).
  // Sub-frames: only SoundCloud's own (checked in Chromium: the widget opens no other frame).
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean }) => {
    if (isSoundPlayerAddress(req.url, base)) return true;
    if (req.isTopFrame === false) return isSoundCloudFrame(req.url);
    return false;
  };
  return (
    <View style={{ width: '100%', height: 400, borderRadius: radius.card, overflow: 'hidden' }}>
      <WebView {...noWayOut}
        ref={web}
        source={source}
        onLoadEnd={() => set(volume)}
        // originWhitelist ['*'] hands EVERY address to allow, which says no to anything but the player itself. A narrower
        // list would be worse: react-native-webview gives addresses outside its list to the phone (another app or the
        // browser) without asking allow. The tight list is the check in allow (owner v5, part 1.3).
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={allow}
        onMessage={(e) => { const r = readSoundMessage(e.nativeEvent.data); if (r) onReport(r); }}
        onError={() => onReport('failed')}
        mediaPlaybackRequiresUserAction
        allowsInlineMediaPlayback
        setSupportMultipleWindows={false}
        javaScriptEnabled
        domStorageEnabled
        cacheEnabled={false}
        incognito
        accessibilityLabel={ct('{title}: SoundCloud player', { title: ct(TEXT.title) })}
        style={{ flex: 1 }}
      />
    </View>
  );
}
