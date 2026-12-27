// One folder of the tree (feat_granths_regroup): whatever the owner has put in it, in that order, with a search on long
// lists. The old Banis and Amrit Keertan lists open here, so moved and renamed items show in one place.
import React, { useState } from 'react';
import { ScrollView, Text } from 'react-native';
import { Redirect, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { Cols, gridColumn, type, typo, useTheme } from '@/ui';
import { useAppLang } from '@/onboarding/store';
import { useMiniPlayerSpace } from '@/listen/placement';
import { Loading, useStrings } from '@/sources/components';
import { BadLink } from '@/sources/BadLink';
import { SearchBox } from '@/library/components';
import { S } from '@/gutkas/strings';
import { childrenOf, nameOf, type TreeNode } from '../../backend/structure.js';
import { useEntries, useRegroup, useTree } from '@/structure/tree';
import { TreeRow } from '@/structure/components';
import { GutkaList } from '@/gutkas/added';
import { filterRows } from '@/search/logic';
import { ownBaniNames } from '@/words/own';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';

// The Banis folder and its sub-folders are the Banis section of Search (feat_search_scopes): the old Banis list
// (/granths/banis, and Search's "See all in Banis") opens here, so its box and words come along.
const isBanis = (id: string) => id === 'f:banis' || id.startsWith('b:');

// Every bani under a folder, once each (sub-folders included), as the old Banis list searched them.
function banisUnder(tree: ReturnType<typeof useTree>['tree'], id: string, seen = new Set<string>()): TreeNode[] {
  const out: TreeNode[] = [];
  for (const n of childrenOf(tree, id)) {
    if (seen.has(n.id)) continue;
    seen.add(n.id);
    if (n.kind === 'bani') out.push(n);
    else out.push(...banisUnder(tree, n.id, seen));
  }
  return [...new Map(out.map((n) => [n.baniId ?? n.id, n])).values()];
}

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
  const [typed, setQ] = useState('');
  const scoped = useScopeQuery('banis');
  const banisBox = useScopesOn() && isBanis(id);
  const q = banisBox ? scoped.q : typed.trim();
  if (!regroup) return <Redirect href={'/granths' as Href} />;
  const node = Object.hasOwn(tree.nodes, id) ? tree.nodes[id] : null;
  // Banis and headings come from BaniDB: wait for them before saying a folder is empty or missing.
  const waiting = !banis.data || !heads.data;
  const textOf = (n: TreeNode) => `${nameOf(n, lang)} ${n.gurmukhi ?? ''} ${n.translit ?? ''} ${n.hindi ?? ''}${n.baniId ? ` ${ownBaniNames(n.baniId).join(' ')}` : ''}`;
  // Before the list is here the Banis folder would hold one bani alone ("Dasam Bani, 1 bani"), so nothing is listed yet.
  const shown = isBanis(id) && !banis.data ? [] : !q ? all : filterRows(banisBox ? banisUnder(tree, id) : all, q, textOf);
  const title = node ? nameOf(node, lang) : '';
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]}>
      <Stack.Screen options={{ title }} />
      {banisBox ? (waiting ? null : <ScopedBox scope="banis" query={scoped.query} setQuery={scoped.setQuery} count={q ? shown.length : null} />)
        : all.length > 12 ? <SearchBox value={typed} onChange={setQ} placeholder={src.filterList} label={src.filterList} clearLabel={L.clear} /> : null}
      <GutkaList.Provider value={all.flatMap((n) => (n.kind === 'bani' ? n.baniId! : []))}>
        <Cols gap={24}>
        {shown.map((n, i) => <TreeRow key={n.id} tree={tree} node={n} lang={lang} L={L} last={i === shown.length - 1} />)}
        </Cols>
      </GutkaList.Provider>
      {waiting ? <Loading err={banis.err || heads.err} retry={() => { banis.retry(); heads.retry(); }} />
        : !node || node.hidden ? <BadLink />
          : !shown.length && !(banisBox && q) ? <Text accessibilityLiveRegion="polite" style={[typo('body', src.filterNone), { color: t.sub }]}>{src.filterNone}</Text> : null}
      <Text style={[typo('small', src.credit), { color: t.sub, marginTop: 24 }]}>{src.credit}</Text>
    </ScrollView>
  );
}
