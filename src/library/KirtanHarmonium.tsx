// Play harmonium along (brief 9 and 11, C-4): the harmonium keys on the karaoke card, while the kirtan recording keeps
// playing and the lines stay lit, and while a take is being recorded. Shown only with Learn Harmonium switched on.
//
// Honest limits, said on screen:
//  - No tutor guidance here: no recording in the Library has its notes mapped (the harmonium melodies are the app's own
//    exercises, none tied to a Shabad), so any notes shown would be guesses. Play by ear.
//  - The recording's key is not known: the singer sets Sa by ear, and there is no drone (one in another key clashes).
//  - The take records the harmonium only through the microphone: with headphones on, only the singing is recorded
//    unless the phone's speaker plays the harmonium. The harmonium is not scored here (Learn Harmonium scores it).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, SwitchRow, type, useTheme, radius } from '@/ui';
import { useHarmonium, useInstrument } from '@/harmonium/hooks';
import { Keyboard } from '@/harmonium/Keyboard';
import { useKeySound } from '@/harmonium/screens';
import { SA_OPTIONS, midiOf } from '@/harmonium/logic';
import { logAlong } from './alongLog';
import { stepVolume } from './singing';

const pct = (v: number) => `${Math.round(v * 100)}%`;

function Keys() {
  const t = useTheme();
  useInstrument({ alongside: true });
  const { state, settings } = useHarmonium();
  const sound = useKeySound();
  const [level, setLevel] = useState(state.settings.volume);
  const sa = SA_OPTIONS.findIndex((o) => o.shift === state.settings.shift);
  const spoken = sa >= 0 ? SA_OPTIONS[sa].spoken : '';
  const name = sa >= 0 ? SA_OPTIONS[sa].name : String(state.settings.shift);
  const pickSa = (d: number) => settings({ shift: SA_OPTIONS[Math.max(0, Math.min(SA_OPTIONS.length - 1, (sa < 0 ? 0 : sa) + d))].shift });
  const setVol = (v: number) => { setLevel(v); sound.setLevel(v); };
  const pill = (label: string, a11y: string, onPress: () => void, disabled: boolean) => (
    <Pressable key={label} onPress={onPress} disabled={disabled} accessibilityRole="button" accessibilityLabel={a11y} accessibilityState={{ disabled }}
      style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, borderColor: t.onNavySub, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.4 : pressed ? 0.85 : 1 }]}>
      <Text style={[type.label, { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );
  return (
    <View style={{ gap: 8, marginTop: 6 }}>
      <Text style={[type.small, { color: t.onNavySub }]}>
        No notes are mapped to this recording, so there is no tutor guidance here: play by ear. Set Sa to the ragi's key by
        ear (it is the same Sa as in Learn Harmonium). Learn Harmonium has lessons and tunes with real notation, and scores your playing there.
      </Text>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Text style={[type.small, { color: t.onNavy, width: 96 }]} accessibilityLiveRegion="polite">Sa: {name}</Text>
        {pill('Lower', `Sa lower, now ${spoken || name}`, () => pickSa(-1), sa <= 0)}
        {pill('Higher', `Sa higher, now ${spoken || name}`, () => pickSa(1), sa >= SA_OPTIONS.length - 1)}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Text style={[type.small, { color: t.onNavy, width: 96 }]} accessibilityLiveRegion="polite">Harmonium: {pct(level)}</Text>
        {pill('Quieter', `Harmonium quieter, now ${pct(level)}`, () => setVol(stepVolume(level, -1)), level <= 0)}
        {pill('Louder', `Harmonium louder, now ${pct(level)}`, () => setVol(stepVolume(level, 1)), level >= 1)}
      </View>
      <Keyboard whiteW={44} keyH={150} labels={state.settings.labels} shift={state.settings.shift} highContrast={false}
        onDown={(k) => { sound.down(k); logAlong(midiOf(k, state.settings.shift), 1, sound.level.current); }}
        onUp={(k) => { sound.up(k); logAlong(midiOf(k, state.settings.shift), 0, sound.level.current); }} />
      <Text style={[type.small, { color: t.onNavySub }]}>
        The keys you play during a take are kept with it: in a browser, Export recording can mix them in cleanly. On a
        phone the export is your voice only, so the take holds the harmonium only if the microphone heard it.
      </Text>
    </View>
  );
}

export default function KirtanHarmonium() {
  const t = useTheme();
  const [on, setOn] = useState(false);
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[type.label, { color: t.onNavy, marginBottom: 4 }]}>Harmonium</Text>
      <SwitchRow label="Play harmonium along" detail="The kirtan keeps playing" value={on} onChange={setOn} labelStyle={{ color: t.onNavy }} detailColor={t.onNavySub} />
      {on ? <Keys /> : null}
    </View>
  );
}
