// The coach on screen: Listen to me (the microphone panel), the saved list of missed notes, and the helper that
// turns a wrong key into a kind, specific hint. The rules are in src/harmonium/coach.ts.
import React, { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { Text, View } from 'react-native';
import { Button, fonts, GURMUKHI_LINE, P, radius, type, typo, hasGurmukhi, useTheme } from '@/ui';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { useHarmSay, useSur } from './useSay';
import type { Experience } from '@/learn/logic';
import {
  cheer, CHEER_PA, coachMiss, EMPTY_MISSES, Help, IN_TUNE, judgePitch, listenStep, logFixed, logMiss, logStepClean, MissLog, nearestNote,
  noteName, parseMisses, START_LISTENING, type Pitch,
} from './coach';
import { makeStore } from './hooks';
import { askMic, MicStream } from './mic';
import { big } from './tutor';
import { setMicOn } from '@/voice/store';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';

// ---------- Practice what I missed: saved on this phone only ----------
export const MISSES_KEY = 'sangat-saathi:harmonium:misses:v1';
const misses = makeStore<MissLog>(MISSES_KEY, EMPTY_MISSES, parseMisses);
export const clearMisses = () => misses.set(EMPTY_MISSES);
export function useMisses() {
  const log = useSyncExternalStore(misses.subscribe, misses.get);
  const ready = useSyncExternalStore(misses.subscribe, misses.ready);
  const fixed = useCallback((key: number) => misses.set(logFixed(misses.get(), key)), []);
  return { log, ready, fixed, clear: clearMisses };
}

// ---------- the coach for one round of Now you try ----------
// Misses on the note being learned set the help (see coachMiss). Every miss is saved for Practice what I missed.
export function useCoach(stepId: string | null) {
  const ct = useChrome();
  const here = useRef(0), hits = useRef(0);
  const [slips, setSlips] = useState(0);
  const [help, setHelp] = useState<Help | null>(null);
  const [say, setSay] = useState<string | null>(null);
  const miss = useCallback((want: number, got: number) => {
    here.current++;
    setSlips((n) => n + 1);
    misses.update((log) => logMiss(log, want, stepId));
    const h = coachMiss(want, got, here.current);
    setHelp(h); setSay(h.hint);
    return h;
  }, [stepId]);
  const hit = useCallback(() => {
    setSay(cheer(here.current, hits.current++));
    here.current = 0;
    setHelp(null);
  }, []);
  const reset = useCallback(() => { here.current = 0; setSlips(0); setHelp(null); setSay(null); }, []);
  // After Show me, the same note starts fresh: hints from the beginning.
  const retry = useCallback(() => { here.current = 0; setHelp(null); setSay(ct('Your turn. Press the bright key.')); }, [ct]);
  const finish = useCallback((clean: boolean) => { if (clean && stepId) misses.update((log) => logStepClean(log, stepId)); }, [stepId]);
  return useMemo(() => ({ slips, help, say, miss, hit, reset, retry, finish }), [slips, help, say, miss, hit, reset, retry, finish]);
}

// The bright key after two misses: it blinks for a few seconds, then stays lit.
export function usePulse(on: boolean): boolean {
  const [dim, setDim] = useState(false);
  useEffect(() => {
    if (!on) { setDim(false); return; }
    let n = 0;
    const id = setInterval(() => { n++; setDim(n % 2 === 1 && n < 8); if (n >= 8) clearInterval(id); }, 400);
    return () => clearInterval(id);
  }, [on]);
  return dim;
}

// ---------- Listen to me ----------
// A native module missing on an old app build must never take the screen down: this falls back to the keys.
class MicBoundary extends React.Component<{ onFail: () => void; children: React.ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

type Phase = 'off' | 'why' | 'asking' | 'on' | 'denied' | 'unavailable';
let reasonSeen = false; // the plain reason is shown before the first ask in each visit to the app

// `target` is the key to sing or play (null in free play before any key is pressed). `onHeard` is called when the
// right note has been held steady. `paused` stops judging while the app itself is playing, so it never hears itself.
export function ListenToMe({ target, shift, paused, onHeard, x, free }: {
  target: number | null; shift: number; paused?: boolean; onHeard?: (key: number) => void; x: Experience; free?: boolean;
}) {
  const ct = useChrome();
  const sayIt = useHarmSay();
  const sur = useSur();
  const ctRef = useRef(ct);
  ctRef.current = ct;
  const surRef = useRef(sur);
  surRef.current = sur;
  const t = useTheme();
  const [phase, setPhase] = useState<Phase>('off');
  const [words, setWords] = useState<string | null>(null);
  const [cents, setCents] = useState<number | null>(null);
  const listening = useRef(START_LISTENING);
  const now = useRef({ target, shift, paused, onHeard });
  now.current = { target, shift, paused, onHeard };
  useEffect(() => { listening.current = START_LISTENING; }, [target]);
  // The Voice Tutor never speaks while the microphone listens.
  useEffect(() => { setMicOn(phase === 'on'); return () => setMicOn(false); }, [phase]);

  const onPitch = useCallback((p: Pitch | null) => {
    const { target: want, shift: sa, paused: hold, onHeard: heard } = now.current;
    if (hold) { listening.current = START_LISTENING; return; }
    if (!p) {
      listening.current = listenStep(listening.current, null).next;
      setCents(null);
      setWords(want == null ? ctRef.current('Listening. Sing or play a note.') : ctRef.current('Listening. Sing or play {name}.', { name: surRef.current(noteName(want)) }));
      return;
    }
    if (want == null) {
      const n = nearestNote(p.hz, sa);
      setCents(n.cents);
      const c = ctRef.current, name = surRef.current(noteName(n.key));
      setWords(Math.abs(n.cents) <= IN_TUNE ? c('I hear {name}, in tune.', { name }) : n.cents < 0 ? c('I hear {name}, a little low.', { name }) : c('I hear {name}, a little high.', { name }));
      return;
    }
    const v = judgePitch(p.hz, want, sa);
    setCents(v.cents);
    setWords(v.words);
    const r = listenStep(listening.current, v);
    listening.current = r.next;
    if (r.accept) heard?.(want);
  }, []);

  const start = async () => {
    setPhase('asking');
    const a = await askMic();
    setPhase(a === 'granted' ? 'on' : a);
    setWords(null); setCents(null);
  };
  const stop = () => { setPhase('off'); setWords(null); setCents(null); };
  const fail = useCallback((why: 'denied' | 'unavailable') => setPhase(why), []);
  const failSoft = useCallback(() => setPhase('unavailable'), []);
  // Line height follows the script of the words shown: at least 1.9 for Gurmukhi, 1.7 for Devanagari, 1.4 for English.
  const size = (n: number, text?: string) => ({ fontSize: big(x, n), lineHeight: big(x, Math.round(n * (hasGurmukhi(text) ? 1.9 : text && /[\u0900-\u097F]/.test(text) ? 1.7 : 1.4))) });
  const offText = free ? ct('Sing or play a real harmonium near the phone, and it tells you which note it hears. Press a key first to check that note.') : ct('Sing or play the note on a real harmonium near the phone, and it tells you if it is right.');
  const whyText = ct("This uses the phone's microphone to hear the note you sing or play. It listens only while Listen to me is on. Everything happens on this phone: nothing is recorded, saved or sent anywhere.");
  const askText = ct('Asking for the microphone...');
  const deniedText = phase === 'denied'
    ? ct("No problem: the keys on the screen work just the same. To use Listen to me later, allow the microphone for Sangat Saathi in the phone's Settings.")
    : ct('Listen to me cannot use a microphone here. The keys on the screen work just the same.');
  const liveText = paused ? ct('Listening waits while the app plays.') : words ? sayIt(words) : ct('Listening...');
  const tipText = ct('Tip: turn the drone off and hold each note steady. Nothing is recorded.');

  return (
    <View style={{ backgroundColor: t.sand, borderRadius: radius.card, padding: 14, marginTop: 12 }}>
      <Text accessibilityRole="header" style={[typo('bodyStrong', ct('Listen to me (optional)'), big(x, 16)), { color: t.ink }]}>{ct('Listen to me (optional)')}</Text>
      {phase === 'off' ? (
        <>
          <P style={{ ...size(16, offText), marginTop: 4 }}>{offText}</P>
          <View style={{ marginTop: 8 }}><Button title={ct('Listen to me')} tone="ghost" icon="mic" onPress={() => (reasonSeen ? start() : setPhase('why'))} /></View>
        </>
      ) : null}
      {phase === 'why' ? (
        <>
          <P style={{ ...size(16, whyText), marginTop: 4 }}>{whyText}</P>
          <View style={{ gap: 8, marginTop: 8 }}>
            <Button title={ct('Allow the microphone')} icon="mic" onPress={() => { reasonSeen = true; start(); }} />
            <Button title={ct('Not now')} tone="ghost" onPress={stop} />
          </View>
        </>
      ) : null}
      {phase === 'asking' ? <P style={{ ...size(16, askText), marginTop: 4 }}>{askText}</P> : null}
      {phase === 'denied' || phase === 'unavailable' ? (
        <>
          <P style={{ ...size(16, deniedText), marginTop: 4 }}>{deniedText}</P>
          <View style={{ gap: 8, marginTop: 8 }}>
            <Button title={ct('Close')} tone="ghost" onPress={stop} />
          </View>
        </>
      ) : null}
      {phase === 'on' ? (
        <>
          <MicBoundary onFail={failSoft}><MicStream onPitch={onPitch} onFail={fail} /></MicBoundary>
          <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', liveText, big(x, 19)), { color: t.ink, marginTop: 6, minHeight: big(x, 52) }]}>
            {liveText}
          </Text>
          <Meter cents={paused ? null : cents} />
          <Text style={[typo('small', tipText, big(x, 13)), { color: t.sub, marginTop: 6 }]}>{tipText}</Text>
          <View style={{ marginTop: 8 }}><Button title={ct('Stop listening')} icon="mic-off" tone="ghost" onPress={stop} /></View>
        </>
      ) : null}
    </View>
  );
}

// Low on the left, high on the right; the middle band is right.
function Meter({ cents }: { cents: number | null }) {
  const ct = useChrome();
  const t = useTheme();
  const right = cents != null && Math.abs(cents) <= IN_TUNE;
  const pos = cents == null ? null : 50 + Math.max(-1, Math.min(1, cents / 100)) * 45;
  return (
    <View accessible accessibilityLabel={cents == null ? ct('No note heard') : right ? ct('On the note') : cents < 0 ? ct('Low') : ct('High')}
      style={{ height: 28, borderRadius: radius.round, backgroundColor: t.track, marginTop: 8, justifyContent: 'center', overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: `${50 - (IN_TUNE / 100) * 45}%`, width: `${(IN_TUNE / 100) * 90}%`, top: 0, bottom: 0, backgroundColor: t.mint }} />
      <Text style={[typo('label', ct('low'), 12), { position: 'absolute', left: 10, color: t.sub }]}>{ct('low')}</Text>
      <Text style={[typo('label', ct('high'), 12), { position: 'absolute', right: 10, color: t.sub }]}>{ct('high')}</Text>
      {pos != null ? <View style={{ position: 'absolute', left: `${pos}%`, marginLeft: -11, width: 22, height: 22, borderRadius: radius.round, backgroundColor: right ? t.ink : t.accent }} /> : null}
    </View>
  );
}

// The coach's words under Now you try: hint, encouragement, and Show me after three misses.
export function CoachLine({ say, showMe, onShowMe, showing, x }: { say: string | null; showMe: boolean; onShowMe: () => void; showing: boolean; x: Experience }) {
  const ct = useChrome();
  const sayIt = useHarmSay();
  const line = say ? sayIt(say) : '';
  const t = useTheme();
  return (
    <>
      <Text accessibilityLiveRegion="polite" style={[typo('body', line, big(x, 17), big(x, 24)), { color: t.ink, marginTop: 8, minHeight: big(x, 24) }]}>{line}</Text>
      {showMe ? <View style={{ marginTop: 8 }}><Button title={showing ? ct('Showing you, slowly...') : ct('Show me')} icon="eye" tone="accent" onPress={onShowMe} /></View> : null}
    </>
  );
}

// The finish line, with one Punjabi word of praise (marked for review).
export function Shabaash({ x }: { x: Experience }) {
  const lang = useChromeLang(); // how it is said and what it means is for a reader of English only
  const ct = useChrome();
  const hideDev = useHideDevNotes();
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginTop: 6 }}>
      {lang === 'hi' ? <Text style={[typo('body', ct('Well done!'), big(x, 20)), { color: t.ink }]}>{ct('Well done!')}</Text>
        : <Text style={{ fontFamily: fonts.gurmukhi, color: t.ink, fontSize: big(x, 20), lineHeight: GURMUKHI_LINE(big(x, 20)) }}>{CHEER_PA.pa}</Text>}
      {lang === 'en' ? <Text style={[type.small, { color: t.ink, fontSize: big(x, 14) }]}>{`(${CHEER_PA.say}: ${CHEER_PA.means})`}</Text> : null}
      {(DEBUG && !hideDev) ? <Text style={[type.small, { color: t.sub, fontSize: big(x, 12) }]}>{`Punjabi: ${CHEER_PA.review}`}</Text> : null}
    </View>
  );
}
