import React, { useState } from 'react';
import { View } from 'react-native';
import { router, Stack } from 'expo-router';
import { P, Screen } from '@/ui';
import { useLook } from '@/learn/hooks';
import { LearnRow, LHeading } from '@/learn/components';
import { Tabs } from '@/listen/page';
import { HarmoniumGate } from '@/harmonium/components';
import { useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import type { Piece } from '@/harmonium/logic';

// Every exercise and tune, open for practice at any time (only lessons open one after another).
const GROUPS: { id: string; title: string; match: (p: Piece) => boolean }[] = [
  { id: 'tunes', title: 'Tunes', match: (p) => p.kind === 'melody' },
  { id: 'alankars', title: 'Alankars', match: (p) => p.type === 'alankar' },
  { id: 'fingers', title: 'Fingers and scales', match: (p) => ['finger', 'scale', 'octave'].includes(p.type) },
  { id: 'reading', title: 'Reading and rhythm', match: (p) => ['notation', 'rhythm'].includes(p.type) },
  { id: 'colours', title: 'Komal and tivra', match: (p) => p.type === 'komal-tivra' },
  { id: 'voice', title: 'Singing and chords', match: (p) => ['voice', 'chord'].includes(p.type) },
];

export default function PracticeScreen() {
  return <HarmoniumGate><Practice /></HarmoniumGate>;
}

function Practice() {
  const data = useHarmoniumData();
  const { state } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const [group, setGroup] = useState('tunes');
  const s = x.textScale;
  const g = GROUPS.find((gg) => gg.id === group) ?? GROUPS[0];
  const list = data.pieces.filter(g.match);
  return (
    <Screen wide>
      <Stack.Screen options={{ title: 'Exercises and tunes' }} />
      <P muted style={{ fontSize: 14 * s }}>Everything here is open, whichever lesson you are on. All exercises and tunes were written for this app.</P>
      <Tabs items={GROUPS.map((gg) => ({ key: gg.id, label: `${gg.title} (${data.pieces.filter(gg.match).length})` }))} value={group} onChange={setGroup} style={{ marginTop: 10 }} />
      <LHeading x={x}>{g.title}</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        {list.map((p) => {
          const done = state.pieces[p.id]?.passed;
          return (
            <LearnRow key={p.id} x={x} icon={done ? 'checkmark-circle' : p.kind === 'melody' ? 'musical-note' : 'barbell-outline'} title={p.title}
              detail={`${p.lesson}${p.about ? ` · ${p.about}` : ''}`} label={`${p.title}, lesson ${p.lesson}. ${done ? 'Played through.' : ''}`}
              onPress={() => router.push(`/harmonium/play?id=${encodeURIComponent(p.id)}`)} />
          );
        })}
      </View>
      {!list.length ? <P muted>Nothing in this group yet.</P> : null}
    </Screen>
  );
}
