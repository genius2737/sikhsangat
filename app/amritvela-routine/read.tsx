// Amritvela routine (feat_amritvela_routine): the walk. Step `step` of the routine opens here: a bani in the same reader
// as the Nitnem tab (with the step bar above and Next at its end), or the simran timer. Next goes to the following step
// in order, Skip passes one by, Stop goes back to the routine, where Resume opens this step again today.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { Stack, router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { Button, Card, column, P, Pill, ProgressBar, Row, Screen, type, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { markFinished } from '@/readerState';
import { BaniView } from '../bani/[id]';
import { baniKey, clock, doneCount, inNitnemReader, nextAfter, openedStep, simranProgress, type Step } from '@/amritvela/routine';
import { baniText, getBani as getListedBani } from '@/sources/api';
import { setProgress, useRoutine } from '@/amritvela/routineStore';
import { openStep, ROUTINE_HREF } from '@/amritvela/RoutineCard';
import { useRoutineText, useStepName } from '@/amritvela/useRoutineText';
import { useKeepAwakeWhileFocused } from '@/simran/hooks';
import { HomeButton } from '@/page/WayOn';

export default function RoutineStep() {
  const t = useTheme();
  const rt = useRoutineText();
  const name = useStepName();
  const { on } = useContent();
  const { step: raw } = useLocalSearchParams<{ step?: string }>();
  const i = Math.max(0, Number.parseInt(String(raw ?? '0'), 10) || 0);
  const r = useRoutine();
  const step = r.steps[i];

  // Today's place is this step, so Stop and Resume come back here.
  const kept = useRef(-1);
  useEffect(() => {
    if (!r.ready || !step || kept.current === i) return;
    kept.current = i;
    setProgress(openedStep(r.progress, r.today, i));
  }, [r.ready, i, !!step]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!on('amritvela_routine')) return <Screen style={column}><Stack.Screen options={{ title: rt('Amritvela routine') }} /><P style={{ textAlign: 'center' }}>{rt('This feature is not switched on.')}</P><HomeButton /></Screen>;
  if (!r.ready) return <Screen style={column}><Stack.Screen options={{ title: rt('Amritvela routine') }} /><P muted style={{ textAlign: 'center' }}>{rt('Loading…')}</P></Screen>;
  if (!step) {
    return (
      <Screen style={column}>
        <Stack.Screen options={{ title: rt('Amritvela routine') }} />
        <P style={{ textAlign: 'center' }}>{rt('This step is no longer in your routine.')}</P>
        <Button title={rt('Back to the routine')} icon="list" onPress={() => router.dismissTo(ROUTINE_HREF)} style={{ marginTop: 12 }} />
      </Screen>
    );
  }

  const total = r.steps.length;
  const next = nextAfter(r.steps, i);
  // Back to the routine screen: to the one already below in the stack (opened from it), else in place of this step (opened
  // from Home or the Amritvela screen), so Back never shows the routine screen twice.
  const stop = () => router.dismissTo(ROUTINE_HREF);
  // Next and Finish: a bani whose end was reached counts as read today, in the Nitnem tab's own store.
  const goOn = (finished: boolean) => {
    if (finished && step.kind === 'bani') markFinished(baniKey(step.id), 'Morning'); // Ardas here is the morning's, also before 4
    if (next === null) stop(); else openStep(next, true);
  };
  const bar = (
    <View style={{ marginBottom: 12 }}>
      <Text accessibilityRole="header" style={[typo('small', rt('Amritvela routine')), { color: t.sub }]}>{rt('Amritvela routine')} · {rt('Step {n} of {total}', { n: i + 1, total })}</Text>
      <Text style={[typo('heading', name(step)), { color: t.ink }]}>{name(step)}</Text>
      <Text style={[typo('small', rt('{done} of {total} done today', { done: doneCount(r.done), total })), { color: t.sub, marginBottom: 6 }]}>{rt('{done} of {total} done today', { done: doneCount(r.done), total })}</Text>
      <ProgressBar value={doneCount(r.done) / total} />
      <Row style={{ marginTop: 8, flexWrap: 'wrap' }}>
        <Pill label={rt('Stop')} icon="stop" onPress={stop} accessibilityLabel={rt('Stop for now')} />
        {next !== null ? <Pill label={rt('Skip')} icon="play-skip-forward" onPress={() => goOn(false)} accessibilityLabel={`${rt('Skip')}. ${rt('Next: {name}', { name: name(r.steps[next]) })}`} /> : null}
      </Row>
    </View>
  );
  const after = (finishLabel: 'Next' | 'Finish') => (
    <View style={{ marginTop: 24, marginBottom: 12 }}>
      {next !== null ? <Text style={[typo('body', name(r.steps[next])), { color: t.sub, textAlign: 'center' }]}>{rt('Up next')}: {name(r.steps[next])}</Text> : null}
      <Button title={rt(finishLabel)} tone="accent" icon={next !== null ? 'arrow-forward' : 'checkmark'} style={{ marginTop: 8, minHeight: 56 }}
        accessibilityLabel={next !== null ? rt('Next: {name}', { name: name(r.steps[next]) }) : rt('Finish')} onPress={() => goOn(true)} />
      <Button title={rt('Stop for now')} tone="ghost" icon="stop" style={{ marginTop: 8 }} onPress={stop} />
    </View>
  );

  if (step.kind === 'bani') {
    return (
      <>
        <Stack.Screen options={{ title: name(step) }} />
        {/* A new step is a new reader: its place, its end and its Read today mark are its own. */}
        {inNitnemReader(step.id) ? (
          <BaniView key={`${i}-${step.id}`} id={String(step.id)} part="Morning" top={bar} after={after(next !== null ? 'Next' : 'Finish')} />
        ) : (
          // Ardas: the text and the reader key of the Gutkas reader, which the Nitnem tab opens it in (the short form, as there).
          <BaniView key={`${i}-${step.id}`} id={String(step.id)} part="Morning" top={bar} after={after(next !== null ? 'Next' : 'Finish')}
            readerId={baniKey(step.id)} load={async () => { const b = await getListedBani(step.id); return baniText(b.items, b.choices.includes('s') ? 's' : b.choices[0] ?? 's'); }} />
        )}
      </>
    );
  }
  return (
    <Screen style={column}>
      <Stack.Screen options={{ title: rt('Simran') }} />
      {bar}
      <SimranStep key={i} step={step} done={r.done[i]} after={after} hasNext={next !== null} />
    </Screen>
  );
}

