import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GText, P, Pill, radius, Screen, type, useTheme } from '@/ui';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useLook } from '@/learn/hooks';
import * as audio from '@/harmonium/audio';
import { Bellows, DroneControls, HarmoniumGate, NotationView, TaalGuide } from '@/harmonium/components';
import { useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import { beatMs, clampBpm, Match, matchPassed, midiOf, Piece, pieceMessage, press, schedule, START_MATCH, stepsOf, taalOf } from '@/harmonium/logic';
import { useShabads } from '@/harmonium/useShabads';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { chapterName } from '@/devnotes/logic';
import { shabadPiece } from '@/harmonium/shabads';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';

type Mode = 'wait' | 'slow' | 'listen';

export default function PlayScreen() {
  return <HarmoniumGate><Play /></HarmoniumGate>;
}

// A piece is an exercise or melody from the admin lists, or a line of a shabad (feat_harmonium_shabads, id shabad:...).
type PlayablePiece = Piece & { shabadId?: string; gur?: string[] };
function Play() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useHarmoniumData();
  const shabads = useShabads();
  const isShabad = String(id || '').startsWith('shabad:');
  const piece: PlayablePiece | null | undefined = useMemo(() => (isShabad ? shabadPiece(shabads.lessons, String(id)) : data.pieces.find((p) => p.id === id)), [isShabad, shabads.lessons, data.pieces, id]);
  if (!piece) {
    return (
      <Screen wide>
        <Stack.Screen options={{ title: 'Practice' }} />
        {isShabad && shabads.state === 'loading' ? <StateNote kind="loading" body="Opening the shabad" /> : <StateNote art={LearnPhatti} body="This piece is not available." />}
      </Screen>
    );
  }
  return <PlayPiece key={piece.id} piece={piece} />;
}

