// Pieces shared by the Kirtan Pothi screens.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { plainRoman } from '@/paath/logic';
import { GURMUKHI_LINE, MIN_TOUCH, Button, accentPalette, dark, fonts, radius, typo, useTheme, type IconName, type Palette, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { Icon } from '@/art/Icon';
import { EmptyOffline, EmptySaved, EmptySearch } from '@/art/objects';
import { useContent } from '@/content';
import type { ShabadRef } from './logic';
import { raagTextIn } from './translations';
import { usePothiWords } from './usePothiWords';
import { AidLines } from '@/reading/AidLines';
import type { AidLine } from '@/reading/choice';
import { joinClosingMarks } from '@/reader/closing';
import { HomeButton } from '@/page/WayOn';

// A readable column: full width on a phone, centred on a wide web screen.
export const COLUMN = column;

// Night mode darkens the reading screen only, whatever the app's own theme is.
export function useReadingTheme(night: boolean): Palette {
  const day = useTheme();
  const accent = useContent().content.config.accent;
  return night ? accentPalette(dark, true, accent) : day;
}

export function PothiOff() {
  const { S } = usePothiWords();
  return <View style={[COLUMN, { padding: 20 }]}><StateNote art={EmptySaved} body={S.notOn}><HomeButton /></StateNote></View>;
}

// One Shabad in a list: its first line in Gurmukhi, the roman under it, and where it is.
export function ShabadRow({ r, onPress, line, aids, right }: { r: ShabadRef; onPress: () => void; line?: string; aids?: AidLine; right?: React.ReactNode }) {
  const t = useTheme();
  const { S, lang } = usePothiWords();
  const where = [r.ang ? S.ang(r.ang) : '', raagTextIn(lang, r.raag)].filter(Boolean).join(' · ');
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: t.line }}>
      <Pressable
        onPress={onPress}
        accessibilityRole="button"
        accessibilityLabel={`${line || r.first || plainRoman(r.roman)}. ${where}`}
        style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, paddingVertical: 12, opacity: pressed ? 0.7 : 1 })}
      >
        {/* A shabad saved elsewhere has only its title until its first line has been fetched. */}
        {line || r.first ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 19, lineHeight: GURMUKHI_LINE(19), color: t.ink }}>{joinClosingMarks(line || r.first)}</Text> : null}
        {r.roman && !line ? <Text style={[typo('small'), { color: t.sub }]} numberOfLines={1}>{plainRoman(r.roman)}</Text> : null}
        {aids ? <AidLines line={aids} lines={2} /> : null}
        {where ? <Text style={[typo('small', where), { color: t.sub }]}>{where}</Text> : null}
      </Pressable>
      {right}
    </View>
  );
}

// A row of choices, one selected (find by letters / words / Ang / raag): words on a rule, the chosen one underlined.
export function Tabs<K extends string>({ value, options, onChange }: { value: K; options: [K, string][]; onChange: (k: K) => void }) {
  const t = useTheme();
  return (
    <View style={{ flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: t.line }} accessibilityRole="tablist">
      {options.map(([k, label]) => {
        const sel = k === value;
        return (
          <Pressable
            key={k}
            onPress={() => onChange(k)}
            accessibilityRole="tab"
            accessibilityState={{ selected: sel }} aria-selected={sel}
            style={({ pressed }) => ({ flex: 1, minWidth: 0, minHeight: MIN_TOUCH, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', borderBottomWidth: 3, borderBottomColor: sel ? t.accent : 'transparent', opacity: pressed ? 0.6 : 1 })}
          >
            <Text style={[typo(sel ? 'bodyStrong' : 'body', label), { color: sel ? t.ink : t.sub }]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.85}>{label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

// A small round icon button used for move up / move down / remove.
export function IconButton({ icon, label, onPress, disabled, color }: { icon: IconName; label: string; onPress: () => void; disabled?: boolean; color?: string }) {
  const t = useTheme();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!disabled }}
      hitSlop={4}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, borderRadius: radius.round, alignItems: 'center', justifyContent: 'center', opacity: disabled ? 0.3 : pressed ? 0.6 : 1 })}
    >
      <Icon name={icon} size={22} color={color ?? t.icon} />
    </Pressable>
  );
}

const ART = { empty: EmptySaved, search: EmptySearch, offline: EmptyOffline };

// What a list says when there is nothing to show, with a small drawing where the whole page or search is empty.
export function Message({ text, retry, art }: { text: string; retry?: () => void; art?: keyof typeof ART }) {
  const t = useTheme();
  const Art = art ? ART[art] : null;
  const { S } = usePothiWords();
  return (
    <View style={{ paddingVertical: 16, gap: 12, alignItems: Art ? 'center' : 'flex-start' }}>
      {Art ? <Art style={{ width: '100%', maxWidth: 180 }} /> : null}
      <Text style={[typo('body', text), { color: t.sub, textAlign: Art ? 'center' : 'left' }]} accessibilityLiveRegion="polite">{text}</Text>
      {retry ? <Button title={S.retry} tone="ghost" onPress={retry} /> : null}
    </View>
  );
}
