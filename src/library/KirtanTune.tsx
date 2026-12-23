// Tune guide (feat_sing_guide), on the karaoke card of a kirtan recording that has line timings and a tune file: a thin
// strip under the lit line draws how the ragi's own notes rise and fall in that line, a marker shows where the
// recording is, and with Listen to me a dot shows the note you are singing. When you stop listening, it says how much
// of your singing was on the tune, line by line (src/library/singGuide.ts).
//
// Honest limits, said on screen too:
//  - The ragi's notes were measured by a computer from the separated voice (scripts/sing/sing-prep.ps1). Where the
//    instruments are loud they can be off, and where no clear note was found nothing is drawn.
//  - Your note is compared without the octave, and with a short allowance for a late voice.
//  - Nothing is recorded, kept or sent: each microphone buffer is turned into a note and dropped. Listening is off
//    while a take is being recorded (the take holds the microphone).
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Svg, { Circle, Line, Polyline } from 'react-native-svg';
import { MIN_TOUCH, typo, useTheme, radius } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trTuneFeedback } from '@/listen/words';
import { useListen } from '@/listen/PlayerProvider';
import { askMic, MicStream } from '@/harmonium/mic';
import { midiOfHz, type Pitch } from '@/harmonium/coach';
import { useTuneState } from './hooks';
import type { KirtanTimings } from './kirtansync';
import { bestCents, heightOf, matchTune, onTune, tuneFeedback, tuneResult, tuneScore, tuneShape, weakestLine, type SingerSample } from './singGuide';
import { addPractice } from './practiceLogStore';

const STRIP_H = 56;
const MAX_SAMPLES = 6000; // ten minutes at ten readings a second

