import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Cols, Button, P, radius, Screen, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { useLook } from '@/learn/hooks';
import { LearnRow, LHeading } from '@/learn/components';
import { Fold } from '@/learn/home';
import { StateNote } from '@/page/parts';
import { DroneControls, HarmoniumGate, Metronome } from '@/harmonium/components';
import { useCourse, useFeel, useHarmonium, useHarmoniumData, useInstrument } from '@/harmonium/hooks';
import { useLesson } from '@/harmonium/useLesson';
import { chapterProgress, lessonProgress, nextStep, Piece, piecesFor, stepsIn } from '@/harmonium/logic';
import { HarmoniumButton } from '@/learn/wayOn';

export default function LessonScreen() {
  return <HarmoniumGate><Lesson /></HarmoniumGate>;
}

function Lesson() {
  const L = useLesson(); // the lesson's own words in the app language; chapter codes (H11) read as words on release
  const { code } = useLocalSearchParams<{ code: string }>();
  const ct = useChrome();
  const t = useTheme();
  const { state } = useHarmonium();
  const data = useHarmoniumData();
  const { x } = useFeel();
  const look = useLook(x);
  const { course: COURSE, more } = useCourse();
  const [reading, setReading] = useState(false); // Read more
  const lesson = data.lessons.find((l) => l.code === String(code).toUpperCase());
  if (!lesson) return <Screen grid><Stack.Screen options={{ title: ct('Lesson') }} /><StateNote art={LearnPhatti} body={ct('This lesson is not available.')}><HarmoniumButton /></StateNote></Screen>;
  const cn = L.chapterName(lesson.code), title = L.title(lesson), goal = L.goal(lesson);
  // Each chapter's practice opens with the chapter's first step in Start here.
  const ch = chapterProgress(COURSE, state.steps, lesson.code);
  if (!ch.open) {
    return <Screen grid><Stack.Screen options={{ title: cn }} /><StateNote art={LearnPhatti} body={ct('This practice opens when you reach {chapter} in Start here. Earlier chapters always stay open.', { chapter: cn })}><HarmoniumButton /></StateNote></Screen>;
  }
  const s = x.textScale;
  const pieces = piecesFor(data.pieces, lesson.code);
  const needed = pieces.filter((p) => p.required), extra = pieces.filter((p) => !p.required);
  const pr = lessonProgress(state, lesson, data.pieces);
  const has = (tool: string) => lesson.tools.includes(tool as never);
  const left = stepsIn(COURSE, lesson.code).find((st) => !state.steps.includes(st.id));
  const resume = left ?? nextStep(COURSE, state.steps);
  const practiceLine = ct('{chapter} practice · {done} of {total} steps done', { chapter: cn, done: ch.done, total: ch.total });
  return (
    <Screen grid>
      <Stack.Screen options={{ title: `${cn}: ${title}` }} />
      <Text accessibilityRole="header" style={[typo('display', title, 28 * Math.min(s, 1.3), 36 * Math.min(s, 1.3)), { color: t.ink }]}>{title}</Text>
      <Text style={[typo('small', practiceLine, 14 * s), { color: look.sub }]}>{practiceLine}</Text>
      <Text style={[typo('bodyStrong', goal, 15 * s, 22 * s), { color: t.ink, marginTop: 6 }]}>{goal}</Text>

      {needed.length ? (
        <>
          {/* The steps in Start here open the next chapter; these pieces open nothing, so with the switch on they are named as practice. */}
          <LHeading x={x}>{more ? ct('Practice pieces ({done} of {total} played through)', { done: pr.done, total: pr.total }) : ct('To finish this lesson ({done} of {total})', { done: pr.done, total: pr.total })}</LHeading>
          <Cols gap={24}>{needed.map((p) => <PieceRow key={p.id} p={p} />)}</Cols>
        </>
      ) : null}
      {extra.length ? (
        <>
          <LHeading x={x}>{ct('Extra practice')}</LHeading>
          <Cols gap={24}>{extra.map((p) => <PieceRow key={p.id} p={p} />)}</Cols>
        </>
      ) : null}

      <Fold x={x} icon="book" title={ct('Read more')} open={reading} onToggle={() => setReading(!reading)}>
        {L.body(lesson).map((para, i) => <P key={i} style={{ ...typo('body', para, 15 * s, 23 * s), marginTop: 10 }}>{para}</P>)}
      </Fold>

      {has('drone') || has('metronome') || has('taal') ? <ToolCard>{has('drone') ? <DroneControls x={x} /> : null}{has('metronome') || has('taal') ? <Metronome x={x} showTaal={has('taal') || has('metronome')} /> : null}</ToolCard> : null}
      {has('chords') ? (
        <View>
          <LHeading x={x}>{ct('Three chords to try')}</LHeading>
          <P style={{ fontSize: 15 * s }}>{[ct('Sa + Ga + Pa (bright, home)'), ct('Ma + Dha + high Sa (moving away)'), ct('Pa + Ni + high Re (leaning back towards Sa)')].join('\n')}</P>
        </View>
      ) : null}
      {has('notation') ? (
        <Pressable onPress={() => router.push('/harmonium/key')} accessibilityRole="button" style={{ minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 12 }}>
          <Icon name="book" size={18} color={t.icon} />
          <Text style={[typo('bodyStrong', ct('Open the notation key'), 15 * s), { color: t.ink }]}>{ct('Open the notation key')}</Text>
        </Pressable>
      ) : null}
      {has('record') ? <View style={{ marginTop: 12 }}><Button title={ct('Play freely and record')} icon="radio-button-on" onPress={() => router.push('/harmonium/instrument')} /></View> : null}

      <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 10 }}>
        <P style={{ fontSize: 15 * s }}>{left ? ct('The steps for {chapter} are in Start here. Practice pieces are extra: play them whenever you like.', { chapter: cn }) : ct('Practice pieces are extra: play them whenever you like, as often as you like.')}</P>
        {resume ? <Button title={ct('Start here: step {n}, {title}', { n: COURSE.indexOf(resume) + 1, title: L.line(resume.title) })} icon="arrow-forward" onPress={() => router.push(`/harmonium/step?id=${resume.id}`)} /> : <HarmoniumButton />}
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
  const ct = useChrome();
  const L = useLesson();
  const title = L.title(p);
  const { state } = useHarmonium();
  const { more } = useCourse();
  const { x } = useFeel();
  const ps = state.pieces[p.id];
  return (
    <LearnRow x={x} icon={ps?.passed ? 'checkmark-circle' : p.kind === 'melody' ? 'musical-note' : 'barbell-outline'} title={title} detail={L.about(p) || undefined}
      label={`${title}. ${p.kind === 'melody' ? (more ? ct('Practice melody') : ct('Tune')) : ct('Exercise')}. ${ps?.passed ? ct('Played through.') : ct('Not played yet.')}`}
      onPress={() => router.push(`/harmonium/play?id=${encodeURIComponent(p.id)}`)} />
  );
}
