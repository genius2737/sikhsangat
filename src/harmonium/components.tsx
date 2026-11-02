import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Platform, Pressable, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import { Ionicons } from '@expo/vector-icons';
import { Card, MIN_TOUCH, P, Pill, radius, Screen, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import type { Experience } from '@/learn/logic';
import { SwitchRow } from '@/learn/screens';
import * as audio from './audio';
import { useHarmonium } from './hooks';
import {
  airAfter, BPM_MAX, BPM_MIN, clampBpm, LABELS, NoteEvent, nextBeat, offsetText, pumpAir, SA_OPTIONS, SWARAS, taalBeats, taalOf, TAALS, TaalId,
} from './logic';

// Shown instead of a Learn Harmonium screen while the feature is switched off (e.g. an old link).
export function HarmoniumGate({ children }: { children: React.ReactNode }) {
  const { on } = useContent();
  if (on('harmonium')) return <>{children}</>;
  return (
    <Screen>
      <Card><P>Learn Harmonium is not switched on yet.</P></Card>
    </Screen>
  );
}

// The playing screens may turn sideways (more keys fit); the rest of the app stays upright.
export function useLandscapeAllowed() {
  useFocusEffect(useCallback(() => {
    if (Platform.OS === 'web') return undefined;
    ScreenOrientation.unlockAsync().catch(() => {});
    return () => { ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {}); };
  }, []));
}

const scaled = (x: Experience, n: number) => n * Math.min(x.textScale, 1.35);

function Label({ children, x }: { children: React.ReactNode; x: Experience }) {
  const t = useTheme();
  return <Text style={[type.overline, { color: x.highContrast ? t.ink : t.sub, marginTop: 14, marginBottom: 6, fontSize: scaled(x, 13) }]}>{children}</Text>;
}

// Sargam, Western or no names on the keys.
export function LabelPicker({ x }: { x: Experience }) {
  const { state, settings } = useHarmonium();
  return (
    <View>
      <Label x={x}>KEY NAMES</Label>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {LABELS.map((l) => <Pill key={l.id} label={l.label} active={state.settings.labels === l.id} onPress={() => settings({ labels: l.id })} accessibilityLabel={`Key names: ${l.label}`} />)}
      </View>
    </View>
  );
}

