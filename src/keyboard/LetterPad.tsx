// The letter keypad for first-letter search: big letters, Clear and Delete. Gurmukhi, or (feat_keypads) the Devanagari
// or English letters. Letters are big enough to tap (44 px or more).
import React, { useEffect, useRef } from 'react';
import { Platform, Pressable, Text, View, type ViewInstance } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { edge, fonts, MIN_TOUCH, radius, type, typo, useTheme } from '@/ui';
import { LETTER_ROWS, type Lang } from './logic';
import { useChrome } from '@/chrome/useChrome';

export function LetterPad({ lang = 'pa', labels, onKey, onBack, onClear, empty }: {
  empty?: boolean; // nothing typed: Clear and Delete are greyed
  lang?: Lang; labels: { clear: string; backspace: string }; onKey: (k: string) => void; onBack: () => void; onClear: () => void;
}) {
  const t = useTheme();
  const font = lang === 'pa' ? fonts.gurmukhiBold : lang === 'hi' ? fonts.devanagari : fonts.medium;
  // On the web a click on a key must not take the focus (and the cursor) away from the letters box.
  const pad = useRef<ViewInstance>(null);
  const ct = useChrome();
  useEffect(() => {
    if (Platform.OS !== 'web') return;
    const node = pad.current as unknown as HTMLElement | null;
    const keep = (e: Event) => e.preventDefault();
    node?.addEventListener?.('mousedown', keep);
    return () => node?.removeEventListener?.('mousedown', keep);
  }, []);
  const key = (label: React.ReactNode, onPress: () => void, a11y: string, wide = false, disabled = false) => (
    <Pressable
      key={a11y}
      onPress={onPress}
      disabled={disabled}
      accessibilityState={{ disabled }}
      accessibilityRole="button"
      accessibilityLabel={a11y}
      testID={`pad-key-${a11y}`}
      style={({ pressed }) => ({ opacity: disabled ? 0.4 : 1, flex: wide ? 2 : 1, minHeight: MIN_TOUCH, borderRadius: lang === 'en' ? radius.mark : radius.chip, alignItems: 'center', justifyContent: 'center', backgroundColor: pressed ? t.sand : t.card, borderWidth: 1, borderColor: t.line, borderBottomWidth: edge.width, borderBottomColor: t.edge })}
    >
      {typeof label === 'string' ? <Text style={{ fontFamily: font, fontSize: 22, color: t.ink }}>{label}</Text> : label}
    </Pressable>
  );
  return (
    <View ref={pad} style={{ gap: 6 }} accessibilityLabel={ct(lang === 'pa' ? 'Gurmukhi letters' : lang === 'hi' ? 'Hindi letters' : 'English letters')}>
      {LETTER_ROWS[lang].map((row, i) => (
        <View key={`${lang}-${i}`} style={{ flexDirection: 'row', gap: lang === 'en' ? 3 : 6 }}>{row.map((k) => key(k, () => onKey(k), k))}</View>
      ))}
      <View style={{ flexDirection: 'row', gap: 6 }}>
        {key(<Text style={[typo('label', labels.clear), { color: t.ink }]}>{labels.clear}</Text>, onClear, labels.clear, true, empty)}
        {key(<Ionicons name="backspace-outline" size={22} color={t.icon} />, onBack, labels.backspace, true, empty)}
      </View>
    </View>
  );
}