function PlayPiece({ piece }: { piece: PlayablePiece }) {
  const hideDev = useHideDevNotes(); // chapter codes (H11) read as words on release
  const t = useTheme();
  const data = useHarmoniumData();
  const { state, played } = useHarmonium();
  const { x, f } = useFeel();
  const look = useLook(x);
  const sound = useKeySound();
  const steps = useMemo(() => stepsOf(piece.parsed.events), [piece]);
  const slowBpm = clampBpm(Math.round(piece.bpm * 0.75));
  const [mode, setMode] = useState<Mode>('wait');
  const [match, setMatch] = useState<Match>(START_MATCH);
  const m = useRef(match);
  const [demo, setDemo] = useState<{ i: number; keys: number[] } | null>(null);
  const [timing, setTiming] = useState<{ bpm: number; startMs: number } | null>(null);
  const [countIn, setCountIn] = useState(0);
  const [beat, setBeat] = useState(-1);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const demoNotes = useRef(new Set<number>());
  const saved = useRef(false);
  const s = x.textScale;
  const tl = taalOf(piece.taal);

  const clearTimers = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    for (const n of demoNotes.current) audio.noteOff(n);
    demoNotes.current.clear();
  }, []);
  useEffect(() => clearTimers, [clearTimers]);

  const restart = useCallback((next: Mode = mode) => {
    clearTimers();
    m.current = START_MATCH; setMatch(START_MATCH);
    setDemo(null); setTiming(null); setCountIn(0); setBeat(-1);
    saved.current = false;
    setMode(next);
  }, [clearTimers, mode]);

  // Listen: the app plays the piece and the light shows each key (follow the light).
  const listen = useCallback(() => {
    restart('listen');
    const sch = schedule(piece.parsed.events, piece.bpm);
    const lead = 300;
    sch.forEach((ev, i) => {
      timers.current.push(setTimeout(() => {
        setDemo({ i, keys: ev.keys });
        for (const k of ev.keys) { const n = midiOf(k, state.settings.shift); demoNotes.current.add(n); audio.noteOn(n, sound.level.current); }
      }, lead + ev.start));
      timers.current.push(setTimeout(() => {
        for (const k of ev.keys) { const n = midiOf(k, state.settings.shift); demoNotes.current.delete(n); audio.noteOff(n); }
      }, lead + ev.start + ev.dur * 0.9));
    });
    const end = sch.length ? sch[sch.length - 1].start + sch[sch.length - 1].dur : 0;
    timers.current.push(setTimeout(() => { setDemo(null); setMode('wait'); }, lead + end + 400));
  }, [piece, restart, state.settings.shift, sound.level]);

  // Slow: four clicks to count in, then the beat keeps going while you play along.
  const slow = useCallback(() => {
    restart('slow');
    const b = beatMs(slowBpm), t0 = Date.now() + 400, start = t0 + 4 * b;
    for (let i = 0; i < 4; i++) timers.current.push(setTimeout(() => { audio.click(i === 0); setCountIn(4 - i); }, t0 + i * b - Date.now()));
    const total = Math.ceil(piece.parsed.beats) + 4;
    for (let i = 0; i < total; i++) {
      timers.current.push(setTimeout(() => {
        const n = tl ? i % tl.beats : i % 4;
        audio.click(n === 0, 0.6);
        setCountIn(0); setBeat(n);
      }, start + i * b - Date.now()));
    }
    timers.current.push(setTimeout(() => setBeat(-1), start + total * b - Date.now()));
    setTiming({ bpm: slowBpm, startMs: start });
  }, [restart, slowBpm, piece, tl]);

  const onDown = useCallback((k: number) => {
    sound.down(k);
    if (mode === 'listen' || m.current.done) return;
    const next = press(steps, m.current, k, Date.now(), { anyOctave: f.anyOctave, timing: mode === 'slow' && timing ? timing : undefined });
    if (next === m.current) return;
    m.current = next;
    setMatch(next);
    if (next.done && !saved.current) {
      saved.current = true;
      played(piece, matchPassed(next, steps), next.timed ? next.onTime / next.timed : 1);
    }
  }, [sound, mode, steps, f.anyOctave, timing, played, piece]);

  const lit = mode === 'listen' ? demo?.keys ?? [] : match.done ? [] : steps[match.i]?.keys ?? [];
  const at = mode === 'listen' ? demo?.i ?? -1 : match.i;
  const passed = matchPassed(match, steps);
  const ps = state.pieces[piece.id];
  const modes: { id: Mode; label: string }[] = [
    { id: 'listen', label: 'Listen' }, { id: 'wait', label: 'Waiting' }, ...(f.slowMode ? [{ id: 'slow' as Mode, label: 'Slow' }] : []),
  ];
  const lesson = data.lessons.find((l) => l.code === piece.lesson);

  return (
    <PlayingScreen title={piece.title} lit={lit} onDown={onDown} onUp={sound.up}>
      <Text style={[type.title, { color: t.ink, fontSize: 22 * Math.min(s, 1.3), lineHeight: 28 * Math.min(s, 1.3) }]}>{piece.title}</Text>
      {piece.gur ? piece.gur.map((g, i) => <GText key={i} size={19 * Math.min(s, 1.3)}>{g}</GText>) : null}
      {piece.about ? <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>{piece.about}</P> : null}
      <Text style={[type.small, { color: look.sub, fontSize: 13 * s, marginBottom: 8 }]}>
        {[piece.lesson, tl ? `${tl.name} (${tl.beats} beats)` : null, `${piece.bpm} beats/min`, ps?.passed ? 'played through' : null].filter(Boolean).join(' · ')}
      </Text>

      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        {modes.map((md) => (
          <Pill key={md.id} label={md.label} active={mode === md.id} accessibilityLabel={`${md.label} mode`}
            onPress={() => (md.id === 'listen' ? listen() : md.id === 'slow' ? slow() : restart('wait'))} />
        ))}
      </View>
      <Text style={[type.small, { color: look.sub, fontSize: 13 * s, lineHeight: 18 * s, marginBottom: 10 }]}>
        {mode === 'listen' ? 'Watch the light and listen. Then play it yourself.'
          : mode === 'slow' ? (countIn ? `Get ready: ${countIn}` : `Play along with the beat at ${slowBpm} beats a minute. Half a beat early or late is fine.`)
          : 'The light shows the next key and waits for you.'}
      </Text>

      <NotationView events={piece.parsed.events} at={at} x={x} />
      {mode === 'slow' && tl ? <TaalGuide id={tl.id} beat={beat} x={x} /> : null}

      {match.done ? (
        <View style={{ backgroundColor: passed ? t.mint : t.sand, borderRadius: radius.card, padding: 16, marginTop: 14 }}>
          <Text style={[type.heading, { color: t.ink, fontSize: 18 * Math.min(s, 1.3) }]}>{pieceMessage(x.age, match, steps)}</Text>
          {match.timed ? <P style={{ fontSize: 15 * s }}>{`${match.onTime} of ${match.timed} notes near the beat.`}</P> : null}
          <View style={{ gap: 10, marginTop: 8 }}>
            <Button title="Play again" icon="refresh" onPress={() => (mode === 'slow' ? slow() : restart('wait'))} />
            {lesson ? <Button title={`Back to ${chapterName(lesson.code, hideDev)}`} tone="ghost" onPress={() => router.back()} /> : null}
            {piece.shabadId ? <Button title="Back to the shabad" tone="ghost" onPress={() => router.back()} /> : null}
          </View>
        </View>
      ) : (
        <Text accessibilityLiveRegion="polite" style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s, marginTop: 12 }]}>
          {mode === 'listen' ? '' : `${match.i} of ${steps.length} notes played`}
        </Text>
      )}

      <Bellows x={x} allowPump={f.pump} onLevel={sound.setLevel} />
      {lesson?.tools.includes('drone') || piece.shabadId ? <DroneControls x={x} /> : null}
    </PlayingScreen>
  );
}
