import React from 'react';
import { Pressable, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { useKeepAwake } from 'expo-keep-awake';
import { useApp, todayKey } from '@/store';
import { Button, P, useTheme } from '@/ui';

export default function Simran() {
  useKeepAwake();
  const t = useTheme();
  const { state, addSimran } = useApp();
  const count = state.simran[todayKey()] || 0;
  const goal = state.settings.simranGoal;
  return (
    <View style={{ flex: 1, backgroundColor: t.bg, alignItems: 'center', justifyContent: 'center', padding: 20 }}>
      <P muted>Today's goal: {goal}</P>
      <Pressable
        onPress={() => { addSimran(1); Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {}); }}
        style={{ width: 260, height: 260, borderRadius: 130, backgroundColor: t.primary, alignItems: 'center', justifyContent: 'center', marginVertical: 30 }}
      >
        <Text style={{ color: t.onPrimary, fontSize: 64, fontWeight: '800' }}>{count}</Text>
        <Text style={{ color: t.onPrimary }}>tap to count</Text>
      </Pressable>
      <Text style={{ color: t.ink, marginBottom: 14 }}>{count >= goal ? 'Goal reached. Well done.' : `${goal - count} to go`}</Text>
      <Button title="Add 10" tone="ghost" onPress={() => addSimran(10)} />
    </View>
  );
}
