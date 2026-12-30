// The parts of the Drone and practice screen (feat_harm_drone): the drone, and the sargam pattern trainer.
// Rules are in src/harmonium/drone.ts, the drone's sound in droneAudio.ts, the notes of the trainer use the keys' own
// sound (audio.ts), so the trainer sounds like the harmonium and sits over the drone.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Pressable, Text, View } from 'react-native';
import { Dropdown } from '@/dropdown/Dropdown';
import { Button, MIN_TOUCH, Pill, radius, type, typo, useTheme } from '@/ui';
import { Words } from './Words';
import { Icon } from '@/art/Icon';
import { useChrome } from '@/chrome/useChrome';
import { SwitchRow } from '@/learn/screens';
import type { Experience } from '@/learn/logic';
import * as audio from './audio';
import { useContent } from '@/content';
import { useOwnPlayer } from '@/inpage/hooks';
import { useHarmonium } from './hooks';
import { useSur } from './useSay';
import { BPM_MAX, BPM_MIN, clampBpm, MIDDLE_SA, midiOf } from './logic';
import {
  ALANKARS, alankarOf, DIRECTIONS, groupText, holdMs, noteWord, PACES, paceMs, STYLES,
  stepVolume, TUNINGS, tuningOf, trainerGroups, trainerNotes, trainerTick, type AlankarId, type Direction, type DroneStyle, type Pace, type Tuning,
} from './drone';
import { prepareDrone, startDrone, stopDrone } from './droneAudio';

const big = (x: Experience, n: number) => n * Math.min(x.textScale, 1.35);

function Heading({ children, x }: { children: React.ReactNode; x: Experience }) {
  const t = useTheme();
  return <Words accessibilityRole="header" v="bodyStrong" size={big(x, 16)} style={{ color: t.ink, marginTop: 16, marginBottom: 6 }}>{children}</Words>;
}
function Hint({ children, x }: { children: React.ReactNode; x: Experience }) {
  const t = useTheme();
  return <Words v="small" size={big(x, 13)} line={big(x, 19)} style={{ color: x.highContrast ? t.ink : t.sub, marginTop: 6 }}>{children}</Words>;
}
const Row = ({ children }: { children: React.ReactNode }) => <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }}>{children}</View>;

// A round button with one icon (minus, plus), at least 48 px.
function Round({ icon, label, onPress, disabled }: { icon: 'remove' | 'add'; label: string; onPress: () => void; disabled?: boolean }) {
  const t = useTheme();
  return (
    <Pressable onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: !!disabled }}
      style={({ pressed }) => ({ width: MIN_TOUCH + 4, height: MIN_TOUCH + 4, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: t.line, backgroundColor: t.card, opacity: disabled ? 0.4 : pressed ? 0.8 : 1 })}>
      <Icon name={icon} size={22} color={t.ink} />
    </Pressable>
  );
}

