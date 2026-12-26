import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Platform, Text, View } from 'react-native';
import { searchAny } from '@/keyboard/logic';
import { router, useFocusEffect } from 'expo-router';
import { Button, ListBlock, ListGroup, ListItem, Pill, Screen, SectionTitle, type, typo, useTheme, radius } from '@/ui';
import { Icon } from '@/art/Icon';
import { EmptyListen, EmptySearch } from '@/art';
import { Credit, PlayMark, Tabs } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { SearchBox } from '@/library/components';
import { API_URL, useContent } from '@/content';
import { SING_TITLE } from '@/kirtanlibrary/singTitle';
import { LiveKirtan } from '@/radio/LiveKirtan';
import { QualityChoice } from '@/radio/QualityChoice';
import { useQualities } from '@/radio/quality';
import { useChrome, useChromeLang } from '@/chrome/useChrome';
import { listenInContext } from '@/words/words';
import { useListen } from '@/listen/PlayerProvider';
import { useListenItems } from '@/listen/hooks';
import { useUnavailable } from '@/listen/useUnavailable';
import { UNAVAILABLE_TEXT, isHidden } from '@/listen/unavailable';
import ContinueListening from '@/listen/ContinueListening';
import NowPlaying from '@/listen/NowPlaying';
import EmbedCard, { type EmbedStation } from '@/listen/EmbedCard';
import { FeedbackLink } from '@/feedback/FeedbackLink';
import { lazyPiece } from '@/page/LazyPage';
import { listening } from '@/page/areas';
import { ALL, facet, filterKirtan, linkHost, linkPlay, linkSubtitle, isDarbarSahib, linkToItem, plainNote, PLAY_TEXT, phaseLabel, subtitle, type ListenItem, type ListenKind, type ListenLink } from '@/listen/logic';
import { openLink as openInApp } from '@/links/open';
import { useRowPlay, useStopForInPage, useStopForPlayer } from '@/inpage/hooks';
import { InPageMark } from '@/inpage/Mark';
import { closeInPage } from '@/inpage/store';
import { ScrollRow } from '@/ScrollRow';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { filterRows } from '@/search/logic';
import { isDeadHere } from '@/links/useWebDead';
import { FeatureGate } from '@/page/WayOn';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';

// The Kirtan library's view, the same one as More > Kirtan library: on the website it loads with the rest of its part.
const KirtanLibraryView = lazyPiece(() => listening((m) => m.KirtanLibraryView));

const SEGMENTS: { key: ListenKind; label: string; icon: 'radio-outline' | 'musical-notes-outline' }[] = [
  { key: 'radio', label: 'Radio', icon: 'radio-outline' },
  { key: 'kirtan', label: 'Kirtan', icon: 'musical-notes-outline' },
];

const FIRST_STATIONS = 5; // the rest under Show all, so More to listen is in reach

// Behind feat_listen, like its tab: the address cannot open it while the tab is hidden.
export default function ListenGated() {
  return <FeatureGate flag="listen" title="Listen"><Listen /></FeatureGate>;
}

