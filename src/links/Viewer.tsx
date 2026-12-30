// The in-app viewer on phones (owner request D): the outside page in a WebView inside the app, under our header with
// Back and the source's name (app/view.tsx). Web pages stay in it, wherever they lead; another app's link (a phone
// number, a store or chat app) is never opened: a card says so (30 Nov 2026: nothing leaves the app). Nothing is fetched,
// stored or changed by us. The web version is Viewer.web.tsx.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ActivityIndicator, BackHandler, Platform, Text, View } from 'react-native';
import { WebView, type WebViewNavigation } from 'react-native-webview';
import { Button, type, typo, useTheme, radius } from '@/ui';
import { LINK_TEXT, otherAppName, stayInViewer } from './logic';
import { useChrome, useSaid } from '@/chrome/useChrome';
import { crossSite, isPlayerFrame, takenByApp } from './plan';
import { openLink } from './open';
import { embedSource } from './embedSource';
import { useNoWayOut } from './noWayOut';

// fallback: a news headline's own story card (src/news/StoryCard.tsx), shown above Try again when the page fails.
// (`title` is for the web version only: its card offers a search of the app; the phone's WebView shows any page.)
// asPage: the person chose to see this page itself (Show the page in the app, or a reading page such as Sikh History), so
// links to other pages of the same site stay here; only audio and official players still go to our own player.
export default function Viewer({ url, source, fallback, asPage = false }: { url: string; source: string; fallback?: React.ReactNode; title?: string; asPage?: boolean }) {
  const ct = useChrome();
  const say = useSaid();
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
  const [src, setSrc] = useState(url);
  const page = useMemo(() => (isPlayerFrame(src) ? embedSource(src) : { uri: src }), [src]);
  const sent = useRef(new Map<string, number>());
  const lastSent = useRef(0);
  const noWayOut = useNoWayOut();
  // A new address for the same mounted viewer starts over (today every open mounts a new screen; review of 217a3ef).
  useEffect(() => {
    setSrc(url); current.current = url; loaded.current = false; sent.current.clear(); lastSent.current = 0;
    setLoading(true); setFailed(false); setOther(null); canBack.current = false;
  }, [url]);
  // Every address the page asks for, in the top frame:
  //  - not a web page: not opened (a card says so);
  //  - a link the app handles itself (audio, an official player, a SikhNet Play or SikhLive.com page, takenByApp): never
  //    loaded here; it goes to openLink and plays in our own player or screen. An iPhone tap always does; any other request
  //    (a page's own script or button, and every Android request, which does not say what is a tap) is sent at most once
  //    in 3 s per address and once a second in all, so a page that keeps trying cannot pile up screens;
  //  - a link that asks for a new window (target=_blank, window.open) is handled as a top-frame request: iOS reports it
  //    as not the top frame, then loads it here as 'other' (review of 217a3ef);
  //  - on Android, which never says whether a request is for a frame, an official player's embed address passes, so an
  //    embedded YouTube or SoundCloud player keeps working inside its page;
  //  - on an iPhone, a tap that moves to another host is loaded by the app itself (a new source): iOS hands a tapped
  //    link to that site's own app when one is installed (a universal link), but never a load the app starts.
  // Before the first page has loaded, only its own redirects and loads pass as they are; an iPhone tap is still handled.
  const allow = (req: WebViewNavigation & { isTopFrame?: boolean; hasTargetFrame?: boolean }) => {
    if (!stayInViewer(req.url)) { setOther(req.url); return false; }
    if (req.isTopFrame === false && req.hasTargetFrame !== false) return true;
    if (Platform.OS === 'android' && isPlayerFrame(req.url)) return true;
    const iosTap = Platform.OS === 'ios' && req.navigationType === 'click';
    if (!loaded.current && !iosTap) return true;
    if (takenByApp(req.url, url, { keepSite: asPage })) {
      const now = Date.now();
      const tap = iosTap || (now - (sent.current.get(req.url) || 0) > 3000 && now - lastSent.current > 1000);
      if (tap) { sent.current.set(req.url, now); lastSent.current = now; openLink(req.url); }
      return false;
    }
    if (iosTap && crossSite(req.url, current.current)) {
      // The same address again (after Back) needs a different source to load: its fragment is toggled.
      setSrc((s) => (s !== req.url ? req.url : req.url.includes('#') ? req.url.replace(/#.*$/, '') : `${req.url}#`));
      return false;
    }
    return true;
  };
  const otherLine = say(otherName ? LINK_TEXT.otherApp(otherName) : LINK_TEXT.notOpened);
  return (
    <View style={{ flex: 1 }}>
      {failed ? (
        <View style={{ padding: 16, gap: 12 }}>
          {fallback}
          <Text style={[typo('body', ct(LINK_TEXT.failed)), { color: t.ink }]}>{ct(LINK_TEXT.failed)}</Text>
          <Button title={ct(LINK_TEXT.retry)} icon="refresh" tone="ghost" onPress={() => { setFailed(false); setLoading(true); web.current?.reload(); }} />
        </View>
      ) : null}
      {other ? (
        <View style={{ padding: 12, margin: 12, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, gap: 8 }}>
          <Text style={[typo('body', otherLine), { color: t.ink }]}>{otherLine}</Text>
          <Button title="OK" tone="ghost" onPress={() => setOther(null)} />
        </View>
      ) : null}
      <WebView {...noWayOut}
        ref={web}
        source={page}
        // Every address goes through allow: react-native-webview hands addresses outside this list straight to the
        // phone (another app), without asking allow (review of 8181f90).
        originWhitelist={['*']}
        onShouldStartLoadWithRequest={allow}
        onLoadEnd={() => { loaded.current = true; setLoading(false); }}
        onNavigationStateChange={(n) => { canBack.current = n.canGoBack; if (n.url) current.current = n.url; }}
        onError={() => { setLoading(false); setFailed(true); }}
        setSupportMultipleWindows={false}
        allowsInlineMediaPlayback
        mediaPlaybackRequiresUserAction
        allowsBackForwardNavigationGestures
        javaScriptEnabled
        domStorageEnabled
        accessibilityLabel={ct('{site}: page', { site: source })}
        style={{ flex: 1, opacity: failed ? 0 : 1 }}
      />
      {loading && !failed ? <ActivityIndicator style={{ position: 'absolute', top: 24, alignSelf: 'center' }} color={t.accent} /> : null}
    </View>
  );
}
