import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GText, P, Pill, radius, Screen, type, typo, useTheme } from '@/ui';
import { Para, Words } from '@/harmonium/Words';
import { useChrome } from '@/chrome/useChrome';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useLook } from '@/learn/hooks';
import * as audio from '@/harmonium/audio';
import { Bellows, DroneControls, HarmoniumGate, NotationView, TaalGuide } from '@/harmonium/components';
import { useFeel, useHarmonium, useHarmoniumData } from '@/harmonium/hooks';
import { beatMs, clampBpm, Match, matchPassed, midiOf, Piece, pieceMessage, press, schedule, START_MATCH, stepsOf, swaraName, taalOf, toPressFirst } from '@/harmonium/logic';
import { alankarFingers, demoPlan, fingerFor, heardBpm } from '@/harmonium/guided';
import { useHarmSay, useSur } from '@/harmonium/useSay';
import { useGuided, useGuidedText } from '@/harmonium/guidedStore';
import { FingerNote, FingerToggle, GuidedKeyOptions, SpeedControl } from '@/harmonium/GuidedUi';
import { useShabads } from '@/harmonium/useShabads';
import { ShabadWait } from '@/harmonium/ShabadWait';
import { useLesson } from '@/harmonium/useLesson';
import { linePieceId, shabadPiece, wholePieceId } from '@/harmonium/shabads';
import { nextPiece } from '@/harmonium/path';
import { StepBar } from '@/harmonium/StepBar';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';
import { TutorTip } from '@/harmhome/HomePanel';
import { backOr, HarmoniumButton } from '@/learn/wayOn';

type Mode = 'wait' | 'slow' | 'listen';

export default function PlayScreen() {
  return <HarmoniumGate><Play /></HarmoniumGate>;
}

// A piece is an exercise or melody from the admin lists, or a line of a shabad (feat_harmonium_shabads, id shabad:...).
type PlayablePiece = Piece & { shabadId?: string; gur?: string[]; ang?: { lo: number; hi: number } | null };
function Play() {
  const ct = useChrome();
  const { id } = useLocalSearchParams<{ id: string }>();
  const data = useHarmoniumData();
  const shabads = useShabads();
  const isShabad = String(id || '').startsWith('shabad:');
  const piece: PlayablePiece | null | undefined = useMemo(() => (isShabad ? shabadPiece(shabads.lessons, String(id)) : data.pieces.find((p) => p.id === id)), [isShabad, shabads.lessons, data.pieces, id]);
  if (!piece) {
    return (
      <Screen>
        <Stack.Screen options={{ title: ct('Practice') }} />
        {isShabad && shabads.state !== 'ready' && shabads.state !== 'off' ? <ShabadWait shabads={shabads} /> : <StateNote art={LearnPhatti} body={ct('This piece is not available.')}><HarmoniumButton /></StateNote>}
      </Screen>
    );
  }
  return <PlayPiece key={piece.id} piece={piece} />;
}

