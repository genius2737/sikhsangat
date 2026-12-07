// Karaoke in three languages (feat_karaoke_scripts): the switches of the extra rows and the rows of one line. The line
// being sung is lit in every row; Roman and Devanagari light word by word only when the timing is word by word and
// their word count equals the Gurmukhi line's (src/library/rowsLogic.ts). A row BaniDB has no text for says so.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { MIN_TOUCH, fonts, type, useTheme } from '@/ui';
import { ROW_LABEL, NOT_AVAILABLE, TOGGLE_KEYS, litFor, splitWords, toggleRow, type LineRow, type RowKey, type RowPrefs } from './rowsLogic';

export const rowFont = (k: RowKey) => (k === 'gurmukhi' ? fonts.gurmukhi : k === 'devanagari' || k === 'hi' ? fonts.devanagari : fonts.medium);

// One switch per extra row (Gurmukhi has none, it is always shown).
export function RowToggles({ prefs, onChange }: { prefs: RowPrefs; onChange: (p: RowPrefs) => void }) {
  const t = useTheme();
  return (
    <View accessibilityRole="toolbar" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
      {TOGGLE_KEYS.map((k) => {
        const active = prefs[k];
        return (
          <Pressable key={k} onPress={() => onChange(toggleRow(prefs, k))} accessibilityRole="checkbox"
            accessibilityLabel={`${ROW_LABEL[k].a11y}, ${active ? 'shown' : 'hidden'}`}
            accessibilityState={{ checked: active }} aria-checked={active}
            style={({ pressed }) => [{ minHeight: MIN_TOUCH, paddingHorizontal: 14, borderRadius: 999, borderWidth: 1, alignItems: 'center', justifyContent: 'center', borderColor: active ? t.accent : t.onNavySub, backgroundColor: active ? t.accent : 'transparent' }, pressed && { opacity: 0.85 }]}>
            <Text style={{ fontFamily: rowFont(k), fontSize: 15, color: active ? t.onAccent : t.onNavy }}>{ROW_LABEL[k].label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// The rows of one line under its Gurmukhi. `gurRow` is false when the caller already draws the Gurmukhi itself.
export function LineRows({ rows, gur, active, word, size, gurRow = true }: { rows: LineRow[]; gur: string; active: boolean; word: number | null; size: number; gurRow?: boolean }) {
  const t = useTheme();
  const LH = 1.55;
  return (
    <View>
      {rows.map((r, i) => {
        if (r.key === 'gurmukhi' && !gurRow) return null;
        if (r.missing) {
          return <Text key={r.key} style={[type.small, { color: t.onNavySub, marginTop: 4 }]}>{ROW_LABEL[r.key].label}: {NOT_AVAILABLE}</Text>;
        }
        const lit = litFor(r, gur, active, word);
        const fs = r.kind === 'meaning' ? Math.max(15, Math.round(size * 0.55)) : i === 0 ? size : Math.round(size * 0.72);
        const base = { fontFamily: rowFont(r.key), fontSize: fs, lineHeight: Math.round(fs * LH), marginTop: i === 0 ? 0 : 4 };
        const on = t.accent, off = t.onNavySub;
        if (lit.word >= 0) {
          return (
            <Text key={r.key} style={[base, { color: off }]}>
              {splitWords(r.text).map((w, j) => <Text key={j} style={{ color: j === lit.word ? on : off }}>{j ? ' ' : ''}{w}</Text>)}
            </Text>
          );
        }
        return <Text key={r.key} style={[base, { color: lit.whole ? on : off }]}>{r.text}</Text>;
      })}
    </View>
  );
}
