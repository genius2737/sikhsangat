// The in-app page viewer on the web (owner request D; tightened by owner request v5, 2 Dec 2026).
// The website frames only the official players on the allowlist (backend/mediaresolve.js; the page's
// Content-Security-Policy frame-src says the same, src/links/csp.web.ts), so another site's page is never framed here:
// the app shows its own card, or a news headline's own story card. There is no button that leaves the app, and no
// framing block is worked around: no proxy, no copy. The phone app shows the page in its own viewer (Viewer.tsx).
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { type, useTheme, radius } from '@/ui';
import { LINK_TEXT } from './logic';

// fallback: a news headline's own story card (src/news/StoryCard.tsx), shown in place of the general card.
export default function Viewer({ url, source, fallback }: { url: string; source: string; fallback?: React.ReactNode }) {
  const t = useTheme();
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
      </View>
    </ScrollView>
  );
}
