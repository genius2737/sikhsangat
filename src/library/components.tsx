// Shared pieces for the Library screens. Lists are FlatLists (up to thousands of tracks, loaded 50 at a time), so rows
// draw their own card frame instead of sitting inside a ListGroup.
import { FavButton } from '@/favourites/FavSheet';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { confirmAction } from '@/ask';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Button, GURMUKHI_LINE, MIN_TOUCH, fonts, hasGurmukhi, radius, type, typo, useTheme, type Palette } from '@/ui';
import { Icon, type IconName } from '@/art/Icon';
import { EmptyListen, EmptyOffline } from '@/art';
import { PlayMark } from '@/listen/page';
import { StateNote } from '@/page/parts';
import NowPlaying from '@/listen/NowPlaying';
import type { RagiPage } from '@/listen/useRagi';
import { useListen } from '@/listen/PlayerProvider';
import { phaseLabel } from '@/listen/logic';
import { collectionOf } from '@/listen/queue';
import { useMiniPlayerSpace } from '@/listen/placement';
import { useContent } from '@/content';
import { useTitles } from '@/titles/useTitles';
import { router } from 'expo-router';
import { KARAOKE_SCREEN, UNKNOWN_ARTIST, artistSpoken, authorLine, karaokeDetail, toListenItem, type LibraryTrack } from './logic';
import { timingLabel } from './karaokeLabel';
import { cleanName, splitPerformer } from '@/raginame/logic';
import { deleteOffline, saveForOffline, useOffline } from './offline';
import type { Load } from './hooks';
import { openLink } from '@/links/open';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { isDeadHere } from '@/links/useWebDead';
import { HomeButton } from '@/page/WayOn';

// One row of a long list: on the page, between hairlines (the FlatList form of ListGroup).
export function frame(t: Palette, first: boolean, last: boolean): ViewStyle {
  return {
    borderColor: t.line, borderTopWidth: first ? 1 : StyleSheet.hairlineWidth, borderBottomWidth: last ? 1 : 0,
    marginBottom: last ? 16 : 0,
  };
}

const openPage = (url: string) => { if (url) openLink(url); };
// On the website, an original page it cannot show gets no link (owner, 20 Dec 2026).
const pageShown = (url: string) => !!url && !isDeadHere(url);

