import React, { useMemo, useState } from 'react';
import { BackHandler, Pressable, Text, View } from 'react-native';
import { Stack, router, useLocalSearchParams, useNavigation } from 'expo-router';
import { StackBack } from '@/StackBack';
import { Button, fonts, GURMUKHI_LINE, ListGroup, ListItem, MIN_TOUCH, Pill, SectionTitle, type, typo, useTheme, radius } from '@/ui';
import { chromeText } from '@/words/words';
import { opensAsRecordings } from '@/pageaudio/logic';
import { appScreen } from '@/links/plan';
import { Icon } from '@/art/Icon';
import { EmptyOffline, EmptySearch } from '@/art';
import { Opener, PlayMark, Tabs } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { TextBox } from '@/keyboard/Keyboard';
import { API_URL, useContent } from '@/content';
import { useListen } from '@/listen/PlayerProvider';
import { pagesAfter } from '@/listen/queue';
import { pageAddress } from '@/listen/home';
import { useKirtanLang, useKirtanLibrary } from './hooks';
import { OWN_RECORDING } from '@/library/kirtansync';
import { OfficialLinks } from '@/officiallinks/OfficialLinks';
import { useRowName } from '@/officiallinks/useRowName';
import { TEXT as LINKS } from '@/officiallinks/logic';
import { KARAOKE_ROUTE, ORDERS, RAGA_BY_ID, UNKNOWN, albumToSay, angRange, buttonLabel, entryDetail, findChoice, orderLabel, recordingCount, type Order, hasKaraoke, ragaGroups, ragaName, ragaNames, ragiName, t as words, tapAction, toPlayerItem, twinTitles, type KirtanEntry, type Lang } from './logic';
import { groupPeople, personName } from '@/raginame/logic';
import { PeopleList } from '@/raginame/PeopleList';
import { Dropdown } from '@/dropdown/Dropdown';
import { WithSave } from '@/favourites/FavSheet';
import { saveLink, saveListen } from '@/favourites/recordings';
import { openLink } from '@/links/open';
import { useInPage, useRowPlay } from '@/inpage/hooks';
import { useUnavailable } from '@/listen/useUnavailable';
import { InPageMark } from '@/inpage/Mark';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { isDeadHere } from '@/links/useWebDead';
import { HomeButton } from '@/page/WayOn';
import { PageLanguage } from '@/listen/PageLanguage';

type Mode = 'raga' | 'ragi' | 'source' | 'all';

