import React, { useState } from 'react';
import { Text } from 'react-native';
import { useAudioPlayer } from 'expo-audio';
import { Button, Card, H, P, Pill, Row, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';

export default function Listen() {
  const t = useTheme();
  const { content } = useContent();
  const [src, setSrc] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [playing, setPlaying] = useState(false);
  const player = useAudioPlayer(src);
  const items = [...content.radio.map((r) => ({ ...r, title: r.name, kind: 'Radio' })), ...content.kirtan.map((k) => ({ ...k, kind: 'Kirtan' }))];

  const play = (u: string, n: string) => { setSrc(u); setName(n); setPlaying(true); setTimeout(() => player.play(), 100); };
  const toggle = () => { if (playing) player.pause(); else player.play(); setPlaying(!playing); };

  return (
    <Screen>
      <H>Listen</H>
      {src ? <Card><P>Now playing: {name}</P><Row><Pill label={playing ? 'Pause' : 'Play'} active onPress={toggle} /></Row></Card> : null}
      {items.length === 0 ? <Card><P muted>No stations or kirtan have been added yet. Add licensed audio URLs from the admin dashboard.</P></Card> : null}
      {items.map((i) => (
        <Card key={i.id}>
          <Text style={[type.heading, { color: t.ink }]}>{i.title}</Text>
          <P muted style={{ marginBottom: 12 }}>{i.kind}{i.artist ? ' · ' + i.artist : ''}{i.theme ? ' · ' + i.theme : ''}</P>
          <Button title="Play" onPress={() => play(i.url, i.title)} />
        </Card>
      ))}
    </Screen>
  );
}
