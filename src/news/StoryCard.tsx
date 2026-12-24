// Our own card for one news item (owner request v4, part 3b): the headline, the snippet, the paper and the date and time.
// Shown when a paper's page cannot be shown inside the app, and for the owner's own items (with their full text).
// No button leaves the app; no article text or photo is copied.
import React from 'react';
import { Text, View } from 'react-native';
import { type, typo, useIconText, useTheme } from '@/ui';
import { dateLocale, useChromeLang } from '@/chrome/useChrome';
import { storyTime } from './logic';

// Set as a page: the headline first, then who and when, then the words under a hairline.
export function StoryCard({ title, snippet, text, paper, published, note }: { title: string; snippet?: string; text?: string; paper: string; published: string; note?: string }) {
  const t = useTheme();
  const it = useIconText();
  return (
    <View testID="news-story-card" style={{ gap: 10 }}>
      <Text accessibilityRole="header" style={[typo('title', title), { color: t.ink }]}>{title}</Text>
      <Text style={[type.small, { color: it, borderBottomWidth: 1, borderBottomColor: t.line, paddingBottom: 12 }]}>{[paper, storyTime(published, dateLocale(useChromeLang()))].filter(Boolean).join(' · ')}</Text>
      {text ? text.split(/\n+/).filter(Boolean).map((x, i) => <Text key={i} selectable style={[typo('reading', x), { color: t.ink }]}>{x}</Text>)
        : snippet ? <Text selectable style={[typo('reading', snippet), { color: t.ink }]}>{snippet}</Text> : null}
      {note ? <Text style={[type.small, { color: t.sub }]}>{note}</Text> : null}
    </View>
  );
}
