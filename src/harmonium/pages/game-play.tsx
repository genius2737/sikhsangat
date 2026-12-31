// Falling notes (feat_harm_game): one piece, one run. Notes fall toward the keys; tap the right key as each reaches
// them. Then a result (score, accuracy, how the taps leaned) and the best score for this piece at this speed.
// The clock, the judging and the score are in src/harmonium/game.ts; this file only draws and listens.
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, ScrollView, Text, useWindowDimensions, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Button, GText, MIN_TOUCH, P, Pill, radius, Screen, type, typo, useTheme, column } from '@/ui';
import { Para, Words } from '@/harmonium/Words';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import { useChrome } from '@/chrome/useChrome';
import { SettingsButton } from '@/chrome/SettingsButton';
import * as audio from '@/harmonium/audio';
import { HarmoniumGate } from '@/harmonium/components';
import { useFeel, useHarmonium, useHarmoniumData, useInstrument } from '@/harmonium/hooks';
import { useKeySound, useRoomHeight } from '@/harmonium/screens';
import { useSideways } from '@/harmonium/orientation';
import { BAR_H, GUTTER } from '@/harmonium/landscape';
import { useShabads } from '@/harmonium/useShabads';
import { ShabadWait } from '@/harmonium/ShabadWait';
import { useGameBest } from '@/harmonium/gameStore';
import { FallingBoard, GameKeys } from '@/harmonium/GameBoard';
import { drawnName, keyLabel } from '@/harmonium/logic';
import {
  advance, alankarSources, angRange, bestKey, buildSong, finished, isScored, judged, leaningWords, MISSED_WORD, percent, planBoard, resolved, resultWords, shabadSources, speedLabel, speedOf,
  SPEEDS, START_RUN, summarize, suggestSpeed, tap, tapWords, TAIL_MS, LOOKAHEAD_MS, type GameSource, type Run, type Song, type Speed, type Summary,
} from '@/harmonium/game';
import { useHarmSay, useSur } from '@/harmonium/useSay';
import { useLesson } from '@/harmonium/useLesson';
import { HarmoniumButton } from '@/learn/wayOn';

const clock = () => (typeof performance !== 'undefined' && typeof performance.now === 'function' ? performance.now() : Date.now());

export default function GamePlayScreen() {
  return <HarmoniumGate><Entry /></HarmoniumGate>;
}

function Entry() {
  const ct = useChrome();
  const { on } = useContent();
  const { id, speed } = useLocalSearchParams<{ id: string; speed?: string }>();
  const data = useHarmoniumData();
  const shabads = useShabads();
  const source = useMemo(() => {
    const want = String(id || '');
    return alankarSources(data.exercises).find((g) => g.id === want) ?? shabadSources(shabads.lessons).find((g) => g.id === want) ?? null;
  }, [id, data.exercises, shabads.lessons]);
  const title = <Stack.Screen options={{ title: ct('Falling notes'), headerShown: true }} />;
  if (!on('harm_game')) return <Screen>{title}<StateNote art={LearnPhatti} body={ct('The falling notes game is not switched on.')}><HarmoniumButton /></StateNote></Screen>;
  if (!source) {
    return (
      <Screen>
        {title}
        {String(id || '').startsWith('shabad:') && shabads.state !== 'ready' && shabads.state !== 'off' ? <ShabadWait shabads={shabads} /> : <StateNote art={LearnPhatti} body={ct('This piece is not available.')} action={ct('Back to the list')} onAction={() => router.dismissTo('/harmonium/game')} />}
      </Screen>
    );
  }
  return <Game key={source.id} source={source} first={speedOf(Number(speed))} />;
}

type Phase = 'ready' | 'play' | 'done';
type Done = { sum: Summary; newBest: boolean; previousScore: number | null };