// The scale changer: which pitch Sa sounds at. The keys stay where they are; only the sound moves.
export function SaPicker({ x }: { x: Experience }) {
  const { state, settings } = useHarmonium();
  const t = useTheme();
  const cur = state.settings.shift;
  const i = SA_OPTIONS.findIndex((o) => o.shift === cur);
  const pick = (n: number) => settings({ shift: SA_OPTIONS[Math.max(0, Math.min(SA_OPTIONS.length - 1, n))].shift });
  const btn = (icon: 'remove' | 'add', label: string, onPress: () => void, disabled: boolean) => (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
      style={({ pressed }) => ({ width: MIN_TOUCH + 4, height: MIN_TOUCH + 4, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: x.highContrast ? 2 : 1, borderColor: t.line, backgroundColor: t.card, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 })}>
      <Ionicons name={icon} size={22} color={t.ink} />
    </Pressable>
  );
  return (
    <View>
      <Label x={x}>SA (SCALE)</Label>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {btn('remove', 'Lower Sa by one step', () => pick(i - 1), i <= 0)}
        <View accessible accessibilityRole="adjustable" accessibilityLabel="Sa sounds at" accessibilityValue={{ text: SA_OPTIONS[i]?.spoken ?? 'C' }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => pick(i + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
          style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[type.title, { color: t.ink, fontSize: scaled(x, 22) }]}>Sa = {SA_OPTIONS[i]?.name ?? 'C'}</Text>
          <Text style={[type.small, { color: x.highContrast ? t.ink : t.sub, fontSize: scaled(x, 13), textAlign: 'center' }]}>Choose the Sa that suits your voice. The keys stay the same.</Text>
        </View>
        {btn('add', 'Raise Sa by one step', () => pick(i + 1), i >= SA_OPTIONS.length - 1)}
      </View>
    </View>
  );
}

// Bellows. Plain: drag along the pleats to set the volume. Pump mode (not for little learners or seniors): each
// stroke adds air, which slowly runs out, like a real harmonium. Calls onLevel with the loudness to use right now.
export function Bellows({ x, allowPump, onLevel }: { x: Experience; allowPump: boolean; onLevel: (v: number) => void }) {
  const { state, settings } = useHarmonium();
  const t = useTheme();
  const pump = allowPump && state.settings.pump;
  const [vol, setVol] = useState(state.settings.volume);
  const [air, setAir] = useState(0.6);
  const width = useRef(1);
  const last = useRef(0);
  const level = pump ? air * vol : vol;
  const levelRef = useRef(onLevel);
  levelRef.current = onLevel;
  useEffect(() => { levelRef.current(level); audio.setLevel(level); }, [level]);
  useEffect(() => {
    if (!pump) return;
    const id = setInterval(() => setAir((a) => airAfter(a, 200)), 200);
    return () => clearInterval(id);
  }, [pump]);
  const setFrom = (lx: number) => setVol(Math.max(0.05, Math.min(1, lx / width.current)));
  const shown = pump ? air : vol;
  return (
    <View>
      <Label x={x}>{pump ? 'BELLOWS: PUMP TO ADD AIR' : 'BELLOWS (VOLUME)'}</Label>
      <View
        onLayout={(e) => { width.current = Math.max(1, e.nativeEvent.layout.width); }}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => { last.current = e.nativeEvent.locationX; if (pump) setAir((a) => pumpAir(a, 0.08)); else setFrom(e.nativeEvent.locationX); }}
        onResponderMove={(e) => {
          const lx = e.nativeEvent.locationX;
          if (pump) { setAir((a) => pumpAir(a, Math.abs(lx - last.current) / width.current * 0.6)); last.current = lx; } else setFrom(lx);
        }}
        onResponderRelease={() => { if (!pump) settings({ volume: vol }); }}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={pump ? 'Bellows air' : 'Bellows volume'}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(shown * 100) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => {
          const up = e.nativeEvent.actionName === 'increment';
          if (pump) setAir((a) => (up ? pumpAir(a) : Math.max(0, a - 0.25)));
          else { const v = Math.max(0.05, Math.min(1, vol + (up ? 0.1 : -0.1))); setVol(v); settings({ volume: v }); }
        }}
        style={{ height: MIN_TOUCH + 12, borderRadius: radius.chip, backgroundColor: t.sand, overflow: 'hidden', borderWidth: x.highContrast ? 2 : 0, borderColor: t.ink }}
      >
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.round(shown * 100)}%`, backgroundColor: t.accent }} />
        <View pointerEvents="none" style={{ flexDirection: 'row', flex: 1, justifyContent: 'space-evenly', alignItems: 'center' }}>
          {Array.from({ length: 12 }, (_, i) => <View key={i} style={{ width: 2, height: '60%', backgroundColor: t.ink, opacity: 0.25 }} />)}
        </View>
      </View>
      {allowPump ? (
        <SwitchRow label="Pump mode" detail="Air runs out slowly; drag the bellows back and forth to keep playing" value={state.settings.pump} onChange={(v) => settings({ pump: v })} x={x} />
      ) : null}
    </View>
  );
}

// Sa and Pa drone, with its own volume.
export function DroneControls({ x }: { x: Experience }) {
  const { state, settings } = useHarmonium();
  const t = useTheme();
  const s = state.settings;
  return (
    <View>
      <Label x={x}>DRONE</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pill label="Sa" icon={s.droneSa ? 'radio-button-on' : 'radio-button-off'} active={s.droneSa} onPress={() => settings({ droneSa: !s.droneSa })} accessibilityLabel={`Sa drone ${s.droneSa ? 'on' : 'off'}`} />
        <Pill label="Pa" icon={s.dronePa ? 'radio-button-on' : 'radio-button-off'} active={s.dronePa} onPress={() => settings({ dronePa: !s.dronePa })} accessibilityLabel={`Pa drone ${s.dronePa ? 'on' : 'off'}`} />
        <View style={{ flex: 1 }} />
        <Pill label="" icon="volume-low" onPress={() => settings({ droneVolume: Math.max(0.1, Math.round((s.droneVolume - 0.1) * 10) / 10) })} accessibilityLabel="Drone softer" />
        <Pill label="" icon="volume-high" onPress={() => settings({ droneVolume: Math.min(1, Math.round((s.droneVolume + 0.1) * 10) / 10) })} accessibilityLabel="Drone louder" />
      </View>
      <Text style={[type.small, { color: x.highContrast ? t.ink : t.sub, marginTop: 6, fontSize: scaled(x, 13) }]}>
        {s.droneSa || s.dronePa ? `Drone at ${Math.round(s.droneVolume * 100)}%. It stops when you leave the harmonium or the app.` : 'A held Sa (and Pa) to sing and play against.'}
      </Text>
    </View>
  );
}

// Metronome with the taal clap guide. Beats are timed from a fixed start, so they never drift.
export function Metronome({ x, showTaal = true }: { x: Experience; showTaal?: boolean }) {
  const { state, settings } = useHarmonium();
  const t = useTheme();
  const { bpm, taal } = state.settings;
  const [on, setOn] = useState(false);
  const [beat, setBeat] = useState(-1);
  const tl = taalOf(taal);
  useEffect(() => {
    if (!on) { setBeat(-1); return; }
    const start = Date.now() + 150;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const nb = nextBeat(start, bpm, Date.now());
      timer = setTimeout(() => {
        const n = tl ? nb.index % tl.beats : nb.index % 4;
        audio.click(n === 0);
        setBeat(n);
        tick();
      }, Math.max(0, nb.at - Date.now()));
    };
    tick();
    return () => clearTimeout(timer);
  }, [on, bpm, tl]);
  const setBpm = (n: number) => settings({ bpm: clampBpm(n) });
  return (
    <View>
      <Label x={x}>METRONOME</Label>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
        <Pill label="" icon="remove" onPress={() => setBpm(bpm - 5)} accessibilityLabel="Slower" />
        <View accessible accessibilityRole="adjustable" accessibilityLabel="Tempo" accessibilityValue={{ text: `${bpm} beats per minute` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => setBpm(bpm + (e.nativeEvent.actionName === 'increment' ? 5 : -5))}
          style={{ minWidth: 72, alignItems: 'center' }}>
          <Text style={[type.title, { color: t.ink, fontSize: scaled(x, 22) }]}>{bpm}</Text>
          <Text style={[type.small, { color: x.highContrast ? t.ink : t.sub }]}>beats/min</Text>
        </View>
        <Pill label="" icon="add" onPress={() => setBpm(bpm + 5)} accessibilityLabel="Faster" />
        <View style={{ flex: 1 }} />
        <Pill label={on ? 'Stop' : 'Start'} icon={on ? 'stop' : 'play'} active={on} onPress={() => setOn(!on)} accessibilityLabel={on ? 'Stop the metronome' : 'Start the metronome'} />
      </View>
      <Text style={[type.small, { color: x.highContrast ? t.ink : t.sub, marginTop: 4 }]}>{BPM_MIN} to {BPM_MAX}. Slow is good: start around 60.</Text>
      {showTaal ? (
        <>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {TAALS.map((tt) => <Pill key={tt.id} label={`${tt.name} ${tt.beats}`} active={taal === tt.id} onPress={() => settings({ taal: tt.id })} accessibilityLabel={`${tt.name}, ${tt.beats} beats`} />)}
          </View>
          {tl ? <TaalGuide id={tl.id} beat={beat} x={x} /> : null}
        </>
      ) : null}
    </View>
  );
}

// Clap (tali), wave (khali) or tap for each beat of the cycle; the current beat is lit while the metronome runs.
export function TaalGuide({ id, beat, x }: { id: TaalId; beat: number; x: Experience }) {
  const t = useTheme();
  const tl = taalOf(id);
  if (!tl) return null;
  const beats = taalBeats(tl);
  const size = Math.max(MIN_TOUCH, scaled(x, 44));
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {beats.map((b, i) => {
          const now = beat === i;
          const icon = b.action === 'clap' ? 'hand-left' : b.action === 'wave' ? 'hand-right-outline' : 'ellipse-outline';
          return (
            <View key={i} accessible accessibilityLabel={`Beat ${b.n}${b.sam ? ', sam' : ''}: ${b.action === 'clap' ? 'clap' : b.action === 'wave' ? 'wave' : 'tap'}`}
              style={{ width: size, height: size + 14, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', backgroundColor: now ? t.accent : b.sam ? t.sand : t.card, borderWidth: x.highContrast ? 2 : 1, borderColor: now ? t.ink : t.line }}>
              <Ionicons name={icon} size={18} color={now ? t.onAccent : t.ink} />
              <Text style={[type.small, { color: now ? t.onAccent : t.ink, fontSize: 12 }]}>{b.n}</Text>
            </View>
          );
        })}
      </View>
      <Text style={[type.small, { color: x.highContrast ? t.ink : t.sub, marginTop: 6, fontSize: scaled(x, 13) }]}>
        {tl.name}: {tl.groups.join(' + ')} beats. Clap on the hand, wave on the open hand, tap a finger on the rest. Beat 1 is sam.
      </Text>
    </View>
  );
}

// The notation of a piece, one chip per note; played notes fade, the next one is lit.
export function NotationView({ events, at, x }: { events: NoteEvent[]; at: number; x: Experience }) {
  const t = useTheme();
  let step = -1;
  return (
    <View accessible accessibilityLabel={`Notation: ${events.map(eventSpoken).join(', ')}`} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {events.map((e, i) => {
        if (e.kind !== 'rest') step++;
        const done = e.kind !== 'rest' && step < at, next = e.kind !== 'rest' && step === at;
        return (
          <View key={i} style={{ minWidth: 36, paddingHorizontal: 8, paddingVertical: 6, borderRadius: 10, alignItems: 'center', backgroundColor: next ? t.accent : t.card, borderWidth: x.highContrast ? 2 : 1, borderColor: next ? t.ink : t.line, opacity: done ? 0.45 : 1 }}>
            <NoteText e={e} color={next ? t.onAccent : t.ink} size={scaled(x, 16)} />
            {e.beats !== 1 ? <Text style={[type.small, { color: next ? t.onAccent : t.sub, fontSize: 13 }]}>{e.beats} beats</Text> : null}
          </View>
        );
      })}
    </View>
  );
}
function NoteText({ e, color, size }: { e: NoteEvent; color: string; size: number }) {
  if (e.kind === 'rest') return <Text style={[type.bodyStrong, { color, fontSize: size }]}>rest</Text>;
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {e.offsets.map((o, i) => {
        const s = SWARAS[((o % 12) + 12) % 12], oct = Math.floor(o / 12);
        return (
          <View key={i} style={{ alignItems: 'center' }}>
            <View style={{ height: 6, flexDirection: 'row', gap: 2 }}>
              {oct > 0 ? Array.from({ length: oct }, (_, k) => <View key={k} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />) : null}
              {s.tivra ? <View style={{ width: 2, height: 6, backgroundColor: color }} /> : null}
            </View>
            <Text style={[type.bodyStrong, { color, fontSize: size, lineHeight: size + 4, textDecorationLine: s.komal ? 'underline' : 'none' }]}>{s.name}</Text>
            <View style={{ height: 6, flexDirection: 'row', gap: 2 }}>
              {oct < 0 ? Array.from({ length: -oct }, (_, k) => <View key={k} style={{ width: 4, height: 4, borderRadius: 2, backgroundColor: color }} />) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
const OCT_WORD = (o: number) => (o >= 12 ? 'high ' : o < 0 ? 'low ' : '');
export function eventSpoken(e: NoteEvent): string {
  if (e.kind === 'rest') return `rest${e.beats !== 1 ? ` ${e.beats} beats` : ''}`;
  const names = e.offsets.map((o) => { const s = SWARAS[((o % 12) + 12) % 12]; return `${OCT_WORD(o)}${s.komal ? 'komal ' : s.tivra ? 'tivra ' : ''}${s.name}`; });
  return `${e.kind === 'chord' ? 'chord ' : ''}${names.join(' and ')}${e.beats !== 1 ? ` ${e.beats} beats` : ''}`;
}
export const notationText = (events: NoteEvent[]) => events.map((e) => (e.kind === 'rest' ? '_' : e.offsets.map(offsetText).join('+')) + (e.beats !== 1 ? ':' + e.beats : '')).join(' ');
