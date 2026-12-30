// Sing after the ragi (feat_sing_turns), on the karaoke card of a kirtan recording that has line timings: the ragi
// sings one line, the recording pauses, the same line shows with "Your turn" for as long as the ragi took (and a
// moment more), then the recording goes on to the next sung line. This is how the sangat answers each line in a
// Gurdwara. Only this recording's own line timings are used (src/library/singGuide.ts); nothing is recorded.
// It seeks and pauses the track, so it is off while a take is being recorded (a pause would end the take).
// The listener stays in charge: moving the recording to another place while the ragi sings ends the turns, and pressing
// play during your turn goes on to the next line, as Next does.
import React, { useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { GURMUKHI_LINE, MIN_TOUCH, fonts, typo, useTheme, radius } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useListen } from '@/listen/PlayerProvider';
import { lineText, type KirtanTimings } from './kirtansync';
import { firstTurn, movedAway, nextTurn, ragiDone, turnSeconds, turnStart } from './singGuide';
import { joinClosingMarks, keepMark } from '@/reader/closing';
import { addPractice } from './practiceLogStore';

type Turn = { i: number; who: 'ragi' | 'you'; until: number };

// log: keep the session in the practice log (feat_sing_log, this phone only).
export default function KirtanTurns({ tm, current, now, recording = false, log = false }: { tm: KirtanTimings; current: number; now: number; recording?: boolean; log?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const { playFrom, pause, phase, item, speed } = useListen();
  const [turn, setTurn] = useState<Turn | null>(null);
  const [left, setLeft] = useState(0);
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  // After a seek the clock still shows the old time for a moment; the ragi's line only counts as over once the clock
  // has been seen inside it, so Again never pauses at once.
  const seenInLine = useRef(false);
  // During your turn the recording is paused; a play pressed after that pause means "go on".
  const seenPaused = useRef(false);
  // Lines you had a turn on in this session, for the practice log.
  const sung = useRef(0);
  // The track the lines were sung on, so a session ended by a track change is logged on the right track.
  const on = useRef({ id: tm.id, title: item?.title ?? '', log });
  const keep = () => {
    const o = on.current;
    if (o.log && sung.current > 0) addPractice({ at: Date.now(), trackId: o.id, title: o.title, kind: 'turns', lines: sung.current, score: null });
    sung.current = 0;
  };
  const finish = () => { keep(); setTurn(null); };

  // A new track, a take starting or being heard back, or leaving the card ends the turns, keeping what was sung.
  useEffect(() => { keep(); setTurn(null); on.current = { id: tm.id, title: item?.title ?? '', log }; }, [tm.id, item?.key]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { on.current.log = log; }, [log]);
  useEffect(() => { if (recording) finish(); }, [recording]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => keep(), []); // eslint-disable-line react-hooks/exhaustive-deps

  // playFrom seeks and plays in one step, so a turn never toggles a track that is still loading into a pause.
  const ragiSings = (i: number) => { seenInLine.current = false; playFrom(turnStart(tm, i)); setTurn({ i, who: 'ragi', until: 0 }); };
  const goOn = (i: number) => { sung.current++; const n = nextTurn(tm, i); if (n == null) finish(); else ragiSings(n); };

  // The ragi's line is over: pause and give the singer their turn.
  useEffect(() => {
    if (!turn || turn.who !== 'ragi') return;
    if (seenInLine.current && movedAway(tm, turn.i, now)) { finish(); return; }
    if (!ragiDone(tm, turn.i, now)) { if (now >= turnStart(tm, turn.i) - 0.05) seenInLine.current = true; return; }
    if (!seenInLine.current) return;
    seenPaused.current = false;
    pause();
    setTurn({ i: turn.i, who: 'you', until: Date.now() + Math.ceil(turnSeconds(tm, turn.i) / (speed || 1)) * 1000 }); // a slower line gets a longer turn
  }, [now, turn]); // eslint-disable-line react-hooks/exhaustive-deps

  // Your turn counts down, then the next line plays (or the turns end after the last line).
  useEffect(() => {
    if (!turn || turn.who !== 'you') return;
    const tick = () => {
      const ms = turn.until - Date.now();
      setLeft(Math.max(0, Math.ceil(ms / 1000)));
      if (ms > 0) return;
      goOn(turn.i);
    };
    tick();
    const timer = setInterval(tick, 250);
    return () => clearInterval(timer);
  }, [turn]); // eslint-disable-line react-hooks/exhaustive-deps

  // Your turn: the recording pauses; play pressed after that goes on to the next line.
  useEffect(() => {
    if (!turn || turn.who !== 'you') return;
    if (phase !== 'playing') { seenPaused.current = true; return; }
    if (seenPaused.current) goOn(turn.i);
  }, [phase, turn]); // eslint-disable-line react-hooks/exhaustive-deps

  const btn = (label: string, a11y: string, onPress: () => void, disabled = false) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled }}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('label', label), { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );
  const small = (text: string, color = t.onNavySub) => <Text style={[typo('small', text), { color }]}>{text}</Text>;

  const where = turn ? (turn.who === 'ragi' ? ct('Line {n} of {total}: listen to the ragi.', { n: turn.i + 1, total: tm.sequence.length })
    : ct('Line {n} of {total}: your turn, {s} s.', { n: turn.i + 1, total: tm.sequence.length, s: left })) : '';
  const begin = () => { const i = firstTurn(tm, current, now); if (i != null) ragiSings(i); };
  const canBegin = !recording && firstTurn(tm, current, now) != null;

  return (
    <View style={{ marginTop: 14 }}>
      <Text style={[typo('label', ct('Sing after the ragi')), { color: t.onNavy, marginBottom: 6 }]}>{ct('Sing after the ragi')}</Text>
      {turn ? (
        <View style={{ gap: 8 }}>
          <Text style={[typo('small', where), { color: t.onNavySub }]} accessibilityLiveRegion="polite">{where}</Text>
          {phase === 'error' ? small(ct('The recording stopped playing. Press Stop, then play the recording again to start the turns once more.')) : null}
          {turn.who === 'you' ? (
            <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 24, lineHeight: GURMUKHI_LINE(24), color: t.accent }}>{keepMark(joinClosingMarks(lineText(tm, turn.i)))}</Text>
          ) : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {btn(ct('Again'), ct('Hear the ragi sing this line again'), () => ragiSings(turn.i))}
            {btn(ct('Next'), ct('Go on to the next sung line'), () => { if (turn.who === 'you') goOn(turn.i); else { const n = nextTurn(tm, turn.i); if (n == null) finish(); else ragiSings(n); } })}
            {btn(ct('Stop'), ct('Stop singing after the ragi'), () => { if (turn.who === 'you') sung.current++; finish(); })}
          </View>
        </View>
      ) : (
        <View style={{ gap: 6 }}>
          {small(ct('The ragi sings a line, the recording waits while you sing it back, then the next line plays.'))}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {btn(ct('Start turns'), ct('Start singing each line after the ragi'), begin, !canBegin)}
          </View>
          {recording ? small(ct('Turns are off while a take is recorded or played back.')) : null}
        </View>
      )}
    </View>
  );
}
