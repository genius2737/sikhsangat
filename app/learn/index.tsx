import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, fonts, GText, H, IconChip, IconName, MIN_TOUCH, P, ProgressBar, radius, Screen, SectionTitle, type, useTheme } from '@/ui';
import { useExperience, useLearn, useLearnData, useLook, useToday } from '@/learn/hooks';
import { AGE_GROUPS, GAMES, LEVELS, mastery, todaySummary, UNLOCK_AT } from '@/learn/logic';
import { AgePicker, GamesGate, SwitchRow } from '@/learn/screens';
import { MissedCard } from '@/learn/CoachCard';
import { LEARN_TITLE } from '@/learn/section';
import { useContent } from '@/content';

export default function LearnHome() {
  const { on } = useContent();
  // Only the letters switched on (feat_gurmukhi without feat_games): the section holds just Alphabet and sounds.
  if (!on('games') && on('gurmukhi')) return <Screen><Stack.Screen options={{ title: LEARN_TITLE }} /><LettersCard s={1} /></Screen>;
  return <GamesGate><Home /></GamesGate>;
}

// The first lesson: the 35 letters, vowel signs and letter practice. Open to everyone, with no level to reach first.
function LettersCard({ s }: { s: number }) {
  const t = useTheme();
  return (
    <Card tone="sand" onPress={() => router.push('/learn/letters')} accessibilityLabel="Alphabet and sounds. The 35 letters, the vowel signs and letter practice.">
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <IconChip icon="text" tone="accent" />
        <View style={{ flex: 1 }}>
          <Text style={[type.heading, { color: t.ink, fontSize: 18 * s }]}>Alphabet and sounds</Text>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>The 35 letters, the vowel signs and letter practice.</P>
        </View>
        <Ionicons name="chevron-forward" size={20} color={t.sub} />
      </View>
    </Card>
  );
}

