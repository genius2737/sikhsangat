// Gutkas and Pothi Sahib (feat_gutkas_pothi, off by default): one home for the Nitnem banis, the prayers (Aarti, Ardas,
// Laavan), Sukhmani Sahib, the other banis BaniDB lists, Amrit Keertan and the other Pothis. A search box, a one-line
// "how to use", and the same row everywhere: read, Favourites, add to Nitnem. Names and texts come from BaniDB only.
import React, { useMemo, useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack } from 'expo-router';
import { Cols, ListGroup, ListItem, SectionTitle, gridColumn, type, typo, useTheme } from '@/ui';
import { plainRoman } from '@/paath/logic';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { useAppLang } from '@/onboarding/store';
import { getBaniList, getKeertanHeaders } from '@/sources/api';
import { Loading, useLoad } from '@/sources/components';
import { SearchBox } from '@/library/components';
import { useMiniPlayerSpace } from '@/listen/placement';
import { MORE_FOLDERS, buildSections, inDailyNitnem, rowsOf, searchRows } from '@/gutkas/logic';
import { useExtraNitnem } from '@/gutkas/store';
import { BaniRow } from '@/gutkas/components';
import { GutkaList } from '@/gutkas/added';
import { S } from '@/gutkas/strings';
import { TermLink } from '@/review/TermLink';
import { nameOf } from '../../backend/structure.js';
import { useEntries, useRegroup, useTree } from '@/structure/tree';
import { TreeRow } from '@/structure/components';
import { HomeButton } from '@/page/WayOn';

// Sections shown open on the page; every other folder or item is one row (feat_granths_regroup).
const OPEN = ['f:nitnem', 'f:prayers', 'f:sukhmani', 'f:pothis'];

