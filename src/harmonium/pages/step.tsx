import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, P, Pill, radius, Screen, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { DroneControls, HarmoniumGate, Metronome, NotationView, SaPicker } from '@/harmonium/components';
import { GLOSSARY, type CourseStep, type PartId } from '@/harmonium/course';
import { finishWords, harmoniumScore } from '@/harmonium/coach';
import { useHarmSay } from '@/harmonium/useSay';
import { useLesson } from '@/harmonium/useLesson';
import { CoachLine, ListenToMe, Shabaash, useCoach, usePulse } from '@/harmonium/coachUi';
import { useCourse, useFeel, useHarmonium, useInstrument } from '@/harmonium/hooks';
import {
  clampBpm, countLabel, counts, holdFor, keysOf, MIDDLE_SA, nextStep, offsetText, parseSargam, releasedEarly, START_TUTOR, STEADY_HINT, steadyBeats, stepOpen,
  Target, targetsOf, Tutor, tutorPress,
} from '@/harmonium/logic';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';
import { big, CheckList, Gurmukhi, HarmoniumDrawing, KeyDrawing, PumpPad, TaalPad, useDemo, WordsBox } from '@/harmonium/tutor';
import { useHarmoniumVoice, VoiceBar } from '@/voice/components';
import { TutorTip } from '@/harmhome/HomePanel';
import { backOr, HarmoniumButton } from '@/learn/wayOn';

// One numbered step of Start here: learn (explanation, drawing, Listen), Now you try (the next key glows, gentle
// hints, never a fail screen), then a one-line recap. Back, Repeat and Quick reminder are on every step.
export default function StepScreen() {
  return <HarmoniumGate><Step /></HarmoniumGate>;
}

function Step() {
  const ct = useChrome();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { state, ready } = useHarmonium();
  const { x } = useFeel();
  const { course: COURSE } = useCourse();
  const L = useLesson();
  const i = COURSE.findIndex((s) => s.id === id);
  if (!ready) return <Screen wide><Stack.Screen options={{ title: ct('Start here') }} /></Screen>;
  if (i < 0) return <Screen wide><Stack.Screen options={{ title: ct('Start here') }} /><StateNote art={LearnPhatti} body={ct('This step is not available.')}><HarmoniumButton /></StateNote></Screen>;
  if (!stepOpen(COURSE, state.steps, i)) {
    const next = nextStep(COURSE, state.steps);
    return (
      <Screen wide>
        <Stack.Screen options={{ title: ct('Step {n}', { n: i + 1 }) }} />
        <View style={{ gap: 14 }}>
          <LearnPhatti style={{ maxWidth: 160, alignSelf: 'center' }} />
          <P style={{ ...typo('body', ct('Step {n} opens when the steps before it are done. They go in order, one at a time.', { n: i + 1 }), big(x, 18), big(x, 26)), textAlign: 'center' }}>{ct('Step {n} opens when the steps before it are done. They go in order, one at a time.', { n: i + 1 })}</P>
          <Button title={ct('Go to step {n}: {title}', { n: COURSE.indexOf(next) + 1, title: L.line(next.title) })} icon="arrow-forward" onPress={() => router.replace(`/harmonium/step?id=${next.id}`)} />
        </View>
      </Screen>
    );
  }
  return <StepBody key={COURSE[i].id} step={COURSE[i]} n={i + 1} />;
}

type Phase = 'learn' | 'try' | 'recap';

