// Three keypads (feat_keypads): the one switcher between Punjabi, English and Hindi, used by the typing panel and the
// letter keypad, and the small line under a box that takes all three.
import React from 'react';
import { Pressable, Text, View, type ColorValue } from 'react-native';
import { fonts, GURMUKHI_LINE, latinText, MIN_TOUCH, typo, useTheme } from '@/ui';
import { useContent } from '@/content';
import { LANG_HINT, LANG_NAME, LANG_WORD, SWITCHER, SWITCH_LABEL, type Lang } from './logic';
import { useChrome, useChromeLang } from '@/chrome/useChrome';

export const fontFor = (lang: Lang) => (lang === 'pa' ? fonts.gurmukhi : lang === 'hi' ? fonts.devanagari : fonts.medium);
// The line height for a face from fontFor: Gurmukhi and Devanagari at least 1.9 times the size (docs/DESIGN-RULES.md),
// so the vowel signs above and below the letters are not cut; Latin keeps `latin`.
export const lineFor = (font: string, size: number, latin: number) => (font === fonts.gurmukhi || font === fonts.devanagari ? GURMUKHI_LINE(size) : latin);

export function LangSwitcher({ value, onChange }: { value: Lang; onChange: (l: Lang) => void }) {
  const ct = useChrome();
  const appLang = useChromeLang();
  const t = useTheme();
  return (
    <View testID="kb-switcher" accessibilityRole="radiogroup" accessibilityLabel={ct('Keypad language')} style={{ flexDirection: 'row', gap: 6 }}>
      {SWITCHER.map((l) => {
        const on = l === value;
        return (
          <Pressable
            key={l}
            testID={`kb-switch-${l}`}
            onPress={() => onChange(l)}
            accessibilityRole="radio"
            accessibilityLabel={appLang === 'en' ? LANG_NAME[l] : ct(LANG_WORD[l])}
            accessibilityState={{ checked: on, selected: on }}
            aria-checked={on}
            style={{ flex: 1, minHeight: MIN_TOUCH, borderBottomWidth: 3, borderBottomColor: on ? t.accent : t.line, alignItems: 'center', justifyContent: 'center' }}
          >
            <Text style={{ fontFamily: fontFor(l), fontSize: 16, lineHeight: lineFor(fontFor(l), 16, 30), color: on ? t.ink : t.sub }}>{SWITCH_LABEL[l]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function LangHint({ color }: { color?: ColorValue }) {
  const t = useTheme();
  const ct = useChrome();
  const { on } = useContent();
  if (!on('keypads')) return null;
  // The names of the two languages are always in their own letters and face.
  const parts = ct(LANG_HINT).split(/(\{pa\}|\{hi\})/);
  return (
    <Text testID="kb-hint" style={[typo('small', ct(LANG_HINT)), { color: color ?? t.sub, marginTop: 4 }, latinText(ct(LANG_HINT)) && { lineHeight: 24 }]}>
      {parts.map((p, i) => (p === '{pa}' ? <Text key={i} style={{ fontFamily: fonts.gurmukhi }}>ਪੰਜਾਬੀ</Text> : p === '{hi}' ? <Text key={i} style={{ fontFamily: fonts.devanagari }}>हिन्दी</Text> : p))}
    </Text>
  );
}
