// Amrit Keertan: BaniDB's headings in its own order, then the shabads under one heading. Each shabad opens in the reader
// and names its own source.
import React, { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { GText, ListGroup, ListItem, type, useTheme, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { getKeertanHeaders, getKeertanIndex } from '@/sources/api';
import { Loading, openTarget, useLoad, useStrings } from '@/sources/components';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, listMatches } from '@/search/listFilter';
import { joinClosingMarks } from '@/reader/closing';

export default function Keertan() {
  const t = useTheme();
  const { on } = useContent();
  const { L } = useStrings();
  const p = useLocalSearchParams<{ h?: string }>();
  const header = /^\d+$/.test(p.h ?? '') ? Number(p.h) : null;
  const heads = useLoad(() => getKeertanHeaders(), []);
  const index = useLoad(() => (header ? getKeertanIndex(header) : Promise.resolve(null)), [header]);
  // Search (feat_list_search): the headings, or the shabads under one heading.
  const [q, setQ] = useState('');
  useEffect(() => setQ(''), [header]);
  const search = on(LIST_SEARCH_FLAG);
  const query = search ? q : '';
  const shabads = index.data?.value.filter((x) => listMatches(query, x.gurmukhi)) ?? [];
  const headings = (heads.data?.value ?? []).map((h, i) => ({ h, i })).filter(({ h, i }) => listMatches(query, `${i + 1}.`, h.gurmukhi, h.translit));
  const none = !!query.trim() && (header ? !!index.data && !shabads.length : !!heads.data && !headings.length);
  if (!on('sources')) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20 }]}><StateNote art={EmptySaved} body={L.notOn} /></ScrollView>;
  const title = header ? heads.data?.value.find((h) => h.id === header)?.gurmukhi : null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]}>
      <Stack.Screen options={{ title: L.keertan }} />
      <GText size={26} bold>{title || 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ'}</GText>
      <Text style={[type.small, { color: t.sub, marginBottom: 14 }]}>{L.keertanNote}</Text>
      {search ? <SearchBox value={q} onChange={setQ} placeholder={L.filterList} /> : null}
      {none ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.sub }]}>{L.filterNone}</Text> : null}
      {header ? (
        !index.data ? <Loading err={index.err} retry={index.retry} /> : (
          <ListGroup>
            {shabads.map((x, i) => (
              <ListItem key={`${x.shabadId}:${i}`} label={joinClosingMarks(x.gurmukhi || `${x.shabadId}`)} onPress={() => openTarget({ kind: 'keertan', n: x.shabadId })} />
            ))}
          </ListGroup>
        )
      ) : !heads.data ? <Loading err={heads.err} retry={heads.retry} /> : (
        <ListGroup>
          {headings.map(({ h, i }) => (
            <ListItem key={h.id} label={joinClosingMarks(`${i + 1}. ${h.gurmukhi}`)} detail={h.translit} onPress={() => router.push({ pathname: '/granths/keertan', params: { h: String(h.id) } })} />
          ))}
        </ListGroup>
      )}
      <Text style={[type.small, { color: t.sub, marginTop: 24 }]}>{L.credit}</Text>
    </ScrollView>
  );
}
