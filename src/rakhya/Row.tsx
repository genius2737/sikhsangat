// One shabad in a list: its need, its first line, its Ang and which collection it is from. EntryLine: one number of one book.
// PassageLine: a passage in a list that mixes the books, once, with its needs that belong in that list (./collection.ts once).
import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { Icon } from '@/art/Icon';
import { fonts, GURMUKHI_LINE, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useAppLang } from '@/onboarding/store';
import { joinClosingMarks, keepMark } from '@/reader/closing';
import { byNeed, needText, numberOf, setOf, SETS, wayToOpen, type Entry, type Passage } from './collection';
import { TEXT, TITLE } from './logic';
import { C, usePractice } from './storage';

// Numbers as the granth has them: the Mool Mantar and the first Salok stand before pauri 1.
export const entryName = (r: Entry, ct: ReturnType<typeof useChrome>) => {
  const s = setOf(r.id), n = numberOf(r.id);
  if (s === 'j') return r.id === 'j0' ? ct('Mool Mantar') : r.id === 'j00' || r.id === 'j39' ? ct('Salok') : ct('Pauri {n}', { n });
  if (s === 'r') return `${ct(TITLE)} ${n}`;
  return `${ct(SETS.find((x) => x.id === s)!.name)} ${n}`;
};

export function EntryLine({ r, from }: { r: Entry; from?: boolean }) {
  const ct = useChrome(), lang = useAppLang();
  const detail = `${from ? `${entryName(r, ct)} · ` : ''}${ct('Ang {n}', { n: r.ang })}`;
  return <Line id={r.id} need={needText(C.needs[r.n], lang)} line={r.line} detail={detail} />;
}
export function PassageLine({ x }: { x: Passage }) {
  const ct = useChrome(), lang = useAppLang(), p = usePractice();
  const r = x.fit[0];
  const detail = [x.fit.length === 1 ? entryName(r, ct) : '', ct('Ang {n}', { n: r.ang }), x.fit.length > 1 ? ct(TEXT.waysN, { n: x.all.length }) : '', x.more ? ct(TEXT.alsoFor, { n: x.more }) : ''].filter(Boolean).join(' · ');
  return <Line id={wayToOpen(p, x)} need={byNeed(x.fit).map(({ n }) => needText(C.needs[n], lang)).join(' · ')} line={r.line} detail={detail} />;
}
function Line({ id, need, line, detail }: { id: string; need: string; line: string; detail: string }) {
  const t = useTheme();
  return (
    <Pressable onPress={() => router.push({ pathname: '/rakhya/shabad', params: { id } } as never)} accessibilityRole="button" accessibilityLabel={`${need}. ${line}. ${detail}`}
      style={({ pressed }) => ({ minHeight: 64, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : 'transparent' })}>
      <View style={{ flex: 1 }}>
        <Text style={[typo('label', need, 16), { color: t.ink }]}>{need}</Text>
        <Text numberOfLines={2} style={{ color: t.ink, fontFamily: fonts.gurmukhi, fontSize: 18, lineHeight: GURMUKHI_LINE(18) }}>{keepMark(joinClosingMarks(line))}</Text>
        <Text style={[typo('small', detail), { color: t.sub }]}>{detail.replace(/: (?=\d)/g, ':\u00a0')}</Text>
      </View>
      <Icon name="chevron-forward" size={20} color={t.sub} />
    </Pressable>
  );
}
