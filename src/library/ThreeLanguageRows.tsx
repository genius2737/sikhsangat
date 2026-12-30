// Karaoke in three languages (feat_karaoke_scripts): the rows of one line (the choice of rows is
// src/reading/LanguageChooser.tsx). The line being sung is lit in every row; Roman and Devanagari light word by word only when the timing is word by word and
// their word count equals the Gurmukhi line's (src/library/rowsLogic.ts). A row BaniDB has no text for says so.
import React from 'react';
import { Text, View } from 'react-native';
import { GURMUKHI_LINE, fonts, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { ROW_LABEL, NOT_AVAILABLE, litFor, splitWords, type LineRow, type RowKey } from './rowsLogic';
import { tr } from '@/paath/logic';
import { useAppLang } from '@/onboarding/store';
import { joinClosingMarks, keepMark, spaceBefore } from '@/reader/closing';

export const rowFont = (k: RowKey) => (k === 'gurmukhi' || k === 'pa' ? fonts.gurmukhi : k === 'devanagari' || k === 'hi' ? fonts.devanagari : fonts.medium);
// Gurmukhi and Devanagari rows get at least 1.9 times their size (docs/DESIGN-RULES.md), so the vowel signs above and
// below the letters are never cut; Latin rows 1.6.
export const rowLine = (k: RowKey, fs: number) => (rowFont(k) === fonts.medium ? Math.round(fs * 1.6) : GURMUKHI_LINE(fs));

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
              {splitWords(r.text).map((w, j, all) => <Text key={j} style={{ color: j === lit.word ? on : off }}>{j ? spaceBefore(all, j) : ''}{keepMark(w)}</Text>)}
            </Text>
          );
        }
        return <Text key={r.key} style={[base, { color: lit.whole ? on : off }]}>{keepMark(joinClosingMarks(r.text))}</Text>;
      })}
    </View>
  );
}
