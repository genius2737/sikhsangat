import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, MIN_TOUCH, P, radius, type, typo, hasGurmukhi, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { useLesson } from '@/harmonium/useLesson';
import { useHarmSay, useSur } from '@/harmonium/useSay';
import { drillTargets, finishWords, harmoniumScore, missedList, missLabel, noteName } from '@/harmonium/coach';
import { CoachLine, ListenToMe, Shabaash, useCoach, useMisses, usePulse } from '@/harmonium/coachUi';
import { HarmoniumGate } from '@/harmonium/components';
import { useCourse, useFeel, useHarmonium } from '@/harmonium/hooks';
import { MIDDLE_SA, offsetText, stepOpen } from '@/harmonium/logic';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';
import { StepBar } from '@/harmonium/StepBar';
import { big, useDemo } from '@/harmonium/tutor';
import { backOr } from '@/learn/wayOn';

// Practice what I missed: the notes and steps that needed help in Start here, saved on this phone. A short round
// lights each missed note in turn (the most missed first); playing it right takes it a step off the list.
export default function MissedScreen() {
  return <HarmoniumGate><Missed /></HarmoniumGate>;
}

const SLOW_BPM = 40;
const same = (a: number, b: number, anyOctave: boolean) => (anyOctave ? (((a - b) % 12) + 12) % 12 === 0 : a === b);

