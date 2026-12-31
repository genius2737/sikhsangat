// Paath audio (feat_paath_audio, on by default since 21 Dec 2026): a recording's row (above a bani's text it stands in
// src/readaudio/Recordings.tsx) and the Follow along bar under the text. Nothing shows while the switch is off. Listen only opens the official page or player (the in-app viewer):
// the app never downloads, stores or proxies the audio.
import React, { useMemo, useState } from 'react';
import { Pressable, Text, useWindowDimensions, View } from 'react-native';
import { Icon } from '@/art/Icon';
import { Cols, MIN_TOUCH, Pill, SectionTitle, typo, useTheme, radius } from '@/ui';
import { useLines } from '@/display/lines';
import { Dropdown } from '@/dropdown/Dropdown';
import { needsDropdown } from '@/dropdown/logic';
import { LANGS, LANG_NAMES, MAX_WPM, MY_TEXT, MIN_WPM, WPM_STEP, creditLine, findReciters, missingNitnem, nitnemCount, partText, partsText, reciterSets, tr, versionsText, type Lang, type PaathItem } from './logic';
import { partRows } from './parts';
import { useListen } from '@/listen/PlayerProvider';
import { API_URL, useContent } from '@/content';
import { useApp } from '@/store';
import { NitnemAddButton } from '@/favourites/NitnemFolder';
import { inNitnem, trackKey } from '@/favourites/nitnem';
import { useMyNitnem, type FollowAlong } from './hooks';
import { WithSave } from '@/favourites/FavSheet';
import { saveLink } from '@/favourites/recordings';
import { openLink } from '@/links/open';
import { useInPage, useRowPlay } from '@/inpage/hooks';
import { playLabel, playsDirect } from '@/inpage/logic';
import { InPageMark } from '@/inpage/Mark';
import { useLibraryBanis, type Load } from '@/library/hooks';
import { useOffline } from '@/library/offline';
import { cleanName } from '@/raginame/logic';
import { StateNote } from '@/page/parts';
import { EmptyOffline } from '@/art';
import { TrackRow } from '@/library/components';
import { savedBanis, type LibraryTrack } from '@/library/logic';

// With its name and reciter, so the player says what is playing and not only the site it comes from.
const open = (x: { title: string; artist: string; url: string; credit: string }) => { openLink(x.url, { title: x.title, source: creditLine(x) }); };

export function LangPicker({ lang, setLang }: { lang: Lang; setLang: (l: Lang) => void }) {
  return (
    <View style={{ flexDirection: 'row', gap: 8, flexWrap: 'wrap' }} accessibilityRole="radiogroup">
      {LANGS.map((l) => <Pill key={l} label={LANG_NAMES[l]} active={lang === l} icon={lang === l ? 'checkmark' : undefined} onPress={() => setLang(l)} />)}
    </View>
  );
}

// feat_my_nitnem: Add to / Remove from my Nitnem, under a recording.
export function MyNitnemButton({ item, lang }: { item: PaathItem; lang: Lang }) {
  const { on } = useContent();
  const { list, add, remove } = useMyNitnem();
  if (!on('my_nitnem')) return null;
  const has = list.some((e) => e.itemId === item.id);
  return (
    <View style={{ alignSelf: 'flex-start', paddingBottom: 6 }}>
      <Pill
        label={has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}
        icon={has ? 'checkmark' : 'add'}
        active={has}
        accessibilityLabel={`${has ? MY_TEXT.remove[lang] : MY_TEXT.add[lang]}: ${[item.title, creditLine(item)].filter(Boolean).join(', ')}`}
        onPress={() => (has ? remove(item.id) : add(item))}
      />
    </View>
  );
}

export function ListenRow({ item, lang }: { item: PaathItem; lang: Lang }) {
  return (
    <View>
      <SourceRow item={item} lang={lang} />
      <MyNitnemButton item={item} lang={lang} />
    </View>
  );
}

