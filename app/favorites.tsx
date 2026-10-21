import React from 'react';
import { Text } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Card, H, P, Screen, type, useTheme, IconChip } from '@/ui';
import { useApp } from '@/store';
import { NITNEM } from '@/data/nitnem';

export default function Favorites() {
  const t = useTheme();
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
      {state.favorites.map((k) => (<Card key={k} onPress={() => open(k)} style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}><IconChip icon="bookmark" size={36} /><Text style={[type.heading, { color: t.ink, flex: 1 }]}>{label(k)}</Text><Ionicons name="chevron-forward" size={18} color={t.sub} /></Card>))}
    </Screen>
  );
}