function Missed() {
  const ct = useChrome();
  const say = useHarmSay();
  const sur = useSur();
  const L = useLesson();
  const t = useTheme();
  const { x, f } = useFeel();
  const { state } = useHarmonium();
  const { course: COURSE } = useCourse();
  const { log, ready, fixed, clear } = useMisses();
  const sound = useKeySound();
  const demo = useDemo();
  const coach = useCoach(null);
  const [round, setRound] = useState<number[] | null>(null);
  const [i, setI] = useState(0);
  const at = useRef(0);
  const [showing, setShowing] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const dim = usePulse(!!coach.help?.highlight);
  const list = missedList(log);
  const want = round && i < round.length ? round[i] : null;
  const done = !!round && i >= round.length;

  const start = () => { demo.stop(); coach.reset(); at.current = 0; setI(0); setShowing(false); setRound(drillTargets(log)); };
  const slowly = useCallback((k: number) => demo.play(offsetText(k - MIDDLE_SA) + ':2', SLOW_BPM), [demo]);
  const hit = useCallback((k: number) => {
    if (!round || at.current >= round.length) return;
    const w = round[at.current];
    if (same(k, w, f.anyOctave)) {
      fixed(w); coach.hit();
      at.current++; setI(at.current);
    } else if (coach.miss(w, k).replaySlow) slowly(w);
  }, [round, f.anyOctave, fixed, coach, slowly]);
  const onDown = useCallback((k: number) => { sound.down(k); hit(k); }, [sound, hit]);
  const showMe = () => { if (want == null || showing) return; setShowing(true); slowly(want); };
  useEffect(() => { if (showing && !demo.playing) { setShowing(false); coach.retry(); } }, [showing, demo.playing, coach]);

  // The one thing to press: start with the list, and go again or back to it after a round. During a round it is the keys.
  const toList = { title: ct('Back to the list'), icon: 'list' as const, onPress: () => { demo.stop(); setRound(null); } };
  const bar = !ready ? null
    : !round ? (list.notes.length ? <StepBar x={x} right={{ title: ct('Practise these notes'), icon: 'barbell', onPress: start }} /> : null)
    : !done ? null
    : list.notes.length ? <StepBar x={x} left={toList} right={{ title: ct('Practise again'), icon: 'refresh', onPress: start }} /> : <StepBar x={x} right={toList} />;
  const lit = demo.now?.length ? demo.now : want != null && !dim ? [want] : [];
  // Line height follows the script of the words shown: at least 1.9 for Gurmukhi, 1.7 for Devanagari, 1.4 for English.
  const scoreLine = say(harmoniumScore(round?.length ?? 0, coach.slips).words);
  const size = (n: number, text?: string) => ({ fontSize: big(x, n), lineHeight: big(x, Math.round(n * (hasGurmukhi(text) ? 1.9 : text && /[\u0900-\u097F]/.test(text) ? 1.7 : 1.4))) });
  return (
    <PlayingScreen title={ct('Practice what I missed')} lit={lit} onDown={onDown} onUp={sound.up} follow={!round} dock={bar} page={!round ? 'list' : done ? 'done' : 'round'}>
      {round ? null : <>
      <Text accessibilityRole="header" style={[typo('display', ct('Practice what I missed'), big(x, 28)), { color: t.ink }]}>{ct('Practice what I missed')}</Text>
      <P style={{ ...size(16, ct('Notes that needed a hint in Start here are saved here, on this phone unless you save online. Play each one right and it comes off the list.')), marginTop: 6 }}>{ct('Notes that needed a hint in Start here are saved here, on this phone unless you save online. Play each one right and it comes off the list.')}</P>
      </>}

      {!ready ? null : !round ? (
        list.notes.length || list.steps.length ? (
          <>
            {list.notes.length ? (
              <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 16 }}>
                <Text accessibilityRole="header" style={[typo('heading', ct('Notes'), big(x, 19)), { color: t.ink }]}>{ct('Notes')}</Text>
                {list.notes.map((n) => <Text key={n.key} style={[typo('bodyStrong', say(missLabel(n.key, n.count)), big(x, 17)), { color: t.ink, marginTop: 6 }]}>{say(missLabel(n.key, n.count))}</Text>)}
              </View>
            ) : null}
            {list.steps.length ? (
              <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 16 }}>
                <Text accessibilityRole="header" style={[typo('heading', ct('Steps to try again'), big(x, 19)), { color: t.ink }]}>{ct('Steps to try again')}</Text>
                {list.steps.map((s) => {
                  const idx = COURSE.findIndex((c) => c.id === s.id);
                  if (idx < 0 || !stepOpen(COURSE, state.steps, idx)) return null;
                  return (
                    <Pressable key={s.id} onPress={() => router.push(`/harmonium/step?id=${s.id}`)} accessibilityRole="button" accessibilityLabel={ct('Step {n}, {title}. Try it again.', { n: idx + 1, title: L.line(COURSE[idx].title) })}
                      style={{ minHeight: MIN_TOUCH + 8, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Text style={[typo('bodyStrong', ct('Step {n}: {title}', { n: '', title: '' }), big(x, 17)), { flex: 1, color: t.ink }]}>{ct('Step {n}: {title}', { n: idx + 1, title: L.line(COURSE[idx].title) })}</Text>
                      <Icon name="chevron-forward" size={18} color={t.sub} />
                    </Pressable>
                  );
                })}
                <Text style={[typo('small', ct('A step leaves this list when you play it through with no slips.'), big(x, 13)), { color: t.sub, marginTop: 4 }]}>{ct('A step leaves this list when you play it through with no slips.')}</Text>
              </View>
            ) : null}
            {confirm ? (
              <View style={{ gap: 8, marginTop: 12 }}>
                <P style={size(15, ct('Clear this list? Your Start here progress is kept.'))}>{ct('Clear this list? Your Start here progress is kept.')}</P>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button title={ct('Clear')} onPress={() => { clear(); setConfirm(false); }} style={{ flex: 1 }} />
                  <Button title={ct('Keep it')} tone="ghost" onPress={() => setConfirm(false)} style={{ flex: 1 }} />
                </View>
              </View>
            ) : (
              <Pressable onPress={() => setConfirm(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 8, justifyContent: 'center', marginTop: 8 }}>
                <Text style={[typo('body', ct('Clear this list'), big(x, 15)), { color: t.sub }]}>{ct('Clear this list')}</Text>
              </Pressable>
            )}
          </>
        ) : (
          <View style={{ marginTop: 20, alignItems: 'center' }}>
            <LearnPhatti style={{ maxWidth: 160, marginBottom: 12 }} />
            <Text accessibilityRole="header" style={[typo('heading', ct('Nothing to practise right now.'), big(x, 19)), { color: t.ink, textAlign: 'center' }]}>{ct('Nothing to practise right now.')}</Text>
            <P style={{ ...size(16, ct('When a note needs a hint in Start here, it is saved here so you can come back to it.')), marginTop: 4, textAlign: 'center' }}>{ct('When a note needs a hint in Start here, it is saved here so you can come back to it.')}</P>
            <View style={{ marginTop: 10 }}><Button title={ct('Back')} icon="arrow-back" tone="ghost" onPress={() => backOr('/harmonium')} /></View>
          </View>
        )
      ) : done ? (
        <View style={{ backgroundColor: t.mint, borderRadius: radius.card, padding: 16, marginTop: 12 }}>
          <Text style={[typo('heading', say(finishWords(coach.slips)), big(x, 21)), { color: t.ink }]}>{say(finishWords(coach.slips))}</Text>
          <Shabaash x={x} />
          <P style={{ ...size(16, scoreLine), marginTop: 6 }}>{scoreLine}</P>
        </View>
      ) : (
        <>
          <View>
            <Text style={[typo('small', ct('Note {n} of {total}', { n: '', total: '' }), big(x, 14)), { color: t.sub }]}>{ct('Note {n} of {total}', { n: i + 1, total: round.length })}</Text>
            <Text style={[typo('title', ct('Play {name}: the glowing key', { name: '' }), big(x, 26)), { color: t.ink, marginTop: 4 }]}>{want != null ? ct('Play {name}: the glowing key', { name: sur(noteName(want)) }) : ''}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <Button title={demo.playing ? ct('Playing...') : ct('Hear it')} icon="volume-high" tone="ghost" onPress={() => want != null && slowly(want)} style={{ flex: 1 }} />
              <Button title={ct('Stop')} icon="close" tone="ghost" onPress={() => { demo.stop(); setRound(null); }} style={{ flex: 1 }} />
            </View>
            <CoachLine say={coach.say} showMe={!!coach.help?.showMe || showing} onShowMe={showMe} showing={showing} x={x} />
          </View>
          {want != null ? <ListenToMe target={want} shift={state.settings.shift} paused={demo.playing} onHeard={hit} x={x} /> : null}
        </>
      )}
    </PlayingScreen>
  );
}
