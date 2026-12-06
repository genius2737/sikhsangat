import React, { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { Pill, type, useIconText, useTheme } from '@/ui';
import { FIRST_ANG, LAST_ANG, parseAng } from './ang';
import { AngSlider } from './AngSlider';

// A jump-to-Ang field. Shows why an entry was refused instead of quietly clamping it.
// The in-app keyboard's globe takes 44 px inside the box; at 84 px only about 26 px was left to type in and the globe
// covered the box (journey check C-1, 30 Nov 2026).
const ANG_BOX_W = 132;
// compact (the reader's header row, with Previous, Next and the search button beside it): no Go button, the box opens
// the Ang on Enter; with Go, the row needed about 400 px and Go slid under Next at 360 px (C-1 review).
const ANG_BOX_COMPACT_W = 108;
export function AngField({ value, onGo, compact }: { value?: number; onGo: (ang: number) => void; compact?: boolean }) {
  const t = useTheme();
  const it = useIconText();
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
          // iOS's number pad has no Return key, and the compact box has no Go button: there it uses the numbers keyboard
          // that has one (C-2 review). Android's number pad has its own Go key.
          keyboardType={compact && Platform.OS === 'ios' ? 'numbers-and-punctuation' : 'number-pad'}
          returnKeyType="go"
          maxLength={4}
          placeholder="Ang"
          placeholderTextColor={t.sub}
          accessibilityLabel={`Ang number, ${FIRST_ANG} to ${LAST_ANG}${compact ? '. Press Enter to open it' : ''}`}
          style={[type.bodyStrong, { borderWidth: 1, borderColor: err ? t.icon : t.line, backgroundColor: t.card, color: t.ink, borderRadius: 999, paddingHorizontal: 14, minHeight: 44, width: compact ? ANG_BOX_COMPACT_W : ANG_BOX_W, textAlign: 'center' }]}
        />
        {compact ? null : <Pill label="Go" accessibilityLabel="Open this Ang" onPress={go} />}
      </View>
      {err ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: it, marginTop: 4 }]}>{err}</Text> : null}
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
        <AngField value={ang} onGo={onGo} compact />
        <Pill label="" icon="chevron-forward" accessibilityLabel={ang < LAST_ANG ? `Next Ang, ${ang + 1}` : 'Next Ang (this is the last)'} onPress={() => ang < LAST_ANG && onGo(ang + 1)} />
        <View style={{ flex: 1 }} />
        {right}
      </View>
      <AngSlider value={ang} onChange={(n) => n !== ang && onGo(n)} />
    </View>
  );
}
