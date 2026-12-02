// Photo Gallery under News (owner request v4, part 3e): photos the owner or an admin added in the dashboard, each with
// its credit or permission note. It starts empty. Photos come only from our own server; none are taken from the papers.
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Text, View, useWindowDimensions } from 'react-native';
import { Stack } from 'expo-router';
import { Button, Card, P, Screen, type, useTheme } from '@/ui';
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
  if (!on('news')) return <Screen>{title}<Card><P>{T.off}</P></Card></Screen>;
  if (!API_URL) return <Screen>{title}<Card><P>{T.noServer}</P></Card></Screen>;
  const cols = width >= 900 ? 3 : width >= 560 ? 2 : 1;
  const w = (Math.min(width, 1100) - 40 - (cols - 1) * 12) / cols;
  return (
    <Screen>
      {title}
      <P muted>{T.galleryIntro}</P>
      {state === 'loading' ? <View style={{ padding: 24 }}><ActivityIndicator color={t.icon} /></View> : null}
      {state === 'failed' ? <Card style={{ marginTop: 12 }}><P>{T.failed}</P><Button title={T.retry} tone="ghost" onPress={load} style={{ marginTop: 10 }} /></Card> : null}
      {state === 'ready' && photos && !photos.length ? <Card style={{ marginTop: 12 }}><P>{T.galleryEmpty}</P></Card> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 12 }}>
        {(photos || []).map((p) => (
          <View key={p.id} style={{ width: w, borderRadius: 16, overflow: 'hidden', backgroundColor: t.card, borderWidth: 1, borderColor: t.line }}>
            <Image source={{ uri: API_URL + p.src }} accessibilityLabel={p.caption || 'Photo'} resizeMode="cover" style={{ width: '100%', height: w * 0.66, backgroundColor: t.line }} />
            <View style={{ padding: 12, gap: 4 }}>
              {p.caption ? <Text style={[type.bodyStrong, { color: t.ink }]}>{p.caption}</Text> : null}
              <Text style={[type.small, { color: t.sub }]}>{T.credit_(p.credit)}</Text>
            </View>
          </View>
        ))}
      </View>
    </Screen>
  );
}