function Listen() {
  const t = useTheme();
  const ct = useChrome();
  const lang = useChromeLang();
  // The two halves' names in the app language (feat_chrome_i18n); English while the switch is off.
  const segmentName: Partial<Record<ListenKind, string>> = { radio: ct('Radio'), kirtan: ct('Kirtan') };
  const [embedFor, setEmbedFor] = useState<EmbedStation | null>(null);
  const { radio, kirtan, radioLinks, kirtanLinks } = useListenItems(true, embedFor?.id);
  const { on } = useContent();
  const { item: current, phase, saved, play, playList, toggle, pause, setTab } = useListen();
  // Radio (feat_radio) on: official https streams play here, official embed players show in a frame (linkPlay).
  const radioOn = on('radio');
  // Kirtan library (feat_kirtan_library) on: the Kirtan tab IS the Kirtan library (3,208 recordings by raga and ragi,
  // search, Karaoke, Play in the player bar), the same view and data as More > Kirtan library. Its Portals section holds
  // the Kirtan library list rows, so the old list and links below are not shown twice.
  const libraryHere = on('kirtan_library') && !!API_URL;
  const [playerRagi, setPlayerRagi] = useState<{ name: string } | null>(null); // a ragi chosen on the player card
  // First visit: whichever segment has content. After that, the last one chosen.
  const [tab, setLocalTab] = useState<ListenKind>(() => saved.tab ?? (radio.length || radioLinks.length || !(kirtan.length || kirtanLinks.length) ? 'radio' : 'kirtan'));
  // Rows set to open the official page: the source's own page in the browser (the Amritvela row: the in-app screen).
  const [linkFailed, setLinkFailed] = useState<string | null>(null);
  // feat_inpage_play: one player at a time, the card above the list or the one at the bottom.
  const rowPlayOf = useRowPlay();
  const inPage = useStopForInPage(() => setEmbedFor(null));
  useStopForPlayer(() => setEmbedFor(null));
  // Leaving the screen closes the station's player, so it never plays on behind another page (critique M18).
  useFocusEffect(useCallback(() => () => setEmbedFor(null), []));
  const unavailable = useUnavailable();
  const qualities = useQualities(); // a station's name -> the sound quality chosen for it
  const [allStations, setAllStations] = useState(false);
  const openLink = async (l: ListenLink) => {
    setLinkFailed(null);
    const how = linkPlay(l, radioOn);
    const it = how === 'stream' ? linkToItem(l) : null;
    if (it) { setEmbedFor(null); return current?.key === it.key ? toggle() : play(it); }
    // The station's own player in a frame: our player bar pauses, so two sounds never play at once.
    if (how === 'embed') { closeInPage(); pause(); return setEmbedFor({ list: l.kind, id: l.id, title: l.title, credit: l.credit, embed: l.embed, url: l.url }); }
    if (l.amritvela && on('amritvela')) return router.push('/amritvela' as never);
    if (!openInApp(l.url, { title: l.title, source: l.credit })) setLinkFailed(ct('This link could not be opened in the app. You can visit {host} yourself.', { host: linkHost(l.url) }));
  };
  useEffect(() => { if (saved.tab) setLocalTab(saved.tab); }, [saved.tab]);
  const choose = (k: ListenKind) => { if (k !== tab) setEmbedFor(null); setLocalTab(k); setTab(k); };

  const [typed, setTyped] = useState('');
  const scopes = useScopesOn();
  const find = useScopeQuery('listen-kirtan');
  const query = scopes ? find.q : typed;
  const setQuery = scopes ? find.setQuery : setTyped;
  const [theme, setTheme] = useState(ALL);
  const [artist, setArtist] = useState(ALL);
  const themes = useMemo(() => facet(kirtan, 'theme'), [kirtan]);
  const artists = useMemo(() => facet(kirtan, 'artist'), [kirtan]);
  // A filter value the owner has since removed would hide everything; fall back to All.
  useEffect(() => { if (theme !== ALL && !themes.includes(theme)) setTheme(ALL); }, [themes, theme]);
  useEffect(() => { if (artist !== ALL && !artists.includes(artist)) setArtist(ALL); }, [artists, artist]);
  const shown = useMemo(() => (scopes && query
    ? filterRows(filterKirtan(kirtan, { query: '', theme, artist }), query, TEXT_OF.track)
    : searchAny(on('keypads'), query, (q) => filterKirtan(kirtan, { query: q, theme, artist }))), [scopes, on, kirtan, query, theme, artist]);
  const filtered = !!query.trim() || theme !== ALL || artist !== ALL;

  const row = (it: ListenItem) => {
    const isCurrent = current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? ct(phase === 'error' ? "Couldn't play" : phaseLabel[phase]) : '';
    return (
      <ListItem
        key={it.key}
        label={it.title}
        detail={state ? `${state} · ${subtitle(it, ct)}` : subtitle(it, ct)}
        // Kirtan rows play into the list shown, so playback goes on to another Shabad (src/listen/queue.ts); radio is live.
        onPress={() => (isCurrent ? toggle() : it.kind === 'kirtan' && shown.length > 1 && shown.some((x) => x.key === it.key)
          ? playList(shown, shown.findIndex((x) => x.key === it.key), { collection: 'kirtan' }) : play(it))}
        right={<PlayMark playing={active} current={isCurrent} />}
      />
    );
  };

  const facetRow = (label: string, values: string[], value: string, set: (v: string) => void) =>
    values.length > 1 ? (
      <View style={{ marginBottom: 10 }}>
        <Text style={[typo('label', label), { color: t.sub, marginBottom: 6 }]}>{label}</Text>
        {needsDropdown(values.length + 1) ? (
          <Dropdown label={label} value={value} choices={[ALL, ...values].map((v) => ({ value: v, label: v === ALL ? ct(ALL) : v }))} onChange={set} />
        ) : (
          <ScrollRow compact keyboardShouldPersistTaps="handled" contentContainerStyle={{ gap: 8 }}>
            {[ALL, ...values].map((v) => (
              <Pill key={v} label={v === ALL ? ct(ALL) : v} active={value === v} onPress={() => set(v)} accessibilityLabel={`${label}: ${v === ALL ? ct(ALL) : v}`} />
            ))}
          </ScrollRow>
        )}
      </View>
    ) : null;

  const list = tab === 'radio' ? radio : kirtan;
  // Owner, 30 Nov 2026: a radio row is listed only when it plays inside the app (our player, its official player, or the
  // Amritvela screen); a station with only a website is not shown.
  // On the website, a row that would open a page it cannot show is left out (owner, 20 Dec 2026; deadOnWeb).
  const links = (tab === 'radio' ? radioLinks.filter((l) => linkPlay(l, radioOn) !== 'page') : kirtanLinks).filter((l) => linkPlay(l, radioOn) !== 'page' || !isDeadHere(l.url)).filter((l) => l.id === embedFor?.id || !isHidden(unavailable(l.kind, l.id)));

  // The quality that plays: the one playing, else the one chosen before, else the best.
  const chosenOf = (s: ListenLink, playingQ?: string) => s.qualities?.find((q) => q.key === playingQ) ?? s.qualities?.find((q) => q.id === qualities[s.title]) ?? s;
  const qualityOf = (s: ListenLink, l: ListenLink, stationPlaying: boolean) => (s.qualities ? (
    <QualityChoice title={s.title} ids={s.qualities.map((q) => q.id)} value={l.id} onPick={(id) => {
      // Playing now: carry on in the chosen quality straight away.
      const q = s.qualities!.find((x) => x.id === id), next = q ? linkToItem(q) : null;
      if (stationPlaying && next && next.key !== current?.key) play(next);
    }} />
  ) : null);
  // Live kirtan from Sri Harmandir Sahib: the first card while nothing plays, and then not a row as well.
  const darbar = radioOn && !current && !embedFor ? radioLinks.find((l) => isDarbarSahib(l, l.title) && !unavailable('radio', l.id)) : undefined;
  const stations = tab === 'radio' ? links.filter((l) => l !== darbar) : links;
  const shownLinks = tab === 'radio' && !allStations && stations.length > FIRST_STATIONS + 1 ? stations.slice(0, FIRST_STATIONS) : stations;

  // A link to the source's own page or player: no play button, it opens there (credit on the line below the name).
  // With Radio on, a link with an official stream plays here (play button and state), one with an official embed
  // player opens it above the list; the rest open their own site.
  const linkRow = (station: ListenLink) => {
    // The chosen quality; until one is chosen, a quality already playing (perhaps chosen on the Radio screen), else the best.
    const playingQ = station.qualities?.find((q) => current && linkToItem(q)?.key === current.key)?.key;
    const l = chosenOf(station, playingQ);
    const how = linkPlay(l, radioOn);
    const it = how === 'stream' ? linkToItem(l) : null;
    const isCurrent = !!it && current?.key === it.key;
    const active = isCurrent && phase !== 'paused' && phase !== 'error';
    // Any quality of this station is playing now (not paused): a new quality chosen carries on straight away.
    const stationPlaying = !!playingQ && phase !== 'paused' && phase !== 'error';
    const state = isCurrent ? ct(phase === 'error' ? "Couldn't play" : phaseLabel[phase]) : unavailable(l.kind, l.id) ? ct(UNAVAILABLE_TEXT) : '';
    const icon = how === 'embed' ? 'radio-outline' : how === 'amritvela' && on('amritvela') ? 'chevron-forward' : 'open-outline';
    const here = rowPlayOf && how !== 'stream' && how !== 'amritvela' ? rowPlayOf(how === 'embed' ? l.embed || l.url : l.url, l.title) : null;
    const playsHere = how === 'embed' && here ? rowPlayOf!(l.url, l.title) : here;
    // A radio row says what it is and where from; the play mark says the rest, and who provides it is at the end of the list.
    const name = station.kind === 'radio' && lang === 'pa' && l.gurmukhi ? l.gurmukhi : station.title;
    const about = station.kind === 'radio' ? [state, name === station.title && ct(station.title) !== station.title ? ct(station.title) : '', plainNote(l.detail) ? ct(plainNote(l.detail)) : ''] : null;
    const row = (
      <ListItem
        key={station.key}
        label={name}
        detail={about ? about.filter(Boolean).join(' · ') : [state, lang === 'hi' ? '' : l.gurmukhi, here ? [l.credit || l.detail, here.words].filter(Boolean).join(' · ') : linkSubtitle(l, radioOn, ct)].filter(Boolean).join(' · ')}
        a11y={here?.name}
        onPress={() => openLink(l)}
        right={here?.play ? <InPageMark current={inPage?.url === (how === 'embed' ? l.embed : l.url)} />
          : how === 'stream' ? <PlayMark playing={active} current={isCurrent} />
          : <View style={{ width: 40, alignItems: 'center' }}><Icon name={icon} size={20} color={t.sub} accessibilityLabel={ct(how === 'embed' ? PLAY_TEXT.embedHere : "Opens the source's own page")} /></View>}
      />
    );
    if (!station.qualities) return row;
    return (
      <ListBlock key={station.key}>
        {row}
        <View style={{ paddingHorizontal: 14 }}>{qualityOf(station, l, stationPlaying)}</View>
      </ListBlock>
    );
  };

  return (
    <Screen grid>
      <NowPlaying ragiPage={{ follow: setPlayerRagi }} />
      {darbar ? <LiveKirtan onPlay={() => openLink(chosenOf(darbar))}>{qualityOf(darbar, chosenOf(darbar), false)}</LiveKirtan> : null}
      <ContinueListening resumeOnly except={darbar && (darbar.qualities ?? [darbar]).map((q) => linkToItem(q)?.key)} />
      {embedFor ? <EmbedCard key={embedFor.id} station={embedFor} onClose={() => setEmbedFor(null)} /> : null}

      <Tabs items={SEGMENTS.map((sg) => ({ ...sg, label: segmentName[sg.key] ?? sg.label }))} value={tab} onChange={choose} fill style={{ marginBottom: 16 }} />

      {tab === 'kirtan' && libraryHere ? (
        <KirtanLibraryView embedded playerRagi={playerRagi} />
      ) : list.length === 0 && links.length === 0 ? (
        <StateNote art={EmptyListen} title={ct(tab === 'radio' ? 'No radio stations yet' : 'No kirtan yet')}
          body={ct(tab === 'radio' ? 'Radio stations will be shown here when they are added. Please check again soon.' : 'Kirtan recordings will be shown here when they are added. Please check again soon.')} />
      ) : tab === 'radio' ? (
        radio.length ? <ListGroup>{radio.map(row)}</ListGroup> : null
      ) : kirtan.length === 0 ? null : (
        <>
          {scopes ? <ScopedBox scope="kirtan" query={find.query} setQuery={find.setQuery} count={query ? shown.length : null} />
            : <SearchBox value={typed} onChange={setTyped} placeholder={ct('Search by title')} label={ct('Search kirtan by title')} />}
          {facetRow(listenInContext(lang, 'Theme'), themes, theme, setTheme)}
          {facetRow(ct('Artist'), artists, artist, setArtist)}
          <Text style={[typo('label', ct('Artist')), { color: t.sub, marginVertical: 8 }]}>{filtered ? ct('{n} of {total}', { n: shown.length, total: kirtan.length }) : ct(kirtan.length === 1 ? '{n} recording' : '{n} recordings', { n: kirtan.length })}</Text>
          {shown.length ? (
            <ListGroup>{shown.map(row)}</ListGroup>
          ) : scopes && query ? null : (
            <StateNote art={EmptySearch} body={ct('Nothing matches these filters.')} action={ct('Clear filters')} onAction={() => { setQuery(''); setTheme(ALL); setArtist(ALL); }} />
          )}
        </>
      )}
      {links.length && !(tab === 'kirtan' && libraryHere) ? (
        <>
          <SectionTitle title={ct(tab === 'radio' ? 'Radio stations' : 'Kirtan on official sites')} />
          {linkFailed ? (
            <Text accessibilityLiveRegion="polite" style={[typo('body', linkFailed), { color: t.ink, backgroundColor: t.sand, borderRadius: radius.card, padding: 12, marginBottom: 12 }]}>{linkFailed}</Text>
          ) : null}
          <ListGroup>{shownLinks.map(linkRow)}</ListGroup>
          {tab === 'radio' && stations.length > FIRST_STATIONS + 1 ? <Button title={allStations ? ct('Show less') : ct('Show all {n} stations', { n: stations.length })} tone="ghost" onPress={() => setAllStations(!allStations)} style={{ marginTop: 8 }} /> : null}
          <Credit>{tab === 'radio' ? ct('Radio is provided by {list}. We are not affiliated with them.', { list: [...new Set(links.map((l) => l.credit).filter(Boolean))].join(' · ') })
            : `${Platform.OS === 'web' ? '' : `${ct('These open on the source’s own website or player.')} `}${ct('Each is provided by the source named under it. We are not affiliated with them.')}`}</Credit>
        </>
      ) : null}
      {/* More to listen: every other place with something to hear, each with what it is for in plain words. All are in More too. */}
      {on('katha') || on('videos') || on('sikhnet_links') || on('paath_audio') || on('library') || on('kirtan_library') ? (
        <>
          <SectionTitle title={ct('More to listen')} />
          <ListGroup>
            {on('paath_audio') ? <ListItem icon="paath-audio" label={ct('Paath audio')} detail={ct('Japji Sahib, Sukhmani Sahib and other banis, read aloud')} href="/paath" /> : null}
            {on('sikhnet_links') ? <ListItem icon="musical-notes" label={ct('SikhNet Play')} detail={ct('Thousands of kirtan recordings, by ragi and by kind')} href={'/sikhnet-play' as never} /> : null}
            {on('katha') ? <ListItem icon="mic-outline" label={ct('Katha')} detail={ct('Gurbani explained, by many speakers')} href={'/katha' as never} /> : null}
            {on('kirtan_library') && API_URL ? <ListItem icon="recording" label={ct(SING_TITLE)} detail={ct('Sing along: the words fill as the ragi sings')} href="/kirtan-karaoke" /> : null}
            {on('library') && API_URL ? <ListItem icon="disc" label={ct('Library')} detail={ct('Recordings by singer and album')} href="/library" /> : null}
            {on('dhadi') ? <ListItem icon="musical-note-outline" label={ct('Dhadi Vaar and SikhSong')} detail={ct('Every dhadi jatha, Sikh songs')} href="/dhadi" /> : null}
            {on('speeches') ? <ListItem icon="megaphone-outline" label={ct('Speeches')} detail={ct('Audio and video speeches')} href="/speeches" /> : null}
            {on('amritvela') ? <ListItem icon="sunrise" label={ct('Amritvela Trust')} detail={ct('Watch their live kirtan')} href="/amritvela" /> : null}
            {on('videos') ? <ListItem icon="videocam-outline" label={ct('Videos')} detail={ct('Golden Temple, katha and Sikh song videos')} href={'/videos' as never} /> : null}
          </ListGroup>
        </>
      ) : null}
      <FeedbackLink screen="listen" />
    </Screen>
  );
}
