// One of the owner's own News items (owner request v4, part 3d): our own card with its full text, inside the app.
// Opened from app/news.tsx. If the item has a link, it opens in the in-app viewer like every other link.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Button, Screen, useTheme } from '@/ui';
import { EmptySearch } from '@/art';
import { StateNote } from '@/listen/page';
import { API_URL, useContent } from '@/content';
import { TEXT as T, parseNews, type Item } from '@/news/logic';
import { StoryCard } from '@/news/StoryCard';
import { openLink } from '@/links/open';

export default function NewsItem() {
  const t = useTheme();
  const { on } = useContent();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [item, setItem] = useState<Item | null | 'loading'>('loading');
  useEffect(() => {
    if (!API_URL || !on('news')) { setItem(null); return; }
    let live = true;
    fetch(`${API_URL}/api/news`).then((r) => (r.ok ? r.json() : null)).then((j) => {
      const n = j ? parseNews(j) : null;
      if (live) setItem(n?.items.find((x) => x.id === id && x.own) ?? null);
    }).catch(() => { if (live) setItem(null); });
    return () => { live = false; };
  }, [id, on]);
  return (
    <Screen>
      <Stack.Screen options={{ title: T.title }} />
      {item === 'loading' ? <View style={{ padding: 24 }}><ActivityIndicator color={t.icon} /></View>
        : !item ? <StateNote art={EmptySearch} body={T.ownGone} />
        : (
          <View style={{ gap: 12 }}>
            <StoryCard title={item.title} text={item.text} paper={item.sourceName} published={item.published} />
            {item.link ? <Button title="Open the link (shown here)" icon="link-outline" tone="ghost" onPress={() => openLink(item.link, { title: item.title })} /> : null}
          </View>
        )}
    </Screen>
  );
}
