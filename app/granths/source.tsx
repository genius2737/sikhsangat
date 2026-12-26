// One source's own divisions: Dasam Bani pages (and its banis), the Vaaran of Bhai Gurdas Ji and Bhai Gurdas Singh Ji,
// the shabads of Bhai Nand Lal Ji, and the Rehitnamas with the Rehat Maryada texts. All in BaniDB's own order.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { GText, ListGroup, ListItem, Pill, SectionTitle, type, typo, useTheme, column } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { sourceLine } from '@/devnotes/logic';
import { DEBUG } from '@/debug';
import { getMaryadas } from '@/sources/api';
import { CHANDI_DI_VAAR, DASAM_STARTS, PAGES, SHABAD_RUNS, SOURCES, isSourceId, type SourceId } from '@/sources/logic';
import { LangPicker, Loading, PageField, openTarget, useLoad, useStrings } from '@/sources/components';
import { sourceName } from '@/sources/strings';
import { useChrome } from '@/chrome/useChrome';
import { HomeButton } from '@/page/WayOn';
// feat_admin_tree_more: the owner's names, hides and order for these lists (src/structure/more.ts); none of it touches a text.
import { ID, arrange, isHidden, renamedAs, useMoreTree } from '@/structure/more';

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

export default function Source() {
  const t = useTheme();
  const { on } = useContent();
  const hideDev = useHideDevNotes();
  const { L, lang } = useStrings();
  const p = useLocalSearchParams<{ src?: string }>();
  const src: SourceId | null = isSourceId(p.src) && p.src !== 'G' && p.src !== 'A' ? p.src : null;
  const name = src ? (lang === 'en' && src === 'R' ? L.rehit : sourceName(lang, src, SOURCES)) : L.title;

  if (!on('sources') || !src) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20 }]}>
        <Stack.Screen options={{ title: L.title }} />
        <StateNote art={EmptySaved} body={on('sources') ? L.badLink : L.notOn}><HomeButton /></StateNote>
      </ScrollView>
    );
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[column, { padding: 20, paddingBottom: 48 }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: name }} />
      <LangPicker />
      <GText size={26} bold>{SOURCES[src].pa}</GText>
      {/* The name in the reader's language under the Gurmukhi one; a Punjabi reader has it already. */}
      {lang === 'pa' && (hideDev || !DEBUG) ? null : <Text style={[typo('small', sourceLine(src, sourceName(lang, src, SOURCES), hideDev || !DEBUG)), { color: t.sub, marginBottom: 8 }]}>{sourceLine(src, sourceName(lang, src, SOURCES), hideDev || !DEBUG)}</Text>}
      {src === 'D' ? <Dasam /> : null}
      {src === 'B' || src === 'S' ? <Vaaran src={src} /> : null}
      {src === 'N' || src === 'R' ? <Shabads src={src} /> : null}
      {src === 'R' ? <Maryadas /> : null}
      <Text style={[typo('small', L.creditNote), { color: t.sub, marginTop: 24 }]}>{L.creditNote}</Text>
      <Text style={[typo('small', L.credit), { color: t.sub, marginTop: 6 }]}>{L.credit}</Text>
    </ScrollView>
  );
}

function Dasam() {
  const { L, lang } = useStrings();
  const ct = useChrome();
  const pages = PAGES.D!;
  const more = useMoreTree();
  const starts = arrange(more, 's:dasam', DASAM_STARTS, (s) => ID.dasam(s.key));
  return (
    <>
      <SectionTitle title={L.goPage + ': ' + L.pagePlaceholder(pages.first, pages.last)} />
      <PageField first={pages.first} last={pages.last} onGo={(n) => openTarget({ kind: 'page', src: 'D', n })} />
      <SectionTitle title={L.starts} />
      <ListGroup>
        {starts.map((s) => (
          <ListItem key={s.key} label={renamedAs(more, ID.dasam(s.key), lang) ?? (lang === 'pa' ? s.pa : ct(s.en))} detail={L.pageN(s.page)} onPress={() => openTarget({ kind: 'page', src: 'D', n: s.page })} />
        ))}
      </ListGroup>
      <SectionTitle title={L.banis} />
      <ListGroup>
        <ListItem label={L.chandi} detail={L.chandiDetail} onPress={() => openTarget({ kind: 'bani', n: CHANDI_DI_VAAR, len: 's' })} />
        <ListItem label={L.folders.dasam} onPress={() => router.push({ pathname: '/granths/banis', params: { folder: 'dasam' } })} />
      </ListGroup>
    </>
  );
}

function Vaaran({ src }: { src: 'B' | 'S' }) {
  const { L, lang } = useStrings();
  const pages = PAGES[src]!;
  const more = useMoreTree();
  return (
    <ListGroup>
      {arrange(more, src === 'B' ? 's:vaar-b' : 's:vaar-s', range(pages.first, pages.last), (n) => ID.vaar(src, n)).map((n) => (
        <ListItem key={n} label={renamedAs(more, ID.vaar(src, n), lang) ?? (n === 0 ? L.opening : L.vaarN(n))} onPress={() => openTarget({ kind: 'page', src, n })} />
      ))}
    </ListGroup>
  );
}

// N and R have no page numbers: their shabads are listed in BaniDB's order, numbered, grouped by writer where BaniDB names one.
function Shabads({ src }: { src: 'N' | 'R' }) {
  const t = useTheme();
  const { L, lang } = useStrings();
  const ct = useChrome();
  const more = useMoreTree();
  let k = 0;
  return (
    <>
      {arrange(more, src === 'N' ? 's:nandlal' : 's:rehit', SHABAD_RUNS[src], (run) => ID.run(src, run.from)).map((run) => (
        <View key={run.from} style={{ marginBottom: 6 }}>
          {run.writer && run.writer !== SOURCES[src].en ? <SectionTitle title={renamedAs(more, ID.run(src, run.from), lang) ?? ct(run.writer)} /> : null}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {run.ids.map((id) => {
              k += 1;
              const label = L.sectionN(k);
              return <Pill key={id} label={label} onPress={() => openTarget({ kind: 'shabad', src, n: id })} />;
            })}
          </View>
        </View>
      ))}
      <Text style={[typo('small', src === 'R' ? L.rehitDetail : ''), { color: t.sub, marginTop: 10 }]}>{src === 'R' ? L.rehitDetail : ''}</Text>
    </>
  );
}

function Maryadas() {
  const { L, lang } = useStrings();
  const more = useMoreTree();
  const { data, err, retry } = useLoad(() => getMaryadas(), []);
  if (isHidden(more, ID.maryadas)) return null;
  return (
    <>
      <SectionTitle title={renamedAs(more, ID.maryadas, lang) ?? L.maryadas} />
      {!data ? <Loading err={err} retry={retry} /> : (
        <ListGroup>
          {data.value.map((m) => <ListItem key={m.id} label={m.name} onPress={() => router.push({ pathname: '/granths/rehat', params: { id: String(m.id) } })} />)}
        </ListGroup>
      )}
    </>
  );
}
