import React, { useCallback, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, Card, P, Pill, Screen, type, useTheme } from '@/ui';
import { DroneControls, HarmoniumGate, Metronome, NotationView } from '@/harmonium/components';
import { CHAPTERS, COURSE, GLOSSARY, type CourseStep, type PartId } from '@/harmonium/course';
import { useFeel, useHarmonium, useInstrument } from '@/harmonium/hooks';
import {
  countLabel, counts, keysOf, nextStep, parseSargam, START_TUTOR, stepOpen, Target, targetsOf, Tutor, tutorPress,
} from '@/harmonium/logic';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';
import { big, CheckList, Gurmukhi, HarmoniumDrawing, KeyDrawing, PumpPad, useDemo, WordsBox } from '@/harmonium/tutor';

// One numbered step of Start here: learn (explanation, drawing, Listen), Now you try (the next key glows, gentle
// hints, never a fail screen), then a one-line recap. Back, Repeat and Quick reminder are on every step.
export default function StepScreen() {
  return <HarmoniumGate><Step /></HarmoniumGate>;
}

function Step() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, ready } = useHarmonium();
  const { x } = useFeel();
  const i = COURSE.findIndex((s) => s.id === id);
  if (!ready) return <Screen><Stack.Screen options={{ title: 'Start here' }} /></Screen>;
  if (i < 0) return <Screen><Stack.Screen options={{ title: 'Start here' }} /><Card><P>This step is not available.</P></Card></Screen>;
  if (!stepOpen(COURSE, state.steps, i)) {
    const next = nextStep(COURSE, state.steps);
    return (
      <Screen>
        <Stack.Screen options={{ title: `Step ${i + 1}` }} />
        <Card>
          <P style={{ fontSize: big(x, 18), lineHeight: big(x, 26) }}>{`Step ${i + 1} opens when the steps before it are done. They go in order, one at a time.`}</P>
          <Button title={`Go to step ${COURSE.indexOf(next) + 1}: ${next.title}`} icon="arrow-forward" onPress={() => router.replace(`/harmonium/step?id=${next.id}`)} />
        </Card>
      </Screen>
    );
  }
  return <StepBody key={COURSE[i].id} step={COURSE[i]} n={i + 1} />;
}

type Phase = 'learn' | 'try' | 'recap';

