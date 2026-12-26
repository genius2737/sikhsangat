import React, { useMemo, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import { Stack, router, useNavigation } from 'expo-router';
import { StackBack } from '@/StackBack';
import { Button, fonts, GURMUKHI_LINE, ListGroup, MIN_TOUCH, Pill, SectionTitle, type, typo, useTheme, radius } from '@/ui';
import { chromeText } from '@/words/words';
import { opensAsRecordings } from '@/pageaudio/logic';
import { Icon } from '@/art/Icon';
import { EmptyOffline, EmptySearch, SangatKirtan } from '@/art';
import { Credit, Opener, PlayMark, Tabs } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { TextBox } from '@/keyboard/Keyboard';
import { useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { useKirtanLang, useKirtanLibrary } from './hooks';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { TEXT as LINKS } from '@/officiallinks/logic';
import { KARAOKE_ROUTE, LANGS, ORDERS, RAGA_BY_ID, UNKNOWN, angRange, buttonLabel, entryDetail, orderLabel, recordingCount, type Order, hasKaraoke, ragaGroups, ragaName, ragiName, t as words, tapAction, toPlayerItem, type KirtanEntry, type Lang } from './logic';
import { groupPeople, personName } from '@/raginame/logic';
import { PeopleList } from '@/raginame/PeopleList';
import { Dropdown } from '@/dropdown/Dropdown';
import { openLink } from '@/links/open';
import { useInPage, useRowPlay } from '@/inpage/hooks';
import { useUnavailable } from '@/listen/useUnavailable';
import { InPageMark } from '@/inpage/Mark';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { isDeadHere } from '@/links/useWebDead';
import { HomeButton } from '@/page/WayOn';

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
  const { item: current, collection, play, playList, toggle } = useListen();
  const own = useKirtanLang();
  const [lang, setLang] = langState ?? own;
  const L = words(lang);
  const [mode, setMode] = useState<Mode>('raga');
  const [raga, setRaga] = useState('');
  const clean = on('clean_names');
  const [ragi, setRagi] = useState('');
  const [ragiShown, setRagiShown] = useState(''); // the person's display name while their page is open (clean names)
  const [source, setSource] = useState('');
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('kirtan', 0); // useKirtanLibrary waits for the pause
  const q = scopes ? find.query : typed;
  const [karaoke, setKaraoke] = useState(false);
  const [sort, setSort] = useState<Order>('');
  const [failed, setFailed] = useState('');
  const { page, fresh, items, state, saved, retry, loadMore, loadingMore, hasMore } = useKirtanLibrary({ raga, ragi, source, q, karaoke, sort: raga || ragi || source || q.trim() || karaoke || mode === 'all' ? sort : '' });
  // Another ragi chosen on the player card while one ragi's recordings are listed: list the new one's.
  React.useEffect(() => {
    if (!playerRagi) return;
    const p = clean && page ? groupPeople(page.ragis.map((r) => ({ name: r.name, gurmukhi: r.gurmukhi, count: r.count }))).find((x) => x.names.includes(playerRagi.name)) : null;
    setRagi((cur) => (cur ? (p ? p.names.join('|') : playerRagi.name) : cur));
    if (p) setRagiShown(personName(p, lang));
  }, [playerRagi]); // eslint-disable-line react-hooks/exhaustive-deps
  const groups = useMemo(() => ragaGroups(page, lang), [page, lang]);
  // The Portals arrive with the unfiltered first page; keep the last ones seen while a filter is on.
  const [portals, setPortals] = useState<KirtanEntry[]>([]);
  React.useEffect(() => { if (page && page.portals.length) setPortals(page.portals); }, [page]);
  const picked = !!(raga || ragi || source || q.trim() || karaoke || mode === 'all');
  // The Listen tab shows the first ten recordings (Portals left out: they have their own section) before the browse.
  // On the website, an entry that would open a page it cannot show is left out (owner, 20 Dec 2026; deadOnWeb).
  const shownItems = useMemo(() => items.filter((e) => tapAction(e) === 'play' || !isDeadHere(e.url)), [items]);
  const first = useMemo(() => (embedded && fresh && page ? page.items.filter((e) => e.from === 'library').slice(0, 10) : []), [embedded, fresh, page]);

  // The queue for a tap: every playable recording of the list loaded on this screen (the list the row is in), so the
  // player plays on to another Shabad when one ends (the next in this list; src/listen/queue.ts).
  const rowPlayOf = useRowPlay(lang); // feat_inpage_play
  const inPage = useInPage();
  const unavailable = useUnavailable();
  const startIn = (e: KirtanEntry, collection: 'kirtan' | 'karaoke' = 'kirtan') => {
    const src = items.some((x) => x.id === e.id) ? items : first;
    const playable = src.filter((x) => tapAction(x) === 'play');
    const at = playable.findIndex((x) => x.id === e.id);
    if (at < 0) { play(toPlayerItem(e)); return; }
    playList(playable.map(toPlayerItem), at, { collection });
  };
  const tap = async (e: KirtanEntry) => {
    setFailed('');
    if (tapAction(e) === 'play') {
      const it = toPlayerItem(e);
      if (current && current.key === it.key) toggle(); else startIn(e);
      return;
    }
    if (!openLink(e.url, { title: e.title })) setFailed(`${L.linkError} ${e.url}`);
  };
  // Karaoke: start the track (unless it is already the one playing) and open the karaoke screen (the player card with
  // the lines lit in time).
  const sing = (e: KirtanEntry) => {
    setFailed('');
    const it = toPlayerItem(e);
    // Karaoke plays the chosen Shabad and stops when it ends (no shuffle), unless the person chooses otherwise. The same
    // Shabad already playing as kirtan carries on where it is, now as karaoke, so shuffle does not take it away.
    if (!current || current.key !== it.key || collection !== 'karaoke') startIn(e, 'karaoke');
    router.navigate(KARAOKE_ROUTE);
  };
  const back = () => { setRaga(''); setRagi(''); setRagiShown(''); setSource(''); setKaraoke(false); if (mode === 'all') setMode('raga'); };
  // Inside a raga, a ragi, a source, Karaoke only or All recordings, the arrow in the top bar and Android's Back do what
  // the Back button on the page does: one level up, not out of the page.
  const inside = !!(raga || ragi || source || karaoke || mode === 'all');
  const backRef = React.useRef(back);
  backRef.current = back;
  const navigation = useNavigation();
  React.useEffect(() => {
    if (!inside) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (!navigation.isFocused()) return false; backRef.current(); return true; });
    return () => sub.remove();
  }, [inside, navigation]);
  const pickMode = (m: Mode) => { setMode(m); setRaga(''); setRagi(''); setRagiShown(''); setSource(''); };

  // Karaoke only hides the match: say so, and offer every recording.
  const noKaraoke = <StateNote art={EmptySearch} body={L.noKaraoke} action={L.showAllKirtan} onAction={() => setKaraoke(false)} />;

  const header = (
    <>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
        {LANGS.map((x) => <Pill key={x.id} label={x.label} active={lang === x.id} onPress={() => setLang(x.id)} accessibilityLabel={x.label} />)}
      </View>
      {embedded ? null : <Opener art={SangatKirtan} width={260}>{L.intro}</Opener>}
      {scopes ? <ScopedBox scope="kirtan" query={q} setQuery={find.setQuery} count={q.trim() && fresh && page ? page.total : null} searching={!!q.trim() && state === 'loading'}
        none={karaoke ? noKaraoke : undefined} /> : (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: th.line, backgroundColor: th.sunk, paddingHorizontal: 16 }}>
        <Icon name="search" size={18} color={th.sub} />
        <TextBox value={q} onChangeText={setQ} placeholder={L.search} placeholderTextColor={th.sub} accessibilityLabel={L.search} returnKeyType="search"
          style={{ flex: 1, minHeight: MIN_TOUCH, color: th.ink, fontFamily: lang === 'pa' ? fonts.gurmukhi : fonts.body, fontSize: 16 }} />
      </View>
      )}
      <Tabs<Mode> role="button" value={mode} onChange={pickMode} items={[
        { key: 'raga', label: L.byRaga },
        { key: 'ragi', label: L.byRagi },
        // By source is a choice only when there are two sources or more.
        ...(page && page.sources.length > 1 ? [{ key: 'source' as const, label: L.bySource }] : []),
        { key: 'all', label: page ? `${L.allRecordings} (${page.total.toLocaleString()})` : L.allRecordings },
      ]} />
      {page && (page.karaoke > 0 || karaoke) ? (
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          <Pill label={`${L.karaokeOnly} (${page.karaoke.toLocaleString()})`} active={karaoke} onPress={() => setKaraoke(!karaoke)} icon="mic-outline"
            accessibilityLabel={`${L.karaokeOnly}. ${L.karaokeNote}`} />
        </View>
      ) : null}
      {/* Offline with the saved first page on screen: it says so. Otherwise (nothing saved for this view, or the server
          refused) it says the list could not be loaded. Either way Try again asks once more. */}
      {state === 'offline' || state === 'error' ? (
        <StateNote kind={state} art={EmptyOffline} body={state === 'offline' && saved ? L.offline : L.error} action={L.retry} onAction={retry} />
      ) : null}
      {state === 'off' ? <StateNote body={L.off}><HomeButton /></StateNote> : null}
      {failed ? <Text accessibilityLiveRegion="polite" selectable style={[typo('body', failed), { color: th.ink, backgroundColor: th.sand, borderRadius: radius.card, padding: 12, marginTop: 12 }]}>{failed}</Text> : null}
    </>
  );

  const row = (key: string, title: string, detail: string, count: number, onPress: () => void, gurmukhi = false) => (
    <Pressable key={key} onPress={onPress} accessibilityRole="button" accessibilityLabel={`${title}. ${detail}. ${recordingCount(count, lang)}`}
      style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
      <View style={{ flex: 1 }}>
        <Text style={[typo(gurmukhi ? 'body' : 'bodyStrong', title), { color: th.ink }]}>{title}</Text>
        {detail ? <Text style={[typo('small', detail), { color: th.sub }]}>{detail}</Text> : null}
      </View>
      <Text style={[type.small, { color: th.sub }]}>{count.toLocaleString()}</Text>
      <Icon name="chevron-forward" size={18} color={th.sub} />
    </Pressable>
  );

  // One recording: its title and credit, and what a tap does. One that plays here has the round play mark at the end of
  // the row (our own player bar); anything else says in words that it opens the official player. Karaoke under the
  // words when the track has graded line timings.
  const entry = (e: KirtanEntry) => {
    const plays = tapAction(e) === 'play';
    const playing = plays && !!current && current.key === toPlayerItem(e).key;
    const here = rowPlayOf && !plays ? rowPlayOf(e.url, e.title) : null;
    const label = here ? here.words : buttonLabel(e, lang);
    const open = here ? here.name : `${plays ? (playing ? chromeText(lang, 'Pause') : L.play) : L.opensPlayer}: ${e.title}${plays ? (e.trackId && unavailable('library', e.trackId) ? `. ${L.notNow}` : '') : `. ${L.opensNote}`}`;
    const quiet = (icon: 'open-outline' | 'play-circle-outline' | 'mic-outline', text: string, a11y: string, onPress: () => void) => (
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={a11y}
        style={({ pressed }) => ({ minHeight: MIN_TOUCH, minWidth: MIN_TOUCH, maxWidth: '100%', flexDirection: 'row', alignItems: 'center', gap: 6, opacity: pressed ? 0.7 : 1 })}>
        <Icon name={icon} size={18} color={th.icon} />
        <Text style={[typo('label', text), { color: th.ink, flexShrink: 1, textDecorationLine: 'underline' }]}>{text}</Text>
      </Pressable>
    );
    return (
      <View key={e.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 64, paddingHorizontal: 6, paddingVertical: 10 }}>
        <View style={{ flex: 1 }}>
          <Text style={[typo('bodyStrong', e.title), { color: th.ink }]}>{e.title}</Text>
          {e.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: th.ink }}>{e.gurmukhi}</Text> : null}
          <Text style={[typo('small', entryDetail(e, lang, clean) || L.notNow), { color: th.sub }]}>{[plays && e.trackId && unavailable('library', e.trackId) ? L.notNow : '', entryDetail(e, lang, clean)].filter(Boolean).join(' · ')}</Text>
          {!plays || hasKaraoke(e) ? (
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', columnGap: 20 }}>
              {plays || here?.play ? null : quiet(opensAsRecordings(e.url) ? 'play-circle-outline' : 'open-outline', label, open, () => tap(e))}
              {hasKaraoke(e) ? quiet('mic-outline', L.karaoke, `${L.karaoke}: ${e.title}. ${L.karaokeNote}`, () => sing(e)) : null}
            </View>
          ) : null}
        </View>
        {plays ? (
          <Pressable onPress={() => tap(e)} accessibilityRole="button" accessibilityLabel={open}
            style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}>
            <PlayMark playing={playing} current={playing} />
          </Pressable>
        ) : here?.play ? (
          <Pressable onPress={() => tap(e)} accessibilityRole="button" accessibilityLabel={open}>
            <InPageMark current={inPage?.url === e.url} />
          </Pressable>
        ) : null}
      </View>
    );
  };

  const pickedTitle = raga ? (raga === UNKNOWN ? L.unknownRaga : ragaName(raga, lang)) : ragi ? (ragiShown || ragi || L.ragi) : source ? source : karaoke ? L.karaoke : mode === 'all' ? L.allRecordings : L.all;
  const pickedRaga = raga && raga !== UNKNOWN ? RAGA_BY_ID.get(raga) : undefined;
  const portalSection = !picked && portals.length ? (
    <View>
      <SectionTitle title={L.portals} />
      <ListGroup>{portals.map(entry)}</ListGroup>
    </View>
  ) : null;

  return (
    <>
      {embedded ? null : (
        <Stack.Screen options={{ title: L.title, headerLeft: ({ canGoBack }) => (inside ? <StackBack onPress={() => backRef.current()} /> : canGoBack ? <StackBack /> : null) }} />
      )}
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
            <Dropdown
              label={L.byRaga}
              placeholder={L.byRaga}
              value={null}
              choices={groups.map((g) => ({ value: g.id, label: g.n < 99 ? `${g.n}. ${g.title}` : g.title, detail: `${g.detail ? g.detail + ' · ' : ''}${g.count.toLocaleString()}`, keywords: g.detail }))}
              onChange={setRaga}
            />
          </View>
        ) : mode === 'ragi' ? (
          <View>
            <SectionTitle title={L.byRagi} />
            {clean ? <PeopleList ragis={page.ragis} lang={lang} label={L.byRagi} onPick={(names, shown) => { setRagi(names); setRagiShown(shown); }} /> : (
              <Dropdown
                label={L.byRagi}
                placeholder={L.byRagi}
                value={null}
                choices={page.ragis.filter((r) => r.name).map((r) => ({ value: r.name, label: ragiName({ ragi: r.name, ragiGurmukhi: r.gurmukhi }, lang), detail: r.count.toLocaleString(), keywords: `${r.name} ${r.gurmukhi ?? ''}` }))}
                onChange={setRagi}
              />
            )}
          </View>
        ) : (
          <View>
            <SectionTitle title={L.bySource} />
            <Dropdown
              label={L.bySource}
              placeholder={L.bySource}
              value={null}
              choices={page.sources.map((x) => ({ value: x.name, label: x.name, detail: x.count.toLocaleString() }))}
              onChange={setSource}
            />
          </View>
        )
      ) : null}
      {picked ? (
        <View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, flexWrap: 'wrap' }}>
            {inside ? <Pill label={L.back} icon="arrow-back" onPress={back} /> : null}
            <Text accessibilityRole="header" style={[typo('heading', pickedTitle), { color: th.ink, flex: 1 }]}>{pickedTitle}</Text>
          </View>
          {pickedRaga ? <Text style={[typo('small', angRange(pickedRaga, lang)), { color: th.sub, marginTop: 4 }]}>{angRange(pickedRaga, lang)}</Text> : null}
          {fresh && page ? <Text style={[typo('label', recordingCount(page.total, lang)), { color: th.sub, marginVertical: 8 }]}>{recordingCount(page.total, lang)}</Text> : null}
          {fresh && page && page.total > 2 ? (
            <View accessibilityRole="radiogroup" accessibilityLabel={L.order} style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 }}>
              {ORDERS.filter((o) => o !== 'ragi' || !ragi).map((o) => <Pill key={o || 'listed'} label={orderLabel(o, lang)} active={sort === o} onPress={() => setSort(o)} accessibilityLabel={`${L.order}: ${orderLabel(o, lang)}`} />)}
            </View>
          ) : null}
          {shownItems.length ? <ListGroup>{shownItems.map(entry)}</ListGroup> : state === 'ready' && !(scopes && q.trim()) ? (karaoke ? noKaraoke : <StateNote art={EmptySearch} body={L.noResults} />) : null}
          {hasMore ? <Button title={loadingMore ? L.loading : L.more} tone="ghost" onPress={loadMore} disabled={loadingMore} style={{ marginTop: 12 }} /> : null}
        </View>
      ) : null}
      {state === 'loading' && (!page || (picked && !fresh)) ? <StateNote kind="loading" body={L.loading} /> : null}
      {embedded ? portalSection : null}
      {/* Official SikhNet Play and SikhLive.com kirtan collections and artists A to Z (feat_sources; src/officiallinks). */}
      {!picked && on('sources') ? <OfficialLinks list="kirtan_links" heading={LINKS.kirtanHeading} /> : null}
      <Credit>{L.creditNote}</Credit>
    </>
  );
}