// The Kirtan library itself (feat_kirtan_library): the recorded kirtan collection by raga (the 31 ragas of Sri Guru
// Granth Sahib, in SGGS order with their Ang ranges), by ragi and by source, in Punjabi, English or Hindi, with search,
// the Karaoke filter and the official kirtan Portals. An entry with an official direct audio address (a Library track,
// or a licensed stream) has Play: it plays in our own player bar (the same player as Radio), streamed from its own
// link. Anything else opens in the app, its recordings or its page. The sources are named at the end of the page and in
// the player. Live kirtan is not here: it is in Radio. Nothing is downloaded or stored, and nothing plays by itself. Pages of 50.
//
// Two places show it, from the same data (GET /api/kirtan-library): More > Kirtan library (app/kirtan-library.tsx,
// with its title and a line on what it is) and the Kirtan tab of Listen (app/(tabs)/listen.tsx, `embedded`). In both the
// person finds a ragi or a raga first, then the recordings, then the Portals and the other collections. The caller checks on('kirtan_library') and wraps it in its own Screen.
export function KirtanLibraryView({ embedded = false, langState, playerRagi }: { embedded?: boolean; langState?: [Lang, (l: Lang) => void]; playerRagi?: { name: string } | null }) {
  const th = useTheme();
  const { on } = useContent();
  const { item: current, phase, collection, play, playList, toggle } = useListen();
  const own = useKirtanLang();
  const [lang, setLang] = langState ?? own;
  const L = words(lang);
  // On its own page every ragi, raga, source or whole list is an address of its own (?ragi=, ?raga=, ?source=, ?list=): the browser's
  // Back and the phone's go one level up, the list left is where it was, and a reload keeps the place. In Listen it is state.
  const at = useLocalSearchParams<{ ragi?: string; name?: string; raga?: string; source?: string; list?: string; sing?: string }>();
  const given = (v: unknown) => (!embedded && typeof v === 'string' ? v : '');
  const open = (params: Record<string, string>) => router.push({ pathname: '/kirtan-library', params });
  // An address opened on its own (or reloaded) has Home under it, not the library: its arrow still goes to the library.
  const up = () => { const s = navigation.getState(); if (s && s.index > 0 && s.routes[s.index - 1].name === 'kirtan-library') router.back(); else router.replace('/kirtan-library'); };
  const [mode, setMode] = useState<Mode>(given(at.list) === 'all' ? 'all' : 'ragi');
  const [raga, setRaga] = useState(given(at.raga));
  const clean = on('clean_names');
  const [ragi, setRagi] = useState(given(at.ragi));
  const [ragiShown, setRagiShown] = useState(given(at.name)); // the person's display name while their page is open (clean names)
  const [source, setSource] = useState(given(at.source));
  const [typed, setQ] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('kirtan', 0); // useKirtanLibrary waits for the pause
  const q = scopes ? find.query : typed;
  const [karaoke, setKaraoke] = useState(given(at.list) === 'sing' || given(at.sing) === '1');
  const [sort, setSort] = useState<Order>('');
  const [failed, setFailed] = useState('');
  const { page, rowsAt, fresh, items, state, saved, retry, loadMore, loadingMore, hasMore } = useKirtanLibrary({ raga, ragi, source, q, karaoke, sort: raga || ragi || source || q.trim() || karaoke || mode === 'all' ? sort : '' });
  // Another ragi chosen on the player card while one ragi's recordings are listed: list the new one's.
  React.useEffect(() => {
    if (!playerRagi) return;
    const p = clean && page ? groupPeople(page.ragis.map((r) => ({ name: r.name, gurmukhi: r.gurmukhi, count: r.count }))).find((x) => x.names.includes(playerRagi.name)) : null;
    setRagi((cur) => (cur ? (p ? p.names.join('|') : playerRagi.name) : cur));
    if (p) setRagiShown(personName(p, lang));
  }, [playerRagi]); // eslint-disable-line react-hooks/exhaustive-deps
  const named = useRowName(lang);
  const groups = useMemo(() => ragaGroups(page, lang), [page, lang]);
  // The Portals arrive with the unfiltered first page; keep the last ones seen while a filter is on.
  const [portals, setPortals] = useState<KirtanEntry[]>([]);
  React.useEffect(() => { if (page && page.portals.length) setPortals(page.portals); }, [page]);
  const narrowed = !!(raga || ragi || source || mode === 'all');
  const picked = !!(raga || ragi || source || q.trim() || karaoke || mode === 'all');
  // The page opens with the first ten recordings (Portals left out: they have their own section) before the browse.
  // On the website, an entry that would open a page it cannot show is left out (owner, 20 Dec 2026; deadOnWeb).
  const shownItems = useMemo(() => items.filter((e) => tapAction(e) === 'play' || !isDeadHere(e.url)), [items]);
  const twins = useMemo(() => twinTitles(items), [items]);
  const first = useMemo(() => (fresh && page ? page.items.filter((e) => OWN_RECORDING.test(e.id) || e.from === 'library').slice(0, 10) : []), [fresh, page]);

  // The queue for a tap: every playable recording of the list loaded on this screen (the list the row is in), so the
  // player plays on to another Shabad when one ends (the next in this list; src/listen/queue.ts).
  const rowPlayOf = useRowPlay(lang); // feat_inpage_play
  const inPage = useInPage();
  const unavailable = useUnavailable();
  const startIn = (e: KirtanEntry, collection: 'kirtan' | 'karaoke' = 'kirtan') => {
    const src = items.some((x) => x.id === e.id) ? items : first;
    const playable = src.filter((x) => tapAction(x) === 'play');
    const at = playable.findIndex((x) => x.id === e.id);
    // The page to go back to: this same list of the Kirtan library.
    const home = pageAddress('/kirtan-library', { raga, ragi, name: ragi ? ragiShown : '', source, list: narrowed ? (mode === 'all' ? 'all' : '') : karaoke ? 'sing' : '', sing: narrowed && karaoke ? '1' : '' });
    const item = (x: KirtanEntry) => ({ ...toPlayerItem(x, lang), home });
    if (at < 0) { play(item(e)); return; }
    const more = page && fresh && items.length < page.total
      ? pagesAfter(async (offset) => { const p = await rowsAt(offset); return { ...p, items: p.items.filter((x) => tapAction(x) === 'play').map(item) }; }, items.length) : undefined;
    playList(playable.map(item), at, { collection, more });
  };
  const nameOf = (e: KirtanEntry) => (e.from === 'library' ? e.title : named(e.title)); // a link's plain words in the page's language
  const tap = async (e: KirtanEntry) => {
    setFailed('');
    if (tapAction(e) === 'play') {
      const it = toPlayerItem(e);
      if (current && current.key === it.key) toggle(); else startIn(e);
      return;
    }
    if (!openLink(e.url, { title: nameOf(e), kept: e.title })) setFailed(`${L.linkError} ${e.url}`);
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
  const back = () => { setRaga(''); setRagi(''); setRagiShown(''); setSource(''); setKaraoke(false); if (mode === 'all') setMode('ragi'); };
  // Inside a raga, a ragi, a source, Karaoke only or All recordings, the arrow in the top bar and Android's Back go one
  // level up, not out of the page. The Kirtan tab of Listen has no arrow in its bar, so there the page has a Back button.
  const pickRagi = (names: string, shown: string) => { if (!embedded) return open({ ragi: names, name: shown }); setRagi(names); setRagiShown(shown); };
  const pickRaga = (id: string) => (embedded ? setRaga(id) : open({ raga: id }));
  const pickSource = (name: string) => (embedded ? setSource(name) : open({ source: name }));
  // Inside a ragi or a raga the sing-along choice only narrows that list. It is kept in the address (?sing=1), so a reload keeps it.
  const pickSing = (v: boolean) => {
    if (!embedded && v && !narrowed) open({ list: 'sing' });
    else if (!embedded && !v && at.list === 'sing') up();
    else { setKaraoke(v); if (!embedded) router.setParams({ sing: v ? '1' : undefined }); }
  };
  const inside = !!(raga || ragi || source || karaoke || mode === 'all');
  const backRef = React.useRef(back);
  backRef.current = back;
  const navigation = useNavigation();
  React.useEffect(() => {
    if (!inside || !embedded) return;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => { if (!navigation.isFocused()) return false; backRef.current(); return true; });
    return () => sub.remove();
  }, [inside, embedded, navigation]);
  const pickMode = (m: Mode) => { setMode(m); setRaga(''); setRagi(''); setRagiShown(''); setSource(''); };

  // Karaoke only hides the match: say so, and offer every recording.
  const noKaraoke = <StateNote art={EmptySearch} body={L.noKaraoke} action={L.showAllKirtan} onAction={() => pickSing(false)} />;

  // The chosen ragi, raga, source or whole list: its name and the way back, first on the page.
  const pickedTitle = raga ? (raga === UNKNOWN ? L.unknownRaga : ragaName(raga, lang)) : ragi ? (ragiShown || ragi || L.ragi) : source ? source : karaoke ? L.karaokeOnly : mode === 'all' ? L.allRecordings : L.all;
  const pickedRaga = raga && raga !== UNKNOWN ? RAGA_BY_ID.get(raga) : undefined;
  // How many of what is on the page can be sung along with: of this ragi, this raga or these words, not of the whole library.
  const sings = fresh && page ? page.sing : 0;
  const pickedHead = (
    <View style={{ marginTop: 0, marginBottom: 12 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
        {inside && embedded ? <Pill label={L.back} icon="arrow-back" onPress={back} /> : null}
        <Text accessibilityRole="header" style={[typo('heading', pickedTitle), { color: th.ink, flex: 1 }]}>{pickedTitle}</Text>
      </View>
      {pickedRaga ? <Text style={[typo('small', angRange(pickedRaga, lang)), { color: th.sub, marginTop: 4 }]}>{angRange(pickedRaga, lang)}</Text> : null}
    </View>
  );
  // SikhNet Play has far more recordings than this list: the same words can be looked for there.
  const elsewhere = q.trim() && on('sikhnet_links') ? (
    <Button title={chromeText(lang, 'Look for “{q}” in SikhNet Play', { q: q.trim() })} icon="search" tone="ghost" onPress={() => router.push({ pathname: '/sikhnet-play', params: { q: q.trim() } })} style={{ marginTop: 4, marginBottom: 12 }} />
  ) : null;

  const header = (
    <>
      {inside ? pickedHead : null}
      {embedded || inside ? null : <Opener>{L.intro}</Opener>}
      {scopes ? <ScopedBox scope="kirtan" query={q} setQuery={find.setQuery} count={q.trim() && fresh && page ? page.total : null} searching={!!q.trim() && state === 'loading'}
        none={karaoke ? noKaraoke : undefined} /> : (
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 12, minHeight: MIN_TOUCH + 4, borderRadius: radius.field, borderWidth: 1, borderColor: th.line, backgroundColor: th.sunk, paddingHorizontal: 16 }}>
        <Icon name="search" size={18} color={th.sub} />
        <TextBox value={q} onChangeText={setQ} placeholder={L.search} placeholderTextColor={th.sub} accessibilityLabel={L.search} returnKeyType="search"
          style={{ flex: 1, minHeight: MIN_TOUCH, color: th.ink, fontFamily: lang === 'pa' ? fonts.gurmukhi : fonts.body, fontSize: 16 }} />
      </View>
      )}
      {elsewhere}
      {inside || q.trim() ? null : <Tabs<Mode> role="button" value={mode} onChange={pickMode} items={[
        { key: 'ragi', label: L.byRagi },
        { key: 'raga', label: L.byRaga },
        // By source is a choice only when there are two sources or more.
        ...(page && page.sources.length > 1 ? [{ key: 'source' as const, label: L.bySource }] : []),
        // All recordings has its own button under the first ones below.
      ]} />}
      {/* The choice of that tab stands right under it, so a press on the tab shows at once what it did. */}
      {picked || !page ? null : <View style={{ marginTop: 14 }}>{mode === 'raga' ? (
        <Dropdown
          label={L.byRaga}
          placeholder={chromeText(lang, 'Choose a raga')}
          value={null}
          choices={groups.map((g) => ({ value: g.id, label: g.n < 99 ? `${g.n}. ${g.title}` : g.title, detail: `${g.detail ? g.detail + ' · ' : ''}${g.count.toLocaleString()}`, keywords: `${g.detail} ${ragaNames(g.id)}` }))}
          filter={findChoice}
          onChange={pickRaga}
        />
      ) : mode === 'ragi' ? (
        clean ? <PeopleList ragis={page.ragis} lang={lang} label={L.byRagi} placeholder={chromeText(lang, 'Choose a Kirtaniya or Ragi Jatha')} onPick={pickRagi} /> : (
          <Dropdown
            label={L.byRagi}
            placeholder={chromeText(lang, 'Choose a Kirtaniya or Ragi Jatha')}
            value={null}
            choices={page.ragis.filter((r) => r.name).map((r) => ({ value: r.name, label: ragiName({ ragi: r.name, ragiGurmukhi: r.gurmukhi }, lang), detail: r.count.toLocaleString(), keywords: `${r.name} ${r.gurmukhi ?? ''}` }))}
            filter={findChoice}
            onChange={(name) => pickRagi(name, '')}
          />
        )
      ) : (
        <Dropdown
          label={L.bySource}
          placeholder={chromeText(lang, 'Choose a source')}
          value={null}
          choices={page.sources.map((x) => ({ value: x.name, label: x.name, detail: x.count.toLocaleString() }))}
          onChange={pickSource}
        />
      )}</View>}
      {karaoke || sings > 0 ? (
        <View style={{ flexDirection: 'row', marginTop: 12 }}>
          <Pill label={`${L.karaokeOnly}${fresh ? ` (${sings.toLocaleString()})` : ''}`} active={karaoke} onPress={() => pickSing(!karaoke)} icon="mic-outline"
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

  // One recording: its title, who sings it and its raga. The whole row is the button; the round play mark says it plays here,
  // an arrow that it opens (its recordings, another page of the app). Sing along stands under it when its lines are timed.
  const entry = (e: KirtanEntry) => {
    const title = nameOf(e);
    const plays = tapAction(e) === 'play';
    const mine = plays && !!current && current.key === toPlayerItem(e).key, playing = mine && phase !== 'paused' && phase !== 'error';
    const here = rowPlayOf && !plays ? rowPlayOf(e.url, title) : null;
    const inApp = !plays && (opensAsRecordings(e.url) || !!appScreen(e.url)); // no need to say more than the arrow does
    const label = inApp ? '' : here ? here.words : buttonLabel(e, lang);
    const notNow = plays && !!e.trackId && !!unavailable('library', e.trackId);
    const open = here?.play ? here.name : `${plays ? (playing ? chromeText(lang, 'Pause') : L.play) : chromeText(lang, 'Open')}: ${title}${notNow ? `. ${L.notNow}` : ''}${label && !plays ? `. ${label}` : ''}`;
    const detail = [notNow ? L.notNow : '', entryDetail(e, lang, clean), albumToSay(e, twins), plays || here?.play ? '' : label].filter(Boolean).join(' · ');
    return (
      <View key={e.id}>
        <WithSave item={appScreen(e.url) && !plays ? null : plays ? saveListen(toPlayerItem(e, lang), API_URL) : saveLink(e.url, e.title, e.ragi, { server: API_URL })}>
        <Pressable onPress={() => tap(e)} accessibilityRole="button" accessibilityLabel={open}
          style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 64, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? th.sand : 'transparent' })}>
          <View style={{ flex: 1 }}>
            <Text style={[typo('bodyStrong', title), { color: th.ink }]}>{title}</Text>
            {e.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 15, lineHeight: GURMUKHI_LINE(15), color: th.ink }}>{e.gurmukhi}</Text> : null}
            {detail ? <Text style={[typo('small', detail), { color: th.sub }]}>{detail}</Text> : null}
          </View>
          {plays ? <PlayMark playing={playing} current={mine} /> : here?.play ? <InPageMark current={inPage?.url === e.url} /> : <Icon name="chevron-forward" size={18} color={th.sub} />}
        </Pressable>
        </WithSave>
        {hasKaraoke(e) ? (
          <Pressable onPress={() => sing(e)} accessibilityRole="button" accessibilityLabel={`${L.karaoke}: ${e.title}. ${L.karaokeNote}`}
            style={({ pressed }) => ({ minHeight: MIN_TOUCH, alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 6, paddingRight: 16, marginTop: -6, opacity: pressed ? 0.7 : 1 })}>
            <Icon name="mic-outline" size={18} color={th.icon} />
            <Text style={[typo('label', L.karaoke), { color: th.ink, textDecorationLine: 'underline' }]}>{L.karaoke}</Text>
          </Pressable>
        ) : null}
      </View>
    );
  };

  const portalSection = !picked && portals.length ? (
    <View>
      <SectionTitle title={L.portals} />
      <ListGroup>{portals.map(entry)}</ListGroup>
    </View>
  ) : null;


  return (
    <>
      {embedded ? null : (
        <Stack.Screen options={{ title: L.title, headerLeft: ({ canGoBack }) => (inside ? <StackBack onPress={up} /> : canGoBack ? <StackBack /> : null) }} />
      )}
      {header}
      {/* The first recordings straight away, so Play is on screen at once; the rest under See all recordings. */}
      {!picked && page && first.length ? (
        <View>
          <SectionTitle title={L.allRecordings} />
          <ListGroup>{first.map(entry)}</ListGroup>
          <Button title={`${chromeText(lang, 'See all recordings')} (${page.total.toLocaleString()})`} tone="ghost" onPress={() => (embedded ? pickMode('all') : open({ list: 'all' }))} style={{ marginTop: 12 }} />
        </View>
      ) : null}
      {picked ? (
        <View>
          {fresh && page && !(scopes && q.trim()) ? <Text style={[typo('label', recordingCount(page.total, lang)), { color: th.sub, marginVertical: 8 }]}>{recordingCount(page.total, lang)}</Text> : null}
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
      {portalSection}
      {/* SikhNet Play and the Library (katha, dhadi, Sikh songs) have their doors here, not tiles of their own in More (src/more/sections.ts). */}
      {!picked && !embedded && (on('sikhnet_links') || on('library')) ? (
        <View style={{ marginTop: 16 }}>
          <ListGroup>
            {on('sikhnet_links') ? <ListItem icon="musical-notes" label={chromeText(lang, 'More kirtan: SikhNet Play')} detail={chromeText(lang, 'Thousands of kirtan recordings, by ragi and by kind')} href={'/sikhnet-play' as never} /> : null}
            {on('library') ? <ListItem icon="disc" label={chromeText(lang, 'Library')} detail={chromeText(lang, 'Katha, dhadi, Sikh songs')} href="/library" /> : null}
          </ListGroup>
        </View>
      ) : null}
      {/* Official SikhNet Play and SikhLive.com kirtan collections and artists A to Z (feat_sources; src/officiallinks). */}
      {!picked && on('sources') ? <OfficialLinks list="kirtan_links" heading={LINKS.kirtanHeading} /> : null}
      <PageLanguage lang={lang} setLang={setLang} />
    </>
  );
}