function Home() {
  const t = useTheme();
  const { state, ready, update, reset } = useLearn();
  const x = useExperience();
  const look = useLook(x);
  const data = useLearnData();
  const today = useToday();
  const [changingAge, setChangingAge] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  if (!ready) return <Screen><Stack.Screen options={{ title: LEARN_TITLE }} /></Screen>;

  // First open: who is learning?
  if (!state.age) {
    return (
      <Screen>
        <Stack.Screen options={{ title: LEARN_TITLE }} />
        <GText size={34} bold>ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ</GText>
        <LettersCard s={x.textScale} />
        <H>Who is learning?</H>
        <P muted style={{ marginBottom: 14 }}>The levels are the same for everyone; this changes text size, pace, pictures and hints. It is saved on this phone only, with no account, and you can change it any time.</P>
        <AgePicker value={null} onPick={(age) => update({ age })} x={x} />
      </Screen>
    );
  }

  const sum = todaySummary(state, today);
  const fresh = state.placed == null && Object.keys(state.answers).length === 0;
  const unchecked = [...data.words, ...data.sentences, ...data.passages].some((i) => !i.checked);
  const ageLabel = AGE_GROUPS.find((g) => g.id === state.age)?.label ?? '';
  const s = x.textScale;
  return (
    <Screen>
      <Stack.Screen options={{ title: LEARN_TITLE }} />

      <Card tone="navy" style={{ padding: 18 }}>
        <Text style={[type.overline, { color: t.accent }]}>TODAY</Text>
        <Text style={{ fontFamily: fonts.serifBold, color: t.onNavy, fontSize: 24 * s, lineHeight: 32 * s, marginTop: 4 }}>
          {sum.streak > 0 ? `${sum.streak} day${sum.streak === 1 ? '' : 's'} of practice in a row` : 'Start your streak today'}
        </Text>
        {sum.graceUsed ? <Text style={[type.small, { color: t.onNavySub, fontSize: 13 * s }]}>One missed day was forgiven. Two in a row end the streak.</Text> : null}
        <Text style={[type.body, { color: t.onNavy, fontSize: 15 * s, lineHeight: 22 * s, marginTop: 8 }]}>{sum.message}</Text>
        <View style={{ flexDirection: 'row', gap: 18, marginTop: 10, flexWrap: 'wrap' }}>
          <Stat label="answered today" value={sum.answered} s={s} />
          <Stat label="due for review" value={sum.due} s={s} />
          <Stat label="level open" value={sum.nextLevel} s={s} />
        </View>
        <View style={{ marginTop: 14 }}>
          <Button title={`Continue: Level ${state.reached}`} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/level?n=${state.reached}`)} />
        </View>
      </Card>

      <LettersCard s={s} />

      <Card tone="sand" onPress={() => router.push('/learn/course')} accessibilityLabel="Step by step from zero. Learn Gurmukhi one small step at a time, up to the Mool Mantar.">
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <IconChip icon="school-outline" tone="accent" />
          <View style={{ flex: 1 }}>
            <Text style={[type.heading, { color: t.ink, fontSize: 18 * s }]}>Step by step from zero</Text>
            <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>Never read Gurmukhi before? Learn it one small step at a time, from the first letter to the Mool Mantar.</P>
          </View>
          <Ionicons name="chevron-forward" size={20} color={t.sub} />
        </View>
      </Card>

      <MissedCard scale={s} />

      {fresh ? (
        <Card tone="sand">
          <Text style={[type.heading, { color: t.ink, fontSize: 18 * s }]}>New here?</Text>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>Take a short check (about 12 questions) to find your level, or simply start at Level 1. Earlier levels always stay open.</P>
          <View style={{ gap: 10, marginTop: 10 }}>
            <Button title="Take the short check" onPress={() => router.push('/learn/placement')} />
            <Button title="Start at Level 1" tone="ghost" onPress={() => router.push('/learn/level?n=1')} />
          </View>
        </Card>
      ) : null}

      <SectionTitle title="Your levels" />
      <View accessibilityRole="list">
        {LEVELS.map((l) => {
          const m = mastery(state, l.n), open = l.n <= state.reached, done = m >= UNLOCK_AT;
          return (
            <Pressable
              key={l.n}
              disabled={!open}
              onPress={() => router.push(`/learn/level?n=${l.n}`)}
              accessibilityRole="button"
              accessibilityState={{ disabled: !open }}
              accessibilityLabel={`Level ${l.n}, ${l.title}. ${open ? `${Math.round(m * 100)} percent mastered` : `Locked. Reach 80 percent in level ${l.n - 1} to open it.`}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 * Math.min(s, 1.2), padding: 12, marginBottom: 8, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: open ? t.card : t.bg, opacity: pressed ? 0.85 : 1 })}
            >
              <View style={{ width: 40 * Math.min(s, 1.2), height: 40 * Math.min(s, 1.2), borderRadius: 999, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? t.mint : open ? t.accent : t.track }}>
                {open ? (done ? <Ionicons name="checkmark" size={20} color={t.ink} /> : <Text style={[type.bodyStrong, { color: t.onAccent }]}>{l.n}</Text>) : <Ionicons name="lock-closed" size={18} color={t.sub} />}
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.bodyStrong, { color: open ? t.ink : look.sub, fontSize: 15 * s }]}>{l.title} <Text style={{ fontFamily: fonts.gurmukhi, color: look.sub }}>{l.gurmukhi}</Text></Text>
                {open ? <View style={{ marginTop: 6 }}><ProgressBar value={m} /></View> : <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>Opens at 80% in level {l.n - 1}</Text>}
              </View>
              {open ? <Ionicons name="chevron-forward" size={18} color={t.sub} /> : null}
            </Pressable>
          );
        })}
      </View>

      <SectionTitle title="Games" />
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 10 }}>Every game changes by itself: harder when you do well, easier when it is tricky.</P>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 }}>
        {GAMES.map((g) => (
          <Pressable
            key={g.id}
            onPress={() => router.push(`/learn/play?game=${g.id}`)}
            accessibilityRole="button"
            accessibilityLabel={`${g.title}. ${g.about}`}
            style={({ pressed }) => ({ width: '48%', minHeight: 120, borderRadius: radius.card, borderWidth: look.border, borderColor: look.line, backgroundColor: t.card, padding: 14, opacity: pressed ? 0.85 : 1 })}
          >
            <IconChip icon={g.icon as IconName} />
            <Text style={[type.heading, { color: t.ink, marginTop: 8, fontSize: 16 * Math.min(s, 1.25) }]}>{g.title}</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 13 * Math.min(s, 1.25), lineHeight: 18 * Math.min(s, 1.25) }]}>{g.about}</Text>
          </Pressable>
        ))}
      </View>

      <View style={{ marginTop: 12 }}><Button title="My progress in the games" tone="ghost" icon="stats-chart-outline" onPress={() => router.push('/learn/progress')} /></View>

      <SectionTitle title="Settings" />
      <Card>
        <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={`Learner: ${ageLabel}. ${changingAge ? 'Close' : 'Change'}`} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Learner</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{ageLabel}</Text>
          </View>
          <Text style={[type.label, { color: t.ink }]}>{changingAge ? 'Close' : 'Change'}</Text>
        </Pressable>
        {changingAge ? <View style={{ marginBottom: 10 }}><AgePicker value={state.age} onPick={(age) => { update({ age, timer: false }); setChangingAge(false); }} x={x} /></View> : null}
        <SwitchRow label="Easy mode" detail="Fewer bubbles, and a hint after the first try" value={state.mode === 'easy'} onChange={(v) => update({ mode: v ? 'easy' : 'normal' })} x={x} />
        <SwitchRow label="Calm motion" detail="Bubbles stay still (also on when your phone asks for reduced motion)" value={state.reduceMotion || !x.motion} onChange={(v) => update({ reduceMotion: v })} x={x} />
        {x.timerAllowed ? <SwitchRow label="Stopwatch" detail="Shows how long a round takes. Nothing ever runs out." value={state.timer} onChange={(v) => update({ timer: v })} x={x} /> : null}
        <Pressable onPress={() => router.push('/learn/placement')} accessibilityRole="button" style={{ minHeight: 56, justifyContent: 'center' }}>
          <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Take the placement check {state.placed ? `(last result: Level ${state.placed})` : ''}</Text>
        </Pressable>
        {confirmReset ? (
          <View style={{ gap: 8, paddingVertical: 8 }}>
            <P style={{ fontSize: 15 * s }}>Clear all Learn Gurmukhi / Punjabi progress on this phone? Levels go back to Level 1.</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="Clear progress" onPress={() => { reset(); setConfirmReset(false); }} style={{ flex: 1 }} />
              <Button title="Keep it" tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center' }}>
            <Text style={[type.body, { color: look.sub, fontSize: 15 * s }]}>Clear my progress</Text>
          </Pressable>
        )}
      </Card>
      {unchecked ? <P muted style={{ fontSize: 13 * s, lineHeight: 18 * s }}>Some words and sentences are still waiting to be checked by a Punjabi speaker.</P> : null}
    </Screen>
  );
}

function Stat({ label, value, s }: { label: string; value: number; s: number }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`${value} ${label}`}>
      <Text style={{ fontFamily: fonts.serifBold, color: t.accent, fontSize: 22 * s, lineHeight: 28 * s }}>{value}</Text>
      <Text style={[type.small, { color: t.onNavySub, fontSize: 12 * s }]}>{label}</Text>
    </View>
  );
}
