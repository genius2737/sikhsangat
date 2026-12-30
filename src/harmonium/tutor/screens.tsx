// Harmonium tutor screens (feat_harm_tutor): the list of levels with progress, and one level at a time on the keys.
// The rules (next key, hand and finger, right or wrong, timing, accuracy, speed, weak notes, pass or try again) are in
// engine.ts and lessons.ts; this file only draws and listens. The next key glows on the drawn harmonium while
// feat_harm_drawn is on, and on the plain keys otherwise (PlayingScreen in ../screens.tsx picks which).
// Words: every label goes through `ct` (src/chrome/strings.ts, joined from ./strings.ts) and every sentence the tutor or
// coach puts together through `sayTutor` (./say.ts), so they read in Punjabi or Hindi when that is the app language and
// feat_chrome_i18n is on, and in English otherwise. Those Punjabi and Hindi words are drafts that need a native reader.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, Text, View, type TextProps } from 'react-native';
import { router, Stack } from 'expo-router';
import { Button, MIN_TOUCH, P, radius, Screen, type, typo, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { Fold } from '@/learn/home';
import type { Experience } from '@/learn/logic';
import * as audio from '../audio';
import { HarmoniumGate } from '../components';
import { useFeel, useHarmonium } from '../hooks';
import { PlayingScreen, useKeySound } from '../screens';
import { StepBar } from '../StepBar';
import { beatMs } from '../logic';
import {
  BELLOWS_WORDS, COUNT_IN, judge, nextTarget, pressKey, results, type Results, type Session, type Verdict,
} from './engine';
import { useHarmSay } from '../useSay';
import { noteWord, sayTutor } from '@/words/words';
import { allPassed, currentLevel, LEVELS, levelById, levelOpen, practiceRound, recordPractice, recordTry, startLevel, type Level } from './lessons';
import { useTutorProgress } from './store';
import { greet, levelReason, nextPlan, rememberRound, roundFeedback, teacherOn, weakFor, type Plan, type RoundFeedback } from './teacher';
import { useTeacherMemory } from './teacherStore';
import { HarmoniumButton } from '@/learn/wayOn';

const clock = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now());
export const TUTOR_ROUTE = '/harmonium/tutor';
const playRoute = (id: string, practice = false) => `/harmonium/tutor-play?level=${id}${practice ? '&practice=1' : ''}`;

type Say = (en: string, values?: Record<string, string | number>) => string;

// Words that may be Punjabi or Hindi: typo() picks the face and the line height for the script (Gurmukhi at least 1.9).
function Tx({ v, size, color, children, ...rest }: { v: 'title' | 'heading' | 'body' | 'bodyStrong' | 'small' | 'label'; size?: number; color: string; children: string } & Omit<TextProps, 'style' | 'children'>) {
  return <Text {...rest} style={[typo(v, children, size), { color }]}>{children}</Text>;
}

// "To pass: ..." in four fixed shapes, so each can be looked up whole.
function passLine(ct: Say, level: Level): string {
  const { accuracy, speed, beat } = level.pass;
  if (speed && beat) return ct('To pass: {accuracy}% of presses right, about {speed} notes a minute, most notes on the beat.', { accuracy, speed });
  if (speed) return ct('To pass: {accuracy}% of presses right, about {speed} notes a minute.', { accuracy, speed });
  if (beat) return ct('To pass: {accuracy}% of presses right, most notes on the beat.', { accuracy });
  return ct('To pass: {accuracy}% of presses right.', { accuracy });
}

function Off() {
  const ct = useChrome();
  return <Screen><Stack.Screen options={{ title: ct('Harmonium tutor') }} /><StateNote art={LearnPhatti} body={ct('The harmonium tutor is not switched on.')}><HarmoniumButton /></StateNote></Screen>;
}

