// Banis in folders, built from BaniDB's own /banis list in its own order (never re-sorted). Nitnem keeps its daily order.
import React, { useMemo } from 'react';
import { ScrollView, Text } from 'react-native';
import { Redirect, router, Stack, useLocalSearchParams, type Href } from 'expo-router';
import { useMiniPlayerSpace } from '@/listen/placement';
import { ListGroup, ListItem, type, typo, useTheme, gridColumn } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { getBaniList } from '@/sources/api';
import type { FolderId } from '@/sources/logic';
import { Loading, openTarget, useLoad, useStrings } from '@/sources/components';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { baniText } from '@/search/hooks';
import { baniTitle } from '@/paath/logic';
import { baniIn } from '@/nitnem/baniIn';
import { useRegroup } from '@/structure/tree';
import { DEBUG } from '@/debug';
import { HomeButton } from '@/page/WayOn';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { useChrome } from '@/chrome/useChrome';

export default function Banis() {
  const hideDev = useHideDevNotes();
  const t = useTheme();
  const extra = useMiniPlayerSpace();
  const { on } = useContent();
  const { L, lang } = useStrings();
  const ct = useChrome();
  const regroup = useRegroup();
  const { folder, q } = useLocalSearchParams<{ folder?: string; q?: string }>();
  const { data, err, retry } = useLoad(() => getBaniList(), []);
  const open = data?.folders.find((f) => f.id === folder) ?? null;
  // feat_search_scopes: every bani of the folder shown, or of all folders, once each.
  const rows = useMemo(() => [...new Map((open ? open.banis : data?.folders.flatMap((f) => f.banis) ?? []).map((b) => [b.id, b])).values()], [data, open]);
  const find = useScoped('banis', rows, baniText);
  // Under the Gurmukhi: the bani's name in the app language, unless that is the Gurmukhi again.
  const nameOf = (b: (typeof rows)[number]) => { const n = lang === 'en' ? baniTitle(b.id, b.translit) : baniIn(lang, b.id, baniTitle(b.id, b.translit)); return n === b.gurmukhi ? '' : n; };
  const bani = (b: (typeof rows)[number]) => (
    <ListItem
      key={b.id}
      label={b.gurmukhi || ct('Bani {n}', { n: b.id })}
      detail={[nameOf(b), (DEBUG && !hideDev) && b.needsReview ? L.needsReview : ''].filter(Boolean).join(' · ')}
      onPress={() => openTarget({ kind: 'bani', n: b.id, len: 's' })}
    />
  );

  // feat_granths_regroup: this list is a folder of Gutkas and Pothi Sahib now; old links open it there, with the words
  // of Search's "See all in Banis" (?q=) kept for the folder's own Banis box.
  if (regroup) return <Redirect href={{ pathname: '/granths/folder', params: { id: folder ? `b:${folder}` : 'f:banis', ...(typeof q === 'string' && q ? { q } : {}) } } as unknown as Href} />;

  if (!on('sources')) return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20 }]}><StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote></ScrollView>;

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]}>
      <Stack.Screen options={{ title: open ? L.folders[open.id as FolderId] : L.banis }} />
      {data && find.on ? <ScopedBox scope="banis" query={find.query} setQuery={find.setQuery} count={find.active ? find.shown.length : null} /> : null}
      {!data ? <Loading err={err} retry={retry} /> : find.active ? (
        find.shown.length ? <ListGroup>{find.shown.map(bani)}</ListGroup> : null
      ) : open ? (
        <ListGroup>{open.banis.map(bani)}</ListGroup>
      ) : (
        <>
          <ListGroup>
            {data.folders.map((f) => (
              <ListItem
                key={f.id}
                label={L.folders[f.id]}
                detail={`${f.banis.length}${(DEBUG && !hideDev) && f.needsReview ? ` · ${L.needsReview}` : ''}`}
                onPress={() => router.push({ pathname: '/granths/banis', params: { folder: f.id } })}
              />
            ))}
          </ListGroup>
          {data.fromCache ? <Text style={[typo('small', L.offlineCopy), { color: t.sub, marginTop: 10 }]}>{L.offlineCopy}</Text> : null}
        </>
      )}
    </ScrollView>
  );
}
