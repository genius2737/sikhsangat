// One album's tracks, 50 at a time. Playing a track queues the album for next/previous.
// With all=1 (the artist screen's "All tracks" row): every track by the artist, in every album.
// With track=<id> (a saved recording): asks where that recording is, then shows it in its album.
// Choosing another ragi on the player card opens that ragi's page (their album of the same name, else all tracks).
import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Text } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/say';
import { EmptyListen } from '@/art';
import { StateNote } from '@/page/parts';
import { searchReady, useTracks } from '@/library/hooks';
import { albumLabel, parseTrack } from '@/library/logic';
import { getJson, HttpError } from '@/library/api';
import { ragiAddress } from '@/listen/ragi';
import { LibraryHeader, LibraryOff, ListCell, LoadState, PageFooter, TrackRow, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScopeQuery, useScopesOn } from '@/search/Scoped';
import { useTitles } from '@/titles/useTitles';

// A saved recording knows only its id. Its album opens with the recording's name in the search box, so it stands in sight in a
// long album too; clearing the box shows the whole album.
function FindTrack({ id }: { id: string }) {
  const ct = useChrome();
  const list = useListStyle();
  const [state, setState] = useState<'loading' | 'offline' | 'gone'>('loading');
  const find = useCallback(() => {
    setState('loading');
    getJson(`track/${encodeURIComponent(id)}`).then((raw) => {
      const x = parseTrack(raw);
      if (x) router.replace({ pathname: '/library/album', params: { artist: x.artistId, name: x.artist, album: x.album, heading: x.heading, q: x.title } });
      else setState('gone');
    }).catch((e) => setState(e instanceof HttpError ? 'gone' : 'offline'));
  }, [id]);
  useEffect(find, [find]);
  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <FlatList key={list.numColumns} {...list} data={[]} renderItem={null} ListHeaderComponent={
        <LibraryHeader>
          {state === 'gone' ? <StateNote art={EmptyListen} body={ct('This recording was removed')} action={ct('Open the Library')} onAction={() => router.replace('/library')} /> : <LoadState load={state} retry={find} what="recordings" />}
        </LibraryHeader>
      } />
    </>
  );
}

export default function AlbumPage() {
  const enabled = useLibraryOn();
  const { track = '' } = useLocalSearchParams<{ track?: string }>();
  return enabled && track ? <FindTrack id={String(track)} /> : <Album />;
}

function Album() {
  const t = useTheme();
  const ct = useChrome();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { artist = '', name = '', album = '', heading = '', all = '' } = useLocalSearchParams<{ artist: string; name?: string; album: string; heading?: string; all?: string }>();
  const every = String(all) === '1';
  const scopes = useScopesOn();
  const find = useScopeQuery(`album:${artist}:${every ? '' : album}`, 300);
  const q = scopes && searchReady(find.q) ? find.q : '';
  const tracks = useTracks({ artist: String(artist), album: every ? null : String(album), heading: String(heading), ...(q ? { q } : {}) }, enabled);
  // An album this ragi does not have (an old link, an edited address): their albums instead.
  const missing = enabled && !every && !!artist && !q && tracks.answered && !tracks.total;
  useEffect(() => {
    if (missing) router.replace(ragiAddress('artist', { artistId: String(artist), name: String(name), heading: String(heading), album: null }));
  }, [missing, artist, name, heading]);
  // The name over the list is the one on its tracks, whatever the address says.
  const by = tracks.tracks[0]?.artist || String(name);
  // Titles in the chosen language (feat_titles_i18n): the album's and the ragi's name as the owner typed it.
  const { tt, flag } = useTitles();
  const albumName = every ? ct('All recordings') : String(album) ? tt('album', String(album), albumLabel(String(album))) : ct(albumLabel(''));
  const albumNote = !every && String(album) ? flag('album', String(album), albumLabel(String(album))) : '';
  const byLine = [String((by && artist ? tt('ragi', String(artist), by) : by) || '').trim(), tracks.load === 'ready' && !q ? trCount(ct, tracks.total, 'recording') : ''].filter(Boolean).join(' - ');
  if (!enabled) return <FlatList key={list.numColumns} {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <FlatList
        key={list.numColumns} {...list}
        data={tracks.tracks}
        keyExtractor={(tr) => tr.id}
        renderItem={({ item: tr, index }) => (
          <ListCell><TrackRow track={tr} queue={tracks.tracks} after={tracks.canLoadMore ? tracks.tracksAt : undefined} index={index} first={index < list.numColumns} last={index === tracks.tracks.length - 1} showArtist={false} /></ListCell>
        )}
        ListHeaderComponent={
          <LibraryHeader>
            <Text accessibilityRole="header" style={[typo('title', albumName), { color: t.ink }]}>{albumName}</Text>
            {albumNote ? <Text style={[typo('small', albumNote), { color: t.sub }]}>{albumNote}</Text> : null}
            <Text style={[typo('label', byLine), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>{byLine}</Text>
            {scopes && !(tracks.load === 'ready' && !tracks.total && !find.query) ? <ScopedBox scope="library" query={find.query} setQuery={find.setQuery} count={q && tracks.load === 'ready' ? tracks.total : null} searching={!!q && tracks.load === 'loading'} /> : null}
            {tracks.load === 'ready' && !tracks.total && !q ? <StateNote art={EmptyListen} body={ct('Nothing here right now.')} action={ct('Open the Library')} onAction={() => router.replace('/library')} /> : null}
            {tracks.load !== 'ready' ? <LoadState load={tracks.load} retry={tracks.reload} what="recordings" /> : null}
          </LibraryHeader>
        }
        ListFooterComponent={<PageFooter more={tracks.more} canLoadMore={tracks.canLoadMore} loadMore={tracks.loadMore} shown={tracks.tracks.length} total={tracks.total} />}
        onEndReached={tracks.loadMore}
        onEndReachedThreshold={0.5}
      />
    </>
  );
}