// ---------- the teacher guide (feat_harm_teacher): fixed rules in ./teacher.ts, nothing online ----------
function TeacherCard({ hello, plan, x, onGo }: { hello: string | null; plan: Plan; x: Experience; onGo: () => void }) {
  const s = Math.min(x.textScale, 1.3);
  const [open, setOpen] = useState(false);
  const t = useTheme();
  const ct = useChrome();
  const say = useHarmSay();
  return (
    <View style={{ backgroundColor: t.card, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 16, marginTop: 16, gap: 8 }}>
      <Tx accessibilityRole="header" v="heading" size={19 * s} color={t.ink}>{ct('Your teacher guide')}</Tx>
      {hello ? <Tx v="body" size={16 * s} color={t.ink}>{say(hello)}</Tx> : null}
      <Tx v="bodyStrong" size={17 * s} color={t.ink}>{ct('Next: {text}', { text: say(plan.what) })}</Tx>
      <Button title={say(plan.title)} tone="accent" icon={plan.practice ? 'barbell' : 'arrow-forward'} onPress={onGo} style={{ marginTop: 4 }} />
      <Fold x={x} icon="bulb" title={ct('Why, and how to practise')} open={open} onToggle={() => setOpen(!open)}>
        <View style={{ gap: 8, paddingTop: 10, paddingHorizontal: 6 }}>
          <Tx v="body" size={16 * s} color={t.ink}>{ct('Why: {text}', { text: say(plan.why) })}</Tx>
          <View accessibilityRole="list" style={{ gap: 4 }}>
            <Tx v="bodyStrong" size={15 * s} color={t.ink}>{ct('How to practise')}</Tx>
            {plan.how.map((h, i) => <Tx key={i} v="body" size={15 * s} color={t.ink}>{`${i + 1}. ${say(h)}`}</Tx>)}
          </View>
        </View>
      </Fold>
    </View>
  );
}

