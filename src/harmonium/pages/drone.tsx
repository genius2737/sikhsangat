import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { P, Pill, Screen, type, typo, useTheme } from '@/ui';
import { Para } from '@/harmonium/Words';
import { LearnPhatti } from '@/art';
import { StateNote } from '@/page/parts';
import { useChrome } from '@/chrome/useChrome';
import { useContent } from '@/content';
import { LHeading } from '@/learn/components';
import { HarmoniumGate, SaPicker } from '@/harmonium/components';
import { ListenToMe } from '@/harmonium/coachUi';
import { useFeel, useHarmonium, useInstrument } from '@/harmonium/hooks';
import { useSur } from '@/harmonium/useSay';
import { MIDDLE_SA, SA_OPTIONS, SWARAS } from '@/harmonium/logic';
import { DronePanel, TrainerPanel } from '@/harmonium/droneUi';
import { SCALE } from '@/harmonium/drone';
import { HarmoniumButton } from '@/learn/wayOn';

// Drone and practice reference (feat_harm_drone): a tanpura-style drone under any practice, a choice of Sa, and the
// sargam pattern trainer (alankars up and down at an adjustable tempo), with a microphone check of the note you sing.
export default function DroneScreen() {
  return <HarmoniumGate><Gate /></HarmoniumGate>;
}

function Gate() {
  const { on } = useContent();
  const ct = useChrome();
  if (!on('harm_drone')) {
    return (
      <Screen wide>
        <StateNote art={LearnPhatti} body={ct('Drone and practice is not switched on yet.')}><HarmoniumButton /></StateNote>
      </Screen>
    );
  }
  return <Drone />;
}

function Drone() {
  const ct = useChrome();
  const sur = useSur();
  const t = useTheme();
  const { x } = useFeel();
  const { state } = useHarmonium();
  // Notes only from the shared engine: this screen runs its own drone, and kirtan in Listen is paused.
  useInstrument({ ownDrone: true });
  const [droneOn, setDroneOn] = useState(false);
  const [trainOn, setTrainOn] = useState(false);
  const [target, setTarget] = useState(0);
  const s = Math.min(x.textScale, 1.35);
  return (
    <Screen wide>
      <Stack.Screen options={{ title: ct('Drone and practice') }} />
      <Para muted size={15 * s} line={22 * s}>{ct('Start the drone, choose the Sa that suits your voice, then sing or play the patterns under it.')}</Para>

      <SaPicker x={x} />
      <DronePanel x={x} onSounding={setDroneOn} />

      <LHeading x={x}>{ct('Sargam patterns')}</LHeading>
      <Para muted size={15 * s} line={22 * s}>{ct('Alankars are the patterns every singer and player practises, going up and down the scale. Sing along as the harmonium plays each one.')}</Para>
      <TrainerPanel x={x} onSounding={setTrainOn} />

      <LHeading x={x}>{ct('Check my note')}</LHeading>
      <Para muted size={15 * s} line={22 * s}>{ct('Choose a note, sing it, and the phone tells you if it matches. Stop the drone and the pattern first: the phone would hear them instead of you.')}</Para>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap', marginTop: 8 }}>
        {SCALE.slice(0, 7).map((semis) => (
          <Pill key={semis} label={SWARAS[semis].name} active={target === semis} onPress={() => setTarget(semis)} accessibilityLabel={ct('Check the note {name}', { name: sur(SWARAS[semis].name) })} />
        ))}
      </View>
      {(() => { const saLine = ct('Sa is {sa} on this phone. The same note in another octave also counts.', { sa: saName(state.settings.shift) }); return (
        <Text style={[typo('small', saLine, 13 * s), { color: x.highContrast ? t.ink : t.sub, marginTop: 6 }]}>{saLine}</Text>
      ); })()}
      <ListenToMe target={MIDDLE_SA + target} shift={state.settings.shift} paused={droneOn || trainOn} x={x} />
      <HarmoniumButton />
    </Screen>
  );
}

const saName = (shift: number) => SA_OPTIONS.find((o) => o.shift === shift)?.name ?? 'C';
