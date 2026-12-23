// One folder of the tree (feat_granths_regroup): whatever the owner has put in it, in that order, with a search on long
// lists. The old Banis and Amrit Keertan lists open here, so moved and renamed items show in one place.
import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Redirect, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { column, type, useTheme } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useAppLang } from '@/onboarding/store';
import { useMiniPlayerSpace } from '@/listen/placement';
import { Loading, useStrings } from '@/sources/components';
import { SearchBox } from '@/library/components';
import { S } from '@/gutkas/strings';
import { nameOf } from '../../backend/structure.js';
import { useEntries, useRegroup, useTree } from '@/structure/tree';
import { TreeRow } from '@/structure/components';
import { filterRows } from '@/search/logic';
import { HomeButton } from '@/page/WayOn';

export default function Folder() {
  const t = useTheme();
  const lang = useAppLang();
  const L = S[lang] ?? S.en;
  const src = useStrings().L;
  const regroup = useRegroup();
  const extra = useMiniPlayerSpace();
  const { id = '' } = useLocalSearchParams<{ id?: string }>();
  const { tree, banis, heads } = useTree(regroup);
  const all = useEntries(tree, id);
  const [q, setQ] = useState('');
  if (!regroup) return <Redirect href={'/granths' as Href} />;
  const node = Object.hasOwn(tree.nodes, id) ? tree.nodes[id] : null;
  // Banis and headings come from BaniDB: wait for them before saying a folder is empty or missing.
  const waiting = !banis.data || !heads.data;
  const shown = q.trim() ? filterRows(all, q, (n) => `${nameOf(n, lang)} ${n.gurmukhi ?? ''} ${n.translit ?? ''} ${n.hindi ?? ''}`) : all;
  const title = node ? nameOf(node, lang) : '';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[column, { padding: 20, paddingBottom: 48 + extra }]}>
      <Stack.Screen options={{ title }} />
      {all.length > 12 ? <SearchBox value={q} onChange={setQ} placeholder={src.filterList} label={src.filterList} clearLabel={L.clear} /> : null}
      {shown.map((n, i) => <TreeRow key={n.id} tree={tree} node={n} lang={lang} L={L} last={i === shown.length - 1} />)}
      {waiting ? <Loading err={banis.err || heads.err} retry={() => { banis.retry(); heads.retry(); }} />
        : !node || node.hidden ? <StateNote art={EmptySaved} body={src.badLink}><HomeButton /></StateNote>
          : !shown.length ? <Text accessibilityLiveRegion="polite" style={[type.body, { color: t.sub }]}>{src.filterNone}</Text> : null}
      <Text style={[type.small, { color: t.sub, marginTop: 24 }]}>{src.credit}</Text>
    </ScrollView>
  );
}
