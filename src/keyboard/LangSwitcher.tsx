// Three keypads (feat_keypads): the one switcher between Punjabi, English and Hindi, used by the typing panel and the
// letter keypad, and the small line under a box that takes all three.
import React from 'react';
import { Pressable, Text, View, type ColorValue } from 'react-native';
import { fonts, MIN_TOUCH, type, useTheme, radius } from '@/ui';
import { useContent } from '@/content';
import { LANG_HINT, LANG_NAME, SWITCHER, SWITCH_LABEL, type Lang } from './logic';

export const fontFor = (lang: Lang) => (lang === 'pa' ? fonts.gurmukhi : lang === 'hi' ? fonts.devanagari : fonts.medium);

export function LangSwitcher({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
  const t = useTheme();
  return (
    <View testID="kb-switcher" accessibilityRole="radiogroup" accessibilityLabel="Keypad language" style={{ flexDirection: 'row', gap: 6 }}>
      {SWITCHER.map((l) => {
        const on = l === value;
        return (
          <Pressable
            key={l}
            testID={`kb-switch-${l}`}
            onPress={() => onChange(l)}
            accessibilityRole="radio"
            accessibilityLabel={LANG_NAME[l]}
            accessibilityState={{ checked: on, selected: on }}
            aria-checked={on}
            style={{ flex: 1, minHeight: MIN_TOUCH, borderRadius: radius.chip, borderWidth: 1, borderColor: on ? t.accent : t.line, backgroundColor: on ? t.accent : t.card, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontFamily: fontFor(l), fontSize: 16, lineHeight: 30, color: on ? t.onAccent : t.ink }}>{SWITCH_LABEL[l]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function LangHint({ color }: { color?: ColorValue }) {
  const t = useTheme();
  const { on } = useContent();
  if (!on('keypads')) return null;
  const [a, pa, b, hi] = LANG_HINT;
  return (
    <Text testID="kb-hint" style={[type.small, { color: color ?? t.sub, marginTop: 4, lineHeight: 24 }]}>
      {a}<Text style={{ fontFamily: fonts.gurmukhi }}>{pa}</Text>{b}<Text style={{ fontFamily: fonts.devanagari }}>{hi}</Text>
    </Text>
  );
}
