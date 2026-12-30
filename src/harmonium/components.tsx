import React, { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, Pill, radius, Screen, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { Icon } from '@/art/Icon';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useContent } from '@/content';
import type { Experience } from '@/learn/logic';
import { SwitchRow } from '@/learn/screens';
import * as audio from './audio';
import { webSlideProps } from './webKeys';
import { useHarmonium } from './hooks';
import { usePitch, useSur } from './useSay';
import {
  airAfter, BPM_MAX, BPM_MIN, clampBpm, LABELS, NoteEvent, nextBeat, offsetText, pumpAir, SA_OPTIONS, SWARAS, taalBeats, taalOf, TAALS, TaalId,
} from './logic';
import { HomeButton } from '@/page/WayOn';

// Shown instead of a Learn Harmonium screen while the feature is switched off (e.g. an old link).
export function HarmoniumGate({ children }: { children: React.ReactNode }) {
  const ct = useChrome();
  const { on } = useContent();
  if (on('harmonium')) return <>{children}</>;
  return (
    <Screen>
      <StateNote art={LearnPhatti} body={ct('Learn Harmonium is not switched on yet.')}><HomeButton /></StateNote>
    </Screen>
  );
}

const scaled = (x: Experience, n: number) => n * Math.min(x.textScale, 1.35);

function Label({ children, x }: { children: string; x: Experience }) {
  const t = useTheme();
  return <Text accessibilityRole="header" style={[typo('bodyStrong', children, scaled(x, 16)), { color: t.ink, marginTop: 18, marginBottom: 6 }]}>{children}</Text>;
}

// Sargam, Western or no names on the keys.
export function LabelPicker({ x }: { x: Experience }) {
  const ct = useChrome();
  const { state, settings } = useHarmonium();
  return (
    <View>
      <Label x={x}>{ct('Key names')}</Label>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>
        {LABELS.map((l) => <Pill key={l.id} label={ct(l.label)} active={state.settings.labels === l.id} onPress={() => settings({ labels: l.id })} accessibilityLabel={ct('Key names: {name}', { name: ct(l.label) })} />)}
      </View>
    </View>
  );
}

// The scale changer: which pitch Sa sounds at. The keys stay where they are; only the sound moves.
export function SaPicker({ x }: { x: Experience }) {
  const ct = useChrome();
  const pitch = usePitch();
  const { state, settings } = useHarmonium();
  const t = useTheme();
  const cur = state.settings.shift;
  const i = SA_OPTIONS.findIndex((o) => o.shift === cur);
  const saLine = ct('Sa = {name}', { name: SA_OPTIONS[i]?.name ?? 'C' });
  const saHelp = ct('Choose the Sa that suits your voice. The keys stay the same.');
  const pick = (n: number) => settings({ shift: SA_OPTIONS[Math.max(0, Math.min(SA_OPTIONS.length - 1, n))].shift });
  const btn = (icon: 'remove' | 'add', label: string, onPress: () => void, disabled: boolean) => (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled }}
      style={({ pressed }) => ({ width: MIN_TOUCH + 4, height: MIN_TOUCH + 4, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', borderWidth: x.highContrast ? 2 : 1, borderColor: t.line, backgroundColor: t.card, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 })}>
      <Icon name={icon} size={22} color={t.ink} />
    </Pressable>
  );
  return (
    <View>
      <Label x={x}>{ct('Sa (scale)')}</Label>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        {btn('remove', ct('Lower Sa by one step'), () => pick(i - 1), i <= 0)}
        <View accessible accessibilityRole="adjustable" accessibilityLabel={ct('Sa sounds at')} accessibilityValue={{ text: pitch(SA_OPTIONS[i]?.spoken ?? 'C') }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => pick(i + (e.nativeEvent.actionName === 'increment' ? 1 : -1))}
          style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[typo('title', saLine, scaled(x, 22)), { color: t.ink }]}>{saLine}</Text>
          <Text style={[typo('small', saHelp, scaled(x, 13)), { color: x.highContrast ? t.ink : t.sub, textAlign: 'center' }]}>{saHelp}</Text>
        </View>
        {btn('add', ct('Raise Sa by one step'), () => pick(i + 1), i >= SA_OPTIONS.length - 1)}
      </View>
    </View>
  );
}

