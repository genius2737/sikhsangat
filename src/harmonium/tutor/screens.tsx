// Harmonium tutor screens (feat_harm_tutor): the list of levels with progress, and one level at a time on the keys.
// The rules (next key, hand and finger, right or wrong, timing, accuracy, speed, weak notes, pass or try again) are in
// engine.ts and lessons.ts; this file only draws and listens. The next key glows on the drawn harmonium while
// feat_harm_drawn is on, and on the plain keys otherwise (PlayingScreen in ../screens.tsx picks which).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, radius, Screen, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import * as audio from '../audio';
import { HarmoniumGate } from '../components';
import { useFeel, useHarmonium } from '../hooks';
import { PlayingScreen, useKeySound } from '../screens';
import { beatMs } from '../logic';
import {
  BELLOWS_WORDS, COUNT_IN, judge, nextTarget, pressKey, results, type Results, type Session, type Verdict,
} from './engine';
import { allPassed, currentLevel, LEVELS, levelById, levelOpen, practiceRound, recordPractice, recordTry, startLevel, type Level } from './lessons';
import { useTutorProgress } from './store';
import { greet, levelReason, nextPlan, rememberRound, roundFeedback, teacherOn, weakFor, type Plan, type RoundFeedback } from './teacher';
import { useTeacherMemory } from './teacherStore';

const clock = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now());
export const TUTOR_ROUTE = '/harmonium/tutor';
const playRoute = (id: string, practice = false) => `/harmonium/tutor-play?level=${id}${practice ? '&practice=1' : ''}`;
const times = (n: number) => (n === 1 ? '1 try' : `${n} tries`);

function Off() {
  return <Screen wide><Stack.Screen options={{ title: 'Harmonium tutor' }} /><StateNote art={LearnPhatti} body="The harmonium tutor is not switched on." /></Screen>;
}

// ---------- the teacher guide (feat_harm_teacher): fixed rules in ./teacher.ts, nothing online ----------
function TeacherCard({ hello, plan, s, onGo }: { hello: string | null; plan: Plan; s: number; onGo: () => void }) {
  const t = useTheme();
  const body = { color: t.ink, fontSize: 16 * s, lineHeight: 24 * s };
  return (
    <View style={{ backgroundColor: t.card, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 16, marginTop: 16, gap: 8 }}>
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 19 * s, lineHeight: 27 * s }]}>Your teacher guide</Text>
      {hello ? <Text style={[type.body, body]}>{hello}</Text> : null}
      <Text style={[type.bodyStrong, body]}>Next: {plan.what}</Text>
      <Text style={[type.body, body]}>Why: {plan.why}</Text>
      <View accessibilityRole="list" style={{ gap: 4 }}>
        <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>How to practise</Text>
        {plan.how.map((h, i) => <Text key={i} style={[type.body, { color: t.ink, fontSize: 15 * s, lineHeight: 22 * s }]}>{i + 1}. {h}</Text>)}
      </View>
      <Button title={plan.title} tone="accent" icon={plan.practice ? 'barbell' : 'arrow-forward'} onPress={onGo} />
    </View>
  );
}

function FeedbackCard({ fb, s }: { fb: RoundFeedback; s: number }) {
  const t = useTheme();
  const line = [type.body, { color: t.ink, fontSize: 15 * s, lineHeight: 22 * s }];
  return (
    <View style={{ borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 14, gap: 6 }}>
      <Text accessibilityRole="header" style={[type.bodyStrong, { color: t.ink, fontSize: 17 * s, lineHeight: 25 * s }]}>Your teacher guide: {fb.headline}</Text>
      <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>What went well</Text>
      {fb.good.map((g, i) => <Text key={`g${i}`} style={line}>{g}</Text>)}
      <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>What to work on</Text>
      {fb.work.map((w, i) => <Text key={`w${i}`} style={line}>{w}</Text>)}
    </View>
  );
}

// ---------- the list of levels ----------
export function TutorListScreen() {
  return <HarmoniumGate><TutorList /></HarmoniumGate>;
}