function FeedbackCard({ fb, s }: { fb: RoundFeedback; s: number }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useHarmSay();
  return (
    <View style={{ borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 14, gap: 6 }}>
      <Tx accessibilityRole="header" v="bodyStrong" size={17 * s} color={t.ink}>{ct('Your teacher guide: {text}', { text: say(fb.headline) })}</Tx>
      <Tx v="bodyStrong" size={15 * s} color={t.ink}>{ct('What went well')}</Tx>
      {fb.good.map((g, i) => <Tx key={`g${i}`} v="body" size={15 * s} color={t.ink}>{say(g)}</Tx>)}
      <Tx v="bodyStrong" size={15 * s} color={t.ink}>{ct('What to work on')}</Tx>
      {fb.work.map((w, i) => <Tx key={`w${i}`} v="body" size={15 * s} color={t.ink}>{say(w)}</Tx>)}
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
  const ct = useChrome();
  const times = (n: number) => (n === 1 ? ct('1 try') : ct('{n} tries', { n }));
  const { x } = useFeel();
  const look = useLook(x);
  const { progress, ready, update, clear } = useTutorProgress();
  const teacher = useTeacherMemory();
  const [confirm, setConfirm] = useState(false);
  const s = Math.min(x.textScale, 1.3);
  if (!on('harm_tutor')) return <Off />;
  if (!ready || !teacher.ready) return <Screen><Stack.Screen options={{ title: ct('Harmonium tutor') }} /></Screen>;
  const guide = teacherOn(on);
  const plan = guide ? nextPlan(progress, teacher.memory) : null;

  const passed = LEVELS.filter((l) => progress.best[l.id]?.passed).length;
  const cur = currentLevel(progress);
  const curBest = progress.best[cur.id];
  const practice = practiceRound(progress, cur);
  const finished = allPassed(progress);
  // The teacher's card has the large Start; a button here only when it goes somewhere else.
  const above = plan ? playRoute(plan.level.id, plan.practice) : '';
  return (
    <Screen>
      <Stack.Screen options={{ title: ct('Harmonium tutor') }} />
      {plan ? <TeacherCard hello={greet(progress, teacher.memory, new Date().getHours())} plan={plan} x={x} onGo={() => router.push(playRoute(plan.level.id, plan.practice) as never)} /> : null}

      <View style={{ backgroundColor: t.card, borderRadius: radius.card, borderWidth: 1, borderColor: t.line, padding: 16, marginTop: 16, gap: 10 }}>
        <Tx accessibilityRole="header" v="heading" size={19 * s} color={t.ink}>{ct('Your progress')}</Tx>
        <Tx accessibilityLabel={ct('{passed} of {total} levels passed', { passed, total: LEVELS.length })} v="body" size={16 * s} color={t.ink}>{ct('{passed} of {total} levels passed', { passed, total: LEVELS.length })}</Tx>
        <View style={{ height: 8, borderRadius: radius.round, backgroundColor: t.sand, overflow: 'hidden' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          <View style={{ width: `${Math.round((100 * passed) / LEVELS.length)}%`, height: 8, backgroundColor: t.accent }} />
        </View>
        {above === playRoute(cur.id) ? null : <Button
          title={finished ? ct('All levels passed: play level {n} again', { n: cur.n }) : curBest ? ct('Continue: level {n}, {title}', { n: cur.n, title: ct(cur.title) }) : ct('Start: level {n}, {title}', { n: cur.n, title: ct(cur.title) })}
          tone={plan ? 'ghost' : 'accent'} icon="arrow-forward" onPress={() => router.push(playRoute(cur.id) as never)}
        />}
        {practice && above !== playRoute(cur.id, true) ? <Button title={ct('Practise my weak notes')} tone="ghost" icon="barbell" onPress={() => router.push(playRoute(cur.id, true) as never)} /> : null}
        {practice ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>{ct('Notes you missed come back here, each between steady neighbours, until you play them right.')}</P> : null}
      </View>

      <LHeading x={x}>{ct('Levels')}</LHeading>
      <P style={{ fontSize: 16 * s, lineHeight: 24 * s, marginBottom: 6 }}>
        {ct('Learn the keys the way a typing tutor teaches letters: the next key glows, with the finger to use. Right notes and a steady pace matter more than speed. It works without the internet.')}
      </P>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginBottom: 6 }}>{ct('Each level opens when the one before it is passed. Passed levels can be played again any time.')}</P>
      <View accessibilityRole="list" style={{ borderTopWidth: look.border, borderTopColor: look.line }}>
        {LEVELS.map((l) => {
          const open = levelOpen(progress, l.n), b = progress.best[l.id];
          const state = b?.passed
            ? (b.speed
              ? ct('Passed. Best {accuracy}% right, {speed} notes a minute, {tries}.', { accuracy: b.accuracy, speed: b.speed, tries: times(b.tries) })
              : ct('Passed. Best {accuracy}% right, {tries}.', { accuracy: b.accuracy, tries: times(b.tries) }))
            : !open ? ct('Locked: pass level {n} first.', { n: l.n - 1 })
            : b ? ct('Not passed yet. Best {accuracy}% right, {tries}.', { accuracy: b.accuracy, tries: times(b.tries) }) : ct('Open.');
          return (
            <Pressable
              key={l.id} disabled={!open} onPress={() => router.push(playRoute(l.id) as never)} accessibilityRole="button"
              accessibilityLabel={ct('Level {n}, {title}. {state}', { n: l.n, title: ct(l.title), state })} accessibilityState={{ disabled: !open }}
              style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, borderBottomWidth: look.border, borderBottomColor: look.line, opacity: pressed ? 0.8 : 1 })}
            >
              <View style={{ width: 36, height: 36, borderRadius: radius.round, borderWidth: 1, borderColor: t.line, alignItems: 'center', justifyContent: 'center', backgroundColor: l.id === cur.id && !b?.passed ? t.sand : 'transparent' }}>
                <Text importantForAccessibility="no" style={[type.label, { color: open ? t.ink : t.sub }]}>{l.n}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Tx v="bodyStrong" size={16 * s} color={open ? t.ink : t.sub}>{ct(l.title)}</Tx>
                <Tx v="small" size={14 * s} color={look.sub}>{state}</Tx>
              </View>
              <Icon name={b?.passed ? 'checkmark-circle' : open ? 'play' : 'lock-closed'} size={22} color={open ? t.icon : t.sub} />
            </Pressable>
          );
        })}
      </View>

      <View style={{ marginTop: 20 }}>
        {confirm ? (
          <View style={{ gap: 8 }}>
            <P style={{ fontSize: 15 * s }}>{ct("Clear the tutor's levels, best marks and weak notes on this phone? Level 1 is the only one open after that.")}</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title={ct('Clear tutor progress')} onPress={() => { clear(); teacher.clear(); setConfirm(false); }} style={{ flex: 1 }} />
              <Button title={ct('Keep it')} tone="ghost" onPress={() => setConfirm(false)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setConfirm(true)} accessibilityRole="button" accessibilityLabel={ct('Clear my tutor progress')} style={{ minHeight: MIN_TOUCH + 12, justifyContent: 'center' }}>
            <Tx v="body" size={15 * s} color={look.sub}>{ct('Clear my tutor progress')}</Tx>
          </Pressable>
        )}
      </View>
      <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s, marginTop: 6 }}>
        {ct('Your levels and marks are kept on this phone only. The finger numbers are a plan for the right hand and have not been checked by a teacher yet. The two practice melodies were written for Sangat Saathi; they are exercises, not shabads.')}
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
  const ct = useChrome();
  const { ready, progress } = useTutorProgress();
  const level = levelById(levelId);
  if (!on('harm_tutor')) return <Off />;
  if (!level) {
    return <Screen><Stack.Screen options={{ title: ct('Harmonium tutor') }} /><StateNote art={LearnPhatti} body={ct('This level is not available.')} action={ct('Back to the levels')} onAction={() => router.dismissTo(TUTOR_ROUTE as never)} /></Screen>;
  }
  if (!ready) return <Screen><Stack.Screen options={{ title: ct(level.title) }} /></Screen>;
  if (!levelOpen(progress, level.n)) {
    return <Screen><Stack.Screen options={{ title: ct('Harmonium tutor') }} /><StateNote art={LearnPhatti} body={ct('Level {n} is locked. Pass level {m} first.', { n: level.n, m: level.n - 1 })} action={ct('Back to the levels')} onAction={() => router.dismissTo(TUTOR_ROUTE as never)} /></Screen>;
  }
  return <Play key={`${level.id}${practice ? 'p' : ''}`} level={level} practice={practice} />;
}

