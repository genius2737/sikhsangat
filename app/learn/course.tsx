import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, fonts, GURMUKHI_LINE, MIN_TOUCH, P, ProgressBar, radius, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LHeading, StepMark } from '@/learn/components';
import { useCourse, useCourseData, useCourseExperience, useLook, useToday } from '@/learn/hooks';
import { currentStep, stepOpen, weakKeys } from '@/learn/logic';
import type { StepKind } from '@/data/course';
import { GamesGate } from '@/learn/screens';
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
  if (!ready) return <Screen><Stack.Screen options={{ title: 'Step by step' }} /></Screen>;
  const done = steps.filter((st) => course.passed.includes(st.id)).length;
  const allDone = done === steps.length;

  return (
    <Screen>
      <Stack.Screen options={{ title: 'Step by step' }} />
      <Text accessibilityRole="header" style={[type.title, { color: t.ink, fontSize: 25 * s, lineHeight: 34 * s }]}>
        {allDone ? 'You have finished every step' : `Step ${now + 1} of ${steps.length}: ${steps[now].title}`}
      </Text>
      <Text style={[type.body, { color: t.ink, fontSize: 16 * s, lineHeight: 25 * s, marginTop: 8 }]}>
        {allDone ? 'You can read the Mool Mantar. Go back to any step to read it again, or play the games.' : 'Short steps, one after another. Each ends with a quick check and a game. Your progress is saved on this phone.'}
      </Text>
      <View style={{ marginTop: 14 }}><ProgressBar value={done / steps.length} /></View>
      <Text style={[type.small, { color: look.sub, fontSize: 14 * s, marginTop: 6 }]}>{done} of {steps.length} steps passed</Text>
      <Button title={allDone ? 'Read the Mool Mantar again' : done ? `Continue with step ${now + 1}` : 'Start step 1'} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/step?n=${now}`)} style={{ marginTop: 14, marginBottom: 8 }} />

      {weak.length ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 8, marginBottom: 12 }}>
          <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 18 * s }]}>Time to review</Text>
          <P style={{ fontSize: 16 * s, lineHeight: 24 * s }}>{weak.length === 1 ? 'One thing you found hard is' : `${weak.length} things you found hard are`} ready to practise again. A short review helps them stay with you.</P>
          <View style={{ marginTop: 10 }}><Button title="Review now" icon="refresh" onPress={() => router.push(`/learn/play?review=1&step=${now}`)} /></View>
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
              {heading ? <LHeading x={x}>{heading}</LHeading> : null}
              <Pressable
                disabled={!open}
                onPress={() => router.push(`/learn/step?n=${i}`)}
                accessibilityRole="button"
                accessibilityState={{ disabled: !open }}
                accessibilityLabel={`Step ${i + 1}, ${st.title}. ${passed ? 'Passed.' : open ? 'Open.' : `Locked. Pass step ${i} to open it.`} ${st.summary}`}
                style={({ pressed }) => ({ flexDirection: 'row', gap: 14, minHeight: MIN_TOUCH + 28, paddingHorizontal: 8, borderRadius: radius.chip, backgroundColor: current || pressed ? t.sand : 'transparent' })}
              >
                <View style={{ alignItems: 'center', width: 40 }}>
                  <View style={{ width: 1, height: 12, backgroundColor: heading ? 'transparent' : look.line }} />
                  <StepMark n={i + 1} done={passed} open={open} />
                  <View style={{ width: 1, flex: 1, backgroundColor: last ? 'transparent' : look.line }} />
                </View>
                <View style={{ flex: 1, paddingVertical: 14 }}>
                  <Text style={[type.bodyStrong, { color: open ? t.ink : look.sub, fontSize: 16 * s, lineHeight: 24 * s }]}>{i + 1}. {st.title}</Text>
                  {st.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, color: look.sub, fontSize: 18 * s, lineHeight: GURMUKHI_LINE(18 * s) }}>{st.gurmukhi}</Text> : null}
                  <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>{open ? st.summary : `Opens when you pass step ${i}.`}</Text>
                </View>
                {open ? <View style={{ alignSelf: 'center' }}><Icon name="chevron-forward" size={18} color={look.sub} /></View> : null}
              </Pressable>
            </View>
          );
        })}
      </View>

      <LHeading x={x}>Start over</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line, paddingTop: 8 }}>
        {confirmReset ? (
          <View style={{ gap: 10 }}>
            <P style={{ fontSize: 16 * s }}>Clear the step-by-step progress on this phone? Only step 1 will be open again. Level and game progress stays.</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="Clear steps" onPress={() => { reset(); setConfirmReset(false); }} style={{ flex: 1 }} />
              <Button title="Keep them" tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center' }}>
            <Text style={[type.body, { color: look.sub, fontSize: 16 * s }]}>Clear my step-by-step progress</Text>
          </Pressable>
        )}
      </View>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>The Punjabi words, sounds and meanings in this course are still waiting to be checked by a Punjabi speaker.</P>
    </Screen>
  );
}