class MicBoundary extends React.Component<{ onFail: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

type Mic = 'off' | 'asking' | 'on' | 'denied' | 'unavailable';

// log: keep the session in the practice log (feat_sing_log, this phone only).
export default function KirtanTune({ tm, current, now, recording = false, log = false }: { tm: KirtanTimings; current: number; now: number; recording?: boolean; log?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const small = (text: string, extra: object = {}) => <Text style={[typo('small', text), { color: t.onNavySub }, extra]}>{text}</Text>;
  const { phase, item, playFrom } = useListen();
  const { tune, state: tuneState } = useTuneState(tm.id, true);
  const matched = useMemo(() => matchTune(tm, tune), [tm, tune]);
  const [width, setWidth] = useState(0);
  const [mic, setMic] = useState<Mic>('off');
  const [singer, setSinger] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string[] | null>(null);
  const [practise, setPractise] = useState<number | null>(null); // the occurrence to practise again, after a session
  const samples = useRef<SingerSample[]>([]);
  const nowRef = useRef(now);
  nowRef.current = now;
  const playingRef = useRef(phase === 'playing');
  playingRef.current = phase === 'playing';

  // How the session went: shown, and kept in the practice log when that is on. Called by Stop listening and when a take
  // starts (the take needs the microphone), so a session is never dropped without its result.
  const micRef = useRef(mic);
  micRef.current = mic;
  const busyRef = useRef(recording);
  busyRef.current = recording;
  const tmIdRef = useRef(tm.id);
  tmIdRef.current = tm.id;
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  const endSession = () => {
    setMic('off'); setSinger(null);
    const r = tuneResult(tm, matched, samples.current);
    setFeedback(tuneFeedback(tm, r).map((f) => trTuneFeedback(ct, f)));
    setPractise(weakestLine(r)?.occurrence ?? null);
    if (log) addPractice({ at: Date.now(), trackId: tm.id, title: item?.title ?? '', kind: 'tune', lines: r.lines.length, score: tuneScore(r) });
    samples.current = [];
  };

  // A new track ends listening (its notes belong to the old one); a take starting ends it with its result.
  useEffect(() => { setMic('off'); setSinger(null); setFeedback(null); setPractise(null); samples.current = []; }, [tm.id]);
  useEffect(() => { if (recording && micRef.current === 'on') endSession(); }, [recording]); // eslint-disable-line react-hooks/exhaustive-deps
  // Leaving the karaoke card while listening keeps the session in the log too.
  const endRef = useRef(endSession);
  endRef.current = endSession;
  useEffect(() => () => { if (micRef.current === 'on') endRef.current(); }, []);

  const onPitch = useCallback((p: Pitch | null) => {
    const midi = p ? midiOfHz(p.hz) : null;
    setSinger(midi);
    if (playingRef.current && samples.current.length < MAX_SAMPLES) samples.current.push({ t: nowRef.current, midi });
  }, []);
  // The microphone failing part-way (a phone call, another app) still ends the session with its result.
  const fail = useCallback((why: 'denied' | 'unavailable') => { if (micRef.current === 'on') endRef.current(); setMic(why); }, []);
  const failSoft = useCallback(() => fail('unavailable'), [fail]);

  // No tune measured for this recording yet (the server said so): say it in one line, so the tool is never a mystery.
  // Nothing is shown while it loads, offline, or when the server answered badly, since nothing is known then.
  if (!tune) return tuneState === 'none' ? small(ct('Tune guide: not measured for this recording yet. The lines, turns, speed and recording all work.'), { marginTop: 14 }) : null;

  const start = async () => {
    setFeedback(null); setPractise(null); samples.current = [];
    setMic('asking');
    const id = tm.id;
    const a = await askMic();
    // While the answer was awaited a take may have started, the track changed or the card closed: then stay off.
    if (!alive.current || busyRef.current || tmIdRef.current !== id) { if (alive.current) setMic('off'); return; }
    setMic(a === 'granted' ? 'on' : a);
  };

  const seg = current >= 0 ? matched[current] : null;
  const shape = tuneShape(seg);
  const inLine = !!seg && now >= seg.start && now < seg.end;
  const xOf = (sec: number) => (seg && width ? ((sec - seg.start) / (seg.end - seg.start)) * width : 0);
  const yOf = (note: number) => (shape ? 4 + (1 - heightOf(note, shape.low, shape.high)) * (STRIP_H - 8) : STRIP_H / 2);
  // The ragi's line as one or more runs of points (a gap where no clear note was found).
  const runs: string[] = [];
  if (shape && seg && width) {
    let run: string[] = [];
    shape.points.forEach((v, i) => {
      if (v == null) { if (run.length > 1) runs.push(run.join(' ')); run = []; return; }
      run.push(`${xOf(seg.start + (i + 0.5) * 0.1).toFixed(1)},${yOf(v).toFixed(1)}`);
    });
    if (run.length > 1) runs.push(run.join(' '));
  }
  const cents = mic === 'on' && singer != null && inLine ? bestCents(seg, now, singer) : null;
  const near = cents != null && onTune(cents);

  const btn = (label: string, a11y: string, onPress: () => void, disabled = false) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled }}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
      <Text style={[typo('label', label), { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );
  const stripNote = ct(current < 0 ? 'The tune shows when a line is sung.' : 'No tune measured for this line.');
  const liveNote = phase !== 'playing' ? ct('Listening… the recording is paused; play it to sing along.')
    : cents == null ? ct(inLine ? 'Listening… sing with the ragi.' : 'Listening… waiting for the next line.')
    : ct(near ? 'On the tune.' : cents < 0 ? 'A little low.' : 'A little high.');
  const aboutNote = ct("The tune is measured by a computer from the ragi's own singing; it can be off where the instruments are loud. Your note counts in any octave. Use headphones so the microphone hears only you. Nothing is recorded.")
    + (tune.sa ? ct(" The ragi's resting note sounds like {sa} (a guess; set Sa by ear).", { sa: tune.sa }) : '');

  return (
    <View style={{ marginTop: 14 }}>
      <Text style={[typo('label', ct('Tune guide')), { color: t.onNavy, marginBottom: 6 }]}>{ct('Tune guide')}</Text>
      <View onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}
        accessible accessibilityLabel={shape ? `${ct("The ragi's tune for this line")}${cents != null ? `; ${ct(near ? 'you are on the tune' : cents < 0 ? 'you are below the tune' : 'you are above the tune')}` : ''}` : ct('No tune for this line')}
        style={{ height: STRIP_H, borderRadius: radius.chip, borderWidth: 1, borderColor: 'rgba(255,255,255,0.12)', overflow: 'hidden', justifyContent: 'center' }}>
        {shape && width ? (
          <Svg width={width} height={STRIP_H}>
            {runs.map((pts, i) => <Polyline key={i} points={pts} fill="none" stroke={t.accent} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />)}
            {inLine ? <Line x1={xOf(now)} y1={0} x2={xOf(now)} y2={STRIP_H} stroke={t.onNavySub} strokeWidth={1} /> : null}
            {cents != null && singer != null ? <Circle cx={xOf(now)} cy={yOf(singer)} r={7} fill={near ? t.accent : 'transparent'} stroke={t.onNavy} strokeWidth={2} /> : null}
          </Svg>
        ) : (
          small(stripNote, { paddingHorizontal: 10 })
        )}
      </View>
      {mic === 'on' ? (
        <Text style={[typo('small', liveNote), { color: t.onNavy, marginTop: 6 }]} accessibilityLiveRegion="polite">{liveNote}</Text>
      ) : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 }}>
        {mic === 'on'
          ? btn(ct('Stop listening'), ct('Stop listening and show how close to the tune you were'), endSession)
          : btn(ct('Listen to me'), ct("Listen to my singing and show my note against the ragi's tune"), start, recording || mic === 'asking')}
      </View>
      {mic === 'on' ? <MicBoundary onFail={failSoft}><MicStream onPitch={onPitch} onFail={fail} /></MicBoundary> : null}
      {recording ? small(ct('Listen to me is off while a take is recorded or played back.'), { marginTop: 6 }) : null}
      {mic === 'denied' ? small(ct("The microphone is not on. Press Listen to me to try again, or allow the microphone in the phone's settings. The guide line still shows."), { marginTop: 6 }) : null}
      {mic === 'unavailable' ? small(ct('The microphone could not be used here. The guide line still shows.'), { marginTop: 6 }) : null}
      {feedback ? feedback.map((f, i) => <Text key={i} style={[typo('small', f), { color: t.onNavy, marginTop: 6 }]} accessibilityLiveRegion="polite">{f}</Text>) : null}
      {practise != null && tm.sequence[practise] && mic !== 'on' ? (
        <View style={{ flexDirection: 'row', marginTop: 8 }}>
          {btn(ct('Play that line'), ct('Play the line to practise again from its start'), () => playFrom(Math.max(0, tm.sequence[practise].start - 0.4)), recording)}
        </View>
      ) : null}
      {small(aboutNote, { marginTop: 6 })}
    </View>
  );
}
