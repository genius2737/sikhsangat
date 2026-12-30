// The 30-day harmonium course (feat_harm_course): every day as done, today or locked. Progress is saved on this phone.
import React, { useState } from 'react';
import { View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, radius, Screen, useTheme } from '@/ui';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { PathStep } from '@/learn/components';
import { Fold, UnitMark } from '@/learn/home';
import { HarmoniumGate } from '@/harmonium/components';
import { useFeel } from '@/harmonium/hooks';
import { DAYS, PHASES } from '@/harmcourse/days';
import { COURSE_DAYS, courseFinished, dayStatus, daysDone, pick, todayDay } from '@/harmcourse/logic';
import { useHarmCourse } from '@/harmcourse/store';
import { useCourseText } from '@/harmcourse/useCourseText';
import { Body, Head } from '@/harmcourse/parts';
import { HarmoniumButton } from '@/learn/wayOn';

export default function DaysScreen() {
  return <HarmoniumGate><Days /></HarmoniumGate>;
}

function Days() {
  const t = useTheme();
  const on = useContent().on('harm_course');
  const { x } = useFeel();
  const { ct, lang, enabled } = useCourseText();
  const { progress, ready, reset } = useHarmCourse();
  const [asking, setAsking] = useState(false);
  const [picked, setPicked] = useState<string | null>(null); // the part the learner opened; null: the one today is in
  const title = <Stack.Screen options={{ title: ct('30-day course') }} />;
  if (!on) return <Screen grid>{title}<StateNote art={LearnPhatti} body={ct('The 30-day course is not switched on.')}><HarmoniumButton /></StateNote></Screen>;
  if (!ready) return <Screen grid>{title}<StateNote kind="loading" body={ct('Loading')} /></Screen>;

  const done = daysDone(progress), today = todayDay(progress), finished = courseFinished(progress);
  const todayPart = PHASES.find((ph) => today && today >= ph.from && today <= ph.to)?.id ?? '';
  const openPart = picked ?? todayPart;
  const open = (n: number) => router.push(`/harmonium/day?n=${n}`);
  return (
    <Screen grid>
      {title}
      <Head x={x}>{ct('30-day harmonium course')}</Head>
      <Body x={x} bold style={{ marginTop: 14 }}>{ct('{n} of 30 days done', { n: done })}</Body>
      <View accessibilityRole="progressbar" aria-valuemin={0} aria-valuemax={COURSE_DAYS} aria-valuenow={done} style={{ height: 8, borderRadius: radius.round, backgroundColor: t.sand, marginTop: 8, overflow: 'hidden' }}>
        <View style={{ height: 8, width: `${(done / COURSE_DAYS) * 100}%`, backgroundColor: t.gold }} />
      </View>

      <View style={{ marginTop: 18, gap: 10 }}>
        {finished
          ? <Body x={x}>{ct('All 30 days are done. Well done. You can open any day again to practise.')}</Body>
          : today ? <Button title={ct(done ? 'Open day {n}' : 'Start day {n}', { n: today })} tone="accent" icon="arrow-forward" onPress={() => open(today)} /> : null}
      </View>
      <Body x={x} muted size={15} style={{ marginTop: 12 }}>{ct('A few minutes a day, one short lesson at a time. Each day opens when the day before is finished. Your progress is saved on this phone and works without the internet.')}</Body>

      {/* The thirty days in their parts, one row for each: the part that today is in stands open. */}
      {PHASES.map((ph, pi) => {
        const days = DAYS.filter((d) => d.n >= ph.from && d.n <= ph.to);
        const doneHere = days.filter((d) => dayStatus(progress, d.n) === 'done').length, all = doneHere === days.length;
        return (
          <Fold key={ph.id} x={x} mark={<UnitMark x={x} n={pi + 1} done={all} current={todayPart === ph.id} />} title={pick(ph.title, lang, enabled)}
            detail={all ? ct('Done') : ct('{a} of {b} days done', { a: doneHere, b: days.length })} value={all ? 0 : doneHere / days.length}
            open={openPart === ph.id} onToggle={() => setPicked(openPart === ph.id ? '' : ph.id)}>
            {days.map((d) => {
              const st = dayStatus(progress, d.n);
              const name = pick(d.title, lang, enabled);
              const state = st === 'done' ? ct('Done') : st === 'today' ? ct('Today') : ct('Locked');
              const sub = [st === 'done' ? ct('Done on {date}', { date: progress.done[d.n] }) : state, d.checkpoint ? ct('Checkpoint') : '',
                st === 'locked' ? ct('Opens when day {n} is finished', { n: d.n - 1 }) : ''].filter(Boolean).join(' · ');
              return (
                <PathStep key={d.n} x={x} n={d.n} title={`${ct('Day {n}', { n: d.n })}: ${name}`} done={st === 'done'} open={st !== 'locked'} current={st === 'today'}
                  first={d.n === ph.from} last={d.n === ph.to} label={`${ct('Day {n}', { n: d.n })}. ${name}. ${sub}`} onPress={() => open(d.n)}>
                  <Body x={x} muted size={14}>{sub}</Body>
                </PathStep>
              );
            })}
          </Fold>
        );
      })}

      {done > 0 ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 16, marginTop: 28, gap: 10 }}>
          {asking ? (
            <>
              <Body x={x}>{ct('This clears the days you have finished, on this phone only. Your other harmonium progress stays.')}</Body>
              <Button title={ct('Yes, start again')} tone="ghost" onPress={() => { reset(); setAsking(false); }} />
              <Button title={ct('Keep my days')} onPress={() => setAsking(false)} />
            </>
          ) : <Button title={ct('Start the course again')} tone="ghost" onPress={() => setAsking(true)} />}
        </View>
      ) : null}
      <HarmoniumButton />
    </Screen>
  );
}
