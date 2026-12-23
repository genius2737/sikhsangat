import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, P, radius, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { useLook } from '@/learn/hooks';
import { LearnRow, LHeading } from '@/learn/components';
import { StateNote } from '@/page/parts';
import { DroneControls, HarmoniumGate, Metronome } from '@/harmonium/components';
import { useCourse, useFeel, useHarmonium, useHarmoniumData, useInstrument } from '@/harmonium/hooks';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { chapterName } from '@/devnotes/logic';
import { chapterProgress, lessonProgress, nextStep, Piece, piecesFor, stepsIn } from '@/harmonium/logic';

export default function LessonScreen() {
  return <HarmoniumGate><Lesson /></HarmoniumGate>;
}

function Lesson() {
  const hideDev = useHideDevNotes(); // chapter codes (H11) read as words on release
  const { code } = useLocalSearchParams<{ code: string }>();
  const t = useTheme();
  const { state } = useHarmonium();
  const data = useHarmoniumData();
  const { x } = useFeel();
  const look = useLook(x);
  const { course: COURSE, more } = useCourse();
  const lesson = data.lessons.find((l) => l.code === String(code).toUpperCase());
  if (!lesson) return <Screen wide><Stack.Screen options={{ title: 'Lesson' }} /><StateNote art={LearnPhatti} body="This lesson is not available." /></Screen>;
  const cn = chapterName(lesson.code, hideDev);
  // Each chapter's practice opens with the chapter's first step in Start here.
  const ch = chapterProgress(COURSE, state.steps, lesson.code);
  if (!ch.open) {
    return <Screen wide><Stack.Screen options={{ title: cn }} /><StateNote art={LearnPhatti} body={`This practice opens when you reach ${cn} in Start here. Earlier chapters always stay open.`} /></Screen>;
  }
  const s = x.textScale;
  const pieces = piecesFor(data.pieces, lesson.code);
  const needed = pieces.filter((p) => p.required), extra = pieces.filter((p) => !p.required);
  const pr = lessonProgress(state, lesson, data.pieces);
  const has = (tool: string) => lesson.tools.includes(tool as never);
  const left = stepsIn(COURSE, lesson.code).find((st) => !state.steps.includes(st.id));
  const resume = left ?? nextStep(COURSE, state.steps);
  return (
    <Screen wide>
      <Stack.Screen options={{ title: `${cn}: ${lesson.title}` }} />
      <Text accessibilityRole="header" style={[type.display, { color: t.ink, fontSize: 28 * Math.min(s, 1.3), lineHeight: 36 * Math.min(s, 1.3) }]}>{lesson.title}</Text>
      <Text style={[type.small, { color: look.sub, fontSize: 14 * s }]}>{`${cn} practice · ${ch.done} of ${ch.total} steps done`}</Text>
      <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s, lineHeight: 22 * s, marginTop: 6 }]}>{lesson.goal}</Text>
      {lesson.body.map((para, i) => <P key={i} style={{ fontSize: 15 * s, lineHeight: 23 * s, marginTop: 10 }}>{para}</P>)}

      {has('drone') || has('metronome') || has('taal') ? <ToolCard>{has('drone') ? <DroneControls x={x} /> : null}{has('metronome') || has('taal') ? <Metronome x={x} showTaal={has('taal') || has('metronome')} /> : null}</ToolCard> : null}
      {has('chords') ? (
        <View>
          <LHeading x={x}>Three chords to try</LHeading>
          <P style={{ fontSize: 15 * s }}>Sa + Ga + Pa (bright, home){'\n'}Ma + Dha + high Sa (moving away){'\n'}Pa + Ni + high Re (leaning back towards Sa)</P>
        </View>
      ) : null}
      {has('notation') ? (
        <Pressable onPress={() => router.push('/harmonium/key')} accessibilityRole="button" style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <Icon name="book" size={18} color={t.icon} />
          <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Open the notation key</Text>
        </Pressable>
      ) : null}
      {has('record') ? <View style={{ marginTop: 12 }}><Button title="Play freely and record" icon="radio-button-on" onPress={() => router.push('/harmonium/instrument')} /></View> : null}

      {needed.length ? (
        <>
          {/* The steps in Start here open the next chapter; these pieces open nothing, so with the switch on they are named as practice. */}
          <LHeading x={x}>{more ? `Practice pieces (${pr.done} of ${pr.total} played through)` : `To finish this lesson (${pr.done} of ${pr.total})`}</LHeading>
          {needed.map((p) => <PieceRow key={p.id} p={p} />)}
        </>
      ) : null}
      {extra.length ? (
        <>
          <LHeading x={x}>Extra practice</LHeading>
          {extra.map((p) => <PieceRow key={p.id} p={p} />)}
        </>
      ) : null}

      <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 10 }}>
        <P style={{ fontSize: 15 * s }}>{left ? `The steps for ${cn} are in Start here. Practice pieces are extra: play them whenever you like.` : 'Practice pieces are extra: play them whenever you like, as often as you like.'}</P>
        {resume ? <Button title={`Start here: step ${COURSE.indexOf(resume) + 1}, ${resume.title}`} icon="arrow-forward" onPress={() => router.push(`/harmonium/step?id=${resume.id}`)} /> : null}
      </View>
    </Screen>
  );
}

// Drone and metronome open their players here too, so they sound before a piece is opened.
function ToolCard({ children }: { children: React.ReactNode }) {
  useInstrument();
  return <View style={{ marginTop: 8 }}>{children}</View>;
}

function PieceRow({ p }: { p: Piece }) {
  const { state } = useHarmonium();
  const { more } = useCourse();
  const { x } = useFeel();
  const ps = state.pieces[p.id];
  return (
    <LearnRow x={x} icon={ps?.passed ? 'checkmark-circle' : p.kind === 'melody' ? 'musical-note' : 'barbell-outline'} title={p.title} detail={p.about || undefined}
      label={`${p.title}. ${p.kind === 'melody' ? (more ? 'Practice melody' : 'Tune') : 'Exercise'}. ${ps?.passed ? 'Played through.' : 'Not played yet.'}`}
      onPress={() => router.push(`/harmonium/play?id=${encodeURIComponent(p.id)}`)} />
  );
}
