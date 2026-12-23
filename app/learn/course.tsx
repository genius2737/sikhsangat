import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, fonts, GURMUKHI_LINE, MIN_TOUCH, P, ProgressBar, radius, Screen, typo, useTheme } from '@/ui';
import { LHeading, PathStep } from '@/learn/components';
import { useCourse, useCourseData, useCourseExperience, useLook, useToday } from '@/learn/hooks';
import { currentStep, stepOpen, weakKeys } from '@/learn/logic';
import type { StepKind } from '@/data/course';
import { GamesGate } from '@/learn/screens';
import { useChrome } from '@/chrome/useChrome';
import { MissedCard } from '@/learn/CoachCard';

// The step-by-step course: numbered steps from "What is Gurmukhi?" to the Mool Mantar. Each opens after the one before.
export default function CourseScreen() {
  return <GamesGate><Course /></GamesGate>;
}

const PART: Record<StepKind, string> = {
  intro: 'Start here', letters: 'The 35 letters', vowel: 'Vowel signs (lagan matra)', sign: 'More signs', joining: 'Reading words', words: 'Reading words', gurbani: 'Gurbani', moolmantar: 'Gurbani',
};

function Course() {
  const t = useTheme();
  const ct = useChrome();
  const x = useCourseExperience();
  const look = useLook(x);
  const { course, ready, reset } = useCourse();
  const d = useCourseData();
  const today = useToday();
  const [confirmReset, setConfirmReset] = useState(false);
  const steps = d.steps;
  const now = currentStep(course, steps);
  const weak = useMemo(() => (ready ? weakKeys(course, d, now, today) : []), [ready, course, d, now, today]);
  const s = x.textScale;
  if (!ready) return <Screen><Stack.Screen options={{ title: ct('Step by step') }} /></Screen>;
  const done = steps.filter((st) => course.passed.includes(st.id)).length;
  const allDone = done === steps.length;
  // Words made once, so typo() can give each the face and line height of the script it comes out in.
  // A step's own title and summary come from the course (src/data/course.ts) and are not changed here.
  const headline = allDone ? ct('You have finished every step') : ct('Step {n} of {total}: {title}', { n: now + 1, total: steps.length, title: steps[now].title });
  const intro = allDone ? ct('You can read the Mool Mantar. Go back to any step to read it again, or play the games.') : ct('Short steps, one after another. Each ends with a quick check and a game. Your progress is saved on this phone.');
  const passedLine = ct('{passed} of {total} steps passed', { passed: done, total: steps.length });
  const reviewWord = ct('Time to review');
  const reviewLine = weak.length === 1 ? ct('One thing you found hard is ready to practise again. A short review helps them stay with you.') : ct('{n} things you found hard are ready to practise again. A short review helps them stay with you.', { n: weak.length });
  const clearLine = ct('Clear my step-by-step progress');
  const confirmLine = ct('Clear the step-by-step progress on this phone? Only step 1 will be open again. Level and game progress stays.');

  return (
    <Screen>
      <Stack.Screen options={{ title: ct('Step by step') }} />
      <Text accessibilityRole="header" style={[typo('title', headline, 25 * s, 34 * s), { color: t.ink }]}>{headline}</Text>
      <Text style={[typo('body', intro, 16 * s, 25 * s), { color: t.ink, marginTop: 8 }]}>{intro}</Text>
      <View style={{ marginTop: 14 }}><ProgressBar value={done / steps.length} /></View>
      <Text style={[typo('small', passedLine, 14 * s), { color: look.sub, marginTop: 6 }]}>{passedLine}</Text>
      <Button title={allDone ? ct('Read the Mool Mantar again') : done ? ct('Continue with step {n}', { n: now + 1 }) : ct('Start step 1')} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/step?n=${now}`)} style={{ marginTop: 14, marginBottom: 8 }} />

      {weak.length ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 8, marginBottom: 12 }}>
          <Text accessibilityRole="header" style={[typo('heading', reviewWord, 18 * s), { color: t.ink }]}>{reviewWord}</Text>
          <P style={typo('body', reviewLine, 16 * s, 24 * s)}>{reviewLine}</P>
          <View style={{ marginTop: 10 }}><Button title={ct('Review now')} icon="refresh" onPress={() => router.push(`/learn/play?review=1&step=${now}`)} /></View>
        </View>
      ) : null}

      <MissedCard step={now} scale={s} />

      {/* The course is a path: one thread through the step marks, broken only where a new part starts. */}
      <View accessibilityRole="list">
        {steps.map((st, i) => {
          const open = stepOpen(course, steps, i), passed = course.passed.includes(st.id);
          const heading = i === 0 || PART[steps[i - 1].kind] !== PART[st.kind] ? PART[st.kind] : null;
          const last = i === steps.length - 1 || PART[steps[i + 1].kind] !== PART[st.kind];
          const current = i === now && !allDone;
          return (
            <View key={st.id}>
              {heading ? <LHeading x={x}>{ct(heading)}</LHeading> : null}
              <PathStep
                x={x}
                n={i + 1}
                title={`${i + 1}. ${st.title}`}
                done={passed}
                open={open}
                current={current}
                first={!!heading}
                last={last}
                onPress={() => router.push(`/learn/step?n=${i}`)}
                label={`${ct('Step {n}, {title}.', { n: i + 1, title: st.title })} ${passed ? ct('Passed.') : open ? ct('Open.') : ct('Locked. Pass step {n} to open it.', { n: i })} ${st.summary}`}
              >
                {st.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, color: look.sub, fontSize: 18 * s, lineHeight: GURMUKHI_LINE(18 * s) }}>{st.gurmukhi}</Text> : null}
                <Text style={[typo('small', open ? st.summary : ct('Opens when you pass step {n}.', { n: i }), 14 * s, 20 * s), { color: look.sub }]}>{open ? st.summary : ct('Opens when you pass step {n}.', { n: i })}</Text>
              </PathStep>
            </View>
          );
        })}
      </View>

      <LHeading x={x}>{ct('Start over')}</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 8 }}>
        {confirmReset ? (
          <View style={{ gap: 10 }}>
            <P style={typo('body', confirmLine, 16 * s)}>{confirmLine}</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title={ct('Clear steps')} onPress={() => { reset(); setConfirmReset(false); }} style={{ flex: 1 }} />
              <Button title={ct('Keep them')} tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center' }}>
            <Text style={[typo('body', clearLine, 16 * s), { color: look.sub }]}>{clearLine}</Text>
          </Pressable>
        )}
      </View>
    </Screen>
  );
}
