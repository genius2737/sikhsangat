import React, { useState } from 'react';
import { View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Cols, P, Screen } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useLook } from '@/learn/hooks';
import { LearnRow, LHeading } from '@/learn/components';
import { Tabs } from '@/listen/page';
import { HarmoniumGate } from '@/harmonium/components';
import { useCourse, useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import type { Piece } from '@/harmonium/logic';
import { useLesson } from '@/harmonium/useLesson';
import { HarmoniumButton } from '@/learn/wayOn';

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
  const ct = useChrome();
  const L = useLesson();
  const data = useHarmoniumData();
  const { state } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  // Toward kirtan (feat_harmonium_course_v2): the app-written tunes are named for what they are, and the real
  // practice (alankars) comes first.
  const { more } = useCourse();
  const groups = more ? [...GROUPS.slice(1), { ...GROUPS[0], title: 'Practice melodies' }] : GROUPS;
  // Until the learner picks a tab, the first tab follows the switch, even if the settings arrive after the screen opens.
  const [picked, setGroup] = useState<string | null>(null);
  const group = picked ?? (more ? 'alankars' : 'tunes');
  const s = x.textScale;
  const g = groups.find((gg) => gg.id === group) ?? groups[0];
  const list = data.pieces.filter(g.match);
  return (
    <Screen grid>
      <Stack.Screen options={{ title: more ? ct('Exercises and practice melodies') : ct('Exercises and tunes') }} />
      <P muted style={{ fontSize: 14 * s }}>{more ? ct('Everything here is open, whichever step you are on. The exercises and practice melodies were written for this app to train the fingers and the ear. They are not shabads.') : ct('Everything here is open, whichever lesson you are on. All exercises and tunes were written for this app.')}</P>
      <Tabs items={groups.map((gg) => ({ key: gg.id, label: `${ct(gg.title)} (${data.pieces.filter(gg.match).length})` }))} value={group} onChange={setGroup} style={{ marginTop: 10 }} />
      <LHeading x={x}>{ct(g.title)}</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        <Cols gap={24}>
        {list.map((p) => {
          const done = state.pieces[p.id]?.passed, title = L.title(p), about = L.about(p);
          return (
            <LearnRow key={p.id} x={x} icon={done ? 'checkmark-circle' : p.kind === 'melody' ? 'musical-note' : 'barbell-outline'} title={title}
              detail={`${L.chapterName(p.lesson)}${about ? ` · ${about}` : ''}`} label={ct('{title}, lesson {lesson}. {state}', { title, lesson: p.lesson.replace(/^H/, ''), state: done ? ct('Played through.') : '' })}
              onPress={() => router.push(`/harmonium/play?id=${encodeURIComponent(p.id)}`)} />
          );
        })}
        </Cols>
      </View>
      {!list.length ? <P muted>{ct('Nothing in this group yet.')}</P> : null}
      <HarmoniumButton />
    </Screen>
  );
}