// The row itself: the name, who reads it and from where, and `notes`, what must be known before it is played (sung, not read).
export function SourceRow({ item, lang, notes }: { item: { title: string; artist: string; url: string; credit: string }; lang: Lang; notes?: string }) {
  const t = useTheme();
  const lines = useLines();
  const here = useRowPlay()?.(item.url, item.title); // feat_inpage_play
  const inPage = useInPage();
  // A direct audio address plays in the app's own player on this very press, so it has the Play mark too.
  const { item: playing } = useListen();
  const direct = !!here && playsDirect(item.url);
  const about = [creditLine(item), notes].filter(Boolean).join('. ');
  return (
    <WithSave item={saveLink(item.url, item.title, item.artist, { server: API_URL })}>
    <Pressable
      onPress={() => open(item)}
      accessibilityRole={here?.play || direct ? 'button' : 'link'}
      accessibilityLabel={here ? `${direct ? playLabel(item.title, lang) : here.name}. ${about}` : `${tr('listen', lang)}: ${item.title}, ${about}. ${tr('opensOfficial', lang)}`}
      style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 10, opacity: pressed ? 0.7 : 1 })}
    >
      <View style={{ width: 40, height: 40, borderRadius: radius.round, borderWidth: 1, borderColor: t.gold, alignItems: 'center', justifyContent: 'center' }}>
        <Icon name="headset" size={20} color={t.icon} />
      </View>
      <View style={{ flex: 1, minWidth: 0 }}>
        <Text style={[typo('label', item.title), { color: t.ink }]} numberOfLines={lines(2)}>{item.title}</Text>
        {creditLine(item) ? <Text style={[typo('small', creditLine(item)), { color: t.sub }]} numberOfLines={lines(2)}>{creditLine(item)}</Text> : null}
        {notes ? <Text style={[typo('small', notes), { color: t.sub }]}>{notes}</Text> : null}
        {here && !here.play ? <Text style={[typo('small', here.words), { color: t.sub }]}>{here.words}</Text> : null}
      </View>
      {here?.play || direct ? <InPageMark current={direct ? playing?.url === item.url : inPage?.url === item.url} /> : <View accessibilityElementsHidden importantForAccessibility="no"><Icon name="open-outline" size={18} color={t.sub} /></View>}
    </Pressable>
    </WithSave>
  );
}

// The Library's recordings of banis reach the app while the Library screen is on, or with Bani audio fix alone (the
// server serves the bani lists then too: backend/server.js baniCall). One rule for the reader and Paath audio.
export const libraryAudioOn = (on: (f: string) => boolean) => on('library') || on('bani_audio_fix');

// Every Library recording that belongs to a bani (Paath audio and its folders), with how its loading went. `load` is
// 'ready' when the Library is no source here. Without internet the copies saved for offline stand in (offline: true).
export type LibraryRecordings = { data: Record<number, LibraryTrack[]>; load: Load; reload: () => void; source: boolean; offline: boolean };
export function useLibraryRecordings(wanted = true): LibraryRecordings {
  const { on } = useContent();
  const source = wanted && on('paath_audio') && libraryAudioOn(on);
  const { data, load, reload } = useLibraryBanis(source);
  const { saved } = useOffline();
  const offline = source && load === 'offline';
  const shown = useMemo(() => (offline ? savedBanis(saved) : data), [offline, saved, data]);
  return { data: shown, load: source ? load : 'ready', reload, source, offline };
}

// While the Library's recordings load, or when they could not be loaded: a clear note, with Try again on a failure.
// Nothing once they are in (an empty answer is the screen's own empty note).
export function RecordingsState({ rec, lang }: { rec: LibraryRecordings; lang: Lang }) {
  const { supported } = useOffline();
  if (rec.load === 'loading') return <StateNote kind="loading" body={tr('loadingRecordings', lang)} />;
  if (rec.load === 'offline') return <StateNote art={EmptyOffline} kind="offline" title={tr('offlineTitle', lang)} body={tr(supported ? 'offlineBody' : 'offlineWebBody', lang)} action={tr('tryAgain', lang)} onAction={rec.reload} />;
  if (rec.load === 'error') return <StateNote art={EmptyOffline} kind="error" title={tr('loadFailed', lang)} body={tr('loadFailedBody', lang)} action={tr('tryAgain', lang)} onAction={rec.reload} />;
  return null;
}

// A recording's row, and under the one that plays (or is in the list already) the button of My Nitnem recordings: on every row
// it would make a list of twenty-six twice as long.
function Row(p: React.ComponentProps<typeof TrackRow>) {
  const { item } = useListen();
  const { state } = useApp();
  const shown = item?.key === `library:${p.track.id}` || inNitnem(state, trackKey(p.track.id));
  return <View><TrackRow {...p} />{shown ? <View style={{ alignItems: 'flex-start', paddingVertical: 6 }}><NitnemAddButton track={p.track} /></View> : null}</View>;
}

export function LibraryRows({ tracks }: { tracks: LibraryTrack[] }) {
  return <View style={{ marginBottom: 8 }}><Cols gap={24}>{tracks.map((x, i) => <Row key={x.id} track={x} queue={tracks} index={i} first={i === 0} last={i === tracks.length - 1} />)}</Cols></View>;
}