// Bellows. Plain: drag along the pleats to set the volume. Pump mode (not for little learners or seniors): each
// stroke adds air, which slowly runs out, like a real harmonium. Calls onLevel with the loudness to use right now.
export function Bellows({ x, allowPump, onLevel }: { x: Experience; allowPump: boolean; onLevel: (v: number) => void }) {
  const ct = useChrome();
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
  const nudge = (up: boolean) => {
    if (pump) setAir((a) => (up ? pumpAir(a) : Math.max(0, a - 0.25)));
    else { const v = Math.max(0.05, Math.min(1, vol + (up ? 0.1 : -0.1))); setVol(v); settings({ volume: v }); }
  };
  const web = Platform.OS === 'web' ? webSlideProps(nudge) : null;
  const end = () => { if (!pump) settings({ volume: vol }); };
  return (
    <View>
      <Label x={x}>{pump ? ct('Bellows: pump to add air') : ct('Bellows (volume)')}</Label>
      <View
        {...web}
        onLayout={(e) => { width.current = Math.max(1, e.nativeEvent.layout.width); }}
        onStartShouldSetResponder={() => true}
        onResponderTerminationRequest={() => false}
        onResponderGrant={(e) => { last.current = e.nativeEvent.locationX; if (pump) setAir((a) => pumpAir(a, 0.08)); else setFrom(e.nativeEvent.locationX); }}
        onResponderMove={(e) => {
          const lx = e.nativeEvent.locationX;
          if (pump) { setAir((a) => pumpAir(a, Math.abs(lx - last.current) / width.current * 0.6)); last.current = lx; } else setFrom(lx);
        }}
        onResponderRelease={end}
        onResponderTerminate={end}
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={pump ? ct('Bellows air') : ct('Bellows volume')}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(shown * 100) }}
        accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
        onAccessibilityAction={(e) => nudge(e.nativeEvent.actionName === 'increment')}
        style={[{ height: MIN_TOUCH + 12, borderRadius: radius.chip, backgroundColor: t.sand, overflow: 'hidden', borderWidth: x.highContrast ? 2 : 0, borderColor: t.ink }, web?.style]}
      >
        <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${Math.round(shown * 100)}%`, backgroundColor: t.accent }} />
        <View pointerEvents="none" style={{ flexDirection: 'row', flex: 1, justifyContent: 'space-evenly', alignItems: 'center' }}>
          {Array.from({ length: 12 }, (_, i) => <View key={i} style={{ width: 2, height: '60%', backgroundColor: t.ink, opacity: 0.25 }} />)}
        </View>
      </View>
      {allowPump ? (
        <SwitchRow label={ct('Pump mode')} detail={ct('Air runs out slowly; drag the bellows back and forth to keep playing')} value={state.settings.pump} onChange={(v) => settings({ pump: v })} x={x} />
      ) : null}
    </View>
  );
}

// Sa and Pa drone, with its own volume.
export function DroneControls({ x }: { x: Experience }) {
  const ct = useChrome();
  const sur = useSur();
  const { state, settings } = useHarmonium();
  const t = useTheme();
  const s = state.settings;
  const droneLine = s.droneSa || s.dronePa ? ct('Drone at {n}%. It stops when you leave the harmonium or the app.', { n: Math.round(s.droneVolume * 100) }) : ct('A held Sa (and Pa) to sing and play against.');
  return (
    <View>
      <Label x={x}>{ct('Drone')}</Label>
      <View style={{ flexDirection: 'row', gap: 8 }}>
        <Pill label={sur('Sa')} icon={s.droneSa ? 'radio-button-on' : 'radio-button-off'} active={s.droneSa} onPress={() => settings({ droneSa: !s.droneSa })} accessibilityLabel={s.droneSa ? ct('Sa drone on') : ct('Sa drone off')} />
        <Pill label={sur('Pa')} icon={s.dronePa ? 'radio-button-on' : 'radio-button-off'} active={s.dronePa} onPress={() => settings({ dronePa: !s.dronePa })} accessibilityLabel={s.dronePa ? ct('Pa drone on') : ct('Pa drone off')} />
        <View style={{ flex: 1 }} />
        <Pill label="" icon="volume-low" onPress={() => settings({ droneVolume: Math.max(0.1, Math.round((s.droneVolume - 0.1) * 10) / 10) })} accessibilityLabel={ct('Drone softer')} />
        <Pill label="" icon="volume-high" onPress={() => settings({ droneVolume: Math.min(1, Math.round((s.droneVolume + 0.1) * 10) / 10) })} accessibilityLabel={ct('Drone louder')} />
      </View>
      <Text style={[typo('small', droneLine, scaled(x, 13)), { color: x.highContrast ? t.ink : t.sub, marginTop: 6 }]}>
        {droneLine}
      </Text>
    </View>
  );
}

// Metronome with the taal clap guide. Beats are timed from a fixed start, so they never drift.
export function Metronome({ x, showTaal = true }: { x: Experience; showTaal?: boolean }) {
  const ct = useChrome();
  const { state, settings } = useHarmonium();
  const t = useTheme();
  const { bpm, taal } = state.settings;
  const [on, setOn] = useState(false);
  const [beat, setBeat] = useState(-1);
  const tl = taalOf(taal);
  useEffect(() => {
    if (!on) { setBeat(-1); return; }
    const start = Date.now() + 150;
    let timer: ReturnType<typeof setTimeout>, last = -1;
    const tick = () => {
      const nb = nextBeat(start, bpm, Date.now(), last);
      timer = setTimeout(() => {
        last = nb.index;
        const n = tl ? nb.index % tl.beats : nb.index % 4;
        audio.click(n === 0);
        setBeat(n);
        tick();
      }, Math.max(0, nb.at - Date.now()));
    };
    tick();
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active') setOn(false); });
    return () => { clearTimeout(timer); sub.remove(); };
  }, [on, bpm, tl]);
  const setBpm = (n: number) => settings({ bpm: clampBpm(n) });
  const rangeLine = ct('{a} to {b}. Slow is good: start around 60.', { a: BPM_MIN, b: BPM_MAX });
  return (
    <View>
      <Label x={x}>{ct('Metronome')}</Label>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
        <Pill label="" icon="remove" onPress={() => setBpm(bpm - 5)} accessibilityLabel={ct('Slower')} />
        <View accessible accessibilityRole="adjustable" accessibilityLabel={ct('Tempo')} accessibilityValue={{ text: ct('{n} beats per minute', { n: bpm }) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => setBpm(bpm + (e.nativeEvent.actionName === 'increment' ? 5 : -5))}
          style={{ minWidth: 72, alignItems: 'center' }}>
          <Text style={[type.title, { color: t.ink, fontSize: scaled(x, 22) }]}>{bpm}</Text>
          <Text style={[typo('small', ct('beats/min')), { color: x.highContrast ? t.ink : t.sub }]}>{ct('beats/min')}</Text>
        </View>
        <Pill label="" icon="add" onPress={() => setBpm(bpm + 5)} accessibilityLabel={ct('Faster')} />
        <View style={{ flex: 1 }} />
        <Pill label={on ? ct('Stop') : ct('Start')} icon={on ? 'stop' : 'play'} active={on} onPress={() => setOn(!on)} accessibilityLabel={on ? ct('Stop the metronome') : ct('Start the metronome')} />
      </View>
      <Text style={[typo('small', rangeLine), { color: x.highContrast ? t.ink : t.sub, marginTop: 4 }]}>{rangeLine}</Text>
      {showTaal ? (
        <>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 10 }}>
            {TAALS.map((tt) => <Pill key={tt.id} label={`${ct(tt.name)} ${tt.beats}`} active={taal === tt.id} onPress={() => settings({ taal: tt.id })} accessibilityLabel={ct('{name}, {n} beats', { name: ct(tt.name), n: tt.beats })} />)}
          </View>
          {tl ? <TaalGuide id={tl.id} beat={beat} x={x} /> : null}
        </>
      ) : null}
    </View>
  );
}

// Clap (tali), wave (khali) or tap for each beat of the cycle; the current beat is lit while the metronome runs.
export function TaalGuide({ id, beat, x }: { id: TaalId; beat: number; x: Experience }) {
  const ct = useChrome();
  const t = useTheme();
  const tl = taalOf(id);
  if (!tl) return null;
  const beats = taalBeats(tl);
  const size = Math.max(MIN_TOUCH, scaled(x, 44));
  const guideLine = ct('{name}: {groups} beats. Clap on the hand, wave on the open hand, tap a finger on the rest. Beat 1 is sam.', { name: ct(tl.name), groups: tl.groups.join(' + ') });
  return (
    <View style={{ marginTop: 10 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
        {beats.map((b, i) => {
          const now = beat === i;
          const icon = b.action === 'clap' ? 'hand-left' : b.action === 'wave' ? 'hand-right-outline' : 'ellipse-outline';
          return (
            <View key={i} accessible accessibilityLabel={ct(b.sam
              ? (b.action === 'clap' ? 'Beat {n}, sam: clap' : b.action === 'wave' ? 'Beat {n}, sam: wave' : 'Beat {n}, sam: tap')
              : (b.action === 'clap' ? 'Beat {n}: clap' : b.action === 'wave' ? 'Beat {n}: wave' : 'Beat {n}: tap'), { n: b.n })}
              style={{ width: size, height: size + 14, borderRadius: radius.chip, alignItems: 'center', justifyContent: 'center', backgroundColor: now ? t.accent : b.sam ? t.sand : t.card, borderWidth: x.highContrast ? 2 : 1, borderColor: now ? t.ink : t.line }}>
              <Icon name={icon} size={18} color={now ? t.onAccent : t.ink} />
              <Text style={[type.small, { color: now ? t.onAccent : t.ink, fontSize: 12 }]}>{b.n}</Text>
            </View>
          );
        })}
      </View>
      <Text style={[typo('small', guideLine, scaled(x, 13)), { color: x.highContrast ? t.ink : t.sub, marginTop: 6 }]}>
        {guideLine}
      </Text>
    </View>
  );
}

// The notation of a piece, one chip per note; played notes fade, the next one is lit.
export function NotationView({ events, at, x }: { events: NoteEvent[]; at: number; x: Experience }) {
  const ct = useChrome();
  const sur = useSur();
  const t = useTheme();
  let step = -1;
  return (
    <View accessible accessibilityLabel={ct('Notation: {list}', { list: events.map((e) => eventSpoken(e, ct, sur)).join(', ') })} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6 }}>
      {events.map((e, i) => {
        if (e.kind !== 'rest') step++;
        const done = e.kind !== 'rest' && step < at, next = e.kind !== 'rest' && step === at;
        return (
          <View key={i} style={{ minWidth: 36, paddingHorizontal: 8, paddingVertical: 6, borderRadius: radius.chip, alignItems: 'center', backgroundColor: next ? t.accent : t.card, borderWidth: x.highContrast ? 2 : 1, borderColor: next ? t.ink : t.line, opacity: done ? 0.45 : 1 }}>
            <NoteText e={e} color={next ? t.onAccent : t.ink} size={scaled(x, 16)} />
            {e.beats !== 1 ? <Text style={[typo('small', ct('{n} beats', { n: '' }), 13), { color: next ? t.onAccent : t.sub }]}>{ct('{n} beats', { n: e.beats })}</Text> : null}
          </View>
        );
      })}
    </View>
  );
}
function NoteText({ e, color, size }: { e: NoteEvent; color: string; size: number }) {
  const ct = useChrome(), sur = useSur();
  if (e.kind === 'rest') return <Text style={[typo('bodyStrong', ct('rest'), size), { color }]}>{ct('rest')}</Text>;
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {e.offsets.map((o, i) => {
        const s = SWARAS[((o % 12) + 12) % 12], oct = Math.floor(o / 12);
        return (
          <View key={i} style={{ alignItems: 'center' }}>
            <View style={{ height: 6, flexDirection: 'row', gap: 2 }}>
              {oct > 0 ? Array.from({ length: oct }, (_, k) => <View key={k} style={{ width: 4, height: 4, borderRadius: radius.round, backgroundColor: color }} />) : null}
              {s.tivra ? <View style={{ width: 2, height: 6, backgroundColor: color }} /> : null}
            </View>
            <Text style={[sur(s.name) === s.name ? { ...type.bodyStrong, fontSize: size, lineHeight: size + 4 } : typo('bodyStrong', sur(s.name), size), { color, textDecorationLine: s.komal ? 'underline' : 'none' }]}>{sur(s.name)}</Text>
            <View style={{ height: 6, flexDirection: 'row', gap: 2 }}>
              {oct < 0 ? Array.from({ length: -oct }, (_, k) => <View key={k} style={{ width: 4, height: 4, borderRadius: radius.round, backgroundColor: color }} />) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
const OCT_WORD = (o: number) => (o >= 12 ? 'high ' : o < 0 ? 'low ' : '');
type Ct = (en: string, values?: Record<string, string | number>) => string;
export function eventSpoken(e: NoteEvent, ct: Ct, sur: (names: string) => string): string {
  const beats = e.beats !== 1 ? ` ${ct('{n} beats', { n: e.beats })}` : '';
  if (e.kind === 'rest') return ct('rest') + beats;
  const names = e.offsets.map((o) => { const s = SWARAS[((o % 12) + 12) % 12]; return `${OCT_WORD(o)}${s.komal ? 'komal ' : s.tivra ? 'tivra ' : ''}${s.name}`; });
  return `${e.kind === 'chord' ? `${ct('chord')} ` : ''}${sur(names.join(' and '))}${beats}`;
}
export const notationText = (events: NoteEvent[]) => events.map((e) => (e.kind === 'rest' ? '_' : e.offsets.map(offsetText).join('+')) + (e.beats !== 1 ? ':' + e.beats : '')).join(' ');