function PlayPiece({ piece }: { piece: PlayablePiece }) {
  const ct = useChrome();
  const L = useLesson(); // the piece's own words in the app language; chapter codes (H11) read as words on release
  const sur = useSur();
  const t = useTheme();
  const data = useHarmoniumData();
  const { state, played } = useHarmonium();
  const { x, f } = useFeel();
  const look = useLook(x);
  const sound = useKeySound();
  const steps = useMemo(() => stepsOf(piece.parsed.events), [piece]);
  const slowBpm = clampBpm(Math.round(piece.bpm * 0.75));
  const guided = useGuided(), tr = useGuidedText();
  const say = useHarmSay();
  const gOn = guided.on, speed = guided.prefs.speed;
  const [mode, setMode] = useState<Mode>('wait');
  const after = useRef<'wait' | 'slow'>('wait'); // feat_harm_guided: what the learner does after the demo
  const [turn, setTurn] = useState(false); // the demo has ended and it is the learner's turn
  const [match, setMatch] = useState<Match>(START_MATCH);
  const m = useRef(match);
  const [demo, setDemo] = useState<{ i: number; keys: number[] } | null>(null);
  const [timing, setTiming] = useState<{ bpm: number; startMs: number; speed?: number } | null>(null);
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
    setDemo(null); setTiming(null); setCountIn(0); setBeat(-1); setTurn(false);
    saved.current = false;
    setMode(next);
  }, [clearTimers, mode]);

  // Another app in front: the demo and the clicks stop, and the piece waits from its start.
  const modeNow = useRef(mode);
  modeNow.current = mode;
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active' && modeNow.current !== 'wait' && !m.current.done) restart('wait'); });
    return () => sub.remove();
  }, [restart]);

  // Listen: the app plays the piece and the light shows each key (follow the light).
  const listen = useCallback((sp = speed) => {
    restart('listen');
    if (gOn) {
      // Demo (feat_harm_guided): the app plays the whole piece at the chosen speed, then it is the learner's turn.
      const plan = demoPlan(piece.parsed.events, piece.bpm, sp);
      for (const it of plan.items) {
        timers.current.push(setTimeout(() => {
          setDemo({ i: it.i, keys: it.keys });
          for (const k of it.keys) { const n = midiOf(k, state.settings.shift); demoNotes.current.add(n); audio.noteOn(n, sound.level.current); }
        }, it.at));
        timers.current.push(setTimeout(() => {
          for (const k of it.keys) { const n = midiOf(k, state.settings.shift); demoNotes.current.delete(n); audio.noteOff(n); }
        }, it.end));
      }
      timers.current.push(setTimeout(() => {
        setDemo(null);
        if (after.current === 'slow') slowRef.current(sp); else { setMode('wait'); setTurn(true); }
      }, plan.handoverAt));
      return;
    }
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
  }, [piece, restart, state.settings.shift, sound.level, gOn, speed]);

  // Slow: four clicks to count in, then the beat keeps going while you play along.
  const slow = useCallback((sp = speed) => {
    restart('slow');
    // Guided: the beat is the piece's own tempo times the chosen speed (0.25x to 1x); otherwise the fixed 75%.
    const b = gOn ? beatMs(piece.bpm) / sp : beatMs(slowBpm), t0 = Date.now() + 400, start = t0 + 4 * b;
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
    setTiming(gOn ? { bpm: piece.bpm, startMs: start, speed: sp } : { bpm: slowBpm, startMs: start });
  }, [restart, slowBpm, piece, tl, gOn, speed]);
  const slowRef = useRef(slow);
  slowRef.current = slow;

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

  const lit = mode === 'listen' ? demo?.keys ?? [] : match.done ? [] : toPressFirst(steps[match.i]?.keys ?? [], match.got);
  const at = mode === 'listen' ? demo?.i ?? -1 : match.i;
  const passed = matchPassed(match, steps);
  const ps = state.pieces[piece.id];
  const modes: { id: Mode; label: string }[] = gOn
    ? [{ id: 'listen', label: tr('Demo') }, { id: 'wait', label: tr('Learn') }, ...(f.slowMode ? [{ id: 'slow' as Mode, label: tr('Play along') }] : [])]
    : [{ id: 'listen', label: 'Listen' }, { id: 'wait', label: 'Waiting' }, ...(f.slowMode ? [{ id: 'slow' as Mode, label: 'Slow' }] : [])];
  // Finger numbers: alankar drills only, and only the key that is lit now.
  const fingers = useMemo(() => (gOn && guided.prefs.fingers ? alankarFingers(piece.type, piece.parsed) : null), [gOn, guided.prefs.fingers, piece]);
  const finger = fingerFor(fingers, at);
  const fingerMap = finger != null && lit.length === 1 ? { [lit[0]]: finger } : undefined;
  const chooseSpeed = (v: number) => {
    guided.set({ speed: v });
    if (mode === 'listen') listen(v); else if (mode === 'slow') slow(v);
  };
  const lesson = data.lessons.find((l) => l.code === piece.lesson);
  const shabads = useShabads();
  const isShabadLine = !!piece.shabadId;
  // A shabad's lines with notes in order, and the whole shabad after them.
  const shabadIds = piece.shabadId ? [...(shabads.lessons.find((l) => l.id === piece.shabadId)?.lines ?? []).map((ln, i) => (ln.notation ? linePieceId(piece.shabadId!, i + 1) : '')), wholePieceId(piece.shabadId)].filter((id) => id && shabadPiece(shabads.lessons, id)) : [];
  const playedLine = mode === 'listen' ? '' : ct('{a} of {b} notes played', { a: match.i, b: steps.length });
  const factsLine = [piece.lesson && L.chapterName(piece.lesson), tl ? ct('{name} ({n} beats)', { name: ct(tl.name), n: tl.beats }) : null, ct('{n} beats/min', { n: piece.bpm }), ps?.passed ? ct('played through') : null].filter(Boolean).join(' · ');
  // A shabad line's title is made in code ("Line 2 (rahao)"); an exercise or melody has a lesson line of its own.
  const title = say(L.title(piece)), about = say(L.about(piece));
  const hintLine = gOn
    ? (mode === 'listen' ? tr('Watch and listen first. Then it is your turn.')
      : mode === 'slow' ? (countIn ? tr('Get ready: {n}', { n: countIn }) : tr('Play along with the beat at {bpm} beats a minute. Half a beat early or late is fine.', { bpm: heardBpm(piece.bpm, speed) }))
      : turn ? tr('Your turn. The glowing key is the next note.') : tr('The glowing key is the next note. The light waits for you.'))
    : mode === 'listen' ? ct('Watch the light and listen. Then play it yourself.')
    : mode === 'slow' ? (countIn ? ct('Get ready: {n}', { n: countIn }) : ct('Play along with the beat at {bpm} beats a minute. Half a beat early or late is fine.', { bpm: slowBpm }))
    : ct('The light shows the next key and waits for you.');

  // The piece after this one, in the same chapter or the same shabad: the first not played through yet.
  const again = () => (mode === 'slow' ? slow() : restart('wait'));
  const mine = isShabadLine ? shabadIds.map((id) => ({ id })) : data.pieces.filter((p) => p.lesson === piece.lesson);
  const following = nextPiece(mine, piece.id, (id) => !!state.pieces[id]?.passed);
  const followPiece = following ? (isShabadLine ? shabadPiece(shabads.lessons, following.id) : data.pieces.find((p) => p.id === following.id)) : null;
  const followLine = followPiece ? ct('Next: {title}', { title: say(L.title(followPiece)) }) : '';
  const againBtn = { title: ct('Play again'), icon: 'refresh' as const, onPress: again };
  const bar = !match.done ? null : passed && following
    ? <StepBar x={x} left={againBtn} right={{ title: ct('Play the next one'), icon: 'arrow-forward', onPress: () => router.replace(`/harmonium/play?id=${encodeURIComponent(following.id)}`) }} />
    : <StepBar x={x} right={againBtn} />;

  return (
    <PlayingScreen title={title} lit={lit} onDown={onDown} onUp={sound.up} fingers={fingerMap} dock={bar} page={match.done ? 'done' : 'play'}>
      <Text style={[typo('title', title, 22 * Math.min(s, 1.3), 28 * Math.min(s, 1.3)), { color: t.ink }]}>{title}</Text>
      {piece.gur ? piece.gur.map((g, i) => <GText key={i} size={19 * Math.min(s, 1.3)}>{g}</GText>) : null}
      {piece.ang ? <Words v="small" size={13 * s} style={{ color: look.sub, marginTop: 2 }}>{piece.ang.lo === piece.ang.hi ? tr('Ang {n}', { n: piece.ang.lo }) : tr('Angs {a} to {b}', { a: piece.ang.lo, b: piece.ang.hi })}</Words> : null}
      {about ? <Para size={15 * s} line={22 * s}>{about}</Para> : null}

      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginBottom: 10 }}>
        {modes.map((md) => (
          <Pill key={md.id} label={gOn ? md.label : ct(md.label)} active={mode === md.id} accessibilityLabel={gOn ? tr(md.id === 'listen' ? 'Demo mode' : md.id === 'wait' ? 'Learn mode' : 'Play along mode') : ct('{label} mode', { label: ct(md.label) })}
            onPress={() => {
              if (gOn && md.id !== 'listen') after.current = md.id === 'slow' ? 'slow' : 'wait';
              if (md.id === 'listen') listen(); else if (md.id === 'slow') slow(); else restart('wait');
            }} />
        ))}
      </View>
      <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', hintLine, 16 * s, 23 * s), { color: t.ink, marginBottom: 10 }]}>{hintLine}</Text>
      {finger != null && lit.length === 1 && mode !== 'slow' ? <FingerNote name={sur(swaraName(lit[0]))} finger={finger} /> : null}

      <TutorTip x={x} where="piece" pieceType={piece.type} chapter={piece.lesson} slips={match.slips} />
      <View style={{ marginTop: 10 }}><NotationView events={piece.parsed.events} at={at} x={x} /></View>
      {mode === 'slow' && tl ? <TaalGuide id={tl.id} beat={beat} x={x} /> : null}

      {match.done ? (
        <View style={{ backgroundColor: passed ? t.mint : t.sand, borderRadius: radius.card, padding: 16, marginTop: 14 }}>
          <Text style={[typo('heading', say(pieceMessage(x.age, match, steps, gOn)), 18 * Math.min(s, 1.3)), { color: t.ink }]}>{say(pieceMessage(x.age, match, steps, gOn))}</Text>
          {match.timed ? <P style={{ fontSize: 15 * s }}>{ct('{a} of {b} notes near the beat.', { a: match.onTime, b: match.timed })}</P> : null}
          {passed && following ? <P style={{ ...typo('body', followLine, 15 * s, 22 * s), marginTop: 6 }}>{followLine}</P> : null}
          <View style={{ gap: 10, marginTop: 8 }}>
            {lesson ? <Button title={ct('Back')} icon="arrow-back" tone="ghost" onPress={() => backOr('/harmonium')} /> : null}
            {piece.shabadId ? <Button title={ct('Back')} icon="arrow-back" tone="ghost" onPress={() => backOr('/harmonium/shabads')} /> : null}
          </View>
        </View>
      ) : (
        <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', playedLine, 15 * s), { color: t.ink, marginTop: 12 }]}>
          {playedLine}
        </Text>
      )}

      <View style={{ marginTop: 18 }}>
        {gOn ? <SpeedControl speed={speed} bpm={piece.bpm} onChange={chooseSpeed} /> : null}
        <Text style={[typo('small', factsLine, 13 * s), { color: look.sub, marginBottom: 8 }]}>
          {factsLine}
        </Text>
      </View>
      {gOn && piece.type === 'alankar' ? <FingerToggle /> : null}
      <GuidedKeyOptions />
      <Bellows x={x} allowPump={f.pump} onLevel={sound.setLevel} />
      {lesson?.tools.includes('drone') || piece.shabadId ? <DroneControls x={x} /> : null}
    </PlayingScreen>
  );
}
