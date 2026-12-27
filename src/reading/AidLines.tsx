// The chosen letters and meanings under one Gurbani line of a list or a card: search results, the Pangti of the day, the
// Hukamnama. BaniDB's own text, shown as it came; what is not there is left out (the chooser above the list, or the
// person's next choice, says the rest). The Gurmukhi line itself is drawn by the screen.
import React from 'react';
import { Text, View } from 'react-native';
import { typo, useTheme } from '@/ui';
import { useAppLang } from '@/onboarding/store';
import { plainRoman } from '@/paath/logic';
import { tidyMeaning } from '@/reader/closing';
import { aidRows, type AidLine } from './choice';
import { rt } from './text';
import { useReading } from './useReading';

// Shahmukhi reads from the right, in the phone's own letters (none of the app's fonts has them), with room for their height.
export const SHAHMUKHI = { fontFamily: undefined, writingDirection: 'rtl', textAlign: 'right', fontSize: 18, lineHeight: 38 } as const;

type Reading = Pick<ReturnType<typeof useReading>, 'letters' | 'meanings' | 'order'>;
// `raw`: a page the Gurbani is read from keeps BaniDB's own spelling of the Roman (it helps pronounce); a list shows it as
// plain words. `reading`: the choice as it falls out for the whole text; left out, this line is its own text.
export function AidLines({ line, reading, navy, lines, size, raw }: { line: AidLine; reading?: Reading; raw?: boolean; navy?: boolean; lines?: number; size?: (s: { fontSize?: number; lineHeight?: number }) => object }) {
  const t = useTheme();
  const lang = useAppLang();
  const mine = useReading(reading ? null : [line]);
  const { letters, meanings, order } = reading ?? mine;
  const rows = aidRows(line, letters, meanings, order);
  const named = rows.filter((r) => r.key === 'pa' || r.key === 'hi' || r.key === 'en').length > 1;
  if (!rows.length) return null;
  return (
    <View style={{ gap: 4, marginTop: 4 }}>
      {rows.map((r) => {
        const letter = r.key === 'roman' || r.key === 'devanagari' || r.key === 'shahmukhi';
        const text = r.key === 'roman' ? (raw ? r.text : plainRoman(r.text)) : r.key === 'en' || letter ? r.text : tidyMeaning(r.text);
        const look = typo(letter || lines ? 'small' : 'body', text);
        const name = named && !letter ? rt(r.key, lang) : '';
        return (
          <View key={r.key}>
            {name ? <Text style={[typo('small', name), { color: navy ? t.onNavySub : t.sub }]}>{name}</Text> : null}
            <Text numberOfLines={lines} style={[look, size?.(look as object), { color: navy ? t.onNavySub : letter ? t.sub : t.ink }, r.key === 'shahmukhi' && SHAHMUKHI]}>{text}</Text>
          </View>
        );
      })}
    </View>
  );
}
