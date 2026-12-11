import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { ArchGrid, ArchTile, Button, fonts, GText, MIN_TOUCH, P, ProgressBar, raised, Screen, type, useTheme } from '@/ui';
import { LearnPhatti } from '@/art';
import { useExperience, useLearn, useLearnData, useLook, useToday } from '@/learn/hooks';
import { AGE_GROUPS, GAMES, LEVELS, mastery, todaySummary, UNLOCK_AT } from '@/learn/logic';
import { AgePicker, GamesGate, SwitchRow } from '@/learn/screens';
import { LearnRow, LHeading, StepMark } from '@/learn/components';
import { MissedCard } from '@/learn/CoachCard';
import { LearnSearch } from '@/learn/LearnSearch';
import { LEARN_TITLE } from '@/learn/section';
import { useContent } from '@/content';
import { Opener } from '@/listen/page';
import type { IconName } from '@/art/Icon';
import type { Experience } from '@/learn/logic';

export default function LearnHome() {
  const { on } = useContent();
  // Only the letters switched on (feat_gurmukhi without feat_games): the section holds just Alphabet and sounds.
  if (!on('games') && on('gurmukhi')) return <Screen><Stack.Screen options={{ title: LEARN_TITLE }} /><Opener art={LearnPhatti} width={260} /><ArchGrid><LettersRow /></ArchGrid></Screen>;
  return <GamesGate><Home /></GamesGate>;
}

// The first lesson: the 35 letters, vowel signs and letter practice. Open to everyone, with no level to reach first.
function LettersRow({ x }: { x?: Experience }) {
  return <ArchTile scale={x?.textScale} icon="text" label="Alphabet and sounds" detail="The 35 letters, the vowel signs and letter practice." onPress={() => router.push('/learn/letters')} />;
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
        <Opener art={LearnPhatti} width={260} />
        <GText size={30 * x.textScale} style={{ textAlign: 'center' }}>ਗੁਰਮੁਖੀ / ਪੰਜਾਬੀ ਸਿੱਖੋ</GText>
        <LHeading x={x}>Who is learning?</LHeading>
        <P muted style={{ marginBottom: 14 }}>The levels are the same for everyone; this changes text size, pace and hints. It is saved on this phone only, with no account, and you can change it any time.</P>
        <AgePicker value={null} onPick={(age) => update({ age })} x={x} />
        <LHeading x={x}>Or start with the letters</LHeading>
        <ArchGrid><LettersRow x={x} /></ArchGrid>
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

      <LearnSearch />

      {/* Today: where to carry on, then one quiet line of numbers. */}
      <View style={{ alignItems: 'center' }}>
        <LearnPhatti style={{ maxWidth: 220, marginBottom: 12 }} />
        <Text accessibilityRole="header" style={[type.title, { color: t.ink, textAlign: 'center', fontSize: 25 * s, lineHeight: 34 * s }]}>Level {state.reached}: {LEVELS[state.reached - 1].title}</Text>
        <Text style={[type.body, { color: t.ink, textAlign: 'center', fontSize: 16 * s, lineHeight: 25 * s, marginTop: 4 }]}>{sum.message}</Text>
        <Text style={[type.small, { color: look.sub, textAlign: 'center', fontSize: 14 * s, lineHeight: 20 * s, marginTop: 6 }]}>
          {sum.answered} answered today · {sum.due} due for review
        </Text>
        <Text style={[type.small, { color: look.sub, textAlign: 'center', fontSize: 14 * s, lineHeight: 20 * s }]}>
          {sum.streak > 0 ? `${sum.streak} day${sum.streak === 1 ? '' : 's'} of practice in a row` : 'Start your streak today'}
          {sum.graceUsed ? '. One missed day was forgiven. Two in a row end the streak.' : ''}
        </Text>
        <Button title={`Continue: Level ${state.reached}`} tone="accent" icon="arrow-forward" onPress={() => router.push(`/learn/level?n=${state.reached}`)} style={{ marginTop: 14, alignSelf: 'stretch' }} />
      </View>

      <View style={{ marginTop: 20 }}>
        <ArchGrid>
          <LettersRow x={x} />
          <ArchTile scale={s} icon="school-outline" label="Step by step from zero" detail="Never read Gurmukhi before? Learn it one small step at a time, from the first letter to the Mool Mantar." onPress={() => router.push('/learn/course')} />
        </ArchGrid>
      </View>

      <MissedCard scale={s} />

      {fresh ? (
        <View>
          <LHeading x={x}>New here?</LHeading>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>Take a short check (about 12 questions) to find your level, or simply start at Level 1. Earlier levels always stay open.</P>
          <View style={{ gap: 10, marginTop: 10 }}>
            <Button title="Take the short check" onPress={() => router.push('/learn/placement')} />
            <Button title="Start at Level 1" tone="ghost" onPress={() => router.push('/learn/level?n=1')} />
          </View>
        </View>
      ) : null}

      <LHeading x={x}>Your levels</LHeading>
      <View accessibilityRole="list" style={[raised(t), { overflow: 'hidden', paddingHorizontal: 10 }]}>
        <View style={{ marginBottom: -look.border }}>
        {LEVELS.map((l) => {
          const m = mastery(state, l.n), open = l.n <= state.reached, done = m >= UNLOCK_AT;
          return (
            <LearnRow
              key={l.n}
              x={x}
              left={<StepMark n={l.n} done={open && done} open={open} />}
              title={l.title}
              extra={<Text style={{ fontFamily: fonts.gurmukhi, color: look.sub }}>{'  '}{l.gurmukhi}</Text>}
              detail={open ? undefined : `Opens at 80% in level ${l.n - 1}`}
              disabled={!open}
              onPress={() => router.push(`/learn/level?n=${l.n}`)}
              label={`Level ${l.n}, ${l.title}. ${open ? `${Math.round(m * 100)} percent mastered` : `Locked. Reach 80 percent in level ${l.n - 1} to open it.`}`}
            >
              {open ? <View style={{ marginTop: 6 }}><ProgressBar value={m} /></View> : null}
            </LearnRow>
          );
        })}
        </View>
      </View>

      <LHeading x={x}>Games</LHeading>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 6 }}>Every game changes by itself: harder when you do well, easier when it is tricky.</P>
      <ArchGrid>
        {GAMES.map((g) => <ArchTile key={g.id} scale={s} icon={g.icon as IconName} label={g.title} detail={g.about} onPress={() => router.push(`/learn/play?game=${g.id}`)} />)}
        <ArchTile scale={s} icon="stats-chart-outline" label="My progress in the games" onPress={() => router.push('/learn/progress')} />
      </ArchGrid>

      <LHeading x={x}>Settings</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={`Learner: ${ageLabel}. ${changingAge ? 'Close' : 'Change'}`} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Learner</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s }]}>{ageLabel}</Text>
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
      </View>
      {unchecked ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginTop: 12 }}>Some words and sentences are still waiting to be checked by a Punjabi speaker.</P> : null}
    </Screen>
  );
}
