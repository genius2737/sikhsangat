import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { Button, MIN_TOUCH, P, Pill, radius, type, typo, useTheme } from '@/ui';
import { Para } from '@/harmonium/Words';
import { useChrome } from '@/chrome/useChrome';
import { Icon } from '@/art/Icon';
import { useLook } from '@/learn/hooks';
import { dayKey } from '@/learn/logic';
import * as audio from '@/harmonium/audio';
import { Bellows, DroneControls, HarmoniumGate, LabelPicker, Metronome, SaPicker } from '@/harmonium/components';
import { ListenToMe } from '@/harmonium/coachUi';
import { useFeel, useHarmonium, useRecordings } from '@/harmonium/hooks';
import { finishTake, freeName, KeyEvent, MAX_EVENTS, MAX_RECORD_MS, MAX_RECORDINGS, midiOf, Recording } from '@/harmonium/logic';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';
import { GuidedKeyOptions } from '@/harmonium/GuidedUi';

export default function InstrumentScreen() {
  return <HarmoniumGate><Instrument /></HarmoniumGate>;
}

const clock = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function Instrument() {
  const ct = useChrome();
  const t = useTheme();
  const { x, f } = useFeel();
  const look = useLook(x);
  const sound = useKeySound();
  const rec = useRecordings();
  const [recording, setRecording] = useState<{ start: number; events: KeyEvent[]; shift: number } | null>(null);
  const recRef = useRef(recording);
  recRef.current = recording;
  const [elapsed, setElapsed] = useState(0);
  const [playing, setPlaying] = useState<string | null>(null);
  const [lit, setLit] = useState<number[]>([]);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const playNotes = useRef(new Set<number>());
  const [confirm, setConfirm] = useState<string | null>(null); // a recording id, or 'all'
  const [note, setNote] = useState(''); // what became of the last recording
  const { state } = useHarmonium();
  const s = x.textScale;
  const recLine = recording ? ct('Recording {time} (up to {n} minutes)', { time: clock(elapsed), n: MAX_RECORD_MS / 60000 }) : '';

  const log = (k: number, d: 0 | 1) => {
    const r = recRef.current;
    if (!r) return;
    const tms = Date.now() - r.start;
    if (tms > MAX_RECORD_MS || r.events.length >= MAX_EVENTS) return;
    r.events.push({ t: tms, k, d });
  };
  // Listen to me checks the last key pressed, and waits while a key is sounding so it never hears the phone.
  const [lastKey, setLastKey] = useState<number | null>(null);
  const [held, setHeld] = useState(0);
  const onDown = useCallback((k: number) => { sound.down(k); log(k, 1); setLastKey(k); setHeld((n) => n + 1); }, [sound]);
  const onUp = useCallback((k: number) => { sound.up(k); log(k, 0); setHeld((n) => Math.max(0, n - 1)); }, [sound]);

  useEffect(() => {
    if (!recording) return;
    const id = setInterval(() => {
      const ms = Date.now() - recording.start;
      setElapsed(ms);
      if (ms > MAX_RECORD_MS) stopRecording();
    }, 500);
    return () => clearInterval(id);
  }, [recording]); // eslint-disable-line react-hooks/exhaustive-deps

  const stopPlayback = useCallback(() => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    for (const n of playNotes.current) audio.noteOff(n);
    playNotes.current.clear();
    setPlaying(null); setLit([]);
  }, []);
  useEffect(() => stopPlayback, [stopPlayback]);

  const startRecording = (shift: number) => { stopPlayback(); setNote(''); setElapsed(0); setRecording({ start: Date.now(), events: [], shift }); };
  function stopRecording() {
    const r = recRef.current;
    recRef.current = null; // so leaving the page right after Stop does not save it twice
    setRecording(null);
    if (!r) return;
    const take = finishTake(r.events, Date.now() - r.start);
    if (!take) { setNote(ct('Nothing was played, so nothing was saved.')); return; }
    const name = freeName((n) => ct('Practice {n} ({date})', { n, date: dayKey() }), rec.list);
    rec.add({ id: Date.now().toString(36), name, at: new Date().toISOString(), shift: r.shift, ...take });
    setNote(ct('Saved: {name}', { name }));
  }
  // Leaving the page, or the app, while recording keeps what was played so far.
  const stopRef = useRef(stopRecording);
  stopRef.current = stopRecording;
  useEffect(() => () => stopRef.current(), []);
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st === 'background') stopRef.current(); if (st !== 'active') stopPlayback(); });
    return () => sub.remove();
  }, [stopPlayback]);

  const play = (r: Recording) => {
    stopPlayback();
    setPlaying(r.id);
    const down = new Set<number>();
    for (const e of r.events) {
      timers.current.push(setTimeout(() => {
        const n = midiOf(e.k, r.shift);
        if (e.d) { down.add(e.k); playNotes.current.add(n); audio.noteOn(n, sound.level.current); }
        else { down.delete(e.k); playNotes.current.delete(n); audio.noteOff(n); }
        setLit([...down]);
      }, e.t + 200));
    }
    timers.current.push(setTimeout(stopPlayback, r.ms + 600));
  };

  return (
    <PlayingScreen title={ct('Harmonium')} lit={lit} onDown={onDown} onUp={onUp}>
      <Para size={16 * s} line={23 * s}>{ct('Press any key to play. Everything here is extra: use it when you want it.')}</Para>
      <LabelPicker x={x} />
      <SaPicker x={x} />
      <DroneControls x={x} />
      <Metronome x={x} />
      <Bellows x={x} allowPump={f.pump} onLevel={sound.setLevel} />
      <GuidedKeyOptions />
      <ListenToMe target={lastKey} shift={state.settings.shift} paused={held > 0 || !!playing} x={x} free />

      <Text accessibilityRole="header" style={[typo('heading', ct('Record (on this phone only)')), { color: t.ink, marginTop: 24, marginBottom: 6 }]}>{ct('Record (on this phone only)')}</Text>
      <View>
        <Para size={14 * s} line={20 * s}>{ct('Records the keys you press and their timing, not the microphone. If you leave this page, what you have played is saved. Recordings stay on this phone and are never uploaded. Delete them any time.')}</Para>
        {recording ? (
          <View style={{ gap: 8, marginTop: 8 }}>
            <Text accessibilityLiveRegion="polite" style={[typo('bodyStrong', recLine, 16 * s), { color: t.ink }]}>{recLine}</Text>
            <Button title={ct('Stop and save')} icon="stop" onPress={stopRecording} />
          </View>
        ) : (
          <View style={{ marginTop: 8 }}>
            <Button title={rec.list.length >= MAX_RECORDINGS ? ct('Full: {n} saved, delete one first', { n: MAX_RECORDINGS }) : ct('Start recording')} icon="radio-button-on" disabled={rec.list.length >= MAX_RECORDINGS} onPress={() => startRecording(state.settings.shift)} />
          </View>
        )}
        {note && !recording ? <Text accessibilityLiveRegion="polite" style={[typo('body', note, 15 * s), { color: t.ink, marginTop: 8 }]}>{note}</Text> : null}
        {rec.list.map((r) => (
          <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, borderTopWidth: 1, borderColor: look.line, marginTop: 8, paddingTop: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>{r.name}</Text>
              <Text style={[typo('small', ct('{time} · {n} notes', { time: '', n: '' }), 13 * s), { color: look.sub }]}>{ct('{time} · {n} notes', { time: clock(r.ms), n: r.events.filter((e) => e.d).length })}</Text>
            </View>
            <Pill label={playing === r.id ? ct('Stop') : ct('Play')} icon={playing === r.id ? 'stop' : 'play'} onPress={() => (playing === r.id ? stopPlayback() : play(r))} accessibilityLabel={playing === r.id ? ct('Stop {name}', { name: r.name }) : ct('Play {name}', { name: r.name })} />
            <Pill label={ct('Delete')} icon="trash-outline" onPress={() => setConfirm(r.id)} accessibilityLabel={ct('Delete {name}', { name: r.name })} />
          </View>
        ))}
        {confirm ? (
          <View style={{ gap: 8, marginTop: 10, padding: 12, borderRadius: radius.chip, backgroundColor: t.sand }}>
            <P style={{ fontSize: 15 * s }}>{confirm === 'all' ? ct('Delete all {n} recordings from this phone? This cannot be undone.', { n: rec.list.length }) : ct('Delete "{name}" from this phone? This cannot be undone.', { name: rec.list.find((r) => r.id === confirm)?.name ?? ct('this recording') })}</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title={ct('Delete')} onPress={() => { if (playing) stopPlayback(); if (confirm === 'all') rec.removeAll(); else rec.remove(confirm); setConfirm(null); }} style={{ flex: 1 }} />
              <Button title={ct('Keep')} tone="ghost" onPress={() => setConfirm(null)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : rec.list.length > 1 ? (
          <Pressable onPress={() => setConfirm('all')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Icon name="trash-outline" size={18} color={look.sub} />
            <Text style={[typo('body', ct('Delete all recordings'), 15 * s), { color: look.sub }]}>{ct('Delete all recordings')}</Text>
          </Pressable>
        ) : null}
      </View>
    </PlayingScreen>
  );
}

