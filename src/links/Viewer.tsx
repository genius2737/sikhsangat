// The in-app viewer on phones (owner request D): the outside page in a WebView inside the app, under our header with
// Back and the source's name (app/view.tsx). Web pages stay in it, wherever they lead; another app's link (a phone
// number, a store or chat app) is never opened: a card says so (30 Nov 2026: nothing leaves the app). Nothing is fetched,
// stored or changed by us. The web version is Viewer.web.tsx.
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Text, View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { Button, type, useTheme, radius } from '@/ui';
import { LINK_TEXT, otherAppName, stayInViewer } from './logic';
import { crossSite, takenByApp } from './plan';
import { openLink } from './open';

// fallback: a news headline's own story card (src/news/StoryCard.tsx), shown above Try again when the page fails.
// (`title` is for the web version only: its card offers a search of the app; the phone's WebView shows any page.)
export default function Viewer({ url, source, fallback }: { url: string; source: string; fallback?: React.ReactNode; title?: string }) {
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
  const loaded = useRef(false);
  const current = useRef(url);
  // Every address the page asks for. Not a web page: not opened (a card says so). After the first page has loaded:
  //  - a link the app handles itself (audio, an official player, a SikhNet Play or SikhLive.com page) goes to openLink and
  //    plays in our own player or screen (takenByApp);
  //  - on an iPhone, a tap that moves to another site is loaded by the app itself, because iOS hands a tapped link to that
  //    site's own app when one is installed (a universal link), and a load the app starts is never handed over.
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean }) => {
    if (!stayInViewer(req.url)) { setOther(req.url); return false; }
    if (!loaded.current || req.isTopFrame === false) return true;
    if (takenByApp(req.url, url)) { openLink(req.url); return false; }
    if (Platform.OS === 'ios' && req.navigationType === 'click' && crossSite(req.url, current.current)) {
      web.current?.injectJavaScript(`window.location.assign(${JSON.stringify(req.url)}); true;`);
      return false;
    }
    return true;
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
        onLoadEnd={() => { loaded.current = true; setLoading(false); }}
        onNavigationStateChange={(n) => { canBack.current = n.canGoBack; if (n.url) current.current = n.url; }}
        onError={() => { setLoading(false); setFailed(true); }}
        setSupportMultipleWindows={false}
        // No long-press preview: on an iPhone it offers "Open in Safari", a way out of the app.
        allowsLinkPreview={false}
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