// Paath audio, by ragi or reciter: one drop-down (with search when long), then the chosen person's recordings bani by bani,
// and the Nitnem banis he has none of here. Nothing while no recording names its reciter.
export function ByReciter({ library, lang, nameOf }: { library: Record<number, LibraryTrack[]>; lang: Lang; nameOf: (id: number) => string }) {
  const t = useTheme();
  const [key, setKey] = useState('');
  const sets = useMemo(() => reciterSets(library), [library]);
  const set = sets.find((s) => s.key === key);
  if (!sets.length) return null;
  const missing = set ? missingNitnem(set) : [];
  const missingLine = `${tr('notHereYet', lang)}: ${missing.map(nameOf).join(', ')}`;
  return (
    <View>
      <SectionTitle title={tr('byReciter', lang)} mark="paath-audio" />
      <Dropdown
        label={tr('byReciter', lang)}
        placeholder={tr('chooseReciter', lang)}
        value={set ? set.key : null}
        choices={sets.map((s) => ({ value: s.key, label: cleanName(s.name), keywords: s.name, detail: s.nitnem ? nitnemCount(s.nitnem, lang) : undefined }))}
        filter={findReciters}
        onChange={setKey}
      />
      {set ? set.banis.map((b) => (
        <View key={b.baniId} style={{ marginTop: 12 }}>
          <Text accessibilityRole="header" style={[typo('bodyStrong', nameOf(b.baniId)), { color: t.ink, marginBottom: 8 }]}>{nameOf(b.baniId)}</Text>
          <LibraryRows tracks={b.tracks} />
        </View>
      )) : null}
      {missing.length ? <Text style={[typo('small', missingLine), { color: t.sub, marginBottom: 8 }]}>{missingLine}</Text> : null}
    </View>
  );
}

