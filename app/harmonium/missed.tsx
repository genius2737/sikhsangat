import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Button, MIN_TOUCH, P, radius, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { drillTargets, finishWords, harmoniumScore, missedList, missLabel, noteName } from '@/harmonium/coach';
import { CoachLine, ListenToMe, Shabaash, useCoach, useMisses, usePulse } from '@/harmonium/coachUi';
import { HarmoniumGate } from '@/harmonium/components';
import { useCourse, useFeel, useHarmonium } from '@/harmonium/hooks';
import { MIDDLE_SA, offsetText, stepOpen } from '@/harmonium/logic';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';
import { big, useDemo } from '@/harmonium/tutor';

// Practice what I missed: the notes and steps that needed help in Start here, saved on this phone. A short round
// lights each missed note in turn (the most missed first); playing it right takes it a step off the list.
export default function MissedScreen() {
  return <HarmoniumGate><Missed /></HarmoniumGate>;
}

const SLOW_BPM = 40;
const same = (a: number, b: number, anyOctave: boolean) => (anyOctave ? (((a - b) % 12) + 12) % 12 === 0 : a === b);

function Missed() {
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

  const lit = demo.now?.length ? demo.now : want != null && !dim ? [want] : [];
  const size = (n: number) => ({ fontSize: big(x, n), lineHeight: big(x, Math.round(n * 1.4)) });
  return (
    <PlayingScreen title="Practice what I missed" lit={lit} onDown={onDown} onUp={sound.up}>
      <Text accessibilityRole="header" style={[type.display, { color: t.ink, fontSize: big(x, 28), lineHeight: big(x, 35) }]}>Practice what I missed</Text>
      <P style={{ ...size(16), marginTop: 6 }}>Notes that needed a hint in Start here are saved here, on this phone only. Play each one right and it comes off the list.</P>

      {!ready ? null : !round ? (
        list.notes.length || list.steps.length ? (
          <>
            {list.notes.length ? (
              <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 16 }}>
                <Text accessibilityRole="header" style={[type.heading, { color: t.ink }, size(19)]}>Notes</Text>
                {list.notes.map((n) => <Text key={n.key} style={[type.bodyStrong, { color: t.ink, marginTop: 6 }, size(17)]}>{missLabel(n.key, n.count)}</Text>)}
                <View style={{ marginTop: 12 }}><Button title="Practise these notes" icon="barbell" tone="accent" onPress={start} /></View>
              </View>
            ) : null}
            {list.steps.length ? (
              <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 16 }}>
                <Text accessibilityRole="header" style={[type.heading, { color: t.ink }, size(19)]}>Steps to try again</Text>
                {list.steps.map((s) => {
                  const idx = COURSE.findIndex((c) => c.id === s.id);
                  if (idx < 0 || !stepOpen(COURSE, state.steps, idx)) return null;
                  return (
                    <Pressable key={s.id} onPress={() => router.push(`/harmonium/step?id=${s.id}`)} accessibilityRole="button" accessibilityLabel={`Step ${idx + 1}, ${COURSE[idx].title}. Try it again.`}
                      style={{ minHeight: MIN_TOUCH + 8, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                      <Text style={[type.bodyStrong, { flex: 1, color: t.ink }, size(17)]}>{`Step ${idx + 1}: ${COURSE[idx].title}`}</Text>
                      <Icon name="chevron-forward" size={18} color={t.sub} />
                    </Pressable>
                  );
                })}
                <Text style={[type.small, { color: t.sub, fontSize: big(x, 13), marginTop: 4 }]}>A step leaves this list when you play it through with no slips.</Text>
              </View>
            ) : null}
            {confirm ? (
              <View style={{ gap: 8, marginTop: 12 }}>
                <P style={size(15)}>Clear this list? Your Start here progress is kept.</P>
                <View style={{ flexDirection: 'row', gap: 10 }}>
                  <Button title="Clear" onPress={() => { clear(); setConfirm(false); }} style={{ flex: 1 }} />
                  <Button title="Keep it" tone="ghost" onPress={() => setConfirm(false)} style={{ flex: 1 }} />
                </View>
              </View>
            ) : (
              <Pressable onPress={() => setConfirm(true)} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 8, justifyContent: 'center', marginTop: 8 }}>
                <Text style={[type.body, { color: t.sub, fontSize: big(x, 15) }]}>Clear this list</Text>
              </Pressable>
            )}
          </>
        ) : (
          <View style={{ marginTop: 20, alignItems: 'center' }}>
            <LearnPhatti style={{ maxWidth: 160, marginBottom: 12 }} />
            <Text accessibilityRole="header" style={[type.heading, { color: t.ink, textAlign: 'center' }, size(19)]}>Nothing to practise right now.</Text>
            <P style={{ ...size(16), marginTop: 4, textAlign: 'center' }}>When a note needs a hint in Start here, it is saved here so you can come back to it.</P>
            <View style={{ marginTop: 10 }}><Button title="Back" icon="arrow-back" tone="ghost" onPress={() => router.back()} /></View>
          </View>
        )
      ) : done ? (
        <View style={{ backgroundColor: t.mint, borderRadius: radius.card, padding: 16, marginTop: 12 }}>
          <Text style={[type.heading, { color: t.ink }, size(21)]}>{finishWords(coach.slips)}</Text>
          <Shabaash x={x} />
          <P style={{ ...size(16), marginTop: 6 }}>{harmoniumScore(round?.length ?? 0, coach.slips).words}</P>
          <View style={{ gap: 10, marginTop: 12 }}>
            {list.notes.length ? <Button title="Practise again" icon="refresh" onPress={start} /> : null}
            <Button title="Back to the list" icon="list" tone="ghost" onPress={() => { demo.stop(); setRound(null); }} />
          </View>
        </View>
      ) : (
        <>
          <View style={{ borderTopWidth: 1, borderTopColor: t.line, paddingTop: 12, marginTop: 16 }}>
            <Text style={[type.small, { color: t.sub, fontSize: big(x, 14) }]}>{`Note ${i + 1} of ${round.length}`}</Text>
            <Text style={[type.title, { color: t.ink, marginTop: 4 }, size(26)]}>{want != null ? `Play ${noteName(want)}: the glowing key` : ''}</Text>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <Button title={demo.playing ? 'Playing...' : 'Hear it'} icon="volume-high" tone="ghost" onPress={() => want != null && slowly(want)} style={{ flex: 1 }} />
              <Button title="Stop" icon="close" tone="ghost" onPress={() => { demo.stop(); setRound(null); }} style={{ flex: 1 }} />
            </View>
            <CoachLine say={coach.say} showMe={!!coach.help?.showMe || showing} onShowMe={showMe} showing={showing} x={x} />
          </View>
          {want != null ? <ListenToMe target={want} shift={state.settings.shift} paused={demo.playing} onHeard={hit} x={x} /> : null}
        </>
      )}
    </PlayingScreen>
  );
}
