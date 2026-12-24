// The keys of Play harmonium along (./KirtanHarmonium.tsx, which says what they can and cannot do): Learn Harmonium's own
// keyboard and sounds, so they load with that part (src/harmonium/allPages.ts) when the switch is turned on.
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useShabads } from '@/harmonium/useShabads';
import { MIN_TOUCH, typo, useTheme, radius } from '@/ui';
import { useHarmonium, useInstrument } from '@/harmonium/hooks';
import { Keyboard } from '@/harmonium/Keyboard';
import { useKeySound } from '@/harmonium/screens';
import { SA_OPTIONS, midiOf } from '@/harmonium/logic';
import { logAlong } from './alongLog';
import { stepVolume } from './singing';
import { useChrome } from '@/chrome/useChrome';

const pct = (v: number) => `${Math.round(v * 100)}%`;

export default function HarmoniumKeys({ trackId }: { trackId: string }) {
  const { lessons, state: known } = useShabads();
  const lessonId = lessons.find((l) => l.track === trackId)?.id ?? null;
  const t = useTheme();
  const ct = useChrome();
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
      <Text style={[typo('label', label), { color: t.onNavy }]}>{label}</Text>
    </Pressable>
  );
  const intro = lessonId
    ? ct('Play by ear here. This recording is also a shabad in Learn Harmonium, with its notes worked out line by line: open it to hear each line and practise it.')
    : ct("No notes are mapped to this recording, so there is no tutor guidance here: play by ear. Set Sa to the ragi's key by ear (it is the same Sa as in Learn Harmonium). Learn Harmonium has lessons with notation, and scores your playing there.");
  const saLine = ct('Sa: {name}', { name });
  const volLine = ct('Harmonium: {level}', { level: pct(level) });
  const keysNote = ct('The keys you play during a take are kept with it: in a browser, Export recording can mix them in cleanly. On a phone the export is your voice only, so the take holds the harmonium only if the microphone heard it.');
  return (
    <View style={{ gap: 8, marginTop: 6 }}>
      {known === 'loading' ? null : <Text style={[typo('small', intro), { color: t.onNavySub }]}>{intro}</Text>}
      {lessonId ? pill(ct("Open the shabad's notes"), ct('Open this shabad in Learn Harmonium'), () => router.push(`/harmonium/shabad?id=${encodeURIComponent(lessonId)}`), false) : null}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Text style={[typo('small', saLine), { color: t.onNavy, width: 96 }]} accessibilityLiveRegion="polite">{saLine}</Text>
        {pill(ct('Lower'), ct('Sa lower, now {name}', { name: spoken || name }), () => pickSa(-1), sa <= 0)}
        {pill(ct('Higher'), ct('Sa higher, now {name}', { name: spoken || name }), () => pickSa(1), sa >= SA_OPTIONS.length - 1)}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        <Text style={[typo('small', volLine), { color: t.onNavy, width: 96 }]} accessibilityLiveRegion="polite">{volLine}</Text>
        {pill(ct('Quieter'), ct('Harmonium quieter, now {level}', { level: pct(level) }), () => setVol(stepVolume(level, -1)), level <= 0)}
        {pill(ct('Louder'), ct('Harmonium louder, now {level}', { level: pct(level) }), () => setVol(stepVolume(level, 1)), level >= 1)}
      </View>
      <Keyboard whiteW={44} keyH={150} labels={state.settings.labels} shift={state.settings.shift} highContrast={false}
        onDown={(k) => { sound.down(k); logAlong(midiOf(k, state.settings.shift), 1, sound.level.current); }}
        onUp={(k) => { sound.up(k); logAlong(midiOf(k, state.settings.shift), 0, sound.level.current); }} />
      <Text style={[typo('small', keysNote), { color: t.onNavySub }]}>{keysNote}</Text>
    </View>
  );
}