// One ragi's recordings, folded under his name: "Amrik Singh Zakhmi, 7 parts". Open, the rows say Part 1, Part 2 and play on
// in that order.
function RagiFold({ name, tracks, lang, open, onOpen }: { name: string; tracks: LibraryTrack[]; lang: Lang; open: boolean; onOpen: () => void }) {
  const t = useTheme();
  const { rows, parts } = useMemo(() => partRows(tracks), [tracks]);
  const count = parts ? partsText(rows.length, lang) : versionsText(rows.length, lang);
  const queue = useMemo(() => rows.map((r) => r.track), [rows]);
  return (
    <View style={{ borderWidth: 1, borderColor: t.line, borderRadius: radius.card, backgroundColor: t.card, marginBottom: 12, overflow: 'hidden' }}>
      <Pressable
        onPress={onOpen}
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${count}`}
        accessibilityState={{ expanded: open }} aria-expanded={open}
        style={({ pressed }) => ({ minHeight: 56, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 8, opacity: pressed ? 0.7 : 1 })}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={[typo('bodyStrong', name), { color: t.ink }]}>{name}</Text>
          <Text style={[typo('small', count), { color: t.sub }]}>{count}</Text>
        </View>
        <Icon name={open ? 'chevron-up' : 'chevron-down'} size={20} color={t.icon} />
      </Pressable>
      {open ? (
        <View style={{ paddingHorizontal: 8, paddingBottom: 8 }}>
          {rows.map((r, i) => <Row key={r.track.id} track={r.track} queue={queue} index={i} first={i === 0} last={i === rows.length - 1} showArtist={false} name={[r.part ? partText(r.part, lang) : r.track.title, r.album && r.album !== r.track.title ? r.album : ''].filter(Boolean).join(' · ')} />)}
        </View>
      ) : null}
    </View>
  );
}

// A bani's Library recordings: a drop-down for each ragi with more than one (his parts inside), one open at a time, and a
// plain row for each who has one. The reciter picker stands above them once there are more than a few reciters.
export function BaniLibrary({ tracks, lang }: { tracks: LibraryTrack[]; lang: Lang }) {
  const [key, setKey] = useState('');
  const { item } = useListen();
  const sets = useMemo(() => reciterSets({ 0: tracks }), [tracks]);
  // What plays now is open when the page opens; after that, what the person opened or closed.
  const playing = sets.find((s) => s.banis[0].tracks.some((x) => item?.key === `library:${x.id}`))?.key ?? '';
  const [chosen, setChosen] = useState<string | null>(null);
  const open = chosen ?? (sets.length === 1 ? sets[0].key : playing);
  const picked = sets.find((s) => s.key === key);
  const groups = (picked ? [picked] : sets).map((s) => ({ key: s.key, name: cleanName(s.name), tracks: s.banis[0].tracks }));
  // The order of the list itself: the first recording of each ragi.
  groups.sort((a, b) => tracks.indexOf(a.tracks[0]) - tracks.indexOf(b.tracks[0]));
  const many = groups.filter((g) => g.tracks.length > 1), named = new Set(sets.flatMap((s) => s.banis[0].tracks.map((x) => x.id)));
  // One recording each, and recordings that name nobody.
  const single = [...groups.filter((g) => g.tracks.length === 1).map((g) => g.tracks[0]), ...(picked ? [] : tracks.filter((x) => !named.has(x.id)))];
  return (
    <View>
      {needsDropdown(sets.length) ? (
        <Dropdown
          style={{ marginBottom: 12 }}
          label={tr('byReciter', lang)}
          value={key}
          choices={[{ value: '', label: tr('allReciters', lang) }, ...[...sets].sort((a, b) => a.name.localeCompare(b.name)).map((s) => ({ value: s.key, label: cleanName(s.name), keywords: s.name }))]}
          filter={findReciters}
          onChange={(k) => { setKey(k); setChosen(k || null); }}
        />
      ) : null}
      {many.map((g) => <RagiFold key={g.key} name={g.name} tracks={g.tracks} lang={lang} open={open === g.key} onOpen={() => setChosen(open === g.key ? '' : g.key)} />)}
      {single.length ? <LibraryRows tracks={single} /> : null}
    </View>
  );
}

// Under the text: Follow along's speed, or a recording's line times (start and pause sit in the reader's bottom bar).
// Hidden while word sync is in use (the reader's audio bar lights the words then).
export function FollowBar({ fa }: { fa: FollowAlong }) {
  const t = useTheme();
  // On a phone the strip has room for one row and its note (src/reader/layout.ts): the first button is its icon alone,
  // or the speed went to a second row, half under the player.
  const narrow = useWindowDimensions().width < 480;
  if (!fa.enabled) return null;
  const L = fa.lang;
  if (fa.mode === 'wordsync') {
    return <Text style={[typo('small', tr('wordSync', L)), { color: t.sub, paddingHorizontal: 16, paddingTop: 8, backgroundColor: t.bg }]}>{tr('wordSync', L)}</Text>;
  }
  const timed = fa.mode === 'timed';
  return (
    <View style={{ borderTopWidth: 1, borderTopColor: t.line, backgroundColor: t.bg, paddingTop: 8 }} accessibilityLabel={tr('follow', L)}>
      {/* It wraps: in one scrolling line the + stood half under the arrow of the row on a phone. */}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingHorizontal: 16, alignItems: 'center' }}>
        {fa.started ? <Pill label={narrow ? '' : tr('restart', L)} accessibilityLabel={tr('restart', L)} icon="refresh" onPress={fa.restart} /> : null}
        {!timed ? (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <Pill label="−" accessibilityLabel={`${tr('slower', L)}, ${fa.wpm} ${tr('wpm', L)}`} disabled={fa.wpm <= MIN_WPM} onPress={() => fa.setWpm(fa.wpm - WPM_STEP)} />
            <Text style={[typo('small', tr('wpm', L)), { color: t.ink }]} accessibilityLiveRegion="polite">{fa.wpm} {tr('wpm', L)}</Text>
            <Pill label="+" accessibilityLabel={`${tr('faster', L)}, ${fa.wpm} ${tr('wpm', L)}`} disabled={fa.wpm >= MAX_WPM} onPress={() => fa.setWpm(fa.wpm + WPM_STEP)} />
          </View>
        ) : null}
        {fa.timedItems.length && needsDropdown(fa.timedItems.length + 1) ? (
          <Dropdown
            style={{ width: 260 }}
            label={tr('timed', L)}
            value={fa.source}
            choices={[{ value: '', label: tr('byPace', L) }, ...fa.timedItems.map((x) => ({ value: x.id, label: `${tr('timed', L)}: ${x.artist || x.title}` }))]}
            onChange={(id) => fa.setSource(id)}
          />
        ) : fa.timedItems.length ? (
          <>
            <Pill label={tr('byPace', L)} active={!timed} onPress={() => fa.setSource('')} />
            {fa.timedItems.map((x) => <Pill key={x.id} label={`${tr('timed', L)}: ${x.artist || x.title}`} active={fa.source === x.id} onPress={() => fa.setSource(x.id)} />)}
          </>
        ) : null}
      </View>
      <Text style={[typo('small', tr('pace', L)), { color: t.sub, paddingHorizontal: 16, paddingTop: 4 }]}>{timed ? tr('timedHint', L) : tr('pace', L)}</Text>
    </View>
  );
}
