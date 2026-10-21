import React from 'react';
import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useApp, todayKey } from '@/store';
import { ProgressBar, Row, fonts, type, useLightStatusBar, useTheme } from '@/ui';

const GOALS = [11, 108, 324, 1008];

export default function Simran() {
  useKeepAwake();
  const t = useTheme();
  const { state, addSimran, setSetting } = useApp();
  const count = state.simran[todayKey()] || 0;
  const goal = state.settings.simranGoal;
  const { width, height } = useWindowDimensions();
  const ring = Math.round(Math.min(300, width - 64, height * 0.38));
  const disc = ring - 56;

  useLightStatusBar(); // this screen is always navy

  return (
    <View style={{ flex: 1, backgroundColor: t.navy, alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <Text style={[type.overline, { color: t.accent }]}>WAHEGURU SIMRAN</Text>
      <Text style={[type.body, { color: t.onNavySub, marginTop: 6 }]}>Today's goal: {goal}</Text>

      <View style={{ width: ring, height: ring, borderRadius: ring / 2, alignItems: 'center', justifyContent: 'center', marginVertical: 28, backgroundColor: 'rgba(242,177,52,0.10)', borderWidth: 1, borderColor: 'rgba(242,177,52,0.28)' }}>
        <Pressable
          onPress={() => { addSimran(1); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }}
          accessibilityRole="button"
          accessibilityLabel={`Count, ${count} so far`}
          style={({ pressed }) => ({ width: disc, height: disc, borderRadius: disc / 2, backgroundColor: t.accent, alignItems: 'center', justifyContent: 'center', transform: [{ scale: pressed ? 0.97 : 1 }] })}
        >
          <Text numberOfLines={1} adjustsFontSizeToFit style={{ fontFamily: fonts.serifBold, fontSize: 68, lineHeight: 80, color: t.onAccent }}>{count}</Text>
          <Text style={[type.label, { color: t.onAccent }]}>tap to count</Text>
        </Pressable>
      </View>

      <View style={{ width: '100%', maxWidth: 320 }}>
        <ProgressBar value={count / goal} track="rgba(245,239,228,0.18)" />
        <Text style={[type.body, { color: t.onNavy, textAlign: 'center', marginTop: 10, marginBottom: 18 }]}>
          {count >= goal ? 'Goal reached. Well done.' : `${goal - count} to go`}
        </Text>
      </View>

      <Row style={{ justifyContent: 'center', marginBottom: 16 }}>
        {GOALS.map((n) => (
          <Pressable
            key={n}
            onPress={() => setSetting('simranGoal', n)}
            accessibilityRole="button"
            accessibilityState={{ selected: goal === n }}
            accessibilityLabel={`Goal ${n}`}
            style={{ minHeight: 44, minWidth: 60, paddingHorizontal: 16, borderRadius: 999, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: goal === n ? t.accent : 'rgba(245,239,228,0.35)', backgroundColor: goal === n ? t.accent : 'transparent' }}
          >
            <Text style={[type.label, { color: goal === n ? t.onAccent : t.onNavy }]}>{n}</Text>
          </Pressable>
        ))}
      </Row>
      <Pressable onPress={() => addSimran(10)} accessibilityRole="button" style={{ minHeight: 48, paddingHorizontal: 22, borderRadius: 999, borderWidth: 1, borderColor: 'rgba(245,239,228,0.35)', alignItems: 'center', justifyContent: 'center' }}>
        <Text style={[type.bodyStrong, { color: t.onNavy }]}>Add 10</Text>
      </Pressable>
    </View>
  );
}
