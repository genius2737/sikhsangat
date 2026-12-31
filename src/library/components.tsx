// Shared pieces for the Library screens. Lists are FlatLists (up to thousands of tracks, loaded 50 at a time), so rows
// draw their own card frame instead of sitting inside a ListGroup.
import { SaveButton } from '@/favourites/FavSheet';
import { saveListen } from '@/favourites/recordings';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type ViewStyle } from 'react-native';
import { confirmAction } from '@/ask';
import { TextBox } from '@/keyboard/Keyboard';
import { LangHint } from '@/keyboard/LangSwitcher';
import { Button, GURMUKHI_LINE, MIN_TOUCH, gridColumn, fonts, hasGurmukhi, radius, type, typo, useTheme, type Palette } from '@/ui';
import { useLines } from '@/display/lines';
import { Icon, type IconName } from '@/art/Icon';
import { EmptyListen, EmptyOffline } from '@/art';
import { PlayMark } from '@/listen/page';
import { StateNote } from '@/page/parts';
import { useListen } from '@/listen/PlayerProvider';
import { phaseLabel } from '@/listen/logic';
import { collectionOf, pagesAfter } from '@/listen/queue';
import { useMiniPlayerSpace } from '@/listen/placement';
import { API_URL, useContent } from '@/content';
import { NO_OUTLINE, frame as fieldFrame } from '@/focusRing';
import { useChrome } from '@/chrome/useChrome';
import { useTitles } from '@/titles/useTitles';
import { router } from 'expo-router';
import { KARAOKE_SCREEN, UNKNOWN_ARTIST, artistSpoken, karaokeDetail, toListenItem, type LibraryTrack } from './logic';
import { timingLabel } from './karaokeLabel';
import { cleanName, parseName, splitPerformer } from '@/raginame/logic';
import { useUnavailable } from '@/listen/useUnavailable';
import { UNAVAILABLE_TEXT } from '@/listen/unavailable';
import { deleteOffline, saveForOffline, useOffline } from './offline';
import type { Load } from './hooks';
import { openLink } from '@/links/open';
import { DEBUG } from '@/debug';
import { useHideDevNotes } from '@/devnotes/useHideDevNotes';
import { isDeadHere } from '@/links/useWebDead';
import { HomeButton } from '@/page/WayOn';
import { useRowColumns } from '@/display/across';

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
export type TracksAt = (offset: number) => Promise<{ items: LibraryTrack[]; count: number; total: number }>;
// after: the tracks of the list that are not loaded yet, when there are any.
export function TrackRow({ track, queue, after, index, first, last, showArtist = true, name }: { track: LibraryTrack; queue?: LibraryTrack[]; after?: TracksAt; index: number; first: boolean; last: boolean; showArtist?: boolean; name?: string }) {
  const hideDev = useHideDevNotes();
  const { on } = useContent();
  const t = useTheme();
  const ct = useChrome();
  const { item: current, phase, play, playList, toggle, stop } = useListen();
  const off = useOffline();
  const unavailable = useUnavailable();
  const key = `library:${track.id}`;
  const isCurrent = current?.key === key;
  const active = isCurrent && phase !== 'paused' && phase !== 'error';
  const state = isCurrent ? (phase === 'error' ? ct('Not available') : ct(phaseLabel[phase])) : '';
  const file = off.fileFor(track.id);
  // It keeps failing for listeners: said before the tap. A copy saved on this phone still plays.
  const notNow = !isCurrent && !file && unavailable('library', track.id) ? ct(UNAVAILABLE_TEXT) : '';
  const busy = off.isBusy(track.id);
  const start = () => {
    if (isCurrent) return toggle();
    // Every album plays on in its own order; shuffle is the listener’s choice (src/listen/queue.ts).
    if (queue && queue.length > 1) playList(queue.map((x) => toListenItem(x, off.fileFor(x.id))), index, {
      collection: collectionOf(track.heading),
      more: after && pagesAfter(async (offset) => { const p = await after(offset); return { ...p, items: p.items.map((x) => toListenItem(x, off.fileFor(x.id))) }; }, queue.length),
    });
    else play(toListenItem(track, file));
  };
  const remove = () => {
    const go = () => { if (isCurrent && current?.url === file) stop(); deleteOffline(track.id); };
    confirmAction(ct('Delete offline copy?'), ct('"{title}" will be removed from this phone. You can still stream it.', { title: track.title }), ct('Delete'), go, { destructive: true });
  };
  // Sing karaoke: the same track (same id, queue and player) started unless it is already the one playing, then the
  // karaoke screen with its lines or words lit. Only on tracks the server has timings for.
  const sing = () => {
    if (!isCurrent) start();
    else if (phase === 'paused' || phase === 'error') toggle(); // toggle() restarts a failed track
    router.navigate(KARAOKE_SCREEN);
  };
  const sub = [state, notNow, track.author ? ct('Bani: {author}', { author: track.author }) : '', file ? ct('Saved for offline') : off.hasFailed(track.id) ? ct("Couldn't save") : ''].filter(Boolean).join(' - ');
  // Artist under the title (Unknown artist quietly, in the small grey line); the source credit stays below, smaller.
  // feat_clean_names: one display name with the title kept, a bani in the artist field shown as its own line, never blank.
  const clean = on('clean_names');
  const performer = clean ? splitPerformer(track.artist).performer : track.artist;
  const who = !clean ? track.artist : parseName(performer).unknown ? ct(UNKNOWN_ARTIST) : cleanName(performer); // "Various", a bani in the artist field
  const sung = clean ? splitPerformer(track.artist).sung : '';
  const nobody = ct(UNKNOWN_ARTIST); // one name for it, in the app language, as on the artists' page
  const { tt, flag } = useTitles();
  const given = tt('track', track.id, track.title);
  const shownTitle = name && given === track.title ? name : given; // `name`: "Part 3" under its ragi; the owner's own title wins
  const lines = useLines();
  const titleNote = flag('track', track.id, track.title);
  const spoken = [showArtist ? (clean && track.artist ? who : artistSpoken(track.artist, ct)) : '', track.author ? ct('bani of {author}', { author: track.author }) : ''].filter(Boolean).join(', ');
  return (
    <View style={frame(t, first, last)}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4, paddingVertical: 10 }}>
        <Pressable
          onPress={start}
          accessibilityRole="button"
          accessibilityLabel={`${ct(active ? 'Pause {title}' : 'Play {title}', { title: shownTitle })}${spoken ? `, ${spoken}` : ''}${notNow ? `, ${notNow}` : ''}`}
          style={({ pressed }) => ({ flex: 1, minHeight: MIN_TOUCH, justifyContent: 'center', opacity: pressed ? 0.7 : 1 })}
        >
          <Text numberOfLines={lines(2)} style={[typo('bodyStrong', shownTitle), { color: t.ink }]}>{shownTitle}</Text>
          {titleNote ? <Text numberOfLines={lines(1)} style={[typo('small', titleNote), { color: t.sub }]}>{titleNote}</Text> : null}
          {showArtist ? (
            // The singer's Gurmukhi name sits inside this line, so the whole line takes the Gurmukhi line height.
            track.artist
              ? <Text numberOfLines={lines(1)} style={[type.body, { color: t.ink, fontSize: 14, lineHeight: track.artistGurmukhi || hasGurmukhi(who) ? GURMUKHI_LINE(14) : 20 }]}>{who}{track.artistGurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, color: t.sub }}>{` · ${track.artistGurmukhi}`}</Text> : null}</Text>
              : <Text numberOfLines={lines(1)} style={[typo('small', nobody), { color: t.sub }]}>{nobody}</Text>
          ) : null}
          {sung ? <Text numberOfLines={lines(1)} style={[typo('small', sung), { color: t.sub }]}>{sung}</Text> : null}
          {sub ? <Text numberOfLines={lines(1)} style={[typo('small', sub), { color: isCurrent && phase === 'error' ? t.icon : t.sub }]}>{sub}</Text> : null}
        </Pressable>
        <SaveButton item={saveListen(toListenItem(track), API_URL)} />
        {off.supported ? (
          file
            ? <IconButton icon="trash-outline" label={ct('Delete offline copy of {title}', { title: shownTitle })} onPress={remove} color={t.sub} />
            : <IconButton icon="arrow-down-circle-outline" label={ct('Save {title} for offline', { title: shownTitle })} onPress={() => saveForOffline(track)} color={t.sub} busy={busy} />
        ) : null}
        <IconButton icon={active ? 'pause' : 'play'} label={ct(active ? 'Pause {title}' : 'Play {title}', { title: shownTitle })} onPress={start} color={t.icon} mark={<PlayMark playing={active} current={isCurrent} />} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', columnGap: 8, paddingBottom: 4, marginTop: -8 }}>
        {track.karaoke ? (
          <Pressable onPress={sing} accessibilityRole="button" accessibilityLabel={`${ct('Sing along: {title}', { title: shownTitle })}, ${ct(karaokeDetail(track.karaoke))}`}
            style={({ pressed }) => ({ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 8, opacity: pressed ? 0.6 : 1 })}>
            <Icon name="mic-outline" size={16} color={t.icon} />
            <Text style={[typo('small', ct('Sing along')), { color: t.ink, textDecorationLine: 'underline' }]}>{ct('Sing along')}</Text>
          </Pressable>
        ) : null}
        {(DEBUG && !hideDev) && track.karaoke && on('karaoke_library') ? <Text style={[typo('small', timingLabel(track.karaoke, false)), { color: t.sub }]}>{timingLabel(track.karaoke, false)}</Text> : null}
        {pageShown(track.page) ? (
          <Pressable onPress={() => openPage(track.page)} accessibilityRole="link" accessibilityLabel={ct('Open original page for {title} on SikhLive.com', { title: shownTitle })}
            style={{ minHeight: MIN_TOUCH, justifyContent: 'center', paddingHorizontal: 8 }}>
            <Text style={[typo('small', ct('Open original page')), { color: t.ink, textDecorationLine: 'underline' }]}>{ct('Open original page')}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function SearchBox({ value, onChange, placeholder, label, clearLabel = 'Clear search' }: { value: string; onChange: (v: string) => void; placeholder: string; label?: string; clearLabel?: string }) {
  const t = useTheme();
  const ct = useChrome();
  const [focused, setFocused] = useState(false); // shown once, on the frame of the whole field (src/focusRing.ts)
  return (
    <View style={{ marginBottom: 12 }}>
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: t.sunk, borderRadius: radius.field, minHeight: MIN_TOUCH + 4, ...fieldFrame(t, focused) }}>
      <Icon name="search" size={18} color={t.sub} />
      <TextBox
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.sub}
        autoCorrect={false}
        returnKeyType="search"
        accessibilityLabel={label ?? placeholder}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        style={[{ flex: 1, minHeight: MIN_TOUCH, fontFamily: typo('body', value || placeholder).fontFamily, fontSize: 16, color: t.ink, paddingVertical: 10 }, NO_OUTLINE]}
      />
      {value ? (
        <Pressable onPress={() => onChange('')} accessibilityRole="button" accessibilityLabel={ct(clearLabel)} style={{ width: MIN_TOUCH, height: MIN_TOUCH, alignItems: 'center', justifyContent: 'center' }}>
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
  const ct = useChrome();
  const canSave = useOffline().supported; // nothing can be saved in a browser, so that is not said there
  const thing = ct(what);
  if (load === 'loading') return <StateNote kind="loading" body={ct('Loading {what}…', { what: thing })} />;
  if (load === 'offline') return <Notice art={EmptyOffline} title={ct('No internet connection')} body={ct(canSave ? 'Connect to load {what}. Recordings saved on this phone still play from Saved for offline.' : 'Connect to load {what}.', { what: thing })} action={ct('Try again')} onAction={retry} />;
  if (load === 'error') return <Notice art={EmptyOffline} title={ct("Couldn't load {what}", { what: thing })} body={ct("The server didn't answer properly. Try again in a moment.")} action={ct('Try again')} onAction={retry} />;
  return null;
}

// Footer for paged lists: a spinner while the next 50 load, a retry if that failed, the source credit at the end.
export function PageFooter({ more, canLoadMore, loadMore, shown, total }: { more: 'idle' | 'loading' | 'error'; canLoadMore: boolean; loadMore: () => void; shown: number; total: number }) {
  const t = useTheme();
  const ct = useChrome();
  if (more === 'loading') return <View style={{ paddingVertical: 16 }}><ActivityIndicator color={t.icon} /></View>;
  return (
    <View style={{ gap: 8 }}>
      {more === 'error' ? <Text style={[typo('small', ct("Couldn't load more. Check your connection.")), { color: t.sub }]}>{ct("Couldn't load more. Check your connection.")}</Text> : null}
      {canLoadMore ? <Button title={ct('Show more ({shown} of {total})', { shown, total: total.toLocaleString() })} tone="ghost" onPress={loadMore} /> : null}
    </View>
  );
}

// The top of every Library list. The player has its own page (app/player.tsx, critique M16): the small player at the
// bottom opens it, so it no longer covers the Library.
export function LibraryHeader({ children }: { children?: React.ReactNode }) {
  return <View>{children}</View>;
}
// FlatList styling shared by the Library screens (page padding plus room for the mini player).
// Two or three rows stand side by side in a computer window (src/display/across.ts); each row is a <ListCell>, and the
// list takes key={list.numColumns}, as a FlatList cannot change its columns once drawn.
export function useListStyle() {
  const t = useTheme();
  const space = useMiniPlayerSpace();
  const cols = useRowColumns();
  return { numColumns: cols, columnWrapperStyle: cols > 1 ? { marginHorizontal: -12 } : undefined, style: { flex: 1, backgroundColor: t.bg }, contentContainerStyle: [gridColumn, { padding: 20, paddingBottom: 48 + space }], keyboardShouldPersistTaps: 'handled' as const, initialNumToRender: 15, windowSize: 11 };
}
export function ListCell({ children }: { children: React.ReactNode }) {
  const cols = useRowColumns();
  return cols > 1 ? <View style={{ width: `${100 / cols}%`, paddingHorizontal: 12 }}>{children}</View> : <>{children}</>;
}
export function useLibraryOn() {
  const { on } = useContent();
  return on('library');
}
export function LibraryOff() {
  const ct = useChrome();
  return <StateNote art={EmptyListen} title={ct('Library is not available')} body={ct('The Library is not switched on in this version of the app.')}><HomeButton /></StateNote>;
}
