import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, fonts, MIN_TOUCH, P, ProgressBar, radius, Screen, SectionTitle, type, useTheme } from '@/ui';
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
      <Card tone="navy" style={{ padding: 18 }}>
        <Text style={[type.overline, { color: t.accent }]}>LEARN GURMUKHI FROM ZERO</Text>
        <Text accessibilityRole="header" style={{ fontFamily: fonts.serifBold, color: t.onNavy, fontSize: 24 * s, lineHeight: 32 * s, marginTop: 4 }}>
          {allDone ? 'You have finished every step' : `Step ${now + 1} of ${steps.length}: ${steps[now].title}`}
        </Text>
        <Text style={[type.body, { color: t.onNavy, fontSize: 16 * s, lineHeight: 24 * s, marginTop: 8 }]}>
          {allDone ? 'You can read the Mool Mantar. Go back to any step to read it again, or play the games.' : 'Short steps, one after another. Each ends with a quick check and a game. Your progress is saved on this phone.'}
        </Text>
        <View style={{ marginTop: 12 }}><ProgressBar value={done / steps.length} /></View>
        <Text style={[type.small, { color: t.onNavySub, fontSize: 14 * s, marginTop: 6 }]}>{done} of {steps.length} steps passed</Text>
        <View style={{ marginTop: 14 }}>
          <Button title={allDone ? 'Read the Mool Mantar again' : done ? `Continue with step ${now + 1}` : 'Start step 1'} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/step?n=${now}`)} />
        </View>
      </Card>

      {weak.length ? (
        <Card tone="sand">
          <Text style={[type.heading, { color: t.ink, fontSize: 18 * s }]}>Time to review</Text>
          <P style={{ fontSize: 16 * s, lineHeight: 24 * s }}>{weak.length === 1 ? 'One thing you found hard is' : `${weak.length} things you found hard are`} ready to practise again. A short review helps them stay with you.</P>
          <View style={{ marginTop: 10 }}><Button title="Review now" icon="refresh" onPress={() => router.push(`/learn/play?review=1&step=${now}`)} /></View>
        </Card>
      ) : null}

      <MissedCard step={now} scale={s} />

      <View accessibilityRole="list">
        {steps.map((st, i) => {
          const open = stepOpen(course, steps, i), passed = course.passed.includes(st.id);
          const heading = i === 0 || PART[steps[i - 1].kind] !== PART[st.kind] ? PART[st.kind] : null;
          return (
            <View key={st.id}>
              {heading ? <SectionTitle title={heading} /> : null}
              <Pressable
                disabled={!open}
                onPress={() => router.push(`/learn/step?n=${i}`)}
                accessibilityRole="button"
                accessibilityState={{ disabled: !open }}
                accessibilityLabel={`Step ${i + 1}, ${st.title}. ${passed ? 'Passed.' : open ? 'Open.' : `Locked. Pass step ${i} to open it.`} ${st.summary}`}
                style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 28, padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: i === now && !allDone ? 2 : look.border, borderColor: i === now && !allDone ? t.ink : look.line, backgroundColor: open ? t.card : t.bg, opacity: pressed ? 0.85 : 1 })}
              >
                <View style={{ width: 44, height: 44, borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: passed ? t.mint : open ? t.accent : t.track }}>
                  {passed ? <Ionicons name="checkmark" size={22} color={t.ink} /> : open ? <Text style={[type.bodyStrong, { color: t.onAccent, fontSize: 16 }]}>{i + 1}</Text> : <Ionicons name="lock-closed" size={18} color={t.sub} />}
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={[type.bodyStrong, { color: open ? t.ink : look.sub, fontSize: 16 * s, lineHeight: 22 * s }]}>{i + 1}. {st.title}</Text>
                  {st.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, color: look.sub, fontSize: 18 * s, lineHeight: 30 * s }}>{st.gurmukhi}</Text> : null}
                  <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>{open ? st.summary : `Opens when you pass step ${i}.`}</Text>
                </View>
                {open ? <Ionicons name="chevron-forward" size={20} color={t.sub} /> : null}
              </Pressable>
            </View>
          );
        })}
      </View>

      <SectionTitle title="Start over" />
      <Card>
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
      </Card>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>The Punjabi words, sounds and meanings in this course are still waiting to be checked by a Punjabi speaker.</P>
    </Screen>
  );
}