// ---------- the drone ----------
// `children` (the choice of Sa) stands right under the Start button, before the finer choices.
export function DronePanel({ x, onSounding, children }: { x: Experience; onSounding: (on: boolean) => void; children?: React.ReactNode }) {
  const ct = useChrome();
  const sur = useSur();
  const t = useTheme();
  const { state, settings } = useHarmonium();
  const { shift, droneVolume } = state.settings;
  const [style, setStyle] = useState<DroneStyle>('tanpura');
  const [tuning, setTuning] = useState<Tuning>('pa');
  const [pace, setPace] = useState<Pace>('medium');
  const [on, setOn] = useState(false);
  const sounding = useRef(onSounding);
  sounding.current = onSounding;
  useEffect(() => { sounding.current(on); }, [on]);
  useOwnPlayer(on, () => setOn(false), 'lesson'); // kirtan started again, or another page, ends it

  // The sound set (feat_harm_reed_sound). Set here as well as in useInstrument: this panel's effects run before the
  // screen's, so the drone below already opens the chosen set (a second call with the same value does nothing).
  const reed = useContent().on('harm_reed_sound');
  useEffect(() => { audio.setReedSound(reed); }, [reed]);
  // Starts, or follows a change of Sa, tuning, style, pace, volume or sound set while it plays.
  useEffect(() => {
    if (!on) { stopDrone(); return; }
    startDrone({ style, tuning, shift, volume: droneVolume, intervalMs: paceMs(pace) });
  }, [on, style, tuning, shift, droneVolume, pace, reed]);
  useEffect(() => { prepareDrone(shift, tuning); }, [shift, tuning, reed]);
  // Quiet when the app goes to the background or the screen closes.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active') setOn(false); });
    return () => { sub.remove(); stopDrone(); };
  }, []);

  const pct = Math.round(droneVolume * 100);
  const tn = tuningOf(tuning);
  return (
    <View>
      <Heading x={x}>{ct('Drone')}</Heading>
      <Button title={on ? ct('Stop the drone') : ct('Start the drone')} icon={on ? 'stop' : 'play'} tone={on ? 'ghost' : 'accent'} onPress={() => setOn(!on)}
        accessibilityLabel={on ? ct('Stop the drone') : ct('Start the drone')} />
      <Hint x={x}>{on ? ct('The drone keeps playing under the pattern trainer below. It stops when you leave this screen or the app.') : ct('A steady Sa to sing and play against. Start it, then practise under it.')}</Hint>

      {children}

      <View style={{ marginTop: 14 }}><Row>
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={ct('Sound')} value={style} choices={STYLES.map((s) => ({ value: s.id, label: ct(s.name) }))} onChange={setStyle} />
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={ct('First string')} value={tuning} choices={TUNINGS.map((tt) => ({ value: tt.id, label: sur(tt.name) }))} onChange={setTuning} />
        {style === 'tanpura' ? <Dropdown style={{ flex: 1, minWidth: 150 }} label={ct('How fast')} value={pace} choices={PACES.map((p) => ({ value: p.id, label: ct(p.name) }))} onChange={setPace} /> : null}
      </Row></View>
      <Hint x={x}>{ct(STYLES.find((s) => s.id === style)?.detail ?? '')} {ct(tn.detail)}</Hint>

      <Heading x={x}>{ct('Drone volume')}</Heading>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Round icon="remove" label={ct('Drone softer')} disabled={droneVolume <= 0.1} onPress={() => settings({ droneVolume: stepVolume(droneVolume, false) })} />
        <View accessible accessibilityRole="adjustable" accessibilityLabel={ct('Drone volume')} accessibilityValue={{ text: `${pct}%` }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => settings({ droneVolume: stepVolume(droneVolume, e.nativeEvent.actionName === 'increment') })}
          style={{ flex: 1 }}>
          <Text style={[type.title, { color: t.ink, textAlign: 'center', fontSize: big(x, 22) }]}>{pct}%</Text>
          <View style={{ height: 10, borderRadius: radius.round, backgroundColor: t.sand, overflow: 'hidden', marginTop: 4 }}>
            <View style={{ width: `${pct}%`, height: '100%', backgroundColor: t.accent }} />
          </View>
        </View>
        <Round icon="add" label={ct('Drone louder')} disabled={droneVolume >= 1} onPress={() => settings({ droneVolume: stepVolume(droneVolume, true) })} />
      </View>
      <Hint x={x}>{ct('Made by the app from its own reed sound, not recorded from a real tanpura.')}</Hint>
    </View>
  );
}

