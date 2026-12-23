import React, { useMemo, useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { SearchBox } from '@/library/components';
import { column, GText, MIN_TOUCH, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { useScopeQuery } from '@/search/Scoped';
import type { Verse } from '@/api/banidb';
import { FIND_MAX, findLines } from './find';

// Find in this text (feat_reader_find, off by default): a panel above the reader's bar. The words stay while the
// app is open, per text; a tap on a line closes the panel and the reader goes to that line.
export function FindPanel({ id, verses, onPick }: { id: string; verses: Verse[]; onPick: (index: number) => void }) {
  const t = useTheme();
  const ct = useChrome();
  const { query, setQuery, q } = useScopeQuery('find:' + id);
  const found = useMemo(() => findLines(verses, q), [verses, q]);
  const count = !found.length ? ct('Not found in this text.') : found.length > FIND_MAX ? ct('Showing the first {max} of {n} lines', { max: FIND_MAX, n: found.length }) : found.length === 1 ? ct('1 line') : ct('{n} lines', { n: found.length });
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={{ flexGrow: 0, flexShrink: 0, maxHeight: '55%', borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 16 }]}>
      <SearchBox value={query} onChange={setQuery} placeholder={ct('Find in this text')} clearLabel={ct('Clear find')} />
      {q ? (
        <Text accessibilityLiveRegion="polite" style={[typo('small', count), { color: t.sub, marginBottom: 8 }]}>
          {count}
        </Text>
      ) : null}
      {found.slice(0, FIND_MAX).map((i) => (
        <Pressable key={i} onPress={() => onPick(i)} accessibilityRole="button" accessibilityLabel={ct('Go to line {n}: {line}', { n: i + 1, line: verses[i].translit || verses[i].gurmukhi })}
          style={({ pressed }) => ({ minHeight: MIN_TOUCH, justifyContent: 'center', paddingVertical: 8, borderBottomWidth: 1, borderBottomColor: t.line, backgroundColor: pressed ? t.sand : 'transparent' })}>
          <View><GText size={18}>{verses[i].gurmukhi}</GText></View>
        </Pressable>
      ))}
    </ScrollView>
  );
}