function TutorList() {
  const t = useTheme();
  const { on } = useContent();
  const { x } = useFeel();
  const look = useLook(x);
  const { progress, ready, update, clear } = useTutorProgress();
  const teacher = useTeacherMemory();
  const [confirm, setConfirm] = useState(false);
  const s = Math.min(x.textScale, 1.3);
  if (!on('harm_tutor')) return <Off />;
  if (!ready || !teacher.ready) return <Screen wide><Stack.Screen options={{ title: 'Harmonium tutor' }} /></Screen>;
  const guide = teacherOn(on);
  const plan = guide ? nextPlan(progress, teacher.memory) : null;

  const passed = LEVELS.filter((l) => progress.best[l.id]?.passed).length;
  const cur = currentLevel(progress);
  const curBest = progress.best[cur.id];
  const practice = practiceRound(progress, cur);
  const finished = allPassed(progress);
  return (
    <Screen wide>
      <Stack.Screen options={{ title: 'Harmonium tutor' }} />
      <Text accessibilityRole="header" style={[type.title, { color: t.ink, fontSize: 25 * s, lineHeight: 34 * s }]}>Harmonium tutor</Text>
      <P style={{ fontSize: 16 * s, lineHeight: 24 * s, marginTop: 6 }}>
        Learn the keys the way a typing tutor teaches letters: the next key glows, with the finger to use. Right notes and a steady pace matter more than speed. It works without the internet.
      </P>
      {plan ? <TeacherCard hello={greet(progress, teacher.memory, new Date().getHours())} plan={plan} s={s} onGo={() => router.push(playRoute(plan.level.id, plan.practice) as never)} /> : null}

      <View style={{ backgroundColor: t.card, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 16, marginTop: 16, gap: 10 }}>
        <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 19 * s, lineHeight: 27 * s }]}>Your progress</Text>
        <Text accessibilityLabel={`${passed} of ${LEVELS.length} levels passed`} style={[type.body, { color: t.ink, fontSize: 16 * s, lineHeight: 24 * s }]}>{passed} of {LEVELS.length} levels passed</Text>
        <View style={{ height: 8, borderRadius: radius.round, backgroundColor: t.sand, overflow: 'hidden' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={{ width: `${Math.round((100 * passed) / LEVELS.length)}%`, height: 8, backgroundColor: t.accent }} />
        </View>
        <Button
          title={finished ? `All levels passed: play level ${cur.n} again` : curBest ? `Continue: level ${cur.n}, ${cur.title}` : `Start: level ${cur.n}, ${cur.title}`}
          tone={plan ? 'ghost' : 'accent'} icon="arrow-forward" onPress={() => router.push(playRoute(cur.id) as never)}
        />
        {practice ? <Button title="Practise my weak notes" tone="ghost" icon="barbell" onPress={() => router.push(playRoute(cur.id, true) as never)} /> : null}
        {practice ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>Notes you missed come back here, each between steady neighbours, until you play them right.</P> : null}
      </View>

      <LHeading x={x}>Levels</LHeading>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 6 }}>Each level opens when the one before it is passed. Passed levels can be played again any time.</P>
      <View accessibilityRole="list" style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        {LEVELS.map((l) => {
          const open = levelOpen(progress, l.n), b = progress.best[l.id];
          const state = b?.passed ? `Passed. Best ${b.accuracy}% right${b.speed ? `, ${b.speed} notes a minute` : ''}, ${times(b.tries)}.`
            : !open ? `Locked: pass level ${l.n - 1} first.`
            : b ? `Not passed yet. Best ${b.accuracy}% right, ${times(b.tries)}.` : 'Open.';
          return (
            <Pressable
              key={l.id} disabled={!open} onPress={() => router.push(playRoute(l.id) as never)} accessibilityRole="button"
              accessibilityLabel={`Level ${l.n}, ${l.title}. ${state}`} accessibilityState={{ disabled: !open }}
              style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: look.border, borderBottomColor: look.line, opacity: pressed ? 0.8 : 1 })}
            >
              <View style={{ width: 36, height: 36, borderRadius: radius.round, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center', backgroundColor: l.id === cur.id && !b?.passed ? t.sand : 'transparent' }}>
                <Text importantForAccessibility="no" style={[type.label, { color: open ? t.ink : t.sub }]}>{l.n}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={[type.bodyStrong, { color: open ? t.ink : t.sub, fontSize: 16 * s }]}>{l.title}</Text>
                <Text style={[type.small, { color: look.sub, fontSize: 14 * s, lineHeight: 20 * s }]}>{state}</Text>
              </View>
              <Icon name={b?.passed ? 'checkmark-circle' : open ? 'play' : 'lock-closed'} size={22} color={open ? t.icon : t.sub} />
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: 20 }}>
        {confirm ? (
          <View style={{ gap: 8 }}>
            <P style={{ fontSize: 15 * s }}>Clear the tutor's levels, best marks and weak notes on this phone? Level 1 is the only one open after that.</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="Clear tutor progress" onPress={() => { clear(); teacher.clear(); setConfirm(false); }} style={{ flex: 1 }} />
              <Button title="Keep it" tone="ghost" onPress={() => setConfirm(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirm(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center' }}>
            <Text style={[type.body, { color: look.sub, fontSize: 15 * s }]}>Clear my tutor progress</Text>
          </Pressable>
        )}
      </View>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginTop: 6 }}>
        Your levels and marks are kept on this phone only. The finger numbers are a plan for the right hand and have not been checked by a teacher yet. The two practice melodies were written for Sangat Saathi; they are exercises, not shabads.
      </P>
    </Screen>
  );
}

