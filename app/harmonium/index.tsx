import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, fonts, H, IconChip, MIN_TOUCH, P, ProgressBar, radius, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useLearn, useLook, useToday } from '@/learn/hooks';
import { AGE_GROUPS } from '@/learn/logic';
import { AgePicker } from '@/learn/screens';
import { HarmoniumGate, LabelPicker } from '@/harmonium/components';
import { practiceStreak, useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import { lessonDone, lessonProgress } from '@/harmonium/logic';

export default function HarmoniumHome() {
  return <HarmoniumGate><Home /></HarmoniumGate>;
}

function Home() {
  const t = useTheme();
  const learn = useLearn();
  const { state, ready, reset } = useHarmonium();
  const { x } = useFeel();
  const look = useLook(x);
  const data = useHarmoniumData();
  const today = useToday();
  const [changingAge, setChangingAge] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  if (!ready || !learn.ready) return <Screen><Stack.Screen options={{ title: 'Learn Harmonium' }} /></Screen>;

  // First open: the same question as Learn Punjabi, and the answer is shared with it.
  if (!learn.state.age) {
    return (
      <Screen>
        <Stack.Screen options={{ title: 'Learn Harmonium' }} />
        <H>Who is learning?</H>
        <P muted style={{ marginBottom: 14 }}>The lessons are the same for everyone; this changes the size of the keys and text, the pace and the hints. It is saved on this phone only, shared with Learn Punjabi, and you can change it any time.</P>
        <AgePicker value={null} onPick={(age) => learn.update({ age })} x={x} />
      </Screen>
    );
  }

  const s = x.textScale;
  const st = practiceStreak(state, today);
  const next = data.lessons.find((l) => l.n === state.reached) ?? data.lessons[0];
  const ageLabel = AGE_GROUPS.find((g) => g.id === learn.state.age)?.label ?? '';
  return (
    <Screen>
      <Stack.Screen options={{ title: 'Learn Harmonium' }} />

      <Card tone="navy" style={{ padding: 18 }}>
        <Text style={[type.overline, { color: t.accent }]}>HARMONIUM</Text>
        <Text style={{ fontFamily: fonts.serifBold, color: t.onNavy, fontSize: 24 * s, lineHeight: 32 * s, marginTop: 4 }}>
          {st.days > 0 ? `${st.days} day${st.days === 1 ? '' : 's'} of practice in a row` : 'From your first note to simple tunes'}
        </Text>
        {st.savedByGrace ? <Text style={[type.small, { color: t.onNavySub, fontSize: 13 * s }]}>One missed day was forgiven. Two in a row end the streak.</Text> : null}
        <Text style={[type.body, { color: t.onNavy, fontSize: 15 * s, lineHeight: 22 * s, marginTop: 8 }]}>
          {state.passed.length} of {data.lessons.length} lessons done. Practise for a few minutes at a time; little and often works best.
        </Text>
        <View style={{ marginTop: 14, gap: 10 }}>
          {next ? <Button title={`Continue: ${next.code} ${next.title}`} tone="accent" icon="arrow-forward" onPress={() => router.push(`/harmonium/lesson?code=${next.code}`)} /> : null}
          <Button title="Play the harmonium" tone="ghost" icon="musical-notes" onPress={() => router.push('/harmonium/instrument')} />
        </View>
      </Card>

      <SectionTitle title="Lessons" />
      <View accessibilityRole="list">
        {data.lessons.map((l) => {
          const open = l.n <= state.reached, done = lessonDone(state, l, data.pieces);
          const pr = lessonProgress(state, l, data.pieces);
          return (
            <Pressable
              key={l.code}
              disabled={!open}
              onPress={() => router.push(`/harmonium/lesson?code=${l.code}`)}
              accessibilityRole="button"
              accessibilityState={{ disabled: !open }}
              accessibilityLabel={`Lesson ${l.code}, ${l.title}. ${done ? 'Done.' : open ? (pr.total ? `${pr.done} of ${pr.total} pieces played.` : 'Open.') : `Locked. Finish lesson H${l.n - 1} to open it.`}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 * Math.min(s, 1.2), padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: open ? t.card : t.bg, opacity: pressed ? 0.85 : 1 })}
            >
              <View style={{ width: 44 * Math.min(s, 1.2), height: 44 * Math.min(s, 1.2), borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? t.mint : open ? t.accent : t.track }}>
                {open ? (done ? <Ionicons name="checkmark" size={20} color={t.ink} /> : <Text style={[type.bodyStrong, { color: t.onAccent, fontSize: 13 }]}>{l.code}</Text>) : <Ionicons name="lock-closed" size={18} color={t.sub} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.bodyStrong, { color: open ? t.ink : look.sub, fontSize: 15 * s }]}>{l.title}</Text>
                {open ? (pr.total ? <View style={{ marginTop: 6 }}><ProgressBar value={done ? 1 : pr.done / pr.total} /></View> : <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{l.goal}</Text>)
                  : <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>Opens when {`H${l.n - 1}`} is done</Text>}
              </View>
              {open ? <Ionicons name="chevron-forward" size={18} color={t.sub} /> : null}
            </Pressable>
          );
        })}
      </View>

      <SectionTitle title="Practice" />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        <Tile icon="musical-notes" title="Play freely" about="Keys, drone, metronome and recording" onPress={() => router.push('/harmonium/instrument')} s={s} look={look} />
        <Tile icon="list" title="Exercises and tunes" about={`${data.exercises.length} exercises, ${data.melodies.length} tunes`} onPress={() => router.push('/harmonium/practice')} s={s} look={look} />
        <Tile icon="book" title="Notation key" about="How sargam is written here" onPress={() => router.push('/harmonium/key')} s={s} look={look} />
      </View>

      <SectionTitle title="Settings" />
      <Card>
        <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={`Learner: ${ageLabel}. ${changingAge ? 'Close' : 'Change'}`} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Learner</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{ageLabel} (shared with Learn Punjabi)</Text>
          </View>
          <Text style={[type.label, { color: t.ink }]}>{changingAge ? 'Close' : 'Change'}</Text>
        </Pressable>
        {changingAge ? <View style={{ marginBottom: 10 }}><AgePicker value={learn.state.age} onPick={(age) => { learn.update({ age, timer: false }); setChangingAge(false); }} x={x} /></View> : null}
        <LabelPicker x={x} />
        {confirmReset ? (
          <View style={{ gap: 8, paddingVertical: 8, marginTop: 8 }}>
            <P style={{ fontSize: 15 * s }}>Clear all Learn Harmonium progress on this phone? Lessons go back to H1. Your recordings and settings are kept.</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="Clear progress" onPress={() => { reset(); setConfirmReset(false); }} style={{ flex: 1 }} />
              <Button title="Keep it" tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center', marginTop: 8 }}>
            <Text style={[type.body, { color: look.sub, fontSize: 15 * s }]}>Clear my progress</Text>
          </Pressable>
        )}
      </Card>
      <P muted style={{ fontSize: 13 * s, lineHeight: 18 * s }}>The sounds are made by the app (synthesised), not recorded from a real harmonium. All lessons and tunes were written for Sangat Saathi. The app never listens to or judges your singing.</P>
    </Screen>
  );
}

function Tile({ icon, title, about, onPress, s, look }: { icon: React.ComponentProps<typeof IconChip>['icon']; title: string; about: string; onPress: () => void; s: number; look: ReturnType<typeof useLook> }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${about}`}
      style={({ pressed }) => ({ width: '48%', minHeight: 120, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card, padding: 14, opacity: pressed ? 0.85 : 1 })}>
      <IconChip icon={icon} />
      <Text style={[type.heading, { color: t.ink, marginTop: 8, fontSize: 16 * Math.min(s, 1.25) }]}>{title}</Text>
      <Text style={[type.small, { color: look.sub, fontSize: 13 * Math.min(s, 1.25), lineHeight: 18 * Math.min(s, 1.25) }]}>{about}</Text>
    </Pressable>
  );
}
