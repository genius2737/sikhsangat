import React, { useState } from 'react';
import { TextInput, View } from 'react-native';
import { Stack } from 'expo-router';
import { Reader } from '@/Reader';
import { getAng } from '@/api/banidb';
import { Button, Pill, useTheme } from '@/ui';

export default function Sggs() {
  const t = useTheme();
  const [ang, setAng] = useState(1);
  const [text, setText] = useState('1');
  const go = (n: number) => { const v = Math.min(1430, Math.max(1, n || 1)); setAng(v); setText(String(v)); };
  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      <Stack.Screen options={{ title: 'Guru Granth Sahib' }} />
      <View style={{ flexDirection: 'row', gap: 8, padding: 10, alignItems: 'center' }}>
        <Pill label="‹" onPress={() => go(ang - 1)} />
        <TextInput value={text} onChangeText={setText} onSubmitEditing={() => go(parseInt(text, 10))} keyboardType="number-pad"
          style={{ borderWidth: 1, borderColor: t.line, color: t.ink, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 6, minWidth: 70, textAlign: 'center' }} />
        <Pill label="Go" onPress={() => go(parseInt(text, 10))} />
        <Pill label="›" onPress={() => go(ang + 1)} />
      </View>
      <Reader id={'ang:' + ang} load={() => getAng(ang)} />
    </View>
  );
}
