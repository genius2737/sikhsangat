// One of the owner's own News items (owner request v4, part 3d): our own card with its full text, inside the app.
// Opened from app/news.tsx. If the item has a link, it opens in the in-app viewer like every other link.
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack, useLocalSearchParams } from 'expo-router';
import { Button, Screen, useTheme } from '@/ui';
import { EmptyOffline, EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { TEXT, parseNews, type Item } from '@/news/logic';
import { StoryCard } from '@/news/StoryCard';
import { FavButton } from '@/favourites/FavSheet';
import { openLink } from '@/links/open';
import { isDeadHere } from '@/links/useWebDead';
import { HomeButton } from '@/page/WayOn';
import { useChrome, useHeaderTitle, useWords } from '@/chrome/useChrome';

export default function NewsItem() {
  const T = useWords(TEXT), ct = useChrome(), tr = useHeaderTitle();
  const { on } = useContent();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [item, setItem] = useState<Item | null | 'loading' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!API_URL || !on('news')) { setItem(null); return; }
    let live = true;
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 10000);
    setItem('loading');
    // 'Gone' only when the list arrived and the story is not in it; anything else is a failed load.
    fetch(`${API_URL}/api/news`, { signal: ctl.signal }).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => {
      const news = parseNews(j);
      if (live) setItem(news ? news.items.find((x) => x.id === id && x.own) ?? null : 'failed');
    }).catch(() => { if (live) setItem('failed'); }).finally(() => clearTimeout(timer));
    return () => { live = false; };
  }, [id, on, attempt]);
  return (
    <Screen>
      <Stack.Screen options={{ title: tr(TEXT.title), headerRight: () => (item && typeof item === 'object' ? <FavButton item={{ key: `news:${item.id}`, title: item.title }} /> : null) }} />
      {item === 'loading' ? <StateNote kind="loading" body={ct('Loading…')} />
        : item === 'failed' ? <StateNote kind="error" art={EmptyOffline} body={T.failed} action={T.retry} onAction={() => setAttempt((n) => n + 1)} />
        : !item ? <StateNote art={EmptySearch} body={T.ownGone}><HomeButton /></StateNote>
        : (
          <View style={{ gap: 12 }}>
            <StoryCard title={item.title} text={item.text} paper={item.sourceName} published={item.published} />
            {item.link && !isDeadHere(item.link) ? <Button title={ct('Open the link (shown here)')} icon="link-outline" tone="ghost" onPress={() => openLink(item.link, { title: item.title })} /> : null}
          </View>
        )}
    </Screen>
  );
}
