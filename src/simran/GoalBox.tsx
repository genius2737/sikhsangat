import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { Button, radius, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { Dropdown } from '@/dropdown/Dropdown';
import { TextBox } from '@/keyboard/Keyboard';
import { asciiDigits } from '@/keyboard/logic';
import { clampGoal, GOALS } from './logic';

// The day's goal: type any number, or take a usual one from the box beside it (owner, 29 Dec 2026).
export function GoalBox({ goal, onSave }: { goal: number; onSave: (n: number) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const [text, setText] = useState(String(goal));
  useEffect(() => { setText(String(goal)); }, [goal]);
  const n = clampGoal(text);
  const save = () => { if (n !== null) onSave(n); else setText(String(goal)); };
  return (
    <View style={{ marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <TextBox
          value={text}
          onChangeText={(s) => setText(asciiDigits(s).replace(/[^0-9]/g, ''))}
          onBlur={save}
          selectTextOnFocus
          keyboardType="number-pad"
          maxLength={6}
          placeholder={ct('Your goal')}
          placeholderTextColor={t.sub}
          accessibilityLabel={ct('Your goal')}
          returnKeyType="done"
          onSubmitEditing={save}
          style={[type.bodyStrong, { flex: 1, minWidth: 110, minHeight: 48, color: t.ink, backgroundColor: t.card, borderWidth: 1, borderColor: t.line, borderRadius: radius.field, paddingHorizontal: 14, textAlign: 'center' }]}
        />
        {text !== String(goal) && n !== null
          ? <Button title={ct('Set goal')} onPress={save} />
          : <Dropdown style={{ flex: 1, minWidth: 150 }} label={ct('Usual goals')} value={null} placeholder={ct('Usual goals')} choices={GOALS.map((g) => ({ value: g as number, label: String(g) }))} onChange={onSave} />}
      </View>
      {text && n === null ? <Text style={[typo('small', ct('Choose a number from 1 to 100,000')), { color: t.sub, marginTop: 6 }]}>{ct('Choose a number from 1 to 100,000')}</Text> : null}
    </View>
  );
}
