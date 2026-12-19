// The in-app page viewer on the web (owner request D; tightened by owner request v5, 2 Dec 2026).
// The website frames only the official players on the allowlist (backend/mediaresolve.js; the page's
// Content-Security-Policy frame-src says the same, src/links/csp.web.ts), so another site's page is never framed here:
// the app shows its own card, or a news headline's own story card. There is no button that leaves the app, and no
// framing block is worked around: no proxy, no copy. The phone app shows the page in its own viewer (Viewer.tsx).
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Button, type, useTheme, radius } from '@/ui';
import { FRAME_REFERRER, FRAME_SANDBOX } from './embed';
import { LINK_TEXT } from './logic';
import { EXTERNAL_TEXT } from './plan';
import { openWebsite } from './external';
import { langOf } from '../search/logic';

// fallback: a news headline's own story card (src/news/StoryCard.tsx), shown in place of the general card.
// external (feat_inapp_links on and feat_stay_in_app off): the card has one plainly labelled button, because the site does
// not allow its pages inside other sites. Nothing is copied or framed. Otherwise the card has no button.
export default function Viewer({ url, source, fallback, external, framed }: { url: string; source: string; fallback?: React.ReactNode; external?: boolean; framed?: boolean }) {
  const t = useTheme();
  const lang = langOf(typeof Intl !== 'undefined' ? Intl.DateTimeFormat().resolvedOptions().locale : 'en');
  if (framed) return <Page url={url} source={source} />;
  if (fallback) return <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>{fallback}</ScrollView>;
  // Scrolls, so everything stays reachable on a short screen (a phone on its side) with a long address (tester).
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16 }}>
      <View testID="link-viewer-card" style={{ borderRadius: radius.card, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
          <Ionicons name="shield-checkmark-outline" size={22} color={t.ink} />
          <Text accessibilityRole="header" style={[type.label, { color: t.ink, flex: 1, fontSize: 16 }]}>{LINK_TEXT.blockedTitle}</Text>
        </View>
        <Text style={[type.body, { color: t.ink }]}>{LINK_TEXT.webPages(source)}</Text>
        <Text style={[type.small, { color: t.sub }]}>{LINK_TEXT.phoneHint}</Text>
        <Text selectable style={[type.small, { color: t.sub }]}>{url}</Text>
        {external ? (
          <View testID="link-viewer-external" style={{ gap: 6 }}>
            <Button title={EXTERNAL_TEXT.button[lang]} icon="open-outline" onPress={() => openWebsite(url)}
              accessibilityLabel={`${EXTERNAL_TEXT.button[lang]}. ${EXTERNAL_TEXT.note[lang]}`} />
            <Text style={[type.small, { color: t.sub }]}>{EXTERNAL_TEXT.note[lang]}</Text>
          </View>
        ) : null}
      </View>
    </ScrollView>
  );
}

// A SikhNet Play track page (the one page app/view.tsx asks to have framed). Same sandbox as the official players: it
// cannot open windows or leave the app, and it is given no permission to start sound by itself.
function Page({ url, source }: { url: string; source: string }) {
  const t = useTheme();
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [tries, setTries] = useState(0);
  useEffect(() => {
    const id = setTimeout(() => setState((s) => (s === 'loading' ? 'failed' : s)), 20000);
    return () => clearTimeout(id);
  }, [url, tries]);
  if (state === 'failed') {
    return (
      <View style={{ padding: 16, gap: 12 }} accessibilityLiveRegion="polite">
        <Text style={[type.body, { color: t.ink }]}>{LINK_TEXT.failed}</Text>
        <Button title={LINK_TEXT.retry} icon="refresh" tone="ghost" onPress={() => { setState('loading'); setTries((n) => n + 1); }} />
      </View>
    );
  }
  return (
    <View testID="link-viewer-page" style={{ flex: 1 }}>
      {React.createElement('iframe', {
        key: tries,
        src: url,
        title: `${source}: page`,
        onLoad: () => setState('ready'),
        referrerPolicy: FRAME_REFERRER,
        sandbox: FRAME_SANDBOX,
        style: { border: 0, width: '100%', height: '100%', display: 'block', background: t.card },
      })}
      {state === 'loading' ? <ActivityIndicator style={{ position: 'absolute', top: 24, alignSelf: 'center' }} color={t.accent} /> : null}
    </View>
  );
}