// ---------- one level ----------
export function TutorPlayScreen({ levelId, practice }: { levelId: string; practice: boolean }) {
  return <HarmoniumGate><Entry levelId={levelId} practice={practice} /></HarmoniumGate>;
}

function Entry({ levelId, practice }: { levelId: string; practice: boolean }) {
  const { on } = useContent();
  const { ready, progress } = useTutorProgress();
  const level = levelById(levelId);
  if (!on('harm_tutor')) return <Off />;
  if (!level) {
    return <Screen wide><Stack.Screen options={{ title: 'Harmonium tutor' }} /><StateNote art={LearnPhatti} body="This level is not available." action="Back to the levels" onAction={() => router.replace(TUTOR_ROUTE as never)} /></Screen>;
  }
  if (!ready) return <Screen wide><Stack.Screen options={{ title: level.title }} /></Screen>;
  if (!levelOpen(progress, level.n)) {
    return <Screen wide><Stack.Screen options={{ title: 'Harmonium tutor' }} /><StateNote art={LearnPhatti} body={`Level ${level.n} is locked. Pass level ${level.n - 1} first.`} action="Back to the levels" onAction={() => router.replace(TUTOR_ROUTE as never)} /></Screen>;
  }
  return <Play key={`${level.id}${practice ? 'p' : ''}`} level={level} practice={practice} />;
}

type Phase = 'ready' | 'play' | 'done';
type Outcome = { r: Results; verdict: Verdict | null; practice: boolean; newlyOpened: boolean; fb: RoundFeedback };

function Stat({ label, value, s }: { label: string; value: string; s: number }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={{ flexBasis: '30%', flexGrow: 1, minWidth: 96 }}>
      <Text importantForAccessibility="no" style={[type.small, { color: t.sub, fontSize: 13 * s }]}>{label}</Text>
      <Text importantForAccessibility="no" style={[type.title, { color: t.ink, fontSize: 22 * s, lineHeight: 30 * s }]}>{value}</Text>
    </View>
  );
}

const pct = (v: number | null) => (v == null ? 'none yet' : `${v}%`);
const rate = (v: number | null) => (v == null ? 'none yet' : String(v));

