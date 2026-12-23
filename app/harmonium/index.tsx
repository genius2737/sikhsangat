import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, radius, Screen, type, useTheme } from '@/ui';
import { OnboardListen } from '@/art';
import { Icon } from '@/art/Icon';
import { useLearn, useLook, useToday } from '@/learn/hooks';
import { AGE_GROUPS } from '@/learn/logic';
import { AgePicker } from '@/learn/screens';
import { LearnRow, LHeading, PathStep } from '@/learn/components';
import { Opener } from '@/listen/page';
import { HarmoniumGate, LabelPicker } from '@/harmonium/components';
import { practiceStreak, useCourse, useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import { useMisses } from '@/harmonium/coachUi';
import { chapterProgress, courseDone, nextStep, stepOpen } from '@/harmonium/logic';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { useShabads } from '@/harmonium/useShabads';
import { useCourseText } from '@/harmcourse/useCourseText';
import { useHarmCourseToday } from '@/harmcourse/store';

export default function HarmoniumHome() {
  return <HarmoniumGate><Home /></HarmoniumGate>;
}

function Home() {
  const t = useTheme();
  const learn = useLearn();
  const { state, ready, reset } = useHarmonium();
  const { course: COURSE, chapters: CHAPTERS, more } = useCourse();
  const { x } = useFeel();
  const look = useLook(x);
  const data = useHarmoniumData();
  const today = useToday();
  const missed = Object.keys(useMisses().log.notes).length;
  const [changingAge, setChangingAge] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const shabadsOn = useContent().on('harmonium_shabads');
  const courseOn = useContent().on('harm_course');
  const { ct } = useCourseText();
  const hc = useHarmCourseToday();
  const gameOn = useContent().on('harm_game');
  // The game's words live in the chrome dictionary (src/chrome/strings.ts); ct above is the course's dictionary.
  const chromeT = useChrome();
  const shabads = useShabads();
  if (!ready || !learn.ready) return <Screen wide><Stack.Screen options={{ title: 'Learn Harmonium' }} /></Screen>;

  // First open: the same question as Learn Gurmukhi / Punjabi, and the answer is shared with it.
  if (!learn.state.age) {
    return (
      <Screen wide>
        <Stack.Screen options={{ title: 'Learn Harmonium' }} />
        <Opener art={OnboardListen} width={280} />
        <LHeading x={x} style={{ marginTop: 0 }}>Who is learning?</LHeading>
        <P muted style={{ marginBottom: 14 }}>The lessons are the same for everyone; this changes the size of the keys and text, the pace and the hints. It is saved on this phone only, shared with Learn Gurmukhi / Punjabi, and you can change it any time.</P>
        <AgePicker value={null} onPick={(age) => learn.update({ age })} x={x} />
      </Screen>
    );
  }

  const s = x.textScale;
  const st = practiceStreak(state, today);
  const next = nextStep(COURSE, state.steps);
  const stepsDone = COURSE.filter((st) => state.steps.includes(st.id)).length;
  const ageLabel = AGE_GROUPS.find((g) => g.id === learn.state.age)?.label ?? '';
  return (
    <Screen wide>
      <Stack.Screen options={{ title: 'Learn Harmonium' }} />

      <View style={{ alignItems: 'center' }}>
        <OnboardListen style={{ maxWidth: 260, marginBottom: 12 }} />
        <Text accessibilityRole="header" style={[type.title, { color: t.ink, textAlign: 'center', fontSize: 25 * s, lineHeight: 34 * s }]}>{more ? 'From your first note toward kirtan' : 'From your first note to simple tunes'}</Text>
        <Text style={[type.body, { color: t.ink, textAlign: 'center', fontSize: 16 * s, lineHeight: 25 * s, marginTop: 6 }]}>
          {stepsDone ? `${stepsDone} of ${COURSE.length} steps done. ` : 'Never played before? Start with step 1. '}Practise for a few minutes at a time; little and often works best.
        </Text>
        {st.days > 0 ? (
          <Text style={[type.small, { color: look.sub, textAlign: 'center', fontSize: 14 * s, lineHeight: 20 * s, marginTop: 6 }]}>
            {`${st.days} day${st.days === 1 ? '' : 's'} of practice in a row`}{st.savedByGrace ? '. One missed day was forgiven. Two in a row end the streak.' : ''}
          </Text>
        ) : null}
        <View style={{ marginTop: 14, gap: 10, alignSelf: 'stretch' }}>
          <Button title={courseDone(COURSE, state.steps) ? 'Start here: all steps done' : stepsDone ? `Continue: step ${COURSE.indexOf(next) + 1}, ${next.title}` : 'Start here: step 1'} tone="accent" icon="arrow-forward" onPress={() => router.push(`/harmonium/step?id=${next.id}`)} />
          <Button title="Play the harmonium" tone="ghost" icon="musical-notes" onPress={() => router.push('/harmonium/instrument')} />
          {courseOn ? <Button title={hc.today ? ct('Day {n} today', { n: hc.today }) + ': ' + ct('30-day course') : ct('Course finished') + ': ' + ct('30-day course')} tone="ghost" icon="calendar" onPress={() => router.push('/harmonium/days')} /> : null}
        </View>
      </View>

      <LHeading x={x}>Start here</LHeading>
      <P muted style={{ fontSize: 15 * s, lineHeight: 22 * s }}>No music knowledge needed. Short numbered steps, one at a time: read, listen, then try. Each step opens when the one before it is done.</P>
      {CHAPTERS.map((c) => {
        const pr = chapterProgress(COURSE, state.steps, c.code);
        const lesson = data.lessons.find((l) => l.code === c.code);
        const practice = lesson ? data.pieces.filter((p) => p.lesson === c.code).length : 0;
        const steps = COURSE.map((st, i) => ({ st, i })).filter(({ st }) => st.chapter === c.code);
        return (
          <View key={c.code}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24 }}>
              <Text accessibilityRole="header" style={[type.heading, { flex: 1, color: t.ink, fontSize: 19 * Math.min(s, 1.3), lineHeight: 27 * Math.min(s, 1.3) }]}>{c.title}</Text>
              {pr.done === pr.total ? <Icon name="checkmark-circle" size={24} color={t.ink} accessibilityLabel="Chapter done" /> : null}
            </View>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 6 }]}>{c.code}. {c.goal}</Text>
            <View accessibilityRole="list">
              {steps.map(({ st, i }, n) => {
                const open = stepOpen(COURSE, state.steps, i), done = state.steps.includes(st.id);
                return (
                  <PathStep key={st.id} x={x} n={i + 1} title={st.title} done={done} open={open} current={st.id === next.id && !done} first={n === 0} last={n === steps.length - 1}
                    onPress={() => router.push(`/harmonium/step?id=${st.id}`)}
                    label={`Step ${i + 1}, ${st.title}. ${done ? 'Done.' : open ? 'Open.' : 'Locked: opens after the step before it.'}`} />
                );
              })}
            </View>
            {practice && pr.open ? (
              <Pressable onPress={() => router.push(`/harmonium/lesson?code=${c.code}`)} accessibilityRole="button" accessibilityLabel={`Extra practice for ${c.code}: ${practice} pieces`}
                style={{ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, paddingLeft: 16 }}>
                <Icon name="barbell-outline" size={20} color={t.icon} />
                <Text style={[type.label, { color: t.ink, fontSize: 15 * Math.min(s, 1.3) }]}>{`Extra practice (${practice})`}</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}

      {shabadsOn && shabads.lessons.length ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 8 }}>
          <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 19 * Math.min(s, 1.3), lineHeight: 27 * Math.min(s, 1.3) }]}>Shabads</Text>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{`${shabads.lessons.length} shabad${shabads.lessons.length === 1 ? '' : 's'} with harmonium notes, each from a real recording: hear the ragi sing a line, then play it. The app worked the notes out from the singing; each is marked until a teacher has checked it.`}</P>
          <Button title="Open the shabads" icon="arrow-forward" onPress={() => router.push('/harmonium/shabads')} />
        </View>
      ) : more ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 8 }}>
          <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 19 * Math.min(s, 1.3), lineHeight: 27 * Math.min(s, 1.3) }]}>What comes next: shabads</Text>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{shabadsOn
            ? (shabads.state === 'offline' ? 'After H13 come real shabads, line by line. They cannot be reached right now; try again when you are online.' : 'After H13 come real shabads, line by line, with notes worked out from recordings in the Library. They appear here once the first recordings have been worked out. Until then, keep up the daily riyaz in H13 and listen closely to kirtan.')
            : 'After H13 come real shabads, one at a time: the raag\'s notes, the rahao line, then the other lines, in their taal. Until they are added, keep up the daily riyaz in H13 and listen closely to kirtan.'}</P>
        </View>
      ) : null}

      <LHeading x={x}>Practice</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        <LearnRow x={x} icon="musical-notes" title="Play freely" detail="Keys, drone, metronome and recording" onPress={() => router.push('/harmonium/instrument')} />
        <LearnRow x={x} icon="list" title={more ? 'Exercises and practice melodies' : 'Exercises and tunes'} detail={more ? `${data.exercises.length} exercises, ${data.melodies.length} practice melodies written for this app` : `${data.exercises.length} exercises, ${data.melodies.length} tunes`} onPress={() => router.push('/harmonium/practice')} />
        {gameOn ? <LearnRow x={x} icon="play" title={chromeT('Falling notes')} detail={chromeT('Tap each key as its note reaches the keys')} onPress={() => router.push('/harmonium/game')} /> : null}
        <LearnRow x={x} icon="book" title="Notation key" detail="How sargam is written here" onPress={() => router.push('/harmonium/key')} />
        <LearnRow x={x} icon="chatbubble-ellipses" title="Words" detail="Every music word in plain English" onPress={() => router.push('/harmonium/glossary')} />
        <LearnRow x={x} icon="barbell" title="Practice what I missed" detail={missed ? `${missed} note${missed === 1 ? '' : 's'} to practise` : 'Notes that needed a hint'} onPress={() => router.push('/harmonium/missed')} />
      </View>

      <LHeading x={x}>Settings</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={`Learner: ${ageLabel}. ${changingAge ? 'Close' : 'Change'}`} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>Learner</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s }]}>{ageLabel} (shared with Learn Gurmukhi / Punjabi)</Text>
          </View>
          <Text style={[type.label, { color: t.ink }]}>{changingAge ? 'Close' : 'Change'}</Text>
        </Pressable>
        {changingAge ? <View style={{ marginBottom: 10 }}><AgePicker value={learn.state.age} onPick={(age) => { learn.update({ age, timer: false }); setChangingAge(false); }} x={x} /></View> : null}
        <LabelPicker x={x} />
        {confirmReset ? (
          <View style={{ gap: 8, paddingVertical: 8, marginTop: 8 }}>
            <P style={{ fontSize: 15 * s }}>Clear all Learn Harmonium progress on this phone? Start here goes back to step 1. Your recordings and settings are kept.</P>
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
      </View>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginTop: 12 }}>The sounds are made by the app (synthesised), not recorded from a real harmonium. {more ? `All lessons, exercises and practice melodies were written for Sangat Saathi; none of them is a shabad.${shabadsOn && shabads.lessons.length ? ' The shabads are taught from real recordings in the Library.' : ''}` : 'All lessons and tunes were written for Sangat Saathi.'} Listen to me is optional: it uses the microphone only while it is on, works on this phone, and never records or sends anything.</P>
    </Screen>
  );
}