// ---------- the pattern trainer ----------
export function TrainerPanel({ x, onSounding }: { x: Experience; onSounding: (on: boolean) => void }) {
  const ct = useChrome();
  const sur = useSur();
  const t = useTheme();
  const { state, settings } = useHarmonium();
  const { shift, volume, bpm } = state.settings;
  const [pattern, setPattern] = useState<AlankarId>('three');
  const [dir, setDir] = useState<Direction>('both');
  const [repeat, setRepeat] = useState(false);
  const [on, setOn] = useState(false);
  const [at, setAt] = useState(-1); // the note now sounding, an index into the whole run
  const sounding = useRef(onSounding);
  sounding.current = onSounding;
  useEffect(() => { sounding.current(on); }, [on]);
  useOwnPlayer(on, () => setOn(false), 'lesson');

  const groups = useMemo(() => trainerGroups(pattern, dir), [pattern, dir]);
  const notes = useMemo(() => trainerNotes(pattern, dir), [pattern, dir]);
  const live = useRef({ shift, volume });
  live.current = { shift, volume };

  useEffect(() => {
    if (!on) { setAt(-1); return; }
    const start = Date.now() + 200;
    let timer: ReturnType<typeof setTimeout>, release: ReturnType<typeof setTimeout>;
    let last: number | null = null, played = -1;
    const letGo = () => { if (last != null) { audio.noteOff(last); last = null; } };
    const next = () => {
      const tick = trainerTick(start, bpm, Date.now(), notes.length, repeat, played);
      if (tick.done) { release = setTimeout(() => { letGo(); setOn(false); }, holdMs(bpm)); return; }
      timer = setTimeout(() => {
        letGo();
        played = tick.n;
        const midi = midiOf(MIDDLE_SA + notes[tick.index], live.current.shift);
        last = midi;
        audio.noteOn(midi, live.current.volume);
        setAt(tick.index);
        clearTimeout(release);
        release = setTimeout(letGo, holdMs(bpm));
        next();
      }, Math.max(0, tick.at - Date.now()));
    };
    next();
    const sub = AppState.addEventListener('change', (st) => { if (st !== 'active') setOn(false); });
    return () => { clearTimeout(timer); clearTimeout(release); sub.remove(); letGo(); };
  }, [on, bpm, notes, repeat]);

  const a = alankarOf(pattern);
  const setBpm = (n: number) => settings({ bpm: clampBpm(n) });
  // Which group the sounding note belongs to, for the lit chip.
  let seen = 0;
  const range = groups.map((g) => { const r = [seen, seen + g.semis.length]; seen += g.semis.length; return r; });
  const word = at >= 0 ? noteWord(notes[at]) : null;

  return (
    <View>
      <View style={{ marginTop: 14 }}><Row>
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={ct('Pattern')} value={pattern} choices={ALANKARS.map((p) => ({ value: p.id, label: ct(p.name) }))} onChange={(p) => { setOn(false); setPattern(p); }} />
        <Dropdown style={{ flex: 1, minWidth: 150 }} label={ct('Direction')} value={dir} choices={DIRECTIONS.map((d) => ({ value: d.id, label: ct(d.name) }))} onChange={(d) => { setOn(false); setDir(d); }} />
      </Row></View>
      <Hint x={x}>{ct(a.detail)}</Hint>

      <Heading x={x}>{ct('Tempo')}</Heading>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <Round icon="remove" label={ct('Slower')} disabled={bpm <= BPM_MIN} onPress={() => setBpm(bpm - 5)} />
        <View accessible accessibilityRole="adjustable" accessibilityLabel={ct('Tempo')} accessibilityValue={{ text: ct('{n} notes a minute', { n: bpm }) }}
          accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]} onAccessibilityAction={(e) => setBpm(bpm + (e.nativeEvent.actionName === 'increment' ? 5 : -5))}
          style={{ flex: 1, alignItems: 'center' }}>
          <Text style={[type.title, { color: t.ink, fontSize: big(x, 22) }]}>{bpm}</Text>
          <Text style={[typo('small', ct('notes a minute')), { color: x.highContrast ? t.ink : t.sub }]}>{ct('notes a minute')}</Text>
        </View>
        <Round icon="add" label={ct('Faster')} disabled={bpm >= BPM_MAX} onPress={() => setBpm(bpm + 5)} />
      </View>
      <Hint x={x}>{ct('{a} to {b}. Start slow, around 60, and speed up only when every note is clean. Changing the tempo while it plays starts the pattern again.', { a: BPM_MIN, b: BPM_MAX })}</Hint>
      <SwitchRow label={ct('Repeat')} detail={ct('Play the pattern again and again until you stop it')} value={repeat} onChange={setRepeat} x={x} />

      <View style={{ marginTop: 12 }}>
        <Button title={on ? ct('Stop the pattern') : ct('Play the pattern')} icon={on ? 'stop' : 'play'} tone={on ? 'ghost' : 'accent'} onPress={() => setOn(!on)}
          accessibilityLabel={on ? ct('Stop the pattern') : ct('Play the pattern')} />
      </View>

      <View accessibilityLiveRegion="polite" style={{ marginTop: 12, minHeight: big(x, 44), alignItems: 'center', justifyContent: 'center' }}>
        {(() => {
          if (!word) return null;
          const words = word.high ? ct('{name}, high', { name: sur(word.name) }) : sur(word.name);
          return <Text style={[typo('title', words, big(x, 30), big(x, 40)), { color: t.ink }]}>{words}</Text>;
        })()}
      </View>
      <View accessible accessibilityLabel={ct('The notes: {list}', { list: sur(groups.map(groupText).join(', ')) })} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
        {groups.map((g, i) => {
          const lit = at >= range[i][0] && at < range[i][1];
          const names = sur(g.semis.map((s) => `${noteWord(s).name}${noteWord(s).high ? '˙' : ''}`).join(' '));
          return (
            <View key={i} style={{ paddingHorizontal: 10, paddingVertical: 8, borderRadius: radius.chip, backgroundColor: lit ? t.accent : t.card, borderWidth: x.highContrast ? 2 : 1, borderColor: lit ? t.ink : t.line }}>
              <Text style={[typo('bodyStrong', names, big(x, 15)), { color: lit ? t.onAccent : t.ink }]}>{names}</Text>
            </View>
          );
        })}
      </View>
      <Hint x={x}>{ct('A dot after Sa means the high Sa. The notes are all shuddh (natural).')}</Hint>
    </View>
  );
}
