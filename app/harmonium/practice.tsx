import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { P, Pill, radius, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useLook } from '@/learn/hooks';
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
  const t = useTheme();
  const data = useHarmoniumData();
  const { state } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const [group, setGroup] = useState('tunes');
  const s = x.textScale;
  const g = GROUPS.find((gg) => gg.id === group) ?? GROUPS[0];
  const list = data.pieces.filter(g.match);
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Exercises and tunes' }} />
      <P muted style={{ fontSize: 14 * s }}>Everything here is open, whichever lesson you are on. All exercises and tunes were written for this app.</P>
      <View accessibilityRole="tablist" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        {GROUPS.map((gg) => <Pill key={gg.id} label={`${gg.title} (${data.pieces.filter(gg.match).length})`} active={gg.id === group} onPress={() => setGroup(gg.id)} />)}
      </View>
      <SectionTitle title={g.title} />
      {list.map((p) => {
        const done = state.pieces[p.id]?.passed;
        return (
          <Pressable key={p.id} onPress={() => router.push(`/harmonium/play?id=${encodeURIComponent(p.id)}`)} accessibilityRole="button"
            accessibilityLabel={`${p.title}, lesson ${p.lesson}. ${done ? 'Played through.' : ''}`}
            style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card, opacity: pressed ? 0.85 : 1 })}>
            <Ionicons name={done ? 'checkmark-circle' : p.kind === 'melody' ? 'musical-note' : 'barbell-outline'} size={24} color={done ? t.ink : t.icon} />
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>{p.title}</Text>
              <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{p.lesson}{p.about ? ` · ${p.about}` : ''}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={t.sub} />
          </Pressable>
        );
      })}
      {!list.length ? <P muted>Nothing in this group yet.</P> : null}
    </Screen>
  );
}