// The simran step: a quiet timer of the chosen minutes. It counts only while this screen is open and the app is in front
// (as the Simran tab's timer), keeps the screen on, and keeps its time for today, so Stop and Resume carry on from there.
function SimranStep({ step, done, after, hasNext }: { step: Extract<Step, { kind: 'simran' }>; done: boolean; after: (l: 'Next' | 'Finish') => React.ReactNode; hasNext: boolean }) {
  const t = useTheme();
  const rt = useRoutineText();
  const r = useRoutine();
  useKeepAwakeWhileFocused();
  const goal = step.minutes * 60;
  const savedSecs = r.progress && r.progress.day === r.today ? r.progress.simranSeconds : 0;
  const [base, setBase] = useState(savedSecs);
  const [started, setStarted] = useState<number | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const seconds = Math.min(goal, base + (started === null ? 0 : Math.max(0, Math.floor((now - started) / 1000))));
  const complete = done || seconds >= goal;

  const live = useRef({ seconds, started, r });
  live.current = { seconds, started, r };
  const save = (secs: number, finished: boolean) => { const l = live.current.r; setProgress(simranProgress(l.progress, l.today, secs, finished)); };
  const pause = useCallback(() => {
    const l = live.current;
    if (l.started === null) return;
    setBase(l.seconds); setStarted(null); save(l.seconds, false);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const start = () => { setNow(Date.now()); setStarted(Date.now()); };

  useEffect(() => {
    if (started === null) return;
    const tick = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(tick);
  }, [started]);
  useFocusEffect(useCallback(() => pause, [pause]));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (a) => { if (a !== 'active') pause(); });
    return () => sub.remove();
  }, [pause]);
  // Kept every 15 seconds too, so closing the app loses little. At the end: done for today, and one gentle buzz.
  useEffect(() => {
    if (started === null) return;
    if (seconds >= goal) {
      setBase(goal); setStarted(null);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } else if (seconds > 0 && seconds % 15 === 0) save(seconds, false);
  }, [seconds]); // eslint-disable-line react-hooks/exhaustive-deps
  // The full time reached (now, or earlier today with more minutes chosen then): the step is done for today.
  const reached = seconds >= goal;
  useEffect(() => { if (reached && !done) save(goal, true); }, [reached, done]); // eslint-disable-line react-hooks/exhaustive-deps

  const left = Math.max(0, goal - seconds);
  return (
    <View>
      <Card>
        <Text style={[typo('bodyStrong', rt('{n} minutes of simran', { n: step.minutes })), { color: t.ink, textAlign: 'center' }]}>{rt('{n} minutes of simran', { n: step.minutes })}</Text>
        <Text accessibilityLiveRegion="polite" accessibilityLabel={complete ? rt('Simran time is complete') : rt('{time} left', { time: clock(left) })}
          style={[type.display, { color: t.ink, textAlign: 'center', marginTop: 8 }]}>{complete ? clock(goal) : clock(left)}</Text>
        <View style={{ marginTop: 8 }}><ProgressBar value={goal ? seconds / goal : 0} /></View>
        {complete ? <Text style={[typo('body', rt('Simran time is complete')), { color: t.sub, textAlign: 'center', marginTop: 8 }]}>{rt('Simran time is complete')}</Text> : (
          <Button title={rt(started === null ? (seconds > 0 ? 'Continue' : 'Start simran') : 'Pause')} icon={started === null ? 'play' : 'pause'} tone={started === null ? 'primary' : 'ghost'}
            style={{ marginTop: 12, minHeight: 56 }} onPress={started === null ? start : pause} />
        )}
        <P muted style={{ fontSize: 13, marginTop: 8, textAlign: 'center' }}>{rt('The timer counts only while this screen is open.')}</P>
      </Card>
      {complete ? after(hasNext ? 'Next' : 'Finish') : null}
    </View>
  );
}
