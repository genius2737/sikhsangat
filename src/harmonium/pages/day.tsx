// One day of the 30-day harmonium course (feat_harm_course): what to do, the practice pieces, and Finish.
import React, { useMemo } from 'react';
import { View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, radius, Screen, useTheme } from '@/ui';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { LearnRow, LHeading } from '@/learn/components';
import { HarmoniumGate } from '@/harmonium/components';
import { useCourse, useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import { useHarmSay } from '@/harmonium/useSay';
import { useLesson } from '@/harmonium/useLesson';
import { stepOpen } from '@/harmonium/logic';
import { shabadPiece } from '@/harmonium/shabads';
import { useShabads } from '@/harmonium/useShabads';
import { PHASES } from '@/harmcourse/days';
import { AVAILABLE_ROUTES, canFinish, dayOf, dayStatus, FALLBACK_ROUTE, needsPieces, pick, pieceRoute, resolvePieces, shabadRoute, toolRoute } from '@/harmcourse/logic';
import { useHarmCourse } from '@/harmcourse/store';
import { useCourseText } from '@/harmcourse/useCourseText';
import { Body, Head } from '@/harmcourse/parts';
import { HarmoniumButton } from '@/learn/wayOn';

export default function DayScreen() {
  return <HarmoniumGate><DayPage /></HarmoniumGate>;
}

function DayPage() {
  const t = useTheme();
  const { n: raw } = useLocalSearchParams<{ n: string }>();
  const n = Number(raw);
  const on = useContent().on('harm_course');
  const { x } = useFeel();
  const { ct, lang, enabled } = useCourseText();
  const say = useHarmSay();
  const L = useLesson();
  const { progress, ready, finish } = useHarmCourse();
  const { state } = useHarmonium();
  const data = useHarmoniumData();
  const { course: COURSE } = useCourse();
  const shabads = useShabads();
  const day = Number.isInteger(n) ? dayOf(n) : null;

  const resolved = useMemo(() => {
    if (!day) return [];
    const ids = new Set(data.pieces.map((p) => p.id));
    // An exercise the dashboard has removed cannot be asked for, or the day could never be finished.
    return resolvePieces(day, shabads.lessons).filter((r) => r.from === 'shabad' || ids.has(r.id));
  }, [day, shabads.lessons, data.pieces]);

  const title = <Stack.Screen options={{ title: day ? ct('Day {n}', { n: day.n }) : ct('30-day course') }} />;
  if (!on) return <Screen>{title}<StateNote art={LearnPhatti} body={ct('The 30-day course is not switched on.')}><HarmoniumButton /></StateNote></Screen>;
  if (!day) return <Screen>{title}<StateNote art={LearnPhatti} body={ct('This day is not available.')}><HarmoniumButton /></StateNote></Screen>;
  if (!ready) return <Screen>{title}<StateNote kind="loading" body={ct('Loading')} /></Screen>;
  const status = dayStatus(progress, day.n);
  if (status === 'locked') {
    return (
      <Screen>
        {title}
        <StateNote art={LearnPhatti} body={`${ct('This day is not open yet. It opens when the day before is finished.')} ${ct('Opens when day {n} is finished', { n: day.n - 1 })}${lang === 'en' ? '.' : '।'}`}><HarmoniumButton /></StateNote>
        <View style={{ marginTop: 16 }}><Button title={ct('Back to all days')} tone="ghost" onPress={() => router.dismissTo('/harmonium/days')} /></View>
      </Screen>
    );
  }

  const passed = new Set(Object.keys(state.pieces).filter((id) => state.pieces[id]?.passed));
  const can = canFinish(day, resolved, passed);
  const usedFallback = resolved.some((r) => r.from === 'fallback');
  const phase = PHASES.find((p) => p.id === day.phase);
  const stepIdx = day.step ? COURSE.findIndex((s) => s.id === day.step) : -1;
  const stepIsOpen = stepIdx >= 0 && stepOpen(COURSE, state.steps, stepIdx);
  const toolPath = day.tool ? toolRoute(day.tool, AVAILABLE_ROUTES) : null;
  const toolIsFallback = toolPath === FALLBACK_ROUTE;
  const finishNow = () => { finish(day.n, can); router.dismissTo('/harmonium/days'); };

  return (
    <Screen>
      {title}
      <Body x={x} muted size={14}>{[phase ? pick(phase.title, lang, enabled) : '', day.checkpoint ? ct('Checkpoint') : '', status === 'done' ? ct('Done on {date}', { date: progress.done[day.n] }) : ct('Today')].filter(Boolean).join(' · ')}</Body>
      <Head x={x}>{pick(day.title, lang, enabled)}</Head>

      <LHeading x={x}>{ct('What to do today')}</LHeading>
      <Body x={x}>{pick(day.how, lang, enabled)}</Body>

      {resolved.length ? (
        <>
          <LHeading x={x}>{ct('Practice for this day')}</LHeading>
          {usedFallback ? <Body x={x} muted size={14} style={{ marginBottom: 8 }}>{ct('No shabad tune guide is on this phone yet, so today\'s practice is an alankar. The shabad lines appear here by themselves once the tune guide has been fetched (this needs the internet once).')}</Body> : null}
          {resolved.map((r) => {
            const ok = !!state.pieces[r.id]?.passed;
            const sp = r.from === 'shabad' ? shabadPiece(shabads.lessons, r.id) : null;
            const lesson = r.shabadId ? shabads.lessons.find((l) => l.id === r.shabadId) : undefined;
            const piece = data.pieces.find((p) => p.id === r.id);
            const name = sp ? say(sp.title) : piece ? L.title(piece) : r.id;
            const status2 = ok ? ct('Played through') : ct('Not played through yet');
            return (
              <View key={r.id}>
                <LearnRow x={x} icon={ok ? 'checkmark-circle' : 'barbell-outline'} title={name} detail={lesson ? `${lesson.title}. ${status2}` : status2}
                  label={`${name}. ${status2}`} onPress={() => router.push(pieceRoute(r.id) as never)} />
                {lesson ? (
                  <>
                    <LearnRow x={x} icon="musical-note" title={ct('Open the shabad page')} detail={ct('Hear the ragi and read the words of the shabad')} onPress={() => router.push(shabadRoute(lesson.id) as never)} />
                    {!lesson.checked ? <Body x={x} muted size={13} style={{ marginTop: 6 }}>{ct('The notes were worked out by the app from a ragi\'s singing and are waiting for a teacher to check them.')}</Body> : null}
                  </>
                ) : null}
              </View>
            );
          })}
        </>
      ) : null}

      {toolPath ? (
        <View style={{ marginTop: 16 }}>
          <Button title={ct(toolIsFallback ? 'Free play: keys, bellows, drone and metronome' : 'Open the practice screen')} icon="musical-notes" tone="ghost" onPress={() => router.push(toolPath as never)} />
        </View>
      ) : null}
      {stepIsOpen && day.step ? (
        <View style={{ marginTop: 10 }}>
          <Button title={ct('Read more in Start here')} icon="book" tone="ghost" onPress={() => router.push(`/harmonium/step?id=${day.step}`)} />
        </View>
      ) : null}

      <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, marginTop: 14, gap: 4 }}>
        <Body x={x} bold size={15}>{ct('A tip')}</Body>
        <Body x={x} size={15}>{pick(day.tip, lang, enabled)}</Body>
      </View>

      <View style={{ marginTop: 28, gap: 10 }}>
        {status === 'done' ? (
          <>
            <Body x={x} bold>{ct('This day is finished.')}</Body>
            <Button title={ct('Back to all days')} onPress={() => router.dismissTo('/harmonium/days')} />
          </>
        ) : (
          <>
            {!can ? <Body x={x} muted size={14}>{ct('Play every piece above through to finish this day.')}</Body> : null}
            <Button title={needsPieces(day) && resolved.length ? ct('Finish day {n}', { n: day.n }) : ct('I practised this')} tone="accent" icon="checkmark" disabled={!can} onPress={finishNow} />
          </>
        )}
      </View>
    </Screen>
  );
}
