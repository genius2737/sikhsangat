// Amrit Keertan: BaniDB's headings in its own order, then the shabads under one heading. Each shabad opens in the reader
// and names its own source.
import React, { useEffect, useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Redirect, router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useMiniPlayerSpace } from '@/listen/placement';
import { GText, ListGroup, ListItem, type, typo, useTheme, gridColumn } from '@/ui';
import { plainRoman } from '@/paath/logic';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { getKeertanHeaders, getKeertanIndex } from '@/sources/api';
import { Loading, openTarget, useLoad, useStrings } from '@/sources/components';
import { SearchBox } from '@/library/components';
import { LIST_SEARCH_FLAG, listMatches } from '@/search/listFilter';
import { joinClosingMarks } from '@/reader/closing';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { filterRows } from '@/search/logic';
import { useRegroup } from '@/structure/tree';
import { HomeButton } from '@/page/WayOn';

export default function Keertan() {
  const t = useTheme();
  const extra = useMiniPlayerSpace();
  const { on } = useContent();
  const { L } = useStrings();
  const regroup = useRegroup();
  const p = useLocalSearchParams<{ h?: string }>();
  const header = /^\d+$/.test(p.h ?? '') ? Number(p.h) : null;
  const heads = useLoad(() => getKeertanHeaders(), []);
  const index = useLoad(() => (header ? getKeertanIndex(header) : Promise.resolve(null)), [header]);
  // Search (feat_list_search): the headings, or the shabads under one heading.
  const [typed, setQ] = useState('');
  useEffect(() => setQ(''), [header]);
  const scopes = useScopesOn();
  const find = useScopeQuery(`keertan:${header ?? ''}`);
  const q = scopes ? find.q : typed;
  const search = scopes || on(LIST_SEARCH_FLAG);
  const query = search ? q : '';
  const keep = <T,>(rows: T[], text: (r: T) => string) => (!query.trim() ? rows : scopes ? filterRows(rows, query, text) : rows.filter((r) => listMatches(query, text(r))));
  const shabads = keep(index.data?.value ?? [], (x) => x.gurmukhi);
  const headings = keep((heads.data?.value ?? []).map((h, i) => ({ h, i })), ({ h, i }) => `${i + 1}. ${h.gurmukhi} ${h.translit}`);
  const none = !!query.trim() && (header ? !!index.data && !shabads.length : !!heads.data && !headings.length);
  // feat_granths_regroup: the list of headings is the Amrit Keertan folder; one heading's shabads stay here.
  if (regroup && !header) return <Redirect href={{ pathname: '/granths/folder', params: { id: 'f:keertan' } } as unknown as Href} />;
  if (!on('sources')) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20 }]}><StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote></ScrollView>;
  const title = header ? heads.data?.value.find((h) => h.id === header)?.gurmukhi : null;
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: L.keertan }} />
      <GText size={26} bold>{title || 'ਅੰਮ੍ਰਿਤ ਕੀਰਤਨ'}</GText>
      <Text style={[typo('small', L.keertanNote), { color: t.sub, marginBottom: 14 }]}>{L.keertanNote}</Text>
      {scopes ? <ScopedBox scope="granths" query={find.query} setQuery={find.setQuery} placeholder={L.filterList} count={q && (header ? index.data : heads.data) ? (header ? shabads.length : headings.length) : null} />
        : search ? <SearchBox value={typed} onChange={setQ} placeholder={L.filterList} /> : null}
      {none && !scopes ? <Text accessibilityLiveRegion="polite" style={[typo('body', L.filterNone), { color: t.sub }]}>{L.filterNone}</Text> : null}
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
            <ListItem key={h.id} label={joinClosingMarks(`${i + 1}. ${h.gurmukhi}`)} detail={plainRoman(h.translit)} onPress={() => router.push({ pathname: '/granths/keertan', params: { h: String(h.id) } })} />
          ))}
        </ListGroup>
      )}
    </ScrollView>
  );
}