type Phase = 'ready' | 'play' | 'done';
type Outcome = { r: Results; verdict: Verdict | null; practice: boolean; newlyOpened: boolean; fb: RoundFeedback };

function Stat({ label, value, s }: { label: string; value: string; s: number }) {
  const t = useTheme();
  return (
    <View accessible accessibilityLabel={`${label}: ${value}`} style={{ flexBasis: '30%', flexGrow: 1, minWidth: 96 }}>
      <Tx importantForAccessibility="no" v="small" size={13 * s} color={t.sub}>{label}</Tx>
      <Tx importantForAccessibility="no" v="title" size={22 * s} color={t.ink}>{value}</Tx>
    </View>
  );
}

function Play({ level, practice }: { level: Level; practice: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useHarmSay();
  const lang = useChromeLang();
  const pct = (v: number | null) => (v == null ? ct('none yet') : `${v}%`);
  const rate = (v: number | null) => (v == null ? ct('none yet') : String(v));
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
  const title = practice ? ct('Practise weak notes') : ct('Level {n}', { n: level.n });
  const levelTitle = ct('Level {n}: {title}', { n: level.n, title: ct(level.title) });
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
    : practice ? (() => { const w = weakFor(progress, level); return w.length ? say(`Your teacher guide: this round is ${w.map((n) => n.name).join(', ')}, the notes your saved marks show you miss most.`) : null; })()
    : ct('Your teacher guide: {text}', { text: say(levelReason(level, progress.best[level.id])) });

  // The one thing to press, just above the keys: Start, then nothing to hunt for, then the guide's next step.
  const toLevels = { title: ct('Back to the levels'), icon: 'list' as const, onPress: () => router.dismissTo(TUTOR_ROUTE as never) };
  const againBtn = { title: out?.practice ? ct('Practise again') : out?.verdict?.passed ? ct('Play this level again') : ct('Try again'), icon: 'refresh' as const, onPress: start };
  const canAgain = !out?.practice || canPractise;
  const onward = plan ? { title: say(plan.title), icon: plan.practice ? 'barbell' as const : 'arrow-forward' as const, onPress: () => goPlan(plan) }
    : !out?.practice && out?.verdict?.passed && nextLevel ? { title: ct('Next: level {n}, {title}', { n: nextLevel.n, title: ct(nextLevel.title) }), icon: 'arrow-forward' as const, onPress: () => router.replace(playRoute(nextLevel.id) as never) } : null;
  // The guide's step can be this same round again; then one button is enough.
  const sameAgain = !!plan && plan.level.id === level.id && plan.practice === practice;
  const bar = phase === 'ready'
    ? <StepBar x={x} left={toLevels} right={practice && !canPractise ? null : { title: practice ? ct('Start practice') : ct('Start'), icon: 'play', onPress: start }} />
    : phase === 'play' ? <StepBar x={x} left={{ title: ct('Stop and start again'), icon: 'stop', onPress: toReady }} />
    : onward ? <StepBar x={x} left={canAgain && !sameAgain ? againBtn : null} right={onward} />
    : canAgain ? <StepBar x={x} right={againBtn} /> : <StepBar x={x} right={toLevels} />;

  const panel = (
    <View style={{ gap: 12 }}>
      {phase === 'ready' ? (
        <>
          <P style={{ fontSize: 16 * s, lineHeight: 24 * s }}>{practice ? ct('The notes you missed, each between steady neighbours. Press the key that glows.') : ct(level.goal)}</P>
          {brief ? <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{brief}</P> : null}
          {practice ? null : <P muted style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{ct(level.tip)}</P>}
          <P muted style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{practice || !/bellows/.test(level.tip) ? `${sayTutor(lang, BELLOWS_WORDS)} ` : ''}{level.bpm && !practice ? ct('Four clicks first, then begin: one note on each click, at {bpm} beats a minute.', { bpm: level.bpm }) : ct('The tutor waits for every key. There is no hurry.')}</P>
          {!practice ? <P muted style={{ fontSize: 14 * s, lineHeight: 20 * s }}>{passLine(ct, level)}</P> : null}
          {practice && !canPractise
            ? <P style={{ fontSize: 16 * s, lineHeight: 24 * s }}>{ct('No weak notes to practise now: every note you missed has since been played right.')}</P> : null}
        </>
      ) : null}

      {phase === 'play' && session ? (
        <>
          <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, gap: 4 }}>
            {counting ? (
              <Tx accessibilityLiveRegion="polite" v="bodyStrong" size={18 * s} color={t.ink}>{ct('Listen to the clicks: {n} of {total}', { n: beat + 1, total: COUNT_IN })}</Tx>
            ) : target ? (
              <>
                <Tx v="small" size={13 * s} color={t.sub}>{target.dueMs != null ? ct('Note {n} of {total}, on the click', { n: target.index + 1, total: target.total }) : ct('Note {n} of {total}', { n: target.index + 1, total: target.total })}</Tx>
                <Tx accessibilityLiveRegion="polite" v="bodyStrong" size={18 * s} color={t.ink}>{sayTutor(lang, target.words)}</Tx>
              </>
            ) : null}
          </View>
          <View accessibilityLiveRegion="polite" style={{ minHeight: 44, justifyContent: 'center' }}>
            {session.feedback && session.feedback.kind !== 'done' ? (
              <Tx v="body" size={16 * s} color={t.ink}>{`${session.feedback.kind === 'wrong' ? `${ct('Not that one.')} ` : ''}${sayTutor(lang, session.feedback.words)}`}</Tx>
            ) : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            <Stat s={s} label={ct('Accuracy')} value={pct(live?.accuracy ?? null)} />
            <Stat s={s} label={ct('Notes a minute')} value={rate(live?.speed ?? null)} />
            <Stat s={s} label={ct('Slips')} value={String(live?.slips ?? 0)} />
            {session.bpm ? <Stat s={s} label={ct('On the beat')} value={live?.onTime == null ? ct('none yet') : `${Math.round(live.onTime * 100)}%`} /> : null}
          </View>
        </>
      ) : null}

      {phase === 'done' && out ? (
        <>
          <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, gap: 6 }}>
            <Tx accessibilityRole="header" accessibilityLiveRegion="polite" v="heading" size={19 * s} color={t.ink}>
              {out.practice ? ct('Practice round finished') : out.verdict?.passed ? ct('Level {n} passed', { n: level.n }) : ct('Not passed yet: try once more')}
            </Tx>
            {out.verdict ? out.verdict.words.map((w, i) => <Tx key={i} v="body" size={16 * s} color={t.ink}>{sayTutor(lang, w)}</Tx>) : <Tx v="body" size={16 * s} color={t.ink}>{ct('Notes played right here come off your weak list. Notes missed stay on it.')}</Tx>}
            {out.newlyOpened && nextLevel ? <Tx v="bodyStrong" size={16 * s} color={t.ink}>{ct('Level {n} is open: {title}.', { n: nextLevel.n, title: ct(nextLevel.title) })}</Tx> : null}
          </View>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 14 }}>
            <Stat s={s} label={ct('Accuracy')} value={pct(out.r.accuracy)} />
            <Stat s={s} label={ct('Notes a minute')} value={rate(out.r.speed)} />
            <Stat s={s} label={ct('Notes right')} value={String(out.r.notes)} />
            <Stat s={s} label={ct('Slips')} value={String(out.r.slips)} />
            {out.r.onTime != null ? <Stat s={s} label={ct('On the beat')} value={`${Math.round(out.r.onTime * 100)}%`} /> : null}
            {out.r.avgMs != null ? <Stat s={s} label={ct('Time per note')} value={ct('{s} s', { s: (out.r.avgMs / 1000).toFixed(1) })} /> : null}
          </View>
          {out.r.weak.length ? (
            <View accessibilityRole="list" style={{ gap: 4 }}>
              <Tx accessibilityRole="header" v="bodyStrong" size={16 * s} color={t.ink}>{ct('Notes to work on')}</Tx>
              {out.r.weak.map((w) => (
                <Tx key={w.key} v="body" size={15 * s} color={t.ink}>{`${noteWord(lang, w.name)}: ${ct(w.why)}${w.wrong ? ` ${ct(w.wrong === 1 ? '({n} slip)' : '({n} slips)', { n: w.wrong })}` : ''}${w.avgMs != null && w.why !== 'missed' ? `, ${ct('{s} s a note', { s: (w.avgMs / 1000).toFixed(1) })}` : ''}`}</Tx>
              ))}
            </View>
          ) : null}
          {guide ? <FeedbackCard fb={out.fb} s={s} /> : null}
          {plan ? <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{ct('Next step: {text}', { text: `${say(plan.what)} ${say(plan.why)}` })}</P> : null}
          {plan && !out.practice && out.verdict?.passed && nextLevel && !planIsNext ? <Button title={ct('Next: level {n}, {title}', { n: nextLevel.n, title: ct(nextLevel.title) })} tone="ghost" icon="arrow-forward" onPress={() => router.replace(playRoute(nextLevel.id) as never)} /> : null}
          {out.practice && !canPractise ? <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{ct('Your weak list is clear for the levels up to this one.')}</P> : null}
          {!out.practice && canPractise ? <Button title={ct('Practise my weak notes')} tone="ghost" icon="barbell" onPress={() => router.replace(playRoute(level.id, true) as never)} /> : null}
          <Button title={ct('Back to the levels')} tone="ghost" icon="list" onPress={() => router.dismissTo(TUTOR_ROUTE as never)} />
        </>
      ) : null}
    </View>
  );

  return <PlayingScreen title={practice ? ct('Practise weak notes') : levelTitle} lit={lit} fingers={fingers} onDown={onDown} onUp={sound.up} follow dock={bar} page={phase}>{panel}</PlayingScreen>;
}