function StepBody({ step, n }: { step: CourseStep; n: number }) {
  const t = useTheme();
  const { stepDone } = useHarmonium();
  const { x, f } = useFeel();
  const demo = useDemo();
  const sound = useKeySound();
  const [phase, setPhase] = useState<Phase>('learn');
  const [tutor, setTutor] = useState<Tutor>(START_TUTOR);
  const tr = useRef(tutor);
  const [reminder, setReminder] = useState(false);
  const targets = useMemo(() => targetsOf(step), [step]);
  const shown = useMemo(() => keysOf(step.show), [step]);
  const cs = useMemo(() => counts(step), [step]);
  const chapter = CHAPTERS.find((c) => c.code === step.chapter);
  const words = GLOSSARY.filter((g) => step.words.includes(g.id));
  const prev = COURSE[n - 2], next = COURSE[n];

  const restart = useCallback(() => {
    demo.stop();
    tr.current = START_TUTOR; setTutor(START_TUTOR);
    setPhase('learn');
  }, [demo]);
  const startTry = useCallback(() => {
    demo.stop();
    tr.current = START_TUTOR; setTutor(START_TUTOR);
    setPhase('try');
  }, [demo]);
  const hit = useCallback((got: Target) => {
    if (phase !== 'try' || tr.current.done) return;
    const nt = tutorPress(step, targets, tr.current, got, { anyOctave: f.anyOctave, hintAfter: x.hintAfter });
    tr.current = nt; setTutor(nt);
    if (nt.done) { stepDone(step.id); setPhase('recap'); }
  }, [phase, step, targets, f.anyOctave, x.hintAfter, stepDone]);
  const onDown = useCallback((k: number) => { sound.down(k); hit(k); }, [sound, hit]);

  const want = phase === 'try' ? targets[tutor.i] : undefined;
  const lit = demo.now?.length ? demo.now : typeof want === 'number' ? [want] : [];
  const keysStep = step.tryIt.kind === 'keys';
  const go = (s: CourseStep | undefined) => (s ? router.replace(`/harmonium/step?id=${s.id}`) : router.back());

  const body = (
    <>
      <Text style={[type.overline, { color: t.sub, fontSize: big(x, 12) }]}>{`STEP ${n} OF ${COURSE.length} · ${step.chapter} ${chapter?.title.toUpperCase() ?? ''}`}</Text>
      <Text accessibilityRole="header" style={[type.display, { color: t.ink, fontSize: big(x, 30), lineHeight: big(x, 37), marginTop: 4 }]}>{step.title}</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        <Pill label="Back" icon="arrow-back" onPress={() => go(prev)} accessibilityLabel={prev ? `Back to step ${n - 1}: ${prev.title}` : 'Back to Start here'} />
        <Pill label="Repeat" icon="refresh" onPress={restart} accessibilityLabel="Repeat this step from the start" />
        <Pill label="Quick reminder" icon="bulb" active={reminder} onPress={() => setReminder(!reminder)} accessibilityLabel={reminder ? 'Hide the quick reminder' : 'Show a quick reminder'} />
      </View>
      {reminder ? (
        <Card tone="sand" style={{ marginTop: 12 }}>
          <Text style={[type.bodyStrong, { color: t.ink, fontSize: big(x, 19), lineHeight: big(x, 27) }]}>{step.reminder}</Text>
          <WordsBox title="WORDS IN THIS STEP" terms={GLOSSARY.filter((g) => step.words.includes(g.id))} x={x} link />
        </Card>
      ) : null}

      {phase === 'learn' ? (
        <>
          {step.explain.map((para, i) => <P key={i} style={{ fontSize: big(x, 18), lineHeight: big(x, 27), marginTop: 12 }}>{para}</P>)}
          {step.pa ? <Gurmukhi text={step.pa} x={x} /> : null}
          <WordsBox title="NEW WORDS" terms={words} x={x} />
        </>
      ) : null}

      {step.tryIt.kind === 'parts' ? (
        <HarmoniumDrawing
          x={x}
          glow={phase === 'try' ? (want as PartId) : null}
          done={phase === 'learn' ? [] : (targets.slice(0, tutor.i) as PartId[])}
          onTap={phase === 'try' ? hit : undefined}
        />
      ) : null}
      {shown.length || lit.length ? <KeyDrawing keys={phase === 'try' && typeof want === 'number' ? [want] : shown} now={demo.now} x={x} /> : null}

      <View style={{ gap: 10, marginTop: 6 }}>
        <Button title={demo.playing ? 'Stop' : 'Listen'} icon={demo.playing ? 'stop' : 'volume-high'} tone="ghost" onPress={() => (demo.playing ? demo.stop() : demo.play(step.listen, step.bpm))} />
        {phase === 'learn' ? <Button title="Now you try" icon="hand-left" tone="accent" onPress={startTry} /> : null}
      </View>

      {phase === 'try' ? (
        <Card style={{ marginTop: 14 }}>
          <Text style={[type.overline, { color: t.sub, fontSize: big(x, 12) }]}>NOW YOU TRY</Text>
          <Text style={[type.bodyStrong, { color: t.ink, fontSize: big(x, 19), lineHeight: big(x, 27), marginTop: 4 }]}>{step.doing}</Text>
          {keysStep ? <View style={{ marginTop: 10 }}><NotationView events={parseSargam(step.tryIt.kind === 'keys' ? step.tryIt.notation : '').events} at={tutor.i} x={x} /></View> : null}
          {cs.length && step.tryIt.kind === 'keys' && step.tryIt.count && cs[tutor.i] ? (
            <Text style={[type.title, { color: t.ink, fontSize: big(x, 26), marginTop: 10 }]}>{countLabel(cs[tutor.i])}</Text>
          ) : null}
          {step.tryIt.kind === 'checks' ? <View style={{ marginTop: 10 }}><CheckList checks={step.tryIt.checks} at={tutor.i} onTap={(i) => hit(`check-${i}`)} x={x} /></View> : null}
          {step.tryIt.kind === 'pump' ? <View style={{ marginTop: 10 }}><PumpPad count={tutor.i} total={targets.length} onStroke={() => hit('stroke')} x={x} /></View> : null}
          {keysStep ? <Text style={[type.small, { color: t.sub, fontSize: big(x, 15), marginTop: 8 }]}>{`${tutor.i} of ${targets.length} played. The glowing key on the keyboard below is next.`}</Text> : null}
          <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.ink, fontSize: big(x, 17), lineHeight: big(x, 24), marginTop: 8, minHeight: big(x, 24) }]}>{tutor.hint ?? ''}</Text>
        </Card>
      ) : null}

      {phase === 'recap' ? (
        <Card tone="mint" style={{ marginTop: 14 }}>
          <Text style={[type.heading, { color: t.ink, fontSize: big(x, 22), lineHeight: big(x, 29) }]}>{tutor.slips === 0 ? 'Well done!' : 'Well done, you got there.'}</Text>
          <Text style={[type.body, { color: t.ink, fontSize: big(x, 18), lineHeight: big(x, 26), marginTop: 6 }]}>{step.recap}</Text>
          <View style={{ gap: 10, marginTop: 12 }}>
            {next ? <Button title={`Next: step ${n + 1}, ${next.title}`} icon="arrow-forward" onPress={() => go(next)} /> : <Button title="All steps done: back to Start here" icon="checkmark" onPress={() => router.back()} />}
            <Button title="Repeat this step" icon="refresh" tone="ghost" onPress={restart} />
          </View>
        </Card>
      ) : null}

      {step.tools?.includes('drone') ? <DroneControls x={x} /> : null}
      {step.tools?.includes('metronome') ? <Metronome x={x} showTaal={false} /> : null}
    </>
  );
  if (keysStep) return <PlayingScreen title={`Step ${n}`} lit={lit} onDown={onDown} onUp={sound.up}>{body}</PlayingScreen>;
  return <PlainStep title={`Step ${n}`}>{body}</PlainStep>;
}

// Steps with no keyboard still make sound (Listen), so they open the instrument too.
function PlainStep({ title, children }: { title: string; children: React.ReactNode }) {
  useInstrument();
  return <Screen><Stack.Screen options={{ title }} />{children}</Screen>;
}
