import React, { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { Pill, type, useTheme } from '@/ui';
import { FIRST_ANG, LAST_ANG, parseAng } from './ang';
import { AngSlider } from './AngSlider';

// A jump-to-Ang field. Shows why an entry was refused instead of quietly clamping it.
export function AngField({ value, onGo }: { value?: number; onGo: (ang: number) => void }) {
  const t = useTheme();
  const [text, setText] = useState(value ? String(value) : '');
  const [err, setErr] = useState('');
  useEffect(() => { if (value) { setText(String(value)); setErr(''); } }, [value]);
  const go = () => {
    const r = parseAng(text);
    if ('error' in r) setErr(r.error);
    else { setErr(''); onGo(r.ang); }
  };
  return (
    <View style={{ flexShrink: 1 }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center' }}>
        <TextBox
          value={text}
          onChangeText={(s) => { setText(s); if (err) setErr(''); }}
          onSubmitEditing={go}
          keyboardType="number-pad"
          returnKeyType="go"
          maxLength={4}
          placeholder="Ang"
          placeholderTextColor={t.sub}
          accessibilityLabel={`Ang number, ${FIRST_ANG} to ${LAST_ANG}`}
          style={[type.bodyStrong, { borderWidth: 1, borderColor: err ? t.icon : t.line, backgroundColor: t.card, color: t.ink, borderRadius: 999, paddingHorizontal: 14, minHeight: 44, width: 84, textAlign: 'center' }]}
        />
        <Pill label="Go" accessibilityLabel="Open this Ang" onPress={go} />
      </View>
      {err ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: t.icon, marginTop: 4 }]}>{err}</Text> : null}
    </View>
  );
}

// Previous / jump / next on one row, with a slider under it.
export function AngNavigator({ ang, onGo, right }: { ang: number; onGo: (ang: number) => void; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ paddingHorizontal: 16, paddingTop: 10, paddingBottom: 2, backgroundColor: t.bg, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start' }}>
        <Pill label="" icon="chevron-back" accessibilityLabel={ang > FIRST_ANG ? `Previous Ang, ${ang - 1}` : 'Previous Ang (this is the first)'} onPress={() => ang > FIRST_ANG && onGo(ang - 1)} />
        <AngField value={ang} onGo={onGo} />
        <Pill label="" icon="chevron-forward" accessibilityLabel={ang < LAST_ANG ? `Next Ang, ${ang + 1}` : 'Next Ang (this is the last)'} onPress={() => ang < LAST_ANG && onGo(ang + 1)} />
        <View style={{ flex: 1 }} />
        {right}
      </View>
      <AngSlider value={ang} onChange={(n) => n !== ang && onGo(n)} />
    </View>
  );
}
