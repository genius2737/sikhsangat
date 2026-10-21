import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getAng } from '@/api/banidb';
import { Button, Pill, useTheme, type } from '@/ui';

export default function Sggs() {
  const t = useTheme();
  const [ang, setAng] = useState(1);
  const [text, setText] = useState('1');
  const go = (n: number) => { const v = Math.min(1430, Math.max(1, n || 1)); setAng(v); setText(String(v)); };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: 'Guru Granth Sahib' }} />
      <View style={{ flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingTop: 10, alignItems: 'center' }}>
        <Pill label="" icon="chevron-back" accessibilityLabel="Previous Ang" onPress={() => go(ang - 1)} />
        <TextInput value={text} onChangeText={setText} onSubmitEditing={() => go(parseInt(text, 10))} keyboardType="number-pad"
          accessibilityLabel="Ang number" style={[type.bodyStrong, { borderWidth: 1, borderColor: t.line, backgroundColor: t.card, color: t.ink, borderRadius: 999, paddingHorizontal: 16, minHeight: 44, minWidth: 80, textAlign: 'center' }]} />
        <Pill label="Go" onPress={() => go(parseInt(text, 10))} />
        <Pill label="" icon="chevron-forward" accessibilityLabel="Next Ang" onPress={() => go(ang + 1)} />
      </View>
      <Reader id={'ang:' + ang} load={() => getAng(ang)} />
    </View>
  );
}
