// One artist's albums. Tap an album for its tracks, or "All tracks" for every track by the artist.
import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { Button, GURMUKHI_LINE, MIN_TOUCH, fonts, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/say';
import { Icon } from '@/art/Icon';
import { useAlbums } from '@/library/hooks';
import { UNKNOWN_ARTIST, UNKNOWN_ARTIST_ID, albumLabel } from '@/library/logic';
import { LibraryHeader, LibraryOff, ListCell, LoadState, frame, useLibraryOn, useListStyle } from '@/library/components';
import { ScopedBox, useScoped } from '@/search/Scoped';
import { TEXT_OF } from '@/search/scopes';
import { useTitles } from '@/titles/useTitles';

export default function Artist() {
  const t = useTheme();
  const ct = useChrome();
  const enabled = useLibraryOn();
  const list = useListStyle();
  const { artist = '', name = '', heading = '' } = useLocalSearchParams<{ artist: string; name?: string; heading?: string }>();
  const albums = useAlbums(String(artist), String(heading));
  const title = String(artist) === UNKNOWN_ARTIST_ID ? ct(UNKNOWN_ARTIST) : albums.data.artist || String(name) || ct('Artist');
  // Titles in the chosen language (feat_titles_i18n): the ragi's and each album's name as the owner typed it.
  const { tt, flag } = useTitles();
  const known = String(artist) !== UNKNOWN_ARTIST_ID;
  const shownName = known ? tt('ragi', String(artist), title) : title;
  const nameNote = known ? flag('ragi', String(artist), title) : '';
  const albumName = (n: string) => (n ? tt('album', n, albumLabel(n)) : ct(albumLabel(n)));
  const albumNote = (n: string) => (n ? flag('album', n, albumLabel(n)) : '');
  const rows = albums.data.albums;
  const total = rows.reduce((n, a) => n + a.count, 0);
  const scoped = useScoped(`albums:${artist}`, rows, TEXT_OF.album);
  const openAll = () => router.push({ pathname: '/library/album', params: { artist: String(artist), name: title, all: '1', heading: String(heading) } });
  if (!enabled) return <FlatList key={list.numColumns} {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <FlatList
        key={list.numColumns} {...list}
        data={albums.load === 'ready' ? scoped.shown : []}
        keyExtractor={(a, i) => `${i}:${a.name}`}
        renderItem={({ item: a, index }) => (
          <ListCell><View style={frame(t, index < list.numColumns, index === scoped.shown.length - 1)}>
            <Pressable
              onPress={() => router.push({ pathname: '/library/album', params: { artist: String(artist), name: title, album: a.name, heading: String(heading) } })}
              accessibilityRole="button"
              accessibilityLabel={`${albumName(a.name)}, ${trCount(ct, a.count, 'recording')}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : undefined })}
            >
              <Icon name="albums-outline" size={22} color={t.icon} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={[typo('bodyStrong', albumName(a.name)), { color: t.ink }]}>{albumName(a.name)}</Text>
                {albumNote(a.name) ? <Text numberOfLines={1} style={[typo('small', albumNote(a.name)), { color: t.sub }]}>{albumNote(a.name)}</Text> : null}
                <Text style={[typo('small', trCount(ct, a.count, 'recording')), { color: t.sub }]}>{trCount(ct, a.count, 'recording')}</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={t.sub} />
            </Pressable>
          </View></ListCell>
        )}
        ListHeaderComponent={
          <LibraryHeader>
            <Text accessibilityRole="header" style={[typo('title', shownName), { color: t.ink }]}>{shownName}</Text>
            {nameNote ? <Text style={[typo('small', nameNote), { color: t.sub }]}>{nameNote}</Text> : null}
            {albums.data.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 18, lineHeight: GURMUKHI_LINE(18), color: t.sub }}>{albums.data.gurmukhi}</Text> : null}
            {albums.load === 'ready' ? (
              <>
                <Text style={[typo('label', ct('Nothing here right now.')), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>
                  {rows.length ? `${trCount(ct, rows.length, 'album')} - ${trCount(ct, total, 'recording')}` : ct('Nothing here right now.')}
                </Text>
                {rows.length ? null : <Button title={ct('Open the Library')} tone="ghost" style={{ alignSelf: 'flex-start' }} onPress={() => router.replace('/library')} />}
                {scoped.on && rows.length > 1 ? <ScopedBox scope="library" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
                {rows.length > 1 && !scoped.active ? (
                  <View style={frame(t, true, true)}>
                    <Pressable
                      onPress={openAll}
                      accessibilityRole="button"
                      accessibilityLabel={`${ct('All recordings by {name}', { name: shownName })}, ${trCount(ct, total, 'recording')}`}
                      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : undefined })}
                    >
                      <Icon name="list" size={22} color={t.icon} />
                      <View style={{ flex: 1 }}>
                        <Text style={[typo('bodyStrong', ct('All recordings')), { color: t.ink }]}>{ct('All recordings')}</Text>
                        <Text style={[typo('small', trCount(ct, total, 'recording')), { color: t.sub }]}>{trCount(ct, total, 'recording')}</Text>
                      </View>
                      <Icon name="chevron-forward" size={18} color={t.sub} />
                    </Pressable>
                  </View>
                ) : null}
              </>
            ) : <LoadState load={albums.load} retry={albums.reload} what="albums" />}
          </LibraryHeader>
        }
      />
    </>
  );
}