function Game({ source, first }: { source: GameSource; first: Speed }) {
  const t = useTheme();
  const ct = useChrome();
  const say = useHarmSay();
  const sur = useSur();
  const L = useLesson();
  const title = say(L.title(source.piece)), about = say(L.about(source.piece)); // a shabad line's are made in code
  useInstrument();
  const side = useSideways(true);
  const { state } = useHarmonium();
  const { x, f } = useFeel();
  const sound = useKeySound();
  const best = useGameBest();
  const scored = isScored(source); // a shabad is played along: nothing is counted, judged aloud or saved
  const { width, height: windowHeight } = useWindowDimensions();
  const { room: height, onLayout } = useRoomHeight(windowHeight);
  const insets = useSafeAreaInsets();
  const s = Math.min(x.textScale, 1.3);

  const [speed, setSpeed] = useState<Speed>(first);
  const [phase, setPhase] = useState<Phase>('ready');
  const [now, setNow] = useState(0);
  const [song, setSong] = useState<Song | null>(null);
  const [run, setRun] = useState<Run>(START_RUN(0));
  const [said, setSaid] = useState('');
  const [done, setDone] = useState<Done | null>(null);
  const songRef = useRef<Song | null>(null);
  const runRef = useRef<Run>(run);
  const t0 = useRef(0);
  const frame = useRef(0);
  const ended = useRef(false);

  const avail = Math.max(0, width - 2 * GUTTER - Math.max(insets.left, insets.right) * 2);
  const plan = useMemo(() => planBoard(source.keys, avail, f.whiteW), [source.keys, avail, f.whiteW]);
  const keyH = Math.max(96, Math.min(190, Math.round(height * 0.26)));
  const top = BAR_H + insets.top;
  const boardH = Math.max(120, height - top - keyH - 56 - GUTTER - insets.bottom - GUTTER);

  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    audio.allOff();
  }, []);
  useEffect(() => stop, [stop]);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active' && !ended.current && songRef.current) { stop(); ended.current = true; setPhase('ready'); setSong(null); songRef.current = null; } });
    return () => sub.remove();
  }, [stop]);
  // The keys changed size (the phone turned): the notes no longer line up with them, so the run stops.
  useEffect(() => {
    if (songRef.current && songRef.current.plan.whiteW !== plan.whiteW) { stop(); ended.current = true; songRef.current = null; setSong(null); setPhase('ready'); }
  }, [plan, stop]);

  const finish = useCallback(() => {
    const sg = songRef.current;
    if (!sg || ended.current) return;
    ended.current = true;
    cancelAnimationFrame(frame.current);
    const sum = summarize(sg, runRef.current);
    const out = scored ? best.save(source.id, sg.speed, sum) : null;
    setDone({ sum, newBest: !!out?.newBest, previousScore: out?.previous ? out.previous.score : null });
    setPhase('done');
  }, [best, source.id, scored]);

  const loop = useCallback(() => {
    const sg = songRef.current;
    if (!sg || ended.current) return;
    const tm = clock() - t0.current;
    const before = resolved(runRef.current);
    const nextRun = advance(sg, runRef.current, tm);
    if (nextRun !== runRef.current) {
      runRef.current = nextRun; setRun(nextRun);
      if (scored && resolved(nextRun) > before && nextRun.combo === 0) setSaid(MISSED_WORD);
    }
    setNow(tm);
    if (finished(runRef.current) && tm >= sg.notes[sg.notes.length - 1].at + TAIL_MS) { finish(); return; }
    if (tm > sg.endMs + 1500) { finish(); return; }
    frame.current = requestAnimationFrame(loop);
  }, [finish, scored]);

  const start = useCallback((sp: Speed) => {
    cancelAnimationFrame(frame.current);
    const sg = buildSong(source.piece.parsed, source.piece.bpm, sp, plan);
    if (!sg) return;
    songRef.current = sg; runRef.current = START_RUN(sg.notes.length);
    ended.current = false;
    setSong(sg); setRun(runRef.current); setSaid(''); setDone(null); setNow(0); setSpeed(sp); setPhase('play');
    t0.current = clock();
    frame.current = requestAnimationFrame(loop);
  }, [source, plan, loop]);

  const back = useCallback(() => {
    stop();
    if (router.canGoBack()) router.back(); else router.replace('/harmonium/game');
  }, [stop]);
  const toReady = useCallback(() => { stop(); ended.current = true; songRef.current = null; setSong(null); setDone(null); setPhase('ready'); }, [stop]);

  const onDown = useCallback((k: number) => {
    sound.down(k);
    const sg = songRef.current;
    if (!sg || ended.current) return;
    const tm = clock() - t0.current;
    if (!judged(sg, tm)) return;
    const out = tap(sg, runRef.current, k, tm);
    runRef.current = out.run; setRun(out.run);
    if (scored) setSaid(tapWords(out.event));
  }, [sound, scored]);

  // The key to be ready for: the next note that has not been judged, once it is close.
  const lit = useMemo(() => {
    if (phase !== 'play' || !song) return [];
    const n = song.notes.find((q) => run.results[q.i] === null);
    return n && n.at - now < LOOKAHEAD_MS * 0.35 ? [n.key] : [];
  }, [phase, song, run, now]);
  const { labels, shift } = state.settings;
  const nextName = useMemo(() => { // named as the keys are
    if (phase !== 'play' || !song) return '';
    const n = song.notes.find((q) => run.results[q.i] === null);
    return !n ? '' : labels === 'western' ? keyLabel(n.key, labels, shift).text : sur(drawnName(n.key));
  }, [phase, song, run, sur, labels, shift]);

  const bar = (
    <View style={{ height: top, paddingTop: insets.top, paddingLeft: GUTTER + insets.left, paddingRight: GUTTER + insets.right, paddingBottom: BAR_H - MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 10 }}>
      <Pressable onPress={back} accessibilityRole="button" accessibilityLabel={ct('Back')} hitSlop={4}
        style={({ pressed }) => ({ minWidth: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.control, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.line, backgroundColor: t.card, opacity: pressed ? 0.8 : 1 })}>
        <Icon name="arrow-back" size={20} color={t.ink} />
      </Pressable>
      <Words accessibilityRole="header" numberOfLines={1} v="heading" size={17 * s} style={{ flex: 1, color: t.ink }}>{title}</Words>
      {phase === 'play' && song && scored ? (
        <Text accessibilityLabel={ct('Score {score}, combo {combo}', { score: run.score, combo: run.combo })} style={[typo('label', ct('Score {score}', { score: run.score }), 15 * s), { color: t.ink }]}>{ct('Score {score}', { score: run.score })}{run.combo > 1 ? `  ·  ${ct('Combo {combo}', { combo: run.combo })}` : ''}</Text>
      ) : null}
      {phase === 'play' ? <Pill label={ct('Stop')} active={false} accessibilityLabel={ct('Stop and choose again')} onPress={toReady} /> : null}
      {/* A running game stops first: its notes would go on falling behind Settings. */}
      <SettingsButton before={phase === 'play' ? toReady : undefined} />
    </View>
  );

  if (side.overlay) {
    return (
      <View accessibilityViewIsModal style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 14 }}>
        <Stack.Screen options={{ title: ct('Falling notes'), headerShown: false }} />
        <SettingsButton style={{ position: 'absolute', top: insets.top + GUTTER, right: insets.right + GUTTER }} />
        <Icon name="phone-landscape-outline" size={40} color={t.icon} />
        <Text accessibilityRole="header" style={[typo('title', ct('Turn your phone sideways'), 24 * s), { color: t.ink, textAlign: 'center' }]}>{ct('Turn your phone sideways')}</Text>
        <Text style={[typo('body', ct('The falling notes need the whole width for the keys. If it does not turn, check that rotation is not locked on your phone.'), 16 * s, 23 * s), { color: t.sub, textAlign: 'center', maxWidth: 420 }]}>{ct('The falling notes need the whole width for the keys. If it does not turn, check that rotation is not locked on your phone.')}</Text>
        <View style={{ gap: 10, maxWidth: 420, width: '100%' }}>
          {side.turn ? <Button title={ct('Full screen, sideways')} icon="expand-outline" onPress={side.turn} /> : null}
          <Button title={ct('Play upright anyway')} tone="ghost" onPress={side.dismiss} />
          <Button title={ct('Back')} tone="ghost" icon="arrow-back" onPress={back} />
        </View>
      </View>
    );
  }

  const bestNow = best.state.best[bestKey(source.id, speed)];
  const pills = (
    <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
      {SPEEDS.map((sp) => <Pill key={sp} label={speedLabel(sp)} active={speed === sp} accessibilityLabel={ct('Speed {speed}', { speed: speedLabel(sp) })} onPress={() => setSpeed(sp)} />)}
    </View>
  );
  const pad = { paddingLeft: 16 + insets.left, paddingRight: 16 + insets.right, paddingBottom: 16 + insets.bottom };

  return (
    <View onLayout={onLayout} style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: ct('Falling notes'), headerShown: false }} />
      {bar}

      {phase === 'ready' ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[column, { gap: 12, paddingTop: 4 }, pad]}>
          {source.group === 'shabad' ? <GText size={19 * s}>{source.groupTitle}</GText> : null}
          <Words v="heading" size={19 * s} style={{ color: t.ink }}>{title}</Words>
          {source.piece.gur ? source.piece.gur.map((g, i) => <GText key={i} size={19 * s}>{g}</GText>) : null}
          {(() => {
            const a = angRange(source.angs);
            const words = a ? (a.from === a.to ? ct('On Ang {n}', { n: a.from }) : ct('On Ang {from} to {to}', a)) : '';
            return a ? <Text style={[typo('small', words, 14 * s), { color: t.sub }]}>{words}</Text> : null;
          })()}
          <Para size={15 * s} line={22 * s}>{ct(scored ? 'Tap the key under each note at the moment the note touches the keys. A wrong key or a tap with no note is not a hit.' : 'Press the key under each note as the note touches the keys. This is Gurbani, so it is played along: there is no score.')}</Para>
          <Text style={[typo('bodyStrong', ct('Speed'), 16 * s), { color: t.ink }]}>{ct('Speed')}</Text>
          {pills}
          <Button title={ct('Start')} icon="play" tone="accent" disabled={!best.ready} onPress={() => start(speed)} />
          {scored ? (() => {
            const words = bestNow ? ct('Best at {speed}: {score} points, {accuracy}% of notes', { speed: speedLabel(speed), score: bestNow.score, accuracy: percent(bestNow.accuracy) }) : ct('Not played yet at {speed}', { speed: speedLabel(speed) });
            return <Text style={[typo('small', words, 14 * s), { color: t.sub }]}>{words}</Text>;
          })() : null}
          {plan.folded ? <Para muted size={14 * s} line={20 * s}>{ct('This piece spans more keys than fit on the screen, so each note is shown in the nearest octave on screen. Tap the same swara there.')}</Para> : null}
          {about ? <Para muted size={14 * s} line={20 * s}>{about}</Para> : null}
        </ScrollView>
      ) : null}

      {phase === 'play' && song ? (
        <View style={{ flex: 1, alignItems: 'center', paddingBottom: GUTTER + insets.bottom }}>
          <View accessibilityLiveRegion="polite" style={{ height: 56, justifyContent: 'center', paddingHorizontal: 16 }}>
            {(() => {
              const words = said ? ct(said) : now < song.notes[0].at - 300 ? ct('Get ready') : '';
              return <Text style={[typo('bodyStrong', words, 16 * s), { color: t.ink, textAlign: 'center' }]}>{words}</Text>;
            })()}
            {nextName ? <Text style={[typo('small', ct('Next note: {name}', { name: nextName }), 13 * s), { color: t.sub, textAlign: 'center' }]}>{ct('Next note: {name}', { name: nextName })}</Text> : null}
          </View>
          <FallingBoard song={song} run={run} now={now} height={boardH} labels={state.settings.labels} shift={state.settings.shift} highContrast={f.highContrast} textScale={x.textScale} />
          <GameKeys plan={song.plan} keyH={keyH} labels={state.settings.labels} shift={state.settings.shift} lit={lit} highContrast={f.highContrast} textScale={x.textScale} onDown={onDown} onUp={sound.up} />
        </View>
      ) : null}

      {phase === 'done' && done ? (
        <ScrollView style={{ flex: 1 }} contentContainerStyle={[column, { gap: 12, paddingTop: 4 }, pad]}>
          {scored ? <Result done={done} speed={speed} ct={ct} s={s} /> : <P style={typo('bodyStrong', ct('You have played it through. Play it again as often as you like.'), 17 * s)}>{ct('You have played it through. Play it again as often as you like.')}</P>}
          {pills}
          <View style={{ gap: 10 }}>
            <Button title={ct('Play again at {speed}', { speed: speedLabel(speed) })} icon="refresh" tone="accent" onPress={() => start(speed)} />
            {(() => { const next = scored ? suggestSpeed(done.sum, speed) : null; return next ? <Button title={ct('Try {speed}', { speed: speedLabel(next) })} tone="ghost" onPress={() => start(next)} /> : null; })()}
            <Button title={ct('Back to the list')} tone="ghost" onPress={() => { stop(); router.dismissTo('/harmonium/game'); }} />
          </View>
        </ScrollView>
      ) : null}
    </View>
  );
}

