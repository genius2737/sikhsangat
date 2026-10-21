import React from 'react';
import { Text } from 'react-native';
import { router } from 'expo-router';
import { Card, H, P, Screen } from '@/ui';
import { useApp } from '@/store';
import { NITNEM } from '@/data/nitnem';

export default function Favorites() {
  const { state } = useApp();
  const open = (k: string) => {
    const [kind, v] = k.split(':');
    if (kind === 'bani') { const b = NITNEM.find((x) => String(x.id) === v); router.push({ pathname: '/bani/[id]', params: { id: v, title: b?.title || 'Bani' } }); }
    else if (kind === 'hukamnama') router.push('/hukamnama');
    else router.push('/sggs');
  };
  const label = (k: string) => { const [kind, v] = k.split(':'); return kind === 'bani' ? NITNEM.find((x) => String(x.id) === v)?.title || 'Bani ' + v : kind === 'ang' ? 'Ang ' + v : 'Hukamnama ' + (v || ''); };
  return (
    <Screen>
      <H>Saved</H>
      {state.favorites.length === 0 ? <P muted>Nothing saved yet. Tap “Save” inside any reader.</P> : null}
      {state.favorites.map((k) => (<Card key={k} onPress={() => open(k)}><Text style={{ fontWeight: '700' }}>{label(k)}</Text></Card>))}
    </Screen>
  );
}