function Play({ level, practice }: { level: Level; practice: boolean }) {
  const t = useTheme();
  const { x } = useFeel();
  const { state } = useHarmonium();
  const sound = useKeySound();
  const { progress, update } = useTutorProgress();
  const { on } = useContent();
  const teacher = useTeacherMemory();
  const guide = teacherOn(on);
  const s = Math.min(x.textScale, 1.3);
  const shift = state.settings.shift;

  const [phase, setPhase] = useState<Phase>('ready');
  const [session, setSession] = useState<Session | null>(null);
  const [beat, setBeat] = useState(0); // the beat the clicks are on, from 0 (a steady-beat round)
  const [out, setOut] = useState<Outcome | null>(null);
  const sRef = useRef<Session | null>(null);
  const phaseRef = useRef<Phase>('ready');
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const progressRef = useRef(progress);
  progressRef.current = progress;
  const teacherUpdate = teacher.update;

  const stopClicks = useCallback(() => { if (timer.current) { clearInterval(timer.current); timer.current = null; } }, []);
  const toReady = useCallback(() => {
    stopClicks(); audio.allOff();
    sRef.current = null; phaseRef.current = 'ready';
    setSession(null); setOut(null); setPhase('ready');
  }, [stopClicks]);
  useEffect(() => () => { stopClicks(); audio.allOff(); }, [stopClicks]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active' && phaseRef.current === 'play') toReady(); });
    return () => sub.remove();
  }, [toReady]);

  const finish = useCallback((fin: Session) => {
    stopClicks();
    phaseRef.current = 'done';
    const r = results(fin);
    const best = progressRef.current.best[level.id];
    const weakBefore = weakFor(progressRef.current, level).length;
    teacherUpdate((m) => rememberRound(m, level, practice));
    if (practice) {
      update((p) => recordPractice(p, fin));
      setOut({ r, verdict: null, practice: true, newlyOpened: false, fb: roundFeedback({ level, practice: true, r, verdict: null, before: best, weakBefore }) });
    } else {
      const verdict = judge(level.pass, r);
      const before = progressRef.current.reached;
      update((p) => recordTry(p, level, fin, verdict.passed));
      setOut({ r, verdict, practice: false, newlyOpened: verdict.passed && level.n < LEVELS.length && level.n + 1 > before, fb: roundFeedback({ level, practice: false, r, verdict, before: best, weakBefore }) });
    }
    setPhase('done');
  }, [level, practice, stopClicks, update, teacherUpdate]);

  const start = useCallback(() => {
    stopClicks();
    const now = clock();
    const sess = practice ? practiceRound(progressRef.current, level) : startLevel(level, Date.now(), { shift, nowMs: now });
    if (!sess) { toReady(); return; }
    // A practice round is the weak notes with no beat: the tutor waits for each key.
    const live: Session = practice ? { ...sess, shift } : sess;
    sRef.current = live; phaseRef.current = 'play';
    setSession(live); setOut(null); setBeat(0); setPhase('play');
    if (live.bpm) {
      const ms = beatMs(live.bpm);
      let n = -1;
      const tick = () => {
        const cur = sRef.current;
        if (!cur || cur.done) { stopClicks(); return; }
        const due = Math.floor((clock() - now) / ms);
        while (n < due) { n++; audio.click(n % 4 === 0); setBeat(n); }
      };
      tick();
      timer.current = setInterval(tick, 20);
    }
  }, [level, practice, shift, stopClicks, toReady]);

  const onDown = useCallback((k: number) => {
    sound.down(k);
    const cur = sRef.current;
    if (!cur || phaseRef.current !== 'play' || cur.done) return;
    const at = clock();
    // The four count-in clicks come first: a key pressed before the round begins is not judged.
    if (cur.bpm && cur.beatZero != null && at < cur.beatZero - beatMs(cur.bpm) / 2) return;
    const next = pressKey(cur, k, at);
    sRef.current = next;
    setSession(next);
    if (next.done) finish(next);
  }, [sound, finish]);

  const target = session && phase === 'play' ? nextTarget(session) : null;
  const lit = useMemo(() => (target ? target.keys.filter((k) => !session?.match.got.includes(k)) : []), [target, session]);
  const fingers = useMemo(() => (target && target.finger != null ? { [target.key]: target.finger } : undefined), [target]);
  const live = session ? results(session) : null;
  const counting = !!(session && session.bpm && beat < COUNT_IN);
  const title = practice ? 'Practise weak notes' : `Level ${level.n}`;
  const nextLevel = LEVELS[level.n] ?? null;
  // A practice round needs weak notes; once every one is played right there is nothing to start, so no Start button.
  const canPractise = !!practiceRound(progress, level);
  // The guide's next step, from the progress as saved after the round just played.
  const plan = guide && phase === 'done' ? nextPlan(progress, teacher.memory) : null;
  const goPlan = (pl: Plan) => {
    if (pl.level.id === level.id && pl.practice === practice) start(); // the same screen: start the round here
    else router.replace(playRoute(pl.level.id, pl.practice) as never);
  };
  // When the guide's button already goes to the next level, the plain Next button would only repeat it.
  const planIsNext = !!plan && !!nextLevel && !plan.practice && plan.level.id === nextLevel.id;
  const brief = !guide ? null
    : practice ? (() => { const w = weakFor(progress, level); return w.length ? `Your teacher guide: this round is ${w.map((n) => n.name).join(', ')}, the notes your saved marks show you miss most.` : null; })()
    : `Your teacher guide: ${levelReason(level, progress.best[level.id])}`;

  const panel = (
    <View style={{ gap: 12 }}>
      <Text accessibilityRole="header" style={[type.heading, { color: t.ink, fontSize: 20 * s, lineHeight: 28 * s }]}>{practice ? title : `${title}: ${level.title}`}</Text>

      {phase === 'ready' ? (
        <>
          <P style={{ fontSize: 16 * s, lineHeight: 24 * s }}>{practice ? 'The notes you missed, each between steady neighbours. Press the key that glows.' : level.goal}</P>
          {brief ? <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{brief}</P> : null}
          {practice ? null : <P muted style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{level.tip}</P>}
          <P muted style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{BELLOWS_WORDS}{level.bpm && !practice ? ` Four clicks first, then begin: one note on each click, at ${level.bpm} beats a minute.` : ' The tutor waits for every key. There is no hurry.'}</P>
          {!practice ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>To pass: {level.pass.accuracy}% of presses right{level.pass.speed ? `, about ${level.pass.speed} notes a minute` : ''}{level.pass.beat ? ', most notes on the beat' : ''}.</P> : null}
          {practice && !canPractise
            ? <P style={{ fontSize: 16 * s, lineHeight: 24 * s }}>No weak notes to practise now: every note you missed has since been played right.</P>
            : <Button title={practice ? 'Start practice' : 'Start'} tone="accent" icon="play" onPress={start} />}
          <Button title="Back to the levels" tone="ghost" icon="arrow-back" onPress={() => router.replace(TUTOR_ROUTE as never)} />
        </>
      ) : null}

      {phase === 'play' && session ? (
        <>
          <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, gap: 4 }}>
            {counting ? (
              <Text accessibilityLiveRegion="polite" style={[type.bodyStrong, { color: t.ink, fontSize: 18 * s, lineHeight: 26 * s }]}>Listen to the clicks: {beat + 1} of {COUNT_IN}</Text>
            ) : target ? (
              <>
                <Text style={[type.small, { color: t.sub, fontSize: 13 * s }]}>Note {target.index + 1} of {target.total}{target.dueMs != null ? ', on the click' : ''}</Text>
                <Text accessibilityLiveRegion="polite" style={[type.bodyStrong, { color: t.ink, fontSize: 18 * s, lineHeight: 26 * s }]}>{target.words}</Text>
              </>
            ) : null}
          </View>
          <View accessibilityLiveRegion="polite" style={{ minHeight: 44, justifyContent: 'center' }}>
            {session.feedback && session.feedback.kind !== 'done' ? (
              <Text style={[type.body, { color: t.ink, fontSize: 16 * s, lineHeight: 24 * s }]}>{session.feedback.kind === 'wrong' ? 'Not that one. ' : ''}{session.feedback.words}</Text>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            <Stat s={s} label="Accuracy" value={pct(live?.accuracy ?? null)} />
            <Stat s={s} label="Notes a minute" value={rate(live?.speed ?? null)} />
            <Stat s={s} label="Slips" value={String(live?.slips ?? 0)} />
            {session.bpm ? <Stat s={s} label="On the beat" value={live?.onTime == null ? 'none yet' : `${Math.round(live.onTime * 100)}%`} /> : null}
          </View>
          <Button title="Stop and start again" tone="ghost" icon="stop" onPress={toReady} />
        </>
      ) : null}

      {phase === 'done' && out ? (
        <>
          <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, gap: 6 }}>
            <Text accessibilityRole="header" accessibilityLiveRegion="polite" style={[type.heading, { color: t.ink, fontSize: 19 * s, lineHeight: 27 * s }]}>
              {out.practice ? 'Practice round finished' : out.verdict?.passed ? `Level ${level.n} passed` : 'Not passed yet: try once more'}
            </Text>
            {out.verdict ? out.verdict.words.map((w, i) => <Text key={i} style={[type.body, { color: t.ink, fontSize: 16 * s, lineHeight: 24 * s }]}>{w}</Text>) : <Text style={[type.body, { color: t.ink, fontSize: 16 * s, lineHeight: 24 * s }]}>Notes played right here come off your weak list. Notes missed stay on it.</Text>}
            {out.newlyOpened && nextLevel ? <Text style={[type.bodyStrong, { color: t.ink, fontSize: 16 * s }]}>Level {nextLevel.n} is open: {nextLevel.title}.</Text> : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            <Stat s={s} label="Accuracy" value={pct(out.r.accuracy)} />
            <Stat s={s} label="Notes a minute" value={rate(out.r.speed)} />
            <Stat s={s} label="Notes right" value={String(out.r.notes)} />
            <Stat s={s} label="Slips" value={String(out.r.slips)} />
            {out.r.onTime != null ? <Stat s={s} label="On the beat" value={`${Math.round(out.r.onTime * 100)}%`} /> : null}
            {out.r.avgMs != null ? <Stat s={s} label="Time per note" value={`${(out.r.avgMs / 1000).toFixed(1)} s`} /> : null}
          </View>
          {out.r.weak.length ? (
            <View accessibilityRole="list" style={{ gap: 4 }}>
              <Text accessibilityRole="header" style={[type.bodyStrong, { color: t.ink, fontSize: 16 * s }]}>Notes to work on</Text>
              {out.r.weak.map((w) => (
                <Text key={w.key} style={[type.body, { color: t.ink, fontSize: 15 * s, lineHeight: 22 * s }]}>{w.name}: {w.why}{w.wrong ? ` (${w.wrong} ${w.wrong === 1 ? 'slip' : 'slips'})` : ''}{w.avgMs != null && w.why !== 'missed' ? `, ${(w.avgMs / 1000).toFixed(1)} s a note` : ''}</Text>
              ))}
            </View>
          ) : null}
          {guide ? <FeedbackCard fb={out.fb} s={s} /> : null}
          {plan ? (
            <View style={{ gap: 6 }}>
              <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>Next step: {plan.what} {plan.why}</P>
              <Button title={plan.title} tone="accent" icon={plan.practice ? 'barbell' : 'arrow-forward'} onPress={() => goPlan(plan)} />
            </View>
          ) : null}
          {!out.practice && out.verdict?.passed && nextLevel && !planIsNext ?<Button title={`Next: level ${nextLevel.n}, ${nextLevel.title}`} tone={plan ? 'ghost' : 'accent'} icon="arrow-forward" onPress={() => router.replace(playRoute(nextLevel.id) as never)} /> : null}
          {out.practice && !canPractise
            ? <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>Your weak list is clear for the levels up to this one.</P>
            : <Button title={out.practice ? 'Practise again' : out.verdict?.passed ? 'Play this level again' : 'Try again'} tone={plan || (out.verdict?.passed && nextLevel) ? 'ghost' : 'accent'} icon="refresh" onPress={start} />}
          {!out.practice && canPractise ?<Button title="Practise my weak notes" tone="ghost" icon="barbell" onPress={() => router.replace(playRoute(level.id, true) as never)} /> : null}
          <Button title="Back to the levels" tone="ghost" icon="list" onPress={() => router.replace(TUTOR_ROUTE as never)} />
        </>
      ) : null}
    </View>
  );

  return <PlayingScreen title={practice ? 'Practise weak notes' : `Level ${level.n}: ${level.title}`} lit={lit} fingers={fingers} onDown={onDown} onUp={sound.up} follow>{panel}</PlayingScreen>;
}
