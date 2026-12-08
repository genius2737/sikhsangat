import React, { useMemo, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { TextBox } from '@/keyboard/Keyboard';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Button, Card, fonts, IconChip, ListGroup, MIN_TOUCH, P, Pill, SectionTitle, type, useTheme } from '@/ui';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useKirtanLang, useKirtanLibrary } from './hooks';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT as LINKS } from '@/officiallinks/logic';
import { KARAOKE_ROUTE, LANGS, RAGA_BY_ID, UNKNOWN, angRange, buttonLabel, entryDetail, hasKaraoke, ragaGroups, ragaName, ragiName, t as words, tapAction, toPlayerItem, type KirtanEntry, type Lang } from './logic';
import { openLink } from '@/links/open';

type Mode = 'raga' | 'ragi' | 'source' | 'all';

// The Kirtan library itself (feat_kirtan_library): the recorded kirtan collection by raga (the 31 ragas of Sri Guru
// Granth Sahib, in SGGS order with their Ang ranges), by ragi and by source, in Punjabi, English or Hindi, with search,
// the Karaoke filter and the official kirtan Portals. An entry with an official direct audio address (a Library track,
// or a licensed stream) has Play: it plays in our own player bar (the same player as Radio), streamed from its own
// link. Anything else says Opens official player and opens the source's own page. Credit is on every row. Live kirtan
// is not here: it is in Radio. Nothing is downloaded or stored, and nothing plays by itself. Pages of 50.
//
// Two places show it, from the same data (GET /api/kirtan-library): More > Kirtan library (app/kirtan-library.tsx,
// Portals at the top) and the Kirtan tab of Listen (app/(tabs)/listen.tsx, `embedded`: the tracks first, the Portals
// as a short section at the bottom). The caller checks on('kirtan_library') and wraps it in its own Screen.
export function KirtanLibraryView({ embedded = false, langState, playerRagi }: { embedded?: boolean; langState?: [Lang, (l: Lang) => void]; playerRagi?: { name: string } | null }) {
  const th = useTheme();
  const { on } = useContent();
  const { item: current, play, playList, toggle } = useListen();
  const own = useKirtanLang();
  const [lang, setLang] = langState ?? own;
  const L = words(lang);
  const [mode, setMode] = useState<Mode>('raga');
  const [raga, setRaga] = useState('');
  const [ragi, setRagi] = useState('');
  const [source, setSource] = useState('');
  const [q, setQ] = useState('');
  const [karaoke, setKaraoke] = useState(false);
  const [failed, setFailed] = useState('');
  const { page, fresh, items, state, loadMore, loadingMore, hasMore } = useKirtanLibrary({ raga, ragi, source, q, karaoke });
  // Another ragi chosen on the player card while one ragi's recordings are listed: list the new one's.
  React.useEffect(() => { if (playerRagi) setRagi((cur) => (cur ? playerRagi.name : cur)); }, [playerRagi]);
  const groups = useMemo(() => ragaGroups(page, lang), [page, lang]);
  // The Portals arrive with the unfiltered first page; keep the last ones seen while a filter is on.
  const [portals, setPortals] = useState<KirtanEntry[]>([]);
  React.useEffect(() => { if (page && page.portals.length) setPortals(page.portals); }, [page]);
  const picked = !!(raga || ragi || source || q.trim() || karaoke || mode === 'all');
  // The Listen tab shows the first ten recordings (Portals left out: they have their own section) before the browse.
  const first = useMemo(() => (embedded && fresh && page ? page.items.filter((e) => e.from === 'library').slice(0, 10) : []), [embedded, fresh, page]);

  // The queue for a tap: every playable recording of the list loaded on this screen (the list the row is in), so the
  // player plays on to another Shabad when one ends (shuffle by default for kirtan, src/listen/queue.ts).
  const startIn = (e: KirtanEntry) => {
    const src = items.some((x) => x.id === e.id) ? items : first;
    const playable = src.filter((x) => tapAction(x) === 'play');
    const at = playable.findIndex((x) => x.id === e.id);
    if (at < 0) { play(toPlayerItem(e)); return; }
    playList(playable.map(toPlayerItem), at, { collection: 'kirtan' });
  };
  const tap = async (e: KirtanEntry) => {
    setFailed('');
    if (tapAction(e) === 'play') {
      const it = toPlayerItem(e);
      if (current && current.key === it.key) toggle(); else startIn(e);
      return;
    }
    if (!openLink(e.url, { title: e.title })) setFailed(`${L.error} ${e.url}`);
  };
  // Karaoke: start the track (unless it is already the one playing) and open the karaoke screen (the player card with
  // the lines lit in time).
  const sing = (e: KirtanEntry) => {
    setFailed('');
    const it = toPlayerItem(e);
    if (!current || current.key !== it.key) startIn(e);
    router.navigate(KARAOKE_ROUTE);
  };
  const back = () => { setRaga(''); setRagi(''); setSource(''); setKaraoke(false); if (mode === 'all') setMode('raga'); };
  const pickMode = (m: Mode) => { setMode(m); setRaga(''); setRagi(''); setSource(''); };

  const header = (
    <>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {LANGS.map((x) => <Pill key={x.id} label={x.label} active={lang === x.id} onPress={() => setLang(x.id)} accessibilityLabel={x.label} />)}
      </View>
      {embedded ? null : (
        <Card>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <IconChip icon="musical-notes" />
            <P style={{ flex: 1 }}>{L.intro}</P>
          </View>
        </Card>
      )}
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: embedded ? 0 : 12, minHeight: MIN_TOUCH, borderRadius: 14, borderWidth: 1, borderColor: th.line, backgroundColor: th.card, paddingHorizontal: 12 }}>
        <Ionicons name="search" size={18} color={th.sub} />
        <TextBox value={q} onChangeText={setQ} placeholder={L.search} placeholderTextColor={th.sub} accessibilityLabel={L.search} returnKeyType="search"
          style={{ flex: 1, minHeight: MIN_TOUCH, color: th.ink, fontFamily: lang === 'pa' ? fonts.gurmukhi : undefined, fontSize: 16 }} />
      </View>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 }}>
        <Pill label={L.byRaga} active={mode === 'raga'} onPress={() => pickMode('raga')} icon="musical-note" />
        <Pill label={L.byRagi} active={mode === 'ragi'} onPress={() => pickMode('ragi')} icon="people" />
        <Pill label={L.bySource} active={mode === 'source'} onPress={() => pickMode('source')} icon="globe-outline" />
        <Pill label={page ? `${L.allRecordings} (${page.total.toLocaleString()})` : L.allRecordings} active={mode === 'all'} onPress={() => pickMode('all')} icon="list" />
        {page && (page.karaoke > 0 || karaoke) ? (
          <Pill label={`${L.karaokeOnly} (${page.karaoke.toLocaleString()})`} active={karaoke} onPress={() => setKaraoke(!karaoke)} icon="mic"
            accessibilityLabel={`${L.karaokeOnly}. ${L.karaokeNote}`} />
        ) : null}
      </View>
      {state === 'offline' ? <Card tone="sand" style={{ marginTop: 12 }}><Text accessibilityLiveRegion="polite" style={[type.body, { color: th.ink }]}>{L.offline}</Text></Card> : null}
      {state === 'error' ? <Card tone="sand" style={{ marginTop: 12 }}><Text accessibilityLiveRegion="polite" style={[type.body, { color: th.ink }]}>{L.error}</Text></Card> : null}
      {state === 'off' ? <Card tone="sand" style={{ marginTop: 12 }}><P>{L.off}</P></Card> : null}
      {failed ? <Card tone="sand" style={{ marginTop: 12 }}><Text accessibilityLiveRegion="polite" style={[type.body, { color: th.ink }]}>{failed}</Text></Card> : null}
    </>
  );

  const row = (key: string, title: string, detail: string, count: number, onPress: () => void, gurmukhi = false) => (
    <Pressable key={key} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${detail}. ${count} ${L.recordings}`}
      style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: th.line, backgroundColor: pressed ? th.bg : 'transparent' })}>
      <View style={{ flex: 1 }}>
        <Text style={[type.label, { color: th.ink, fontSize: 16 }, gurmukhi ? { fontFamily: fonts.gurmukhi } : null]}>{title}</Text>
        {detail ? <Text style={[type.small, { color: th.sub }]}>{detail}</Text> : null}
      </View>
      <Text style={[type.small, { color: th.sub }]}>{count.toLocaleString()}</Text>
      <Ionicons name="chevron-forward" size={18} color={th.sub} />
    </Pressable>
  );

  // One recording: its title and credit, then the button that says what it does: Play (our own player bar) or Opens
  // official player. Karaoke beside it when the track has graded line timings.
  const entry = (e: KirtanEntry) => {
    const plays = tapAction(e) === 'play';
    const playing = plays && !!current && current.key === toPlayerItem(e).key;
    const label = buttonLabel(e, lang);
    return (
      <View key={e.id} style={{ minHeight: 64, paddingHorizontal: 16, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: th.line, gap: 8 }}>
        <View>
          <Text style={[type.label, { color: th.ink, fontSize: 16 }]}>{e.title}</Text>
          {e.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, color: th.ink }}>{e.gurmukhi}</Text> : null}
          <Text style={[type.small, { color: th.sub }]}>{entryDetail(e, lang)}</Text>
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
          <Pressable onPress={() => tap(e)} accessibilityRole="button"
            accessibilityLabel={`${plays ? (playing ? 'Pause' : L.play) : L.opensPlayer}: ${e.title}${plays ? '' : `. ${L.opensNote}`}`}
            style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, paddingHorizontal: 14, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 6,
              backgroundColor: plays ? th.navy : 'transparent', borderWidth: plays ? 0 : 1, borderColor: th.line, opacity: pressed ? 0.85 : 1 })}>
            <Ionicons name={plays ? (playing ? 'pause' : 'play') : 'open-outline'} size={16} color={plays ? th.onNavy : th.ink} />
            {playing ? null : <Text style={[type.small, { color: plays ? th.onNavy : th.ink, fontWeight: '700' }, lang === 'pa' ? { fontFamily: fonts.gurmukhi } : null]}>{label}</Text>}
          </Pressable>
          {hasKaraoke(e) ? (
            <Pressable onPress={() => sing(e)} accessibilityRole="button" accessibilityLabel={`${L.karaoke}: ${e.title}. ${L.karaokeNote}`}
              style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, paddingHorizontal: 12, borderRadius: 999, flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: th.accent, opacity: pressed ? 0.85 : 1 })}>
              <Ionicons name="mic" size={16} color={th.onAccent} />
              <Text style={[type.small, { color: th.onAccent, fontWeight: '700' }, lang === 'pa' ? { fontFamily: fonts.gurmukhi } : null]}>{L.karaoke}</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  };

  const pickedTitle = raga ? (raga === UNKNOWN ? L.unknownRaga : ragaName(raga, lang)) : ragi ? (ragi || L.ragi) : source ? source : karaoke ? L.karaoke : mode === 'all' ? L.allRecordings : L.all;
  const pickedRaga = raga && raga !== UNKNOWN ? RAGA_BY_ID.get(raga) : undefined;
  const portalSection = !picked && portals.length ? (
    <View>
      <SectionTitle title={L.portals} />
      <ListGroup>{portals.map(entry)}</ListGroup>
    </View>
  ) : null;

  return (
    <>
      {header}
      {embedded ? null : portalSection}
      {/* The tracks: the first page of All recordings straight away in the Listen tab, so Play is on screen at once. */}
      {!picked && page && embedded && first.length ? (
        <View>
          <SectionTitle title={`${L.allRecordings} (${page.total.toLocaleString()})`} />
          <ListGroup>{first.map(entry)}</ListGroup>
          <Button title={L.allRecordings} tone="ghost" onPress={() => pickMode('all')} style={{ marginTop: 12 }} />
        </View>
      ) : null}
      {!picked && page ? (
        mode === 'raga' ? (
          <View>
            <SectionTitle title={L.byRaga} />
            <ListGroup>{groups.map((g) => row(g.id, g.n < 99 ? `${g.n}. ${g.title}` : g.title, g.detail, g.count, () => setRaga(g.id), lang === 'pa'))}</ListGroup>
          </View>
        ) : mode === 'ragi' ? (
          <View>
            <SectionTitle title={L.byRagi} />
            <ListGroup>{page.ragis.filter((r) => r.name).map((r) => row(`ragi:${r.name}`, ragiName({ ragi: r.name, ragiGurmukhi: r.gurmukhi }, lang), '', r.count, () => setRagi(r.name), lang === 'pa' && !!r.gurmukhi))}</ListGroup>
          </View>
        ) : (
          <View>
            <SectionTitle title={L.bySource} />
            <ListGroup>{page.sources.map((x) => row(`source:${x.name}`, x.name, '', x.count, () => setSource(x.name)))}</ListGroup>
          </View>
        )
      ) : null}
      {picked ? (
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            {raga || ragi || source || karaoke || mode === 'all' ? <Pill label={L.back} icon="arrow-back" onPress={back} /> : null}
            <Text accessibilityRole="header" style={[type.heading, { color: th.ink, flex: 1 }, lang === 'pa' ? { fontFamily: fonts.gurmukhi } : null]}>{pickedTitle}</Text>
          </View>
          {pickedRaga ? <Text style={[type.small, { color: th.sub, marginTop: 4 }]}>{angRange(pickedRaga, lang)}</Text> : null}
          {fresh && page ? <Text style={[type.label, { color: th.sub, marginVertical: 8 }]}>{`${page.total.toLocaleString()} ${L.recordings}`}</Text> : null}
          {items.length ? <ListGroup>{items.map(entry)}</ListGroup> : state === 'ready' ? <Card><P muted>{L.noResults}</P></Card> : null}
          {hasMore ? <Button title={loadingMore ? L.loading : L.more} tone="ghost" onPress={loadMore} disabled={loadingMore} style={{ marginTop: 12 }} /> : null}
        </View>
      ) : null}
      {state === 'loading' && (!page || (picked && !fresh)) ? <Card style={{ marginTop: 12 }}><P muted>{L.loading}</P></Card> : null}
      {embedded ? portalSection : null}
      {/* Official SikhNet Play and SikhLive.com kirtan collections and artists A to Z (feat_sources; src/officiallinks). */}
      {!picked && on('sources') ? <OfficialLinks list="kirtan_links" heading={LINKS.kirtanHeading} /> : null}
      <Card tone="mint" style={{ marginTop: 16 }}><P muted>{L.creditNote}</P></Card>
    </>
  );
}
