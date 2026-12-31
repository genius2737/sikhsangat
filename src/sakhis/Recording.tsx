// A sakhi read aloud by a person, in the language on screen: the button shows only where a recording has been added in the
// dashboard with who reads it. Never a computer voice: the stories name the Gurus (src/learn/sacred.ts has the rule).
import React from 'react';
import { Text, View } from 'react-native';
import { Button, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { WithSave } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import { API_URL } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import type { ListenItem } from '@/listen/logic';
import { recordingOf, type Sakhi } from './logic';

export function Recording({ story, lang, title }: { story: Sakhi; lang: 'en' | 'pa' | 'hi'; title: string }) {
  const t = useTheme();
  const ct = useChrome();
  const { item: current, phase, play, toggle } = useListen();
  const found = recordingOf(story, lang);
  if (!found) return null;
  const key = `sakhi:${story.id}:${lang}`, mine = current?.key === key;
  const playing = mine && (phase === 'playing' || phase === 'loading' || phase === 'buffering');
  const by = ct('Read by {name}', { name: found.by });
  const item: ListenItem = { key, id: `${story.id}:${lang}`, kind: 'kirtan', title, artist: found.by, theme: '', note: '', url: found.url, license: '', credit: by, home: `/sakhi/${story.id}` };
  const start = () => play(item);
  return (
    <View style={{ alignItems: 'flex-start', marginBottom: 16 }}>
      <WithSave item={saveListen(item, API_URL)}><Button title={playing ? ct('Pause the story') : ct('Listen to the story')} tone="ghost" icon={playing ? 'pause' : 'play'} onPress={() => (mine ? toggle() : start())} /></WithSave>
      <Text style={[typo('small', by), { color: t.sub, marginTop: 4 }]}>{by}</Text>
    </View>
  );
}
