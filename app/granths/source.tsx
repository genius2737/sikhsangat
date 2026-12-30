// One source's own divisions: Dasam Bani pages (and its banis), the Vaaran of Bhai Gurdas Ji and Bhai Gurdas Singh Ji,
// the shabads of Bhai Nand Lal Ji, and the Rehitnamas with the Rehat Maryada texts. All in BaniDB's own order.
import React from 'react';
import { ScrollView, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useMiniPlayerSpace } from '@/listen/placement';
import { GText, ListGroup, ListItem, Pill, SectionTitle, type, typo, useTheme, gridColumn } from '@/ui';
import { StateNote } from '@/page/parts';
import { EmptySaved } from '@/art';
import { useContent } from '@/content';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { sourceLine } from '@/devnotes/logic';
import { DEBUG } from '@/debug';
import { getMaryadas } from '@/sources/api';
import { CHANDI_DI_VAAR, DASAM_STARTS, NANDLAL_STARTS, PAGES, SHABAD_RUNS, SOURCES, inPages, isSourceId, type SourceId } from '@/sources/logic';
import { ContinueRow, LangPicker, Loading, PageField, openTarget, useLoad, useStrings } from '@/sources/components';
import { unitName } from '@/sources/strings';
import { BadLink } from '@/sources/BadLink';
import { Fold } from '@/reader/Fold';
import { useChrome } from '@/chrome/useChrome';
import { HomeButton } from '@/page/WayOn';
// feat_admin_tree_more: the owner's names, hides and order for these lists (src/structure/more.ts); none of it touches a text.
import { ID, arrange, isHidden, renamedAs, useMoreTree } from '@/structure/more';

const range = (a: number, b: number) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

export default function Source() {
  const t = useTheme();
  const extra = useMiniPlayerSpace();
  const { on } = useContent();
  const hideDev = useHideDevNotes();
  const { L, lang } = useStrings();
  const p = useLocalSearchParams<{ src?: string }>();
  const src: SourceId | null = isSourceId(p.src) && p.src !== 'G' && p.src !== 'A' ? p.src : null;
  const name = src ? (lang === 'pa' ? SOURCES[src].pa : src === 'D' ? L.dasam : src === 'R' ? L.rehit : SOURCES[src][lang]) : L.title;

  if (!on('sources') || !src) {
    return (
      <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20 }]}>
        <Stack.Screen options={{ title: L.title }} />
        {on('sources') ? <BadLink /> : <StateNote art={EmptySaved} body={L.notOn}><HomeButton /></StateNote>}
      </ScrollView>
    );
  }
  // BaniDB's own name for it, where that is not the one already in the top bar.
  const line = lang === 'pa' && (hideDev || !DEBUG) ? name : sourceLine(src, SOURCES[src][lang], hideDev || !DEBUG);
  return (
    <ScrollView style={{ flex: 1, backgroundColor: t.bg }} contentContainerStyle={[gridColumn, { padding: 20, paddingBottom: 48 + extra }]} keyboardShouldPersistTaps="handled">
      <Stack.Screen options={{ title: name }} />
      {lang === 'pa' ? null : <GText size={26} bold>{SOURCES[src].pa}</GText>}
      {line === name ? null : <Text style={[typo('small', line), { color: t.sub, marginBottom: 8 }]}>{line}</Text>}
      <ContinueRow src={src} />
      {src === 'D' ? <Dasam /> : null}
      {src === 'B' || src === 'S' ? <Vaaran src={src} /> : null}
      {src === 'N' || src === 'R' ? <Shabads src={src} /> : null}
      {src === 'R' ? <Maryadas /> : null}
      <LangPicker />
      <Text style={[typo('small', L.creditNote), { color: t.sub, marginTop: 24 }]}>{L.creditNote}</Text>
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
      <SectionTitle title={L.toPage} />
      <PageField first={pages.first} last={pages.last} onGo={(n) => openTarget({ kind: 'page', src: 'D', n })} />
      <SectionTitle title={L.starts} />
      <ListGroup>
        {starts.map((s) => (
          <ListItem key={s.key} label={renamedAs(more, ID.dasam(s.key), lang) ?? s[lang]} detail={L.pageN(s.page)} onPress={() => openTarget({ kind: 'page', src: 'D', n: s.page })} />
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
      {arrange(more, src === 'B' ? 's:vaar-b' : 's:vaar-s', range(pages.first, pages.last).filter((n) => inPages(src, n)), (n) => ID.vaar(src, n)).map((n) => (
        <ListItem key={n} label={renamedAs(more, ID.vaar(src, n), lang) ?? unitName(pages.unit, n, L)} onPress={() => openTarget({ kind: 'page', src, n })} />
      ))}
    </ListGroup>
  );
}

// N and R have no page numbers: their shabads are listed in BaniDB's order, numbered, grouped by writer where BaniDB names one.
// Bhai Nand Lal Ji has 591 of them: the number is typed, or its fifty opened, instead of a wall of 591 buttons.
const FIFTY = 50;
function Shabads({ src }: { src: 'N' | 'R' }) {
  const t = useTheme();
  const { L, lang } = useStrings();
  const ct = useChrome();
  const more = useMoreTree();
  // The number the reader calls it by, whatever the owner has hidden or moved in this list.
  const nth = new Map(SHABAD_RUNS[src].flatMap((r) => r.ids).map((id, i) => [id, i + 1]));
  const pill = (id: number) => <Pill key={id} label={L.sectionN(nth.get(id)!)} onPress={() => openTarget({ kind: 'shabad', src, n: id })} />;
  return (
    <>
      {src === 'N' ? (
        <>
          <SectionTitle title={L.starts} />
          <ListGroup>
            {NANDLAL_STARTS.map((s) => <ListItem key={s.id} label={s[lang]} detail={L.sectionN(nth.get(s.id)!)} onPress={() => openTarget({ kind: 'shabad', src, n: s.id })} />)}
          </ListGroup>
        </>
      ) : null}
      {arrange(more, src === 'N' ? 's:nandlal' : 's:rehit', SHABAD_RUNS[src], (run) => ID.run(src, run.from)).map((run) => (
        <View key={run.from} style={{ marginBottom: 6 }}>
          {run.writer && run.writer !== SOURCES[src].en ? <SectionTitle title={renamedAs(more, ID.run(src, run.from), lang) ?? ct(run.writer)} /> : null}
          {run.ids.length <= FIFTY ? <View style={PILLS}>{run.ids.map(pill)}</View> : <Fifties ids={run.ids} pill={pill} onGo={(id) => openTarget({ kind: 'shabad', src, n: id })} />}
        </View>
      ))}
    </>
  );
}

const PILLS = { flexDirection: 'row', flexWrap: 'wrap', gap: 8 } as const;
function Fifties({ ids, pill, onGo }: { ids: number[]; pill: (id: number) => React.ReactNode; onGo: (id: number) => void }) {
  const { L } = useStrings();
  return (
    <>
      <SectionTitle title={L.sections} />
      <PageField first={1} last={ids.length} hint={L.sectionPlaceholder(1, ids.length)} onGo={(n) => onGo(ids[n - 1])} />
      <View style={{ height: 16 }} />
      {range(0, Math.ceil(ids.length / FIFTY) - 1).map((i) => {
        const some = ids.slice(i * FIFTY, (i + 1) * FIFTY), from = i * FIFTY + 1;
        return <Fold key={from} label={L.sectionRange(from, from + some.length - 1)}><View style={[PILLS, { paddingBottom: 12 }]}>{some.map(pill)}</View></Fold>;
      })}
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
