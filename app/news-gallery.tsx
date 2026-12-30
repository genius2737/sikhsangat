// Photo Gallery under News (owner request v4, part 3e): photos the owner or an admin added in the dashboard, each with
// its credit or permission note. It starts empty. Photos come only from our own server; none are taken from the papers.
import React, { useEffect, useState } from 'react';
import { Image, Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Cols, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { EmptyOffline, EmptySaved, EmptySearch } from '@/art';
import { StateNote } from '@/page/parts';
import { API_URL, useContent } from '@/content';
import { TEXT, parseGallery, type Photo } from '@/news/logic';
import { HomeButton } from '@/page/WayOn';
import { useChrome, useHeaderTitle, useWords } from '@/chrome/useChrome';

export default function NewsGallery() {
  const t = useTheme();
  const T = useWords(TEXT), ct = useChrome(), tr = useHeaderTitle();
  const { on } = useContent();
  const [photos, setPhotos] = useState<Photo[] | null>(null);
  const [state, setState] = useState<'loading' | 'ready' | 'failed'>('loading');
  const load = () => {
    setState('loading');
    fetch(`${API_URL}/api/news/gallery`).then((r) => (r.ok ? r.json() : Promise.reject())).then((j) => { setPhotos(parseGallery(j)); setState('ready'); })
      .catch(() => setState('failed'));
  };
  useEffect(() => { if (API_URL && on('news')) load(); }, [on]); // eslint-disable-line react-hooks/exhaustive-deps
  const title = <Stack.Screen options={{ title: tr(TEXT.gallery) }} />;
  if (!on('news')) return <Screen grid>{title}<StateNote art={EmptySearch} body={T.off}><HomeButton /></StateNote></Screen>;
  if (!API_URL) return <Screen grid>{title}<StateNote art={EmptyOffline} body={T.noServer}><HomeButton /></StateNote></Screen>;
  return (
    <Screen grid>
      {title}
      <P muted>{T.galleryIntro}</P>
      {state === 'loading' ? <StateNote kind="loading" body={ct('Loading…')} /> : null}
      {state === 'failed' ? <StateNote art={EmptyOffline} body={T.galleryFailed} action={T.retry} onAction={load} /> : null}
      {state === 'ready' && photos && !photos.length ? <StateNote art={EmptySaved} body={T.galleryEmpty} /> : null}
      <View style={{ marginTop: 16 }}><Cols>
        {(photos || []).map((p) => (
          <View key={p.id} style={{ gap: 6, marginBottom: 24 }}>
            <Image source={{ uri: API_URL + p.src }} accessibilityLabel={p.caption || ct('Photo')} resizeMode="cover" style={{ width: '100%', aspectRatio: 1.5, borderRadius: radius.card, backgroundColor: t.sunk }} />
            {p.caption ? <Text style={[typo('bodyStrong', p.caption), { color: t.ink }]}>{p.caption}</Text> : null}
            <Text style={[typo('small', T.credit_(p.credit)), { color: t.sub }]}>{T.credit_(p.credit)}</Text>
          </View>
        ))}
      </Cols></View>
    </Screen>
  );
}
