// The in-app page viewer on the web (owner request D; tightened by owner request v5, 2 Dec 2026; widened by the owner on
// 24 Dec 2026: every link opens inside the app, and on the web a page is shown inside the app where its site allows it).
// A page of a site on FRAME_SITES (src/links/webFrame.ts, sites whose own headers allow being shown inside another site)
// is shown in a frame, after the server has read that page's headers again (GET /api/framecheck, headers only). The
// frame has the shared sandbox (no popups, no top navigation: nothing inside can open a tab or move our page) and the
// website's Content-Security-Policy lets frames come only from those sites and the official players (csp.web.ts).
// Every other page gets the app's own card, which says plainly why it is not shown and has no button that leaves the
// app. No framing block is worked around: no proxy, no copy. The phone app shows every page in its own viewer
// (Viewer.tsx, react-native-webview).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Button, column, radius, type, typo, useTheme } from '@/ui';
import { LINK_TEXT } from './logic';
import { useChrome, useChromeLang, useSaid } from '@/chrome/useChrome';
import { router } from 'expo-router';
import { API_URL, useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { FRAME_REFERRER, FRAME_SANDBOX } from './embed';
import { framesOnWeb, notFramedReason } from './webFrame';

type Framing = 'checking' | 'allowed' | 'blocked' | 'unknown' | 'none';

// The server's answer for this page: allowed, blocked or unknown ('none' when the site is not one the website frames).
function useFraming(url: string): Framing {
  const may = framesOnWeb(url);
  const [state, setState] = useState<Framing>(may ? 'checking' : 'none');
  useEffect(() => {
    if (!may) { setState('none'); return; }
    let live = true;
    setState('checking');
    fetch(`${API_URL}/api/framecheck?url=${encodeURIComponent(url)}`)
      .then((r) => (r.ok ? r.json() : { framing: 'unknown' }))
      .then((j) => { if (live) setState(j && (j.framing === 'allowed' || j.framing === 'blocked') ? j.framing : 'unknown'); })
      .catch(() => { if (live) setState('unknown'); });
    return () => { live = false; };
  }, [url, may]);
  return state;
}

// fallback: a news headline's own story card (src/news/StoryCard.tsx), shown in place of the general card.
// Owner, 19 Dec 2026: nothing opens the other site, so the card has no button that leaves. Its next step stays inside
// the app: a search of the app for the page's title (when Search is on).
export default function Viewer({ url, source, fallback, title }: { url: string; source: string; fallback?: React.ReactNode; title?: string; asPage?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useSaid();
  const chromeLang = useChromeLang();
  const { on } = useContent();
  const lang = useAppLang();
  const framing = useFraming(url);
  const q = String(title || '').trim().slice(0, 80);
  if (framing === 'checking') return <View style={{ flex: 1, padding: 24 }}><ActivityIndicator color={t.ink} accessibilityLabel={say(LINK_TEXT.checking(source))} /></View>;
  if (framing === 'allowed') {
    return (
      <View testID="link-viewer-frame" style={{ flex: 1, backgroundColor: t.card }}>
        {React.createElement('iframe', {
          src: url,
          title: title ? `${title}: ${source}` : source,
          sandbox: FRAME_SANDBOX,
          referrerPolicy: FRAME_REFERRER,
          style: { border: 0, width: '100%', height: '100%', display: 'block', flex: 1 },
        })}
      </View>
    );
  }
  if (fallback) return <ScrollView style={{ flex: 1 }} contentContainerStyle={[column, { padding: 16 }]}>{fallback}</ScrollView>;
  // Why the page is not shown, in plain words: the site's own refusal when we know it, else the general rule.
  const whyEn = framing === 'blocked' ? LINK_TEXT.blocked(source)
    : framing === 'unknown' ? LINK_TEXT.unknown(source)
    : (chromeLang === 'en' && notFramedReason(url)) || LINK_TEXT.webPages(source); // the site's own reasons are written in English only
  // Scrolls, so everything stays reachable on a short screen (a phone on its side) with a long address (tester).
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={[column, { padding: 16 }]}>
      <View testID="link-viewer-card" style={{ borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ionicons name="shield-checkmark-outline" size={22} color={t.ink} />
          <Text accessibilityRole="header" style={[typo('label', ct(LINK_TEXT.blockedTitle), 16), { color: t.ink, flex: 1 }]}>{ct(LINK_TEXT.blockedTitle)}</Text>
        </View>
        <Text style={[typo('body', say(whyEn)), { color: t.ink }]}>{say(whyEn)}</Text>
        <Text style={[typo('small', ct(LINK_TEXT.phoneHint)), { color: t.sub }]}>{ct(LINK_TEXT.phoneHint)}</Text>
        <Text selectable style={[type.small, { color: t.sub }]}>{url}</Text>
        {on('search') && q ? (
          <View testID="link-viewer-search">
            <Button title={`${LINK_TEXT.searchApp[lang as 'en' | 'pa' | 'hi'] || LINK_TEXT.searchApp.en} “${q}”`} icon="search" tone="ghost" onPress={() => router.push({ pathname: '/search', params: { q } } as never)} />
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}
