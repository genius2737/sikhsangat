// Photo Gallery under News (owner request v4, part 3e): photos the owner or an admin added in the dashboard, each with
// its credit or permission note. It starts empty. Photos come only from our own server; none are taken from the papers.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View, useWindowDimensions } from 'react-native';
import { Stack } from 'expo-router';
import { P, radius, Screen, type, typo, useTheme } from '@/ui';
import { EmptyOffline, EmptySaved, EmptySearch } from '@/art';
import { StateNote } from '@/listen/page';
import { API_URL, useContent } from '@/content';
import { TEXT as T, parseGallery, type Photo } from '@/news/logic';

export default function NewsGallery() {
  const t = useTheme();
  const { on } = useContent();
  const { width } = useWindowDimensions();
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const load = () => {
    setState('loading');
    fetch(`${API_URL}/api/news/gallery`).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { setPhotos(parseGallery(j)); setState('ready'); })
      .catch(() => setState('failed'));
  };
  useEffect(() => { if (API_URL && on('news')) load(); }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  const title = <Stack.Screen options={{ title: T.gallery }} />;
  if (!on('news')) return <Screen>{title}<StateNote art={EmptySearch} body={T.off} /></Screen>;
  if (!API_URL) return <Screen>{title}<StateNote art={EmptyOffline} body={T.noServer} /></Screen>;
  const cols = width >= 900 ? 3 : width >= 560 ? 2 : 1;
  const w = (Math.min(width, 1100) - 40 - (cols - 1) * 12) / cols;
  return (
    <Screen>
      {title}
      <P muted>{T.galleryIntro}</P>
      {state === 'loading' ? <View style={{ padding: 24 }}><ActivityIndicator color={t.icon} /></View> : null}
      {state === 'failed' ? <StateNote art={EmptyOffline} body={T.failed} action={T.retry} onAction={load} /> : null}
      {state === 'ready' && photos && !photos.length ? <StateNote art={EmptySaved} body={T.galleryEmpty} /> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, rowGap: 24, marginTop: 16 }}>
        {(photos || []).map((p) => (
          <View key={p.id} style={{ width: w, gap: 6 }}>
            <Image source={{ uri: API_URL + p.src }} accessibilityLabel={p.caption || 'Photo'} resizeMode="cover" style={{ width: '100%', height: w * 0.66, borderRadius: radius.card, backgroundColor: t.sunk }} />
            {p.caption ? <Text style={[typo('bodyStrong', p.caption), { color: t.ink }]}>{p.caption}</Text> : null}
            <Text style={[type.small, { color: t.sub }]}>{T.credit_(p.credit)}</Text>
          </View>
        ))}
      </View>
    </Screen>
  );
}