function StepBody({ step, n }: { step: CourseStep; n: number }) {
  const ct = useChrome();
  const say = useHarmSay();
  const L = useLesson(); // the lesson's own words in the app language; chapter codes (H11) read as words on release
  const t = useTheme();
  const { state, stepDone } = useHarmonium();
  const { x, f } = useFeel();
  const { course: COURSE, chapters: CHAPTERS, more } = useCourse();
  const demo = useDemo();
  const sound = useKeySound();
  const [phase, setPhase] = useState<Phase>('learn');
  const [tutor, setTutor] = useState<Tutor>(START_TUTOR);
  const tr = useRef(tutor);
  const [reminder, setReminder] = useState(false);
  const coach = useCoach(step.id);
  const [showing, setShowing] = useState(false);
  const dim = usePulse(!!coach.help?.highlight);
  const targets = useMemo(() => targetsOf(step), [step]);
  const shown = useMemo(() => keysOf(step.show), [step]);
  const cs = useMemo(() => counts(step), [step]);
  const chapter = CHAPTERS.find((c) => c.code === step.chapter);
  const words = GLOSSARY.filter((g) => step.words.includes(g.id));
  const prev = COURSE[n - 2], next = COURSE[n];
  const hv = useHarmoniumVoice(step, !next, phase, tutor.i, targets, tutor.slips, demo.playing);

  // Toward kirtan (feat_harmonium_course_v2): held notes are checked on counting steps, and taal steps check that the
  // beats are even. A screen reader presses a key for a fixed moment, so holds are not checked while one is on.
  const [reader, setReader] = useState(false);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isScreenReaderEnabled().then((on) => { if (live) setReader(on); }).catch(() => {});
    const sub = AccessibilityInfo.addEventListener('screenReaderChanged', (on: boolean) => setReader(on));
    return () => { live = false; sub.remove(); };
  }, []);
  const holding = useRef<{ key: number; at: number; need: number } | null>(null);
  const [holdHint, setHoldHint] = useState<string | null>(null);
  const beatTimes = useRef<number[]>([]);
  const restart = useCallback(() => {
    demo.stop();
    holding.current = null; beatTimes.current = []; setHoldHint(null);
    tr.current = START_TUTOR; setTutor(START_TUTOR);
    coach.reset(); setShowing(false);
    setPhase('learn');
  }, [demo, coach]);
  const startTry = useCallback(() => {
    demo.stop();
    holding.current = null; beatTimes.current = []; setHoldHint(null);
    tr.current = START_TUTOR; setTutor(START_TUTOR);
    coach.reset(); setShowing(false);
    setPhase('try');
  }, [demo, coach]);
  // The coach plays keys slowly: the note to find (after two misses), or the line up to it (Show me).
  const slowBpm = clampBpm(Math.round(step.bpm * 0.6), 40);
  const slowly = useCallback((keys: number[]) => demo.play(keys.map((k) => offsetText(k - MIDDLE_SA)).join(' '), slowBpm), [demo, slowBpm]);
  const hit = useCallback((got: Target) => {
    if (phase !== 'try' || tr.current.done) return;
    const before = tr.current;
    let nt = tutorPress(step, targets, before, got, { anyOctave: f.anyOctave, hintAfter: x.hintAfter });
    // A slip breaks the run, so evenness is judged only from the beats after it. A screen reader moves between the
    // buttons by swiping, which cannot keep an even beat, so evenness is not judged while one is on.
    if (step.tryIt.kind === 'taal' && nt.slips > before.slips) beatTimes.current = [];
    if (step.tryIt.kind === 'taal' && nt.i > before.i && !reader) {
      beatTimes.current = [...beatTimes.current, Date.now()];
      if (nt.done) {
        const even = steadyBeats(beatTimes.current);
        if (!even.ok) {
          beatTimes.current = [];
          nt = { ...START_TUTOR, slips: nt.slips + 1, hint: STEADY_HINT[even.reason === 'pace' ? 'pace' : 'uneven'] };
        }
      }
    }
    tr.current = nt; setTutor(nt);
    if (nt.i !== before.i) { setHoldHint(null); holding.current = null; }
    const want = targets[before.i];
    if (typeof want === 'number' && typeof got === 'number') {
      if (nt.i > before.i) coach.hit();
      else if (nt.slips > before.slips && coach.miss(want, got).replaySlow) slowly([want]);
    }
    if (nt.done) { coach.finish(nt.slips === 0); stepDone(step.id); setPhase('recap'); }
  }, [phase, step, targets, f.anyOctave, x.hintAfter, stepDone, coach, slowly, reader]);
  const showMe = useCallback(() => {
    if (showing) return;
    setShowing(true);
    slowly(targets.slice(0, tr.current.i + 1).filter((k): k is number => typeof k === 'number'));
  }, [showing, slowly, targets]);
  // Show me ends when its playing stops: then the learner tries the same note again, with fresh hints.
  useEffect(() => {
    if (showing && !demo.playing) { setShowing(false); coach.retry(); }
  }, [showing, demo.playing, coach]);
  const onDown = useCallback((k: number) => {
    sound.down(k); hv.down();
    // Legato: the next key often goes down a moment before the held one comes up. If the hold was long enough, the
    // held note counts now; if not, it was let go too soon in effect, and this press waits for the next try.
    const h = holding.current;
    if (h && h.key !== k) {
      holding.current = null;
      if (Date.now() - h.at >= h.need) hit(h.key);
      else { const early = releasedEarly(tr.current, Math.round(cs[tr.current.i]?.beats ?? 2)); tr.current = early; setTutor(early); setHoldHint(early.hint); return; }
    }
    const need = more && !reader && phase === 'try' ? holdFor(step, tr.current.i) : 0;
    // A held note counts when the key is let go after long enough; a wrong key is a slip at once, as before.
    if (need > 0 && tutorPress(step, targets, tr.current, k, { anyOctave: f.anyOctave }).i > tr.current.i) { holding.current = { key: k, at: Date.now(), need }; return; }
    hit(k);
  }, [sound, hit, hv, more, reader, phase, step, targets, f.anyOctave, cs]);
  const onUp = useCallback((k: number) => {
    sound.up(k); hv.up();
    const h = holding.current;
    if (!h || h.key !== k) return;
    holding.current = null;
    if (Date.now() - h.at >= h.need) { hit(k); return; }
    const c = cs[tr.current.i];
    const nt = releasedEarly(tr.current, Math.round(c?.beats ?? 2));
    tr.current = nt; setTutor(nt); setHoldHint(nt.hint);
  }, [sound, hv, hit, cs]);
  // Listen to me: a sung note counts as a press, except on a note that must be held, where the key's hold decides.
  const heard = useCallback((k: number) => {
    if (holding.current || (more && !reader && holdFor(step, tr.current.i) > 0)) return;
    hit(k);
  }, [hit, more, reader, step]);
  const onBeat = useCallback((a: 'clap' | 'wave' | 'tap') => {
    const k = a === 'clap' ? MIDDLE_SA + 12 : a === 'wave' ? MIDDLE_SA - 12 : MIDDLE_SA;
    sound.down(k); setTimeout(() => sound.up(k), 160);
    hit(a);
  }, [sound, hit]);

  const want = phase === 'try' ? targets[tutor.i] : undefined;
  const lit = demo.now?.length ? demo.now : typeof want === 'number' && !dim ? [want] : [];
  const keysStep = step.tryIt.kind === 'keys';
  const doneLine = keysStep ? say(finishWords(tutor.slips)) : tutor.slips === 0 ? ct('Well done!') : ct('Well done, you got there.');
  const stepLine = ct('Step {n} of {total} · {chapter}', { n, total: COURSE.length, chapter: `${L.chapterName(step.chapter)} ${L.line(chapter?.title ?? '')}` });
  const scoreLine = say(harmoniumScore(targets.length, tutor.slips).words);
  const hintLine = tutor.hint ? L.hint(step.hints, tutor.hint, say) : '';
  const holdLine = holdHint ? say(holdHint) : '';
  const triedLine = ct('{a} of {b} played. The glowing key on the keyboard below is next.', { a: tutor.i, b: targets.length });
  const title = L.line(step.title), reminderLine = L.line(step.reminder), doingLine = L.line(step.doing), recapLine = L.line(step.recap);
  const go = (s: CourseStep | undefined) => (s ? router.replace(`/harmonium/step?id=${s.id}`) : backOr('/harmonium'));

  const body = (
    <>
      <Text accessibilityRole="header" style={[typo('display', title, big(x, 30), big(x, 38)), { color: t.ink }]}>{title}</Text>
      <Text style={[typo('small', stepLine, big(x, 14)), { color: t.sub }]}>{stepLine}</Text>

      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 }}>
        <Pill label={ct('Back')} icon="arrow-back" onPress={() => go(prev)} accessibilityLabel={prev ? ct('Back to step {n}: {title}', { n: n - 1, title: L.line(prev.title) }) : ct('Back to Start here')} />
        <Pill label={ct('Repeat')} icon="refresh" onPress={restart} accessibilityLabel={ct('Repeat this step from the start')} />
        <Pill label={ct('Quick reminder')} icon="bulb" active={reminder} onPress={() => setReminder(!reminder)} accessibilityLabel={reminder ? ct('Hide the quick reminder') : ct('Show a quick reminder')} />
      </View>
      {reminder ? (
        <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, marginTop: 12 }}>
          <Text style={[typo('bodyStrong', reminderLine, big(x, 19), big(x, 27)), { color: t.ink }]}>{reminderLine}</Text>
          <WordsBox title={ct('Words in this step')} terms={GLOSSARY.filter((g) => step.words.includes(g.id))} x={x} link />
        </View>
      ) : null}
      <VoiceBar voice={hv.voice} clips={hv.clips} scale={Math.min(x.textScale, 1.45)} />

      {phase === 'learn' ? (
        <>
          {step.explain.map((en, i) => { const para = L.line(en); return <P key={i} style={{ ...typo('body', para, big(x, 18), big(x, 27)), marginTop: 12 }}>{para}</P>; })}
          {step.pa ? <Gurmukhi text={step.pa} x={x} /> : null}
          <WordsBox title={ct('New words')} terms={words} x={x} />
          <TutorTip x={x} where="step" chapter={step.chapter} />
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
        <Button title={demo.playing ? ct('Stop') : ct('Listen')} icon={demo.playing ? 'stop' : 'volume-high'} tone="ghost" onPress={() => (demo.playing ? demo.stop() : demo.play(step.listen, step.bpm))} />
        {phase === 'learn' ? <Button title={ct('Now you try')} icon="hand-left" tone="accent" onPress={startTry} /> : null}
      </View>

      {phase === 'try' ? (
        <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 16 }}>
          <Text accessibilityRole="header" style={[typo('heading', ct('Now you try'), big(x, 20)), { color: t.ink }]}>{ct('Now you try')}</Text>
          <Text style={[typo('bodyStrong', doingLine, big(x, 19), big(x, 27)), { color: t.ink, marginTop: 4 }]}>{doingLine}</Text>
          {keysStep ? <View style={{ marginTop: 10 }}><NotationView events={parseSargam(step.tryIt.kind === 'keys' ? step.tryIt.notation : '').events} at={tutor.i} x={x} /></View> : null}
          {cs.length && step.tryIt.kind === 'keys' && step.tryIt.count && cs[tutor.i] ? (
            <Text style={[typo('title', say(countLabel(cs[tutor.i])), big(x, 26)), { color: t.ink, marginTop: 10 }]}>{say(countLabel(cs[tutor.i]))}</Text>
          ) : null}
          {step.tryIt.kind === 'checks' ? <View style={{ marginTop: 10 }}><CheckList checks={step.tryIt.checks.map(L.line)} at={tutor.i} onTap={(i) => hit(`check-${i}`)} x={x} /></View> : null}
          {step.tryIt.kind === 'pump' ? <View style={{ marginTop: 10 }}><PumpPad count={tutor.i} total={targets.length} onStroke={() => hit('stroke')} x={x} /></View> : null}
          {step.tryIt.kind === 'taal' ? <View style={{ marginTop: 10 }}><TaalPad beats={targets as ('clap' | 'wave' | 'tap')[]} at={tutor.i} perCycle={targets.length / Math.max(1, step.tryIt.cycles)} onBeat={onBeat} x={x} /></View> : null}
          {keysStep ? <Text style={[typo('small', triedLine, big(x, 15)), { color: t.sub, marginTop: 8 }]}>{triedLine}</Text> : null}
          {keysStep && holdHint ? <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', holdLine, big(x, 17), big(x, 24)), { color: t.ink, marginTop: 8 }]}>{holdLine}</Text> : null}
          {keysStep ? <CoachLine say={coach.say} showMe={!!coach.help?.showMe || showing} onShowMe={showMe} showing={showing} x={x} />
            : <Text accessibilityLiveRegion="polite" style={[typo('body', hintLine, big(x, 17), big(x, 24)), { color: t.ink, marginTop: 8, minHeight: big(x, 24) }]}>{hintLine}</Text>}
        </View>
      ) : null}
      {phase === 'try' && keysStep && typeof want === 'number' ? (
        <ListenToMe target={want} shift={state.settings.shift} paused={demo.playing} onHeard={heard} x={x} />
      ) : null}

      {phase === 'recap' ? (
        <View style={{ backgroundColor: t.mint, borderRadius: radius.card, padding: 16, marginTop: 14 }}>
          <Text style={[typo('heading', doneLine, big(x, 22)), { color: t.ink }]}>{doneLine}</Text>
          {keysStep ? <Shabaash x={x} /> : null}
          {keysStep ? <Text style={[typo('body', scoreLine, big(x, 16), big(x, 23)), { color: t.ink, marginTop: 6 }]}>{scoreLine}</Text> : null}
          <Text style={[typo('body', recapLine, big(x, 18), big(x, 26)), { color: t.ink, marginTop: 6 }]}>{recapLine}</Text>
          <View style={{ gap: 10, marginTop: 12 }}>
            {next ? <Button title={ct('Next: step {n}, {title}', { n: n + 1, title: L.line(next.title) })} icon="arrow-forward" onPress={() => go(next)} /> : <Button title={ct('All steps done: back to Start here')} icon="checkmark" onPress={() => backOr('/harmonium')} />}
            <Button title={ct('Repeat this step')} icon="refresh" tone="ghost" onPress={restart} />
            {keysStep && tutor.slips > 0 ? <Button title={ct('Practice what I missed')} icon="barbell" tone="ghost" onPress={() => router.push('/harmonium/missed')} /> : null}
          </View>
        </View>
      ) : null}

      {step.tools?.includes('sa') ? <View style={{ marginTop: 14 }}><SaPicker x={x} /></View> : null}
      {step.tools?.includes('drone') ? <DroneControls x={x} /> : null}
      {step.tools?.includes('metronome') ? <Metronome x={x} showTaal={false} /> : null}
    </>
  );
  if (keysStep) return <PlayingScreen title={ct('Step {n}', { n })} follow lit={lit} onDown={onDown} onUp={onUp}>{body}</PlayingScreen>;
  return <PlainStep title={ct('Step {n}', { n })}>{body}</PlainStep>;
}

// Steps with no keyboard still make sound (Listen), so they open the instrument too.
function PlainStep({ title, children }: { title: string; children: React.ReactNode }) {
  useInstrument();
  return <Screen wide><Stack.Screen options={{ title }} />{children}</Screen>;
}
