import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { Button, MIN_TOUCH, P, Pill, radius, type, useTheme } from '@/ui';
import { Icon } from '@/art/Icon';
import { useLook } from '@/learn/hooks';
import { dayKey } from '@/learn/logic';
import * as audio from '@/harmonium/audio';
import { Bellows, DroneControls, HarmoniumGate, LabelPicker, Metronome, SaPicker } from '@/harmonium/components';
import { ListenToMe } from '@/harmonium/coachUi';
import { useFeel, useHarmonium, useRecordings } from '@/harmonium/hooks';
import { cleanEvents, KeyEvent, MAX_EVENTS, MAX_RECORD_MS, MAX_RECORDINGS, midiOf, Recording } from '@/harmonium/logic';
import { PlayingScreen, useKeySound } from '@/harmonium/screens';
import { GuidedKeyOptions } from '@/harmonium/GuidedUi';

export default function InstrumentScreen() {
  return <HarmoniumGate><Instrument /></HarmoniumGate>;
}

const clock = (ms: number) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

function Instrument() {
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
  const { state } = useHarmonium();
  const s = x.textScale;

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

  const startRecording = (shift: number) => { stopPlayback(); setElapsed(0); setRecording({ start: Date.now(), events: [], shift }); };
  function stopRecording() {
    const r = recRef.current;
    setRecording(null);
    if (!r) return;
    // Keys still down when recording stops are let go at that moment.
    const end = Date.now() - r.start;
    const open = new Set<number>();
    for (const e of r.events) { if (e.d) open.add(e.k); else open.delete(e.k); }
    const events = cleanEvents([...r.events, ...[...open].map((k) => ({ t: Math.min(end, MAX_RECORD_MS), k, d: 0 }))]);
    if (!events.length) return;
    const n = rec.list.length + 1;
    rec.add({ id: Date.now().toString(36), name: `Practice ${n} (${dayKey()})`, at: new Date().toISOString(), shift: r.shift, ms: events[events.length - 1].t, events });
  }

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
    <PlayingScreen title="Harmonium" lit={lit} onDown={onDown} onUp={onUp}>
      <SaPicker x={x} />
      <ListenToMe target={lastKey} shift={state.settings.shift} paused={held > 0 || !!playing} x={x} free />
      <Bellows x={x} allowPump={f.pump} onLevel={sound.setLevel} />
      <DroneControls x={x} />
      <Metronome x={x} />
      <LabelPicker x={x} />
      <GuidedKeyOptions />

      <Text accessibilityRole="header" style={[type.heading, { color: t.ink, marginTop: 24, marginBottom: 6 }]}>Record (on this phone only)</Text>
      <View>
        <P style={{ fontSize: 14 * s, lineHeight: 20 * s }}>Records the keys you press and their timing, not the microphone. Recordings stay on this phone and are never uploaded. Delete them any time.</P>
        {recording ? (
          <View style={{ gap: 8, marginTop: 8 }}>
            <Text accessibilityLiveRegion="polite" style={[type.bodyStrong, { color: t.ink, fontSize: 16 * s }]}>Recording {clock(elapsed)} (up to {MAX_RECORD_MS / 60000} minutes)</Text>
            <Button title="Stop and save" icon="stop" onPress={stopRecording} />
          </View>
        ) : (
          <View style={{ marginTop: 8 }}>
            <Button title={rec.list.length >= MAX_RECORDINGS ? `Full: ${MAX_RECORDINGS} saved, delete one first` : 'Start recording'} icon="radio-button-on" onPress={() => { if (rec.list.length < MAX_RECORDINGS) startRecording(state.settings.shift); }} />
          </View>
        )}
        {rec.list.map((r) => (
          <View key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 56, borderTopWidth: 1, borderColor: look.line, marginTop: 8, paddingTop: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={[type.bodyStrong, { color: t.ink, fontSize: 15 * s }]}>{r.name}</Text>
              <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{clock(r.ms)} · {r.events.filter((e) => e.d).length} notes</Text>
            </View>
            <Pill label={playing === r.id ? 'Stop' : 'Play'} icon={playing === r.id ? 'stop' : 'play'} onPress={() => (playing === r.id ? stopPlayback() : play(r))} accessibilityLabel={`${playing === r.id ? 'Stop' : 'Play'} ${r.name}`} />
            <Pill label="Delete" icon="trash-outline" onPress={() => setConfirm(r.id)} accessibilityLabel={`Delete ${r.name}`} />
          </View>
        ))}
        {confirm ? (
          <View style={{ gap: 8, marginTop: 10, padding: 12, borderRadius: radius.chip, backgroundColor: t.sand }}>
            <P style={{ fontSize: 15 * s }}>{confirm === 'all' ? `Delete all ${rec.list.length} recordings from this phone? This cannot be undone.` : `Delete "${rec.list.find((r) => r.id === confirm)?.name ?? 'this recording'}" from this phone? This cannot be undone.`}</P>
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <Button title="Delete" onPress={() => { if (playing) stopPlayback(); if (confirm === 'all') rec.removeAll(); else rec.remove(confirm); setConfirm(null); }} style={{ flex: 1 }} />
              <Button title="Keep" tone="ghost" onPress={() => setConfirm(null)} style={{ flex: 1 }} />
            </View>
          </View>
        ) : rec.list.length > 1 ? (
          <Pressable onPress={() => setConfirm('all')} accessibilityRole="button" style={{ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 6 }}>
            <Icon name="trash-outline" size={18} color={look.sub} />
            <Text style={[type.body, { color: look.sub, fontSize: 15 * s }]}>Delete all recordings</Text>
          </Pressable>
        ) : null}
      </View>
    </PlayingScreen>
  );
}

