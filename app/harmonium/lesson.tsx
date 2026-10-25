import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, P, radius, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useLook } from '@/learn/hooks';
import { DroneControls, HarmoniumGate, Metronome } from '@/harmonium/components';
import { useFeel, useHarmonium, useHarmoniumData, useInstrument } from '@/harmonium/hooks';
import { lessonDone, lessonProgress, Piece, piecesFor } from '@/harmonium/logic';

export default function LessonScreen() {
  return <HarmoniumGate><Lesson /></HarmoniumGate>;
}

function Lesson() {
  const { code } = useLocalSearchParams<{ code: string }>();
  const t = useTheme();
  const { state, markDone } = useHarmonium();
  const data = useHarmoniumData();
  const { x } = useFeel();
  const look = useLook(x);
  const lesson = data.lessons.find((l) => l.code === String(code).toUpperCase());
  if (!lesson) return <Screen><Stack.Screen options={{ title: 'Lesson' }} /><Card><P>This lesson is not available.</P></Card></Screen>;
  if (lesson.n > state.reached) {
    return <Screen><Stack.Screen options={{ title: lesson.code }} /><Card><P>{`This lesson opens when H${lesson.n - 1} is done. Earlier lessons always stay open.`}</P></Card></Screen>;
  }
  const s = x.textScale;
  const pieces = piecesFor(data.pieces, lesson.code);
  const needed = pieces.filter((p) => p.required), extra = pieces.filter((p) => !p.required);
  const done = lessonDone(state, lesson, data.pieces);
  const pr = lessonProgress(state, lesson, data.pieces);
  const has = (tool: string) => lesson.tools.includes(tool as never);
  const nextLesson = data.lessons.find((l) => l.n === lesson.n + 1);
  return (
    <Screen>
      <Stack.Screen options={{ title: `${lesson.code}: ${lesson.title}` }} />
      <Text style={[type.overline, { color: look.sub }]}>{`LESSON ${lesson.n} OF ${data.lessons.length}`}</Text>
      <Text style={[type.display, { color: t.ink, fontSize: 28 * Math.min(s, 1.3), lineHeight: 34 * Math.min(s, 1.3), marginTop: 4 }]}>{lesson.title}</Text>
      <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s, lineHeight: 22 * s, marginTop: 6 }]}>{lesson.goal}</Text>
      {lesson.body.map((para, i) => <P key={i} style={{ fontSize: 15 * s, lineHeight: 23 * s, marginTop: 10 }}>{para}</P>)}

      {has('drone') || has('metronome') || has('taal') ? <ToolCard>{has('drone') ? <DroneControls x={x} /> : null}{has('metronome') || has('taal') ? <Metronome x={x} showTaal={has('taal') || has('metronome')} /> : null}</ToolCard> : null}
      {has('chords') ? (
        <Card style={{ marginTop: 14 }}>
          <Text style={[type.heading, { color: t.ink, fontSize: 17 * Math.min(s, 1.3) }]}>Three chords to try</Text>
          <P style={{ fontSize: 15 * s }}>Sa + Ga + Pa (bright, home){'\n'}Ma + Dha + high Sa (moving away){'\n'}Pa + Ni + high Re (leaning back towards Sa)</P>
        </Card>
      ) : null}
      {has('notation') ? (
        <Pressable onPress={() => router.push('/harmonium/key')} accessibilityRole="button" style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <Ionicons name="book" size={18} color={t.icon} />
          <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Open the notation key</Text>
        </Pressable>
      ) : null}
      {has('record') ? <View style={{ marginTop: 12 }}><Button title="Play freely and record" icon="radio-button-on" onPress={() => router.push('/harmonium/instrument')} /></View> : null}

      {needed.length ? (
        <>
          <SectionTitle title={`To finish this lesson (${pr.done} of ${pr.total})`} />
          {needed.map((p) => <PieceRow key={p.id} p={p} />)}
        </>
      ) : null}
      {extra.length ? (
        <>
          <SectionTitle title="Extra practice" />
          {extra.map((p) => <PieceRow key={p.id} p={p} />)}
        </>
      ) : null}

      <Card tone={done ? 'mint' : 'sand'} style={{ marginTop: 16 }}>
        {done ? (
          <>
            <Text style={[type.heading, { color: t.ink, fontSize: 17 * Math.min(s, 1.3) }]}>Lesson done</Text>
            <P style={{ fontSize: 15 * s }}>{nextLesson ? `${nextLesson.code} is open. Come back to this lesson whenever you like.` : 'You have finished every lesson. Keep playing!'}</P>
            {nextLesson ? <Button title={`Go to ${nextLesson.code}: ${nextLesson.title}`} icon="arrow-forward" onPress={() => router.replace(`/harmonium/lesson?code=${nextLesson.code}`)} /> : null}
          </>
        ) : needed.length ? (
          <P style={{ fontSize: 15 * s }}>Play each piece above all the way through, in order. Take as long as you need.</P>
        ) : (
          <>
            <P style={{ fontSize: 15 * s }}>This lesson has no set pieces. When you have practised, mark it as done.</P>
            <Button title="Mark as done" icon="checkmark" onPress={() => markDone(lesson)} />
          </>
        )}
      </Card>
    </Screen>
  );
}

// Drone and metronome open their players here too, so they sound before a piece is opened.
function ToolCard({ children }: { children: React.ReactNode }) {
  useInstrument();
  return <Card style={{ marginTop: 14 }}>{children}</Card>;
}

function PieceRow({ p }: { p: Piece }) {
  const t = useTheme();
  const { state } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const s = x.textScale;
  const ps = state.pieces[p.id];
  return (
    <Pressable
      onPress={() => router.push(`/harmonium/play?id=${encodeURIComponent(p.id)}`)}
      accessibilityRole="button"
      accessibilityLabel={`${p.title}. ${p.kind === 'melody' ? 'Tune' : 'Exercise'}. ${ps?.passed ? 'Played through.' : 'Not played yet.'}`}
      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 60, padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card, opacity: pressed ? 0.85 : 1 })}
    >
      <Ionicons name={ps?.passed ? 'checkmark-circle' : p.kind === 'melody' ? 'musical-note' : 'barbell-outline'} size={24} color={ps?.passed ? t.ink : t.icon} />
      <View style={{ flex: 1 }}>
        <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>{p.title}</Text>
        {p.about ? <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{p.about}</Text> : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={t.sub} />
    </Pressable>
  );
}
