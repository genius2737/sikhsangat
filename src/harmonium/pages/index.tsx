import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, radius, raised, Screen, type, typo, useTheme } from '@/ui';
import { Para, Words } from '@/harmonium/Words';
import { OnboardListen } from '@/art';
import { Icon } from '@/art/Icon';
import { useLearn, useLook, useToday } from '@/learn/hooks';
import { AGE_GROUPS } from '@/learn/logic';
import { AgePicker } from '@/learn/screens';
import { LearnRow, LHeading, PathStep } from '@/learn/components';
import { Fold, NextLesson, UnitMark } from '@/learn/home';
import { Opener } from '@/listen/page';
import { HarmoniumGate, LabelPicker } from '@/harmonium/components';
import { practiceStreak, useCourse, useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import { clearMisses, useMisses } from '@/harmonium/coachUi';
import { clearGame } from '@/harmonium/gameStore';
import { clearTutor } from '@/harmonium/tutor/store';
import { clearTeacher } from '@/harmonium/tutor/teacherStore';
import { chapterProgress, courseDone, keysOf, nextStep, stepOpen } from '@/harmonium/logic';
import { leadLine, openChapter, tapChapter } from '@/harmonium/path';
import { KeyDrawing } from '@/harmonium/tutor';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useLesson } from '@/harmonium/useLesson';
import { useShabads } from '@/harmonium/useShabads';
import { useCourseText } from '@/harmcourse/useCourseText';
import { clearHarmCourse, useHarmCourseToday } from '@/harmcourse/store';
import { HarmHomePanel } from '@/harmhome/HomePanel';
import { flagOn } from '@/harmhome/logic';
import { clearHomeProgress } from '@/harmhome/store';
import { useHarmText } from '@/harmhome/useHarmText';

export default function HarmoniumHome() {
  return <HarmoniumGate><Home /></HarmoniumGate>;
}

