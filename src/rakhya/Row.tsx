// One shabad in a list: its need, its first line, its Ang and which collection it is from.
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/art/Icon';
import { fonts, GURMUKHI_LINE, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useAppLang } from '@/onboarding/store';
import { needText, numberOf, setOf, SETS, type Entry } from './collection';
import { TITLE } from './logic';
import { C } from './storage';

// Numbers as the granth has them: the Mool Mantar and the first Salok stand before pauri 1.
export const entryName = (r: Entry, ct: ReturnType<typeof useChrome>) => {
  const s = setOf(r.id), n = numberOf(r.id);
  if (s === 'j') return r.id === 'j0' ? ct('Mool Mantar') : r.id === 'j00' || r.id === 'j39' ? ct('Salok') : ct('Pauri {n}', { n });
  if (s === 'r') return `${ct(TITLE)} ${n}`;
  return `${ct(SETS.find((x) => x.id === s)!.name)} ${n}`;
};

export function EntryLine({ r, from }: { r: Entry; from?: boolean }) {
  const t = useTheme(), ct = useChrome(), lang = useAppLang();
  const need = needText(C.needs[r.n], lang);
  const detail = `${from ? `${entryName(r, ct)} · ` : ''}${ct('Ang {n}', { n: r.ang })}`;
  return (
    <Pressable onPress={() => router.push({ pathname: '/rakhya/shabad', params: { id: r.id } } as never)} accessibilityRole="button" accessibilityLabel={`${need}. ${r.line}. ${detail}`}
      style={({ pressed }) => ({ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : 'transparent' })}>
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', need, 16), { color: t.ink }]}>{need}</Text>
        <Text numberOfLines={2} style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 18, lineHeight: GURMUKHI_LINE(18) }}>{r.line}</Text>
        <Text style={[typo('small', detail), { color: t.sub }]}>{detail}</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={t.sub} />
    </Pressable>
  );
}
