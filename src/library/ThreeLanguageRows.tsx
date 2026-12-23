// Karaoke in three languages (feat_karaoke_scripts): the switches of the extra rows and the rows of one line. The line
// being sung is lit in every row; Roman and Devanagari light word by word only when the timing is word by word and
// their word count equals the Gurmukhi line's (src/library/rowsLogic.ts). A row BaniDB has no text for says so.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { GURMUKHI_LINE, MIN_TOUCH, fonts, type, typo, useTheme, radius } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { MEANING_ORDER, ROW_LABEL, NOT_AVAILABLE, TOGGLE_KEYS, WORD_KEYS, litFor, splitWords, toggleMeaningRow, toggleRow, type LineRow, type MeaningPrefs, type RowKey, type RowPrefs } from './rowsLogic';
import { setMeaningPrefs } from './kirtanPrefs';
import { tr } from '@/paath/logic';
import { useAppLang } from '@/onboarding/store';
import { joinClosingMarks, spaceBefore } from '@/reader/closing';

export const rowFont = (k: RowKey) => (k === 'gurmukhi' || k === 'pa' ? fonts.gurmukhi : k === 'devanagari' || k === 'hi' ? fonts.devanagari : fonts.medium);
// Gurmukhi and Devanagari rows get at least 1.9 times their size (docs/DESIGN-RULES.md), so the vowel signs above and
// below the letters are never cut; Latin rows 1.6.
export const rowLine = (k: RowKey, fs: number) => (rowFont(k) === fonts.medium ? Math.round(fs * 1.6) : GURMUKHI_LINE(fs));

// One switch per extra row (Gurmukhi has none, it is always shown). With `meanings` (feat_meanings_punjabi) the
// Punjabi, Hindi and English meaning switches come first, then the word rows.
export function RowToggles({ prefs, onChange, meanings }: { prefs: RowPrefs; onChange: (p: RowPrefs) => void; meanings?: MeaningPrefs }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useAppLang();
  const switches = meanings
    ? [
      ...MEANING_ORDER.map((k) => ({ k: k as RowKey, active: meanings[k], flip: () => setMeaningPrefs(toggleMeaningRow(meanings, k)) })),
      ...WORD_KEYS.map((k) => ({ k: k as RowKey, active: prefs[k], flip: () => onChange(toggleRow(prefs, k)) })),
    ]
    : TOGGLE_KEYS.map((k) => ({ k: k as RowKey, active: prefs[k], flip: () => onChange(toggleRow(prefs, k)) }));
  return (
    <View accessibilityRole="toolbar" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
      {switches.map(({ k, active, flip }) => {
        return (
          <Pressable key={k} onPress={flip} accessibilityRole="checkbox"
            accessibilityLabel={ct(active ? '{label}, shown' : '{label}, hidden', { label: ct(ROW_LABEL[k].a11y) })}
            accessibilityState={{ checked: active }} aria-checked={active}
            style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: radius.chip, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent' }, pressed && { opacity: 0.85 }]}>
            <Text style={{ fontFamily: rowFont(k), fontSize: 15, lineHeight: rowLine(k, 15), color: active ? t.onAccent : t.onNavy }}>{tr(ROW_LABEL[k].text, lang)}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// The rows of one line under its Gurmukhi. `gurRow` is false when the caller already draws the Gurmukhi itself.
export function LineRows({ rows, gur, active, word, size, gurRow = true }: { rows: LineRow[]; gur: string; active: boolean; word: number | null; size: number; gurRow?: boolean }) {
  const t = useTheme();
  const ct = useChrome();
  const lang = useAppLang();
  return (
    <View>
      {rows.map((r, i) => {
        if (r.key === 'gurmukhi' && !gurRow) return null;
        if (r.missing) {
          const line = `${tr(ROW_LABEL[r.key].text, lang)}: ${ct(NOT_AVAILABLE)}`;
          return <Text key={r.key} style={[typo('small', line), { color: t.onNavySub, marginTop: 4 }]}>{line}</Text>;
        }
        const lit = litFor(r, gur, active, word);
        const fs = r.kind === 'meaning' ? Math.max(15, Math.round(size * 0.55)) : i === 0 ? size : Math.round(size * 0.72);
        const base = { fontFamily: rowFont(r.key), fontSize: fs, lineHeight: rowLine(r.key, fs), marginTop: i === 0 ? 0 : 4 };
        const on = t.accent, off = t.onNavySub;
        if (lit.word >= 0) {
          return (
            <Text key={r.key} style={[base, { color: off }]}>
              {splitWords(r.text).map((w, j, all) => <Text key={j} style={{ color: j === lit.word ? on : off }}>{j ? spaceBefore(all, j) : ''}{w}</Text>)}
            </Text>
          );
        }
        return <Text key={r.key} style={[base, { color: lit.whole ? on : off }]}>{joinClosingMarks(r.text)}</Text>;
      })}
    </View>
  );
}