function Result({ done, speed, ct, s }: { done: Done; speed: Speed; ct: ReturnType<typeof useChrome>; s: number }) {
  const t = useTheme();
  const { sum } = done;
  const bestWords = done.newBest ? (done.previousScore == null ? ct('Your first score for this piece at this speed.') : ct('A new best score. The last best was {score}.', { score: done.previousScore })) : ct('Best so far: {score} points.', { score: done.previousScore ?? sum.score });
  const line = (label: string, value: string | number) => (
    <View key={label} style={{ flexDirection: 'row', justifyContent: 'space-between', minHeight: 32, alignItems: 'center' }}>
      <Text style={[typo('body', label, 16 * s), { color: t.ink }]}>{label}</Text>
      <Text style={[typo('bodyStrong', value, 16 * s), { color: t.ink }]}>{value}</Text>
    </View>
  );
  return (
    <View accessibilityLiveRegion="polite" style={{ backgroundColor: sum.accuracy >= 0.7 ? t.mint : t.sand, borderRadius: radius.card, padding: 16, gap: 6 }}>
      <Text accessibilityRole="header" style={[typo('heading', ct('Result at {speed}', { speed: speedLabel(speed) }), 20 * s), { color: t.ink }]}>{ct('Result at {speed}', { speed: speedLabel(speed) })}</Text>
      <Text style={[typo('title', ct('{score} points', { score: sum.score }), 30 * s, 38 * s), { color: t.ink }]}>{ct('{score} points', { score: sum.score })}</Text>
      <Text style={[typo('bodyStrong', bestWords, 16 * s), { color: t.ink }]}>{bestWords}</Text>
      <Para size={16 * s} line={24 * s}>{ct(resultWords(sum))}</Para>
      {leaningWords(sum.leaning) ? <Para size={15 * s} line={22 * s}>{ct(leaningWords(sum.leaning))}</Para> : null}
      <View style={{ marginTop: 6 }}>
        {line(ct('Accuracy'), `${percent(sum.accuracy)}%`)}
        {line(ct('Notes hit'), ct('{hit} of {total}', { hit: sum.hits, total: sum.total }))}
        {line(ct('Perfect'), sum.perfect)}
        {line(ct('Good'), sum.good)}
        {line(ct('Early or late'), sum.ok)}
        {line(ct('Missed'), sum.missed)}
        {line(ct('Taps with no note'), sum.stray)}
        {line(ct('Longest run of hits'), sum.bestCombo)}
      </View>
    </View>
  );
}