function Home() {
  const L = useLesson(); // the course's own words in the app language; chapter codes (H11) read as words on release
  const t = useTheme();
  const lang = useChromeLang();
  const h = useHarmText(); // the words in the app language while feat_chrome_i18n is on; English otherwise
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
  const [picked, setPicked] = useState<string | null>(null); // the chapter the learner opened; null: the one the next step is in
  const [moreOpen, setMoreOpen] = useState(false);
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
  if (!ready || !learn.ready) return <Screen grid><Stack.Screen options={{ title }} /></Screen>;

  // First open: the same question as Learn Gurmukhi / Punjabi, and the answer is shared with it. One tap and the first step is there.
  if (!learn.state.age) {
    return (
      <Screen grid>
        <Stack.Screen options={{ title }} />
        <Opener art={OnboardListen} width={280} />
        <LHeading x={x} style={{ marginTop: 0 }}>{h('Who is learning?')}</LHeading>
        <Para size={16 * x.textScale} line={24 * x.textScale} style={{ marginBottom: 14 }}>{h('This sets the size of the keys and the pace. You can change it any time.')}</Para>
        <AgePicker value={null} onPick={(age) => learn.update({ age })} x={x} />
        <Para muted size={14 * x.textScale} line={20 * x.textScale} style={{ marginTop: 14 }}>{h('It is kept on this phone unless you save online, and shared with Learn Gurmukhi / Punjabi.')}</Para>
      </Screen>
    );
  }

  const s = x.textScale;
  const st = practiceStreak(state, today);
  const next = nextStep(COURSE, state.steps);
  const finished = courseDone(COURSE, state.steps);
  const stepsDone = COURSE.filter((st) => state.steps.includes(st.id)).length;
  const ageLabel = chromeT(AGE_GROUPS.find((g) => g.id === learn.state.age)?.label ?? '');
  const shown = keysOf(next.show);
  const openCode = openChapter(picked, next.chapter, finished);
  const play = () => router.push('/harmonium/instrument');
  // The course finished: the large button at the top opens the shabads, or the keys. The same button is not shown again lower down.
  const toShabads = shabadsOn && !!shabads.lessons.length;
  const keysOnTop = finished && !toShabads;
  const missedLine = h(missed === 1 ? '{n} note to practise' : '{n} notes to practise', { n: missed });
  return (
    <Screen grid>
      <Stack.Screen options={{ title }} />

      {/* The one thing to do: the next step, with its keys drawn. */}
      {finished ? (
        <NextLesson x={x} kicker={h('All steps done')} title={more ? h('From your first note toward kirtan') : h('From your first note to simple tunes')} art={<OnboardListen style={{ maxWidth: 220 }} />}
          detail={shabadsOn && shabads.lessons.length ? h('Well done. Now play a shabad, line by line, or open any step again.') : h('Well done. Play whatever you like, or open any step again.')}
          value={1} count={h('{n} of {total} steps done', { n: stepsDone, total: COURSE.length })}
          action={toShabads ? h('Open the shabads') : h('Play the harmonium')} onAction={toShabads ? () => router.push('/harmonium/shabads') : play} />
      ) : (
        <NextLesson x={x} kicker={stepsDone ? h('Your next step') : h('Your first step')} title={L.line(next.title)} detail={L.line(leadLine(next))}
          art={shown.length ? <View style={{ alignSelf: 'stretch' }}><KeyDrawing keys={shown} now={null} x={x} /></View> : <OnboardListen style={{ maxWidth: 220 }} />}
          value={stepsDone / COURSE.length} count={h('{n} of {total} steps done', { n: stepsDone, total: COURSE.length })}
          action={stepsDone ? h('Continue') : h('Start')} onAction={() => router.push(`/harmonium/step?id=${next.id}`)} />
      )}
      {st.days > 0 && !homeOn ? (
        <Words v="small" size={14 * s} line={20 * s} style={{ color: look.sub, textAlign: 'center', marginTop: 10 }}>
          {h(st.days === 1 ? '{n} day of practice in a row' : '{n} days of practice in a row', { n: st.days })}{st.savedByGrace ? h('. One missed day was forgiven. Two in a row end the streak.') : ''}
        </Words>
      ) : null}

      {/* The keys themselves, always one tap away; and what needs another go, only when there is something. */}
      {keysOnTop && !missed ? null : <View style={[raised(t), { marginTop: 14, paddingHorizontal: 10, overflow: 'hidden' }]}>
        <View style={{ marginBottom: -look.border }}>
          {keysOnTop ? null : <LearnRow x={x} icon="musical-notes" title={h('Play the harmonium')} detail={h('Keys, drone, metronome and recording')} onPress={play} />}
          {missed ? <LearnRow x={x} icon="refresh" title={h('Practice what I missed')} detail={missedLine} onPress={() => router.push('/harmonium/missed')} /> : null}
        </View>
      </View>}

      {/* The way ahead: one row for each chapter, and only the one in hand open. */}
      <LHeading x={x}>{h('Start here')}</LHeading>
      <Para muted size={15 * s} line={22 * s}>{h('No music knowledge needed. Hear it, see it, then play it. Each step opens when the one before it is done.')}</Para>
      {CHAPTERS.map((c, ci) => {
        const pr = chapterProgress(COURSE, state.steps, c.code);
        const lesson = data.lessons.find((l) => l.code === c.code);
        const practice = lesson ? data.pieces.filter((p) => p.lesson === c.code).length : 0;
        const steps = COURSE.map((st, i) => ({ st, i })).filter(({ st }) => st.chapter === c.code);
        const done = pr.done === pr.total;
        return (
          <Fold key={c.code} x={x} mark={<UnitMark x={x} n={ci + 1} done={done} current={!finished && c.code === next.chapter} />} title={L.line(c.title)}
            detail={`${L.line(c.goal)} ${done ? h('Chapter done') : h('{n} of {total} steps done', { n: pr.done, total: pr.total })}`} value={done ? 0 : pr.done / pr.total}
            open={openCode === c.code} onToggle={() => setPicked(tapChapter(openCode, c.code))}>
            {pr.open ? null : <Para muted size={14 * s} line={20 * s} style={{ marginTop: 10, paddingHorizontal: 6 }}>{h('This chapter opens when the one before it is done.')}</Para>}
            <View accessibilityRole="list">
              {steps.map(({ st, i }, n) => {
                const open = stepOpen(COURSE, state.steps, i), stDone = state.steps.includes(st.id);
                return (
                  <PathStep key={st.id} x={x} n={i + 1} title={L.line(st.title)} done={stDone} open={open} current={st.id === next.id && !stDone} first={n === 0} last={n === steps.length - 1}
                    onPress={() => router.push(`/harmonium/step?id=${st.id}`)}
                    label={h('Step {n}, {title}. {state}', { n: i + 1, title: L.line(st.title), state: stDone ? h('Done.') : open ? h('Open.') : h('Locked: opens after the step before it.') })} />
                );
              })}
            </View>
            {practice && pr.open ? (
              <Pressable onPress={() => router.push(`/harmonium/lesson?code=${c.code}`)} accessibilityRole="button" accessibilityLabel={h('Extra practice for {code}: {n} pieces', { code: L.chapterName(c.code), n: practice })}
                style={{ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4, paddingLeft: 16 }}>
                <Icon name="barbell-outline" size={20} color={t.icon} />
                <Words v="label" size={15 * Math.min(s, 1.3)} style={{ color: t.ink, flexShrink: 1 }}>{h('Extra practice ({n})', { n: practice })}</Words>
              </Pressable>
            ) : null}
          </Fold>
        );
      })}

      {shabadsOn && shabads.lessons.length ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 8 }}>
          <Words accessibilityRole="header" v="heading" size={19 * Math.min(s, 1.3)} line={27 * Math.min(s, 1.3)} style={{ color: t.ink }}>{finished ? h('Shabads') : h('What comes next: shabads')}</Words>
          <Para size={15 * s} line={22 * s}>{h(shabads.lessons.length === 1
            ? '{n} shabad to play. Hear the ragi sing a line, then play it. The app worked the notes out from the singing, so it is marked until a teacher has checked it.'
            : '{n} shabads to play. Hear the ragi sing a line, then play it. The app worked the notes out from the singing, so each is marked until a teacher has checked it.', { n: shabads.lessons.length })}</Para>
          {finished ? null : <Button title={h('Open the shabads')} tone="ghost" icon="arrow-forward" onPress={() => router.push('/harmonium/shabads')} />}
        </View>
      ) : more ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 24, gap: 8 }}>
          <Words accessibilityRole="header" v="heading" size={19 * Math.min(s, 1.3)} line={27 * Math.min(s, 1.3)} style={{ color: t.ink }}>{h('What comes next: shabads')}</Words>
          <Para size={15 * s} line={22 * s}>{shabadsOn && shabads.state === 'offline'
            ? h('After the steps come real shabads, line by line. They cannot be reached right now. Connect to the internet, then tap Try again.')
            : shabadsOn ? h('After the steps come real shabads, line by line. They appear here once their notes have been worked out from recordings in the Library.')
            : h('After the steps come real shabads, one at a time. Until they are added, play the daily plan of the last chapter and listen closely to kirtan.')}</Para>
          {shabadsOn && shabads.state === 'offline' ? <Button title={chromeT('Try again')} icon="refresh" tone="ghost" onPress={shabads.retry} /> : null}
        </View>
      ) : null}

      {/* The tip, the practice so far and the reminder: after the way ahead, so the lessons are never pushed down by them. */}
      {homeOn ? <HarmHomePanel x={x} chapter={finished ? null : next.chapter} /> : null}

      {/* Everything else, behind one row. Each line says when it helps. */}
      <Fold x={x} icon="options" title={h('More practice')} detail={h('Exercises, games, music words and settings')} open={moreOpen} onToggle={() => setMoreOpen(!moreOpen)}>
        <LHeading x={x} style={{ marginTop: 14 }}>{h('Practice')}</LHeading>
        <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
          {content.on('harm_tutor') ? <LearnRow x={x} icon="school-outline" title={chromeT('Harmonium tutor')} detail={h('For quick fingers: 15 levels, and the next key always glows')} onPress={() => router.push('/harmonium/tutor')} /> : null}
          {courseOn && !homeOn ? <LearnRow x={x} icon="calendar" title={ct('30-day course')} detail={`${hc.today ? ct('Day {n} today', { n: hc.today }) : ct('Course finished')}${lang === 'en' ? '.' : '।'} ${h('A few minutes every day, chosen for you')}`} onPress={() => router.push('/harmonium/days')} /> : null}
          <LearnRow x={x} icon="list" title={more ? h('Exercises and practice melodies') : h('Exercises and tunes')} detail={h('Short pieces for the fingers and the ear: {n} to choose from', { n: data.exercises.length + data.melodies.length })} onPress={() => router.push('/harmonium/practice')} />
          {gameOn && !homeOn ? <LearnRow x={x} icon="play" title={chromeT('Falling notes')} detail={h('A game, once you know the keys: press each key as its note lands')} onPress={() => router.push('/harmonium/game')} /> : null}
          {droneOn && !homeOn ? <LearnRow x={x} icon="radio-button-on" title={chromeT('Drone and practice')} detail={h('For singing: a steady Sa under your voice, and a check of your note')} onPress={() => router.push('/harmonium/drone')} /> : null}
          {missed ? null : <LearnRow x={x} icon="barbell" title={h('Practice what I missed')} detail={h('Notes that needed a hint')} onPress={() => router.push('/harmonium/missed')} />}
          <LearnRow x={x} icon="chatbubble-ellipses" title={h('Words')} detail={h('When a music word is new to you')} onPress={() => router.push('/harmonium/glossary')} />
          <LearnRow x={x} icon="book" title={h('Notation key')} detail={h('When you want to read the written notes')} onPress={() => router.push('/harmonium/key')} />
        </View>

        <LHeading x={x}>{h('Settings')}</LHeading>
        <View style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
          <Pressable onPress={() => setChangingAge(!changingAge)} accessibilityRole="button" accessibilityLabel={h('Learner: {age}. {action}', { age: ageLabel, action: changingAge ? h('Close') : h('Change') })} style={{ flexDirection: 'row', alignItems: 'center', minHeight: 56 }}>
            <View style={{ flex: 1 }}>
              <Words v="bodyStrong" size={15 * s} style={{ color: t.ink }}>{h('Learner')}</Words>
              <Words v="small" size={14 * s} style={{ color: look.sub }}>{h('{age} (shared with Learn Gurmukhi / Punjabi)', { age: ageLabel })}</Words>
            </View>
            <Text style={[type.label, { color: t.ink }]}>{changingAge ? h('Close') : h('Change')}</Text>
          </Pressable>
          {changingAge ? <View style={{ marginBottom: 10 }}><AgePicker value={learn.state.age} onPick={(age) => { learn.update({ age, timer: false }); setChangingAge(false); }} x={x} /></View> : null}
          <LabelPicker x={x} />
          {confirmReset ? (
            <View style={{ gap: 8, paddingVertical: 8, marginTop: 8 }}>
              <P style={{ fontSize: 15 * s }}>{h('Clear all Learn Harmonium progress on this phone? The steps, the 30 days, the tutor levels, the missed notes and the best scores all go back to the start. Your recordings and settings are kept.')}</P>
              <View style={{ flexDirection: 'row', gap: 10 }}>
                <Button title={h('Clear progress')} onPress={() => { reset(); clearMisses(); clearHarmCourse(); clearTutor(); clearTeacher(); clearGame(); clearHomeProgress(); setConfirmReset(false); }} style={{ flex: 1 }} />
                <Button title={h('Keep it')} tone="ghost" onPress={() => setConfirmReset(false)} style={{ flex: 1 }} />
              </View>
            </View>
          ) : (
            <Pressable onPress={() => setConfirmReset(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center', marginTop: 8 }}>
              <Text style={[typo('body', h('Clear my progress'), 15 * s), { color: look.sub }]}>{h('Clear my progress')}</Text>
            </Pressable>
          )}
        </View>
        <Para muted size={14 * s} line={20 * s} style={{ marginTop: 12 }}>
          {h('The sounds are made by the app (synthesised), not recorded from a real harmonium.')}{' '}
          {more ? h('All lessons, exercises and practice melodies were written for Sangat Saathi; none of them is a shabad.') : h('All lessons and tunes were written for Sangat Saathi.')}{' '}
          {more && shabadsOn && shabads.lessons.length ? `${h('The shabads are taught from real recordings in the Library.')} ` : ''}
          {h('Listen to me is optional: it uses the microphone only while it is on, works on this phone, and never records or sends anything.')}
        </Para>
      </Fold>
    </Screen>
  );
}
