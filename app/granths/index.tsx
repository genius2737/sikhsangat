// Granths and Banis (feat_sources, off by default): one place for every text BaniDB serves, each under its own
// labelled entry, and one search across all of them with the source named on every result.
import React from 'react';
import { ScrollView, Text } from 'react-native';
import { router, Stack } from 'expo-router';
import { useMiniPlayerSpace } from '@/listen/placement';
import { ArchGrid, ArchTile, SectionTitle, typo, useTheme, gridColumn } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { API_BANI_COUNT, CHANDI_DI_VAAR } from '@/sources/logic';
import { Loading, LangPicker, SourceSearch, lastName, openTarget, useStrings } from '@/sources/components';
import { useSggsState } from '@/sggsState';
import { useChrome } from '@/chrome/useChrome';
import { nameOf } from '../../backend/structure.js';
import { useEntries, useRegroup, useTree } from '@/structure/tree';
import { TreeTile } from '@/structure/components';
import { HomeButton } from '@/page/WayOn';

const sidhName = (lang: string) => (lang === 'pa' ? 'ਸਿਧ ਗੋਸਟਿ' : lang === 'hi' ? 'सिध गोसटि' : 'Sidh Gosht');

export default function Granths() {
  const t = useTheme();
  const extra = useMiniPlayerSpace();
  const { on } = useContent();
  const { L, lang, state } = useStrings();
  const ct = useChrome();
  // feat_granths_regroup: only the granths and writings, from the tree the owner can edit.
  const regroup = useRegroup();
  const { tree, banis } = useTree(regroup);
  const entries = useEntries(tree, 'granths');
  // Said on a tile only when the page it opens offers to go on there (ContinueRow; Guru Granth Sahib keeps its own last Ang).
  const { state: sggs } = useSggsState();
  const last = (k: string) => {
    if (k === 'G') return sggs.lastAng ? L.continueAt(ct('Ang {n}', { n: sggs.lastAng })) : undefined;
    const at = state.last[k];
    return at?.to ? L.continueAt(lastName(at, L)) : undefined;
  };
  if (!on('sources')) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20 }]}>
        <Stack.Screen options={{ title: L.title }} />
        <StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote>
      </ScrollView>
    );
  }
  if (regroup) {
    const detail: Record<string, string | undefined> = {
      'x:sggs': last('G') ?? L.sggsDetail, 'x:dasam': last('D') ?? L.dasamDetail, 'bani:13': L.chandiDetail, 'x:vaar-b': last('B') ?? L.bhaiGurdasDetail,
      'x:vaar-s': last('S') ?? L.bhaiGurdasSinghDetail, 'x:nandlal': last('N'), 'x:rehit': last('R') ?? L.rehitDetail,
    };
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]} keyboardShouldPersistTaps="handled">
        <Stack.Screen options={{ title: nameOf(tree.nodes.granths, lang) }} />
        <ArchGrid flat>
          {entries.map((n) => <TreeTile key={n.id} tree={tree} node={n} lang={lang} detail={detail[n.id]} />)}
        </ArchGrid>
        {!entries.length ? <StateNote art={EmptySaved} body={L.filterNone} /> : null}
        {!banis.data && banis.err ? <Loading err={banis.err} retry={banis.retry} /> : null}
        <SectionTitle title={L.search} />
        <SourceSearch />
        <LangPicker />
        <Text style={[typo('small', L.creditNote), { color: t.sub, marginTop: 28 }]}>{L.creditNote}</Text>
      </ScrollView>
    );
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: L.title }} />
      <Text style={[typo('body', L.intro), { color: t.sub, marginBottom: 8 }]}>{L.intro}</Text>

      {/* Two groups, so nine rows are not one long list: the Granths themselves, then the Vaaran and other writings. */}
      <SectionTitle title={L.groupGranths} />
      <ArchGrid flat>
        <ArchTile icon="library" label={L.sggs} detail={last('G') ?? L.sggsDetail} onPress={() => router.push('/sggs')} />
        <ArchTile icon="book" label={L.dasam} detail={last('D') ?? L.dasamDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'D' } })} />
        <ArchTile icon="flame" label={L.chandi} detail={L.chandiDetail} onPress={() => openTarget({ kind: 'bani', n: CHANDI_DI_VAAR, len: 's' })} />
        <ArchTile icon="chatbubbles" label={sidhName(lang)} onPress={() => router.push('/granths/sidhgosht')} />
        <ArchTile icon="albums" label={L.banis} detail={L.banisDetail(API_BANI_COUNT)} onPress={() => router.push('/granths/banis')} />
      </ArchGrid>

      <SectionTitle title={L.groupOther} />
      <ArchGrid flat>
        <ArchTile icon="reader" label={L.bhaiGurdas} detail={last('B') ?? L.bhaiGurdasDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'B' } })} />
        <ArchTile icon="reader" label={L.bhaiGurdasSingh} detail={last('S') ?? L.bhaiGurdasSinghDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'S' } })} />
        <ArchTile icon="document-text" label={L.nandLal} detail={last('N')} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'N' } })} />
        <ArchTile icon="musical-notes" label={L.keertan} onPress={() => router.push('/granths/keertan')} />
        <ArchTile icon="shield-checkmark" label={L.rehit} detail={last('R') ?? L.rehitDetail} onPress={() => router.push({ pathname: '/granths/source', params: { src: 'R' } })} />
      </ArchGrid>

      <SectionTitle title={L.search} />
      <SourceSearch />

      <LangPicker />
      <Text style={[typo('small', L.creditNote), { color: t.sub, marginTop: 28 }]}>{L.creditNote}</Text>
    </ScrollView>
  );
}