function IconButton({ icon, label, onPress, color, busy, mark }: { icon: IconName; label: string; onPress: () => void; color: string; busy?: boolean; mark?: React.ReactNode }) {
  return (
    <Pressable onPress={onPress} disabled={busy} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ busy: !!busy }}
      style={({ pressed }) => ({ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center', opacity: pressed ? 0.6 : 1 })}>
      {busy ? <ActivityIndicator color={color} /> : mark ?? <Icon name={icon} size={22} color={color} />}
    </Pressable>
  );
}

// Title, artist, the grey source line with "Open original page", play/pause and Save for offline.
// `queue` is the album (or saved list) the track belongs to, for next/previous; leave it out for single tracks.
export function TrackRow({ track, queue, index, first, last, showArtist = true }: { track: LibraryTrack; queue?: LibraryTrack[]; index: number; first: boolean; last: boolean; showArtist?: boolean }) {
  const hideDev = useHideDevNotes();
  const { on } = useContent();
  const t = useTheme();
  const { item: current, phase, play, playList, toggle, stop } = useListen();
  const off = useOffline();
  const key = `library:${track.id}`;
  const isCurrent = current?.key === key;
  const active = isCurrent && phase !== 'paused' && phase !== 'error';
  const state = isCurrent ? (phase === 'error' ? 'Not available' : phaseLabel[phase]) : '';
  const file = off.fileFor(track.id);
  const busy = off.isBusy(track.id);
  const start = () => {
    if (isCurrent) return toggle();
    // Kirtan albums shuffle on by default; Nitnem and Paths keep the passage order (src/listen/queue.ts).
    if (queue && queue.length > 1) playList(queue.map((x) => toListenItem(x, off.fileFor(x.id))), index, { collection: collectionOf(track.heading) });
    else play(toListenItem(track, file));
  };
  const remove = () => {
    const go = () => { if (isCurrent && current?.url === file) stop(); deleteOffline(track.id); };
    confirmAction('Delete offline copy?', `"${track.title}" will be removed from this phone. You can still stream it.`, 'Delete', go, { destructive: true });
  };
  // Sing karaoke: the same track (same id, queue and player) started unless it is already the one playing, then the
  // karaoke screen with its lines or words lit. Only on tracks the server has timings for.
  const sing = () => {
    if (!isCurrent) start();
    else if (phase === 'paused' || phase === 'error') toggle(); // toggle() restarts a failed track
    router.navigate(KARAOKE_SCREEN);
  };
  const sub = [state, authorLine(track.author), file ? 'Saved for offline' : off.hasFailed(track.id) ? "Couldn't save" : ''].filter(Boolean).join(' - ');
  // Artist under the title (Unknown artist quietly, in the small grey line); the source credit stays below, smaller.
  // feat_clean_names: one display name with the title kept, a bani in the artist field shown as its own line, never blank.
  const clean = on('clean_names');
  const who = clean ? cleanName(splitPerformer(track.artist).performer) : track.artist;
  const sung = clean ? splitPerformer(track.artist).sung : '';
  const { tt, flag } = useTitles();
  const shownTitle = tt('track', track.id, track.title);
  const titleNote = flag('track', track.id, track.title);
  const spoken = [showArtist ? (clean ? who : artistSpoken(track.artist)) : '', track.author ? `bani of ${track.author}` : ''].filter(Boolean).join(', ');
  return (
    <View style={frame(t, first, last)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 10 }}>
        <Pressable
          onPress={start}
          accessibilityRole="button"
          accessibilityLabel={`${active ? 'Pause' : 'Play'} ${shownTitle}${spoken ? `, ${spoken}` : ''}`}
          style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
        >
          <Text numberOfLines={2} style={[typo('bodyStrong', shownTitle), { color: t.ink }]}>{shownTitle}</Text>
          {titleNote ? <Text numberOfLines={1} style={[type.small, { color: t.sub }]}>{titleNote}</Text> : null}
          {showArtist ? (
            // The singer's Gurmukhi name sits inside this line, so the whole line takes the Gurmukhi line height.
            track.artist
              ? <Text numberOfLines={1} style={[type.body, { color: t.ink, fontSize: 14, lineHeight: track.artistGurmukhi || hasGurmukhi(who) ? GURMUKHI_LINE(14) : 20 }]}>{who}{track.artistGurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, color: t.sub }}>{` · ${track.artistGurmukhi}`}</Text> : null}</Text>
              : <Text numberOfLines={1} style={[type.small, { color: t.sub }]}>{clean ? cleanName('') : UNKNOWN_ARTIST}</Text>
          ) : null}
          {sung ? <Text numberOfLines={1} style={[typo('small', sung), { color: t.sub }]}>{sung}</Text> : null}
          {sub ? <Text numberOfLines={1} style={[typo('small', sub), { color: isCurrent && phase === 'error' ? t.icon : t.sub }]}>{sub}</Text> : null}
        </Pressable>
        <FavButton item={{ key: `track:${track.id}`, title: track.title, sub: track.artist || undefined }} />
        {off.supported ? (
          file
            ? <IconButton icon="trash-outline" label={`Delete offline copy of ${shownTitle}`} onPress={remove} color={t.sub} />
            : <IconButton icon="arrow-down-circle-outline" label={`Save ${shownTitle} for offline`} onPress={() => saveForOffline(track)} color={t.sub} busy={busy} />
        ) : null}
        <IconButton icon={active ? 'pause' : 'play'} label={active ? `Pause ${shownTitle}` : `Play ${shownTitle}`} onPress={start} color={t.icon} mark={<PlayMark playing={active} current={isCurrent} />} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 8, paddingBottom: 4, marginTop: -8 }}>
        <Text style={[type.small, { color: t.sub }]}>{track.credit}</Text>
        {track.karaoke ? (
          <Pressable onPress={sing} accessibilityRole="button" accessibilityLabel={`Sing karaoke: ${shownTitle}, ${karaokeDetail(track.karaoke)}`}
            style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, opacity: pressed ? 0.6 : 1 })}>
            <Icon name="mic-outline" size={16} color={t.icon} />
            <Text style={[type.small, { color: t.ink, textDecorationLine: 'underline' }]}>Sing karaoke</Text>
          </Pressable>
        ) : null}
        {(DEBUG && !hideDev) && track.karaoke && on('karaoke_library') ? <Text style={[type.small, { color: t.sub }]}>{timingLabel(track.karaoke, false)}</Text> : null}
        {pageShown(track.page) ? (
          <Pressable onPress={() => openPage(track.page)} accessibilityRole="link" accessibilityLabel={`Open original page for ${shownTitle} on SikhLive.com`}
            style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: 8 }}>
            <Text style={[type.small, { color: t.ink, textDecorationLine: 'underline' }]}>Open original page</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function SearchBox({ value, onChange, placeholder, label, clearLabel = 'Clear search' }: { value: string; onChange: (v: string) => void; placeholder: string; label?: string; clearLabel?: string }) {
  const t = useTheme();
  return (
    <View style={{ marginBottom: 12 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.sunk, borderColor: t.line, borderWidth: 1, borderRadius: radius.field, paddingLeft: 16, minHeight: MIN_TOUCH + 4 }}>
      <Icon name="search" size={18} color={t.sub} />
      <TextBox
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.sub}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={label ?? placeholder}
        style={{ flex: 1, minHeight: MIN_TOUCH, fontFamily: fonts.body, fontSize: 16, color: t.ink, paddingVertical: 10 }}
      />
      {value ? (
        <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel={clearLabel} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="close-circle" size={18} color={t.sub} />
        </Pressable>
      ) : null}
    </View>
    <LangHint />
    </View>
  );
}

