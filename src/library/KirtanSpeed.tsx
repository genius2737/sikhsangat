// Slower practice (feat_sing_slow), on the karaoke card of a kirtan recording that has line timings: play the recording
// at 75% or 90% of its speed to learn a line, with the pitch kept the same. The lines stay in step, because they follow
// the recording's own clock. Not saved: a new track starts at normal speed. A take is always recorded at normal
// speed (src/library/KirtanSing.tsx), so its timing and hear-back stay right. Leaving the karaoke card (or the switch
// going off) puts the speed back to normal, so a track never keeps playing slowly where no control shows it.
import React, { useEffect } from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, type, useTheme, radius } from '@/ui';
import { useListen } from '@/listen/PlayerProvider';
import { PRACTICE_SPEEDS, speedLabel } from './singGuide';

export default function KirtanSpeed({ recording = false }: { recording?: boolean }) {
  const t = useTheme();
  const { speed, setSpeed } = useListen();
  useEffect(() => { if (recording && speed !== 1) setSpeed(1); }, [recording]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => () => setSpeed(1), [setSpeed]);

  return (
    <View style={{ marginTop: 14 }}>
      <Text style={[type.label, { color: t.onNavy, marginBottom: 6 }]}>Practice speed</Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {PRACTICE_SPEEDS.map((v) => {
          const active = Math.abs(speed - v) < 0.001;
          return (
            <Pressable key={v} onPress={() => setSpeed(v)} disabled={recording} accessibilityRole="radio"
              accessibilityLabel={v === 1 ? 'Normal speed' : `${speedLabel(v)} speed, pitch kept`} accessibilityState={{ checked: active, disabled: recording }} aria-checked={active}
              style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent', opacity: recording ? 0.4 : 1 }, pressed && { opacity: 0.85 }]}>
              <Text style={[type.label, { color: active ? t.onAccent : t.onNavy }]}>{speedLabel(v)}</Text>
            </Pressable>
          );
        })}
      </View>
      <Text style={[type.small, { color: t.onNavySub, marginTop: 6 }]}>
        {recording ? 'A take is recorded and played back at normal speed.' : 'Slower keeps the same pitch, so you can learn the tune. A take is always recorded at normal speed.'}
      </Text>
    </View>
  );
}
