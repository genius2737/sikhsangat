// The in-app viewer on phones (owner request D): the outside page in a WebView inside the app, under our header with
// Back and the source's name (app/view.tsx). Web pages stay in it, wherever they lead; another app's link (a phone
// number, a store or chat app) is never opened: a card says so (30 Nov 2026: nothing leaves the app). Nothing is fetched,
// stored or changed by us. The web version is Viewer.web.tsx.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Text, View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { Button, type, useTheme, radius } from '@/ui';
import { LINK_TEXT, otherAppName, stayInViewer } from './logic';

// fallback: a news headline's own story card (src/news/StoryCard.tsx), shown above Try again when the page fails.
// external: feat_inapp_links; only the website uses it (Viewer.web.tsx). Phones show every page here.
// (`framed` is for the web version only: the phone's WebView shows any page.)
export default function Viewer({ url, source, fallback }: { url: string; source: string; fallback?: React.ReactNode; external?: boolean; framed?: boolean }) {
  const t = useTheme();
  const web = useRef<WebView | null>(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [other, setOther] = useState<string | null>(null);
  const canBack = useRef(false);
  // Android Back goes back a page inside the viewer first, then closes it.
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (canBack.current) { web.current?.goBack(); return true; }
      return false;
    });
    return () => sub.remove();
  }, []);
  const otherName = other ? otherAppName(other) : null;
  const allow = (req: WebViewNavigation) => {
    if (stayInViewer(req.url)) return true;
    setOther(req.url);
    return false;
  };
  return (
    <View style={{ flex: 1 }}>
      {failed ? (
        <View style={{ padding: 16, gap: 12 }}>
          {fallback}
          <Text style={[type.body, { color: t.ink }]}>{LINK_TEXT.failed}</Text>
          <Button title={LINK_TEXT.retry} icon="refresh" tone="ghost" onPress={() => { setFailed(false); setLoading(true); web.current?.reload(); }} />
        </View>
      ) : null}
      {other ? (
        <View style={{ padding: 12, margin: 12, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, gap: 8 }}>
          <Text style={[type.body, { color: t.ink }]}>{otherName ? LINK_TEXT.otherApp(otherName) : LINK_TEXT.notOpened}</Text>
          <Button title="OK" tone="ghost" onPress={() => setOther(null)} />
        </View>
      ) : null}
      <WebView
        ref={web}
        source={{ uri: url }}
        // Every address goes through allow: react-native-webview hands addresses outside this list straight to the
        // phone (another app), without asking allow (review of 8181f90).
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={allow}
        onLoadEnd={() => setLoading(false)}
        onNavigationStateChange={(n) => { canBack.current = n.canGoBack; }}
        onError={() => { setLoading(false); setFailed(true); }}
        setSupportMultipleWindows={false}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction
        allowsBackForwardNavigationGestures
        javaScriptEnabled
        domStorageEnabled
        accessibilityLabel={`${source}: page`}
        style={{ flex: 1, opacity: failed ? 0 : 1 }}
      />
      {loading && !failed ? <ActivityIndicator style={{ position: 'absolute', top: 24, alignSelf: 'center' }} color={t.accent} /> : null}
    </View>
  );
}