export default function Gutkas() {
  const t = useTheme();
  const { on } = useContent();
  const lang = useAppLang();
  const L = S[lang] ?? S.en;
  const extra = useMiniPlayerSpace();
  const sources = on('sources');
  const [q, setQ] = useState('');
  const banis = useLoad(() => (sources ? getBaniList() : Promise.resolve(null)), [sources]);
  const heads = useLoad(() => (sources ? getKeertanHeaders() : Promise.resolve(null)), [sources]);
  const mine = useExtraNitnem();
  const folders = banis.data?.folders ?? [];
  const sections = useMemo(() => buildSections(folders), [banis.data]);
  const more = useMemo(() => MORE_FOLDERS(folders), [banis.data]);
  // feat_granths_regroup: the page is the tree the owner can edit, so hidden and renamed items follow it.
  const regroup = useRegroup();
  const { tree } = useTree(regroup);
  const entries = useEntries(tree, 'pothi');
  const rows = useMemo(() => {
    const all = rowsOf(folders.flatMap((f) => f.banis), heads.data?.value ?? []);
    return regroup ? all.filter((r) => !tree.nodes[`${r.kind === 'bani' ? 'bani' : 'k'}:${r.id}`]?.hidden) : all;
  }, [banis.data, heads.data, regroup, tree]);
  const found = useMemo(() => searchRows(rows, q), [rows, q]);
  const byId = useMemo(() => new Map(folders.flatMap((f) => f.banis).map((b) => [b.id, b])), [banis.data]);

  if (!on('gutkas_pothi')) {
    return <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20 }]}><StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote></ScrollView>;
  }
  const searching = !!q.trim();
  const myList = mine.filter((id) => !inDailyNitnem(id, on('nitnem_ardas'))).map((id) => byId.get(id)).filter((b): b is NonNullable<typeof b> => !!b);

  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} keyboardShouldPersistTaps="handled" contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]}>
      <Stack.Screen options={{ title: regroup ? nameOf(tree.nodes.pothi, lang) : L.title }} />
      {sources ? <SearchBox value={q} onChange={setQ} placeholder={L.search} label={L.searchLabel} clearLabel={L.clear} /> : null}
      {searching ? null : <Text style={[typo('small', L.howTo), { color: t.sub }]}>{L.howTo}</Text>}

      {searching ? (
        <View accessibilityLiveRegion="polite">
          {banis.err && heads.err ? <Loading err={banis.err} retry={() => { banis.retry(); heads.retry(); }} /> : null}
          {found.length ? <Text style={[typo('small', L.results(found.length)), { color: t.sub }]}>{L.results(found.length)}</Text> : !banis.err || !heads.err ? <Text style={[typo('body', banis.data || heads.data ? L.noResults : L.loading), { color: t.sub }]}>{banis.data || heads.data ? L.noResults : L.loading}</Text> : null}
          <Cols gap={24}>
          {found.map((r, i) => r.kind === 'bani'
            ? <BaniRow key={`b${r.id}`} id={r.id} gurmukhi={r.gurmukhi} translit={r.translit} title={regroup && tree.nodes[`bani:${r.id}`]?.renamed ? nameOf(tree.nodes[`bani:${r.id}`], lang) : undefined} L={L} last={i === found.length - 1} />
            : <ListItemKeertan key={`k${r.id}`} gurmukhi={r.gurmukhi} translit={r.translit} L={L} id={r.id} />)}
          </Cols>
        </View>
      ) : (
        <>
          {myList.length ? (
            <>
              <SectionTitle title={L.myNitnem} />
              <Text style={[typo('small', L.myNitnemNote), { color: t.sub }]}>{L.myNitnemNote}</Text>
              <GutkaList.Provider value={myList.map((b) => b.id)}>
                <Cols gap={24}>
                {myList.map((b, i) => <BaniRow key={b.id} id={b.id} gurmukhi={b.gurmukhi} translit={b.translit} L={L} last={i === myList.length - 1} />)}
                </Cols>
              </GutkaList.Provider>
            </>
          ) : null}

          {sources && !banis.data ? <Loading err={banis.err} retry={banis.retry} /> : null}
          {regroup ? entries.map((n) => (OPEN.includes(n.id) ? <OpenSection key={n.id} tree={tree} id={n.id} lang={lang} L={L} /> : <TreeRow key={n.id} tree={tree} node={n} lang={lang} L={L} />)) : null}
          {regroup ? null : (<>
          {sections.map((s) => (
            <View key={s.id}>
              <SectionTitle title={L.sections[s.id]} />
              {L.sectionNote[s.id] ? <Text style={[typo('small', L.sectionNote[s.id]), { color: t.sub }]}>{L.sectionNote[s.id]}</Text> : null}
              <GutkaList.Provider value={s.banis.map((b) => b.id)}>
                <Cols gap={24}>
                {s.banis.map((b, i) => <BaniRow key={b.id} id={b.id} gurmukhi={b.gurmukhi} translit={b.translit} L={L} last={i === s.banis.length - 1} />)}
                </Cols>
              </GutkaList.Provider>
            </View>
          ))}
          {!sources ? <Text style={[typo('small', L.needsSources), { color: t.sub, marginTop: 12 }]}>{L.needsSources}</Text> : null}

          {sources ? (
            <>
              <SectionTitle title={L.sections.more} />
              <ListGroup>
                <ListItem icon="musical-notes" label={L.keertan} detail={L.keertanDetail} onPress={() => router.push('/granths/keertan')} />
                {more.length ? <ListItem icon="albums" label={L.moreBanis} detail={L.moreBanisDetail(more.length)} onPress={() => router.push('/granths/banis')} /> : null}
              </ListGroup>
            </>
          ) : null}

          <SectionTitle title={L.otherTitle} />
          <ListGroup>
            {on('sggs') ? <ListItem icon="library" label={L.sggs} detail={L.sggsDetail} onPress={() => router.push('/sggs')} /> : null}
            {on('pothi') ? <ListItem icon="headset" label={L.kirtanPothi} detail={L.kirtanPothiDetail} onPress={() => router.push('/pothi')} /> : null}
            {on('pothi') ? <ListItem icon="bookmarks" label={L.myGutka} detail={L.myGutkaDetail} onPress={() => router.push('/pothi/gutka')} /> : null}
            {sources ? <ListItem icon="book" label={L.dasam} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'D' } })} /> : null}
            {sources ? <ListItem icon="reader" label={L.vaaran} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'B' } })} /> : null}
            {sources ? <ListItem icon="shield-checkmark" label={L.rehit} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'R' } })} /> : null}
            <ListItem icon="heart" label={L.favourites} onPress={() => router.push('/favorites')} />
          </ListGroup>
          </>)}
        </>
      )}
      {lang === 'en' ? <TermLink term="Pothi" /> : null}
      <Text style={[typo('small', L.credit), { color: t.sub, marginTop: 24 }]}>{L.credit}</Text>
    </ScrollView>
  );
}

function OpenSection({ tree, id, lang, L }: { tree: ReturnType<typeof useTree>['tree']; id: string; lang: string; L: (typeof S)['en'] }) {
  const list = useEntries(tree, id);
  if (!list.length) return null;
  return (
    <View>
      <SectionTitle title={nameOf(tree.nodes[id], lang)} />
      <GutkaList.Provider value={list.flatMap((n) => (n.kind === 'bani' ? n.baniId! : []))}>
        <Cols gap={24}>
        {list.map((n, i) => <TreeRow key={n.id} tree={tree} node={n} lang={lang} L={L} last={i === list.length - 1} />)}
        </Cols>
      </GutkaList.Provider>
    </View>
  );
}

// An Amrit Keertan heading found by search: opens its list of shabads.
function ListItemKeertan({ gurmukhi, translit, L, id }: { gurmukhi: string; translit: string; L: (typeof S)['en']; id: number }) {
  return <ListItem icon="musical-notes" label={gurmukhi || plainRoman(translit)} detail={[L.kindKeertan, plainRoman(translit)].filter(Boolean).join(' · ')} onPress={() => router.push({ pathname: '/granths/keertan', params: { h: String(id) } })} />;
}
