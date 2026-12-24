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
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { chapterName } from '@/devnotes/logic';
import { useShabads } from '@/harmonium/useShabads';
import { useCourseText } from '@/harmcourse/useCourseText';
import { useHarmCourseToday } from '@/harmcourse/store';
import { HarmHomePanel } from '@/harmhome/HomePanel';
import { flagOn } from '@/harmhome/logic';
import { clearHomeProgress } from '@/harmhome/store';
import { useHarmText } from '@/harmhome/useHarmText';

export default function HarmoniumHome() {
  return <HarmoniumGate><Home /></HarmoniumGate>;
}

function Home() {
  const hideDev = useHideDevNotes(); // chapter codes (H11) read as words on release
  const t = useTheme();
  const h = useHarmText(); // the words in the app language while feat_harm_home and feat_chrome_i18n are on; English otherwise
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
  const content = useContent();
  const shabadsOn = content.on('harmonium_shabads');
  const homeOn = flagOn(content.content.config, 'harm_home'); // progress, tutor tip, entries and reminder (feat_harm_home)
  // While the home panel (feat_harm_home) is on it shows its own course and game entries, so the plain ones below are hidden then.
  const courseOn = content.on('harm_course');
  const { ct } = useCourseText();
  const hc = useHarmCourseToday();
  const gameOn = content.on('harm_game');
  const droneOn = content.on('harm_drone'); // Drone and practice (feat_harm_drone)
  // The game's and the drone's words live in the chrome dictionary (src/chrome/strings.ts); ct above is the course's dictionary.
  const chromeT = useChrome();
  const shabads = useShabads();
  const title = h('Learn Harmonium');
  if (!ready || !learn.ready) return <Screen wide><Stack.Screen options={{ title }} /></Screen>;

  // First open: the same question as Learn Gurmukhi / Punjabi, and the answer is shared with it.
  if (!learn.state.age) {
    return (
      <Screen wide>
        <Stack.Screen options={{ title }} />
        <Opener art={OnboardListen} width={280} />
        <LHeading x={x} style={{ marginTop: 0 }}>{h('Who is learning?')}</LHeading>
        <P muted style={{ marginBottom: 14 }}>{h('The lessons are the same for everyone; this changes the size of the keys and text, the pace and the hints. It is kept on this phone unless you save online, shared with Learn Gurmukhi / Punjabi, and you can change it any time.')}</P>
        <AgePicker value={null} onPick={(age) => learn.update({ age })} x={x} />
      </Screen>
    );
  }

  const s = x.textScale;
  const st = practiceStreak(state, today);
  const next = nextStep(COURSE, state.steps);
  const stepsDone = COURSE.filter((st) => state.steps.includes(st.id)).length;
  const ageLabel = AGE_GROUPS.find((g) => g.id === learn.state.age)?.label ?? '';
  const pace = 'Practise for a few minutes at a time; little and often works best.';
  return (
    <Screen wide>
      <Stack.Screen options={{ title }} />

      <View style={{ alignItems: 'center' }}>
        <OnboardListen style={{ maxWidth: 260, marginBottom: 12 }} />
        <Text accessibilityRole="header" style={[type.title, { color: t.ink, textAlign: 'center', fontSize: 25 * s, lineHeight: 34 * s }]}>{more ? h('From your first note toward kirtan') : h('From your first note to simple tunes')}</Text>
        <Text style={[type.body, { color: t.ink, textAlign: 'center', fontSize: 16 * s, lineHeight: 25 * s, marginTop: 6 }]}>
          {stepsDone ? h(`{n} of {total} steps done. ${pace}`, { n: stepsDone, total: COURSE.length }) : h(`Never played before? Start with step 1. ${pace}`)}
        </Text>
        {st.days > 0 && !homeOn ? (
          <Text style={[type.small, { color: look.sub, textAlign: 'center', fontSize: 14 * s, lineHeight: 20 * s, marginTop: 6 }]}>
            {h(st.days === 1 ? '{n} day of practice in a row' : '{n} days of practice in a row', { n: st.days })}{st.savedByGrace ? h('. One missed day was forgiven. Two in a row end the streak.') : ''}
          </Text>
        ) : null}
        <View style={{ marginTop: 14, gap: 10, alignSelf: 'stretch' }}>
          <Button title={courseDone(COURSE, state.steps) ? h('Start here: all steps done') : stepsDone ? h('Continue: step {n}, {title}', { n: COURSE.indexOf(next) + 1, title: next.title }) : h('Start here: step 1')} tone="accent" icon="arrow-forward" onPress={() => router.push(`/harmonium/step?id=${next.id}`)} />
          <Button title={h('Play the harmonium')} tone="ghost" icon="musical-notes" onPress={() => router.push('/harmonium/instrument')} />
          {courseOn && !homeOn ? <Button title={hc.today ? ct('Day {n} today', { n: hc.today }) + ': ' + ct('30-day course') : ct('Course finished') + ': ' + ct('30-day course')} tone="ghost" icon="calendar" onPress={() => router.push('/harmonium/days')} /> : null}
        </View>
      </View>

      {homeOn ? <HarmHomePanel x={x} chapter={courseDone(COURSE, state.steps) ? null : next.chapter} /> : null}

      <LHeading x={x}>{h('Start here')}</LHeading>
      <P muted style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{h('No music knowledge needed. Short numbered steps, one at a time: read, listen, then try. Each step opens when the one before it is done.')}</P>
      {CHAPTERS.map((c) => {
        const pr = chapterProgress(COURSE, state.steps, c.code);
        const lesson = data.lessons.find((l) => l.code === c.code);
        const practice = lesson ? data.pieces.filter((p) => p.lesson === c.code).length : 0;
        const steps = COURSE.map((st, i) => ({ st, i })).filter(({ st }) => st.chapter === c.code);
        return (
          <View key={c.code}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 24 }}>
              <Text accessibilityRole="header" style={[type.heading, { flex: 1, color: t.ink, fontSize: 19 * Math.min(s, 1.3), lineHeight: 27 * Math.min(s, 1.3) }]}>{c.title}</Text>
              {pr.done === pr.total ? <Icon name="checkmark-circle" size={24} color={t.ink} accessibilityLabel={h('Chapter done')} /> : null}
            </View>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 6 }]}>{chapterName(c.code, hideDev)}. {c.goal}</Text>
            <View accessibilityRole="list">
              {steps.map(({ st, i }, n) => {
                const open = stepOpen(COURSE, state.steps, i), done = state.steps.includes(st.id);
                return (
                  <PathStep key={st.id} x={x} n={i + 1} title={st.title} done={done} open={open} current={st.id === next.id && !done} first={n === 0} last={n === steps.length - 1}
                    onPress={() => router.push(`/harmonium/step?id=${st.id}`)}
                    label={h('Step {n}, {title}. {state}', { n: i + 1, title: st.title, state: done ? h('Done.') : open ? h('Open.') : h('Locked: opens after the step before it.') })} />
                );
              })}
            </View>
            {practice && pr.open ? (
              <Pressable onPress={() => router.push(`/harmonium/lesson?code=${c.code}`)} accessibilityRole="button" accessibilityLabel={h('Extra practice for {code}: {n} pieces', { code: chapterName(c.code, hideDev), n: practice })}
                style={{ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, paddingLeft: 16 }}>
                <Icon name="barbell-outline" size={20} color={t.icon} />
                <Text style={[type.label, { color: t.ink, fontSize: 15 * Math.min(s, 1.3) }]}>{h('Extra practice ({n})', { n: practice })}</Text>
              </Pressable>
            ) : null}
          </View>
        );
      })}

      {shabadsOn && shabads.lessons.length ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 8 }}>
          <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 19 * Math.min(s, 1.3), lineHeight: 27 * Math.min(s, 1.3) }]}>{h('Shabads')}</Text>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{h(shabads.lessons.length === 1
            ? '{n} shabad with harmonium notes, from a real recording: hear the ragi sing a line, then play it. The app worked the notes out from the singing; it is marked until a teacher has checked it.'
            : '{n} shabads with harmonium notes, each from a real recording: hear the ragi sing a line, then play it. The app worked the notes out from the singing; each is marked until a teacher has checked it.', { n: shabads.lessons.length })}</P>
          <Button title={h('Open the shabads')} icon="arrow-forward" onPress={() => router.push('/harmonium/shabads')} />
        </View>
      ) : more ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 8 }}>
          <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 19 * Math.min(s, 1.3), lineHeight: 27 * Math.min(s, 1.3) }]}>{h('What comes next: shabads')}</Text>
          <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{shabadsOn
            ? (shabads.state === 'offline' ? h('After H13 come real shabads, line by line. They cannot be reached right now. Connect to the internet, then tap Try again.') : h('After H13 come real shabads, line by line, with notes worked out from recordings in the Library. They appear here once the first recordings have been worked out. Until then, keep up the daily riyaz in H13 and listen closely to kirtan.'))
            : h("After H13 come real shabads, one at a time: the raag's notes, the rahao line, then the other lines, in their taal. Until they are added, keep up the daily riyaz in H13 and listen closely to kirtan.")}</P>
          {shabadsOn && shabads.state === 'offline' ? <Button title={chromeT('Try again')} icon="refresh" tone="ghost" onPress={shabads.retry} /> : null}
        </View>
      ) : null}

      <LHeading x={x}>{h('Practice')}</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        {content.on('harm_tutor') ? <LearnRow x={x} icon="school-outline" title={chromeT('Harmonium tutor')} detail={chromeT('15 levels: the next key glows, with your accuracy and speed')} onPress={() => router.push('/harmonium/tutor')} /> : null}
        <LearnRow x={x} icon="musical-notes" title={h('Play freely')} detail={h('Keys, drone, metronome and recording')} onPress={() => router.push('/harmonium/instrument')} />
        <LearnRow x={x} icon="list" title={more ? h('Exercises and practice melodies') : h('Exercises and tunes')} detail={more ? h('{a} exercises, {b} practice melodies written for this app', { a: data.exercises.length, b: data.melodies.length }) : h('{a} exercises, {b} tunes', { a: data.exercises.length, b: data.melodies.length })} onPress={() => router.push('/harmonium/practice')} />
        {gameOn && !homeOn ? <LearnRow x={x} icon="play" title={chromeT('Falling notes')} detail={chromeT('Tap each key as its note reaches the keys')} onPress={() => router.push('/harmonium/game')} /> : null}
        {droneOn && !homeOn ? <LearnRow x={x} icon="radio-button-on" title={chromeT('Drone and practice')} detail={chromeT('A drone in your Sa, sargam patterns and a check of your note')} onPress={() => router.push('/harmonium/drone')} /> : null}
        <LearnRow x={x} icon="book" title={h('Notation key')} detail={h('How sargam is written here')} onPress={() => router.push('/harmonium/key')} />
        <LearnRow x={x} icon="chatbubble-ellipses" title={h('Words')} detail={h('Every music word in plain English')} onPress={() => router.push('/harmonium/glossary')} />
        <LearnRow x={x} icon="barbell" title={h('Practice what I missed')} detail={missed ? h(missed === 1 ? '{n} note to practise' : '{n} notes to practise', { n: missed }) : h('Notes that needed a hint')} onPress={() => router.push('/harmonium/missed')} />
      </View>

      <LHeading x={x}>{h('Settings')}</LHeading>
      <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={h('Learner: {age}. {action}', { age: ageLabel, action: changingAge ? h('Close') : h('Change') })} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
          <View style={{ flex: 1 }}>
            <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>{h('Learner')}</Text>
            <Text style={[type.small, { color: look.sub, fontSize: 14 * s }]}>{h('{age} (shared with Learn Gurmukhi / Punjabi)', { age: ageLabel })}</Text>
          </View>
          <Text style={[type.label, { color: t.ink }]}>{changingAge ? h('Close') : h('Change')}</Text>
        </Pressable>
        {changingAge ? <View style={{ marginBottom: 10 }}><AgePicker value={learn.state.age} onPick={(age) => { learn.update({ age, timer: false }); setChangingAge(false); }} x={x} /></View> : null}
        <LabelPicker x={x} />
        {confirmReset ? (
          <View style={{ gap: 8, paddingVertical: 8, marginTop: 8 }}>
            <P style={{ fontSize: 15 * s }}>{h('Clear all Learn Harmonium progress on this phone? Start here goes back to step 1. Your recordings and settings are kept.')}</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title={h('Clear progress')} onPress={() => { reset(); if (homeOn) clearHomeProgress(); setConfirmReset(false); }} style={{ flex: 1 }} />
              <Button title={h('Keep it')} tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center', marginTop: 8 }}>
            <Text style={[type.body, { color: look.sub, fontSize: 15 * s }]}>{h('Clear my progress')}</Text>
          </Pressable>
        )}
      </View>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginTop: 12 }}>
        {h('The sounds are made by the app (synthesised), not recorded from a real harmonium.')}{' '}
        {more ? h('All lessons, exercises and practice melodies were written for Sangat Saathi; none of them is a shabad.') : h('All lessons and tunes were written for Sangat Saathi.')}{' '}
        {more && shabadsOn && shabads.lessons.length ? `${h('The shabads are taught from real recordings in the Library.')} ` : ''}
        {h('Listen to me is optional: it uses the microphone only while it is on, works on this phone, and never records or sends anything.')}
      </P>
    </Screen>
  );
}
