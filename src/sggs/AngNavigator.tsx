import React, { useEffect, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { Pill, type, useIconText, useTheme, radius, column, MIN_TOUCH } from '@/ui';
import { FIRST_ANG, LAST_ANG, parseAng } from './ang';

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
          style={[type.bodyStrong, { borderWidth: 1, borderColor: err ? t.icon : t.line, backgroundColor: t.card, color: t.ink, borderRadius: radius.field, paddingHorizontal: 14, minHeight: MIN_TOUCH, width: compact ? ANG_BOX_COMPACT_W : ANG_BOX_W, textAlign: 'center' }]}
        />
        {compact ? null : <Pill label="Go" accessibilityLabel="Open this Ang" onPress={go} />}
      </View>
      {err ? <Text accessibilityLiveRegion="polite" style={[type.small, { color: it, marginTop: 4 }]}>{err}</Text> : null}
    </View>
  );
}

// Previous / jump / next on one row (the slider sits in the reader's reading options).
export function AngNavigator({ ang, onGo, right }: { ang: number; onGo: (ang: number) => void; right?: React.ReactNode }) {
  const t = useTheme();
  return (
    <View style={{ paddingHorizontal: 16, paddingVertical: 6, backgroundColor: t.reader, borderBottomWidth: 1, borderBottomColor: t.line }}>
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-start', ...column }}>
        <Pill label="" icon="chevron-back" accessibilityLabel={ang > FIRST_ANG ? `Previous Ang, ${ang - 1}` : 'Previous Ang (this is the first)'} onPress={() => onGo(ang - 1)} disabled={ang <= FIRST_ANG} />
        <AngField value={ang} onGo={onGo} compact />
        <Pill label="" icon="chevron-forward" accessibilityLabel={ang < LAST_ANG ? `Next Ang, ${ang + 1}` : 'Next Ang (this is the last)'} onPress={() => onGo(ang + 1)} disabled={ang >= LAST_ANG} />
        <View style={{ flex: 1 }} />
        {right}
      </View>
    </View>
  );
}
