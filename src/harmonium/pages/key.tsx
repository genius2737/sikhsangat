import React from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { Cols, P, Screen, type, typo, useTheme } from '@/ui';
import { Para } from '@/harmonium/Words';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate, NotationView } from '@/harmonium/components';
import { useFeel } from '@/harmonium/hooks';
import { NOTATION_KEY, parseSargam, SWARAS } from '@/harmonium/logic';
import { useChrome } from '@/chrome/useChrome';
import { useSur } from '@/harmonium/useSay';
import { HarmoniumButton } from '@/learn/wayOn';

export default function KeyScreen() {
  return <HarmoniumGate><NotationKey /></HarmoniumGate>;
}

const EXAMPLE = "S R G - | M:2 P _ | N, S S'";

function NotationKey() {
  const ct = useChrome();
  const sur = useSur();
  const t = useTheme();
  const { x } = useFeel();
  const look = useLook(x);
  const s = x.textScale;
  return (
    <Screen grid>
      <Stack.Screen options={{ title: ct('Notation key') }} />
      <Para size={15 * s} line={22 * s}>{ct('This is the simple way sargam is written in Sangat Saathi. On the keys and in the lessons, komal notes are underlined, tivra Ma has a small line above, and a dot above or below a note means the high or low octave.')}</Para>
      <LHeading x={x}>{ct('Signs')}</LHeading>
      <View>
        <Cols gap={24}>
        {NOTATION_KEY.map((k, i) => {
          const meaning = ct(k.meaning);
          return (
            <View key={k.sign} accessible accessibilityLabel={`${k.sign.replace(/'/g, ' ' + ct('apostrophe')).replace(/,/g, ' ' + ct('comma'))}: ${meaning}`}
              style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderColor: look.line }}>
              <Text style={[type.bodyStrong, { color: t.ink, width: 110 * Math.min(s, 1.2), fontSize: 15 * s }]}>{k.sign}</Text>
              <Text style={[typo('body', meaning, 15 * s, 22 * s), { color: t.ink, flex: 1 }]}>{meaning}</Text>
            </View>
          );
        })}
        </Cols>
      </View>
      <LHeading x={x}>{ct('The twelve notes from Sa')}</LHeading>
      <View>
        <Cols gap={24}>
        {SWARAS.map((w, i) => {
          const note = sur(w.name);
          const name = w.komal ? ct('komal {name}', { name: note }) : w.tivra ? ct('tivra {name}', { name: note }) : w.semi === 0 ? ct('{name} (home)', { name: note }) : w.semi === 7 ? ct('{name} (never komal or tivra)', { name: note }) : note;
          const above = ct(w.semi === 1 ? '{n} key above Sa' : '{n} keys above Sa', { n: w.semi });
          return (
            <View key={w.semi} style={{ flexDirection: 'row', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderColor: look.line }}>
              <Text style={[type.bodyStrong, { color: t.ink, width: 44, fontSize: 15 * s }]}>{w.letter}</Text>
              <Text style={[typo('body', name, 15 * s), { color: t.ink, flex: 1 }]}>{name}</Text>
              <Text style={[typo('small', above, 13 * s), { color: look.sub }]}>{above}</Text>
            </View>
          );
        })}
        </Cols>
      </View>
      <LHeading x={x}>{ct('Example')}</LHeading>
      <View>
        <Text style={[type.bodyStrong, { color: t.ink, fontSize: 16 * s, marginBottom: 10 }]}>{EXAMPLE}</Text>
        <NotationView events={parseSargam(EXAMPLE).events} at={-1} x={x} />
        <P style={{ fontSize: 14 * s, marginTop: 10 }}>{ct('Sa, Re, Ga held for two beats, Ma for two beats, Pa, a rest, low Ni, Sa and high Sa.')}</P>
      </View>
      <HarmoniumButton />
    </Screen>
  );
}
