// Play harmonium along (brief 9 and 11, C-4): the harmonium keys on the karaoke card, while the kirtan recording keeps
// playing and the lines stay lit, and while a take is being recorded. Shown only with Learn Harmonium switched on.
//
// Honest limits, said on screen:
//  - No tutor guidance here: the keys are free to play by ear. When this recording is one of the shabads in Learn
//    Harmonium (feat_harmonium_shabads), the card says so and opens that lesson, where its notes are taught line by line.
//  - The recording's key is not known: the singer sets Sa by ear, and there is no drone (one in another key clashes).
//  - The take records the harmonium only through the microphone: with headphones on, only the singing is recorded
//    unless the phone's speaker plays the harmonium. The harmonium is not scored here (Learn Harmonium scores it).
import React, { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useShabads } from '@/harmonium/useShabads';
import { MIN_TOUCH, SwitchRow, typo, useTheme, radius } from '@/ui';
import { useHarmonium, useInstrument } from '@/harmonium/hooks';
import { Keyboard } from '@/harmonium/Keyboard';
import { useKeySound } from '@/harmonium/screens';
import { SA_OPTIONS, midiOf } from '@/harmonium/logic';
import { logAlong } from './alongLog';
import { stepVolume } from './singing';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { LISTEN_IN_CONTEXT } from '@/listen/words';

const pct = (v: number) => `${Math.round(v * 100)}%`;

function Keys({ lessonId }: { lessonId: string | null }) {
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
      <Text style={[typo('small', intro), { color: t.onNavySub }]}>{intro}</Text>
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

export default function KirtanHarmonium({ trackId }: { trackId: string }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  const harmonium = lang === 'en' ? 'Harmonium' : LISTEN_IN_CONTEXT.Harmonium[lang];
  const [on, setOn] = useState(false);
  const lesson = useShabads().lessons.find((l) => l.track === trackId) ?? null;
  return (
    <View style={{ marginTop: 16 }}>
      <Text style={[typo('label', harmonium), { color: t.onNavy, marginBottom: 4 }]}>{harmonium}</Text>
      <SwitchRow label={ct('Play harmonium along')} detail={ct('The kirtan keeps playing')} value={on} onChange={setOn} labelStyle={{ color: t.onNavy }} detailColor={t.onNavySub} />
      {on ? <Keys lessonId={lesson ? lesson.id : null} /> : null}
    </View>
  );
}
