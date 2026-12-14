// The By ragi list with clean names (feat_clean_names): one row per person with a count, searchable ignoring titles.
// A person with several spellings opens every recording of all of them (names joined by "|", see backend query()).
import React, { useMemo } from 'react';
import { Text, View } from 'react-native';
import { ListGroup, MIN_TOUCH, radius, useTheme, fonts } from '@/ui';
import { Icon } from '@/art/Icon';
import { TextBox } from '@/keyboard/Keyboard';
import { filterPeople, groupPeople, personName, type Lang } from './logic';

type Row = (key: string, title: string, detail: string, count: number, onPress: () => void, gurmukhi?: boolean) => React.ReactElement;
export function PeopleList({ ragis, lang, q, setQ, row, onPick, search, none }: {
  ragis: { name: string; gurmukhi: string; count: number }[]; lang: Lang; q: string; setQ: (s: string) => void; row: Row;
  onPick: (names: string, shown: string) => void; search: string; none: string;
}) {
  const th = useTheme();
  const people = useMemo(() => groupPeople(ragis.map((r) => ({ name: r.name, gurmukhi: r.gurmukhi, count: r.count }))), [ragis]);
  const shown = useMemo(() => filterPeople(people, q), [people, q]);
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: th.line, paddingHorizontal: 12 }}>
        <Icon name="search" size={18} color={th.sub} />
        <TextBox value={q} onChangeText={setQ} placeholder={search} placeholderTextColor={th.sub} accessibilityLabel={search}
          style={{ flex: 1, minHeight: MIN_TOUCH, color: th.ink, fontFamily: lang === 'pa' ? fonts.gurmukhi : fonts.body, fontSize: 16 }} />
      </View>
      {shown.length ? (
        <ListGroup>{shown.map((p) => row(`person:${p.id}`, personName(p, lang), '', p.count, () => onPick((p.unknown ? '|' : '') + p.names.join('|'), personName(p, lang)), lang === 'pa' && !!p.gurmukhi))}</ListGroup>
      ) : <Text style={{ color: th.sub }}>{none}</Text>}
    </View>
  );
}