// Offline, error and empty states.
export function Notice({ art = EmptyListen, title, body, action, onAction }: { art?: React.ComponentProps<typeof StateNote>['art']; title: string; body: string; action?: string; onAction?: () => void }) {
  return <StateNote art={art} title={title} body={body} action={action} onAction={onAction} />;
}

// The standard state for a load that isn't ready: a spinner, or why it failed with a retry.
export function LoadState({ load, retry, what }: { load: Load; retry: () => void; what: string }) {
  if (load === 'loading') return <StateNote kind="loading" body={`Loading ${what}…`} />;
  if (load === 'offline') return <Notice art={EmptyOffline} title="No internet connection" body={`Connect to load ${what}. Tracks saved for offline still play from Saved for offline.`} action="Try again" onAction={retry} />;
  if (load === 'error') return <Notice art={EmptyOffline} title={`Couldn't load ${what}`} body="The server didn't answer properly. Try again in a moment." action="Try again" onAction={retry} />;
  return null;
}

// Footer for paged lists: a spinner while the next 50 load, a retry if that failed, the source credit at the end.
export function PageFooter({ more, canLoadMore, loadMore, shown, total }: { more: 'idle' | 'loading' | 'error'; canLoadMore: boolean; loadMore: () => void; shown: number; total: number }) {
  const t = useTheme();
  if (more === 'loading') return <View style={{ paddingVertical: 16 }}><ActivityIndicator color={t.icon} /></View>;
  return (
    <View style={{ gap: 8 }}>
      {more === 'error' ? <Text style={[type.small, { color: t.sub }]}>Couldn't load more. Check your connection.</Text> : null}
      {canLoadMore ? <Button title={`Show more (${shown} of ${total.toLocaleString()})`} tone="ghost" onPress={loadMore} /> : null}
      {shown ? <Text style={[type.small, { color: t.sub }]}>Audio streamed from SikhLive.com with permission.</Text> : null}
    </View>
  );
}

// Every Library screen: the player card while a library track is loaded, and a stop sign when the feature is off.
export function LibraryHeader({ children, ragiPage }: { children?: React.ReactNode; ragiPage?: RagiPage }) {
  const { item } = useListen();
  return (
    <View>
      {item?.kind === 'library' ? <NowPlaying ragiPage={ragiPage} /> : null}
      {children}
    </View>
  );
}
// FlatList styling shared by the Library screens (page padding plus room for the mini player).
export function useListStyle() {
  const t = useTheme();
  const space = useMiniPlayerSpace();
  return { style: { flex: 1, backgroundColor: t.bg }, contentContainerStyle: { padding: 20, paddingBottom: 48 + space }, keyboardShouldPersistTaps: 'handled' as const, initialNumToRender: 15, windowSize: 11 };
}
export function useLibraryOn() {
  const { on } = useContent();
  return on('library');
}
export const LibraryOff = () => <StateNote art={EmptyListen} title="Library is not available" body="The Library is not switched on in this version of the app."><HomeButton /></StateNote>;
