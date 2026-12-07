// Our own card for one news item (owner request v4, part 3b): the headline, the snippet, the paper and the date and time.
// Shown when a paper's page cannot be shown inside the app, and for the owner's own items (with their full text).
// No button leaves the app; no article text or photo is copied.
import React from 'react';
import { Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { fonts, type, useIconText, useTheme } from '@/ui';
import { hasGurmukhi, storyTime } from './logic';

export function StoryCard({ title, snippet, text, paper, published, note }: { title: string; snippet?: string; text?: string; paper: string; published: string; note?: string }) {
  const t = useTheme();
  const it = useIconText();
  const g = (v: string) => (hasGurmukhi(v) ? { fontFamily: fonts.gurmukhi } : null);
  return (
    <View testID="news-story-card" style={{ borderRadius: 20, borderWidth: 1, borderColor: t.line, backgroundColor: t.card, padding: 16, gap: 10 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Ionicons name="newspaper-outline" size={18} color={t.sub} />
        <Text style={[type.small, { color: it, fontWeight: '700', flex: 1 }]}>{[paper, storyTime(published)].filter(Boolean).join(' · ')}</Text>
      </View>
      <Text accessibilityRole="header" style={[type.heading, g(title), { color: t.ink, fontSize: 19 }]}>{title}</Text>
      {text ? text.split(/\n+/).filter(Boolean).map((x, i) => <Text key={i} selectable style={[type.body, g(x), { color: t.ink }]}>{x}</Text>)
        : snippet ? <Text selectable style={[type.body, g(snippet), { color: t.ink }]}>{snippet}</Text> : null}
      {note ? <Text style={[type.small, { color: t.sub }]}>{note}</Text> : null}
    </View>
  );
}
