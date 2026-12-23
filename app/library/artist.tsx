// One artist's albums. Tap an album for its tracks, or "All tracks" for every track by the artist.
import React from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { router, Stack, useLocalSearchParams, useNavigation } from 'expo-router';
import { GURMUKHI_LINE, MIN_TOUCH, fonts, type, typo, useTheme } from '@/ui';
import { useChrome } from '@/chrome/useChrome';
import { trCount } from '@/listen/words';
import { Icon } from '@/art/Icon';
import { useAlbums } from '@/library/hooks';
import { UNKNOWN_ARTIST, UNKNOWN_ARTIST_ID, albumLabel } from '@/library/logic';
import { ragiAddress, type RagiShown } from '@/listen/ragi';
import { LibraryHeader, LibraryOff, LoadState, frame, useLibraryOn, useListStyle } from '@/library/components';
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
  const title = String(artist) === UNKNOWN_ARTIST_ID ? UNKNOWN_ARTIST : albums.data.artist || String(name) || 'Artist';
  // Titles in the chosen language (feat_titles_i18n): the ragi's and each album's name as the owner typed it.
  const { tt, flag } = useTitles();
  const known = String(artist) !== UNKNOWN_ARTIST_ID;
  const shownName = known ? tt('ragi', String(artist), title) : title;
  const nameNote = known ? flag('ragi', String(artist), title) : '';
  const albumName = (n: string) => (n ? tt('album', n, albumLabel(n)) : albumLabel(n));
  const albumNote = (n: string) => (n ? flag('album', n, albumLabel(n)) : '');
  const rows = albums.data.albums;
  const total = rows.reduce((n, a) => n + a.count, 0);
  const scoped = useScoped(`albums:${artist}`, rows, TEXT_OF.album);
  const openAll = () => router.push({ pathname: '/library/album', params: { artist: String(artist), name: title, all: '1', heading: String(heading) } });
  // Another ragi chosen on the player card: this page shows their albums.
  const navigation = useNavigation();
  const ragiPage = { artist: String(artist), list: { album: null }, follow: (g: RagiShown) => { if (navigation.isFocused()) router.push(ragiAddress('artist', g)); } };
  if (!enabled) return <FlatList {...list} data={[]} renderItem={null} ListHeaderComponent={<LibraryOff />} />;
  return (
    <>
      <Stack.Screen options={{ title: '' }} />
      <FlatList
        {...list}
        data={albums.load === 'ready' ? scoped.shown : []}
        keyExtractor={(a, i) => `${i}:${a.name}`}
        renderItem={({ item: a, index }) => (
          <View style={frame(t, index === 0, index === scoped.shown.length - 1)}>
            <Pressable
              onPress={() => router.push({ pathname: '/library/album', params: { artist: String(artist), name: title, album: a.name, heading: String(heading) } })}
              accessibilityRole="button"
              accessibilityLabel={`${albumName(a.name)}, ${trCount(ct, a.count, 'track')}`}
              style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : undefined })}
            >
              <Icon name="albums-outline" size={22} color={t.icon} />
              <View style={{ flex: 1 }}>
                <Text numberOfLines={2} style={[typo('bodyStrong', albumName(a.name)), { color: t.ink }]}>{albumName(a.name)}</Text>
                {albumNote(a.name) ? <Text numberOfLines={1} style={[type.small, { color: t.sub }]}>{albumNote(a.name)}</Text> : null}
                <Text style={[typo('small', trCount(ct, a.count, 'track')), { color: t.sub }]}>{trCount(ct, a.count, 'track')}</Text>
              </View>
              <Icon name="chevron-forward" size={18} color={t.sub} />
            </Pressable>
          </View>
        )}
        ListHeaderComponent={
          <LibraryHeader ragiPage={ragiPage}>
            <Text accessibilityRole="header" style={[typo('title', shownName), { color: t.ink }]}>{shownName}</Text>
            {nameNote ? <Text style={[type.small, { color: t.sub }]}>{nameNote}</Text> : null}
            {albums.data.gurmukhi ? <Text style={{ fontFamily: fonts.gurmukhi, fontSize: 18, lineHeight: GURMUKHI_LINE(18), color: t.sub }}>{albums.data.gurmukhi}</Text> : null}
            {albums.load === 'ready' ? (
              <>
                <Text style={[typo('label', ct('Nothing here right now.')), { color: t.sub, marginTop: 4, marginBottom: 12 }]}>
                  {rows.length ? `${trCount(ct, rows.length, 'album')} - ${trCount(ct, total, 'track')}` : ct('Nothing here right now.')}
                </Text>
                {scoped.on && rows.length > 1 ? <ScopedBox scope="library" query={scoped.query} setQuery={scoped.setQuery} count={scoped.active ? scoped.shown.length : null} /> : null}
                {rows.length > 1 && !scoped.active ? (
                  <View style={frame(t, true, true)}>
                    <Pressable
                      onPress={openAll}
                      accessibilityRole="button"
                      accessibilityLabel={`${ct('All tracks by {name}', { name: shownName })}, ${trCount(ct, total, 'track')}`}
                      style={({ pressed }) => ({ flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: MIN_TOUCH + 12, paddingHorizontal: 6, paddingVertical: 10, backgroundColor: pressed ? t.sand : undefined })}
                    >
                      <Icon name="list" size={22} color={t.icon} />
                      <View style={{ flex: 1 }}>
                        <Text style={[typo('bodyStrong', ct('All tracks')), { color: t.ink }]}>{ct('All tracks')}</Text>
                        <Text style={[typo('small', trCount(ct, total, 'track')), { color: t.sub }]}>{trCount(ct, total, 'track')}</Text>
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
