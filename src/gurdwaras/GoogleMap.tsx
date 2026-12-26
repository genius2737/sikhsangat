// Google's own map on phones, in a WebView (the website's frame, with the same rules, is GoogleMap.web.tsx). The WebView
// holds our own small page with the map's frame (googleFrame.ts) and may load the map's own addresses only
// (googleMapMayLoad in backend/mediaresolve.js): a place page, a sign-in, the Maps app or any other link is dropped.
import React, { useEffect, useMemo, useRef } from 'react';
import { View } from 'react-native';
import { WebView } from 'react-native-webview';
import { googleMapMayLoad, isGoogleMapEmbed } from '@/links/embed';
import { useNoWayOut } from '@/links/noWayOut';
import { radius } from '@/theme';
import { useTheme } from '@/ui';
import { GOOGLE_LOAD_MS, googlePage } from './googleFrame';

export default function GoogleMap({ url, title, height, onFailed, onLoaded }: { url: string; title: string; height: number; onFailed: () => void; onLoaded?: () => void }) {
  const t = useTheme();
  const noWayOut = useNoWayOut();
  const allowed = isGoogleMapEmbed(url);
  const html = useMemo(() => googlePage(url, title), [url, title]);
  const failed = useRef(onFailed); failed.current = onFailed;
  const loaded = useRef(false);
  useEffect(() => {
    if (!allowed) { failed.current(); return; }
    loaded.current = false;
    const timer = setTimeout(() => { if (!loaded.current) failed.current(); }, GOOGLE_LOAD_MS);
    return () => clearTimeout(timer);
  }, [url, allowed]);
  if (!allowed) return null;
  const allow = (r: { url: string }) => googleMapMayLoad(r.url);
  return (
    <View testID="google-map" style={{ width: '100%', height, borderRadius: radius.card, overflow: 'hidden', backgroundColor: t.card }}>
      <WebView {...noWayOut}
        source={{ html }}
        // ['*'] hands every address to the check below; a narrower list would give the others to the phone (OfficialEmbed.tsx).
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={allow}
        onMessage={(e) => { if (e.nativeEvent.data === 'loaded') { loaded.current = true; onLoaded?.(); } else if (e.nativeEvent.data === 'failed') failed.current(); }}
        onError={() => failed.current()}
        setSupportMultipleWindows={false}
        javaScriptCanOpenWindowsAutomatically={false}
        javaScriptEnabled
        domStorageEnabled
        cacheEnabled={false}
        incognito
        nestedScrollEnabled
        accessibilityLabel={title}
        style={{ flex: 1 }}
      />
    </View>
  );
}
