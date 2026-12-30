// One News item on our own card: one of the owner's own (owner request v4, part 3d) with its full text, opened from
// app/news.tsx, or a paper's story that a news alert was about (src/alerts), with the way to the whole story in the in-app viewer.
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, Screen, useTheme } from '@/ui';
import { EmptyOffline, EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { CACHE_KEY, TEXT, readCache, shownHeadline, type Item } from '@/news/logic';
import { loadNews } from '@/news/feed';
import { StoryCard } from '@/news/StoryCard';
import { FavButton } from '@/favourites/FavSheet';
import { HowButton } from '@/howto/Button';
import { openLink } from '@/links/open';
import { isDeadHere } from '@/links/useWebDead';
import { HomeButton } from '@/page/WayOn';
import { dateLocale, useChrome, useChromeLang, useHeaderTitle, useSaid, useWords } from '@/chrome/useChrome';

export default function NewsItem() {
  const T = useWords(TEXT), ct = useChrome(), tr = useHeaderTitle();
  const say = useSaid(), locale = dateLocale(useChromeLang());
  const { on } = useContent();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const [item, setItem] = useState<Item | null | 'loading' | 'failed'>('loading');
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    if (!API_URL || !on('news')) { setItem(null); return; }
    let live = true;
    setItem('loading');
    // The list News already has, else a new one (a story may have come since). With no answer, the list saved on this phone.
    // 'Gone' only when the list arrived and the story is not in it; anything else is a failed load.
    (async () => {
      const find = (list?: Item[]) => list?.find((x) => x.id === id);
      let news = await loadNews(attempt > 0);
      if (news && !find(news.items)) news = await loadNews(true);
      const found = find(news?.items) ?? (news ? undefined : find(readCache(await AsyncStorage.getItem(CACHE_KEY).catch(() => null))?.news.items));
      if (live) setItem(found ?? (news ? null : 'failed'));
    })();
    return () => { live = false; };
  }, [id, on, attempt]);
  const headline = item && typeof item === 'object' ? shownHeadline(item.title, locale, say) : '';
  return (
    <Screen>
      <Stack.Screen options={{ title: tr(TEXT.title), headerRight: () => <View style={{ flexDirection: 'row' }}><HowButton />{item && typeof item === 'object' ? <FavButton item={{ key: `news:${item.id}`, title: headline }} /> : null}</View> }} />
      {item === 'loading' ? <StateNote kind="loading" body={ct('Loading…')} />
        : item === 'failed' ? <StateNote kind="error" art={EmptyOffline} body={T.failed} action={T.retry} onAction={() => setAttempt((n) => n + 1)} />
        : !item ? <StateNote art={EmptySearch} body={T.ownGone} action={T.toNews} onAction={() => router.replace('/news')}><HomeButton /></StateNote>
        : (
          <View style={{ gap: 12 }}>
            <StoryCard title={headline} text={item.text} snippet={item.snippet} paper={ct(item.sourceName)} published={item.published} />
            {item.own && item.link && !isDeadHere(item.link) ? <Button title={ct('Open the link (shown here)')} icon="link-outline" tone="ghost" onPress={() => openLink(item.link, { title: headline })} /> : null}
            {!item.own ? <Button title={T.readFull} icon="newspaper-outline" onPress={() => openLink(item.link, { title: headline, source: item.sourceName, snippet: item.snippet, published: item.published })} /> : null}
            <Button title={T.toNews} tone="ghost" onPress={() => router.replace('/news')} />
          </View>
        )}
    </Screen>
  );
}
