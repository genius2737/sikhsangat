import React from 'react';
import { Text, View } from 'react-native';
import { Stack } from 'expo-router';
import { P, Screen, type, useTheme } from '@/ui';
import { useLook } from '@/learn/hooks';
import { LHeading } from '@/learn/components';
import { HarmoniumGate, NotationView } from '@/harmonium/components';
import { useFeel } from '@/harmonium/hooks';
import { NOTATION_KEY, parseSargam, SWARAS } from '@/harmonium/logic';

export default function KeyScreen() {
  return <HarmoniumGate><NotationKey /></HarmoniumGate>;
}

const EXAMPLE = "S R G - | M:2 P _ | N, S S'";

function NotationKey() {
  const t = useTheme();
  const { x } = useFeel();
  const look = useLook(x);
  const s = x.textScale;
  return (
    <Screen wide>
      <Stack.Screen options={{ title: 'Notation key' }} />
      <P style={{ fontSize: 15 * s, lineHeight: 22 * s }}>This is the simple way sargam is written in Sangat Saathi. On the keys and in the lessons, komal notes are underlined, tivra Ma has a small line above, and a dot above or below a note means the high or low octave.</P>
      <LHeading x={x}>Signs</LHeading>
      <View>
        {NOTATION_KEY.map((k, i) => (
          <View key={k.sign} accessible accessibilityLabel={`${k.sign.replace(/'/g, ' apostrophe').replace(/,/g, ' comma')}: ${k.meaning}`}
            style={{ flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderColor: look.line }}>
            <Text style={[type.bodyStrong, { color: t.ink, width: 110 * Math.min(s, 1.2), fontSize: 15 * s }]}>{k.sign}</Text>
            <Text style={[type.body, { color: t.ink, flex: 1, fontSize: 15 * s, lineHeight: 22 * s }]}>{k.meaning}</Text>
          </View>
        ))}
      </View>
      <LHeading x={x}>The twelve notes from Sa</LHeading>
      <View>
        {SWARAS.map((w, i) => (
          <View key={w.semi} style={{ flexDirection: 'row', gap: 12, paddingVertical: 8, borderTopWidth: 1, borderColor: look.line }}>
            <Text style={[type.bodyStrong, { color: t.ink, width: 44, fontSize: 15 * s }]}>{w.letter}</Text>
            <Text style={[type.body, { color: t.ink, flex: 1, fontSize: 15 * s }]}>
              {w.komal ? 'komal ' : w.tivra ? 'tivra ' : ''}{w.name}{w.semi === 0 ? ' (home)' : w.semi === 7 ? ' (never komal or tivra)' : ''}
            </Text>
            <Text style={[type.small, { color: look.sub, fontSize: 13 * s }]}>{w.semi} key{w.semi === 1 ? '' : 's'} above Sa</Text>
          </View>
        ))}
      </View>
      <LHeading x={x}>Example</LHeading>
      <View>
        <Text style={[type.bodyStrong, { color: t.ink, fontSize: 16 * s, marginBottom: 10 }]}>{EXAMPLE}</Text>
        <NotationView events={parseSargam(EXAMPLE).events} at={-1} x={x} />
        <P style={{ fontSize: 14 * s, marginTop: 10 }}>Sa, Re, Ga held for two beats, Ma for two beats, Pa, a rest, low Ni, Sa and high Sa.</P>
      </View>
    </Screen>
  );
}
